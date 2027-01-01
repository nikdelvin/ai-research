import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ClaimAuditRecordSchema,
  CorporateFinancialSnapshotSchema,
  type DatasetTableName,
  EvalObservationSchema,
  FORBIDDEN_CONTAMINATION_KEYS,
  type PrimarySource,
  type PrismaScreeningLog,
  StructuredFinancingDealSchema,
  TrainingComputeRecordSchema,
  TrainingUsageEvidenceSchema,
  z
} from '@ai-research/schema'
import { type CacheMode, HttpCacheClient, type HttpCacheClientOptions, sanitizeSlug, sha256Hex } from '../http-cache.ts'
import { PrismaTracker, resolveGitSha } from '../prisma.ts'
import { RateLimiter } from '../rate-limiter.ts'
import { type StageRunResult, stageRun } from '../staging.ts'

export const GEMINI_ENV_KEY = 'GEMINI_API_KEY'
export const OPENROUTER_ENV_KEY = 'OPENROUTER_API_KEY'

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash'
export const DEFAULT_OPENROUTER_MODEL = 'google/gemini-2.5-flash'
export const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models'
export const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions'
export const DEFAULT_MAX_INPUT_CHARS = 120_000

export type ExtractionPresetId = 'system_card' | 'sec_footnote' | 'usage_evidence' | 'claim_audit'
export type LlmProviderPreference = 'auto' | 'gemini' | 'openrouter'
export type ResolvedLlmProviderId = 'gemini' | 'openrouter'
export type GroundingStatus = 'grounded_exact' | 'grounded_normalized' | 'ungrounded_needs_review'

export interface ExtractionPresetSpec {
  readonly id: ExtractionPresetId
  readonly paperId: PrismaScreeningLog['paper_id']
  readonly targetTables: readonly DatasetTableName[]
  readonly description: string
  readonly epistemicGuards: readonly string[]
  readonly systemInstruction: string
  readonly envelopeSchema: z.ZodType
}

const wrapGrounded = <T extends z.ZodType>(recordSchema: T) =>
  z.object({
    record: recordSchema,
    verbatim_quote: z.string().min(8),
    confidence: z.enum(['high', 'medium', 'low']),
    reviewer_notes: z.string().nullable().default(null)
  })

const SystemCardEnvelopeSchema = z.object({
  evals: z.array(wrapGrounded(EvalObservationSchema)).default([]),
  compute: z.array(wrapGrounded(TrainingComputeRecordSchema)).default([]),
  usage_evidence: z.array(wrapGrounded(TrainingUsageEvidenceSchema)).default([]),
  claim_audits: z.array(wrapGrounded(ClaimAuditRecordSchema)).default([])
})

const SecFootnoteEnvelopeSchema = z.object({
  corporate_financials: z.array(wrapGrounded(CorporateFinancialSnapshotSchema)).default([]),
  structured_financing_deals: z.array(wrapGrounded(StructuredFinancingDealSchema)).default([])
})

const UsageEvidenceEnvelopeSchema = z.object({
  usage_evidence: z.array(wrapGrounded(TrainingUsageEvidenceSchema)).default([])
})

const ClaimAuditEnvelopeSchema = z.object({
  claim_audits: z.array(wrapGrounded(ClaimAuditRecordSchema)).default([])
})

