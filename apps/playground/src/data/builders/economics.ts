import { Database } from 'bun:sqlite'
import type {
  CostForCapabilityRow,
  ProliferationThresholdRow
} from '../../../../../packages/cli/src/ring1a-analysis.ts'
import { analyzeRing1a } from '../../../../../packages/cli/src/ring1a-analysis.ts'
import {
  type ArchCode,
  archKindFromDb,
  type CostUnit,
  computeExactFlopsPerTask,
  type OpennessCode,
  type ParetoPointTuple,
  summarizeArc3AdapterPairs
} from '../../features/economics/pareto-engine.ts'
import { DIST_DB_PATH } from './shared.ts'

export type EconomicsModelTuple = readonly [id: string, name: string, orgIdx: number, openness: OpennessCode]

export type TbTokenPointTuple = readonly [
  version: string,
  modelIdx: number,
  score: number,
  costUsd: number | null,
  tokens: number,
  activeParamsB: number | null,
  totalParamsB: number | null,
  archCode: ArchCode,
  effortIdx: number
]

export type Pricing2026Tuple = readonly [
  modelIdx: number,
  eci: number | null,
  minUsd: number,
  maxUsd: number,
  minIn: number,
  minOut: number,
  cacheRatio: number | null,
  hostCount: number,
  spreadX: number
]

export interface ParetoSuitePayload {
  readonly slug: string
  readonly benchmarkId: string
  readonly version: string
  readonly name: string
  readonly shortName: string
  readonly costUnit: CostUnit
  readonly totalRows: number
  readonly positiveRows: number
  readonly zeroCostRows: number
  readonly humanBaselineScore: number | null
  readonly humanCostUsd: number | null
  readonly points: readonly ParetoPointTuple[]
}

export interface DeflationQuarterRow {
  readonly date: string
  readonly t120: number | null
  readonly t130: number | null
  readonly t140: number | null
  readonly t150: number | null
  readonly t160: number | null
  readonly m120: string | null
  readonly m130: string | null
  readonly m140: string | null
  readonly m150: string | null
  readonly m160: string | null
}

export interface Tb41SaturationDelta {
  readonly modelId: string
  readonly bestPreMaxScore: number
  readonly bestPreMaxEffort: string
  readonly bestPreMaxCostUsd: number | null
  readonly maxScore: number
  readonly maxCostUsd: number | null
  readonly deltaPp: number
  readonly costRatio: number | null
}

export interface MlperfAnchorRow {
  readonly obsId: string
  readonly label: string
  readonly category: string
  readonly modelId: string
  readonly aiValue: number
  readonly aiUnit: string
  readonly humanValue: number
  readonly humanUnit: string
  readonly ratio: number
}

export interface QuarterlyGapRow {
  readonly quarter: string
  readonly closedMaxEci: number | null
  readonly openAnyMaxEci: number | null
  readonly openPermissiveMaxEci: number | null
  readonly gapAnyEci: number | null
  readonly gapPermissiveEci: number | null
}

export interface HfLicenseYearRow {
  readonly year: string
  readonly total: number
  readonly osi: number
  readonly restricted: number
  readonly osiPct: number
}

export interface EconomicsMeta {
  readonly generatedAt: string
  readonly pricingTotalRows: number
  readonly pricingApiRows: number
  readonly pricingApiPaidRows: number
  readonly pricingApiZeroRows: number
  readonly pricingGpuSpotRows: number
  readonly pricingTpsPopulated: number
  readonly pricingTtftPopulated: number
  readonly pricingSnapshotDate: string
  readonly pricingModels2026Paid: number
  readonly pricingModels2026WithEci: number
  readonly pricingHosts2026: number
  readonly pricingPaidHosts2026: number
  readonly multiHostModels2026: number
  readonly multiHostGe2xCount: number
  readonly multiHostGe4xCount: number
  readonly maxHostSpreadX: number
  readonly cachePricedRows2026: number
  readonly cacheMedianRatio2026: number
  readonly cacheAvgRatio2026: number
  readonly canonicalParetoRuns: number
  readonly canonicalSuiteCount: number
  readonly zeroCostExcludedRuns: number
  readonly excludedMirrorRuns: number
  readonly tbTokenRuns: number
  readonly tbExactFlopsRuns: number
  readonly tbExactFlopsModels: number
  readonly tbQuarantinedFlopsRuns: number
  readonly tbGrok47QuarantinedRuns: number
  readonly arc1PeakScore: number
  readonly arc1PeakCostUsd: number
  readonly arc1PeakModelId: string
  readonly arc3PairedCount: number
  readonly arc3AdapterWins: number
  readonly arc3MedianDeltaPp: number
  readonly arc3MaxDeltaPp: number
  readonly arc3MedianCostRatio: number
  readonly mlperfAnchorCount: number
  readonly hfTotalRepos: number
  readonly hfOsiRepos: number
  readonly hfOsiPct: number
}

