import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { assertFiniteJson } from './cyber-asymmetry.ts'

export const CANONICAL_REGIME_IDS = [
  'regime-a-fast-rsi',
  'regime-b-jagged-tool-ai',
  'regime-c-multi-wave-scurves',
  'regime-d-physical-institutional-saturation',
  'regime-e-bubble-reset-digestion'
] as const

export const RING2B_FORECAST_DOMAINS = [
  'robotics_scaling_and_spof',
  'embodied_autonomy_and_workspace',
  'regional_unemployment_and_fiscal'
] as const

export const RING3C_FORECAST_DOMAINS = ['cognitive_bandwidth_and_bci'] as const

export const RING3D_FORECAST_DOMAINS = ['power_equilibria_and_coordination'] as const

export const RING2D_FORECAST_DOMAINS = ['software_and_saas_evolution'] as const

export const FORECAST_DOMAINS = [
  'macro_regime',
  'computer_use_agentic_security',
  'ai_rd_rsi_proxies',
  'spof_supply_and_insurability',
  'capex_credit_equity_gpu_cycle',
  'macro_tfp_and_labor',
  ...RING2B_FORECAST_DOMAINS,
  ...RING3C_FORECAST_DOMAINS,
  ...RING3D_FORECAST_DOMAINS,
  ...RING2D_FORECAST_DOMAINS
] as const

export const FORECAST_HORIZON_BUCKETS = [
  'retrospective_scored',
  '2027_2028',
  '2029_2030',
  '2031_2035',
  '2036_2040_plus'
] as const

export const DEFAULT_LOG_LOSS_EPS = 1e-6

export interface ForecastScorecardRow {
  readonly forecast_id: string
  readonly question_cluster_id: string | null
  readonly forecaster_type: string
  readonly forecast_domain: string | null
  readonly horizon_bucket: string | null
  readonly question_text: string
  readonly resolution_metric_id: string
  readonly resolution_threshold: string
  readonly resolution_date: string
  readonly registered_at: string
  readonly git_commit_or_doi_anchor: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly uncertainty_band_width: number | null
  readonly outcome_resolved: 0 | 1 | null
  readonly is_preregistered: number
  readonly is_resolved: number
  readonly brier_score: number | null
  readonly computed_brier_score: number | null
  readonly log_loss: number | null
  readonly computed_log_loss: number | null
  readonly evidence_tier: string | null
  readonly issuer_org_id: string | null
  readonly issuer_org_name: string | null
  readonly source_id: string | null
  readonly source_url: string | null
  readonly source_sha256: string | null
  readonly linked_regime_ids: string
  readonly linked_blocker_ids: string
  readonly resolution_criteria_summary: string | null
  readonly rationale_and_anchor_summary: string | null
  readonly counter_evidence_summary: string | null
}

export interface MurphyBinSummary {
  readonly binLabel: string
  readonly count: number
  readonly meanForecast: number
  readonly observedRate: number
}

export interface MurphyDecomposition {
  readonly n: number
  readonly meanBrier: number
  readonly baseRate: number
  readonly reliability: number
  readonly resolution: number
  readonly uncertainty: number
  readonly checkResidual: number
  readonly bins: readonly MurphyBinSummary[]
}

export interface RegimeSimplexCheck {
  readonly resolutionDate: string
  readonly regimesCovered: readonly string[]
  readonly missingRegimes: readonly string[]
  readonly duplicateRegimes: readonly string[]
  readonly rowCount: number
  readonly sum: number
  readonly valid: boolean
  readonly shannonEntropyBits: number
  readonly shannonEntropyNats: number
  readonly dominantRegimeId: string | null
  readonly dominantProbability: number | null
}

export interface BaselineDivergenceEntry {
  readonly questionClusterId: string
  readonly forecastDomain: string | null
  readonly horizonBucket: string | null
  readonly preregisteredForecastId: string
  readonly preregisteredProb: number
  readonly baselineForecastId: string
  readonly baselineForecasterType: string
  readonly baselineIssuerOrgId: string | null
  readonly baselineProb: number
  readonly baselineEvidenceTier: string | null
  readonly baselineResolved: boolean
  readonly deltaPreregMinusBaseline: number
}

export interface QualitativeSensitivityPoint {
  readonly forecastId: string
  readonly outcomeResolved: 0 | 1
  readonly recordedProbability: number
  readonly sweeps: readonly {
    readonly p: number
    readonly brierScore: number
    readonly logLoss: number
  }[]
}

export interface RoboticsSectorAnchor {
  readonly sectorGroup: string
  readonly wtdRep2035MidPct: number | null
  readonly impliedDisplaced2035MidK: number | null
}

export interface RegionalLaborAnchor {
  readonly countryIso2: string
  readonly period: string
  readonly u3NationalPct: number | null
  readonly u3IloModelledPct: number | null
  readonly youthUnempIloModelledPct: number | null
  readonly broadSlackU6OrLu4Pct: number | null
  readonly ifrRobotDensityPer10k: number | null
}

export interface RoboticsForecastSlice {
  readonly totals: {
    readonly totalRows: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
    readonly domainsPopulatedCount: number
  }
  readonly byDomain: readonly {
    readonly forecastDomain: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly retrospectiveOemCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
    readonly murphyExact: MurphyDecomposition | null
    readonly qualitativeSensitivity: readonly QualitativeSensitivityPoint[]
  }
  readonly pairedRoboticsDivergence: readonly BaselineDivergenceEntry[]
  readonly liveRing2bAnchors: {
    readonly oemPlatformCount: number
    readonly embodiedModelCount: number
    readonly embodiedInterventionDisclosedCount: number
    readonly sector2035MidReplacementPct: readonly RoboticsSectorAnchor[]
    readonly dualExposedSocCount: number
    readonly dualExposedEmpK: number | null
    readonly latestRegionalLaborBaselines: readonly RegionalLaborAnchor[]
  }
}

export interface CognitionForecastSlice {
  readonly totals: {
    readonly totalRows: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
    readonly domainsPopulatedCount: number
  }
  readonly byHorizonBucket: readonly {
    readonly horizonBucket: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly retrospectiveCognitionCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
    readonly murphyExact: MurphyDecomposition | null
    readonly qualitativeSensitivity: readonly QualitativeSensitivityPoint[]
  }
  readonly pairedCognitionDivergence: readonly BaselineDivergenceEntry[]
  readonly liveRing3cAnchors: {
    readonly subsystemsCount: number
    readonly embodiedClosedLoopCount: number
    readonly sensoryFeedforwardCount: number
    readonly symbolicCulturalCount: number
    readonly bandwidthRowsCount: number
    readonly rctPositiveCount: number
    readonly rctNegativeCount: number
    readonly consciousPowerPenaltyWattsRatio: number | null
    readonly embodiedModelCount: number
    readonly embodiedInterventionDisclosedCount: number
  }
}

