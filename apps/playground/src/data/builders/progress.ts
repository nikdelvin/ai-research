import { Database } from 'bun:sqlite'
import {
  analyzeRing1a,
  isoDateToDecimalYear,
  type Ring1aAnalysisReport
} from '../../../../../packages/cli/src/ring1a-analysis.ts'
import { DATA_DIR, DIST_DB_PATH, readDataYaml } from './shared.ts'

export type OpennessBucket = 'closed' | 'open_permissive' | 'open_restricted'
export type OpennessCode = 'c' | 'p' | 'r'
export type MetrIndexShort = 'p50' | 'p80'
export type MetrVersion = 'v1.0' | 'v1.1'

export interface ProgressMeta {
  readonly generatedAt: string
  readonly modelsTotal: number
  readonly evalsTotal: number
  readonly compositesTotal: number
  readonly computeRecordsTotal: number
  readonly eciCount: number
  readonly eciWithCiCount: number
  readonly eciAnchorCount: number
  readonly metrCount: number
  readonly populatedBenchmarks: number
  readonly saturatedCount: number
  readonly holdoutsCount: number
  readonly rctsTotal: number
}

export interface EciPoint {
  readonly id: string
  readonly name: string
  readonly org: string
  readonly date: string
  readonly era: string
  readonly openness: OpennessBucket
  readonly value: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly isAnchor: boolean
  readonly isFrontier: boolean
}

export interface EciFrontierPoint {
  readonly id: string
  readonly name: string
  readonly date: string
  readonly value: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly isAnchor: boolean
}

export interface BreakMarker {
  readonly date: string
  readonly label: string
  readonly shortLabel: string
  readonly detail: string
  readonly color: string
}

export interface QaCandidateSummary {
  readonly splitX: number
  readonly label: string
  readonly fStat: number
  readonly pValue: number
  readonly bonferroniPValue: number
  readonly slopeRatio: number
  readonly preSlope: number
  readonly postSlope: number
}

export interface ProgressBreaks {
  readonly o1Chow: {
    readonly splitDate: string
    readonly splitX: number
    readonly nPre: number
    readonly nPost: number
    readonly preSlope: number
    readonly preIntercept: number
    readonly preR2: number
    readonly postSlope: number
    readonly postIntercept: number
    readonly postR2: number
    readonly slopeRatio: number
    readonly fStat: number
    readonly df1: number
    readonly df2: number
    readonly pValue: number
  }
  readonly qaPeak: QaCandidateSummary
  readonly qaTop5: readonly QaCandidateSummary[]
  readonly quarterlyClosedO1: {
    readonly nTotal: number
    readonly nPre: number
    readonly nPost: number
    readonly preSlope: number
    readonly postSlope: number
    readonly slopeRatio: number
    readonly fStat: number
    readonly pValue: number
  }
  readonly durbinWatson: number | null
  readonly lateSlope: number | null
  readonly markers: readonly BreakMarker[]
}

/** Compact tuple: [modelId, name, releaseDate, opennessCode ('c'|'p'|'r')] */
export type BenchmarkModelTuple = readonly [string, string, string, OpennessCode]

/** Compact tuple: [benchModelIdx, score, isSota (0|1)] */
export type BenchmarkPointTuple = readonly [number, number, 0 | 1]

export interface BenchmarkCurve {
  readonly slug: string
  readonly benchmarkId: string
  readonly name: string
  readonly versionLabel: string
  readonly humanBaseline: number | null
  readonly saturationStatus: string
  readonly totalObs: number
  readonly modelCount: number
  readonly peakScore: number
  readonly peakModel: string
  readonly points: readonly BenchmarkPointTuple[]
}

export interface MetrPoint {
  readonly index: MetrIndexShort
  readonly version: MetrVersion
  readonly modelId: string
  readonly name: string
  readonly date: string
  readonly minutes: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly isSotaFull: boolean
  readonly isSotaPost2022: boolean
}

