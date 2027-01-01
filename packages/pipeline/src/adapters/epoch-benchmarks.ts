import type {
  CompositeIndexPoint,
  EntityAlias,
  EvalObservation,
  ModelRelease,
  PrimarySource
} from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { extractZipEntries } from '../zip.ts'
import {
  inferEraId,
  inferFamilyId,
  inferOpenness,
  inferParamsFromModelName,
  sanitizeModelSlug
} from './epoch-models.ts'

export const EPOCH_BENCHMARK_DATA_ZIP_URL = 'https://epoch.ai/data/benchmark_data.zip'

type CsvRow = Readonly<Record<string, string>>

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export interface EpochBenchmarkMapping {
  readonly id: string
  readonly version: string
}

export const EPOCH_BENCHMARK_MAP: Readonly<Record<string, EpochBenchmarkMapping>> = {
  // Epoch AI in-house Inspect AI suites
  'GPQA diamond': { id: 'bench/gpqa-diamond', version: 'diamond' },
  'FrontierMath-2025-02-28-Private': { id: 'bench/frontiermath', version: 'tiers-1-3-2025-02' },
  'FrontierMath-Tier-4-2025-07-01-Private': { id: 'bench/frontiermath', version: 'tier-4-2025-07' },
  'FrontierMath-Tiers-1-3-v2-Private': { id: 'bench/frontiermath', version: 'tiers-1-3-v2' },
  'FrontierMath-Tier-4-v2-Private': { id: 'bench/frontiermath', version: 'tier-4-v2' },
  'MATH level 5': { id: 'bench/math', version: 'level-5' },
  'OTIS Mock AIME 2024-2025': { id: 'bench/aime-2025', version: 'otis-mock-2024-2025' },
  'SimpleQA Verified': { id: 'bench/simpleqa', version: 'verified' },
  'SWE-Bench verified': { id: 'bench/swe-bench-verified', version: 'epoch-verified' },
  'Chess Puzzles': { id: 'bench/chess-puzzles', version: 'v1' },
  'EBR-bench': { id: 'bench/ebr-bench', version: 'v1' },
  'Mystery Game Puzzles': { id: 'bench/mystery-game-puzzles', version: 'v1' },
  MirrorCode: { id: 'bench/mirrorcode', version: 'v1' },
  'Furniture Assembly': { id: 'bench/furniture-assembly', version: 'v1' },
  SpireClimb: { id: 'bench/spireclimb', version: 'v1' },

  // External / ECI matrix benchmarks
  'Aider polyglot': { id: 'bench/aider-polyglot', version: 'polyglot' },
  ANLI: { id: 'bench/anli', version: 'v1' },
  'ARC-AGI': { id: 'bench/arc-agi-1', version: 'v1' },
  'ARC-AGI-2': { id: 'bench/arc-agi-2', version: 'v2' },
  'ARC AI2': { id: 'bench/arc-challenge', version: 'challenge' },
  Balrog: { id: 'bench/balrog', version: 'v1' },
  BBH: { id: 'bench/bbh', version: 'v1' },
  CadEval: { id: 'bench/cadeval', version: 'v1' },
  Cybench: { id: 'bench/cybench', version: 'unguided' },
  'DeepResearch Bench': { id: 'bench/deepresearch-bench', version: 'v1' },
  'Fiction.LiveBench': { id: 'bench/fiction-livebench', version: '16k' },
  GeoBench: { id: 'bench/geobench', version: 'v1' },
  GSM8K: { id: 'bench/gsm8k', version: 'v1' },
  'GSO-Bench': { id: 'bench/gso-bench', version: 'opt-at-1' },
  HellaSwag: { id: 'bench/hellaswag', version: 'v1' },
  LAMBADA: { id: 'bench/lambada', version: 'v1' },
  MMLU: { id: 'bench/mmlu', version: 'v1' },
  OpenBookQA: { id: 'bench/openbookqa', version: 'v1' },
  OSWorld: { id: 'bench/osworld-verified', version: 'v1' },
  'OSWorld 2.0': { id: 'bench/osworld-verified', version: 'v2' },
  PIQA: { id: 'bench/piqa', version: 'v1' },
  SimpleBench: { id: 'bench/simplebench', version: 'v1' },
  'Terminal Bench': { id: 'bench/terminal-bench', version: 'v2' },
  'The Agent Company': { id: 'bench/the-agent-company', version: 'v1' },
  TriviaQA: { id: 'bench/triviaqa', version: 'v1' },
  VPCT: { id: 'bench/vpct', version: 'v1' },
  WeirdML: { id: 'bench/weirdml', version: 'v1' },
  'WeirdML v3': { id: 'bench/weirdml', version: 'v3' },
  Winogrande: { id: 'bench/winogrande', version: 'v1' },
  'APEX-Agents': { id: 'bench/apex-agents', version: 'v1' },
  PostTrainBench: { id: 'bench/posttrainbench', version: 'v1' },
  'CritPt v2': { id: 'bench/critpt', version: 'v2' },
  ExploitBench: { id: 'bench/exploitbench', version: 'v1' },
  'Remote Labor Index': { id: 'bench/remote-labor-index', version: 'v1' },
  GDPval: { id: 'bench/gdpval', version: 'v1' },
  'CL-bench': { id: 'bench/cl-bench', version: 'v1' },
  'CL-bench Life': { id: 'bench/cl-bench', version: 'life' },
  'Surface Evolver Bench': { id: 'bench/surface-evolver-bench', version: 'v1' },
  'METR Time Horizons': { id: 'bench/metr-horizon-score', version: 'eci-avg-score' },
  ProofBench: { id: 'bench/proofbench', version: 'v1' },
  FrontierCode: { id: 'bench/frontiercode', version: 'v1' },
  LMCA: { id: 'bench/lmca', version: 'v1' },
  DTBench: { id: 'bench/dtbench', version: 'v1' },
  FrontierSWE: { id: 'bench/frontierswe', version: 'v1' },
  MazeBench: { id: 'bench/mazebench', version: 'v1' }
}