export interface EconomicsDicts {
  readonly orgs: readonly string[]
  readonly harnesses: readonly string[]
  readonly modes: readonly string[]
  readonly efforts: readonly string[]
  readonly models: readonly EconomicsModelTuple[]
}

export interface EconomicsPayload {
  readonly meta: EconomicsMeta
  readonly dicts: EconomicsDicts
  readonly paretoSuites: readonly ParetoSuitePayload[]
  readonly tbTokenSeries: readonly TbTokenPointTuple[]
  readonly tb41SaturationDeltas: readonly Tb41SaturationDelta[]
  readonly deflation: {
    readonly summaryAll: readonly CostForCapabilityRow[]
    readonly summaryMajor: readonly CostForCapabilityRow[]
    readonly quartersAll: readonly DeflationQuarterRow[]
    readonly quartersMajor: readonly DeflationQuarterRow[]
  }
  readonly pricing2026: readonly Pricing2026Tuple[]
  readonly mlperfAnchors: readonly MlperfAnchorRow[]
  readonly proliferation: {
    readonly thresholds: readonly ProliferationThresholdRow[]
    readonly quarterlyGaps: readonly QuarterlyGapRow[]
    readonly hfLicenseByYear: readonly HfLicenseYearRow[]
  }
}

interface SuiteSpec {
  readonly slug: string
  readonly benchmarkId: string
  readonly version: string
  readonly name: string
  readonly shortName: string
  readonly costUnit: CostUnit
  readonly humanBaselineScore: number | null
  readonly humanCostUsd: number | null
}

const CANONICAL_SUITES: readonly SuiteSpec[] = [
  {
    slug: 'arc-agi-1',
    benchmarkId: 'bench/arc-agi-1',
    version: 'semi-private-v1',
    name: 'ARC-AGI-1 (Semi-Private v1)',
    shortName: 'ARC-AGI-1',
    costUnit: 'usd_per_task',
    humanBaselineScore: 98,
    humanCostUsd: 17
  },
  {
    slug: 'arc-agi-2',
    benchmarkId: 'bench/arc-agi-2',
    version: 'semi-private-v2',
    name: 'ARC-AGI-2 (Semi-Private v2)',
    shortName: 'ARC-AGI-2',
    costUnit: 'usd_per_task',
    humanBaselineScore: 100,
    humanCostUsd: null
  },
  {
    slug: 'terminal-bench-4.1',
    benchmarkId: 'bench/terminal-bench',
    version: '4.1',
    name: 'Terminal-Bench 4.1',
    shortName: 'TB 4.1',
    costUnit: 'usd_per_task',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 'terminal-bench-4.0',
    benchmarkId: 'bench/terminal-bench',
    version: '4.0',
    name: 'Terminal-Bench 4.0',
    shortName: 'TB 4.0',
    costUnit: 'usd_per_task',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 'swe-bench-verified',
    benchmarkId: 'bench/swe-bench-verified',
    version: 'verified',
    name: 'SWE-bench Verified',
    shortName: 'SWE-Verified',
    costUnit: 'usd_per_task',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 'weirdml-v1',
    benchmarkId: 'bench/weirdml',
    version: 'v1',
    name: 'WeirdML v1',
    shortName: 'WeirdML v1',
    costUnit: 'usd_per_task',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 'weirdml-v3',
    benchmarkId: 'bench/weirdml',
    version: 'v3',
    name: 'WeirdML v3',
    shortName: 'WeirdML v3',
    costUnit: 'usd_per_task',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 're-bench',
    benchmarkId: 'bench/re-bench',
    version: 'th1.0-7tasks',
    name: 'RE-Bench (th1.0 · 7 tasks)',
    shortName: 'RE-Bench',
    costUnit: 'usd_per_task',
    humanBaselineScore: 70.3,
    humanCostUsd: null
  },
  {
    slug: 'arc-agi-3',
    benchmarkId: 'bench/arc-agi-3',
    version: 'semi-private-v3',
    name: 'ARC-AGI-3 (Semi-Private v3 · Suite Total)',
    shortName: 'ARC-AGI-3',
    costUnit: 'usd_total_suite',
    humanBaselineScore: null,
    humanCostUsd: null
  },
  {
    slug: 'rsi-bench',
    benchmarkId: 'bench/rsi-bench',
    version: 'frontierrsi-overall',
    name: 'RSI-Bench (FrontierRSI · Suite Total)',
    shortName: 'RSI-Bench',
    costUnit: 'usd_total_suite',
    humanBaselineScore: null,
    humanCostUsd: null
  }
] as const

