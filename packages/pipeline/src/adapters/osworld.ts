import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { excelSerialToIsoDate, parseXlsxWorkbook } from '../xlsx.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { expandDateVariants } from './litellm-history.ts'

export const OSWORLD_VERIFIED_XLSX_URL = 'https://os-world.github.io/static/data/osworld_verified_results.xlsx'
export const OSWORLD_SELF_REPORTED_XLSX_URL = 'https://os-world.github.io/static/data/self_reported_results.xlsx'

const OSWORLD_ORG_TO_CANONICAL: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  'google deepmind': 'google-deepmind',
  meta: 'meta-ai',
  'meta superintelligence labs': 'meta-ai',
  deepseek: 'deepseek',
  alibaba: 'alibaba-qwen',
  'alibaba cloud, qwen team': 'alibaba-qwen',
  'qwen team, alibaba group': 'alibaba-qwen',
  qwen: 'alibaba-qwen',
  'bytedance seed': 'bytedance',
  'bytedance seed & tsinghua university': 'bytedance',
  'moonshot ai': 'moonshot-ai',
  'zhipu ai': 'zhipu-ai',
  'z.ai': 'zhipu-ai',
  mistral: 'mistral-ai',
  xai: 'xai',
  minimax: 'minimax',
  'tsinghua university & zhipu ai': 'tsinghua-university'
}

const STATIC_OSWORLD_ANCHORS: Readonly<Record<string, string>> = {
  'openai:computer-use-preview': 'openai/computer-using-agent-cua',
  'openai:openai-cua-4o': 'openai/computer-using-agent-cua',
  'openai:o3': 'openai/o3',
  'openai:gpt-3.5': 'openai/gpt-3.5-turbo',
  'openai:gpt-4': 'openai/gpt-4-0314',
  'openai:gpt-4-vision': 'openai/gpt-4v',
  'openai:gpt-4-vision-0409': 'openai/gpt-4-turbo-apr-2024',
  'openai:gpt-4v': 'openai/gpt-4v',
  'openai:gpt-4o': 'openai/gpt-4o-2024-05',
  'openai:gpt-4.1': 'openai/gpt-4.1',
  'openai:gpt-5': 'openai/gpt-5',
  'openai:gpt-5.1': 'openai/gpt-5.1',
  'openai:gpt-5.2': 'openai/gpt-5.2',
  'openai:gpt-5.4': 'openai/gpt-5.4',
  'openai:gpt-5.5': 'openai/gpt-5.5',
  'anthropic:claude-3.5': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3-5-sonnet': 'anthropic/claude-3.5-sonnet-october-2024',
  'anthropic:claude-3.7': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3-7-sonnet-20250219': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  'anthropic:claude-4-sonnet-20250514': 'anthropic/claude-4-sonnet',
  'anthropic:claude-4-sonnet': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4': 'anthropic/claude-4-sonnet',
  'anthropic:claude-sonnet-4-5-20250929': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4.5': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-4.5-sonnet': 'anthropic/claude-sonnet-4.5',
  'anthropic:claude-sonnet-4-6': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-sonnet-4.6': 'anthropic/claude-sonnet-4.6',
  'anthropic:sonnet-4.6': 'anthropic/claude-sonnet-4.6',
  'anthropic:claude-opus-4': 'anthropic/claude-opus-4',
  'anthropic:claude-opus-4.5': 'anthropic/claude-opus-4.5',
  'anthropic:opus-4.5': 'anthropic/claude-opus-4.5',
  'anthropic:claude-opus-4.6': 'anthropic/claude-opus-4.6',
  'anthropic:opus-4.6': 'anthropic/claude-opus-4.6',
  'anthropic:claude-opus-4.7': 'anthropic/claude-opus-4.7',
  'anthropic:opus-4.7': 'anthropic/claude-opus-4.7',
  'anthropic:claude-opus-5': 'anthropic/claude-opus-5',
  'anthropic:opus-5': 'anthropic/claude-opus-5',
  'anthropic:claude-opus-5.5': 'anthropic/claude-opus-5.5',
  'anthropic:claude-fable-5': 'anthropic/claude-fable-5',
  'google-deepmind:gemini-pro-vision': 'google-deepmind/gemini-1.0-pro',
  'google-deepmind:gemini-pro-1.5': 'google-deepmind/gemini-1.5-pro',
  'google-deepmind:gemini-1.5-pro': 'google-deepmind/gemini-1.5-pro',
  'google-deepmind:gemini-2.5-pro': 'google-deepmind/gemini-2.5-pro-jun-2025',
  'google-deepmind:gemini-2.5-flash': 'google-deepmind/gemini-2.5-flash-jun-2025',
  'google-deepmind:gemini-3-pro': 'google-deepmind/gemini-3-pro',
  'google-deepmind:gemini-3.1-pro': 'google-deepmind/gemini-3.1-pro',
  'alibaba-qwen:qwen-vl-max-0809': 'alibaba-qwen/qwen-vl-max',
  'alibaba-qwen:qwen2.5-vl-72b': 'alibaba-qwen/qwen2.5-vl-72b-instruct',
  'alibaba-qwen:qwen2.5-vl-72b-instruct': 'alibaba-qwen/qwen2.5-vl-72b-instruct',
  'alibaba-qwen:qwen-3.7-plus': 'alibaba-qwen/qwen3.7-plus',
  'alibaba-qwen:qwen3.7-plus': 'alibaba-qwen/qwen3.7-plus',
  'bytedance:uitars-1.5-7b': 'bytedance/ui-tars-1.5-7b',
  'bytedance:ui-tars-1.5-7b': 'bytedance/ui-tars-1.5-7b',
  'bytedance:seed-1.8': 'bytedance/doubao-seed-1.8',
  'bytedance:seed1.5-vl': 'bytedance/seed1.5-vl',
  'moonshot-ai:kimi-k2.5': 'moonshot-ai/kimi-k2.5',
  'moonshot-ai:kimi-k2.6': 'moonshot-ai/kimi-k2.6',
  'meta-ai:muse-spark-1.1': 'meta-ai/muse-spark-1.1',
  'tsinghua-university:cogagent': 'tsinghua-university/cogagent',
  'mistral-ai:mixtral-8x7b': 'mistral-ai/mixtral-8x7b'
}