export const FLAGSHIP_INSPECT_FILES: readonly { readonly file: string; readonly benchmarkName: string }[] = [
  { file: 'gpqa_diamond.csv', benchmarkName: 'GPQA diamond' },
  { file: 'frontiermath.csv', benchmarkName: 'FrontierMath-2025-02-28-Private' },
  { file: 'frontiermath_tiers_1_3_v2.csv', benchmarkName: 'FrontierMath-Tiers-1-3-v2-Private' },
  { file: 'frontiermath_tier_4.csv', benchmarkName: 'FrontierMath-Tier-4-2025-07-01-Private' },
  { file: 'frontiermath_tier_4_v2.csv', benchmarkName: 'FrontierMath-Tier-4-v2-Private' },
  { file: 'math_level_5.csv', benchmarkName: 'MATH level 5' },
  { file: 'otis_mock_aime_2024_2025.csv', benchmarkName: 'OTIS Mock AIME 2024-2025' },
  { file: 'simpleqa_verified.csv', benchmarkName: 'SimpleQA Verified' },
  { file: 'swe_bench_verified.csv', benchmarkName: 'SWE-Bench verified' }
]

const round2 = (v: number): number => Math.round(v * 100) / 100

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (!raw) return null
  const trimmed = raw.trim()
  if (trimmed.length === 0) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

const parseNonNegativeNumber = (raw: string | undefined): number | null => {
  const n = parseFiniteNumber(raw)
  return n !== null && n >= 0 ? n : null
}

const INDEPENDENT_SOURCE_RE =
  /leaderboard|vals\.ai|arcprize|conceptualreasoning|weirdml|aider\.chat|tbench\.ai|simple-bench|crfm|helm|balrogai|frontierswe|frontiercode|geobench|osworld|os world|gso-bench|theagentcompany|metr\.org|metr\s*-|futuresearch|lmcouncil|cognition\.com|cybench|cadeval|mazebench|vpct|fiction\.live|surface-evolver|dashboard|epoch\.ai/i

const SELF_REPORTED_SOURCE_RE =
  /technical report|model card|\breport\b|announ?cement|\bblog\b|model family|open models|open foundation|mixtral of experts|textbooks are all you need|falcon series|baichuan 2|llama 2|llama 3|claude 3|gemini 1\.5|gpt-4|qwen|deepseek|gemma|phi-3|phi-1\.5|yi:|nemotron|palm 2|xgen|intellect-1|grok 4/i

export const classifyEpochSourceType = (sourceFile: string, rawSource: string): EvalObservation['source_type'] => {
  if (sourceFile.length > 0 && !sourceFile.endsWith('_external.csv')) {
    return 'independent'
  }
  const trimmed = rawSource.trim()
  if (trimmed.length === 0) return 'independent'
  if (INDEPENDENT_SOURCE_RE.test(trimmed)) return 'independent'
  if (SELF_REPORTED_SOURCE_RE.test(trimmed)) return 'self_reported'
  return 'independent'
}

