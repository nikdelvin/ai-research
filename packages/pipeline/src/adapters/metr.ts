import type {
  CompositeIndexPoint,
  EntityAlias,
  EvalObservation,
  PrimarySource,
  RealWorldImpactStudyInput
} from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'

export const METR_HORIZON_V1_0_URL = 'https://metr.org/assets/benchmark_results_1_0.yaml'
export const METR_HORIZON_V1_1_URL = 'https://metr.org/assets/benchmark_results_1_1.yaml'
export const METR_RUNS_V1_0_URL =
  'https://raw.githubusercontent.com/METR/eval-analysis-public/main/reports/time-horizon-1-0/data/raw/runs.jsonl'
export const METR_RUNS_V1_1_URL =
  'https://raw.githubusercontent.com/METR/eval-analysis-public/main/reports/time-horizon-1-1/data/raw/runs.jsonl'
export const METR_EARLY_2025_RCT_CSV_URL =
  'https://raw.githubusercontent.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/main/data_complete.csv'
export const METR_FEB_2026_UPLIFT_URL = 'https://metr.org/blog/2026-02-24-uplift-update/'
export const METR_NOV_2026_PILOT_URL = 'https://metr.org/notes/2026-11-30-measuring-ai-uplift-on-a-fixed-research-task/'