export const EXTRACTION_PRESETS: Readonly<Record<ExtractionPresetId, ExtractionPresetSpec>> = {
  system_card: {
    id: 'system_card',
    paperId: 'paper_1',
    targetTables: ['evals', 'compute', 'usage_evidence', 'claim_audits'],
    description:
      'Extract self-reported benchmark scores, training compute/tokens, E1/E2 corpus disclosures, and public quantitative claims from a lab system/model card.',
    epistemicGuards: [
      'evals.source_type hard-clamped to "self_reported"',
      'EvalObservationSchema.strict() + FORBIDDEN_CONTAMINATION_KEYS rejection',
      'verbatim_quote verified against input text'
    ],
    systemInstruction: [
      'You are a strict scientific data-extraction assistant for the ai-research repository.',
      'Extract ONLY explicitly stated quantitative facts from the provided system/model card.',
      'NEVER fabricate numbers, NEVER include raw benchmark prompts, test inputs, or answer keys.',
      'Every extracted eval observation MUST set source_type to "self_reported" and include an exact verbatim_quote copied directly from the source text.',
      'Return ONLY valid JSON conforming strictly to the requested JSON Schema.'
    ].join(' '),
    envelopeSchema: SystemCardEnvelopeSchema
  },
  sec_footnote: {
    id: 'sec_footnote',
    paperId: 'paper_3',
    targetTables: ['corporate_financials', 'structured_financing_deals'],
    description:
      'Extract audited corporate financial snapshots (CapEx, debt, off-balance-sheet leases, GPU useful life, ASC 280 concentration) and SPV/structured-financing deals (ASC 810/842/606) from SEC 10-K/10-Q footnotes.',
    epistemicGuards: [
      'strict Zod numeric/GAAP enum validation',
      'verbatim_quote verified against SEC filing excerpt',
      'staging-only human review gate (never auto-merged)'
    ],
    systemInstruction: [
      'You are a forensic accounting extraction assistant for academic SEC EDGAR research.',
      'Extract ONLY audited figures and GAAP structures explicitly stated in the provided SEC filing excerpt.',
      'Convert all dollar amounts consistently to USD billions (*_usd_b) and attach an exact verbatim_quote from the filing for every record.',
      'Return ONLY valid JSON conforming strictly to the requested JSON Schema.'
    ].join(' '),
    envelopeSchema: SecFootnoteEnvelopeSchema
  },
  usage_evidence: {
    id: 'usage_evidence',
    paperId: 'paper_2',
    targetTables: ['usage_evidence'],
    description:
      'Extract strictly tiered E1-E4 training data usage records (open corpus mixes, licensing deals, court discovery, EU AI Act summaries) with verbatim quote grounding.',
    epistemicGuards: [
      'E4_EMPIRICAL_FORENSIC quarantine (forbids disclosed_open/settled_paid)',
      'token_share_low_pct <= token_share_high_pct check',
      'verbatim_quote verified against source document'
    ],
    systemInstruction: [
      'You are an epistemic evidence-ledger extractor for AI training-data provenance.',
      'Assign strict evidence tiers: E1_DISCLOSED_EXACT (open recipes), E2_DISCLOSED_QUALITATIVE (official disclosures/deals), E3_LEGAL_REGULATORY_RECORD (court/EU filings), E4_EMPIRICAL_FORENSIC (peer-reviewed audits).',
      'Attach an exact verbatim_quote from the document for every record and return ONLY valid JSON matching the schema.'
    ].join(' '),
    envelopeSchema: UsageEvidenceEnvelopeSchema
  },
  claim_audit: {
    id: 'claim_audit',
    paperId: 'paper_5',
    targetTables: ['claim_audits'],
    description:
      'Extract dated quantitative capability, timeline forecast, economic impact, safety RSP, or data-disclosure claims for skeptical auditing.',
    epistemicGuards: [
      'neutral quantitative claim extraction (zero ad hominem)',
      'verbatim_quote verified against source text',
      'staging-only human review gate'
    ],
    systemInstruction: [
      'You are a neutral scientific claim-auditing extractor.',
      'Extract ONLY dated, falsifiable quantitative or institutional claims stated in the text, avoiding partisan language.',
      'Attach an exact verbatim_quote from the document for every claim and return ONLY valid JSON matching the schema.'
    ].join(' '),
    envelopeSchema: ClaimAuditEnvelopeSchema
  }
}

export const isExtractionPresetId = (value: string): value is ExtractionPresetId =>
  Object.hasOwn(EXTRACTION_PRESETS, value)

export interface ProviderResolution {
  readonly ok: boolean
  readonly provider?: ResolvedLlmProviderId
  readonly apiKey?: string
  readonly envVar?: string
  readonly defaultModel?: string
  readonly missingEnvVars: readonly string[]
}