export const inferEpochReasoningEffort = (params: {
  readonly modelVersion: string
  readonly reasoningEffort?: string
}): EvalObservation['reasoning_effort'] => {
  const explicit = (params.reasoningEffort ?? '').trim().toLowerCase()
  if (explicit.length > 0) {
    if (/^(max|promax|high_reasoning)$/.test(explicit)) return 'max'
    if (/^(xhigh|extra[\s_-]?high|proxhigh)$/.test(explicit)) return 'xhigh'
    if (/^(high|64k|32k)$/.test(explicit)) return 'high'
    if (/^(medium|med|16k)$/.test(explicit)) return 'medium'
    if (/^(low|minimal|4k|2k|1k)$/.test(explicit)) return 'low'
    if (/^(none|no[\s_-]?thinking|off)$/.test(explicit)) return 'none'
  }
  const parenMatch = params.modelVersion.match(/\((\d+)k\s+thinking\)/i)
  if (parenMatch?.[1]) {
    const budgetK = Number(parenMatch[1])
    if (budgetK >= 120) return 'max'
    if (budgetK >= 48) return 'xhigh'
    if (budgetK >= 23) return 'high'
    if (budgetK >= 8) return 'medium'
    if (budgetK >= 1) return 'low'
  }
  const suffixMatch = params.modelVersion.trim().match(/_([^_]+)$/)
  const suffix = suffixMatch?.[1]?.toLowerCase() ?? ''
  if (!suffix) return null
  if (suffix === 'max' || suffix === 'promax' || suffix === '120k') return 'max'
  if (
    suffix === 'xhigh' ||
    suffix === 'proxhigh' ||
    suffix === '64k' ||
    suffix === '60k' ||
    suffix === '59k' ||
    suffix === '48k'
  ) {
    return 'xhigh'
  }
  if (suffix === 'high' || suffix === '32k' || suffix === '27k' || suffix === '24k' || suffix === '23k') {
    return 'high'
  }
  if (
    suffix === 'medium' ||
    suffix === 'med' ||
    suffix === '16k' ||
    suffix === '15k' ||
    suffix === '12k' ||
    suffix === '8k'
  ) {
    return 'medium'
  }
  if (suffix === 'low' || suffix === 'minimal' || suffix === '4k' || suffix === '2k' || suffix === '1k') {
    return 'low'
  }
  if (suffix === 'none') return 'none'
  return null
}

const NEGATIVE_THINKING_RE =
  /(?:no[\s_-]+thinking|non[\s_-]+thinking|unknown[\s_-]+thinking|non[\s_-]+reasoning|_none$|_unknown$)/i
const EXPLICIT_THINKING_MV_RE = /(?:_thinking|-thinking|-reasoner|-reasoning|deep-think)(?:$|-|_|\s)/i
const EXPLICIT_THINKING_DISPLAY_RE = /\((?:default\s+)?thinking(?:\b|;|\))/i

export const inferElicitationMode = (params: {
  readonly modelVersion: string
  readonly displayName?: string
  readonly reasoningEffort?: string
  readonly harnessOrAgent?: string
  readonly shots?: string
}): EvalObservation['elicitation_mode'] => {
  const effort = inferEpochReasoningEffort({
    modelVersion: params.modelVersion,
    reasoningEffort: params.reasoningEffort
  })
  if (effort === 'max') return 'ttc_max'
  if (effort === 'xhigh' || effort === 'high') return 'ttc_high'
  if (effort === 'medium') return 'ttc_med'
  if (effort === 'low') return 'ttc_low'
  if (effort === 'none') return 'zero_shot'
  if (params.harnessOrAgent && params.harnessOrAgent.trim().length > 0) {
    return 'agent_scaffold'
  }
  const shotsNum = parseFiniteNumber(params.shots)
  if (shotsNum !== null && shotsNum > 0) {
    return 'few_shot'
  }
  const combined = `${params.modelVersion} ${params.displayName ?? ''}`
  if (
    !NEGATIVE_THINKING_RE.test(combined) &&
    (EXPLICIT_THINKING_MV_RE.test(params.modelVersion) ||
      (params.displayName !== undefined && EXPLICIT_THINKING_DISPLAY_RE.test(params.displayName)))
  ) {
    return 'cot'
  }
  return 'zero_shot'
}

const inferHarnessName = (params: {
  readonly sourceFile: string
  readonly rawRow?: CsvRow
  readonly sourceType: EvalObservation['source_type']
}): string => {
  const rawAgent =
    params.rawRow?.Agent?.trim() || params.rawRow?.Harness?.trim() || params.rawRow?.Scaffold?.trim() || ''
  if (rawAgent.length > 0) return rawAgent
  if (params.sourceFile.length > 0 && !params.sourceFile.endsWith('_external.csv')) {
    return 'epoch-inspect-ai'
  }
  return params.sourceType === 'self_reported' ? 'lab-self-report' : 'external-leaderboard'
}