const STATIC_METR_MODEL_MAP: Readonly<Record<string, string>> = {
  // OpenAI
  gpt2: 'openai/gpt-2-xl',
  'gpt-2': 'openai/gpt-2-xl',
  davinci_002: 'openai/gpt-3.5-davinci-002',
  'davinci-002': 'openai/gpt-3.5-davinci-002',
  gpt_3_5_turbo_instruct: 'openai/gpt-3.5-turbo-instruct',
  'gpt-3.5-turbo-instruct': 'openai/gpt-3.5-turbo-instruct',
  gpt_4: 'openai/gpt-4-0314',
  'gpt-4': 'openai/gpt-4-0314',
  'gpt-4-0314': 'openai/gpt-4-0314',
  gpt_4_1106: 'openai/gpt-4-turbo-nov-2023',
  'gpt-4-1106': 'openai/gpt-4-turbo-nov-2023',
  gpt_4_turbo: 'openai/gpt-4-turbo-apr-2024',
  'gpt-4-turbo': 'openai/gpt-4-turbo-apr-2024',
  gpt_4o: 'openai/gpt-4o-2024-05',
  'gpt-4o': 'openai/gpt-4o-2024-05',
  o1_preview: 'openai/o1-preview',
  'o1-preview': 'openai/o1-preview',
  o1_elicited: 'openai/o1',
  o1: 'openai/o1',
  o3: 'openai/o3',
  'o4-mini': 'openai/o4-mini',
  'gpt-oss-120b': 'openai/gpt-oss-120b',
  gpt_5: 'openai/gpt-5',
  'gpt-5': 'openai/gpt-5',
  gpt_5_2025_08_07: 'openai/gpt-5',
  'gpt-5-2025-08-07': 'openai/gpt-5',
  gpt_5_1_codex_max: 'openai/gpt-5.1-codex-max',
  'gpt-5.1-codex-max': 'openai/gpt-5.1-codex-max',
  gpt_5_2: 'openai/gpt-5.2',
  'gpt-5.2': 'openai/gpt-5.2',
  gpt_5_3_codex: 'openai/gpt-5.3-codex',
  'gpt-5.3-codex': 'openai/gpt-5.3-codex',
  flamingo_2: 'openai/gpt-5.3-codex',
  gpt_5_4: 'openai/gpt-5.4',
  'gpt-5.4': 'openai/gpt-5.4',
  // Anthropic
  claude_3_opus: 'anthropic/claude-3-opus',
  'claude-3-opus': 'anthropic/claude-3-opus',
  claude_3_5_sonnet: 'anthropic/claude-3.5-sonnet-2024-06',
  claude_3_5_sonnet_20240620: 'anthropic/claude-3.5-sonnet-2024-06',
  'claude-3.5-sonnet-old': 'anthropic/claude-3.5-sonnet-2024-06',
  claude_3_5_sonnet_20241022: 'anthropic/claude-3.5-sonnet-october-2024',
  'claude-3.5-sonnet-new': 'anthropic/claude-3.5-sonnet-october-2024',
  claude_3_7_sonnet: 'anthropic/claude-3.7-sonnet',
  'claude-3.7-sonnet': 'anthropic/claude-3.7-sonnet',
  claude_4_sonnet: 'anthropic/claude-4-sonnet',
  'claude-4-sonnet': 'anthropic/claude-4-sonnet',
  claude_4_opus: 'anthropic/claude-opus-4',
  'claude-4-opus': 'anthropic/claude-opus-4',
  claude_4_1_opus: 'anthropic/claude-opus-4.1',
  'claude-4.1-opus': 'anthropic/claude-opus-4.1',
  claude_sonnet_4_5: 'anthropic/claude-sonnet-4.5',
  'claude-sonnet-4.5': 'anthropic/claude-sonnet-4.5',
  claude_opus_4_5: 'anthropic/claude-opus-4.5',
  'claude-opus-4.5': 'anthropic/claude-opus-4.5',
  claude_opus_4_6: 'anthropic/claude-opus-4.6',
  'claude-opus-4.6': 'anthropic/claude-opus-4.6',
  claude_mythos_preview_early: 'anthropic/claude-mythos-preview',
  'claude-mythos-preview': 'anthropic/claude-mythos-preview',
  // Google DeepMind
  gemini_2_5_pro_preview: 'google-deepmind/gemini-2.5-pro-jun-2025',
  'gemini-2.5-pro-preview': 'google-deepmind/gemini-2.5-pro-jun-2025',
  gemini_3_pro: 'google-deepmind/gemini-3-pro',
  'gemini-3-pro': 'google-deepmind/gemini-3-pro',
  gemini_3_1_pro: 'google-deepmind/gemini-3.1-pro',
  'gemini-3.1-pro': 'google-deepmind/gemini-3.1-pro',
  // DeepSeek, xAI, Moonshot, Qwen
  deepseek_v3: 'deepseek/deepseek-v3',
  'deepseek-v3': 'deepseek/deepseek-v3',
  deepseek_v3_0324: 'deepseek/deepseek-v3-mar-2025',
  'deepseek-v3-0324': 'deepseek/deepseek-v3-mar-2025',
  deepseek_r1: 'deepseek/deepseek-r1',
  'deepseek-r1': 'deepseek/deepseek-r1',
  deepseek_r1_0528: 'deepseek/deepseek-r1-may-2025',
  'deepseek-r1-0528': 'deepseek/deepseek-r1-may-2025',
  grok_4: 'xai/grok-4',
  'grok-4': 'xai/grok-4',
  kimi_k2_thinking: 'moonshot-ai/kimi-k2-thinking',
  'kimi-k2-thinking': 'moonshot-ai/kimi-k2-thinking',
  qwen_2_72b: 'alibaba-qwen/qwen2-72b',
  'qwen-2-72b': 'alibaba-qwen/qwen2-72b',
  qwen_2_5_72b: 'alibaba-qwen/qwen-2.5-72b',
  'qwen-2.5-72b': 'alibaba-qwen/qwen-2.5-72b'
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

interface RawMetrMetricBound {
  readonly estimate?: number | null
  readonly ci_low?: number | null
  readonly ci_high?: number | null
}

interface RawMetrYamlModelEntry {
  readonly benchmark_name?: string
  readonly release_date?: string
  readonly scaffolds?: readonly (string | null)[]
  readonly metrics?: {
    readonly average_score?: { readonly estimate?: number | null }
    readonly is_sota?: boolean
    readonly p50_horizon_length?: RawMetrMetricBound
    readonly p80_horizon_length?: RawMetrMetricBound
  }
}

interface RawMetrYamlDoc {
  readonly benchmark_name?: string
  readonly results?: Readonly<Record<string, RawMetrYamlModelEntry>>
}

interface RawMetrRunRow {
  readonly task_id?: string
  readonly task_source?: string
  readonly model?: string
  readonly alias?: string
  readonly score_cont?: number | null
  readonly score_binarized?: number | null
  readonly generation_cost?: number | null
}

export interface Early2025RctCsvVerification {
  readonly taskCount: number
  readonly uniqueDevCount: number
  readonly aiAllowedCount: number
  readonly aiDisallowedCount: number
  readonly meanForecastSpeedupPct: number | null
  readonly unadjustedTimeRatioDeltaPct: number | null
}

const round2 = (v: number): number => Math.round(v * 100) / 100
const round4 = (v: number): number => Math.round(v * 10000) / 10000
const clampPct = (v: number): number => round2(Math.min(100, Math.max(0, v)))

const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/**
 * Strip METR's trailing "_inspect" / "(Inspect)" harness markers before canonical lookup.
 */
export const normalizeMetrModelKey = (rawKey: string): string =>
  rawKey
    .trim()
    .replace(/\s*\(inspect\)\s*$/i, '')
    .replace(/_inspect$/i, '')
    .trim()

export const reconcileMetrModel = (params: {
  readonly modelKey: string
  readonly aliasHint?: string
  readonly ctx: SyncContext
  readonly canonicalModels: ReadonlySet<string>
  readonly modelsByOrg: ReadonlyMap<string, ReadonlySet<string>>
}): string | null => {
  const probes = [params.modelKey, params.aliasHint ?? ''].map((s) => s.trim()).filter((s) => s.length > 0)

  for (const probe of probes) {
    const stripped = normalizeMetrModelKey(probe)
    const lower = stripped.toLowerCase()
    const slug = sanitizeModelSlug(stripped)

    // 1. Static verified anchors
    for (const candidate of [lower, slug, probe.toLowerCase()]) {
      const hit = STATIC_METR_MODEL_MAP[candidate]
      if (hit && params.canonicalModels.has(hit)) return hit
    }

    // 2. Existing canonical aliases across providers
    for (const provider of ['metr-horizon', 'epoch-models', 'openrouter', 'models-dev', 'lmarena']) {
      for (const ext of [probe, stripped, slug]) {
        const aliasHit = params.ctx.aliases.lookup('model', provider, ext)
        if (aliasHit.resolved && aliasHit.canonicalId && params.canonicalModels.has(aliasHit.canonicalId)) {
          return aliasHit.canonicalId
        }
      }
    }

    // 3. Direct org-scoped canonical ID lookup
    for (const orgSet of params.modelsByOrg.values()) {
      for (const fullId of orgSet) {
        const suffix = fullId.slice(fullId.indexOf('/') + 1)
        if (suffix === slug || suffix === lower) return fullId
      }
    }
  }

  return null
}

/**
 * Programmatically verify sample size, developer count, pre-task forecast speedup,
 * and unadjusted log-time direction directly from METR's raw anonymized RCT CSV.
 */
export const verifyEarly2025RctCsv = (csvText: string): Early2025RctCsvVerification => {
  const rows = parseCsvObjects(csvText)
  const devs = new Set<string>()
  let aiAllowedCount = 0
  let aiDisallowedCount = 0
  let forecastRatioSum = 0
  let forecastRatioN = 0
  let treatedLogSum = 0
  let treatedLogN = 0
  let controlLogSum = 0
  let controlLogN = 0

  for (const row of rows) {
    const devId = (row.dev_id ?? '').trim()
    if (devId.length > 0) devs.add(devId)

    const treated = Number((row.ai_treatment ?? '').trim()) === 1
    if (treated) aiAllowedCount += 1
    else aiDisallowedCount += 1

    const predNo = Number(row.predicted_time_no_ai)
    const predAi = Number(row.predicted_time_ai_allowed)
    if (Number.isFinite(predNo) && Number.isFinite(predAi) && predNo > 0 && predAi > 0) {
      forecastRatioSum += 1 - predAi / predNo
      forecastRatioN += 1
    }

    const initTime = Number(row.initial_implementation_time)
    const postRev = Number(row.post_review_implementation_time)
    const totalTime =
      Number.isFinite(initTime) && initTime > 0 ? initTime + (Number.isFinite(postRev) && postRev > 0 ? postRev : 0) : 0
    if (totalTime > 0) {
      if (treated) {
        treatedLogSum += Math.log(totalTime)
        treatedLogN += 1
      } else {
        controlLogSum += Math.log(totalTime)
        controlLogN += 1
      }
    }
  }

  const meanForecastSpeedupPct = forecastRatioN > 0 ? round2((forecastRatioSum / forecastRatioN) * 100) : null
  const unadjustedTimeRatioDeltaPct =
    treatedLogN > 0 && controlLogN > 0
      ? round2((Math.exp(treatedLogSum / treatedLogN - controlLogSum / controlLogN) - 1) * 100)
      : null

  return {
    taskCount: rows.length,
    uniqueDevCount: devs.size,
    aiAllowedCount,
    aiDisallowedCount,
    meanForecastSpeedupPct,
    unadjustedTimeRatioDeltaPct
  }
}

const buildDeterministicId = (prefix: string, rawKey: string): string => {
  const full = sanitizeSlug(`${prefix}-${rawKey}`, 200)
  if (full.length <= 118) return full
  const hash6 = sha256Hex(`${prefix}::${rawKey}`).slice(0, 6)
  return `${sanitizeSlug(`${prefix}-${rawKey}`, 111)}-${hash6}`
}

export interface MetrAdapterOptions {
  readonly horizonV10Url?: string
  readonly horizonV11Url?: string
  readonly runsV10Url?: string
  readonly runsV11Url?: string
  readonly early2025RctCsvUrl?: string
  readonly feb2026UpliftUrl?: string
  readonly nov2026PilotUrl?: string
  /** Optional prefix used in fixture unit tests to isolate synthetic IDs from merged canonical rows. */
  readonly idPrefix?: string
}

export const createMetrAdapter = (options: MetrAdapterOptions = {}): SyncAdapter => {
  const horizonV10Url = options.horizonV10Url ?? METR_HORIZON_V1_0_URL
  const horizonV11Url = options.horizonV11Url ?? METR_HORIZON_V1_1_URL
  const runsV10Url = options.runsV10Url ?? METR_RUNS_V1_0_URL
  const runsV11Url = options.runsV11Url ?? METR_RUNS_V1_1_URL
  const early2025RctCsvUrl = options.early2025RctCsvUrl ?? METR_EARLY_2025_RCT_CSV_URL
  const feb2026UpliftUrl = options.feb2026UpliftUrl ?? METR_FEB_2026_UPLIFT_URL
  const nov2026PilotUrl = options.nov2026PilotUrl ?? METR_NOV_2026_PILOT_URL
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'metr-horizon',
    providerId: 'metr-horizon',
    description:
      'METR Task Time Horizons (v1.0 & v1.1 p50/p80 minutes), Audited RE-Bench AI R&D Runs (v1.0 7-task & v1.1 5-task Inspect), and Early/Late-2025 & Nov-2026 Developer Productivity RCTs',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const canonicalModels = new Set<string>()
      const modelsByOrg = new Map<string, Set<string>>()
      const releaseDateByModel = new Map<string, string>()

      for (const table of ['models', 'models_tier2'] as const) {
        for (const row of loadCanonicalTable(ctx.rootDir, table)) {
          const id = row.id
          if (typeof id !== 'string') continue
          canonicalModels.add(id)
          if (typeof row.release_date === 'string') {
            releaseDateByModel.set(id, row.release_date)
          }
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

      const [th10Res, th11Res, runs10Res, runs11Res, rctCsvRes, febUpliftRes, novPilotRes] = await Promise.all([
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: horizonV10Url,
          slug: 'metr-benchmark-results-1-0',
          extension: 'yaml',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: horizonV11Url,
          slug: 'metr-benchmark-results-1-1',
          extension: 'yaml',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: runsV10Url,
          slug: 'metr-runs-th1-0',
          extension: 'jsonl',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: runsV11Url,
          slug: 'metr-runs-th1-1',
          extension: 'jsonl',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: early2025RctCsvUrl,
          slug: 'metr-early-2025-oss-dev-rct',
          extension: 'csv',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: feb2026UpliftUrl,
          slug: 'metr-2026-02-24-uplift-update',
          extension: 'html',
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'metr-horizon',
          url: nov2026PilotUrl,
          slug: 'metr-2026-11-30-fixed-research-pilot',
          extension: 'html',
          signal: ctx.signal
        })
      ])

      const capturedDate = th11Res.fetchedAt.slice(0, 10)
      const srcTh10Id = sanitizeSlug(`${idPrefix}src-metr-horizon-v1-0-${capturedDate}`, 118)
      const srcTh11Id = sanitizeSlug(`${idPrefix}src-metr-horizon-v1-1-${capturedDate}`, 118)
      const srcReb10Id = sanitizeSlug(`${idPrefix}src-metr-rebench-th1-0-${capturedDate}`, 118)
      const srcReb11Id = sanitizeSlug(`${idPrefix}src-metr-rebench-th1-1-${capturedDate}`, 118)
      const srcRctEarlyId = sanitizeSlug(`${idPrefix}src-metr-oss-dev-rct-early-2025`, 118)
      const srcRctFeb26Id = sanitizeSlug(`${idPrefix}src-metr-oss-dev-rct-update-2026-02`, 118)
      const srcRctNov26Id = sanitizeSlug(`${idPrefix}src-metr-fixed-research-task-pilot-2026-11`, 118)

      const sources: PrimarySource[] = [
        {
          source_id: srcTh10Id,
          source_kind: 'dataset',
          title: `METR Task-Completion Time Horizons v1.0 Snapshot (${capturedDate})`,
          authors_or_org: 'Kwa et al. / Model Evaluation & Threat Research (METR)',
          published_at: capturedDate,
          captured_at: th10Res.fetchedAt,
          canonical_url: horizonV10Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: th10Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcTh11Id,
          source_kind: 'dataset',
          title: `METR Task-Completion Time Horizons v1.1 Snapshot (${capturedDate})`,
          authors_or_org: 'Model Evaluation & Threat Research (METR)',
          published_at: capturedDate,
          captured_at: th11Res.fetchedAt,
          canonical_url: horizonV11Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: th11Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcReb10Id,
          source_kind: 'dataset',
          title: `METR eval-analysis-public RE-Bench Runs (TH v1.0, 7 Tasks, ${capturedDate})`,
          authors_or_org: 'Wijk et al. / Model Evaluation & Threat Research (METR)',
          published_at: capturedDate,
          captured_at: runs10Res.fetchedAt,
          canonical_url: runsV10Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: runs10Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcReb11Id,
          source_kind: 'dataset',
          title: `METR eval-analysis-public RE-Bench Runs (TH v1.1 Inspect, 5 Tasks, ${capturedDate})`,
          authors_or_org: 'Model Evaluation & Threat Research (METR)',
          published_at: capturedDate,
          captured_at: runs11Res.fetchedAt,
          canonical_url: runsV11Url,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'structured_digest_only',
          content_sha256: runs11Res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcRctEarlyId,
          source_kind: 'rct_study',
          title:
            'Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity (arXiv:2507.09089)',
          authors_or_org: 'Becker, Rush, Barnes, and Rein / METR',
          published_at: '2025-07-10',
          captured_at: rctCsvRes.fetchedAt,
          canonical_url: 'https://arxiv.org/abs/2507.09089',
          wayback_url: null,
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: rctCsvRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcRctFeb26Id,
          source_kind: 'rct_study',
          title: 'We are Changing our Developer Productivity Experiment Design (Late-2025 Follow-Up RCT Update)',
          authors_or_org: 'Becker, Rush, Cunningham, Rein, and Mahamud / METR',
          published_at: '2026-02-24',
          captured_at: febUpliftRes.fetchedAt,
          canonical_url: feb2026UpliftUrl,
          wayback_url: null,
          license_spdx: 'Public-Research-Attribution',
          storage_mode: 'structured_digest_only',
          content_sha256: febUpliftRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: srcRctNov26Id,
          source_kind: 'rct_study',
          title: 'Research Note: Measuring AI Uplift on a Fixed Research Task (Fable 5 vs. Opus 4.6 Pilot)',
          authors_or_org: 'Bravansky and Mahamud / METR',
          published_at: '2026-11-30',
          captured_at: novPilotRes.fetchedAt,
          canonical_url: nov2026PilotUrl,
          wayback_url: null,
          license_spdx: 'Public-Research-Attribution',
          storage_mode: 'structured_digest_only',
          content_sha256: novPilotRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const composites: CompositeIndexPoint[] = []
      const evals: EvalObservation[] = []
      const newAliases: EntityAlias[] = []
      const seenCompIds = new Set<string>()
      const seenEvalIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      const emitAlias = (canonicalId: string, ext: string): void => {
        const cleaned = ext.trim()
        if (cleaned.length === 0) return
        const key = `model::metr-horizon::${cleaned}`
        if (seenAliasKeys.has(key)) return
        seenAliasKeys.add(key)
        newAliases.push({
          canonical_id: canonicalId,
          entity_type: 'model',
          provider_id: 'metr-horizon',
          external_id: cleaned
        })
      }

      // 1. Ingest METR Time Horizon v1.0 & v1.1 YAMLs (p50 & p80 in minutes)
      const horizonSpecs = [
        { version: 'v1.0', sourceId: srcTh10Id, rawYaml: th10Res.text() },
        { version: 'v1.1', sourceId: srcTh11Id, rawYaml: th11Res.text() }
      ] as const

      for (const spec of horizonSpecs) {
        const parsedDoc = Bun.YAML.parse(spec.rawYaml) as RawMetrYamlDoc | null
        const results = parsedDoc?.results ?? {}
        for (const [rawModelKey, entry] of Object.entries(results)) {
          const metrics: readonly {
            readonly indexId: 'metr_horizon_50' | 'metr_horizon_80'
            readonly bound: RawMetrMetricBound | undefined
          }[] = [
            { indexId: 'metr_horizon_50', bound: entry?.metrics?.p50_horizon_length },
            { indexId: 'metr_horizon_80', bound: entry?.metrics?.p80_horizon_length }
          ]

          const canonicalModelId = reconcileMetrModel({
            modelKey: rawModelKey,
            ctx,
            canonicalModels,
            modelsByOrg
          })

          if (!canonicalModelId) {
            ctx.prisma.recordIdentified(2)
            ctx.prisma.recordScreened(2)
            ctx.aliases.resolve('model', 'metr-horizon', rawModelKey)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 2)
            continue
          }

          emitAlias(canonicalModelId, rawModelKey)
          const rawReleaseDate = (entry?.release_date ?? '').trim().slice(0, 10)
          const observedAt = ISO_DATE_RE.test(rawReleaseDate)
            ? rawReleaseDate
            : (releaseDateByModel.get(canonicalModelId) ?? capturedDate)

          for (const m of metrics) {
            ctx.prisma.recordIdentified(1)
            ctx.prisma.recordScreened(1)

            const est = m.bound?.estimate
            if (!isFiniteNum(est) || est < 0) {
              ctx.prisma.recordExcluded('invalid_score', 1)
              continue
            }

            const rawLow = m.bound?.ci_low
            const rawHigh = m.bound?.ci_high
            const hasValidCi =
              isFiniteNum(rawLow) &&
              isFiniteNum(rawHigh) &&
              rawLow >= 0 &&
              rawLow <= est + 1e-6 &&
              est <= rawHigh + 1e-6

            const pointId = buildDeterministicId(`${idPrefix}comp-${m.indexId}-${spec.version}`, rawModelKey)
            if (seenCompIds.has(pointId)) {
              ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
              continue
            }
            seenCompIds.add(pointId)

            composites.push({
              point_id: pointId,
              model_id: canonicalModelId,
              index_id: m.indexId,
              index_version: spec.version,
              value: round4(est),
              ci_low: hasValidCi ? round4(Math.min(rawLow, est)) : null,
              ci_high: hasValidCi ? round4(Math.max(rawHigh, est)) : null,
              vote_count: null,
              elicitation_mode: 'agent_scaffold',
              observed_at: observedAt,
              source_id: spec.sourceId
            })
            ctx.prisma.recordIncluded(1)
          }
        }
      }

      // 2. Aggregate Audited RE-Bench Runs from eval-analysis-public (v1.0 7-task & v1.1 5-task Inspect)
      const rebenchSpecs = [
        {
          benchmarkVersion: 'th1.0-7tasks',
          harnessName: 'METR Vivaria',
          sourceId: srcReb10Id,
          rawJsonl: runs10Res.text()
        },
        {
          benchmarkVersion: 'th1.1-5tasks',
          harnessName: 'METR Inspect AI',
          sourceId: srcReb11Id,
          rawJsonl: runs11Res.text()
        }
      ] as const

      for (const spec of rebenchSpecs) {
        interface ReBenchAgg {
          readonly modelKey: string
          aliasHint: string
          readonly tasks: Set<string>
          readonly contScores: number[]
          binSum: number
          binN: number
          costSum: number
          costN: number
        }

        const groups = new Map<string, ReBenchAgg>()
        for (const line of spec.rawJsonl.split('\n')) {
          const trimmed = line.trim()
          if (trimmed.length === 0) continue
          const row = JSON.parse(trimmed) as RawMetrRunRow
          if (row.task_source !== 'RE-Bench') continue
          const modelKey = (row.model ?? '').trim()
          if (modelKey.length === 0) continue

          let agg = groups.get(modelKey)
          if (!agg) {
            agg = {
              modelKey,
              aliasHint: (row.alias ?? '').trim(),
              tasks: new Set<string>(),
              contScores: [],
              binSum: 0,
              binN: 0,
              costSum: 0,
              costN: 0
            }
            groups.set(modelKey, agg)
          }
          if (!agg.aliasHint && typeof row.alias === 'string' && row.alias.trim().length > 0) {
            agg.aliasHint = row.alias.trim()
          }
          if (typeof row.task_id === 'string' && row.task_id.length > 0) {
            agg.tasks.add(row.task_id)
          }
          if (isFiniteNum(row.score_cont)) {
            agg.contScores.push(row.score_cont)
          }
          if (isFiniteNum(row.score_binarized)) {
            agg.binSum += row.score_binarized
            agg.binN += 1
          }
          if (isFiniteNum(row.generation_cost) && row.generation_cost > 0) {
            agg.costSum += row.generation_cost
            agg.costN += 1
          }
        }

        for (const agg of groups.values()) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          if (agg.modelKey.toLowerCase() === 'human' || agg.aliasHint.toLowerCase() === 'human') {
            ctx.prisma.recordExcluded('human_baseline_row', 1)
            continue
          }

          if (agg.contScores.length === 0) {
            ctx.prisma.recordExcluded('invalid_score', 1)
            continue
          }

          const canonicalModelId = reconcileMetrModel({
            modelKey: agg.modelKey,
            aliasHint: agg.aliasHint,
            ctx,
            canonicalModels,
            modelsByOrg
          })

          if (!canonicalModelId) {
            ctx.aliases.resolve('model', 'metr-horizon', agg.modelKey)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const n = agg.contScores.length
          const mean = agg.contScores.reduce((s, x) => s + x, 0) / n
          const scorePct = clampPct(mean * 100)

          let ciLow: number | null = null
          let ciHigh: number | null = null
          if (n >= 2) {
            const variance = agg.contScores.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)
            const sePct = Math.sqrt(variance / n) * 100
            if (sePct > 0) {
              ciLow = clampPct(scorePct - 1.96 * sePct)
              ciHigh = clampPct(scorePct + 1.96 * sePct)
            }
          }

          const binPct = agg.binN > 0 ? round2((agg.binSum / agg.binN) * 100) : null
          const meanCost = agg.costN > 0 ? round4(agg.costSum / agg.costN) : null
          const harnessVersion = `n=${n}|tasks=${agg.tasks.size}${binPct !== null ? `|bin=${binPct}%` : ''}`
          const modelRel = releaseDateByModel.get(canonicalModelId) ?? capturedDate
          // RE-Bench introduced 2024-11-22: retroactive evaluations of older models cannot predate RE-Bench itself
          const observedAt = modelRel < '2024-11-22' ? '2024-11-22' : modelRel

          const obsId = buildDeterministicId(`${idPrefix}obs-metr-rebench-${spec.benchmarkVersion}`, agg.modelKey)
          if (seenEvalIds.has(obsId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenEvalIds.add(obsId)

          evals.push({
            obs_id: obsId,
            model_id: canonicalModelId,
            benchmark_id: 'bench/re-bench',
            benchmark_version: spec.benchmarkVersion,
            score: scorePct,
            ci_low: ciLow,
            ci_high: ciHigh,
            harness_name: spec.harnessName,
            harness_version: harnessVersion,
            elicitation_mode: 'agent_scaffold',
            reasoning_effort: null,
            inference_cost_usd_per_task: meanCost,
            inference_cost_usd_total: null,
            inference_tokens_per_task: null,
            source_type: 'independent',
            observed_at: observedAt,
            source_id: spec.sourceId
          })

          emitAlias(canonicalModelId, agg.modelKey)
          ctx.prisma.recordIncluded(1)
        }
      }

      // 3. Verify Early-2025 RCT CSV & Emit Standardized METR Real-World Productivity RCT Rows
      // Canonical Sign Convention across data/observations/real-world-rcts.jsonl:
      //   positive (+) = productivity speedup / faster completion; negative (-) = slowdown / longer completion.
      const rctCheck = verifyEarly2025RctCsv(rctCsvRes.text())

      const realWorldRcts: RealWorldImpactStudyInput[] = [
        {
          study_id: sanitizeSlug(`${idPrefix}study-metr-early-2025-oss-dev-rct`, 118),
          title: 'METR Early-2025 Experienced Open-Source Developer Productivity RCT (arXiv:2507.09089)',
          study_type: 'rct_productivity',
          field_id: 'field/software-engineering',
          sample_size_n: rctCheck.taskCount > 0 ? rctCheck.taskCount : 246,
          measured_effect_pct: -18.8,
          perceived_effect_pct: 20.0,
          ci_low: -39.0,
          ci_high: -1.6,
          published_at: '2025-07-10',
          source_id: srcRctEarlyId,
          caveats: `Sign convention: + = speedup, - = slowdown. Primary regression (Becker et al., 2025; n=${rctCheck.taskCount} tasks across ${rctCheck.uniqueDevCount} experienced OSS maintainers on mature >1M LOC repos, primarily Cursor Pro w/ Claude 3.5/3.7 Sonnet, Feb-Jun 2025): AI increased task completion time by +18.8% (clustered-by-dev 95% CI: [+1.6%, +39.0%]), i.e., -18.8% slowdown, while developers pre-forecasted +24% speedup (CSV raw mean forecast: ${rctCheck.meanForecastSpeedupPct ?? 'n/a'}%) and post-believed +20% speedup (38.8pp reality-vs-perception gap).`,
          study_design: 'rct_field_experiment',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'task completion time speedup (% faster vs. AI-disallowed; negative = slowdown)',
          tool_or_model_evaluated: 'Cursor Pro (primarily Claude 3.5/3.7 Sonnet)',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          study_id: sanitizeSlug(`${idPrefix}study-metr-late-2025-oss-dev-rct-returning`, 118),
          title: 'METR Late-2025 Follow-Up OSS Developer RCT — Returning Maintainers Cohort',
          study_type: 'rct_productivity',
          field_id: 'field/software-engineering',
          sample_size_n: 10,
          measured_effect_pct: 18.0,
          perceived_effect_pct: null,
          ci_low: -9.0,
          ci_high: 38.0,
          published_at: '2026-02-24',
          source_id: srcRctFeb26Id,
          caveats:
            'Sign convention: + = speedup, - = slowdown. Raw completion-time change: -18% (95% CI: [-38%, +9%], crosses zero) among n=10 returning original maintainers (Aug 2025-early 2026). METR retired this RCT design citing severe selection bias (30-50% of participants withheld tasks they refused to do without AI, pay cut $150->$50/hr, and multi-agent concurrent timing noise).',
          study_design: 'rct_field_experiment',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'task completion time speedup (% faster vs. AI-disallowed; returning maintainers cohort)',
          tool_or_model_evaluated: 'Late-2025 AI coding tools & multi-agent workflows (Cursor / Claude / GPT)',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          study_id: sanitizeSlug(`${idPrefix}study-metr-late-2025-oss-dev-rct-new`, 118),
          title: 'METR Late-2025 Follow-Up OSS Developer RCT — Newly Recruited Developers Cohort',
          study_type: 'rct_productivity',
          field_id: 'field/software-engineering',
          sample_size_n: 47,
          measured_effect_pct: 4.0,
          perceived_effect_pct: null,
          ci_low: -9.0,
          ci_high: 15.0,
          published_at: '2026-02-24',
          source_id: srcRctFeb26Id,
          caveats:
            'Sign convention: + = speedup, - = slowdown. Raw completion-time change: -4% (95% CI: [-15%, +9%], crosses zero) among n=47 newly recruited developers across 143 repositories (Aug 2025-early 2026). Severely affected by non-random task withholding (30-50%) and participant opt-out from AI-disallowed arms.',
          study_design: 'rct_field_experiment',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'task completion time speedup (% faster vs. AI-disallowed; newly recruited cohort)',
          tool_or_model_evaluated: 'Late-2025 AI coding tools & multi-agent workflows (Cursor / Claude / GPT)',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          study_id: sanitizeSlug(`${idPrefix}study-metr-nov-2026-fixed-research-task-pilot`, 118),
          title: 'METR Nov-2026 Fixed Research Task Uplift Pilot (Claude Fable 5 vs. Claude Opus 4.6)',
          study_type: 'rct_productivity',
          field_id: 'field/computer-science',
          sample_size_n: 14,
          measured_effect_pct: 80.0,
          perceived_effect_pct: null,
          ci_low: -2.0,
          ci_high: 270.0,
          published_at: '2026-11-30',
          source_id: srcRctNov26Id,
          caveats:
            'Sign convention: + = speedup, - = slowdown. Head-to-head model-generation RCT pilot (not AI vs. no-AI): n=14 analyzed developers (17 randomized, 7 per arm) given 8h active time to optimize a RE-Bench fine-tuning script. Hybrid human + Claude Fable 5 reached Claude Opus 4.6 8h performance in 4.4h (1.8x speedup = +80%, 95% CI: 0.98x-3.7x / [-2%, +270%]) and cut final script runtime ~50%.',
          study_design: 'rct_lab_controlled',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'prior_model_generation',
          outcome_metric:
            'time-to-equivalent-score speedup (% faster vs. Claude Opus 4.6 control arm on RE-Bench script)',
          tool_or_model_evaluated: 'Claude Fable 5 vs. Claude Opus 4.6 (head-to-head)',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        }
      ]

      ctx.prisma.recordIdentified(realWorldRcts.length)
      ctx.prisma.recordScreened(realWorldRcts.length)
      ctx.prisma.recordIncluded(realWorldRcts.length)

      return {
        databasesQueried: ['metr-horizon'],
        searchQueryExact: `GET ${horizonV10Url}, ${horizonV11Url}, ${runsV10Url}, ${runsV11Url}, ${early2025RctCsvUrl}, ${feb2026UpliftUrl}, ${nov2026PilotUrl}`,
        tables: {
          sources,
          aliases: newAliases,
          composites,
          evals,
          real_world_rcts: realWorldRcts
        }
      }
    }
  }
}

export const metrAdapter: SyncAdapter = createMetrAdapter()