export interface MetrFitSummary {
  readonly index: MetrIndexShort
  readonly version: MetrVersion
  readonly nFitted: number
  readonly doublingDays: number | null
  readonly doublingMonths: number | null
  readonly r2: number | null
  readonly preO1DoublingDays: number | null
  readonly postO1DoublingDays: number | null
  readonly chowF: number | null
  readonly chowP: number | null
  readonly pooledSlope: number | null
  readonly pooledIntercept: number | null
  readonly preSlope: number | null
  readonly preIntercept: number | null
  readonly postSlope: number | null
  readonly postIntercept: number | null
}

export interface MatchedComputePoint {
  readonly id: string
  readonly name: string
  readonly date: string
  readonly year: number
  readonly openness: OpennessBucket
  readonly log10Flops: number
  readonly tokensT: number | null
  readonly powerMw: number | null
  readonly eci: number
  readonly isTtc: boolean
}

export interface OlsModelSummary {
  readonly n: number
  readonly k: number
  readonly r2: number
  readonly adjR2: number
  readonly predictors: readonly string[]
  readonly beta: readonly number[]
  readonly se: readonly number[]
  readonly tStats: readonly number[]
  readonly pValues: readonly number[]
}

export interface TtcTb41Delta {
  readonly modelId: string
  readonly bestPreMaxScore: number
  readonly bestPreMaxEffort: string
  readonly bestPreMaxCostUsd: number | null
  readonly maxScore: number
  readonly maxCostUsd: number | null
  readonly deltaPp: number
  readonly costRatio: number | null
}

export interface ProgressFourFactor {
  readonly matchedPoints: readonly MatchedComputePoint[]
  readonly computeByYear: Ring1aAnalysisReport['epochDiscontinuities']['computeFrontierByYear']
  readonly flopsOomPerYear: {
    readonly n: number
    readonly slope: number
    readonly intercept: number
    readonly r2: number
    readonly seSlope: number
    readonly pSlope: number
  } | null
  readonly disclosureByOpenness: {
    readonly closedPct: number
    readonly openPct: number
  }
  readonly disclosureByYear: Ring1aAnalysisReport['fourFactorGrowth']['eciFlopDisclosureByYear']
  readonly olsModelA: OlsModelSummary | null
  readonly olsModelB: OlsModelSummary | null
  readonly ttcDeltas: {
    readonly frontierMathPairs: number
    readonly frontierMathMedianPp: number | null
    readonly frontierMathMaxPp: number | null
    readonly gpqaPairs: number
    readonly gpqaMedianPp: number | null
    readonly gpqaMaxPp: number | null
    readonly terminalBench41: readonly TtcTb41Delta[]
  }
}

export interface ProgressSaturation {
  readonly nPopulatedBenchmarks: number
  readonly alreadySaturatedAtLaunchCount: number
  readonly medianAll: number | null
  readonly medianPostLaunch: number | null
  readonly eraMedians: Ring1aAnalysisReport['benchmarkSaturation']['eraStratifiedMedians']
  readonly saturated: Ring1aAnalysisReport['benchmarkSaturation']['saturatedReached90']
  readonly holdouts: Ring1aAnalysisReport['benchmarkSaturation']['hardestActiveHoldouts']
}

export interface ProgressBiological {
  readonly humanRef: {
    readonly brainPowerWatts: number
    readonly childhoodLinguisticTokensLow: number
    readonly childhoodLinguisticTokensHigh: number
    readonly taskEnergy15MinKj: number
    readonly taskEnergy30MinKj: number
    readonly taskEnergy60MinKj: number
  }
  readonly sampleEfficiencyByYear: Ring1aAnalysisReport['biologicalBaseline']['sampleEfficiencyByYear']
  readonly peakTrainingPowerByYear: Ring1aAnalysisReport['biologicalBaseline']['peakTrainingPowerByYear']
  readonly inferenceEnergyProxy: Ring1aAnalysisReport['biologicalBaseline']['inferenceEnergyProxy']
}

export interface ProgressEraRow {
  readonly id: string
  readonly order: number
  readonly shortLabel: string
  readonly name: string
  readonly span: string
  readonly definingParadigm: string
  readonly anchorMilestone: string
}