const extractObservedDate = (
  rawRow: CsvRow | undefined,
  fallbackDate: string,
  benchIntroDate: string | null,
  capturedDate: string
): string => {
  const explicitCandidates = [rawRow?.['Started at'], rawRow?.['Run date']]
  let chosen = ''
  for (const c of explicitCandidates) {
    const trimmed = (c ?? '').trim().slice(0, 10)
    if (ISO_DATE_RE.test(trimmed)) {
      chosen = trimmed
      break
    }
  }
  if (!chosen) {
    const fallbackCandidates = [rawRow?.['Release date'], fallbackDate, capturedDate]
    for (const c of fallbackCandidates) {
      const trimmed = (c ?? '').trim().slice(0, 10)
      if (ISO_DATE_RE.test(trimmed)) {
        chosen = trimmed
        break
      }
    }
    if (!chosen) chosen = capturedDate
    // Fallback model release dates must never precede the benchmark's own introduction date
    if (benchIntroDate && ISO_DATE_RE.test(benchIntroDate) && chosen < benchIntroDate) {
      chosen = benchIntroDate <= capturedDate ? benchIntroDate : capturedDate
    }
  } else if (benchIntroDate && ISO_DATE_RE.test(benchIntroDate)) {
    // Guard against upstream run dates >30 days earlier than benchmark introduction
    const diffDays = (Date.parse(`${chosen}T00:00:00Z`) - Date.parse(`${benchIntroDate}T00:00:00Z`)) / 86_400_000
    if (diffDays < -30) {
      chosen = benchIntroDate <= capturedDate ? benchIntroDate : capturedDate
    }
  }
  return chosen
}

const computeCiBounds = (
  scorePct: number,
  rawRow: CsvRow | undefined
): { readonly ciLow: number | null; readonly ciHigh: number | null } => {
  if (!rawRow) return { ciLow: null, ciHigh: null }

  const explicitLow = parseFiniteNumber(rawRow['Score 95% CI low'])
  const explicitHigh = parseFiniteNumber(rawRow['Score 95% CI high'])
  if (explicitLow !== null && explicitHigh !== null) {
    const scale = explicitHigh <= 1.05 && scorePct > 1.5 ? 100 : 1
    const low = round2(Math.max(0, Math.min(scorePct, explicitLow * scale)))
    const high = round2(Math.min(100, Math.max(scorePct, explicitHigh * scale)))
    return { ciLow: low, ciHigh: high }
  }

  const pmCi =
    parseNonNegativeNumber(rawRow['Score 95% CI (±)']) ??
    parseNonNegativeNumber(rawRow['CRI-rescaled score 95% CI (±)'])
  if (pmCi !== null) {
    const halfWidth = pmCi <= 1 && scorePct > 1.5 ? pmCi * 100 : pmCi
    return {
      ciLow: round2(Math.max(0, scorePct - halfWidth)),
      ciHigh: round2(Math.min(100, scorePct + halfWidth))
    }
  }

  const se =
    parseNonNegativeNumber(rawRow.stderr) ??
    parseNonNegativeNumber(rawRow['Accuracy SE']) ??
    parseNonNegativeNumber(rawRow['Accuracy Standard Error'])
  if (se !== null) {
    const halfWidth = 1.96 * (se <= 1 ? se * 100 : se)
    return {
      ciLow: round2(Math.max(0, scorePct - halfWidth)),
      ciHigh: round2(Math.min(100, scorePct + halfWidth))
    }
  }

  return { ciLow: null, ciHigh: null }
}

interface ModelMetaInfo {
  readonly modelName: string
  readonly displayName: string
  readonly org: string
  readonly date: string
  readonly accessibility: string
}

export interface EpochBenchmarksUrls {
  readonly zipUrl?: string
}