export const resolveLlmProvider = (
  preferred: LlmProviderPreference = 'auto',
  env: Readonly<Record<string, string | undefined>> = process.env
): ProviderResolution => {
  const geminiKey = env[GEMINI_ENV_KEY]?.trim() ?? ''
  const openRouterKey = env[OPENROUTER_ENV_KEY]?.trim() ?? ''

  if (preferred === 'gemini') {
    return geminiKey.length > 0
      ? {
          ok: true,
          provider: 'gemini',
          apiKey: geminiKey,
          envVar: GEMINI_ENV_KEY,
          defaultModel: DEFAULT_GEMINI_MODEL,
          missingEnvVars: []
        }
      : { ok: false, missingEnvVars: [GEMINI_ENV_KEY] }
  }

  if (preferred === 'openrouter') {
    return openRouterKey.length > 0
      ? {
          ok: true,
          provider: 'openrouter',
          apiKey: openRouterKey,
          envVar: OPENROUTER_ENV_KEY,
          defaultModel: DEFAULT_OPENROUTER_MODEL,
          missingEnvVars: []
        }
      : { ok: false, missingEnvVars: [OPENROUTER_ENV_KEY] }
  }

  if (geminiKey.length > 0) {
    return {
      ok: true,
      provider: 'gemini',
      apiKey: geminiKey,
      envVar: GEMINI_ENV_KEY,
      defaultModel: DEFAULT_GEMINI_MODEL,
      missingEnvVars: []
    }
  }
  if (openRouterKey.length > 0) {
    return {
      ok: true,
      provider: 'openrouter',
      apiKey: openRouterKey,
      envVar: OPENROUTER_ENV_KEY,
      defaultModel: DEFAULT_OPENROUTER_MODEL,
      missingEnvVars: []
    }
  }
  return { ok: false, missingEnvVars: [GEMINI_ENV_KEY, OPENROUTER_ENV_KEY] }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Recursively removes top-level/nested JSON Schema draft directives (`$schema`, `$id`)
 * that strict structured-output APIs (Gemini `responseJsonSchema`, OpenRouter `json_schema`) reject.
 */
export const sanitizeJsonSchemaForProvider = (node: unknown): unknown => {
  if (Array.isArray(node)) {
    return node.map(sanitizeJsonSchemaForProvider)
  }
  if (!isRecord(node)) {
    return node
  }
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(node)) {
    if (k === '$schema' || k === '$id') continue
    out[k] = sanitizeJsonSchemaForProvider(v)
  }
  return out
}

export const buildPresetJsonSchema = (presetId: ExtractionPresetId): Record<string, unknown> => {
  const spec = EXTRACTION_PRESETS[presetId]
  const raw = z.toJSONSchema(spec.envelopeSchema, { unrepresentable: 'any' })
  return sanitizeJsonSchemaForProvider(raw) as Record<string, unknown>
}

export const stripMarkdownJsonFence = (rawText: string): string => {
  const trimmed = rawText.trim()
  const match = trimmed.match(/^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i)
  return match?.[1] ? match[1].trim() : trimmed
}