export interface PowerEquilibriaForecastSlice {
  readonly totals: {
    readonly totalRows: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
    readonly domainsPopulatedCount: number
  }
  readonly byHorizonBucket: readonly {
    readonly horizonBucket: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly retrospectivePowerCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
    readonly murphyExact: MurphyDecomposition | null
    readonly qualitativeSensitivity: readonly QualitativeSensitivityPoint[]
  }
  readonly pairedPowerDivergence: readonly BaselineDivergenceEntry[]
  readonly liveRing3dAnchors: {
    readonly equilibriaCaseCount: number
    readonly powerEssLockInCount: number
    readonly cooperativeCommonsCount: number
    readonly contestedMixedCount: number
    readonly neuromodulatoryCircuitCount: number
    readonly netOffBsDealCount: number
    readonly stanceShiftCount: number
    readonly stanceReversalCount: number
    readonly chinaParallelNodeCount: number
    readonly chinaDomesticGlobalShare2026Q2Pct: number | null
  }
}

export interface SoftwareSaasForecastSlice {
  readonly totals: {
    readonly totalRows: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
    readonly domainsPopulatedCount: number
  }
  readonly byHorizonBucket: readonly {
    readonly horizonBucket: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly retrospectiveSoftwareCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
    readonly murphyExact: MurphyDecomposition | null
    readonly qualitativeSensitivity: readonly QualitativeSensitivityPoint[]
  }
  readonly pairedSoftwareDivergence: readonly BaselineDivergenceEntry[]
  readonly liveRing2dAnchors: {
    readonly saasEquilibriumRowsCount: number
    readonly saasIssuersCount: number
    readonly perSeatRowsCount: number
    readonly hybridRowsCount: number
    readonly usageRowsCount: number
    readonly outcomeRowsCount: number
    readonly aiPricingPivotCount: number
    readonly archetypeCount: number
    readonly negativeControlArchetypeCount: number
    readonly microSaasSaturationRowsCount: number
    readonly ownershipRevocationEventsCount: number
    readonly softwareCohortRowsCount: number
  }
}

export interface ForecastScorerReport {
  readonly stepId: 'P4.32'
  readonly schemaVersion: 'v5-ring2d'
  readonly antiPoolingPolicy: string
  readonly nonInvestmentAdviceNotice: string
  readonly totals: {
    readonly totalForecasts: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly domainsPopulatedCount: number
    readonly forecasterTypesPopulated: readonly string[]
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
    readonly gitShaAnchors: readonly string[]
  }
  readonly byForecasterType: readonly {
    readonly forecasterType: string
    readonly count: number
    readonly resolvedCount: number
    readonly shaVerifiedCount: number
    readonly meanBrierResolved: number | null
    readonly meanLogLossResolved: number | null
    readonly brierSkillScoreResolved: number | null
  }[]
  readonly byDomain: readonly {
    readonly forecastDomain: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly retrospectiveCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
    readonly murphyExact: MurphyDecomposition | null
    readonly murphyBinned5: MurphyDecomposition | null
    readonly maxBrierParityErr: number
    readonly maxLogLossParityErr: number
    readonly qualitativeSensitivity: readonly QualitativeSensitivityPoint[]
  }
  readonly regimeSimplices: readonly RegimeSimplexCheck[]
  readonly pairedBaselineDivergence: readonly BaselineDivergenceEntry[]
  readonly liveDbAnchors: {
    readonly regimesCount: number
    readonly blockersCount: number
    readonly securityAuditsCount: number
    readonly claimAuditsCount: number
    readonly ecologicalStudiesCount: number
    readonly fiveHyperscalerTtmCapexUsdB: number | null
    readonly fiveHyperscalerTtmFcfUsdB: number | null
    readonly latestAiCape: number | null
    readonly latestAiHyOasBps: number | null
    readonly latestAiReal10yYieldPct: number | null
    readonly coePctGdp: number | null
    readonly nyFedRecentGradUnempPct: number | null
    readonly spofNodeCount: number
    readonly tsmcMaxHaltMonthsMid: number | null
  }
  readonly roboticsSlice: RoboticsForecastSlice
  readonly cognitionSlice: CognitionForecastSlice
  readonly powerEquilibriaSlice: PowerEquilibriaForecastSlice
  readonly softwareSaasSlice: SoftwareSaasForecastSlice
}

const roundTo = (val: number, digits: number): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

export const computeBrierScore = (p: number, y: 0 | 1): number => (p - y) * (p - y)

export const computeLogLoss = (p: number, y: 0 | 1, eps: number = DEFAULT_LOG_LOSS_EPS): number => {
  const pClip = Math.min(1 - eps, Math.max(eps, p))
  return -(y * Math.log(pClip) + (1 - y) * Math.log(1 - pClip))
}

export const computeBrierSkillScore = (meanBrier: number, baseRate: number): number | null => {
  if (!Number.isFinite(meanBrier) || !Number.isFinite(baseRate)) return null
  const refBrier = baseRate * (1 - baseRate)
  if (refBrier <= 1e-12) return null
  return 1 - meanBrier / refBrier
}

/**
 * Computes Murphy's (1973) exact vector partition BS = REL - RES + UNC.
 * When `bins` is `'exact'`, observations are grouped by distinct forecast probability so
 * the algebraic identity holds to floating-point precision (`checkResidual < 1e-12`).
 * When `bins` is a positive integer, observations are bucketed into equal-width `[j/B, (j+1)/B)` intervals
 * and `checkResidual` captures the within-bin variance residual.
 */