const SHEET_OBS_MODE: Readonly<Record<string, string>> = {
  Screenshot: 'screenshot',
  A11y_tree: 'a11y',
  Screenshot_A11y_tree: 'screenshot-a11y',
  'Set-of-Mark': 'set-of-mark'
}

const MONTHS_MAP: Readonly<Record<string, string>> = {
  jan: '01',
  january: '01',
  feb: '02',
  february: '02',
  mar: '03',
  march: '03',
  apr: '04',
  april: '04',
  may: '05',
  jun: '06',
  june: '06',
  jul: '07',
  july: '07',
  aug: '08',
  august: '08',
  sep: '09',
  sept: '09',
  september: '09',
  oct: '10',
  october: '10',
  nov: '11',
  november: '11',
  dec: '12',
  december: '12'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const MULTI_MODEL_PLUS_RE =
  /\b(?:opus|sonnet|gpt|o3|o4|gemini|kimi|qwen|claude|deepseek|llama|glm)[^+]{0,30}\+\s*(?:opus|sonnet|gpt|o3|o4|gemini|kimi|qwen|claude|deepseek|llama|glm)/i

const round2 = (v: number): number => Math.round(v * 100) / 100
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (!raw) return null
  const cleaned = raw.trim().replace(/%$/, '')
  if (cleaned.length === 0) return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

export const parseOsWorldDate = (raw: string | undefined, fallback: string): string => {
  if (!raw) return fallback
  const trimmed = raw.trim()
  if (ISO_DATE_RE.test(trimmed.slice(0, 10))) return trimmed.slice(0, 10)
  // Excel serial number (e.g. "45866" or "46235")
  if (/^\d{5}(?:\.\d+)?$/.test(trimmed)) {
    const iso = excelSerialToIsoDate(Number(trimmed))
    if (iso) return iso
  }
  // Range or English month date (e.g. "Dec 15, 2026", "Oct 26–Nov 4, 2026", "April 23, 2024")
  const allDates = [...trimmed.matchAll(/\b([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})\b/g)]
  const lastDate = allDates[allDates.length - 1]
  if (lastDate?.[1] && lastDate[2] && lastDate[3]) {
    const mm = MONTHS_MAP[lastDate[1].toLowerCase()]
    if (mm) {
      return `${lastDate[3]}-${mm}-${lastDate[2].padStart(2, '0')}`
    }
  }
  return fallback
}

const inferOsWorldOrg = (modelToken: string, rawInst: string): string | null => {
  const lower = modelToken.trim().toLowerCase()
  if (lower.includes('claude') || /^(opus|sonnet|haiku|fable)\s+\d/.test(lower)) return 'anthropic'
  if (/^(gpt-|gpt\s+\d|o1\b|o3\b|o4\b|computer-use-preview|openai\s+cua)/.test(lower)) return 'openai'
  if (lower.includes('gemini')) return 'google-deepmind'
  if (lower.includes('qwen')) return 'alibaba-qwen'
  if (lower.includes('kimi')) return 'moonshot-ai'
  if (lower.includes('muse spark') || lower.includes('llama')) return 'meta-ai'
  if (lower.includes('cogagent')) return 'tsinghua-university'
  if (lower.includes('mixtral') || lower.includes('mistral')) return 'mistral-ai'
  if (
    lower.includes('ui-tars') ||
    lower.includes('uitars') ||
    lower.includes('seed-') ||
    lower.includes('seed1') ||
    lower.includes('doubao')
  ) {
    return 'bytedance'
  }
  if (lower.includes('deepseek')) return 'deepseek'
  if (lower.includes('glm')) return 'zhipu-ai'
  if (lower.includes('grok')) return 'xai'
  return OSWORLD_ORG_TO_CANONICAL[rawInst.trim().toLowerCase()] ?? null
}

export interface ParsedOsWorldLabel {
  readonly kind: 'ok'
  readonly harnessName: string
  readonly modelProbe: string
  readonly extraQualifiers: readonly string[]
}

export const parseOsWorldModelLabel = (
  rawLabel: string,
  approachType: string
): ParsedOsWorldLabel | { readonly kind: 'exclude'; readonly reason: string } => {
  const cleaned = rawLabel.trim()
  if (cleaned.length === 0) return { kind: 'exclude', reason: 'undisclosed_base_model' }
  if (MULTI_MODEL_PLUS_RE.test(cleaned)) {
    return { kind: 'exclude', reason: 'multi_model_ensemble' }
  }

  const qualifiers: string[] = []
  // Extract step count, bBoN N=k, and oracle gold-reward flags if embedded in label
  const stepMatch = cleaned.match(/\b(\d+)\s*steps?\b/i)
  if (stepMatch?.[1]) qualifiers.push(`${stepMatch[1]}steps`)
  const bbonMatch = cleaned.match(/\bbBoN\s*\(\s*N\s*=\s*(\d+)\s*\)/i)
  if (bbonMatch?.[1]) qualifiers.push(`bbon-n${bbonMatch[1]}`)
  if (/\bgui\s*\+\s*(?:shell|terminal)\b/i.test(cleaned)) qualifiers.push('coding')
  if (/\bgold\s+reward\b/i.test(cleaned)) qualifiers.push('gold-reward-oracle')

  // Preserve checkpoint date tag like "(0409)" before stripping parentheticals & bracket notes like [1m]
  const stripped = cleaned
    .replace(/\s*\((\d{4})\)/g, '-$1')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s+bBoN\b.*$/i, '')
    .trim()

  // Split "Harness w/ Model" or "Harness w. Model" pattern
  const withMatch = stripped.match(/^(.+?)\s+w[/.]\s+(.+)$/i)
  if (withMatch?.[1] && withMatch[2]) {
    const harnessName = withMatch[1].trim()
    const modelProbe = withMatch[2].trim()
    if (MULTI_MODEL_PLUS_RE.test(modelProbe) || modelProbe.includes('+')) {
      return { kind: 'exclude', reason: 'multi_model_ensemble' }
    }
    return { kind: 'ok', harnessName, modelProbe, extraQualifiers: qualifiers }
  }

  const isFramework = /agentic framework/i.test(approachType)
  return {
    kind: 'ok',
    harnessName: isFramework ? stripped : 'osworld-native-cua',
    modelProbe: stripped,
    extraQualifiers: qualifiers
  }
}