export interface ProgressPayload {
  readonly meta: ProgressMeta
  readonly eciPoints: readonly EciPoint[]
  readonly eciFrontier: readonly EciFrontierPoint[]
  readonly breaks: ProgressBreaks
  readonly benchmarkModels: readonly BenchmarkModelTuple[]
  readonly benchmarkCurves: readonly BenchmarkCurve[]
  readonly metr: {
    readonly points: readonly MetrPoint[]
    readonly fitsFull: readonly MetrFitSummary[]
    readonly fitsPost2022: readonly MetrFitSummary[]
  }
  readonly fourFactor: ProgressFourFactor
  readonly saturation: ProgressSaturation
  readonly biological: ProgressBiological
  readonly eras: readonly ProgressEraRow[]
  readonly epoch4Split: {
    readonly a: string
    readonly b: string
  }
}

export interface ProgressBuilderPaths {
  readonly dbPath?: string
  readonly dataDir?: string
}

interface RawEraRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly start_year: number
  readonly end_year: number | null
  readonly defining_paradigm: string
  readonly anchor_milestone: string
}

interface BenchmarkSpec {
  readonly slug: string
  readonly benchmarkId: string
  readonly versionLabel: string
  readonly whereClause: string
}

const ALL_MODELS_CTE = `
  WITH all_m AS (
    SELECT id, name, org_id, era_id, release_date, modality_class, openness_level, license_spdx, post_training_tags
    FROM models
    UNION ALL
    SELECT id, name, org_id, era_id, release_date, modality_class, openness_level, license_spdx, post_training_tags
    FROM models_tier2
  )
`

const COMPUTE_AGG_CTE = `
  compute_agg AS (
    SELECT model_id,
           MAX(training_flops_mid) AS training_flops_mid,
           MAX(training_tokens_trillions) AS training_tokens_trillions,
           MAX(training_power_mw) AS training_power_mw
    FROM compute
    GROUP BY model_id
  )
`

const BENCHMARK_SPECS: readonly BenchmarkSpec[] = [
  {
    slug: 'gpqa-diamond',
    benchmarkId: 'bench/gpqa-diamond',
    versionLabel: 'diamond',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'diamond'"
  },
  {
    slug: 'mmlu-pro',
    benchmarkId: 'bench/mmlu-pro',
    versionLabel: 'v1',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'v1'"
  },
  {
    slug: 'aime-2025',
    benchmarkId: 'bench/aime-2025',
    versionLabel: 'otis-mock-2024-2025',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'otis-mock-2024-2025'"
  },
  {
    slug: 'frontiermath',
    benchmarkId: 'bench/frontiermath',
    versionLabel: 'tiers-1-3-v2',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'tiers-1-3-v2'"
  },
  {
    slug: 'arc-agi-1',
    benchmarkId: 'bench/arc-agi-1',
    versionLabel: 'semi-private-v1',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'semi-private-v1'"
  },
  {
    slug: 'arc-agi-2',
    benchmarkId: 'bench/arc-agi-2',
    versionLabel: 'semi-private-v2',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version = 'semi-private-v2'"
  },
  {
    slug: 'swe-bench-verified',
    benchmarkId: 'bench/swe-bench-verified',
    versionLabel: 'verified / epoch-verified',
    whereClause: "e.source_type = 'independent' AND e.benchmark_version IN ('verified', 'epoch-verified')"
  },
  {
    slug: 'osworld-verified',
    benchmarkId: 'bench/osworld-verified',
    versionLabel: 'verified (excl. multi-rollout)',
    whereClause:
      "e.source_type = 'independent' AND e.benchmark_version = 'verified' AND COALESCE(e.harness_version, '') NOT LIKE '%multi-rollout%' AND COALESCE(e.harness_name, '') NOT LIKE '%multi-rollout%' AND COALESCE(e.elicitation_mode, '') != 'multi_rollout'"
  }
] as const