export const createEpochBenchmarksAdapter = (urls: EpochBenchmarksUrls = {}): SyncAdapter => {
  const zipUrl = urls.zipUrl ?? EPOCH_BENCHMARK_DATA_ZIP_URL

  return {
    id: 'epoch-benchmarks',
    providerId: 'epoch-benchmarks',
    description:
      'Epoch AI Benchmarks & Capabilities Index (CC BY 4.0): 292 ECI composites, full 59-benchmark ECI matrix, and multi-effort Inspect AI evaluations',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const zipRes = await ctx.http.fetch({
        providerId: 'epoch-benchmarks',
        url: zipUrl,
        slug: 'benchmark-data',
        extension: 'zip',
        signal: ctx.signal
      })

      const entries = extractZipEntries(zipRes.bytes)
      const readCsv = (filePath: string): readonly CsvRow[] => {
        const bytes = entries.get(filePath)
        if (!bytes) return []
        return parseCsvObjects(Buffer.from(bytes).toString('utf-8'))
      }

      const eciRows = readCsv('epoch_capabilities_index/eci_scores.csv')
      const procRows = readCsv('epoch_capabilities_index/processed_data_for_eci.csv')
      const metaRows = readCsv('benchmark_metadata.csv')
      const modelMetaRows = readCsv('model_metadata.csv')

      const capturedDate = zipRes.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-epoch-benchmark-data-${capturedDate}`, 100)

      let latestDate = '2023-01-01'
      for (const r of eciRows) {
        const d = (r.date ?? '').trim()
        if (ISO_DATE_RE.test(d) && d > latestDate) latestDate = d
      }
      const indexVersion = `eci-${latestDate.slice(0, 7)}`

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Epoch AI Benchmarks & ECI Dataset Snapshot (${capturedDate})`,
          authors_or_org: 'Epoch AI',
          published_at: latestDate,
          captured_at: zipRes.fetchedAt,
          canonical_url: zipUrl,
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only',
          content_sha256: zipRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Index benchmark_metadata.csv -> source_file
      const sourceFileByBench = new Map<string, string>()
      for (const r of metaRows) {
        const b = (r.benchmark ?? '').trim()
        const f = (r.source_file ?? '').trim()
        if (b.length > 0 && f.length > 0) sourceFileByBench.set(b, f)
      }

      // Index model_metadata.csv & eci_scores.csv for model_version -> Model info resolution
      const metaByModelVersion = new Map<string, ModelMetaInfo>()
      const metaByModelName = new Map<string, ModelMetaInfo>()

      for (const r of eciRows) {
        const modelName = (r.Model ?? '').trim()
        if (modelName.length === 0) continue
        const info: ModelMetaInfo = {
          modelName,
          displayName: (r['Display name'] ?? '').trim(),
          org: (r.Organization ?? '').trim(),
          date: (r.date ?? '').trim(),
          accessibility: (r['Model accessibility'] ?? '').trim()
        }
        metaByModelName.set(modelName, info)
      }

      for (const r of modelMetaRows) {
        const mv = (r.model_version ?? '').trim()
        const group = (r.model_group ?? '').trim()
        const display = (r.display_name ?? '').trim()
        const modelName = group || display
        if (mv.length === 0 || modelName.length === 0) continue
        const info: ModelMetaInfo = {
          modelName,
          displayName: display,
          org: (r.organization ?? '').trim(),
          date: (r.date ?? '').trim(),
          accessibility: (r.accessibility ?? '').trim()
        }
        metaByModelVersion.set(mv, info)
        if (!metaByModelName.has(modelName)) {
          metaByModelName.set(modelName, info)
        }
      }

      // Track existing canonical models so we NEVER overwrite richer P2.02 metadata
      const modelReleaseById = new Map<string, string>()
      const existingCanonicalModelIds = new Set<string>()
      for (const r of [
        ...loadCanonicalTable(ctx.rootDir, 'models'),
        ...loadCanonicalTable(ctx.rootDir, 'models_tier2')
      ]) {
        if (typeof r.id === 'string') {
          existingCanonicalModelIds.add(r.id)
          if (typeof r.release_date === 'string' && ISO_DATE_RE.test(r.release_date)) {
            modelReleaseById.set(r.id, r.release_date)
          }
        }
      }

      const newlyMintedModels: ModelRelease[] = []
      const newAliases: EntityAlias[] = []
      const mintedByEpochName = new Map<string, string>()
      const usedMintedIds = new Set<string>(existingCanonicalModelIds)

      const resolveOrAutoMintModel = (
        rawModelName: string,
        fallbackOrg: string,
        fallbackDate: string,
        fallbackAccess: string
      ): string | null => {
        const cleanName = rawModelName.trim()
        if (cleanName.length === 0) return null

        const alreadyMinted = mintedByEpochName.get(cleanName)
        if (alreadyMinted) return alreadyMinted

        // Try existing aliases (epoch-models first, then epoch-benchmarks)
        const hitModels = ctx.aliases.lookup('model', 'epoch-models', cleanName)
        if (hitModels.resolved) return hitModels.canonicalId

        const hitBench = ctx.aliases.lookup('model', 'epoch-benchmarks', cleanName)
        if (hitBench.resolved) return hitBench.canonicalId

        // Auto-register unmatched ECI / benchmarked model into models_tier2 + aliases.yaml
        const info = metaByModelName.get(cleanName)
        const releaseDate = ISO_DATE_RE.test(info?.date ?? '')
          ? (info?.date as string)
          : ISO_DATE_RE.test(fallbackDate)
            ? fallbackDate
            : ''
        if (!ISO_DATE_RE.test(releaseDate)) return null

        const rawOrg = (info?.org || fallbackOrg || '').split(',')[0]?.trim() ?? ''
        let orgId = 'other-industry'
        if (rawOrg.length > 0) {
          const orgHit = ctx.aliases.resolve('org', 'epoch-models', rawOrg)
          orgId = orgHit.resolved ? orgHit.canonicalId : 'other-industry'
        } else {
          const lower = cleanName.toLowerCase()
          if (/(?:^|\b)(?:code)?qwen/.test(lower)) orgId = 'alibaba-qwen'
          else if (/^deepseek[-_\s]/.test(lower)) orgId = 'deepseek'
          else if (/^internlm[-_\s]/.test(lower)) orgId = 'shanghai-ai-lab'
          else if (/^yi[-_\s]\d/.test(lower)) orgId = '01-ai'
          else if (/^palm[-_\s]?2/.test(lower)) orgId = 'google-deepmind'
          else if (/^chatglm/.test(lower)) orgId = 'zhipu-ai'
          else if (/^granite[-_\s]/.test(lower)) orgId = 'ibm'
          else if (/^seed[-_\s]oss/.test(lower)) orgId = 'bytedance'
          else if (/^(?:open[-_]?llama|vicuna)/.test(lower)) orgId = 'uc-berkeley'
        }

        const baseSlug = sanitizeModelSlug(cleanName)
        const year = releaseDate.slice(0, 4)
        let candidateId = `${orgId}/${baseSlug}`
        if (usedMintedIds.has(candidateId)) {
          candidateId = `${orgId}/${baseSlug}-${year}`
        }
        let suffix = 2
        while (usedMintedIds.has(candidateId)) {
          candidateId = `${orgId}/${baseSlug}-${year}-${suffix}`
          suffix += 1
        }
        usedMintedIds.add(candidateId)
        mintedByEpochName.set(cleanName, candidateId)

        const { openness_level, license_spdx } = inferOpenness(info?.accessibility || fallbackAccess || '')
        const isReasoning = /(^|\b)(o1|o3|o4|deepseek-r1|qwq|think|reasoning)\b/i.test(cleanName)
        const modality_class: ModelRelease['modality_class'] = isReasoning ? 'llm_reasoning' : 'llm_text'
        const inferredParams = inferParamsFromModelName(`${cleanName} ${candidateId}`)

        newlyMintedModels.push({
          id: candidateId,
          family_id: inferFamilyId(cleanName, orgId),
          org_id: orgId,
          era_id: inferEraId(releaseDate, cleanName),
          tier: 2,
          name: cleanName,
          release_date: releaseDate,
          parent_model_id: null,
          modality_class,
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level,
          license_spdx,
          architecture_type: null,
          is_standalone_release: false,
          params_total_b: inferredParams.totalB,
          params_active_b: inferredParams.activeB,
          context_window_tokens: null,
          effective_context_95pct: null,
          post_training_tags: isReasoning ? ['rlvr_grpo', 'ttc'] : [],
          consumer_hw_runnable_date: null,
          primary_source_ids: [sourceId],
          summary: `Auto-registered from Epoch AI Benchmarks/ECI${rawOrg ? ` | Org: ${rawOrg}` : ''}`
        })

        newAliases.push({
          canonical_id: candidateId,
          entity_type: 'model',
          provider_id: 'epoch-models',
          external_id: cleanName
        })

        return candidateId
      }

      // 1. Ingest all ECI composite scores (eci_scores.csv)
      const composites: CompositeIndexPoint[] = []
      const seenCompositeIds = new Set<string>()

      for (const row of eciRows) {
        const modelName = (row.Model ?? '').trim()
        const eciVal = parseFiniteNumber(row.eci)
        const eciDate = (row.date ?? '').trim()
        if (modelName.length === 0 || eciVal === null || !ISO_DATE_RE.test(eciDate)) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        ctx.prisma.recordIdentified(1)

        const canonicalModelId = resolveOrAutoMintModel(
          modelName,
          row.Organization ?? '',
          eciDate,
          row['Model accessibility'] ?? ''
        )
        if (!canonicalModelId) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('unresolved_entity', 1)
          continue
        }

        const pointId = sanitizeSlug(`eci-${canonicalModelId.replace('/', '-')}-${indexVersion}`, 115)
        if (seenCompositeIds.has(pointId)) {
          ctx.prisma.recordDeduplicated(1)
          continue
        }
        seenCompositeIds.add(pointId)
        ctx.prisma.recordScreened(1)

        const ciLow = parseFiniteNumber(row.eci_ci_low)
        const ciHigh = parseFiniteNumber(row.eci_ci_high)

        composites.push({
          point_id: pointId,
          model_id: canonicalModelId,
          index_id: 'epoch_eci',
          index_version: indexVersion,
          value: round2(eciVal),
          ci_low: ciLow !== null ? round2(ciLow) : null,
          ci_high: ciHigh !== null ? round2(ciHigh) : null,
          vote_count: null,
          elicitation_mode: null,
          observed_at: eciDate,
          source_id: sourceId
        })
        ctx.prisma.recordIncluded(1)
      }

      // Lazy cache of parsed raw CSVs indexed by Model version
      const rawCsvIndexCache = new Map<string, Map<string, CsvRow>>()
      const getRawRowForModelVersion = (sourceFile: string, modelVersion: string): CsvRow | undefined => {
        if (sourceFile.length === 0 || modelVersion.length === 0) return undefined
        let idx = rawCsvIndexCache.get(sourceFile)
        if (!idx) {
          idx = new Map<string, CsvRow>()
          for (const r of readCsv(sourceFile)) {
            const mv = (r['Model version'] ?? '').trim()
            if (mv.length > 0 && !idx.has(mv)) idx.set(mv, r)
          }
          rawCsvIndexCache.set(sourceFile, idx)
        }
        return idx.get(modelVersion)
      }

      const evals: EvalObservation[] = []
      const seenObsIds = new Set<string>()
      const coveredModelVersionBenchKeys = new Set<string>()
      const benchIntroById = new Map<string, string>()
      for (const bRow of loadCanonicalTable(ctx.rootDir, 'benchmarks')) {
        if (typeof bRow.id === 'string' && typeof bRow.introduced_date === 'string') {
          benchIntroById.set(bRow.id, bRow.introduced_date)
        }
      }

      // 2. Pass A: Flagship Epoch Inspect AI CSVs (preserves multi-effort variants + SWE-bench Verified)
      for (const spec of FLAGSHIP_INSPECT_FILES) {
        const mapping = EPOCH_BENCHMARK_MAP[spec.benchmarkName]
        if (!mapping) continue
        const rows = readCsv(spec.file)

        for (const row of rows) {
          ctx.prisma.recordIdentified(1)
          const mv = (row['Model version'] ?? '').trim()
          const rawScore = parseFiniteNumber(row['Best score (across scorers)']) ?? parseFiniteNumber(row.mean_score)
          if (mv.length === 0 || rawScore === null || rawScore < 0 || rawScore > 1.0001) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const mvInfo = metaByModelVersion.get(mv)
          const fallbackModelName =
            mvInfo?.modelName ?? mv.replace(/_(low|medium|med|high|xhigh|max|none|minimal)$/i, '')
          const fallbackDate = (row['Release date'] ?? '').trim()
          const mvOverrideHit = mv.length > 0 ? ctx.aliases.lookup('model', 'epoch-benchmarks', mv) : null
          const canonicalModelId = mvOverrideHit?.resolved
            ? mvOverrideHit.canonicalId
            : resolveOrAutoMintModel(
                fallbackModelName,
                mvInfo?.org || row.Organization || '',
                mvInfo?.date || fallbackDate,
                mvInfo?.accessibility || ''
              )

          if (!canonicalModelId) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('unresolved_entity', 1)
            continue
          }

          const benchSlug = mapping.id.replace('bench/', '')
          const obsId = sanitizeSlug(`obs-epoch-${benchSlug}-${mapping.version}-${sanitizeModelSlug(mv)}`, 118)
          if (seenObsIds.has(obsId)) {
            ctx.prisma.recordDeduplicated(1)
            continue
          }
          seenObsIds.add(obsId)
          ctx.prisma.recordScreened(1)

          const scorePct = round2(Math.min(100, Math.max(0, rawScore * 100)))
          const { ciLow, ciHigh } = computeCiBounds(scorePct, row)
          const benchIntro = benchIntroById.get(mapping.id) ?? null
          const observedAt = extractObservedDate(
            row,
            mvInfo?.date || fallbackDate || capturedDate,
            benchIntro,
            capturedDate
          )
          const elicitationMode = inferElicitationMode({ modelVersion: mv, displayName: mvInfo?.displayName })
          const reasoningEffort = inferEpochReasoningEffort({ modelVersion: mv })

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: mapping.id,
            benchmark_version: mapping.version,
            score: scorePct,
            ci_low: ciLow,
            ci_high: ciHigh,
            harness_name: 'epoch-inspect-ai',
            harness_version: null,
            elicitation_mode: elicitationMode,
            reasoning_effort: reasoningEffort,
            inference_cost_usd_per_task: null,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: 'independent',
            observed_at: observedAt,
            source_id: sourceId
          })

          coveredModelVersionBenchKeys.add(`${mapping.id}::${mapping.version}::${mv}`)
          ctx.prisma.recordIncluded(1)
        }
      }

      // 3. Pass B: Full 59-Benchmark ECI Matrix (processed_data_for_eci.csv, skipping exact Pass A duplicates)
      for (const row of procRows) {
        ctx.prisma.recordIdentified(1)
        const benchName = (row.benchmark ?? '').trim()
        const mapping = EPOCH_BENCHMARK_MAP[benchName]
        if (!mapping) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('unmapped_benchmark', 1)
          continue
        }

        const mv = (row.model_version ?? '').trim()
        const pairKey = `${mapping.id}::${mapping.version}::${mv}`
        if (mv.length > 0 && coveredModelVersionBenchKeys.has(pairKey)) {
          ctx.prisma.recordDeduplicated(1)
          continue
        }

        const perf = parseFiniteNumber(row.performance)
        if (perf === null || perf < 0 || perf > 1.0001) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('invalid_score', 1)
          continue
        }

        const sourceFile = sourceFileByBench.get(benchName) ?? ''
        const rawRow = getRawRowForModelVersion(sourceFile, mv)

        const modelName = (row.Model ?? row.model ?? '').trim()
        const fallbackDate = (row.date ?? rawRow?.['Release date'] ?? '').trim()
        const mvOverrideHit = mv.length > 0 ? ctx.aliases.lookup('model', 'epoch-benchmarks', mv) : null
        const canonicalModelId = mvOverrideHit?.resolved
          ? mvOverrideHit.canonicalId
          : resolveOrAutoMintModel(modelName, rawRow?.Organization ?? '', fallbackDate, '')
        if (!canonicalModelId) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('unresolved_entity', 1)
          continue
        }

        const benchSlug = mapping.id.replace('bench/', '')
        const variantKey = mv.length > 0 ? sanitizeModelSlug(mv) : canonicalModelId.replace('/', '-')
        const obsId = sanitizeSlug(`obs-epoch-${benchSlug}-${mapping.version}-${variantKey}`, 118)
        if (seenObsIds.has(obsId)) {
          ctx.prisma.recordDeduplicated(1)
          continue
        }
        seenObsIds.add(obsId)
        ctx.prisma.recordScreened(1)

        const rawSource = (row.source || rawRow?.Source || '').trim()
        const sourceType = classifyEpochSourceType(sourceFile, rawSource)
        const harnessName = inferHarnessName({ sourceFile, rawRow, sourceType })
        const rawEffort = rawRow?.['Reasoning effort'] ?? rawRow?.['Reasoning level']
        const mvInfo = mv.length > 0 ? metaByModelVersion.get(mv) : undefined
        const elicitationMode = inferElicitationMode({
          modelVersion: mv,
          displayName: mvInfo?.displayName,
          reasoningEffort: rawEffort,
          harnessOrAgent: rawRow?.Agent ?? rawRow?.Harness ?? rawRow?.Scaffold,
          shots: rawRow?.Shots
        })
        const reasoningEffort = inferEpochReasoningEffort({ modelVersion: mv, reasoningEffort: rawEffort })

        const scorePct = round2(Math.min(100, Math.max(0, perf * 100)))
        const { ciLow, ciHigh } = computeCiBounds(scorePct, rawRow)
        const benchIntro = benchIntroById.get(mapping.id) ?? null
        const rawObservedAt = extractObservedDate(rawRow, fallbackDate || capturedDate, benchIntro, capturedDate)
        const overrideReleaseDate = mvOverrideHit?.resolved ? modelReleaseById.get(canonicalModelId) : undefined
        const observedAt =
          overrideReleaseDate && rawObservedAt < overrideReleaseDate ? overrideReleaseDate : rawObservedAt
        const costPerTask =
          parseNonNegativeNumber(rawRow?.['Cost per task']) ?? parseNonNegativeNumber(rawRow?.['Cost per run'])
        const tokensPerTaskRaw = parseNonNegativeNumber(rawRow?.['Tokens per task'])
        const tokensPerTask = tokensPerTaskRaw !== null ? Math.round(tokensPerTaskRaw) : null

        evals.push({
          obs_id: obsId,
          model_id: canonicalModelId,
          benchmark_id: mapping.id,
          benchmark_version: mapping.version,
          score: scorePct,
          ci_low: ciLow,
          ci_high: ciHigh,
          harness_name: harnessName,
          harness_version: null,
          elicitation_mode: elicitationMode,
          reasoning_effort: reasoningEffort,
          inference_cost_usd_per_task: costPerTask !== null ? round2(costPerTask) : null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: tokensPerTask,
          source_type: sourceType,
          observed_at: observedAt,
          source_id: sourceId
        })

        if (mv.length > 0) coveredModelVersionBenchKeys.add(pairKey)
        ctx.prisma.recordIncluded(1)
      }

      return {
        databasesQueried: ['epoch-benchmarks'],
        searchQueryExact: `GET ${zipUrl} | eci_scores + processed_data_for_eci (59 benchmarks) + 9 flagship Inspect AI CSVs`,
        tables: {
          sources,
          models_tier2: newlyMintedModels,
          aliases: newAliases,
          composites,
          evals
        }
      }
    }
  }
}

export const epochBenchmarksAdapter: SyncAdapter = createEpochBenchmarksAdapter()