const normalizeForQuoteMatch = (text: string): string =>
  text
    .replace(/-\r?\n\s*/g, '')
    .replace(/[‘’`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

const tokenizeAlnum = (text: string): string[] =>
  normalizeForQuoteMatch(text)
    .split(/[^a-z0-9.%$]+/)
    .filter((tok) => tok.length > 0)

export interface QuoteVerificationResult {
  readonly status: GroundingStatus
  readonly tokenOverlap: number
}

/**
 * Verifies that an LLM-supplied `verbatim_quote` actually occurs in the source document.
 * Checks exact match -> whitespace/punctuation-normalized match -> contiguous token-window overlap (>= 0.85).
 */
export const verifyVerbatimQuote = (sourceText: string, quote: string): QuoteVerificationResult => {
  const trimmedQuote = quote.trim()
  if (trimmedQuote.length === 0 || sourceText.length === 0) {
    return { status: 'ungrounded_needs_review', tokenOverlap: 0 }
  }
  if (sourceText.includes(trimmedQuote)) {
    return { status: 'grounded_exact', tokenOverlap: 1 }
  }
  const normSource = normalizeForQuoteMatch(sourceText)
  const normQuote = normalizeForQuoteMatch(trimmedQuote)
  if (normQuote.length > 0 && normSource.includes(normQuote)) {
    return { status: 'grounded_normalized', tokenOverlap: 1 }
  }

  const quoteTokens = tokenizeAlnum(trimmedQuote)
  const sourceTokens = tokenizeAlnum(sourceText)
  if (quoteTokens.length < 4 || sourceTokens.length === 0) {
    return { status: 'ungrounded_needs_review', tokenOverlap: 0 }
  }

  const quoteSet = new Set(quoteTokens)
  const windowSize = Math.min(sourceTokens.length, Math.max(quoteTokens.length, Math.ceil(quoteTokens.length * 1.5)))
  const counts = new Map<string, number>()
  let matchedUnique = 0

  for (let i = 0; i < windowSize; i += 1) {
    const tok = sourceTokens[i]
    if (tok && quoteSet.has(tok)) {
      const prev = counts.get(tok) ?? 0
      counts.set(tok, prev + 1)
      if (prev === 0) matchedUnique += 1
    }
  }
  let bestOverlap = matchedUnique / quoteSet.size

  for (let right = windowSize; right < sourceTokens.length; right += 1) {
    const entering = sourceTokens[right]
    const leaving = sourceTokens[right - windowSize]
    if (entering && quoteSet.has(entering)) {
      const prev = counts.get(entering) ?? 0
      counts.set(entering, prev + 1)
      if (prev === 0) matchedUnique += 1
    }
    if (leaving && quoteSet.has(leaving)) {
      const prev = counts.get(leaving) ?? 0
      if (prev <= 1) {
        counts.delete(leaving)
        matchedUnique -= 1
      } else {
        counts.set(leaving, prev - 1)
      }
    }
    const overlap = matchedUnique / quoteSet.size
    if (overlap > bestOverlap) bestOverlap = overlap
    if (bestOverlap >= 1) break
  }

  const rounded = Math.round(bestOverlap * 1000) / 1000
  return {
    status: rounded >= 0.85 ? 'grounded_normalized' : 'ungrounded_needs_review',
    tokenOverlap: rounded
  }
}

const FORBIDDEN_KEY_SET: ReadonlySet<string> = new Set(FORBIDDEN_CONTAMINATION_KEYS)

const findForbiddenKeys = (value: unknown, path = ''): string[] => {
  const hits: string[] = []
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      hits.push(...findForbiddenKeys(value[i], `${path}[${i}]`))
    }
    return hits
  }
  if (!isRecord(value)) return hits
  for (const [k, v] of Object.entries(value)) {
    const loc = path ? `${path}.${k}` : k
    if (FORBIDDEN_KEY_SET.has(k)) {
      hits.push(loc)
    }
    hits.push(...findForbiddenKeys(v, loc))
  }
  return hits
}

export interface ExtractionAuditItem {
  readonly table: DatasetTableName
  readonly index: number
  readonly recordKey: string
  readonly groundingStatus: GroundingStatus
  readonly tokenOverlap: number
  readonly confidence: 'high' | 'medium' | 'low'
  readonly verbatimQuote: string
  readonly clampedFields: readonly string[]
  readonly reviewerNotes: string | null
}

export interface ExtractionAuditReport {
  readonly runId: string
  readonly preset: ExtractionPresetId
  readonly provider: ResolvedLlmProviderId
  readonly model: string
  readonly sourceId: string
  readonly inputLabel: string
  readonly inputSha256: string
  readonly inputCharsOriginal: number
  readonly inputCharsSent: number
  readonly inputTruncated: boolean
  readonly extractedAt: string
  readonly totals: {
    readonly extracted: number
    readonly groundedExact: number
    readonly groundedNormalized: number
    readonly ungroundedNeedsReview: number
    readonly rejectedContamination: number
    readonly clampedCount: number
  }
  readonly items: readonly ExtractionAuditItem[]
}

export interface ExtractSourceMetadata {
  readonly title: string
  readonly authorsOrOrg: string
  readonly publishedAt: string
  readonly canonicalUrl: string
  readonly sourceKind?: PrimarySource['source_kind']
  readonly licenseSpdx?: string
}

export interface ExtractToStagingOptions {
  readonly rootDir: string
  readonly preset: ExtractionPresetId
  readonly inputText: string
  readonly inputLabel: string
  readonly sourceId: string
  readonly sourceMetadata?: ExtractSourceMetadata
  readonly provider?: LlmProviderPreference
  readonly model?: string
  readonly mode?: CacheMode
  readonly dryRun?: boolean
  readonly runId?: string
  readonly maxInputChars?: number
  readonly stagingBaseDir?: string
  readonly cacheDir?: string
  readonly geminiBaseUrl?: string
  readonly openRouterUrl?: string
  readonly env?: Readonly<Record<string, string | undefined>>
  readonly fetchFn?: HttpCacheClientOptions['fetchFn']
  readonly nowFn?: () => Date
  readonly sleepFn?: HttpCacheClientOptions['sleepFn']
  readonly signal?: AbortSignal
}

export type ExtractToStagingResult =
  | {
      readonly status: 'skipped_missing_env'
      readonly preset: ExtractionPresetId
      readonly providerRequested: LlmProviderPreference
      readonly missingEnvVars: readonly string[]
    }
  | {
      readonly status: 'completed'
      readonly preset: ExtractionPresetId
      readonly provider: ResolvedLlmProviderId
      readonly model: string
      readonly runId: string
      readonly audit: ExtractionAuditReport
      readonly auditPath: string | null
      readonly staged: StageRunResult
    }

interface GroundedEnvelopeItem {
  readonly record: Record<string, unknown>
  readonly verbatim_quote: string
  readonly confidence: 'high' | 'medium' | 'low'
  readonly reviewer_notes: string | null
}

const extractPrimaryKeyPreview = (table: DatasetTableName, record: Record<string, unknown>, idx: number): string => {
  const candidates = ['obs_id', 'record_id', 'evidence_id', 'claim_id', 'snapshot_id', 'deal_id']
  for (const field of candidates) {
    const val = record[field]
    if (typeof val === 'string' && val.length > 0) return val
  }
  return `${table}[${idx}]`
}

const buildUserPrompt = (params: {
  readonly preset: ExtractionPresetSpec
  readonly sourceId: string
  readonly inputLabel: string
  readonly text: string
}): string =>
  [
    `Preset: ${params.preset.id}`,
    `Target tables: ${params.preset.targetTables.join(', ')}`,
    `Required source_id / source_id_citation for every record: ${params.sourceId}`,
    `Document label: ${params.inputLabel}`,
    '',
    'Rules:',
    '1. Extract only facts explicitly grounded in the document text below.',
    '2. Every record must include a verbatim_quote copied directly from the document text.',
    '3. Omit tables with no grounded evidence (return empty arrays []).',
    '4. Return valid JSON only.',
    '',
    '--- DOCUMENT START ---',
    params.text,
    '--- DOCUMENT END ---'
  ].join('\n')

const renderGroundingAuditMarkdown = (audit: ExtractionAuditReport): string => {
  const lines: string[] = [
    '',
    '## Human Review Grounding Audit (LLM-Assisted Staging)',
    '',
    `- **Preset**: \`${audit.preset}\` · **Provider**: \`${audit.provider}\` · **Model**: \`${audit.model}\``,
    `- **Input**: \`${audit.inputLabel}\` (\`sha256=${audit.inputSha256.slice(0, 16)}...\`, ${audit.inputCharsSent}/${audit.inputCharsOriginal} chars${audit.inputTruncated ? ', **TRUNCATED**' : ''})`,
    `- **Grounding Summary**: ${audit.totals.extracted} extracted | **${audit.totals.groundedExact}** exact | **${audit.totals.groundedNormalized}** normalized | **${audit.totals.ungroundedNeedsReview}** ungrounded (review required) | **${audit.totals.clampedCount}** epistemic clamp(s) | **${audit.totals.rejectedContamination}** contamination rejection(s)`,
    `- **Detailed Audit Artifact**: \`extraction-audit.json\` (stored strictly in \`staging/\`, never merged into \`data/\`)`,
    ''
  ]

  if (audit.items.length > 0) {
    lines.push('| Table | Record | Grounding | Overlap | Confidence | Clamps | Quote Excerpt |')
    lines.push('| :--- | :--- | :--- | ---: | :--- | :--- | :--- |')
    for (const item of audit.items) {
      const quoteSnippet = item.verbatimQuote.replace(/\|/g, '\\|').replace(/\s+/g, ' ').slice(0, 90)
      const clamps = item.clampedFields.length > 0 ? item.clampedFields.join('; ') : '-'
      lines.push(
        `| \`${item.table}\` | \`${item.recordKey}\` | \`${item.groundingStatus}\` | ${item.tokenOverlap.toFixed(2)} | ${item.confidence} | ${clamps} | ${quoteSnippet} |`
      )
    }
    lines.push('')
  }

  return `${lines.join('\n')}\n`
}