const round = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const mapOpenness = (level: string): OpennessBucket => {
  if (level === 'L0_closed_api') return 'closed'
  if (level === 'L2_open_weights_permissive') return 'open_permissive'
  return 'open_restricted'
}

const opennessToCode = (bucket: OpennessBucket): OpennessCode => {
  if (bucket === 'closed') return 'c'
  if (bucket === 'open_permissive') return 'p'
  return 'r'
}

const mapMetrFit = (fit: Ring1aAnalysisReport['epochDiscontinuities']['metrHorizons'][number]): MetrFitSummary => ({
  index: fit.indexId === 'metr_horizon_50' ? 'p50' : 'p80',
  version: fit.version === 'v1.0' ? 'v1.0' : 'v1.1',
  nFitted: fit.nFitted,
  doublingDays: fit.doublingDays,
  doublingMonths: fit.doublingMonths,
  r2: fit.r2,
  preO1DoublingDays: fit.preO1DoublingDays,
  postO1DoublingDays: fit.postO1DoublingDays,
  chowF: fit.chowBreak ? round(fit.chowBreak.fStat, 3) : null,
  chowP: fit.chowBreak ? fit.chowBreak.pValue : null,
  pooledSlope: fit.chowBreak ? round(fit.chowBreak.pooled.slope, 6) : null,
  pooledIntercept: fit.chowBreak ? round(fit.chowBreak.pooled.intercept, 4) : null,
  preSlope: fit.chowBreak ? round(fit.chowBreak.pre.slope, 6) : null,
  preIntercept: fit.chowBreak ? round(fit.chowBreak.pre.intercept, 4) : null,
  postSlope: fit.chowBreak ? round(fit.chowBreak.post.slope, 6) : null,
  postIntercept: fit.chowBreak ? round(fit.chowBreak.post.intercept, 4) : null
})

const mapOlsSummary = (ols: Ring1aAnalysisReport['fourFactorGrowth']['olsFlopsYearTtc']): OlsModelSummary | null => {
  if (!ols.fit) return null
  return {
    n: ols.fit.n,
    k: ols.fit.k,
    r2: round(ols.fit.r2, 4),
    adjR2: round(ols.fit.adjR2, 4),
    predictors: [...ols.predictors],
    beta: ols.fit.beta.map((v) => round(v, 4)),
    se: ols.fit.se.map((v) => round(v, 4)),
    tStats: ols.fit.tStats.map((v) => round(v, 3)),
    pValues: [...ols.fit.pValues]
  }
}

const mapQaCandidate = (
  c: NonNullable<Ring1aAnalysisReport['epochDiscontinuities']['eciFrontierQuandtAndrews']>['peakBreak']
): QaCandidateSummary => ({
  splitX: c.splitX,
  label: c.label,
  fStat: c.fStat,
  pValue: c.pValue,
  bonferroniPValue: c.bonferroniPValue,
  slopeRatio: c.slopeRatio,
  preSlope: c.preSlope,
  postSlope: c.postSlope
})