export const computeMurphyDecomposition = (
  pairs: readonly { readonly p: number; readonly y: 0 | 1 }[],
  bins: number | 'exact' = 5
): MurphyDecomposition => {
  const n = pairs.length
  if (n === 0) {
    return {
      n: 0,
      meanBrier: 0,
      baseRate: 0,
      reliability: 0,
      resolution: 0,
      uncertainty: 0,
      checkResidual: 0,
      bins: []
    }
  }

  let sumBrier = 0
  let sumY = 0
  for (const item of pairs) {
    sumBrier += computeBrierScore(item.p, item.y)
    sumY += item.y
  }
  const meanBrier = sumBrier / n
  const baseRate = sumY / n
  const uncertainty = baseRate * (1 - baseRate)

  const groups = new Map<string, { pSum: number; ySum: number; count: number }>()
  for (const item of pairs) {
    let key: string
    if (bins === 'exact') {
      key = item.p.toFixed(6)
    } else {
      const k = Math.max(1, Math.floor(bins))
      const rawIdx = Math.floor(item.p * k)
      const idx = Math.min(k - 1, Math.max(0, rawIdx))
      const lo = (idx / k).toFixed(2)
      const hi = ((idx + 1) / k).toFixed(2)
      key = `[${lo},${hi}${idx === k - 1 ? ']' : ')'}`
    }
    const existing = groups.get(key)
    if (existing) {
      existing.pSum += item.p
      existing.ySum += item.y
      existing.count += 1
    } else {
      groups.set(key, { pSum: item.p, ySum: item.y, count: 1 })
    }
  }

  let reliability = 0
  let resolution = 0
  const binSummaries: MurphyBinSummary[] = []
  const sortedEntries = Array.from(groups.entries()).sort((a, b) => {
    const meanA = a[1].pSum / a[1].count
    const meanB = b[1].pSum / b[1].count
    return meanA - meanB
  })

  for (const [label, g] of sortedEntries) {
    const meanForecast = g.pSum / g.count
    const observedRate = g.ySum / g.count
    reliability += (g.count / n) * (meanForecast - observedRate) ** 2
    resolution += (g.count / n) * (observedRate - baseRate) ** 2
    binSummaries.push({
      binLabel: label,
      count: g.count,
      meanForecast: roundTo(meanForecast, 6),
      observedRate: roundTo(observedRate, 6)
    })
  }

  const checkResidual = Math.abs(meanBrier - (reliability - resolution + uncertainty))
  return {
    n,
    meanBrier: roundTo(meanBrier, 6),
    baseRate: roundTo(baseRate, 6),
    reliability: roundTo(reliability, 6),
    resolution: roundTo(resolution, 6),
    uncertainty: roundTo(uncertainty, 6),
    checkResidual,
    bins: binSummaries
  }
}

const parseStringArrayJson = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

export const computeRegimeSimplexCheck = (
  rows: readonly Pick<
    ForecastScorecardRow,
    | 'forecast_id'
    | 'forecaster_type'
    | 'forecast_domain'
    | 'resolution_date'
    | 'probability_0_to_1'
    | 'linked_regime_ids'
  >[]
): RegimeSimplexCheck[] => {
  const byDate = new Map<string, { regimeId: string; p: number }[]>()
  const canonicalSet = new Set<string>(CANONICAL_REGIME_IDS)

  for (const r of rows) {
    if (r.forecaster_type !== 'ai_research_preregistered' || r.forecast_domain !== 'macro_regime') continue
    const linked = parseStringArrayJson(r.linked_regime_ids).filter((id) => canonicalSet.has(id))
    const regimeId = linked[0] ?? 'unknown'
    const bucket = byDate.get(r.resolution_date) ?? []
    bucket.push({ regimeId, p: r.probability_0_to_1 })
    byDate.set(r.resolution_date, bucket)
  }

  const results: RegimeSimplexCheck[] = []
  for (const [resolutionDate, items] of Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
    const counts = new Map<string, number>()
    let sum = 0
    let entropyNats = 0
    let dominantRegimeId: string | null = null
    let dominantProbability: number | null = null

    for (const item of items) {
      counts.set(item.regimeId, (counts.get(item.regimeId) ?? 0) + 1)
      sum += item.p
      if (item.p > 0) {
        entropyNats -= item.p * Math.log(item.p)
      }
      if (dominantProbability === null || item.p > dominantProbability) {
        dominantProbability = item.p
        dominantRegimeId = item.regimeId
      }
    }

    const regimesCovered = CANONICAL_REGIME_IDS.filter((id) => (counts.get(id) ?? 0) > 0)
    const missingRegimes = CANONICAL_REGIME_IDS.filter((id) => (counts.get(id) ?? 0) === 0)
    const duplicateRegimes = CANONICAL_REGIME_IDS.filter((id) => (counts.get(id) ?? 0) > 1)
    const valid =
      missingRegimes.length === 0 && duplicateRegimes.length === 0 && items.length === 5 && Math.abs(sum - 1.0) <= 0.001

    results.push({
      resolutionDate,
      regimesCovered,
      missingRegimes,
      duplicateRegimes,
      rowCount: items.length,
      sum: roundTo(sum, 6),
      valid,
      shannonEntropyBits: roundTo(entropyNats / Math.LN2, 4),
      shannonEntropyNats: roundTo(entropyNats, 4),
      dominantRegimeId,
      dominantProbability: dominantProbability !== null ? roundTo(dominantProbability, 4) : null
    })
  }
  return results
}

export const computeBaselineDivergence = (
  rows: readonly Pick<
    ForecastScorecardRow,
    | 'forecast_id'
    | 'question_cluster_id'
    | 'forecaster_type'
    | 'forecast_domain'
    | 'horizon_bucket'
    | 'probability_0_to_1'
    | 'issuer_org_id'
    | 'evidence_tier'
    | 'is_resolved'
  >[]
): BaselineDivergenceEntry[] => {
  const preregByCluster = new Map<
    string,
    Pick<
      ForecastScorecardRow,
      | 'forecast_id'
      | 'question_cluster_id'
      | 'forecaster_type'
      | 'forecast_domain'
      | 'horizon_bucket'
      | 'probability_0_to_1'
      | 'issuer_org_id'
      | 'evidence_tier'
      | 'is_resolved'
    >
  >()
  for (const r of rows) {
    if (
      r.forecaster_type === 'ai_research_preregistered' &&
      r.question_cluster_id !== null &&
      !preregByCluster.has(r.question_cluster_id)
    ) {
      preregByCluster.set(r.question_cluster_id, r)
    }
  }

  const out: BaselineDivergenceEntry[] = []
  for (const r of rows) {
    if (r.forecaster_type === 'ai_research_preregistered' || r.question_cluster_id === null) continue
    const anchor = preregByCluster.get(r.question_cluster_id)
    if (!anchor) continue
    out.push({
      questionClusterId: r.question_cluster_id,
      forecastDomain: r.forecast_domain,
      horizonBucket: r.horizon_bucket,
      preregisteredForecastId: anchor.forecast_id,
      preregisteredProb: anchor.probability_0_to_1,
      baselineForecastId: r.forecast_id,
      baselineForecasterType: r.forecaster_type,
      baselineIssuerOrgId: r.issuer_org_id,
      baselineProb: r.probability_0_to_1,
      baselineEvidenceTier: r.evidence_tier,
      baselineResolved: r.is_resolved === 1,
      deltaPreregMinusBaseline: roundTo(anchor.probability_0_to_1 - r.probability_0_to_1, 4)
    })
  }

  return out.sort(
    (a, b) =>
      a.questionClusterId.localeCompare(b.questionClusterId) ||
      a.baselineForecasterType.localeCompare(b.baselineForecasterType) ||
      a.baselineForecastId.localeCompare(b.baselineForecastId)
  )
}