const callLlmStructuredJson = async (params: {
  readonly http: HttpCacheClient
  readonly provider: ResolvedLlmProviderId
  readonly apiKey: string
  readonly model: string
  readonly preset: ExtractionPresetSpec
  readonly jsonSchema: Record<string, unknown>
  readonly userPrompt: string
  readonly geminiBaseUrl: string
  readonly openRouterUrl: string
  readonly signal?: AbortSignal
}): Promise<string> => {
  if (params.provider === 'gemini') {
    const endpoint = `${params.geminiBaseUrl.replace(/\/+$/, '')}/${encodeURIComponent(params.model)}:generateContent`
    const payload = {
      systemInstruction: {
        parts: [{ text: params.preset.systemInstruction }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: params.userPrompt }]
        }
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseJsonSchema: params.jsonSchema
      }
    }

    const res = await params.http.fetch({
      providerId: 'gemini-api',
      url: endpoint,
      method: 'POST',
      body: JSON.stringify(payload),
      slug: `gemini-${params.preset.id}`,
      extension: 'json',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': params.apiKey
      },
      signal: params.signal
    })

    const data = res.json<{
      readonly candidates?: readonly {
        readonly content?: { readonly parts?: readonly { readonly text?: string }[] }
      }[]
    }>()
    const parts = data.candidates?.[0]?.content?.parts ?? []
    const text = parts
      .map((p) => p.text ?? '')
      .join('')
      .trim()
    if (text.length === 0) {
      throw new Error('Gemini structured extraction returned an empty candidate text payload.')
    }
    return text
  }

  const payload = {
    model: params.model,
    temperature: 0,
    messages: [
      { role: 'system', content: params.preset.systemInstruction },
      { role: 'user', content: params.userPrompt }
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: `ai_research_${params.preset.id}`,
        strict: false,
        schema: params.jsonSchema
      }
    }
  }

  const res = await params.http.fetch({
    providerId: 'openrouter-llm',
    url: params.openRouterUrl,
    method: 'POST',
    body: JSON.stringify(payload),
    slug: `openrouter-${params.preset.id}`,
    extension: 'json',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
      'HTTP-Referer': 'https://github.com/nikdelvin/ai-research',
      'X-Title': 'ai-research-staging-extractor'
    },
    signal: params.signal
  })

  const data = res.json<{
    readonly choices?: readonly { readonly message?: { readonly content?: string | null } }[]
  }>()
  const text = (data.choices?.[0]?.message?.content ?? '').trim()
  if (text.length === 0) {
    throw new Error('OpenRouter structured extraction returned an empty message content payload.')
  }
  return text
}