const SNAPSHOT_DATE = '2026-12-24'
const DEFLATION_THRESHOLDS = [120, 130, 140, 150, 160] as const

const round = (v: number, digits = 4): number => {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

const opennessToCode = (raw: string): OpennessCode => {
  if (raw.startsWith('L4')) return 'L4'
  if (raw.startsWith('L3')) return 'L3'
  if (raw.startsWith('L2')) return 'L2'
  if (raw.startsWith('L1')) return 'L1'
  return 'L0'
}

const median = (sorted: readonly number[]): number => {
  if (sorted.length === 0) return 0
  const mid = (sorted.length - 1) / 2
  const lo = Math.floor(mid)
  const hi = Math.ceil(mid)
  const a = sorted[lo] ?? 0
  const b = sorted[hi] ?? a
  return a + (b - a) * (mid - lo)
}

const shortenBandwidthLabel = (obsId: string, fallback: string): string => {
  const map: Readonly<Record<string, string>> = {
    'bw-conscious-throughput-zheng-bits': 'gpt-oss-120b TPOT SLA (bits/s)',
    'bw-inner-speech-articulatory-latency-ms': 'DeepSeek-R1 TTFT SLA (ms)',
    'bw-llm-ingest-dsv3-total-kvcache-bits': 'DeepSeek-V3 8-H800 prefill incl. KV (bits/s)',
    'bw-llm-ingest-dsv3-uncached-wpm': 'DeepSeek-V3 uncached prefill (wpm)',
    'bw-llm-gen-dsr1-gb300-gpu-bits': 'DeepSeek-R1 1×GB300 decode (bits/s)',
    'bw-llm-gen-dsr1-user-wpm': 'DeepSeek-R1 24h prod (wpm)',
    'bw-llm-gen-dsv3-node-decode-bits': 'DeepSeek-V3 8-H800 decode (bits/s)',
    'bw-llm-gen-gptoss120b-gb300-gpu-bits': 'gpt-oss-120b 1×GB300 decode (bits/s)',
    'bw-llm-gen-llama405b-gb300-gpu-bits': 'Llama-3.1-405B 1×GB300 decode (bits/s)',
    'bw-llm-gen-llama405b-ttft-ms': 'Llama-3.1-405B TTFT SLA (ms)'
  }
  return map[obsId] ?? fallback
}

const ALL_MODELS_CTE = `
  WITH all_m AS (
    SELECT id, name, org_id, openness_level, architecture_type, params_total_b, params_active_b
    FROM models
    UNION ALL
    SELECT id, name, org_id, openness_level, architecture_type, params_total_b, params_active_b
    FROM models_tier2
  )
`

interface ModelDbRow {
  readonly id: string
  readonly name: string
  readonly orgId: string
  readonly opennessLevel: string
  readonly architectureType: string | null
  readonly paramsTotalB: number | null
  readonly paramsActiveB: number | null
}

const internString = (list: string[], map: Map<string, number>, val: string): number => {
  const existing = map.get(val)
  if (existing !== undefined) return existing
  const idx = list.length
  list.push(val)
  map.set(val, idx)
  return idx
}

const buildDeflationQuarters = (
  db: Database,
  allDates: readonly string[],
  majorCloudOnly: boolean
): DeflationQuarterRow[] => {
  const rows = db
    .query(
      `SELECT p.observed_at AS observedAt, p.model_id AS modelId,
              MIN(p.blended_3to1_usd) AS minBlendedUsd,
              cp.value AS eci
       FROM pricing_perf p
       JOIN composites cp ON cp.model_id = p.model_id AND cp.index_id = 'epoch_eci'
       WHERE p.pricing_kind = 'llm_api_token'
         AND p.blended_3to1_usd IS NOT NULL
         AND p.blended_3to1_usd > 0
         AND p.is_dynamic_sentinel = 0
         ${majorCloudOnly ? "AND (p.provider_host LIKE 'litellm:%' OR p.provider_host LIKE 'models-dev:%')" : ''}
       GROUP BY p.observed_at, p.model_id, cp.value
       ORDER BY p.observed_at ASC, minBlendedUsd ASC`
    )
    .all() as Array<{ observedAt: string; modelId: string; minBlendedUsd: number; eci: number }>

  const byDate = new Map<string, Array<{ modelId: string; minBlendedUsd: number; eci: number }>>()
  for (const r of rows) {
    const arr = byDate.get(r.observedAt) ?? []
    arr.push({ modelId: r.modelId, minBlendedUsd: r.minBlendedUsd, eci: r.eci })
    byDate.set(r.observedAt, arr)
  }

  return allDates.map((date) => {
    const bucket = byDate.get(date) ?? []
    const bestFor = (thr: number): { price: number | null; model: string | null } => {
      const hit = bucket.find((r) => r.eci >= thr)
      return hit ? { price: round(hit.minBlendedUsd, 4), model: hit.modelId } : { price: null, model: null }
    }
    const b120 = bestFor(DEFLATION_THRESHOLDS[0])
    const b130 = bestFor(DEFLATION_THRESHOLDS[1])
    const b140 = bestFor(DEFLATION_THRESHOLDS[2])
    const b150 = bestFor(DEFLATION_THRESHOLDS[3])
    const b160 = bestFor(DEFLATION_THRESHOLDS[4])
    return {
      date,
      t120: b120.price,
      t130: b130.price,
      t140: b140.price,
      t150: b150.price,
      t160: b160.price,
      m120: b120.model,
      m130: b130.model,
      m140: b140.model,
      m150: b150.model,
      m160: b160.model
    }
  })
}

export const buildEconomicsData = (paths?: { readonly dbPath?: string }): EconomicsPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const ref = analyzeRing1a(dbPath)
  const db = new Database(dbPath, { readonly: true })

  try {
    const orgs: string[] = []
    const orgMap = new Map<string, number>()
    const harnesses: string[] = []
    const harnessMap = new Map<string, number>()
    const modes: string[] = []
    const modeMap = new Map<string, number>()
    const efforts: string[] = []
    const effortMap = new Map<string, number>()
    const models: EconomicsModelTuple[] = []
    const modelIdxMap = new Map<string, number>()

    const allModelRows = db
      .query(
        `${ALL_MODELS_CTE}
         SELECT id, name, org_id AS orgId, openness_level AS opennessLevel,
                architecture_type AS architectureType, params_total_b AS paramsTotalB,
                params_active_b AS paramsActiveB
         FROM all_m`
      )
      .all() as ModelDbRow[]
    const modelLookup = new Map<string, ModelDbRow>(allModelRows.map((m) => [m.id, m]))

    const internModel = (modelId: string): number => {
      const existing = modelIdxMap.get(modelId)
      if (existing !== undefined) return existing
      const row = modelLookup.get(modelId)
      const orgIdx = internString(orgs, orgMap, row?.orgId ?? 'unknown')
      const idx = models.length
      models.push([modelId, row?.name ?? modelId, orgIdx, opennessToCode(row?.opennessLevel ?? 'L0_closed_api')])
      modelIdxMap.set(modelId, idx)
      return idx
    }

    // 1. Canonical 10 Pareto Suites (excluding 114 redundant cost-tagged Epoch ARC mirrors)
    const mirrorCountRow = db
      .query(
        `SELECT COUNT(*) AS n
         FROM evals
         WHERE source_type = 'independent'
           AND inference_cost_usd_per_task IS NOT NULL
           AND (
             (benchmark_id = 'bench/arc-agi-1' AND benchmark_version = 'v1') OR
             (benchmark_id = 'bench/arc-agi-2' AND benchmark_version = 'v2')
           )`
      )
      .get() as { n: number }

    const paretoSuites: ParetoSuitePayload[] = []
    let canonicalParetoRuns = 0
    let zeroCostExcludedRuns = 0

    for (const spec of CANONICAL_SUITES) {
      const costCol = spec.costUnit === 'usd_per_task' ? 'inference_cost_usd_per_task' : 'inference_cost_usd_total'
      const rawRows = db
        .query(
          `SELECT model_id AS modelId, score, ${costCol} AS cost,
                  inference_tokens_per_task AS tokens,
                  COALESCE(harness_name, 'default') AS harnessName,
                  COALESCE(elicitation_mode, 'default') AS modeName,
                  COALESCE(reasoning_effort, 'default') AS effortName
           FROM evals
           WHERE source_type = 'independent'
             AND benchmark_id = ?
             AND benchmark_version = ?
             AND ${costCol} IS NOT NULL
           ORDER BY ${costCol} ASC, score DESC`
        )
        .all(spec.benchmarkId, spec.version) as Array<{
        modelId: string
        score: number
        cost: number
        tokens: number | null
        harnessName: string
        modeName: string
        effortName: string
      }>

      let positiveRows = 0
      let zeroCostRows = 0
      const points: ParetoPointTuple[] = rawRows.map((r) => {
        if (r.cost > 0) positiveRows += 1
        else zeroCostRows += 1

        const mInfo = modelLookup.get(r.modelId)
        const { code: archCode } = archKindFromDb(mInfo?.architectureType ?? null)
        return [
          internModel(r.modelId),
          round(r.score, 2),
          round(r.cost, 4),
          r.tokens !== null ? Math.round(r.tokens) : null,
          internString(harnesses, harnessMap, r.harnessName),
          internString(modes, modeMap, r.modeName),
          internString(efforts, effortMap, r.effortName),
          mInfo?.paramsActiveB ?? null,
          mInfo?.paramsTotalB ?? null,
          archCode
        ]
      })

      canonicalParetoRuns += points.length
      zeroCostExcludedRuns += zeroCostRows

      paretoSuites.push({
        slug: spec.slug,
        benchmarkId: spec.benchmarkId,
        version: spec.version,
        name: spec.name,
        shortName: spec.shortName,
        costUnit: spec.costUnit,
        totalRows: points.length,
        positiveRows,
        zeroCostRows,
        humanBaselineScore: spec.humanBaselineScore,
        humanCostUsd: spec.humanCostUsd,
        points
      })
    }

    const arc1Suite = paretoSuites.find((s) => s.slug === 'arc-agi-1')
    let arc1PeakScore = 0
    let arc1PeakCostUsd = Number.POSITIVE_INFINITY
    let arc1PeakModelId = ''
    for (const pt of arc1Suite?.points ?? []) {
      const [mIdx, score, cost] = pt
      if (score > arc1PeakScore || (score === arc1PeakScore && cost < arc1PeakCostUsd)) {
        arc1PeakScore = score
        arc1PeakCostUsd = cost
        arc1PeakModelId = models[mIdx]?.[0] ?? ''
      }
    }

    const arc3Suite = paretoSuites.find((s) => s.slug === 'arc-agi-3')
    const arc3Summary = summarizeArc3AdapterPairs(arc3Suite?.points ?? [], harnesses, efforts)

    // 2. Pooled Terminal-Bench (2.1/3.0/4.0/4.1) token & strict active-param FLOPs series
    const tbRaw = db
      .query(
        `SELECT benchmark_version AS version, model_id AS modelId, score,
                inference_cost_usd_per_task AS costUsd,
                inference_tokens_per_task AS tokens,
                COALESCE(reasoning_effort, 'default') AS effortName
         FROM evals
         WHERE benchmark_id = 'bench/terminal-bench'
           AND inference_tokens_per_task IS NOT NULL
         ORDER BY benchmark_version ASC, inference_tokens_per_task ASC`
      )
      .all() as Array<{
      version: string
      modelId: string
      score: number
      costUsd: number | null
      tokens: number
      effortName: string
    }>

    let tbExactFlopsRuns = 0
    let tbQuarantinedFlopsRuns = 0
    let tbGrok47QuarantinedRuns = 0
    const exactFlopsModelIds = new Set<string>()

    const tbTokenSeries: TbTokenPointTuple[] = tbRaw.map((r) => {
      const mInfo = modelLookup.get(r.modelId)
      const { kind: archKind, code: archCode } = archKindFromDb(mInfo?.architectureType ?? null)
      const activeB = mInfo?.paramsActiveB ?? null
      const totalB = mInfo?.paramsTotalB ?? null
      const flops = computeExactFlopsPerTask(r.tokens, activeB, totalB, archKind)
      if (flops !== null) {
        tbExactFlopsRuns += 1
        exactFlopsModelIds.add(r.modelId)
      } else {
        tbQuarantinedFlopsRuns += 1
        if (r.modelId === 'xai/grok-4.7') tbGrok47QuarantinedRuns += 1
      }
      return [
        r.version,
        internModel(r.modelId),
        round(r.score, 2),
        r.costUsd !== null ? round(r.costUsd, 4) : null,
        Math.round(r.tokens),
        activeB,
        totalB,
        archCode,
        internString(efforts, effortMap, r.effortName)
      ]
    })

    // 3. Pricing & Dual-Scope Cost-for-Constant-Capability Deflation
    const pricingRollups = db
      .query(
        `SELECT pricing_kind AS kind, COUNT(*) AS n,
                SUM(CASE WHEN blended_3to1_usd > 0 THEN 1 ELSE 0 END) AS paid,
                SUM(CASE WHEN blended_3to1_usd = 0 THEN 1 ELSE 0 END) AS zero,
                COUNT(throughput_tok_s) AS tps,
                COUNT(ttft_ms) AS ttft
         FROM pricing_perf
         GROUP BY pricing_kind`
      )
      .all() as Array<{ kind: string; n: number; paid: number; zero: number; tps: number; ttft: number }>

    const apiRollup = pricingRollups.find((r) => r.kind === 'llm_api_token')
    const pricingTotalRows = pricingRollups.reduce((acc, r) => acc + r.n, 0)
    const pricingGpuSpotRows = pricingRollups
      .filter((r) => r.kind === 'gpu_cloud_rental' || r.kind === 'gpu_secondary_hardware')
      .reduce((acc, r) => acc + r.n, 0)

    const allDates = (
      db
        .query("SELECT DISTINCT observed_at AS d FROM pricing_perf WHERE pricing_kind = 'llm_api_token' ORDER BY d ASC")
        .all() as Array<{ d: string }>
    ).map((r) => r.d)

    const quartersAll = buildDeflationQuarters(db, allDates, false)
    const quartersMajor = buildDeflationQuarters(db, allDates, true)

    // 4. 2026-12-24 API Pricing Cross-Section, Dispersion & Cache Discount
    const hosts2026Row = db
      .query(
        `SELECT COUNT(DISTINCT provider_host) AS allHosts,
                COUNT(DISTINCT CASE WHEN blended_3to1_usd > 0 THEN provider_host END) AS paidHosts
         FROM pricing_perf
         WHERE pricing_kind = 'llm_api_token' AND observed_at = ?`
      )
      .get(SNAPSHOT_DATE) as { allHosts: number; paidHosts: number }

    const cacheRatioRows = (
      db
        .query(
          `SELECT price_cached_input_per_m_usd / price_input_per_m_usd AS ratio
           FROM pricing_perf
           WHERE pricing_kind = 'llm_api_token'
             AND observed_at = ?
             AND blended_3to1_usd > 0
             AND price_cached_input_per_m_usd IS NOT NULL
             AND price_input_per_m_usd > 0
           ORDER BY ratio ASC`
        )
        .all(SNAPSHOT_DATE) as Array<{ ratio: number }>
    ).map((r) => r.ratio)

    const cacheMedianRatio2026 = round(median(cacheRatioRows), 3)
    const cacheAvgRatio2026 =
      cacheRatioRows.length > 0 ? round(cacheRatioRows.reduce((a, b) => a + b, 0) / cacheRatioRows.length, 3) : 0

    const pricing2026Raw = db
      .query(
        `SELECT p.model_id AS modelId,
                cp.value AS eci,
                MIN(p.blended_3to1_usd) AS minUsd,
                MAX(p.blended_3to1_usd) AS maxUsd,
                MIN(p.price_input_per_m_usd) AS minIn,
                MIN(p.price_output_per_m_usd) AS minOut,
                MIN(CASE
                  WHEN p.price_cached_input_per_m_usd IS NOT NULL AND p.price_input_per_m_usd > 0
                  THEN p.price_cached_input_per_m_usd / p.price_input_per_m_usd
                  ELSE NULL
                END) AS minCacheRatio,
                COUNT(DISTINCT p.provider_host) AS hostCount
         FROM pricing_perf p
         LEFT JOIN composites cp ON cp.model_id = p.model_id AND cp.index_id = 'epoch_eci'
         WHERE p.pricing_kind = 'llm_api_token'
           AND p.observed_at = ?
           AND p.blended_3to1_usd > 0
           AND p.is_dynamic_sentinel = 0
         GROUP BY p.model_id, cp.value
         ORDER BY (MAX(p.blended_3to1_usd) / MIN(p.blended_3to1_usd)) DESC, minUsd ASC`
      )
      .all(SNAPSHOT_DATE) as Array<{
      modelId: string
      eci: number | null
      minUsd: number
      maxUsd: number
      minIn: number
      minOut: number
      minCacheRatio: number | null
      hostCount: number
    }>

    let pricingModels2026WithEci = 0
    let multiHostModels2026 = 0
    let multiHostGe2xCount = 0
    let multiHostGe4xCount = 0
    let maxHostSpreadX = 1

    const pricing2026: Pricing2026Tuple[] = pricing2026Raw.map((r) => {
      const spread = r.minUsd > 0 ? round(r.maxUsd / r.minUsd, 2) : 1
      if (r.eci !== null) pricingModels2026WithEci += 1
      if (r.hostCount >= 2) {
        multiHostModels2026 += 1
        if (spread >= 2) multiHostGe2xCount += 1
        if (spread >= 4) multiHostGe4xCount += 1
      }
      if (spread > maxHostSpreadX) maxHostSpreadX = spread
      return [
        internModel(r.modelId),
        r.eci !== null ? round(r.eci, 2) : null,
        round(r.minUsd, 4),
        round(r.maxUsd, 4),
        round(r.minIn, 4),
        round(r.minOut, 4),
        r.minCacheRatio !== null ? round(r.minCacheRatio, 3) : null,
        r.hostCount,
        spread
      ]
    })

    // 5. Audited MLPerf v6.0 & production throughput / TTFT SLA anchors (strictly speed/latency units)
    const mlperfRaw = db
      .query(
        `SELECT obs_id AS obsId, task_or_channel_name AS taskName, channel_category AS category,
                ai_comparator_model_id AS modelId, ai_metric_value AS aiValue, ai_metric_unit AS aiUnit,
                human_metric_value AS humanValue, human_metric_unit AS humanUnit,
                silicon_to_human_ratio AS ratio
         FROM human_ai_bandwidth
         WHERE channel_category IN ('llm_text_generation', 'llm_context_ingestion', 'inner_speech', 'conscious_throughput')
           AND ai_metric_value IS NOT NULL
           AND ai_metric_unit IN ('bits_per_sec', 'wpm', 'ms')
         ORDER BY channel_category ASC, obs_id ASC`
      )
      .all() as Array<{
      obsId: string
      taskName: string
      category: string
      modelId: string
      aiValue: number
      aiUnit: string
      humanValue: number
      humanUnit: string
      ratio: number
    }>

    const mlperfAnchors: MlperfAnchorRow[] = mlperfRaw.map((r) => ({
      obsId: r.obsId,
      label: shortenBandwidthLabel(r.obsId, r.taskName),
      category: r.category,
      modelId: r.modelId,
      aiValue: round(r.aiValue, 2),
      aiUnit: r.aiUnit,
      humanValue: round(r.humanValue, 2),
      humanUnit: r.humanUnit,
      ratio: round(r.ratio, 2)
    }))

    // 6. HF License W-curve by year (N=410 official HF Hub repos)
    const hfByYearRaw = db
      .query(
        `SELECT substr(published_at, 1, 4) AS year,
                COUNT(*) AS total,
                SUM(CASE WHEN storage_mode = 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS osi,
                SUM(CASE WHEN storage_mode != 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS restricted
         FROM sources
         WHERE source_id LIKE 'src-hf-card-%'
         GROUP BY 1
         ORDER BY 1 ASC`
      )
      .all() as Array<{ year: string; total: number; osi: number; restricted: number }>

    const hfLicenseByYear: HfLicenseYearRow[] = hfByYearRaw.map((r) => ({
      year: r.year,
      total: r.total,
      osi: r.osi,
      restricted: r.restricted,
      osiPct: r.total > 0 ? round((r.osi / r.total) * 100, 1) : 0
    }))

    const meta: EconomicsMeta = {
      generatedAt: ref.generatedAt,
      pricingTotalRows,
      pricingApiRows: apiRollup?.n ?? 0,
      pricingApiPaidRows: apiRollup?.paid ?? 0,
      pricingApiZeroRows: apiRollup?.zero ?? 0,
      pricingGpuSpotRows,
      pricingTpsPopulated: apiRollup?.tps ?? 0,
      pricingTtftPopulated: apiRollup?.ttft ?? 0,
      pricingSnapshotDate: SNAPSHOT_DATE,
      pricingModels2026Paid: pricing2026.length,
      pricingModels2026WithEci,
      pricingHosts2026: hosts2026Row.allHosts,
      pricingPaidHosts2026: hosts2026Row.paidHosts,
      multiHostModels2026,
      multiHostGe2xCount,
      multiHostGe4xCount,
      maxHostSpreadX,
      cachePricedRows2026: cacheRatioRows.length,
      cacheMedianRatio2026,
      cacheAvgRatio2026,
      canonicalParetoRuns,
      canonicalSuiteCount: paretoSuites.length,
      zeroCostExcludedRuns,
      excludedMirrorRuns: mirrorCountRow.n,
      tbTokenRuns: tbTokenSeries.length,
      tbExactFlopsRuns,
      tbExactFlopsModels: exactFlopsModelIds.size,
      tbQuarantinedFlopsRuns,
      tbGrok47QuarantinedRuns,
      arc1PeakScore,
      arc1PeakCostUsd: Number.isFinite(arc1PeakCostUsd) ? round(arc1PeakCostUsd, 4) : 0,
      arc1PeakModelId,
      arc3PairedCount: arc3Summary.pairedCount,
      arc3AdapterWins: arc3Summary.adapterWins,
      arc3MedianDeltaPp: arc3Summary.medianDeltaPp ?? 0,
      arc3MaxDeltaPp: arc3Summary.maxDeltaPp ?? 0,
      arc3MedianCostRatio: arc3Summary.medianCostRatio ?? 0,
      mlperfAnchorCount: mlperfAnchors.length,
      hfTotalRepos: ref.proliferationLag.hfLicenseAudit.totalFlagship,
      hfOsiRepos: ref.proliferationLag.hfLicenseAudit.osiPermissiveCount,
      hfOsiPct: ref.proliferationLag.hfLicenseAudit.osiPermissivePct
    }

    return {
      meta,
      dicts: { orgs, harnesses, modes, efforts, models },
      paretoSuites,
      tbTokenSeries,
      tb41SaturationDeltas: ref.fourFactorGrowth.ttcEffortDeltaSummary.terminalBench41HighToMaxDeltas,
      deflation: {
        summaryAll: ref.fourFactorGrowth.costForConstantCapability,
        summaryMajor: ref.fourFactorGrowth.costForConstantCapabilityMajorCloud,
        quartersAll,
        quartersMajor
      },
      pricing2026,
      mlperfAnchors,
      proliferation: {
        thresholds: ref.proliferationLag.thresholds,
        quarterlyGaps: ref.proliferationLag.quarterlyGapSeries,
        hfLicenseByYear
      }
    }
  } finally {
    db.close()
  }
}