export const computeQualitativeSensitivitySweep = (
  rows: readonly ForecastScorecardRow[],
  grid: readonly number[] = [0.7, 0.8, 0.9]
): QualitativeSensitivityPoint[] => {
  const out: QualitativeSensitivityPoint[] = []
  for (const r of rows) {
    if (r.is_resolved !== 1 || r.outcome_resolved === null) continue
    if (r.evidence_tier !== 'E2_DISCLOSED_QUALITATIVE') continue
    const outcome = r.outcome_resolved
    out.push({
      forecastId: r.forecast_id,
      outcomeResolved: outcome,
      recordedProbability: r.probability_0_to_1,
      sweeps: grid.map((p) => ({
        p,
        brierScore: roundTo(computeBrierScore(p, outcome), 6),
        logLoss: roundTo(computeLogLoss(p, outcome), 6)
      }))
    })
  }
  return out
}

export const scoreForecasts = (dbPath: string): ForecastScorerReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const rows = db.query<ForecastScorecardRow, []>('SELECT * FROM v_forecast_scorecard').all()

    const byTypeMap = new Map<string, ForecastScorecardRow[]>()
    const byDomainMap = new Map<string, ForecastScorecardRow[]>()
    const gitShaSet = new Set<string>()
    for (const r of rows) {
      gitShaSet.add(r.git_commit_or_doi_anchor)
      const tList = byTypeMap.get(r.forecaster_type) ?? []
      tList.push(r)
      byTypeMap.set(r.forecaster_type, tList)
      const dKey = r.forecast_domain ?? 'unclassified'
      const dList = byDomainMap.get(dKey) ?? []
      dList.push(r)
      byDomainMap.set(dKey, dList)
    }

    const byForecasterType = Array.from(byTypeMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([forecasterType, list]) => {
        const resolved = list.filter((r) => r.is_resolved === 1 && r.outcome_resolved !== null)
        let meanBrierResolved: number | null = null
        let meanLogLossResolved: number | null = null
        let brierSkillScoreResolved: number | null = null
        if (resolved.length > 0) {
          const bSum = resolved.reduce(
            (acc, r) => acc + computeBrierScore(r.probability_0_to_1, r.outcome_resolved ?? 0),
            0
          )
          const lSum = resolved.reduce(
            (acc, r) => acc + computeLogLoss(r.probability_0_to_1, r.outcome_resolved ?? 0),
            0
          )
          const baseRate = resolved.reduce((acc, r) => acc + (r.outcome_resolved ?? 0), 0) / resolved.length
          meanBrierResolved = roundTo(bSum / resolved.length, 6)
          meanLogLossResolved = roundTo(lSum / resolved.length, 6)
          const bss = computeBrierSkillScore(bSum / resolved.length, baseRate)
          brierSkillScoreResolved = bss !== null ? roundTo(bss, 6) : null
        }
        return {
          forecasterType,
          count: list.length,
          resolvedCount: resolved.length,
          shaVerifiedCount: list.filter((r) => r.source_sha256 !== null).length,
          meanBrierResolved,
          meanLogLossResolved,
          brierSkillScoreResolved
        }
      })

    const byDomain = Array.from(byDomainMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([forecastDomain, list]) => ({
        forecastDomain,
        preregisteredCount: list.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: list.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: list.filter((r) => r.is_resolved === 1).length
      }))

    const resolvedRows = rows.filter((r) => r.is_resolved === 1 && r.outcome_resolved !== null)
    const resolvedPairs = resolvedRows.map((r) => ({
      p: r.probability_0_to_1,
      y: (r.outcome_resolved ?? 0) as 0 | 1
    }))

    let maxBrierParityErr = 0
    let maxLogLossParityErr = 0
    for (const r of resolvedRows) {
      if (r.brier_score !== null && r.computed_brier_score !== null) {
        maxBrierParityErr = Math.max(maxBrierParityErr, Math.abs(r.brier_score - r.computed_brier_score))
      }
      if (r.log_loss !== null && r.computed_log_loss !== null) {
        maxLogLossParityErr = Math.max(maxLogLossParityErr, Math.abs(r.log_loss - r.computed_log_loss))
      }
    }

    const murphyExact = resolvedPairs.length > 0 ? computeMurphyDecomposition(resolvedPairs, 'exact') : null
    const murphyBinned5 = resolvedPairs.length > 0 ? computeMurphyDecomposition(resolvedPairs, 5) : null
    const resolvedBaseRate = murphyExact ? murphyExact.baseRate : null
    const resolvedMeanBrier = murphyExact ? murphyExact.meanBrier : null
    const resolvedMeanLogLoss =
      resolvedPairs.length > 0
        ? roundTo(
            resolvedPairs.reduce((acc, item) => acc + computeLogLoss(item.p, item.y), 0) / resolvedPairs.length,
            6
          )
        : null
    const resolvedBss =
      resolvedMeanBrier !== null && resolvedBaseRate !== null
        ? computeBrierSkillScore(resolvedMeanBrier, resolvedBaseRate)
        : null

    // Live SQLite cross-ring anchor readouts
    const countOf = (sql: string): number => db.query<{ c: number }, []>(sql).get()?.c ?? 0
    const hyperIds = ['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle'] as const
    const hyperRows = db
      .query<{ ttm_capex_usd_b: number | null; ttm_fcf_usd_b: number | null }, []>(
        `SELECT ttm_capex_usd_b, ttm_fcf_usd_b FROM v_macro_debt_reconsolidation WHERE org_id IN (${hyperIds.map((h) => `'${h}'`).join(',')})`
      )
      .all()
    const fiveHyperscalerTtmCapexUsdB =
      hyperRows.length > 0
        ? roundTo(
            hyperRows.reduce((acc, r) => acc + (r.ttm_capex_usd_b ?? 0), 0),
            3
          )
        : null
    const fiveHyperscalerTtmFcfUsdB =
      hyperRows.length > 0
        ? roundTo(
            hyperRows.reduce((acc, r) => acc + (r.ttm_fcf_usd_b ?? 0), 0),
            3
          )
        : null

    const bubbleRow = db
      .query<
        {
          latest_ai_2026_12_cape: number | null
          latest_ai_2026_12_hy_oas_bps: number | null
          latest_ai_2026_12_real_10y_yield_pct: number | null
        },
        []
      >(
        'SELECT latest_ai_2026_12_cape, latest_ai_2026_12_hy_oas_bps, latest_ai_2026_12_real_10y_yield_pct FROM v_historical_bubble_cliometrics LIMIT 1'
      )
      .get()
    const coeRow = db
      .query<{ latest_value: number | null }, []>(
        "SELECT latest_value FROM v_automation_demand_signals WHERE indicator_id = 'coe_share_of_gdp_sec'"
      )
      .get()
    const nyFedRow = db
      .query<{ latest_value: number | null }, []>(
        "SELECT latest_value FROM v_automation_demand_signals WHERE indicator_id = 'nyfed_recent_grad_unemp_pct'"
      )
      .get()
    const tsmcRow = db
      .query<{ halt_months_mid: number | null }, []>(
        "SELECT halt_months_mid FROM v_spof_blast_radius WHERE id = 'tsmc-advanced-node'"
      )
      .get()

    const roboticsRows = db.query<ForecastScorecardRow, []>('SELECT * FROM v_robotics_forecast_scorecard').all()
    const ring2bDomainSet = new Set<string>(RING2B_FORECAST_DOMAINS)
    const roboticsByDomain = RING2B_FORECAST_DOMAINS.map((forecastDomain) => {
      const subset = roboticsRows.filter((r) => r.forecast_domain === forecastDomain)
      return {
        forecastDomain,
        preregisteredCount: subset.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: subset.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: subset.filter((r) => r.is_resolved === 1).length
      }
    })
    const roboticsOemResolved = roboticsRows.filter(
      (r) =>
        r.is_resolved === 1 &&
        r.outcome_resolved !== null &&
        r.forecaster_type === 'frontier_lab' &&
        r.forecast_domain !== null &&
        ring2bDomainSet.has(r.forecast_domain)
    )
    const oemPairs = roboticsOemResolved.map((r) => ({
      p: r.probability_0_to_1,
      y: (r.outcome_resolved ?? 0) as 0 | 1
    }))
    const oemMurphyExact = oemPairs.length > 0 ? computeMurphyDecomposition(oemPairs, 'exact') : null
    const oemMeanBrier = oemMurphyExact ? oemMurphyExact.meanBrier : null
    const oemBaseRate = oemMurphyExact ? oemMurphyExact.baseRate : null
    const oemMeanLogLoss =
      oemPairs.length > 0
        ? roundTo(oemPairs.reduce((acc, item) => acc + computeLogLoss(item.p, item.y), 0) / oemPairs.length, 6)
        : null
    const oemBss =
      oemMeanBrier !== null && oemBaseRate !== null ? computeBrierSkillScore(oemMeanBrier, oemBaseRate) : null

    const sectorRows = db
      .query<
        {
          sector_group: string
          wtd_rep_2035_mid_pct: number | null
          implied_displaced_2035_mid_k: number | null
        },
        []
      >(
        'SELECT sector_group, wtd_rep_2035_mid_pct, implied_displaced_2035_mid_k FROM v_robotics_tco_replacement_curves ORDER BY wtd_rep_2035_mid_pct DESC, sector_group ASC'
      )
      .all()
    const dualSumRow = db
      .query<{ socs: number | null; emp_k: number | null }, []>(
        'SELECT SUM(dual_exposed_soc_count) AS socs, ROUND(SUM(dual_exposed_emp_k), 3) AS emp_k FROM v_dual_front_exposure_summary'
      )
      .get()
    const regionalRows = db
      .query<
        {
          country_iso2: string
          period: string
          u3_national_pct: number | null
          u3_ilo_modelled_pct: number | null
          youth_unemp_ilo_modelled_pct: number | null
          broad_slack_u6_or_lu4_pct: number | null
          ifr_robot_density_per_10k: number | null
        },
        []
      >(
        `SELECT country_iso2, period, u3_national_pct, u3_ilo_modelled_pct, youth_unemp_ilo_modelled_pct, broad_slack_u6_or_lu4_pct, ifr_robot_density_per_10k
         FROM v_comparative_labor_and_robot_density
         WHERE country_iso2 IN ('US', 'EU', 'DE', 'CN', 'JP', 'KR')
           AND period = (
             SELECT MAX(period) FROM v_comparative_labor_and_robot_density sub
             WHERE sub.country_iso2 = v_comparative_labor_and_robot_density.country_iso2
           )
         ORDER BY country_iso2 ASC`
      )
      .all()

    const cognitionRows = db.query<ForecastScorecardRow, []>('SELECT * FROM v_cognition_forecast_scorecard').all()
    const cognitionByHorizonBucket = FORECAST_HORIZON_BUCKETS.map((horizonBucket) => {
      const subset = cognitionRows.filter((r) => r.horizon_bucket === horizonBucket)
      return {
        horizonBucket,
        preregisteredCount: subset.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: subset.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: subset.filter((r) => r.is_resolved === 1).length
      }
    })
    const cognitionResolved = cognitionRows.filter((r) => r.is_resolved === 1 && r.outcome_resolved !== null)
    const cognitionPairs = cognitionResolved.map((r) => ({
      p: r.probability_0_to_1,
      y: (r.outcome_resolved ?? 0) as 0 | 1
    }))
    const cogMurphyExact = cognitionPairs.length > 0 ? computeMurphyDecomposition(cognitionPairs, 'exact') : null
    const cogMeanBrier = cogMurphyExact ? cogMurphyExact.meanBrier : null
    const cogBaseRate = cogMurphyExact ? cogMurphyExact.baseRate : null
    const cogMeanLogLoss =
      cognitionPairs.length > 0
        ? roundTo(
            cognitionPairs.reduce((acc, item) => acc + computeLogLoss(item.p, item.y), 0) / cognitionPairs.length,
            6
          )
        : null
    const cogBss =
      cogMeanBrier !== null && cogBaseRate !== null ? computeBrierSkillScore(cogMeanBrier, cogBaseRate) : null
    const wattsRow = db
      .query<{ silicon_to_human_ratio: number | null }, []>(
        "SELECT silicon_to_human_ratio FROM v_human_ai_bandwidth WHERE obs_id = 'bw-conscious-power-watts'"
      )
      .get()

    const powerRows = db.query<ForecastScorecardRow, []>('SELECT * FROM v_power_equilibria_forecast_scorecard').all()
    const powerByHorizonBucket = FORECAST_HORIZON_BUCKETS.map((horizonBucket) => {
      const subset = powerRows.filter((r) => r.horizon_bucket === horizonBucket)
      return {
        horizonBucket,
        preregisteredCount: subset.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: subset.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: subset.filter((r) => r.is_resolved === 1).length
      }
    })
    const powerResolved = powerRows.filter((r) => r.is_resolved === 1 && r.outcome_resolved !== null)
    const powerPairs = powerResolved.map((r) => ({
      p: r.probability_0_to_1,
      y: (r.outcome_resolved ?? 0) as 0 | 1
    }))
    const pwrMurphyExact = powerPairs.length > 0 ? computeMurphyDecomposition(powerPairs, 'exact') : null
    const pwrMeanBrier = pwrMurphyExact ? pwrMurphyExact.meanBrier : null
    const pwrBaseRate = pwrMurphyExact ? pwrMurphyExact.baseRate : null
    const pwrMeanLogLoss =
      powerPairs.length > 0
        ? roundTo(powerPairs.reduce((acc, item) => acc + computeLogLoss(item.p, item.y), 0) / powerPairs.length, 6)
        : null
    const pwrBss =
      pwrMeanBrier !== null && pwrBaseRate !== null ? computeBrierSkillScore(pwrMeanBrier, pwrBaseRate) : null
    const chinaShareRow = db
      .query<{ cn_global_pct: number | null }, []>(
        'SELECT MAX(china_domestic_share_of_global_pct) AS cn_global_pct FROM v_china_parallel_stack_audit'
      )
      .get()

    const softwareRows = db.query<ForecastScorecardRow, []>('SELECT * FROM v_software_saas_forecast_scorecard').all()
    const softwareByHorizonBucket = FORECAST_HORIZON_BUCKETS.map((horizonBucket) => {
      const subset = softwareRows.filter((r) => r.horizon_bucket === horizonBucket)
      return {
        horizonBucket,
        preregisteredCount: subset.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: subset.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: subset.filter((r) => r.is_resolved === 1).length
      }
    })
    const softwareResolved = softwareRows.filter((r) => r.is_resolved === 1 && r.outcome_resolved !== null)
    const softwarePairs = softwareResolved.map((r) => ({
      p: r.probability_0_to_1,
      y: (r.outcome_resolved ?? 0) as 0 | 1
    }))
    const swMurphyExact = softwarePairs.length > 0 ? computeMurphyDecomposition(softwarePairs, 'exact') : null
    const swMeanBrier = swMurphyExact ? swMurphyExact.meanBrier : null
    const swBaseRate = swMurphyExact ? swMurphyExact.baseRate : null
    const swMeanLogLoss =
      softwarePairs.length > 0
        ? roundTo(
            softwarePairs.reduce((acc, item) => acc + computeLogLoss(item.p, item.y), 0) / softwarePairs.length,
            6
          )
        : null
    const swBss = swMeanBrier !== null && swBaseRate !== null ? computeBrierSkillScore(swMeanBrier, swBaseRate) : null

    const report: ForecastScorerReport = {
      stepId: 'P4.32',
      schemaVersion: 'v5-ring2d',
      antiPoolingPolicy:
        'ZERO_CROSS_HORIZON_GRAND_MEAN: Never pool probabilities across incompatible forecast domains, event definitions, or horizons. Compare external baselines strictly via paired question_cluster_id spreads and compute Murphy/Brier metrics solely over resolved outcomes.',
      nonInvestmentAdviceNotice:
        'Academic macroeconomic and technology-forecasting research only — zero financial, trading, or investment advice.',
      totals: {
        totalForecasts: rows.length,
        preregisteredCount: rows.filter((r) => r.is_preregistered === 1).length,
        externalBaselineCount: rows.filter((r) => r.is_preregistered === 0).length,
        resolvedCount: resolvedRows.length,
        unresolvedCount: rows.length - resolvedRows.length,
        domainsPopulatedCount: byDomain.filter((d) => d.forecastDomain !== 'unclassified').length,
        forecasterTypesPopulated: byForecasterType.map((t) => t.forecasterType),
        shaVerifiedSources: rows.filter((r) => r.source_sha256 !== null).length,
        nullShaSources: rows.filter((r) => r.source_sha256 === null).length,
        gitShaAnchors: Array.from(gitShaSet).sort()
      },
      byForecasterType,
      byDomain,
      retrospectiveCalibration: {
        resolvedCount: resolvedRows.length,
        meanBrier: resolvedMeanBrier,
        meanLogLoss: resolvedMeanLogLoss,
        baseRate: resolvedBaseRate,
        brierSkillScore: resolvedBss !== null ? roundTo(resolvedBss, 6) : null,
        murphyExact,
        murphyBinned5,
        maxBrierParityErr: roundTo(maxBrierParityErr, 8),
        maxLogLossParityErr: roundTo(maxLogLossParityErr, 8),
        qualitativeSensitivity: computeQualitativeSensitivitySweep(rows)
      },
      regimeSimplices: computeRegimeSimplexCheck(rows),
      pairedBaselineDivergence: computeBaselineDivergence(rows),
      liveDbAnchors: {
        regimesCount: countOf('SELECT COUNT(*) AS c FROM regimes'),
        blockersCount: countOf('SELECT COUNT(*) AS c FROM blockers'),
        securityAuditsCount: countOf('SELECT COUNT(*) AS c FROM v_security_threat_audits'),
        claimAuditsCount: countOf('SELECT COUNT(*) AS c FROM v_claim_audits'),
        ecologicalStudiesCount: countOf('SELECT COUNT(*) AS c FROM v_ecological_ground_truth'),
        fiveHyperscalerTtmCapexUsdB,
        fiveHyperscalerTtmFcfUsdB,
        latestAiCape: bubbleRow?.latest_ai_2026_12_cape ?? null,
        latestAiHyOasBps: bubbleRow?.latest_ai_2026_12_hy_oas_bps ?? null,
        latestAiReal10yYieldPct: bubbleRow?.latest_ai_2026_12_real_10y_yield_pct ?? null,
        coePctGdp: coeRow?.latest_value ?? null,
        nyFedRecentGradUnempPct: nyFedRow?.latest_value ?? null,
        spofNodeCount: countOf('SELECT COUNT(*) AS c FROM v_spof_blast_radius'),
        tsmcMaxHaltMonthsMid: tsmcRow?.halt_months_mid ?? null
      },
      roboticsSlice: {
        totals: {
          totalRows: roboticsRows.length,
          preregisteredCount: roboticsRows.filter((r) => r.is_preregistered === 1).length,
          externalBaselineCount: roboticsRows.filter((r) => r.is_preregistered === 0).length,
          resolvedCount: roboticsRows.filter((r) => r.is_resolved === 1).length,
          unresolvedCount: roboticsRows.filter((r) => r.is_resolved === 0).length,
          shaVerifiedSources: roboticsRows.filter((r) => r.source_sha256 !== null).length,
          nullShaSources: roboticsRows.filter((r) => r.source_sha256 === null).length,
          domainsPopulatedCount: roboticsByDomain.filter((d) => d.preregisteredCount + d.externalBaselineCount > 0)
            .length
        },
        byDomain: roboticsByDomain,
        retrospectiveOemCalibration: {
          resolvedCount: roboticsOemResolved.length,
          meanBrier: oemMeanBrier,
          meanLogLoss: oemMeanLogLoss,
          baseRate: oemBaseRate,
          brierSkillScore: oemBss !== null ? roundTo(oemBss, 6) : null,
          murphyExact: oemMurphyExact,
          qualitativeSensitivity: computeQualitativeSensitivitySweep(roboticsOemResolved)
        },
        pairedRoboticsDivergence: computeBaselineDivergence(roboticsRows),
        liveRing2bAnchors: {
          oemPlatformCount: countOf('SELECT COUNT(*) AS c FROM v_robotics_oem_scaling_audit'),
          embodiedModelCount: countOf('SELECT COUNT(*) AS c FROM v_embodied_vla_landscape'),
          embodiedInterventionDisclosedCount: countOf(
            'SELECT COUNT(*) AS c FROM v_embodied_vla_landscape WHERE human_intervention_rate_pct IS NOT NULL'
          ),
          sector2035MidReplacementPct: sectorRows.map((s) => ({
            sectorGroup: s.sector_group,
            wtdRep2035MidPct: s.wtd_rep_2035_mid_pct,
            impliedDisplaced2035MidK: s.implied_displaced_2035_mid_k
          })),
          dualExposedSocCount: dualSumRow?.socs ?? 0,
          dualExposedEmpK: dualSumRow?.emp_k ?? null,
          latestRegionalLaborBaselines: regionalRows.map((r) => ({
            countryIso2: r.country_iso2,
            period: r.period,
            u3NationalPct: r.u3_national_pct,
            u3IloModelledPct: r.u3_ilo_modelled_pct,
            youthUnempIloModelledPct: r.youth_unemp_ilo_modelled_pct,
            broadSlackU6OrLu4Pct: r.broad_slack_u6_or_lu4_pct,
            ifrRobotDensityPer10k: r.ifr_robot_density_per_10k
          }))
        }
      },
      cognitionSlice: {
        totals: {
          totalRows: cognitionRows.length,
          preregisteredCount: cognitionRows.filter((r) => r.is_preregistered === 1).length,
          externalBaselineCount: cognitionRows.filter((r) => r.is_preregistered === 0).length,
          resolvedCount: cognitionRows.filter((r) => r.is_resolved === 1).length,
          unresolvedCount: cognitionRows.filter((r) => r.is_resolved === 0).length,
          shaVerifiedSources: cognitionRows.filter((r) => r.source_sha256 !== null).length,
          nullShaSources: cognitionRows.filter((r) => r.source_sha256 === null).length,
          domainsPopulatedCount: cognitionRows.length > 0 ? 1 : 0
        },
        byHorizonBucket: cognitionByHorizonBucket,
        retrospectiveCognitionCalibration: {
          resolvedCount: cognitionResolved.length,
          meanBrier: cogMeanBrier,
          meanLogLoss: cogMeanLogLoss,
          baseRate: cogBaseRate,
          brierSkillScore: cogBss !== null ? roundTo(cogBss, 6) : null,
          murphyExact: cogMurphyExact,
          qualitativeSensitivity: computeQualitativeSensitivitySweep(cognitionResolved)
        },
        pairedCognitionDivergence: computeBaselineDivergence(cognitionRows),
        liveRing3cAnchors: {
          subsystemsCount: countOf('SELECT COUNT(*) AS c FROM v_cognition_inverse_moravec_panel'),
          embodiedClosedLoopCount: countOf(
            "SELECT COUNT(*) AS c FROM v_cognition_inverse_moravec_panel WHERE evolutionary_class = 'embodied_closed_loop'"
          ),
          sensoryFeedforwardCount: countOf(
            "SELECT COUNT(*) AS c FROM v_cognition_inverse_moravec_panel WHERE evolutionary_class = 'sensory_feedforward'"
          ),
          symbolicCulturalCount: countOf(
            "SELECT COUNT(*) AS c FROM v_cognition_inverse_moravec_panel WHERE evolutionary_class = 'symbolic_cultural'"
          ),
          bandwidthRowsCount: countOf('SELECT COUNT(*) AS c FROM v_human_ai_bandwidth'),
          rctPositiveCount: countOf(
            "SELECT COUNT(*) AS c FROM v_human_ai_bandwidth WHERE channel_category = 'cognitive_prosthetic_rct' AND human_metric_value > 0"
          ),
          rctNegativeCount: countOf(
            "SELECT COUNT(*) AS c FROM v_human_ai_bandwidth WHERE channel_category = 'cognitive_prosthetic_rct' AND human_metric_value < 0"
          ),
          consciousPowerPenaltyWattsRatio: wattsRow?.silicon_to_human_ratio ?? null,
          embodiedModelCount: countOf('SELECT COUNT(*) AS c FROM v_embodied_vla_landscape'),
          embodiedInterventionDisclosedCount: countOf(
            'SELECT COUNT(*) AS c FROM v_embodied_vla_landscape WHERE human_intervention_rate_pct IS NOT NULL'
          )
        }
      },
      powerEquilibriaSlice: {
        totals: {
          totalRows: powerRows.length,
          preregisteredCount: powerRows.filter((r) => r.is_preregistered === 1).length,
          externalBaselineCount: powerRows.filter((r) => r.is_preregistered === 0).length,
          resolvedCount: powerRows.filter((r) => r.is_resolved === 1).length,
          unresolvedCount: powerRows.filter((r) => r.is_resolved === 0).length,
          shaVerifiedSources: powerRows.filter((r) => r.source_sha256 !== null).length,
          nullShaSources: powerRows.filter((r) => r.source_sha256 === null).length,
          domainsPopulatedCount: powerRows.length > 0 ? 1 : 0
        },
        byHorizonBucket: powerByHorizonBucket,
        retrospectivePowerCalibration: {
          resolvedCount: powerResolved.length,
          meanBrier: pwrMeanBrier,
          meanLogLoss: pwrMeanLogLoss,
          baseRate: pwrBaseRate,
          brierSkillScore: pwrBss !== null ? roundTo(pwrBss, 6) : null,
          murphyExact: pwrMurphyExact,
          qualitativeSensitivity: computeQualitativeSensitivitySweep(powerResolved)
        },
        pairedPowerDivergence: computeBaselineDivergence(powerRows),
        liveRing3dAnchors: {
          equilibriaCaseCount: countOf('SELECT COUNT(*) AS c FROM v_power_equilibria_panel'),
          powerEssLockInCount: countOf(
            "SELECT COUNT(*) AS c FROM v_power_equilibria_panel WHERE equilibrium_polarity = 'power_ess_lock_in'"
          ),
          cooperativeCommonsCount: countOf(
            "SELECT COUNT(*) AS c FROM v_power_equilibria_panel WHERE equilibrium_polarity = 'cooperative_or_commons_equilibrium'"
          ),
          contestedMixedCount: countOf(
            "SELECT COUNT(*) AS c FROM v_power_equilibria_panel WHERE equilibrium_polarity = 'contested_mixed_regime'"
          ),
          neuromodulatoryCircuitCount: countOf('SELECT COUNT(*) AS c FROM v_neuromodulatory_loops'),
          netOffBsDealCount: countOf(
            'SELECT COUNT(*) AS c FROM structured_financing_deals WHERE include_in_net_off_bs_sum = 1'
          ),
          stanceShiftCount: countOf('SELECT COUNT(*) AS c FROM v_figure_stance_shifts'),
          stanceReversalCount: countOf(
            "SELECT COUNT(*) AS c FROM v_figure_stance_shifts WHERE revealed_action_alignment = 'reversed_or_diverged'"
          ),
          chinaParallelNodeCount: countOf('SELECT COUNT(*) AS c FROM v_china_parallel_stack_audit'),
          chinaDomesticGlobalShare2026Q2Pct: chinaShareRow?.cn_global_pct ?? null
        }
      },
      softwareSaasSlice: {
        totals: {
          totalRows: softwareRows.length,
          preregisteredCount: softwareRows.filter((r) => r.is_preregistered === 1).length,
          externalBaselineCount: softwareRows.filter((r) => r.is_preregistered === 0).length,
          resolvedCount: softwareRows.filter((r) => r.is_resolved === 1).length,
          unresolvedCount: softwareRows.filter((r) => r.is_resolved === 0).length,
          shaVerifiedSources: softwareRows.filter((r) => r.source_sha256 !== null).length,
          nullShaSources: softwareRows.filter((r) => r.source_sha256 === null).length,
          domainsPopulatedCount: softwareRows.length > 0 ? 1 : 0
        },
        byHorizonBucket: softwareByHorizonBucket,
        retrospectiveSoftwareCalibration: {
          resolvedCount: softwareResolved.length,
          meanBrier: swMeanBrier,
          meanLogLoss: swMeanLogLoss,
          baseRate: swBaseRate,
          brierSkillScore: swBss !== null ? roundTo(swBss, 6) : null,
          murphyExact: swMurphyExact,
          qualitativeSensitivity: computeQualitativeSensitivitySweep(softwareResolved)
        },
        pairedSoftwareDivergence: computeBaselineDivergence(softwareRows),
        liveRing2dAnchors: {
          saasEquilibriumRowsCount: countOf('SELECT COUNT(*) AS c FROM v_saas_equilibrium_panel'),
          saasIssuersCount: countOf('SELECT COUNT(DISTINCT org_id) AS c FROM v_saas_equilibrium_panel'),
          perSeatRowsCount: countOf(
            "SELECT COUNT(*) AS c FROM v_saas_equilibrium_panel WHERE pricing_model_type = 'per_seat'"
          ),
          hybridRowsCount: countOf(
            "SELECT COUNT(*) AS c FROM v_saas_equilibrium_panel WHERE pricing_model_type = 'hybrid_seat_usage'"
          ),
          usageRowsCount: countOf(
            "SELECT COUNT(*) AS c FROM v_saas_equilibrium_panel WHERE pricing_model_type = 'usage_consumption'"
          ),
          outcomeRowsCount: countOf(
            "SELECT COUNT(*) AS c FROM v_saas_equilibrium_panel WHERE pricing_model_type = 'outcome_based'"
          ),
          aiPricingPivotCount: countOf(
            'SELECT COUNT(*) AS c FROM v_saas_benchmarks_and_pivots WHERE is_ai_pricing_pivot_case = 1'
          ),
          archetypeCount: countOf('SELECT COUNT(*) AS c FROM v_post_ai_archetypes'),
          negativeControlArchetypeCount: countOf(
            'SELECT COUNT(*) AS c FROM v_post_ai_archetypes WHERE is_negative_control = 1'
          ),
          microSaasSaturationRowsCount: countOf('SELECT COUNT(*) AS c FROM v_ai_micro_saas_saturation_panel'),
          ownershipRevocationEventsCount: countOf('SELECT COUNT(*) AS c FROM v_digital_ownership_revocation_events'),
          softwareCohortRowsCount: countOf('SELECT COUNT(*) AS c FROM v_software_survival_panel')
        }
      }
    }

    assertFiniteJson(report)
    return report
  } finally {
    db.close()
  }
}