const reconcileOsWorldModel = (params: {
  readonly modelProbe: string
  readonly rawInstitution: string
  readonly observedAt: string
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const probe = params.modelProbe.trim()
  if (probe.length === 0) return null

  const org = inferOsWorldOrg(probe, params.rawInstitution)
  if (!org) return null

  const slug = sanitizeModelSlug(probe)
  const candidates = new Set<string>([probe.toLowerCase(), slug])
  if (org === 'anthropic') {
    const shortM = probe.match(/^(opus|sonnet|haiku|fable)\s+(.+)$/i)
    if (shortM?.[1] && shortM[2]) {
      candidates.add(sanitizeModelSlug(`claude-${shortM[1]}-${shortM[2]}`))
    }
  }

  // Date-aware Claude 3.5 Sonnet checkpoint disambiguation (June vs. October 2024)
  if (org === 'anthropic' && (slug === 'claude-3.5' || slug === 'claude-3.5-sonnet' || slug === 'claude-3-5-sonnet')) {
    const ckpt =
      params.observedAt < '2024-10-22'
        ? 'anthropic/claude-3.5-sonnet-2024-06'
        : 'anthropic/claude-3.5-sonnet-october-2024'
    if (params.canonicalModels.has(ckpt)) return ckpt
  }

  // 1. Static anchors first
  for (const c of candidates) {
    const anchor = STATIC_OSWORLD_ANCHORS[`${org}:${c}`]
    if (anchor && params.canonicalModels.has(anchor)) return anchor
  }

  // 2. Existing canonical aliases
  for (const provider of ['osworld', 'openrouter', 'models-dev', 'lmarena', 'terminal-bench', 'epoch-models']) {
    for (const ext of [probe, slug]) {
      const hit = params.ctx.aliases.lookup('model', provider, ext)
      if (hit.resolved && hit.canonicalId && params.canonicalModels.has(hit.canonicalId)) {
        if (hit.canonicalId.startsWith(`${org}/`)) return hit.canonicalId
      }
    }
  }

  // 3. Direct org-scoped canonical ID lookup
  const orgModels = params.modelsByOrg.get(org)
  if (orgModels) {
    for (const c of candidates) {
      for (const variant of expandDateVariants(c)) {
        const fullId = `${org}/${variant}`
        if (orgModels.has(fullId)) return fullId
      }
      const fullId = `${org}/${c}`
      if (orgModels.has(fullId)) return fullId
    }
  }

  return null
}

const buildDeterministicObsId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export interface OsWorldAdapterOptions {
  readonly verifiedUrl?: string
  readonly selfReportedUrl?: string
}

export const createOsWorldAdapter = (options: OsWorldAdapterOptions = {}): SyncAdapter => {
  const verifiedUrl = options.verifiedUrl ?? OSWORLD_VERIFIED_XLSX_URL
  const selfReportedUrl = options.selfReportedUrl ?? OSWORLD_SELF_REPORTED_XLSX_URL

  return {
    id: 'osworld',
    providerId: 'osworld',
    description:
      'OSWorld-Verified & Self-Reported Desktop OS Autonomy (Apache-2.0 XLSX): step budgets (15-150), a11y/coding/multi-rollout tags, and strict verified vs. v1-raw separation',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const canonicalModels = new Set<string>()
      const modelsByOrg = new Map<string, Set<string>>()
      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          const id = row.id
          if (typeof id !== 'string') continue
          canonicalModels.add(id)
          const slash = id.indexOf('/')
          if (slash > 0) {
            const org = id.slice(0, slash)
            let set = modelsByOrg.get(org)
            if (!set) {
              set = new Set<string>()
              modelsByOrg.set(org, set)
            }
            set.add(id)
          }
        }
      }

      const verRes = await ctx.http.fetch({
        providerId: 'osworld',
        url: verifiedUrl,
        slug: 'osworld-verified-results',
        extension: 'xlsx',
        signal: ctx.signal
      })
      const selfRes = await ctx.http.fetch({
        providerId: 'osworld',
        url: selfReportedUrl,
        slug: 'osworld-self-reported-results',
        extension: 'xlsx',
        signal: ctx.signal
      })

      const verCaptured = verRes.fetchedAt.slice(0, 10)
      const selfCaptured = selfRes.fetchedAt.slice(0, 10)
      const verSourceId = sanitizeSlug(`src-osworld-verified-${verCaptured}`, 118)
      const selfSourceId = sanitizeSlug(`src-osworld-self-reported-${selfCaptured}`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: verSourceId,
          source_kind: 'dataset',
          title: `OSWorld-Verified Audited Leaderboard Snapshot (${verCaptured})`,
          authors_or_org: 'Xie et al. / XLANG Lab (OSWorld)',
          published_at: verCaptured,
          captured_at: verRes.fetchedAt,
          canonical_url: verifiedUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: verRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: selfSourceId,
          source_kind: 'dataset',
          title: `OSWorld Self-Reported Leaderboard Snapshot (${selfCaptured})`,
          authors_or_org: 'Xie et al. / XLANG Lab (OSWorld)',
          published_at: selfCaptured,
          captured_at: selfRes.fetchedAt,
          canonical_url: selfReportedUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'structured_digest_only',
          content_sha256: selfRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenObsIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      const emitAlias = (canonicalId: string, ext: string): void => {
        const cleaned = ext.trim()
        if (cleaned.length === 0) return
        const key = `model::osworld::${cleaned}`
        if (seenAliasKeys.has(key)) return
        seenAliasKeys.add(key)
        newAliases.push({
          canonical_id: canonicalId,
          entity_type: 'model',
          provider_id: 'osworld',
          external_id: cleaned
        })
      }

      // 1. OSWorld-Verified (Eval Results sheet)
      const verWorkbook = parseXlsxWorkbook(verRes.bytes)
      const verRows = verWorkbook.get('Eval Results') ?? [...verWorkbook.values()][0] ?? []

      for (let i = 0; i < verRows.length; i += 1) {
        const row = verRows[i]
        if (!row) continue
        const rawModel = (row.Model ?? '').trim()
        const rawScoreStr = (row['Success rate'] ?? '').trim()
        if (rawModel.length === 0 && rawScoreStr.length === 0) continue

        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)

        const score = parseFiniteNumber(rawScoreStr)
        if (score === null || score < 0 || score > 100.01) {
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const approach = (row['Approach type'] ?? '').trim()
        const parsedLabel = parseOsWorldModelLabel(rawModel, approach)
        if (parsedLabel.kind === 'exclude') {
          ctx.prisma.recordExcluded(parsedLabel.reason, 1)
          continue
        }

        const observedAt = parseOsWorldDate(row.Date, verCaptured)
        const canonicalModelId = reconcileOsWorldModel({
          modelProbe: parsedLabel.modelProbe,
          rawInstitution: row.Institution ?? '',
          observedAt,
          ctx,
          canonicalModels,
          modelsByOrg
        })
        if (!canonicalModelId) {
          ctx.aliases.resolve('model', 'osworld', parsedLabel.modelProbe)
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }

        const maxSteps = (row['Max steps'] ?? '').trim()
        const a11y = /^yes$/i.test((row['Additional a11y tree used'] ?? '').trim())
        const coding = /^yes$/i.test((row['Additional coding-based action'] ?? '').trim())
        const multiRollout = /^yes$/i.test((row['Multiple rollout'] ?? '').trim())
        const versionParts: string[] = []
        if (/^\d+$/.test(maxSteps)) versionParts.push(`${maxSteps}steps`)
        versionParts.push(a11y ? 'screenshot-a11y' : 'screenshot')
        if (coding) versionParts.push('coding')
        if (multiRollout) versionParts.push('multi-rollout')
        for (const q of parsedLabel.extraQualifiers) {
          if (!versionParts.includes(q)) versionParts.push(q)
        }
        const harnessVersion = versionParts.join('|')

        const obsId = buildDeterministicObsId(
          'obs-osw-ver',
          `${rawModel}-${maxSteps || 'na'}-${a11y ? 'a11y' : 'scr'}-${coding ? 'code' : 'gui'}-${multiRollout ? 'mr' : 'sr'}-${observedAt}-${i}`
        )
        if (seenObsIds.has(obsId)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          continue
        }
        seenObsIds.add(obsId)

        evals.push({
          obs_id: obsId,
          model_id: canonicalModelId,
          benchmark_id: 'bench/osworld-verified',
          benchmark_version: 'verified',
          score: clampPct(score),
          ci_low: null,
          ci_high: null,
          harness_name: parsedLabel.harnessName,
          harness_version: harnessVersion,
          elicitation_mode: 'agent_scaffold',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: observedAt,
          source_id: verSourceId
        })
        emitAlias(canonicalModelId, parsedLabel.modelProbe)
        ctx.prisma.recordIncluded(1)
      }

      // 2. OSWorld Self-Reported (4 observation-space sheets)
      const selfWorkbook = parseXlsxWorkbook(selfRes.bytes)
      for (const [sheetName, rows] of selfWorkbook.entries()) {
        const obsMode = SHEET_OBS_MODE[sheetName] ?? sanitizeSlug(sheetName, 24)
        for (let i = 0; i < rows.length; i += 1) {
          const row = rows[i]
          if (!row) continue
          const rawModel = (row.Model ?? '').trim()
          const rawScoreStr = (row.Score ?? '').trim()
          if (rawModel.length === 0 && rawScoreStr.length === 0) continue

          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const score = parseFiniteNumber(rawScoreStr)
          if (score === null || score < 0 || score > 100.01) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const parsedLabel = parseOsWorldModelLabel(rawModel, 'Agentic framework')
          if (parsedLabel.kind === 'exclude') {
            ctx.prisma.recordExcluded(parsedLabel.reason, 1)
            continue
          }

          const observedAt = parseOsWorldDate(row.Date, selfCaptured)
          const canonicalModelId = reconcileOsWorldModel({
            modelProbe: parsedLabel.modelProbe,
            rawInstitution: row.Institution ?? '',
            observedAt,
            ctx,
            canonicalModels,
            modelsByOrg
          })
          if (!canonicalModelId) {
            ctx.aliases.resolve('model', 'osworld', parsedLabel.modelProbe)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const details = (row.Details ?? '').trim()
          const isVerifiedSplit =
            /osworld-verified|361\s*tasks|360\s*tasks|test_nogdrive/i.test(`${rawModel} ${details}`) ||
            (sheetName === 'Screenshot' && observedAt >= '2025-07-01')

          const versionParts: string[] = [obsMode]
          const stepM = `${rawModel} ${details}`.match(/(?:max\s*steps?:?\s*(\d+)|(\d+)\s*-?\s*steps?)/i)
          const steps = stepM?.[1] ?? stepM?.[2]
          if (steps) versionParts.unshift(`${steps}steps`)
          if (/\b(?:shell|terminal|coding)\b/i.test(`${rawModel} ${details}`)) versionParts.push('coding')
          for (const q of parsedLabel.extraQualifiers) {
            if (!versionParts.includes(q)) versionParts.push(q)
          }
          const harnessVersion = [...new Set(versionParts)].join('|')

          const obsId = buildDeterministicObsId(`obs-osw-sr-${obsMode}`, `${rawModel}-${observedAt}-${i}`)
          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenObsIds.add(obsId)

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: 'bench/osworld-verified',
            benchmark_version: isVerifiedSplit ? 'verified' : 'v1-raw',
            score: clampPct(score),
            ci_low: null,
            ci_high: null,
            harness_name: parsedLabel.harnessName,
            harness_version: harnessVersion,
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: null,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: 'self_reported',
            observed_at: observedAt,
            source_id: selfSourceId
          })
          emitAlias(canonicalModelId, parsedLabel.modelProbe)
          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['osworld'],
        searchQueryExact: `GET ${verifiedUrl} + ${selfReportedUrl} | verified & self-reported single-model runs`,
        tables: {
          sources,
          aliases: newAliases,
          evals
        }
      }
    }
  }
}

export const osworldAdapter: SyncAdapter = createOsWorldAdapter()