export const buildProgressData = (paths: ProgressBuilderPaths = {}): ProgressPayload => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const dataDir = paths.dataDir ?? DATA_DIR

  const report = analyzeRing1a(dbPath)
  const db = new Database(dbPath, { readonly: true })

  try {
    const rawEci = db
      .query(
        `${ALL_MODELS_CTE}
         SELECT cp.model_id AS id, m.name, m.org_id AS org, m.release_date AS date,
                m.era_id AS era, m.openness_level AS opennessLevel,
                cp.value, cp.ci_low AS ciLow, cp.ci_high AS ciHigh
         FROM composites cp
         JOIN all_m m ON m.id = cp.model_id
         WHERE cp.index_id = 'epoch_eci'
         ORDER BY m.release_date ASC, cp.value DESC`
      )
      .all() as Array<{
      id: string
      name: string
      org: string
      date: string
      era: string
      opennessLevel: string
      value: number
      ciLow: number | null
      ciHigh: number | null
    }>

    const frontierIds = new Set<string>()
    let runningBest = Number.NEGATIVE_INFINITY
    for (const row of rawEci) {
      if (row.opennessLevel === 'L0_closed_api' && row.value > runningBest) {
        runningBest = row.value
        frontierIds.add(`${row.id}::${row.date}`)
      }
    }

    const eciPoints: EciPoint[] = rawEci.map((row) => {
      const openness = mapOpenness(row.opennessLevel)
      const isAnchor = row.ciLow === null || row.ciHigh === null
      const isFrontier = frontierIds.has(`${row.id}::${row.date}`)
      return {
        id: row.id,
        name: row.name,
        org: row.org,
        date: row.date,
        era: row.era,
        openness,
        value: round(row.value, 2),
        ciLow: row.ciLow !== null ? round(row.ciLow, 2) : null,
        ciHigh: row.ciHigh !== null ? round(row.ciHigh, 2) : null,
        isAnchor,
        isFrontier
      }
    })

    const eciFrontier: EciFrontierPoint[] = eciPoints
      .filter((pt) => pt.isFrontier)
      .map((pt) => ({
        id: pt.id,
        name: pt.name,
        date: pt.date,
        value: pt.value,
        ciLow: pt.ciLow,
        ciHigh: pt.ciHigh,
        isAnchor: pt.isAnchor
      }))

    const o1 = report.epochDiscontinuities.eciFrontierBreakAtO1
    const qa = report.epochDiscontinuities.eciFrontierQuandtAndrews
    const qtrO1 = report.epochDiscontinuities.eciQuarterlyClosedBreakAtO1
    if (!o1 || !qa || !qtrO1) {
      throw new Error('Missing structural-break outputs from analyzeRing1a().')
    }

    const breaks: ProgressBreaks = {
      o1Chow: {
        splitDate: '2024-09-12',
        splitX: round(isoDateToDecimalYear('2024-09-12'), 4),
        nPre: o1.nPre,
        nPost: o1.nPost,
        preSlope: round(o1.pre.slope, 4),
        preIntercept: round(o1.pre.intercept, 4),
        preR2: round(o1.pre.r2, 4),
        postSlope: round(o1.post.slope, 4),
        postIntercept: round(o1.post.intercept, 4),
        postR2: round(o1.post.r2, 4),
        slopeRatio: round(o1.slopeRatio, 4),
        fStat: round(o1.fStat, 4),
        df1: o1.df1,
        df2: o1.df2,
        pValue: o1.pValue
      },
      qaPeak: mapQaCandidate(qa.peakBreak),
      qaTop5: qa.topCandidates.slice(0, 5).map(mapQaCandidate),
      quarterlyClosedO1: {
        nTotal: qtrO1.nTotal,
        nPre: qtrO1.nPre,
        nPost: qtrO1.nPost,
        preSlope: round(qtrO1.pre.slope, 3),
        postSlope: round(qtrO1.post.slope, 3),
        slopeRatio: round(qtrO1.slopeRatio, 3),
        fStat: round(qtrO1.fStat, 3),
        pValue: qtrO1.pValue
      },
      durbinWatson: report.epochDiscontinuities.eciFrontierDurbinWatson,
      lateSlope: report.epochDiscontinuities.eciLate2025To2026SlopePerYr,
      markers: [
        {
          date: '2023-03-14',
          label: 'GPT-4',
          shortLabel: 'GPT-4',
          detail: 'Epoch 2 closed frontier start (ECI 122.77)',
          color: '#94a3b8'
        },
        {
          date: '2024-05-13',
          label: 'GPT-4o (QA peak)',
          shortLabel: 'QA Peak',
          detail: `Quandt-Andrews peak supF=${qa.peakBreak.fStat.toFixed(2)} (5.35×)`,
          color: '#fbbf24'
        },
        {
          date: '2024-09-12',
          label: 'o1-mini (Epoch 3→4A)',
          shortLabel: 'o1 Break',
          detail: `Fixed Chow F=${o1.fStat.toFixed(2)} (3.45× slope)`,
          color: '#fb7185'
        },
        {
          date: '2025-01-20',
          label: 'DeepSeek-R1',
          shortLabel: 'R1 (MIT)',
          detail: 'OSI RLVR convergence trough (-5.65 ECI gap)',
          color: '#34d399'
        }
      ]
    }

    const benchmarkModels: BenchmarkModelTuple[] = []
    const modelIdxById = new Map<string, number>()
    const internBenchModel = (id: string, name: string, date: string, opennessLevel: string): number => {
      const existing = modelIdxById.get(id)
      if (existing !== undefined) return existing
      const idx = benchmarkModels.length
      benchmarkModels.push([id, name, date, opennessToCode(mapOpenness(opennessLevel))])
      modelIdxById.set(id, idx)
      return idx
    }

    const benchmarkCurves: BenchmarkCurve[] = BENCHMARK_SPECS.map((spec) => {
      const metaRow = db
        .query(
          'SELECT id, name, human_baseline AS humanBaseline, saturation_status AS saturationStatus FROM benchmarks WHERE id = ?'
        )
        .get(spec.benchmarkId) as {
        id: string
        name: string
        humanBaseline: number | null
        saturationStatus: string
      } | null
      if (!metaRow) {
        throw new Error(`Missing benchmark metadata for ${spec.benchmarkId}`)
      }

      const obsRow = db
        .query(
          `${ALL_MODELS_CTE}
           SELECT COUNT(*) AS totalObs
           FROM evals e
           JOIN all_m m ON m.id = e.model_id
           WHERE e.benchmark_id = ? AND ${spec.whereClause}`
        )
        .get(spec.benchmarkId) as { totalObs: number }

      const modelRows = db
        .query(
          `${ALL_MODELS_CTE}
           SELECT e.model_id AS id, m.name, m.release_date AS date, m.openness_level AS opennessLevel,
                  MAX(e.score) AS score
           FROM evals e
           JOIN all_m m ON m.id = e.model_id
           WHERE e.benchmark_id = ? AND ${spec.whereClause}
           GROUP BY e.model_id, m.name, m.release_date, m.openness_level
           ORDER BY m.release_date ASC, score DESC`
        )
        .all(spec.benchmarkId) as Array<{
        id: string
        name: string
        date: string
        opennessLevel: string
        score: number
      }>

      let bestScore = Number.NEGATIVE_INFINITY
      let peakModel = ''
      const points: BenchmarkPointTuple[] = modelRows.map((row) => {
        const roundedScore = round(row.score, 2)
        const isSota: 0 | 1 = roundedScore > bestScore ? 1 : 0
        if (roundedScore > bestScore) {
          bestScore = roundedScore
          peakModel = row.name
        }
        const modelIdx = internBenchModel(row.id, row.name, row.date, row.opennessLevel)
        return [modelIdx, roundedScore, isSota]
      })

      return {
        slug: spec.slug,
        benchmarkId: spec.benchmarkId,
        name: metaRow.name,
        versionLabel: spec.versionLabel,
        humanBaseline: metaRow.humanBaseline,
        saturationStatus: metaRow.saturationStatus,
        totalObs: Number(obsRow.totalObs),
        modelCount: modelRows.length,
        peakScore: Number.isFinite(bestScore) ? bestScore : 0,
        peakModel,
        points
      }
    })

    const rawMetr = db
      .query(
        `${ALL_MODELS_CTE}
         SELECT cp.index_id AS indexId, cp.index_version AS version, cp.model_id AS modelId,
                m.name, cp.observed_at AS date, cp.value AS minutes,
                cp.ci_low AS ciLow, cp.ci_high AS ciHigh
         FROM composites cp
         JOIN all_m m ON m.id = cp.model_id
         WHERE cp.index_id IN ('metr_horizon_50', 'metr_horizon_80') AND cp.value > 0
         ORDER BY cp.observed_at ASC, cp.value DESC`
      )
      .all() as Array<{
      indexId: string
      version: string
      modelId: string
      name: string
      date: string
      minutes: number
      ciLow: number | null
      ciHigh: number | null
    }>

    const bestFullBySeries = new Map<string, number>()
    const bestPost2022BySeries = new Map<string, number>()
    const metrPoints: MetrPoint[] = rawMetr.map((row) => {
      const seriesKey = `${row.indexId}::${row.version}`
      const prevFull = bestFullBySeries.get(seriesKey) ?? Number.NEGATIVE_INFINITY
      const isSotaFull = row.minutes > prevFull
      if (isSotaFull) bestFullBySeries.set(seriesKey, row.minutes)

      let isSotaPost2022 = false
      if (row.minutes >= 0.5) {
        const prevPost = bestPost2022BySeries.get(seriesKey) ?? Number.NEGATIVE_INFINITY
        isSotaPost2022 = row.minutes > prevPost
        if (isSotaPost2022) bestPost2022BySeries.set(seriesKey, row.minutes)
      }

      return {
        index: row.indexId === 'metr_horizon_50' ? 'p50' : 'p80',
        version: row.version === 'v1.0' ? 'v1.0' : 'v1.1',
        modelId: row.modelId,
        name: row.name,
        date: row.date,
        minutes: round(row.minutes, 4),
        ciLow: row.ciLow !== null ? round(row.ciLow, 4) : null,
        ciHigh: row.ciHigh !== null ? round(row.ciHigh, 4) : null,
        isSotaFull,
        isSotaPost2022
      }
    })

    const rawMatched = db
      .query(
        `${ALL_MODELS_CTE},
         ${COMPUTE_AGG_CTE}
         SELECT cp.model_id AS id, m.name, m.release_date AS date,
                m.openness_level AS opennessLevel, m.post_training_tags AS postTrainingTags,
                cp.value AS eci, c.training_flops_mid AS flops,
                c.training_tokens_trillions AS tokensT, c.training_power_mw AS powerMw
         FROM composites cp
         JOIN all_m m ON cp.model_id = m.id
         JOIN compute_agg c ON c.model_id = m.id
         WHERE cp.index_id = 'epoch_eci' AND c.training_flops_mid IS NOT NULL AND c.training_flops_mid > 0
         ORDER BY c.training_flops_mid ASC`
      )
      .all() as Array<{
      id: string
      name: string
      date: string
      opennessLevel: string
      postTrainingTags: string | null
      eci: number
      flops: number
      tokensT: number | null
      powerMw: number | null
    }>

    const matchedPoints: MatchedComputePoint[] = rawMatched.map((r) => {
      const tags = r.postTrainingTags ?? ''
      const isTtc = tags.includes('rlvr_grpo') || tags.includes('ttc') || r.date >= '2024-09-12'
      return {
        id: r.id,
        name: r.name,
        date: r.date,
        year: Number(r.date.slice(0, 4)),
        openness: mapOpenness(r.opennessLevel),
        log10Flops: round(Math.log10(r.flops), 3),
        tokensT: r.tokensT !== null ? round(r.tokensT, 3) : null,
        powerMw: r.powerMw !== null ? round(r.powerMw, 2) : null,
        eci: round(r.eci, 2),
        isTtc
      }
    })

    const erasRaw = readDataYaml<RawEraRow[]>('registries/eras.yaml', dataDir)
    const eras: ProgressEraRow[] = [...erasRaw]
      .sort((a, b) => a.order - b.order)
      .map((era) => ({
        id: era.id,
        order: era.order,
        shortLabel: `Epoch ${era.order}`,
        name: era.name.replace(/^Epoch \d+:\s*/, '').replace(/\s*\([^)]*\)$/, ''),
        span: era.end_year === null ? `${era.start_year}–Present` : `${era.start_year}–${era.end_year}`,
        definingParadigm: era.defining_paradigm,
        anchorMilestone: era.anchor_milestone
      }))

    const flopsOom = report.epochDiscontinuities.frontierFlopsOomPerYear
    const eciWithCiCount = eciPoints.filter((pt) => pt.ciLow !== null && pt.ciHigh !== null).length
    const ttc = report.fourFactorGrowth.ttcEffortDeltaSummary

    return {
      meta: {
        generatedAt: report.generatedAt,
        modelsTotal: report.datasetTotals.modelsTotal,
        evalsTotal: report.datasetTotals.evalsTotal,
        compositesTotal: report.datasetTotals.compositesTotal,
        computeRecordsTotal: report.datasetTotals.computeRecordsTotal,
        eciCount: eciPoints.length,
        eciWithCiCount,
        eciAnchorCount: eciPoints.length - eciWithCiCount,
        metrCount: metrPoints.length,
        populatedBenchmarks: report.benchmarkSaturation.nPopulatedBenchmarks,
        saturatedCount: report.benchmarkSaturation.saturatedReached90.length,
        holdoutsCount: report.benchmarkSaturation.hardestActiveHoldouts.length,
        rctsTotal: report.datasetTotals.realWorldRctsTotal
      },
      eciPoints,
      eciFrontier,
      breaks,
      benchmarkModels,
      benchmarkCurves,
      metr: {
        points: metrPoints,
        fitsFull: report.epochDiscontinuities.metrHorizons.map(mapMetrFit),
        fitsPost2022: report.epochDiscontinuities.metrHorizonsPost2022.map(mapMetrFit)
      },
      fourFactor: {
        matchedPoints,
        computeByYear: report.epochDiscontinuities.computeFrontierByYear,
        flopsOomPerYear: flopsOom
          ? {
              n: flopsOom.n,
              slope: round(flopsOom.slope, 4),
              intercept: round(flopsOom.intercept, 3),
              r2: round(flopsOom.r2, 4),
              seSlope: round(flopsOom.seSlope, 4),
              pSlope: flopsOom.pSlope
            }
          : null,
        disclosureByOpenness: report.fourFactorGrowth.eciFlopDisclosureByOpenness,
        disclosureByYear: report.fourFactorGrowth.eciFlopDisclosureByYear,
        olsModelA: mapOlsSummary(report.fourFactorGrowth.olsFlopsYearTtc),
        olsModelB: mapOlsSummary(report.fourFactorGrowth.olsFlopsTokensYear),
        ttcDeltas: {
          frontierMathPairs: ttc.frontierMathHighVsLowPairs,
          frontierMathMedianPp: ttc.frontierMathMedianDeltaPp,
          frontierMathMaxPp: ttc.frontierMathMaxDeltaPp,
          gpqaPairs: ttc.gpqaHighVsLowPairs,
          gpqaMedianPp: ttc.gpqaMedianDeltaPp,
          gpqaMaxPp: ttc.gpqaMaxDeltaPp,
          terminalBench41: ttc.terminalBench41HighToMaxDeltas
        }
      },
      saturation: {
        nPopulatedBenchmarks: report.benchmarkSaturation.nPopulatedBenchmarks,
        alreadySaturatedAtLaunchCount: report.benchmarkSaturation.alreadySaturatedAtLaunchCount,
        medianAll: report.benchmarkSaturation.medianHalfLifeMonths,
        medianPostLaunch: report.benchmarkSaturation.medianHalfLifeMonthsExcludingLaunchSaturated,
        eraMedians: report.benchmarkSaturation.eraStratifiedMedians,
        saturated: report.benchmarkSaturation.saturatedReached90,
        holdouts: report.benchmarkSaturation.hardestActiveHoldouts
      },
      biological: {
        humanRef: {
          ...report.biologicalBaseline.humanReference,
          taskEnergy30MinKj: 36
        },
        sampleEfficiencyByYear: report.biologicalBaseline.sampleEfficiencyByYear,
        peakTrainingPowerByYear: report.biologicalBaseline.peakTrainingPowerByYear,
        inferenceEnergyProxy: report.biologicalBaseline.inferenceEnergyProxy
      },
      eras,
      epoch4Split: {
        a: '4A · Verifiable RLVR & TTC (math/code/reasoning surge post-o1)',
        b: '4B · Long-horizon agents & continual learning (15 active holdouts <65%)'
      }
    }
  } finally {
    db.close()
  }
}