/**
 * Zod-constrained LLM-assisted staging extractor (`GEMINI_API_KEY` or `OPENROUTER_API_KEY`).
 * Gracefully skips with `status: 'skipped_missing_env'` when keys are unset, enforces verbatim-quote
 * grounding verification and epistemic clamps, and stages strictly into `staging/<run-id>/` for
 * mandatory human review (never writes directly into canonical `data/`).
 */
export const extractToStaging = async (options: ExtractToStagingOptions): Promise<ExtractToStagingResult> => {
  const env = options.env ?? process.env
  const providerRequested = options.provider ?? 'auto'
  const resolved = resolveLlmProvider(providerRequested, env)

  if (!resolved.ok || !resolved.provider || !resolved.apiKey || !resolved.defaultModel) {
    return {
      status: 'skipped_missing_env',
      preset: options.preset,
      providerRequested,
      missingEnvVars: resolved.missingEnvVars
    }
  }

  const presetSpec = EXTRACTION_PRESETS[options.preset]
  const model = options.model?.trim() || resolved.defaultModel
  const nowFn = options.nowFn ?? (() => new Date())
  const startedAt = nowFn()
  const isoRunTs = startedAt
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')
  const runId = options.runId ?? `${isoRunTs}_${sanitizeSlug(`extract-${options.preset}`)}`
  const sweepId = sanitizeSlug(`sweep-${runId}`, 80)

  const maxChars = options.maxInputChars ?? DEFAULT_MAX_INPUT_CHARS
  const inputCharsOriginal = options.inputText.length
  const inputTruncated = inputCharsOriginal > maxChars
  const boundedText = inputTruncated ? options.inputText.slice(0, maxChars) : options.inputText
  const inputSha256 = sha256Hex(options.inputText)

  const rateLimiter = new RateLimiter({
    nowFn: () => nowFn().getTime(),
    sleepFn: options.sleepFn
  })
  const http = new HttpCacheClient({
    rootDir: options.rootDir,
    cacheDir: options.cacheDir,
    defaultMode: options.mode ?? 'cache-first-today',
    rateLimiter,
    fetchFn: options.fetchFn,
    nowFn,
    sleepFn: options.sleepFn,
    env
  })
  const prisma = new PrismaTracker({
    sweepId,
    paperId: presetSpec.paperId,
    databasesQueried: [`llm-staging:${resolved.provider}`],
    searchQueryExact: `preset=${options.preset} provider=${resolved.provider} model=${model} input=${options.inputLabel}`,
    gitSha: resolveGitSha(options.rootDir),
    executedAt: startedAt.toISOString()
  })

  const jsonSchema = buildPresetJsonSchema(options.preset)
  const userPrompt = buildUserPrompt({
    preset: presetSpec,
    sourceId: options.sourceId,
    inputLabel: options.inputLabel,
    text: boundedText
  })

  const rawCompletion = await callLlmStructuredJson({
    http,
    provider: resolved.provider,
    apiKey: resolved.apiKey,
    model,
    preset: presetSpec,
    jsonSchema,
    userPrompt,
    geminiBaseUrl: options.geminiBaseUrl ?? GEMINI_API_BASE_URL,
    openRouterUrl: options.openRouterUrl ?? OPENROUTER_CHAT_URL,
    signal: options.signal
  })

  const strippedJson = stripMarkdownJsonFence(rawCompletion)
  let rawParsed: unknown
  try {
    rawParsed = JSON.parse(strippedJson)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    throw new Error(`LLM extractor (${resolved.provider}/${model}) returned invalid JSON: ${msg}`)
  }

  if (!isRecord(rawParsed)) {
    throw new Error(`LLM extractor (${resolved.provider}/${model}) must return a JSON object root.`)
  }

  // Apply epistemic clamps & defense-in-depth contamination rejection BEFORE Zod validation
  const stagedTables: Partial<Record<DatasetTableName, unknown[]>> = {}
  const auditItems: ExtractionAuditItem[] = []
  let totalIdentified = 0
  let totalIncluded = 0
  let groundedExact = 0
  let groundedNormalized = 0
  let ungroundedNeedsReview = 0
  let rejectedContamination = 0
  let clampedCount = 0

  for (const table of presetSpec.targetTables) {
    const rawList = rawParsed[table]
    if (!Array.isArray(rawList) || rawList.length === 0) continue

    const cleanedRows: unknown[] = []
    for (let i = 0; i < rawList.length; i += 1) {
      totalIdentified += 1
      const item = rawList[i]
      if (!isRecord(item) || !isRecord(item.record)) {
        prisma.recordExcluded('malformed_envelope_item', 1)
        continue
      }

      const forbiddenHits = findForbiddenKeys(item.record)
      if (forbiddenHits.length > 0) {
        rejectedContamination += 1
        prisma.recordExcluded('forbidden_contamination_key', 1)
        continue
      }

      const quote = typeof item.verbatim_quote === 'string' ? item.verbatim_quote.trim() : ''
      if (quote.length < 8) {
        prisma.recordExcluded('missing_verbatim_quote', 1)
        continue
      }

      const record: Record<string, unknown> = { ...item.record }
      const clampedFields: string[] = []

      // Inject canonical source provenance FK deterministically
      if (table === 'usage_evidence') {
        if (record.source_id_citation !== options.sourceId) {
          record.source_id_citation = options.sourceId
          clampedFields.push(`source_id_citation -> ${options.sourceId}`)
        }
        if (
          record.evidence_tier === 'E4_EMPIRICAL_FORENSIC' &&
          (record.legal_or_epistemic_status === 'disclosed_open' || record.legal_or_epistemic_status === 'settled_paid')
        ) {
          record.legal_or_epistemic_status = 'forensic_contested'
          clampedFields.push('legal_or_epistemic_status -> forensic_contested (E4 quarantine)')
        }
      } else {
        if (record.source_id !== options.sourceId) {
          record.source_id = options.sourceId
          clampedFields.push(`source_id -> ${options.sourceId}`)
        }
      }

      // Hard epistemic clamp: system cards are ALWAYS self_reported
      if (options.preset === 'system_card' && table === 'evals' && record.source_type !== 'self_reported') {
        clampedFields.push(`source_type (${String(record.source_type ?? 'unset')}) -> self_reported`)
        record.source_type = 'self_reported'
      }

      if (clampedFields.length > 0) clampedCount += 1

      const grounding = verifyVerbatimQuote(options.inputText, quote)
      if (grounding.status === 'grounded_exact') groundedExact += 1
      else if (grounding.status === 'grounded_normalized') groundedNormalized += 1
      else ungroundedNeedsReview += 1

      const confidenceRaw = item.confidence
      const confidence: GroundedEnvelopeItem['confidence'] =
        confidenceRaw === 'high' || confidenceRaw === 'medium' || confidenceRaw === 'low' ? confidenceRaw : 'medium'
      const reviewerNotes = typeof item.reviewer_notes === 'string' ? item.reviewer_notes : null

      cleanedRows.push(record)
      totalIncluded += 1
      auditItems.push({
        table,
        index: cleanedRows.length - 1,
        recordKey: extractPrimaryKeyPreview(table, record, cleanedRows.length - 1),
        groundingStatus: grounding.status,
        tokenOverlap: grounding.tokenOverlap,
        confidence,
        verbatimQuote: quote,
        clampedFields,
        reviewerNotes
      })
    }

    if (cleanedRows.length > 0) {
      stagedTables[table] = cleanedRows
    }
  }

  // Optional metadata-only PrimarySource staging when sourceMetadata is supplied
  if (options.sourceMetadata) {
    const src: PrimarySource = {
      source_id: options.sourceId,
      source_kind:
        options.sourceMetadata.sourceKind ?? (options.preset === 'sec_footnote' ? 'sec_filing' : 'system_card'),
      title: options.sourceMetadata.title,
      authors_or_org: options.sourceMetadata.authorsOrOrg,
      published_at: options.sourceMetadata.publishedAt,
      captured_at: startedAt.toISOString(),
      canonical_url: options.sourceMetadata.canonicalUrl,
      wayback_url: null,
      license_spdx: options.sourceMetadata.licenseSpdx ?? 'Proprietary-Terms',
      storage_mode: 'metadata_only',
      content_sha256: inputSha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    }
    stagedTables.sources = [src]
  }

  prisma.recordIdentified(totalIdentified)
  prisma.recordDeduplicated(0)
  prisma.recordScreened(totalIdentified)
  prisma.recordIncluded(totalIncluded)
  const finalizedPrisma = prisma.finalize()

  const audit: ExtractionAuditReport = {
    runId,
    preset: options.preset,
    provider: resolved.provider,
    model,
    sourceId: options.sourceId,
    inputLabel: options.inputLabel,
    inputSha256,
    inputCharsOriginal,
    inputCharsSent: boundedText.length,
    inputTruncated,
    extractedAt: startedAt.toISOString(),
    totals: {
      extracted: totalIncluded,
      groundedExact,
      groundedNormalized,
      ungroundedNeedsReview,
      rejectedContamination,
      clampedCount
    },
    items: auditItems
  }

  const staged = stageRun({
    rootDir: options.rootDir,
    runId,
    adapterId: `llm-staging-${options.preset}`,
    providerId: resolved.provider === 'gemini' ? 'gemini-api' : 'openrouter',
    tables: stagedTables,
    prismaLog: finalizedPrisma.log,
    prismaWarnings: finalizedPrisma.warnings,
    cacheArtifacts: http.getRecordedArtifacts(),
    dryRun: options.dryRun,
    createdAt: startedAt.toISOString(),
    stagingBaseDir: options.stagingBaseDir
  })

  // Persist extraction-audit.json strictly inside staging/<run-id>/ (NOT stagedFiles so merge never copies it to repo root)
  let auditPath: string | null = null
  if (!options.dryRun) {
    const stagingBase = options.stagingBaseDir ?? join(options.rootDir, 'staging')
    const runDir = join(stagingBase, runId)
    mkdirSync(runDir, { recursive: true })
    auditPath = join(runDir, 'extraction-audit.json')
    writeFileSync(auditPath, `${JSON.stringify(audit, null, 2)}\n`, 'utf-8')

    const reportPath = join(runDir, 'report.md')
    if (existsSync(reportPath)) {
      appendFileSync(reportPath, renderGroundingAuditMarkdown(audit), 'utf-8')
    }
  }

  return {
    status: 'completed',
    preset: options.preset,
    provider: resolved.provider,
    model,
    runId,
    audit,
    auditPath,
    staged
  }
}

export const extractFileToStaging = async (
  filePath: string,
  options: Omit<ExtractToStagingOptions, 'inputText' | 'inputLabel'> & { readonly inputLabel?: string }
): Promise<ExtractToStagingResult> => {
  const inputText = readFileSync(filePath, 'utf-8')
  return extractToStaging({
    ...options,
    inputText,
    inputLabel: options.inputLabel ?? filePath
  })
}
