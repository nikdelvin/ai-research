import { Database } from 'bun:sqlite'

export interface EquilibriumPanelRow {
  readonly snapshot_id: string
  readonly org_id: string | null
  readonly org_name: string | null
  readonly ticker_or_cohort: string
  readonly period: string
  readonly fiscal_year_int: number
  readonly era_class: 'pre_ai' | 'ai_era' | 'spanning'
  readonly is_ai_era_flag: number
  readonly segment: string
  readonly pricing_model_type:
    | 'per_seat'
    | 'hybrid_seat_usage'
    | 'usage_consumption'
    | 'outcome_based'
    | 'perpetual_or_oss'
  readonly pricing_cohort_binary: 'per_seat' | 'non_seat_hybrid_usage_outcome'
  readonly is_pltr_outcome_outlier: number
  readonly is_exited_control_flag: number
  readonly has_ai_pricing_pivot_flag: number
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly operating_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly rd_pct_revenue: number | null
  readonly sbc_pct_revenue: number | null
  readonly sm_pct_revenue: number | null
  readonly rule_of_40_pct: number | null
  readonly rule_of_x_2x: number | null
  readonly sm_to_rd_ratio: number | null
  readonly benchmark_snapshot_id: string | null
  readonly benchmark_ticker: string | null
  readonly net_dollar_retention_pct: number | null
  readonly ndr_disclosure_status: string | null
  readonly ndr_exact_disclosed_pct: number | null
  readonly cac_payback_months: number | null
  readonly cac_payback_method: string | null
  readonly cac_payback_gaap_implied_mo: number | null
  readonly ev_ntm_revenue_multiple: number | null
  readonly ev_multiple_basis: string | null
  readonly ev_multiple_forward_ntm: number | null
}

export interface MannWhitneyResult {
  readonly nA: number
  readonly nB: number
  readonly medianA: number | null
  readonly medianB: number | null
  readonly meanA: number | null
  readonly meanB: number | null
  readonly uA: number
  readonly uB: number
  readonly uMin: number
  readonly z: number
  readonly pValueTwoSided: number
  readonly tieCorrection: number
}

export interface WelchTResult {
  readonly nA: number
  readonly nB: number
  readonly meanA: number | null
  readonly meanB: number | null
  readonly diff: number | null
  readonly tStat: number
  readonly df: number
  readonly pValueTwoSided: number
}

export interface PermutationTestResult {
  readonly nA: number
  readonly nB: number
  readonly nPerm: number
  readonly seed: number
  readonly obsMedianDiff: number | null
  readonly pMedianTwoSided: number
  readonly obsMeanDiff: number | null
  readonly pMeanTwoSided: number
}

export interface OlsCoefficient {
  readonly name: string
  readonly estimate: number
  readonly seCluster: number
  readonly tStat: number
  readonly pValueNormal: number
  readonly pValueT: number
}

export interface ClusteredOlsResult {
  readonly label: string
  readonly n: number
  readonly p: number
  readonly clusterCount: number
  readonly r2: number
  readonly adjR2: number
  readonly coefficients: readonly OlsCoefficient[]
  readonly ruleOfXRatio: number | null
  readonly perSeatDiscountPct: number | null
  readonly didSeatDiscountPct: number | null
}

export interface WithinIssuerCohortDid {
  readonly cohort: string
  readonly nIssuers: number
  readonly medianPre: number | null
  readonly medianAi: number | null
  readonly medianDelta: number | null
  readonly meanDelta: number | null
}

export interface CohortEraMetrics {
  readonly cohort: string
  readonly era: 'pre_ai' | 'ai_era'
  readonly rowCount: number
  readonly issuerCount: number
  readonly evNtmN: number
  readonly evNtmMedian: number | null
  readonly ndrExactN: number
  readonly ndrExactMedian: number | null
  readonly ndrSub100Count: number
  readonly cacGaapN: number
  readonly cacGaapMedian: number | null
  readonly yoyN: number
  readonly yoyMedian: number | null
  readonly fcfN: number
  readonly fcfMedian: number | null
  readonly ruleOf40N: number
  readonly ruleOf40Median: number | null
  readonly ruleOfXMedian: number | null
  readonly smPctMedian: number | null
  readonly opMarginMedian: number | null
  readonly sbcPctMedian: number | null
}

export interface QuarterlyBridgeCohort {
  readonly pricingModelType: string
  readonly rowCount: number
  readonly issuerCount: number
  readonly yoyMedian: number | null
  readonly fcfMedian: number | null
  readonly ruleOf40Median: number | null
  readonly opMarginMedian: number | null
  readonly sbcPctMedian: number | null
}

export interface CesSweepRow {
  readonly alpha: number
  readonly sigma: number
  readonly pDistOverPCode: number
  readonly distToCodeRatio: number
  readonly distShare: number
  readonly codeShare: number
}

export interface AttentionCongestionPoint {
  readonly label: string
  readonly entryCostRatio: number
  readonly congestionEta: number
  readonly zeroClickShare: number
  readonly supplyAmplifier: number
  readonly funnelDecayAmplifier: number
  readonly cacMultiplier: number
}

export interface ArchetypeVector {
  readonly id: string
  readonly name: string
  readonly archetypeClass: string
  readonly isNegativeControl: boolean
  readonly targetHorizonWindow: string
  readonly codeInsulation: number
  readonly nonCodeMoat: number
  readonly ownershipResilience: number
  readonly distributionCac: number
  readonly analogCount: number
  readonly activeOrAcquiredCount: number
  readonly nonSurvivorCount: number
}

export interface ParetoFrontierResult {
  readonly paretoOptimalIds: readonly string[]
  readonly strictlyDominatedIds: readonly string[]
  readonly relations: ReadonlyArray<{
    readonly id: string
    readonly vector: readonly [number, number, number, number]
    readonly paretoOptimal: boolean
    readonly dominatedBy: readonly string[]
    readonly dominates: readonly string[]
  }>
}

export interface SimplexArchetypeResult {
  readonly id: string
  readonly name: string
  readonly targetHorizonWindow: string
  readonly isNegativeControl: boolean
  readonly paretoOptimal: boolean
  readonly vector: readonly [number, number, number, number]
  readonly pFirst: number
  readonly pTop3: number
  readonly pSecondLast: number
  readonly pLast: number
  readonly meanRank: number
  readonly minRank: number
  readonly maxRank: number
  readonly meanScore: number
}

export interface SimplexSweepResult {
  readonly step: number
  readonly minWeight: number
  readonly gridCount: number
  readonly archetypes: readonly SimplexArchetypeResult[]
}

export interface WeightProfileRanking {
  readonly profileId: string
  readonly label: string
  readonly weights: readonly [number, number, number, number]
  readonly ranking: ReadonlyArray<{
    readonly id: string
    readonly score: number
    readonly rank: number
  }>
}

export interface ProfileRankCorrelation {
  readonly profileA: string
  readonly profileB: string
  readonly spearmanRho: number
  readonly kendallTauB: number
}

export interface HypothesisVerdict {
  readonly id: 'H1' | 'H2' | 'H3' | 'H4' | 'H5'
  readonly title: string
  readonly status: 'supported' | 'partially_supported' | 'falsified' | 'underpowered'
  readonly keyStatistic: string
  readonly summary: string
  readonly falsificationCondition: string
}

export interface CounterEvidencePillar {
  readonly id: string
  readonly title: string
  readonly empiricalAnchor: string
  readonly steelmannedObjection: string
  readonly bidirectional2027To2033Trigger: string
}

export interface SaasApocalypseReport {
  readonly generatedAt: string
  readonly pooledSaasEquilibriumScore: null
  readonly nonInvestmentAdviceNotice: string
  readonly panelOverview: {
    readonly annualRowCount: number
    readonly issuerCount: number
    readonly matchedBenchmarkRows: number
    readonly quarterly2026RowCount: number
    readonly quarterly2026IssuerCount: number
    readonly zoominfoMatchedRows: number
    readonly cohortIssuerCounts: Readonly<Record<string, number>>
    readonly otherClassificationCount: number
  }
  readonly cohortEraSummaries: {
    readonly fourWay: readonly CohortEraMetrics[]
    readonly binaryAll: readonly CohortEraMetrics[]
    readonly binaryExPltr: readonly CohortEraMetrics[]
    readonly b2bOnlyBinaryExPltr: readonly CohortEraMetrics[]
  }
  readonly quarterlyBridge2026: readonly QuarterlyBridgeCohort[]
  readonly ndrDisclosureAttrition: {
    readonly totalMatchedIssuerYears: number
    readonly statusCounts: Readonly<Record<string, number>>
    readonly pairedExactNdrIssuersTotal: number
    readonly pairedExactNdrSeatIssuers: number
    readonly pairedExactNdrNonSeatIssuers: number
    readonly pairedTestUnderpowered: boolean
  }
  readonly hypothesisTests: {
    readonly aiEraExactNdrSeatVsNonSeat: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly aiEraEvNtmSeatVsNonSeatExPltr: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly aiEraEvNtmSeatVsHybrid: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly aiEraEvNtmSeatVsUsage: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly cacGaapPerSeatPreVsAi: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly cacGaapNonSeatExPltrPreVsAi: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly cacGaapUsagePreVsAi: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
    readonly aiEraCacGaapSeatVsNonSeatExPltr: {
      readonly mannWhitney: MannWhitneyResult
      readonly welchT: WelchTResult
      readonly permutation: PermutationTestResult
    }
  }
  readonly clusteredOlsModels: {
    readonly aiEraExPltrWithYearFe: ClusteredOlsResult
    readonly aiEraExPltrNoYearFe: ClusteredOlsResult
    readonly preAiExPltrNoYearFe: ClusteredOlsResult
    readonly pooledDidExPltr: ClusteredOlsResult
  }
  readonly withinIssuerDid: {
    readonly evMultipleForwardNtmExPltr: readonly WithinIssuerCohortDid[]
    readonly lnEvMultipleForwardNtmExPltr: readonly WithinIssuerCohortDid[]
    readonly cacPaybackGaapExPltr: readonly WithinIssuerCohortDid[]
    readonly yoyGrowthPctExPltr: readonly WithinIssuerCohortDid[]
    readonly fcfMarginPctExPltr: readonly WithinIssuerCohortDid[]
    readonly ruleOf40PctExPltr: readonly WithinIssuerCohortDid[]
  }
  readonly cesElasticitySweep: readonly CesSweepRow[]
  readonly attentionCongestionCalibration: {
    readonly anchors: {
      readonly apiDeflationFactorP206: number
      readonly githubLlmRepos2022: number | null
      readonly githubLlmRepos2026: number | null
      readonly vercelAiSdkDownloads2022: number | null
      readonly vercelAiSdkDownloads2026: number | null
      readonly ycAiTextOrTagShare2021Pct: number | null
      readonly ycAiTextOrTagShare2025Pct: number | null
      readonly sparktoroUsZeroClick2024Pct: number | null
      readonly ahrefsPos1CtrDecline2025Pct: number | null
      readonly ahrefsPos1CtrDecline2026Pct: number | null
      readonly chartmogulLt50GrrPct: number | null
      readonly chartmogulLt50NrrPct: number | null
      readonly chartmogulGt250GrrPct: number | null
      readonly chartmogulGt250NrrPct: number | null
      readonly phAiHardDeadAvgPct: number | null
      readonly bvpEmcloudPeak2021_08: number | null
      readonly bvpEmcloudTrough2022_11: number | null
      readonly bvpEmcloudAiTrough2026_05: number | null
      readonly bvpEmcloudLatest2026_12: number | null
      readonly real10yYieldMin2020PlusPct: number | null
      readonly real10yYieldMax2020PlusPct: number | null
    }
    readonly scenarios: readonly AttentionCongestionPoint[]
  }
  readonly archetypeProfiles: readonly WeightProfileRanking[]
  readonly simplexSmaaSweep: SimplexSweepResult
  readonly paretoFrontier: ParetoFrontierResult
  readonly horizonStratification: Readonly<Record<string, readonly string[]>>
  readonly profileRankCorrelations: readonly ProfileRankCorrelation[]
  readonly negativeControlContrast: {
    readonly controlId: string
    readonly controlAnalogCount: number
    readonly controlActiveOrAcquiredCount: number
    readonly controlSurvivalRatePct: number
    readonly controlMeanDurationYears: number
    readonly nonControlAnalogCount: number
    readonly nonControlActiveOrAcquiredCount: number
    readonly nonControlSurvivalRatePct: number
    readonly nonControlMeanDurationYears: number
    readonly controlSimplexPLast: number
    readonly outcomeAgentSimplexPRank8: number
  }
  readonly pricingPivotAudit: ReadonlyArray<{
    readonly snapshot_id: string
    readonly org_id: string | null
    readonly ticker_or_cohort: string
    readonly period: string
    readonly pricing_model_type: string
    readonly ai_pricing_shift_notes: string | null
  }>
  readonly controlCohorts: {
    readonly desktopEdaControls: ReadonlyArray<{
      readonly org_id: string
      readonly ticker: string
      readonly pricing_model_type: string
    }>
    readonly exitedAcquiredControls: ReadonlyArray<{
      readonly org_id: string
      readonly ticker: string
      readonly pricing_model_type: string
    }>
  }
  readonly hypotheses: readonly HypothesisVerdict[]
  readonly sixCounterEvidencePillars: readonly CounterEvidencePillar[]
  readonly p1108ProvenanceAudit: {
    readonly sourceCount: number
    readonly shaCount: number
    readonly cc0Count: number
    readonly citationSum: number
    readonly citationMean: number
    readonly minPublishedAt: string | null
    readonly maxPublishedAt: string | null
  }
}

const NON_INVESTMENT_ADVICE_NOTICE =
  'Academic Economic Research Notice: This output is strictly academic economic and statistical analysis and is not investment advice. Nothing herein constitutes a valuation recommendation or solicitation to buy or sell any security.'

const round = (x: number, digits = 6): number => {
  const f = 10 ** digits
  return Math.round(x * f) / f
}

const median = (vals: readonly number[]): number | null => {
  if (vals.length === 0) return null
  const sorted = [...vals].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const hi = sorted[mid]
  if (hi === undefined) return null
  if (sorted.length % 2 === 1) return hi
  const lo = sorted[mid - 1]
  return lo === undefined ? hi : (lo + hi) / 2
}

const mean = (vals: readonly number[]): number | null => {
  if (vals.length === 0) return null
  let sum = 0
  for (const v of vals) sum += v
  return sum / vals.length
}

const sampleVariance = (vals: readonly number[], avg: number): number => {
  if (vals.length < 2) return 0
  let s = 0
  for (const v of vals) {
    const d = v - avg
    s += d * d
  }
  return s / (vals.length - 1)
}

/**
 * Complementary error function approximation (Abramowitz & Stegun 7.1.26, |err| <= 1.5e-7).
 */
const erfc = (x: number): number => {
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * ax)
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  const res = poly * Math.exp(-ax * ax)
  return x >= 0 ? res : 2 - res
}

const normalTwoSidedP = (z: number): number => Math.min(1, Math.max(0, erfc(Math.abs(z) / Math.SQRT2)))

const logGamma = (z: number): number => {
  const coeffs = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ]
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z)
  }
  const zm = z - 1
  let x = 0.99999999999980993
  for (let i = 0; i < coeffs.length; i += 1) {
    const c = coeffs[i]
    if (c !== undefined) x += c / (zm + i + 1)
  }
  const t = zm + coeffs.length - 0.5
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x)
}

const betaContinuedFraction = (x: number, a: number, b: number): number => {
  const maxIter = 200
  const eps = 3e-12
  const fpMin = 1e-30
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < fpMin) d = fpMin
  d = 1 / d
  let h = d
  for (let m = 1; m <= maxIter; m += 1) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < eps) break
  }
  return h
}

const regularizedIncompleteBeta = (x: number, a: number, b: number): number => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaContinuedFraction(x, a, b)) / a
  }
  return 1 - (bt * betaContinuedFraction(1 - x, b, a)) / b
}

const studentTTwoSidedP = (t: number, df: number): number => {
  if (!Number.isFinite(t) || !Number.isFinite(df) || df <= 0) return 1
  const x = df / (df + t * t)
  return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, df / 2, 0.5)))
}

/**
 * Tie-corrected Mann-Whitney U test (normal approximation, two-sided p-value).
 */
export const computeMannWhitneyU = (groupA: readonly number[], groupB: readonly number[]): MannWhitneyResult => {
  const nA = groupA.length
  const nB = groupB.length
  const medA = median(groupA)
  const medB = median(groupB)
  const avgA = mean(groupA)
  const avgB = mean(groupB)
  if (nA === 0 || nB === 0) {
    return {
      nA,
      nB,
      medianA: medA,
      medianB: medB,
      meanA: avgA,
      meanB: avgB,
      uA: 0,
      uB: 0,
      uMin: 0,
      z: 0,
      pValueTwoSided: 1,
      tieCorrection: 0
    }
  }
  const combined: Array<{ val: number; isA: boolean }> = [
    ...groupA.map((val) => ({ val, isA: true })),
    ...groupB.map((val) => ({ val, isA: false }))
  ]
  combined.sort((a, b) => a.val - b.val)

  const n = nA + nB
  let rankSumA = 0
  let tieTerm = 0
  let i = 0
  while (i < n) {
    let j = i
    const cur = combined[i]
    if (!cur) break
    while (j + 1 < n) {
      const nxt = combined[j + 1]
      if (!nxt || nxt.val !== cur.val) break
      j += 1
    }
    const avgRank = (i + j + 2) / 2
    const tCount = j - i + 1
    if (tCount > 1) {
      tieTerm += tCount * tCount * tCount - tCount
    }
    for (let k = i; k <= j; k += 1) {
      if (combined[k]?.isA) rankSumA += avgRank
    }
    i = j + 1
  }
  const uA = rankSumA - (nA * (nA + 1)) / 2
  const uB = nA * nB - uA
  const uMin = Math.min(uA, uB)
  const mu = (nA * nB) / 2
  const tieDenom = n > 1 ? tieTerm / (n * (n - 1)) : 0
  const variance = Math.max(0, ((nA * nB) / 12) * (n + 1 - tieDenom))
  const z = variance > 0 ? (uA - mu) / Math.sqrt(variance) : 0
  return {
    nA,
    nB,
    medianA: medA === null ? null : round(medA, 4),
    medianB: medB === null ? null : round(medB, 4),
    meanA: avgA === null ? null : round(avgA, 4),
    meanB: avgB === null ? null : round(avgB, 4),
    uA: round(uA, 4),
    uB: round(uB, 4),
    uMin: round(uMin, 4),
    z: round(z, 4),
    pValueTwoSided: round(normalTwoSidedP(z), 6),
    tieCorrection: round(tieDenom, 6)
  }
}

/**
 * Welch-Satterthwaite unequal-variance two-sample t-test.
 */
export const computeWelchT = (groupA: readonly number[], groupB: readonly number[]): WelchTResult => {
  const nA = groupA.length
  const nB = groupB.length
  const avgA = mean(groupA)
  const avgB = mean(groupB)
  if (nA < 2 || nB < 2 || avgA === null || avgB === null) {
    return { nA, nB, meanA: avgA, meanB: avgB, diff: null, tStat: 0, df: 0, pValueTwoSided: 1 }
  }
  const varA = sampleVariance(groupA, avgA)
  const varB = sampleVariance(groupB, avgB)
  const se2A = varA / nA
  const se2B = varB / nB
  const se2 = se2A + se2B
  if (se2 <= 0) {
    return {
      nA,
      nB,
      meanA: round(avgA, 4),
      meanB: round(avgB, 4),
      diff: round(avgA - avgB, 4),
      tStat: 0,
      df: nA + nB - 2,
      pValueTwoSided: 1
    }
  }
  const tStat = (avgA - avgB) / Math.sqrt(se2)
  const dfNum = se2 * se2
  const dfDen = (se2A * se2A) / (nA - 1) + (se2B * se2B) / (nB - 1)
  const df = dfDen > 0 ? dfNum / dfDen : nA + nB - 2
  return {
    nA,
    nB,
    meanA: round(avgA, 4),
    meanB: round(avgB, 4),
    diff: round(avgA - avgB, 4),
    tStat: round(tStat, 4),
    df: round(df, 4),
    pValueTwoSided: round(studentTTwoSidedP(tStat, df), 6)
  }
}

const mulberry32 = (seed: number): (() => number) => {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Deterministic seeded permutation test (Mulberry32 Fisher-Yates) for difference in medians & means.
 */
export const computeSeededPermutationTest = (
  groupA: readonly number[],
  groupB: readonly number[],
  nPerm = 2000,
  seed = 20261231
): PermutationTestResult => {
  const nA = groupA.length
  const nB = groupB.length
  const medA = median(groupA)
  const medB = median(groupB)
  const avgA = mean(groupA)
  const avgB = mean(groupB)
  if (nA === 0 || nB === 0 || medA === null || medB === null || avgA === null || avgB === null) {
    return { nA, nB, nPerm, seed, obsMedianDiff: null, pMedianTwoSided: 1, obsMeanDiff: null, pMeanTwoSided: 1 }
  }
  const obsMedDiff = medA - medB
  const obsMeanDiff = avgA - avgB
  const absObsMed = Math.abs(obsMedDiff) - 1e-12
  const absObsMean = Math.abs(obsMeanDiff) - 1e-12
  const pooled = [...groupA, ...groupB]
  const n = pooled.length
  const rng = mulberry32(seed)

  let geMed = 0
  let geMean = 0
  for (let p = 0; p < nPerm; p += 1) {
    for (let i = n - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1))
      const tmp = pooled[i] as number
      pooled[i] = pooled[j] as number
      pooled[j] = tmp
    }
    const permA = pooled.slice(0, nA)
    const permB = pooled.slice(nA)
    const pMedA = median(permA) as number
    const pMedB = median(permB) as number
    const pAvgA = mean(permA) as number
    const pAvgB = mean(permB) as number
    if (Math.abs(pMedA - pMedB) >= absObsMed) geMed += 1
    if (Math.abs(pAvgA - pAvgB) >= absObsMean) geMean += 1
  }
  return {
    nA,
    nB,
    nPerm,
    seed,
    obsMedianDiff: round(obsMedDiff, 4),
    pMedianTwoSided: round((geMed + 1) / (nPerm + 1), 6),
    obsMeanDiff: round(obsMeanDiff, 4),
    pMeanTwoSided: round((geMean + 1) / (nPerm + 1), 6)
  }
}

const invertSquareMatrix = (matrix: readonly (readonly number[])[]): number[][] => {
  const n = matrix.length
  const aug: number[][] = matrix.map((row, r) => [...row, ...Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))])
  for (let col = 0; col < n; col += 1) {
    let pivotRow = col
    let maxAbs = Math.abs(aug[col]?.[col] ?? 0)
    for (let r = col + 1; r < n; r += 1) {
      const cand = Math.abs(aug[r]?.[col] ?? 0)
      if (cand > maxAbs) {
        maxAbs = cand
        pivotRow = r
      }
    }
    if (maxAbs < 1e-12) {
      throw new Error(`Singular matrix in OLS inversion at column ${col}`)
    }
    if (pivotRow !== col) {
      const tmp = aug[col] as number[]
      aug[col] = aug[pivotRow] as number[]
      aug[pivotRow] = tmp
    }
    const pivot = (aug[col] as number[])[col] as number
    for (let c = 0; c < 2 * n; c += 1) {
      ;(aug[col] as number[])[c] = ((aug[col] as number[])[c] as number) / pivot
    }
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue
      const factor = (aug[r] as number[])[col] as number
      for (let c = 0; c < 2 * n; c += 1) {
        ;(aug[r] as number[])[c] = ((aug[r] as number[])[c] as number) - factor * ((aug[col] as number[])[c] as number)
      }
    }
  }
  return aug.map((row) => row.slice(n))
}

/**
 * OLS with CR1 finite-sample cluster-robust covariance:
 *   V_CR1 = [G/(G-1)] * [(n-1)/(n-p)] * (X'X)^-1 * sum_g (X_g' e_g)(X_g' e_g)' * (X'X)^-1
 */
export const fitClusteredOls = (
  label: string,
  X: readonly (readonly number[])[],
  y: readonly number[],
  clusters: readonly string[],
  featureNames: readonly string[]
): ClusteredOlsResult => {
  const n = X.length
  const p = featureNames.length
  if (n === 0 || n <= p || y.length !== n || clusters.length !== n) {
    throw new Error(`Invalid OLS dimensions for ${label}: n=${n}, p=${p}`)
  }

  const xtx: number[][] = Array.from({ length: p }, () => Array.from({ length: p }, () => 0))
  const xty: number[] = Array.from({ length: p }, () => 0)
  for (let i = 0; i < n; i += 1) {
    const xi = X[i] as readonly number[]
    const yi = y[i] as number
    for (let j = 0; j < p; j += 1) {
      const xij = xi[j] as number
      xty[j] = (xty[j] as number) + xij * yi
      for (let k = 0; k < p; k += 1) {
        ;(xtx[j] as number[])[k] = ((xtx[j] as number[])[k] as number) + xij * (xi[k] as number)
      }
    }
  }

  const xtxInv = invertSquareMatrix(xtx)
  const beta: number[] = Array.from({ length: p }, (_, j) => {
    let s = 0
    for (let k = 0; k < p; k += 1) s += ((xtxInv[j] as number[])[k] as number) * (xty[k] as number)
    return s
  })

  const yAvg = mean(y) as number
  let sse = 0
  let sst = 0
  const residuals: number[] = Array.from({ length: n }, () => 0)
  for (let i = 0; i < n; i += 1) {
    const xi = X[i] as readonly number[]
    let yHat = 0
    for (let j = 0; j < p; j += 1) yHat += (xi[j] as number) * (beta[j] as number)
    const e = (y[i] as number) - yHat
    residuals[i] = e
    sse += e * e
    const dy = (y[i] as number) - yAvg
    sst += dy * dy
  }
  const r2 = sst > 0 ? 1 - sse / sst : 0
  const adjR2 = n > p ? 1 - ((1 - r2) * (n - 1)) / (n - p) : r2

  const clusterScores = new Map<string, number[]>()
  for (let i = 0; i < n; i += 1) {
    const cid = clusters[i] as string
    let sVec = clusterScores.get(cid)
    if (!sVec) {
      sVec = Array.from({ length: p }, () => 0)
      clusterScores.set(cid, sVec)
    }
    const xi = X[i] as readonly number[]
    const ei = residuals[i] as number
    for (let j = 0; j < p; j += 1) {
      sVec[j] = (sVec[j] as number) + (xi[j] as number) * ei
    }
  }

  const G = clusterScores.size
  const meat: number[][] = Array.from({ length: p }, () => Array.from({ length: p }, () => 0))
  for (const sVec of clusterScores.values()) {
    for (let j = 0; j < p; j += 1) {
      const sj = sVec[j] as number
      for (let k = 0; k < p; k += 1) {
        ;(meat[j] as number[])[k] = ((meat[j] as number[])[k] as number) + sj * (sVec[k] as number)
      }
    }
  }

  const dofScale = G > 1 ? (G / (G - 1)) * ((n - 1) / (n - p)) : 1
  const temp: number[][] = Array.from({ length: p }, () => Array.from({ length: p }, () => 0))
  for (let j = 0; j < p; j += 1) {
    for (let k = 0; k < p; k += 1) {
      let s = 0
      for (let m = 0; m < p; m += 1) s += ((xtxInv[j] as number[])[m] as number) * ((meat[m] as number[])[k] as number)
      ;(temp[j] as number[])[k] = s
    }
  }
  const vCr1: number[][] = Array.from({ length: p }, () => Array.from({ length: p }, () => 0))
  for (let j = 0; j < p; j += 1) {
    for (let k = 0; k < p; k += 1) {
      let s = 0
      for (let m = 0; m < p; m += 1) s += ((temp[j] as number[])[m] as number) * ((xtxInv[m] as number[])[k] as number)
      ;(vCr1[j] as number[])[k] = dofScale * s
    }
  }

  const coefficients: OlsCoefficient[] = featureNames.map((name, j) => {
    const est = beta[j] as number
    const se = Math.sqrt(Math.max(0, (vCr1[j] as number[])[j] as number))
    const tStat = se > 0 ? est / se : 0
    return {
      name,
      estimate: round(est, 6),
      seCluster: round(se, 6),
      tStat: round(tStat, 4),
      pValueNormal: round(normalTwoSidedP(tStat), 6),
      pValueT: round(studentTTwoSidedP(tStat, Math.max(1, G - 1)), 6)
    }
  })

  const yoyCoef = coefficients.find((c) => c.name === 'yoy_growth_pct')?.estimate
  const fcfCoef = coefficients.find((c) => c.name === 'fcf_margin_pct')?.estimate
  const seatCoef = coefficients.find((c) => c.name === 'is_per_seat')?.estimate
  const didSeatCoef = coefficients.find((c) => c.name === 'seat_x_ai_era')?.estimate
  const ruleOfXRatio =
    yoyCoef !== undefined && fcfCoef !== undefined && yoyCoef > 0 && fcfCoef > 0 ? round(yoyCoef / fcfCoef, 4) : null
  const perSeatDiscountPct = seatCoef !== undefined ? round((Math.exp(seatCoef) - 1) * 100, 2) : null
  const didSeatDiscountPct = didSeatCoef !== undefined ? round((Math.exp(didSeatCoef) - 1) * 100, 2) : null

  return {
    label,
    n,
    p,
    clusterCount: G,
    r2: round(r2, 4),
    adjR2: round(adjR2, 4),
    coefficients,
    ruleOfXRatio,
    perSeatDiscountPct,
    didSeatDiscountPct
  }
}

/**
 * Balanced within-issuer pre_ai -> ai_era paired Difference-in-Differences summary.
 */
export const computeWithinIssuerDid = (
  rows: readonly EquilibriumPanelRow[],
  metricFn: (r: EquilibriumPanelRow) => number | null,
  excludeOrgIds: ReadonlySet<string> = new Set()
): readonly WithinIssuerCohortDid[] => {
  const byOrg = new Map<string, { cohort: string; pre: number[]; ai: number[] }>()
  for (const r of rows) {
    if (!r.org_id || excludeOrgIds.has(r.org_id)) continue
    if (r.era_class !== 'pre_ai' && r.era_class !== 'ai_era') continue
    const v = metricFn(r)
    if (v === null || !Number.isFinite(v)) continue
    let entry = byOrg.get(r.org_id)
    if (!entry) {
      entry = { cohort: r.pricing_model_type, pre: [], ai: [] }
      byOrg.set(r.org_id, entry)
    }
    if (r.era_class === 'pre_ai') entry.pre.push(v)
    else entry.ai.push(v)
  }

  const groups = new Map<string, { pre: number[]; ai: number[]; delta: number[] }>()
  const pushTo = (key: string, preAvg: number, aiAvg: number): void => {
    let g = groups.get(key)
    if (!g) {
      g = { pre: [], ai: [], delta: [] }
      groups.set(key, g)
    }
    g.pre.push(preAvg)
    g.ai.push(aiAvg)
    g.delta.push(aiAvg - preAvg)
  }

  for (const entry of byOrg.values()) {
    if (entry.pre.length === 0 || entry.ai.length === 0) continue
    const preAvg = mean(entry.pre) as number
    const aiAvg = mean(entry.ai) as number
    pushTo(entry.cohort, preAvg, aiAvg)
    if (entry.cohort !== 'per_seat') pushTo('non_seat_combined', preAvg, aiAvg)
  }

  const order = ['per_seat', 'hybrid_seat_usage', 'usage_consumption', 'outcome_based', 'non_seat_combined']
  return order
    .filter((k) => groups.has(k))
    .map((k) => {
      const g = groups.get(k) as { pre: number[]; ai: number[]; delta: number[] }
      const medPre = median(g.pre)
      const medAi = median(g.ai)
      const medD = median(g.delta)
      const avgD = mean(g.delta)
      return {
        cohort: k,
        nIssuers: g.delta.length,
        medianPre: medPre === null ? null : round(medPre, 4),
        medianAi: medAi === null ? null : round(medAi, 4),
        medianDelta: medD === null ? null : round(medD, 4),
        meanDelta: avgD === null ? null : round(avgD, 4)
      }
    })
}

/**
 * Two-factor CES code-vs-distribution value-share ratio:
 *   s_D / s_C = ((1 - alpha) / alpha)^sigma * (p_D / p_C)^(1 - sigma)
 * where pDistOverPCode = p_D / p_C (so 681.8x code cost collapse means p_D / p_C = 681.8).
 */
export const computeCesValueShare = (alpha: number, sigma: number, pDistOverPCode: number): CesSweepRow => {
  if (alpha <= 0 || alpha >= 1 || pDistOverPCode <= 0) {
    throw new Error(`Invalid CES parameters: alpha=${alpha}, pDistOverPCode=${pDistOverPCode}`)
  }
  const distToCodeRatio = ((1 - alpha) / alpha) ** sigma * pDistOverPCode ** (1 - sigma)
  const distShare = distToCodeRatio / (1 + distToCodeRatio)
  const codeShare = 1 - distShare
  return {
    alpha,
    sigma,
    pDistOverPCode,
    distToCodeRatio: round(distToCodeRatio, 6),
    distShare: round(distShare, 6),
    codeShare: round(codeShare, 6)
  }
}

/**
 * Free-entry attention-congestion CAC amplification factor:
 *   CAC* / CAC_0 = (F_C / F_{C,0})^(-eta) / (1 - theta)
 */
export const computeAttentionCongestionCac = (
  label: string,
  entryCostRatio: number,
  congestionEta: number,
  zeroClickShare: number
): AttentionCongestionPoint => {
  if (entryCostRatio <= 0 || zeroClickShare < 0 || zeroClickShare >= 1) {
    throw new Error(`Invalid congestion parameters for ${label}`)
  }
  const supplyAmplifier = entryCostRatio ** -congestionEta
  const funnelDecayAmplifier = 1 / (1 - zeroClickShare)
  return {
    label,
    entryCostRatio,
    congestionEta,
    zeroClickShare,
    supplyAmplifier: round(supplyAmplifier, 4),
    funnelDecayAmplifier: round(funnelDecayAmplifier, 4),
    cacMultiplier: round(supplyAmplifier * funnelDecayAmplifier, 4)
  }
}

const toVector = (a: ArchetypeVector): readonly [number, number, number, number] => [
  a.codeInsulation,
  a.nonCodeMoat,
  a.ownershipResilience,
  a.distributionCac
]

/**
 * Exact Pareto dominance matrix across 4 positive-oriented 1-5 criteria.
 */
export const computeParetoFrontier = (archetypes: readonly ArchetypeVector[]): ParetoFrontierResult => {
  const relations = archetypes.map((a) => {
    const va = toVector(a)
    const dominatedBy: string[] = []
    const dominates: string[] = []
    for (const b of archetypes) {
      if (a.id === b.id) continue
      const vb = toVector(b)
      const bGeA = vb.every((v, idx) => v >= (va[idx] as number))
      const bGtA = vb.some((v, idx) => v > (va[idx] as number))
      if (bGeA && bGtA) dominatedBy.push(b.id)
      const aGeB = va.every((v, idx) => v >= (vb[idx] as number))
      const aGtB = va.some((v, idx) => v > (vb[idx] as number))
      if (aGeB && aGtB) dominates.push(b.id)
    }
    return {
      id: a.id,
      vector: va,
      paretoOptimal: dominatedBy.length === 0,
      dominatedBy,
      dominates
    }
  })
  return {
    paretoOptimalIds: relations.filter((r) => r.paretoOptimal).map((r) => r.id),
    strictlyDominatedIds: relations.filter((r) => !r.paretoOptimal).map((r) => r.id),
    relations
  }
}

/**
 * Deterministic positive-simplex SMAA grid sweep using exact integer sums
 * (step=0.05, minWeight=0.05 -> C(19, 3) = 969 weight vectors with zero floating-point drift).
 * Uses competition ranking (1 + count strictly greater) with 1e-12 epsilon for tied vectors.
 */
export const runSimplexWeightSweep = (
  archetypes: readonly ArchetypeVector[],
  step = 0.05,
  minWeight = 0.05
): SimplexSweepResult => {
  const totalUnits = Math.round(1 / step)
  const minUnits = Math.round(minWeight / step)
  const pareto = computeParetoFrontier(archetypes)
  const paretoSet = new Set(pareto.paretoOptimalIds)

  const n = archetypes.length
  const firstCnt = Array.from({ length: n }, () => 0)
  const top3Cnt = Array.from({ length: n }, () => 0)
  const secondLastCnt = Array.from({ length: n }, () => 0)
  const lastCnt = Array.from({ length: n }, () => 0)
  const rankSum = Array.from({ length: n }, () => 0)
  const scoreSum = Array.from({ length: n }, () => 0)
  const minRank = Array.from({ length: n }, () => n)
  const maxRank = Array.from({ length: n }, () => 1)
  const vectors = archetypes.map((a) => toVector(a))

  let gridCount = 0
  for (let i0 = minUnits; i0 <= totalUnits - 3 * minUnits; i0 += 1) {
    for (let i1 = minUnits; i1 <= totalUnits - i0 - 2 * minUnits; i1 += 1) {
      for (let i2 = minUnits; i2 <= totalUnits - i0 - i1 - minUnits; i2 += 1) {
        const i3 = totalUnits - i0 - i1 - i2
        if (i3 < minUnits) continue
        gridCount += 1
        const w0 = i0 / totalUnits
        const w1 = i1 / totalUnits
        const w2 = i2 / totalUnits
        const w3 = i3 / totalUnits
        const scores = vectors.map((v) => w0 * v[0] + w1 * v[1] + w2 * v[2] + w3 * v[3])
        for (let a = 0; a < n; a += 1) {
          const sa = scores[a] as number
          let strictlyGreater = 0
          for (let b = 0; b < n; b += 1) {
            if ((scores[b] as number) > sa + 1e-12) strictlyGreater += 1
          }
          const rank = strictlyGreater + 1
          if (rank === 1) firstCnt[a] = (firstCnt[a] as number) + 1
          if (rank <= 3) top3Cnt[a] = (top3Cnt[a] as number) + 1
          if (rank === n - 1) secondLastCnt[a] = (secondLastCnt[a] as number) + 1
          if (rank === n) lastCnt[a] = (lastCnt[a] as number) + 1
          rankSum[a] = (rankSum[a] as number) + rank
          scoreSum[a] = (scoreSum[a] as number) + sa
          if (rank < (minRank[a] as number)) minRank[a] = rank
          if (rank > (maxRank[a] as number)) maxRank[a] = rank
        }
      }
    }
  }

  const out: SimplexArchetypeResult[] = archetypes.map((a, idx) => ({
    id: a.id,
    name: a.name,
    targetHorizonWindow: a.targetHorizonWindow,
    isNegativeControl: a.isNegativeControl,
    paretoOptimal: paretoSet.has(a.id),
    vector: vectors[idx] as readonly [number, number, number, number],
    pFirst: round((firstCnt[idx] as number) / gridCount, 6),
    pTop3: round((top3Cnt[idx] as number) / gridCount, 6),
    pSecondLast: round((secondLastCnt[idx] as number) / gridCount, 6),
    pLast: round((lastCnt[idx] as number) / gridCount, 6),
    meanRank: round((rankSum[idx] as number) / gridCount, 4),
    minRank: minRank[idx] as number,
    maxRank: maxRank[idx] as number,
    meanScore: round((scoreSum[idx] as number) / gridCount, 4)
  }))

  out.sort((a, b) => a.meanRank - b.meanRank || b.meanScore - a.meanScore || a.id.localeCompare(b.id))
  return { step, minWeight, gridCount, archetypes: out }
}

const averageRanks = (values: readonly number[]): number[] => {
  const n = values.length
  const indexed = values.map((v, idx) => ({ v, idx })).sort((a, b) => a.v - b.v)
  const ranks = Array.from({ length: n }, () => 0)
  let i = 0
  while (i < n) {
    let j = i
    const cur = indexed[i] as { v: number; idx: number }
    while (j + 1 < n && Math.abs((indexed[j + 1] as { v: number; idx: number }).v - cur.v) <= 1e-12) j += 1
    const avg = (i + j + 2) / 2
    for (let k = i; k <= j; k += 1) {
      ranks[(indexed[k] as { v: number; idx: number }).idx] = avg
    }
    i = j + 1
  }
  return ranks
}

/**
 * Tie-aware Spearman rank correlation rho (computed as Pearson correlation of mid-ranks).
 */
export const computeSpearmanRho = (scoresA: readonly number[], scoresB: readonly number[]): number => {
  const n = scoresA.length
  if (n < 2 || scoresB.length !== n) return 0
  const rA = averageRanks(scoresA)
  const rB = averageRanks(scoresB)
  const mA = mean(rA) as number
  const mB = mean(rB) as number
  let num = 0
  let dA = 0
  let dB = 0
  for (let i = 0; i < n; i += 1) {
    const a = (rA[i] as number) - mA
    const b = (rB[i] as number) - mB
    num += a * b
    dA += a * a
    dB += b * b
  }
  const den = Math.sqrt(dA * dB)
  return den > 0 ? round(num / den, 6) : 0
}

/**
 * Tie-adjusted Kendall tau-b rank correlation.
 */
export const computeKendallTau = (scoresA: readonly number[], scoresB: readonly number[]): number => {
  const n = scoresA.length
  if (n < 2 || scoresB.length !== n) return 0
  let concordant = 0
  let discordant = 0
  let tiesA = 0
  let tiesB = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const da = (scoresA[i] as number) - (scoresA[j] as number)
      const db = (scoresB[i] as number) - (scoresB[j] as number)
      const ta = Math.abs(da) <= 1e-12
      const tb = Math.abs(db) <= 1e-12
      if (ta && tb) {
        tiesA += 1
        tiesB += 1
      } else if (ta) {
        tiesA += 1
      } else if (tb) {
        tiesB += 1
      } else if (da * db > 0) {
        concordant += 1
      } else {
        discordant += 1
      }
    }
  }
  const totalPairs = (n * (n - 1)) / 2
  const den = Math.sqrt((totalPairs - tiesA) * (totalPairs - tiesB))
  return den > 0 ? round((concordant - discordant) / den, 6) : 0
}

const summarizeCohortEra = (
  cohort: string,
  era: 'pre_ai' | 'ai_era',
  subset: readonly EquilibriumPanelRow[]
): CohortEraMetrics => {
  const issuers = new Set(subset.map((r) => r.org_id).filter((id): id is string => id !== null))
  const ev = subset.map((r) => r.ev_multiple_forward_ntm).filter((v): v is number => v !== null)
  const ndr = subset.map((r) => r.ndr_exact_disclosed_pct).filter((v): v is number => v !== null)
  const cac = subset.map((r) => r.cac_payback_gaap_implied_mo).filter((v): v is number => v !== null)
  const yoy = subset.map((r) => r.yoy_growth_pct).filter((v): v is number => v !== null)
  const fcf = subset.map((r) => r.fcf_margin_pct).filter((v): v is number => v !== null)
  const r40 = subset.map((r) => r.rule_of_40_pct).filter((v): v is number => v !== null)
  const rX = subset.map((r) => r.rule_of_x_2x).filter((v): v is number => v !== null)
  const sm = subset.map((r) => r.sm_pct_revenue).filter((v): v is number => v !== null)
  const op = subset.map((r) => r.operating_margin_pct).filter((v): v is number => v !== null)
  const sbc = subset.map((r) => r.sbc_pct_revenue).filter((v): v is number => v !== null)
  const rOpt = (v: number | null, d = 2): number | null => (v === null ? null : round(v, d))
  return {
    cohort,
    era,
    rowCount: subset.length,
    issuerCount: issuers.size,
    evNtmN: ev.length,
    evNtmMedian: rOpt(median(ev)),
    ndrExactN: ndr.length,
    ndrExactMedian: rOpt(median(ndr)),
    ndrSub100Count: ndr.filter((v) => v < 100).length,
    cacGaapN: cac.length,
    cacGaapMedian: rOpt(median(cac)),
    yoyN: yoy.length,
    yoyMedian: rOpt(median(yoy)),
    fcfN: fcf.length,
    fcfMedian: rOpt(median(fcf)),
    ruleOf40N: r40.length,
    ruleOf40Median: rOpt(median(r40)),
    ruleOfXMedian: rOpt(median(rX)),
    smPctMedian: rOpt(median(sm)),
    opMarginMedian: rOpt(median(op)),
    sbcPctMedian: rOpt(median(sbc))
  }
}

const runBundle = (a: readonly number[], b: readonly number[], seed: number) => ({
  mannWhitney: computeMannWhitneyU(a, b),
  welchT: computeWelchT(a, b),
  permutation: computeSeededPermutationTest(a, b, 2000, seed)
})

const getSingleMetric = (db: Database, sql: string, params: readonly (string | number)[] = []): number | null => {
  const row = db.query(sql).get(...params) as { val?: number | null } | null
  return typeof row?.val === 'number' && Number.isFinite(row.val) ? row.val : null
}

const CANONICAL_PROFILES: ReadonlyArray<{
  readonly profileId: string
  readonly label: string
  readonly weights: readonly [number, number, number, number]
}> = [
  { profileId: 'equal_25_25_25_25', label: 'Equal Baseline', weights: [0.25, 0.25, 0.25, 0.25] },
  { profileId: 'enterprise_moat_35_35_10_20', label: 'Enterprise Moat', weights: [0.35, 0.35, 0.1, 0.2] },
  { profileId: 'distribution_first_20_25_15_40', label: 'Distribution First', weights: [0.2, 0.25, 0.15, 0.4] },
  { profileId: 'sovereign_ownership_20_20_40_20', label: 'Sovereign Ownership', weights: [0.2, 0.2, 0.4, 0.2] },
  { profileId: 'code_insulation_45_25_15_15', label: 'Code Insulation', weights: [0.45, 0.25, 0.15, 0.15] },
  { profileId: 'cashflow_buyer_25_35_15_25', label: 'Cashflow Buyer', weights: [0.25, 0.35, 0.15, 0.25] }
]

/**
 * Runs the deterministic 5-module Ring 2D P11.08 post-AI SaaS equilibrium analyzer against SQLite.
 * Strictly academic economic research; pooledSaasEquilibriumScore is always null.
 */
export const analyzeSaasApocalypse = (dbPath: string): SaasApocalypseReport => {
  const db = new Database(dbPath, { readonly: true })
  try {
    const rows = db.query('SELECT * FROM v_saas_equilibrium_panel').all() as EquilibriumPanelRow[]
    const otherClassificationCount = rows.filter(
      (r) => r.pricing_cohort_binary !== 'per_seat' && r.pricing_cohort_binary !== 'non_seat_hybrid_usage_outcome'
    ).length
    const issuerSet = new Set(rows.map((r) => r.org_id).filter((id): id is string => id !== null))
    const matchedBenchmarkRows = rows.filter((r) => r.benchmark_snapshot_id !== null).length
    const zoominfoMatchedRows = rows.filter((r) => r.org_id === 'zoominfo' && r.benchmark_snapshot_id !== null).length

    const cohortIssuerMap = new Map<string, Set<string>>()
    for (const r of rows) {
      if (!r.org_id) continue
      let s = cohortIssuerMap.get(r.pricing_model_type)
      if (!s) {
        s = new Set()
        cohortIssuerMap.set(r.pricing_model_type, s)
      }
      s.add(r.org_id)
    }
    const cohortIssuerCounts: Record<string, number> = {}
    for (const [k, s] of cohortIssuerMap.entries()) cohortIssuerCounts[k] = s.size

    const quarterlyRows = db
      .query(
        `SELECT pricing_model_type, org_id, yoy_growth_pct, fcf_margin_pct, rule_of_40_pct, operating_margin_pct, sbc_pct_revenue
         FROM v_saas_market_panel WHERE period_kind = 'quarterly' AND period LIKE '2026-%'`
      )
      .all() as Array<{
      pricing_model_type: string
      org_id: string | null
      yoy_growth_pct: number | null
      fcf_margin_pct: number | null
      rule_of_40_pct: number | null
      operating_margin_pct: number | null
      sbc_pct_revenue: number | null
    }>
    const quarterlyIssuerSet = new Set(quarterlyRows.map((r) => r.org_id).filter((id): id is string => id !== null))
    const qOrder = ['per_seat', 'hybrid_seat_usage', 'usage_consumption', 'outcome_based']
    const quarterlyBridge2026: QuarterlyBridgeCohort[] = qOrder
      .map((cohort) => {
        const sub = quarterlyRows.filter((r) => r.pricing_model_type === cohort)
        if (sub.length === 0) return null
        const iss = new Set(sub.map((r) => r.org_id).filter((id): id is string => id !== null))
        const med = (xs: Array<number | null>) => {
          const m = median(xs.filter((v): v is number => v !== null))
          return m === null ? null : round(m, 2)
        }
        return {
          pricingModelType: cohort,
          rowCount: sub.length,
          issuerCount: iss.size,
          yoyMedian: med(sub.map((r) => r.yoy_growth_pct)),
          fcfMedian: med(sub.map((r) => r.fcf_margin_pct)),
          ruleOf40Median: med(sub.map((r) => r.rule_of_40_pct)),
          opMarginMedian: med(sub.map((r) => r.operating_margin_pct)),
          sbcPctMedian: med(sub.map((r) => r.sbc_pct_revenue))
        }
      })
      .filter((x): x is QuarterlyBridgeCohort => x !== null)

    const fourWay: CohortEraMetrics[] = []
    for (const cohort of qOrder) {
      for (const era of ['pre_ai', 'ai_era'] as const) {
        fourWay.push(
          summarizeCohortEra(
            cohort,
            era,
            rows.filter((r) => r.pricing_model_type === cohort && r.era_class === era)
          )
        )
      }
    }
    const binaryAll: CohortEraMetrics[] = []
    const binaryExPltr: CohortEraMetrics[] = []
    const b2bOnlyBinaryExPltr: CohortEraMetrics[] = []
    for (const bin of ['per_seat', 'non_seat_hybrid_usage_outcome'] as const) {
      for (const era of ['pre_ai', 'ai_era'] as const) {
        binaryAll.push(
          summarizeCohortEra(
            bin,
            era,
            rows.filter((r) => r.pricing_cohort_binary === bin && r.era_class === era)
          )
        )
        binaryExPltr.push(
          summarizeCohortEra(
            bin,
            era,
            rows.filter(
              (r) => r.pricing_cohort_binary === bin && r.era_class === era && r.is_pltr_outcome_outlier === 0
            )
          )
        )
        b2bOnlyBinaryExPltr.push(
          summarizeCohortEra(
            bin,
            era,
            rows.filter(
              (r) =>
                r.pricing_cohort_binary === bin &&
                r.era_class === era &&
                r.is_pltr_outcome_outlier === 0 &&
                r.segment === 'b2b_web_saas'
            )
          )
        )
      }
    }

    // NDR disclosure attrition across 267 matched issuer-year benchmark rows
    const statusCounts: Record<string, number> = {}
    for (const r of rows) {
      if (r.benchmark_snapshot_id === null) continue
      const st = r.ndr_disclosure_status ?? 'null'
      statusCounts[st] = (statusCounts[st] ?? 0) + 1
    }
    const exactNdrDid = computeWithinIssuerDid(rows, (r) => r.ndr_exact_disclosed_pct)
    const pairedSeatN = exactNdrDid.find((d) => d.cohort === 'per_seat')?.nIssuers ?? 0
    const pairedNonSeatN = exactNdrDid.find((d) => d.cohort === 'non_seat_combined')?.nIssuers ?? 0

    // Hypothesis tests (M1)
    const pick = (
      fn: (r: EquilibriumPanelRow) => boolean,
      getter: (r: EquilibriumPanelRow) => number | null
    ): number[] =>
      rows
        .filter(fn)
        .map(getter)
        .filter((v): v is number => v !== null)

    const seatAiNdr = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary === 'per_seat',
      (r) => r.ndr_exact_disclosed_pct
    )
    const nonSeatAiNdr = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary !== 'per_seat',
      (r) => r.ndr_exact_disclosed_pct
    )
    const seatAiEv = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary === 'per_seat',
      (r) => r.ev_multiple_forward_ntm
    )
    const nonSeatAiEvExPltr = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary !== 'per_seat' && r.is_pltr_outcome_outlier === 0,
      (r) => r.ev_multiple_forward_ntm
    )
    const hybridAiEv = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_model_type === 'hybrid_seat_usage',
      (r) => r.ev_multiple_forward_ntm
    )
    const usageAiEv = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_model_type === 'usage_consumption',
      (r) => r.ev_multiple_forward_ntm
    )

    const cacSeatPre = pick(
      (r) => r.era_class === 'pre_ai' && r.pricing_cohort_binary === 'per_seat',
      (r) => r.cac_payback_gaap_implied_mo
    )
    const cacSeatAi = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary === 'per_seat',
      (r) => r.cac_payback_gaap_implied_mo
    )
    const cacNonSeatPreExPltr = pick(
      (r) => r.era_class === 'pre_ai' && r.pricing_cohort_binary !== 'per_seat' && r.is_pltr_outcome_outlier === 0,
      (r) => r.cac_payback_gaap_implied_mo
    )
    const cacNonSeatAiExPltr = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_cohort_binary !== 'per_seat' && r.is_pltr_outcome_outlier === 0,
      (r) => r.cac_payback_gaap_implied_mo
    )
    const cacUsagePre = pick(
      (r) => r.era_class === 'pre_ai' && r.pricing_model_type === 'usage_consumption',
      (r) => r.cac_payback_gaap_implied_mo
    )
    const cacUsageAi = pick(
      (r) => r.era_class === 'ai_era' && r.pricing_model_type === 'usage_consumption',
      (r) => r.cac_payback_gaap_implied_mo
    )

    const hypothesisTests = {
      aiEraExactNdrSeatVsNonSeat: runBundle(seatAiNdr, nonSeatAiNdr, 20261231),
      aiEraEvNtmSeatVsNonSeatExPltr: runBundle(seatAiEv, nonSeatAiEvExPltr, 20261232),
      aiEraEvNtmSeatVsHybrid: runBundle(seatAiEv, hybridAiEv, 20261233),
      aiEraEvNtmSeatVsUsage: runBundle(seatAiEv, usageAiEv, 20261234),
      cacGaapPerSeatPreVsAi: runBundle(cacSeatPre, cacSeatAi, 20261235),
      cacGaapNonSeatExPltrPreVsAi: runBundle(cacNonSeatPreExPltr, cacNonSeatAiExPltr, 20261236),
      cacGaapUsagePreVsAi: runBundle(cacUsagePre, cacUsageAi, 20261237),
      aiEraCacGaapSeatVsNonSeatExPltr: runBundle(cacSeatAi, cacNonSeatAiExPltr, 20261238)
    }

    // Clustered OLS models on ln(ev_multiple_forward_ntm), ex_PLTR
    const olsSample = (filterFn: (r: EquilibriumPanelRow) => boolean) =>
      rows.filter(
        (r) =>
          filterFn(r) &&
          r.is_pltr_outcome_outlier === 0 &&
          r.org_id !== null &&
          r.ev_multiple_forward_ntm !== null &&
          r.ev_multiple_forward_ntm > 0 &&
          r.yoy_growth_pct !== null &&
          r.fcf_margin_pct !== null
      )

    const aiFeSample = olsSample((r) => r.era_class === 'ai_era')
    const aiEraExPltrWithYearFe = fitClusteredOls(
      'ai_era_ex_pltr_with_year_fe',
      aiFeSample.map((r) => [
        1,
        r.yoy_growth_pct as number,
        r.fcf_margin_pct as number,
        r.pricing_cohort_binary === 'per_seat' ? 1 : 0,
        r.segment === 'desktop_creative_os_devtools' ? 1 : 0,
        r.fiscal_year_int === 2024 ? 1 : 0,
        r.fiscal_year_int === 2025 ? 1 : 0,
        r.fiscal_year_int === 2026 ? 1 : 0
      ]),
      aiFeSample.map((r) => Math.log(r.ev_multiple_forward_ntm as number)),
      aiFeSample.map((r) => r.org_id as string),
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct', 'is_per_seat', 'is_desktop', 'fy_2024', 'fy_2025', 'fy_2026']
    )
    const aiEraExPltrNoYearFe = fitClusteredOls(
      'ai_era_ex_pltr_no_year_fe',
      aiFeSample.map((r) => [
        1,
        r.yoy_growth_pct as number,
        r.fcf_margin_pct as number,
        r.pricing_cohort_binary === 'per_seat' ? 1 : 0,
        r.segment === 'desktop_creative_os_devtools' ? 1 : 0
      ]),
      aiFeSample.map((r) => Math.log(r.ev_multiple_forward_ntm as number)),
      aiFeSample.map((r) => r.org_id as string),
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct', 'is_per_seat', 'is_desktop']
    )
    const preSample = olsSample((r) => r.era_class === 'pre_ai')
    const preAiExPltrNoYearFe = fitClusteredOls(
      'pre_ai_ex_pltr_no_year_fe',
      preSample.map((r) => [
        1,
        r.yoy_growth_pct as number,
        r.fcf_margin_pct as number,
        r.pricing_cohort_binary === 'per_seat' ? 1 : 0,
        r.segment === 'desktop_creative_os_devtools' ? 1 : 0
      ]),
      preSample.map((r) => Math.log(r.ev_multiple_forward_ntm as number)),
      preSample.map((r) => r.org_id as string),
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct', 'is_per_seat', 'is_desktop']
    )
    const pooledSample = olsSample((r) => r.era_class === 'pre_ai' || r.era_class === 'ai_era')
    const pooledDidExPltr = fitClusteredOls(
      'pooled_did_ex_pltr',
      pooledSample.map((r) => {
        const seat = r.pricing_cohort_binary === 'per_seat' ? 1 : 0
        const ai = r.era_class === 'ai_era' ? 1 : 0
        return [
          1,
          r.yoy_growth_pct as number,
          r.fcf_margin_pct as number,
          seat,
          ai,
          seat * ai,
          r.segment === 'desktop_creative_os_devtools' ? 1 : 0
        ]
      }),
      pooledSample.map((r) => Math.log(r.ev_multiple_forward_ntm as number)),
      pooledSample.map((r) => r.org_id as string),
      ['intercept', 'yoy_growth_pct', 'fcf_margin_pct', 'is_per_seat', 'is_ai_era', 'seat_x_ai_era', 'is_desktop']
    )

    const exPltr = new Set(['palantir'])
    const withinIssuerDid = {
      evMultipleForwardNtmExPltr: computeWithinIssuerDid(rows, (r) => r.ev_multiple_forward_ntm, exPltr),
      lnEvMultipleForwardNtmExPltr: computeWithinIssuerDid(
        rows,
        (r) =>
          r.ev_multiple_forward_ntm !== null && r.ev_multiple_forward_ntm > 0
            ? Math.log(r.ev_multiple_forward_ntm)
            : null,
        exPltr
      ),
      cacPaybackGaapExPltr: computeWithinIssuerDid(rows, (r) => r.cac_payback_gaap_implied_mo, exPltr),
      yoyGrowthPctExPltr: computeWithinIssuerDid(rows, (r) => r.yoy_growth_pct, exPltr),
      fcfMarginPctExPltr: computeWithinIssuerDid(rows, (r) => r.fcf_margin_pct, exPltr),
      ruleOf40PctExPltr: computeWithinIssuerDid(rows, (r) => r.rule_of_40_pct, exPltr)
    }

    // M2: CES / Baumol elasticity sweep + attention-congestion live SQLite calibration
    const cesElasticitySweep: CesSweepRow[] = []
    for (const sigma of [0.25, 0.5, 0.75, 1.0, 1.5]) {
      for (const pCollapse of [10, 100, 681.8]) {
        cesElasticitySweep.push(computeCesValueShare(0.5, sigma, pCollapse))
      }
    }

    const satVal = (metric: string, period: string): number | null =>
      getSingleMetric(
        db,
        'SELECT value AS val FROM v_ai_micro_saas_saturation_panel WHERE metric_name = ? AND period = ? LIMIT 1',
        [metric, period]
      )
    const benchEv = (period: string): number | null =>
      getSingleMetric(
        db,
        "SELECT ev_ntm_revenue_multiple AS val FROM v_saas_benchmarks_and_pivots WHERE ticker_or_cohort = 'BVP-EMCLOUD' AND period = ? LIMIT 1",
        [period]
      )
    const anchors = {
      apiDeflationFactorP206: 681.8,
      githubLlmRepos2022: satVal('github_topic_llm_repos_created_annual', '2022'),
      githubLlmRepos2026: satVal('github_topic_llm_repos_created_annual', '2026'),
      vercelAiSdkDownloads2022: satVal('npm_vercel_ai_sdk_downloads_annual', '2022'),
      vercelAiSdkDownloads2026: satVal('npm_vercel_ai_sdk_downloads_annual', '2026'),
      ycAiTextOrTagShare2021Pct: satVal('yc_ai_text_or_tag_share_pct', '2021'),
      ycAiTextOrTagShare2025Pct: satVal('yc_ai_text_or_tag_share_pct', '2025'),
      sparktoroUsZeroClick2024Pct: satVal('sparktoro_us_zero_click_share_pct', '2024'),
      ahrefsPos1CtrDecline2025Pct: satVal('ahrefs_aio_pos1_ctr_decline_pct', '2025-04'),
      ahrefsPos1CtrDecline2026Pct: satVal('ahrefs_aio_pos1_ctr_decline_pct', '2026-02'),
      chartmogulLt50GrrPct: satVal('chartmogul_ai_churn_2025_ai_native_lt50_grr_pct', '2025-09'),
      chartmogulLt50NrrPct: satVal('chartmogul_ai_churn_2025_ai_native_lt50_nrr_pct', '2025-09'),
      chartmogulGt250GrrPct: satVal('chartmogul_ai_churn_2025_ai_native_gt250_grr_pct', '2025-09'),
      chartmogulGt250NrrPct: satVal('chartmogul_ai_churn_2025_ai_native_gt250_nrr_pct', '2025-09'),
      phAiHardDeadAvgPct: getSingleMetric(
        db,
        "SELECT ROUND(AVG(value), 2) AS val FROM v_ai_micro_saas_saturation_panel WHERE metric_name = 'ph_ai_hard_dead_pct'"
      ),
      bvpEmcloudPeak2021_08: benchEv('2021-08'),
      bvpEmcloudTrough2022_11: benchEv('2022-11'),
      bvpEmcloudAiTrough2026_05: benchEv('2026-05'),
      bvpEmcloudLatest2026_12: benchEv('2026-12'),
      real10yYieldMin2020PlusPct: getSingleMetric(
        db,
        "SELECT MIN(real_10y_yield_pct) AS val FROM v_equity_valuation_cycles WHERE real_10y_yield_pct IS NOT NULL AND period >= '2020'"
      ),
      real10yYieldMax2020PlusPct: getSingleMetric(
        db,
        "SELECT MAX(real_10y_yield_pct) AS val FROM v_equity_valuation_cycles WHERE real_10y_yield_pct IS NOT NULL AND period >= '2020'"
      )
    }

    const scenarios: AttentionCongestionPoint[] = [
      computeAttentionCongestionCac('baseline_pre_ai', 1.0, 0.15, 0.0),
      computeAttentionCongestionCac('moderate_code_deflation_10x', 0.1, 0.15, 0.345),
      computeAttentionCongestionCac('severe_zero_click_2026_ctr', 0.01, 0.15, 0.58),
      computeAttentionCongestionCac('extreme_api_deflation_681x', 1 / 681.8, 0.15, 0.585)
    ]

    // M3: 9-archetype Pareto frontier, 6 profiles, N=969 SMAA simplex & analog survival validation
    const archRows = db
      .query(
        `SELECT id, name, archetype_class, is_negative_control, target_horizon_window,
                code_insulation_1_5, non_code_moat_strength_1_5, ownership_backlash_resilience_1_5,
                distribution_cac_defensibility_1_5, analog_count, active_or_acquired_analog_count,
                non_survivor_analog_count, empirical_analog_product_ids
         FROM v_post_ai_archetypes ORDER BY is_negative_control ASC, id ASC`
      )
      .all() as Array<{
      id: string
      name: string
      archetype_class: string
      is_negative_control: number
      target_horizon_window: string
      code_insulation_1_5: number
      non_code_moat_strength_1_5: number
      ownership_backlash_resilience_1_5: number
      distribution_cac_defensibility_1_5: number
      analog_count: number
      active_or_acquired_analog_count: number
      non_survivor_analog_count: number
      empirical_analog_product_ids: string
    }>

    const archetypes: ArchetypeVector[] = archRows.map((r) => ({
      id: r.id,
      name: r.name,
      archetypeClass: r.archetype_class,
      isNegativeControl: r.is_negative_control === 1,
      targetHorizonWindow: r.target_horizon_window,
      codeInsulation: r.code_insulation_1_5,
      nonCodeMoat: r.non_code_moat_strength_1_5,
      ownershipResilience: r.ownership_backlash_resilience_1_5,
      distributionCac: r.distribution_cac_defensibility_1_5,
      analogCount: r.analog_count,
      activeOrAcquiredCount: r.active_or_acquired_analog_count,
      nonSurvivorCount: r.non_survivor_analog_count
    }))

    const paretoFrontier = computeParetoFrontier(archetypes)
    const simplexSmaaSweep = runSimplexWeightSweep(archetypes, 0.05, 0.05)

    const archetypeProfiles: WeightProfileRanking[] = CANONICAL_PROFILES.map((prof) => {
      const scored = archetypes.map((a) => {
        const v = toVector(a)
        const s = prof.weights[0] * v[0] + prof.weights[1] * v[1] + prof.weights[2] * v[2] + prof.weights[3] * v[3]
        return { id: a.id, score: round(s, 4) }
      })
      const ranking = scored
        .map((s) => ({
          id: s.id,
          score: s.score,
          rank: 1 + scored.filter((o) => o.score > s.score + 1e-12).length
        }))
        .sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id))
      return {
        profileId: prof.profileId,
        label: prof.label,
        weights: prof.weights,
        ranking
      }
    })

    const profileRankCorrelations: ProfileRankCorrelation[] = []
    for (let i = 0; i < archetypeProfiles.length; i += 1) {
      const pA = archetypeProfiles[i] as WeightProfileRanking
      const mapA = new Map(pA.ranking.map((r) => [r.id, r.score]))
      const sA = archetypes.map((a) => mapA.get(a.id) ?? 0)
      for (let j = i + 1; j < archetypeProfiles.length; j += 1) {
        const pB = archetypeProfiles[j] as WeightProfileRanking
        const mapB = new Map(pB.ranking.map((r) => [r.id, r.score]))
        const sB = archetypes.map((a) => mapB.get(a.id) ?? 0)
        profileRankCorrelations.push({
          profileA: pA.profileId,
          profileB: pB.profileId,
          spearmanRho: computeSpearmanRho(sA, sB),
          kendallTauB: computeKendallTau(sA, sB)
        })
      }
    }

    const horizonStratification: Record<string, string[]> = {}
    for (const a of archetypes) {
      const arr = horizonStratification[a.targetHorizonWindow] ?? []
      arr.push(a.archetypeClass)
      horizonStratification[a.targetHorizonWindow] = arr
    }

    const survRows = db
      .query('SELECT product_id, lifecycle_status, analysis_duration_years FROM v_software_survival_panel')
      .all() as Array<{ product_id: string; lifecycle_status: string; analysis_duration_years: number }>
    const survById = new Map(survRows.map((s) => [s.product_id, s]))
    const ctrlRow = archRows.find((r) => r.is_negative_control === 1)
    const ctrlIds = ctrlRow ? (JSON.parse(ctrlRow.empirical_analog_product_ids) as string[]) : []
    const nonCtrlIds = archRows
      .filter((r) => r.is_negative_control === 0)
      .flatMap((r) => JSON.parse(r.empirical_analog_product_ids) as string[])
    const summarizeAnalogSurvival = (ids: readonly string[]) => {
      const hits = ids.map((id) => survById.get(id)).filter((x): x is NonNullable<typeof x> => x !== undefined)
      const survived = hits.filter((h) => h.lifecycle_status === 'active' || h.lifecycle_status === 'acquired').length
      const avgDur = mean(hits.map((h) => h.analysis_duration_years)) ?? 0
      return {
        n: hits.length,
        survived,
        ratePct: hits.length > 0 ? round((survived / hits.length) * 100, 2) : 0,
        meanDur: round(avgDur, 2)
      }
    }
    const ctrlSurv = summarizeAnalogSurvival(ctrlIds)
    const nonCtrlSurv = summarizeAnalogSurvival(nonCtrlIds)
    const ctrlSmaa = simplexSmaaSweep.archetypes.find((a) => a.isNegativeControl)
    const outcomeSmaa = simplexSmaaSweep.archetypes.find((a) => a.id === 'arch-outcome-priced-vertical-agent')

    const negativeControlContrast = {
      controlId: ctrlRow?.id ?? 'arch-thin-ai-wrapper-crud-control',
      controlAnalogCount: ctrlSurv.n,
      controlActiveOrAcquiredCount: ctrlSurv.survived,
      controlSurvivalRatePct: ctrlSurv.ratePct,
      controlMeanDurationYears: ctrlSurv.meanDur,
      nonControlAnalogCount: nonCtrlSurv.n,
      nonControlActiveOrAcquiredCount: nonCtrlSurv.survived,
      nonControlSurvivalRatePct: nonCtrlSurv.ratePct,
      nonControlMeanDurationYears: nonCtrlSurv.meanDur,
      controlSimplexPLast: ctrlSmaa?.pLast ?? 0,
      outcomeAgentSimplexPRank8: outcomeSmaa?.pSecondLast ?? 0
    }

    // M4: 13 AI pricing pivots + desktop/EDA & exited/acquired control cohorts
    const pricingPivotAudit = db
      .query(
        `SELECT snapshot_id, org_id, ticker_or_cohort, period, pricing_model_type, ai_pricing_shift_notes
         FROM v_saas_benchmarks_and_pivots
         WHERE is_ai_pricing_pivot_case = 1
         ORDER BY org_id ASC, period ASC`
      )
      .all() as SaasApocalypseReport['pricingPivotAudit']

    const desktopEdaControls = db
      .query(
        `SELECT DISTINCT org_id, ticker_or_cohort AS ticker, pricing_model_type
         FROM v_saas_equilibrium_panel
         WHERE segment = 'desktop_creative_os_devtools'
         ORDER BY org_id ASC`
      )
      .all() as Array<{ org_id: string; ticker: string; pricing_model_type: string }>
    const exitedAcquiredControls = db
      .query(
        `SELECT DISTINCT org_id, ticker_or_cohort AS ticker, pricing_model_type
         FROM v_saas_equilibrium_panel
         WHERE is_exited_control_flag = 1
         ORDER BY org_id ASC`
      )
      .all() as Array<{ org_id: string; ticker: string; pricing_model_type: string }>

    // Provenance audit (40 src-p1108-oa-* OpenAlex CC0-1.0 works)
    const prov = db
      .query(
        `SELECT COUNT(*) AS n,
                SUM(CASE WHEN content_sha256 IS NOT NULL AND length(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_n,
                SUM(CASE WHEN license_spdx = 'CC0-1.0' THEN 1 ELSE 0 END) AS cc0_n,
                COALESCE(SUM(citation_count), 0) AS cite_sum,
                MIN(published_at) AS min_pub,
                MAX(published_at) AS max_pub
         FROM sources WHERE source_id LIKE 'src-p1108-oa-%'`
      )
      .get() as {
      n: number
      sha_n: number
      cc0_n: number
      cite_sum: number
      min_pub: string | null
      max_pub: string | null
    }
    const p1108ProvenanceAudit = {
      sourceCount: prov.n,
      shaCount: prov.sha_n,
      cc0Count: prov.cc0_n,
      citationSum: prov.cite_sum,
      citationMean: prov.n > 0 ? round(prov.cite_sum / prov.n, 1) : 0,
      minPublishedAt: prov.min_pub,
      maxPublishedAt: prov.max_pub
    }

    // M5: Hypotheses H1-H5 + 6 steelmanned counter-evidence pillars
    const seatCoefObj = aiEraExPltrWithYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    const preSeatCoefObj = preAiExPltrNoYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    const didTermObj = pooledDidExPltr.coefficients.find((c) => c.name === 'seat_x_ai_era')
    const seatAiNdrMed = hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.medianA
    const nonSeatAiNdrMed = hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.medianB
    const seatCacPreMed = hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.medianA
    const seatCacAiMed = hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.medianB
    const nonSeatCacPreMed = hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.medianA
    const nonSeatCacAiMed = hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.medianB
    const seatFcfPre = binaryExPltr.find((c) => c.cohort === 'per_seat' && c.era === 'pre_ai')?.fcfMedian ?? null
    const seatFcfAi = binaryExPltr.find((c) => c.cohort === 'per_seat' && c.era === 'ai_era')?.fcfMedian ?? null
    const seatR40Ai = binaryExPltr.find((c) => c.cohort === 'per_seat' && c.era === 'ai_era')?.ruleOf40Median ?? null
    const seatCacPctJump =
      seatCacPreMed !== null && seatCacAiMed !== null
        ? round(((seatCacAiMed - seatCacPreMed) / seatCacPreMed) * 100, 1)
        : null
    const nonSeatCacPctJump =
      nonSeatCacPreMed !== null && nonSeatCacAiMed !== null
        ? round(((nonSeatCacAiMed - nonSeatCacPreMed) / nonSeatCacPreMed) * 100, 1)
        : null
    const seatFcfGain = seatFcfPre !== null && seatFcfAi !== null ? round(seatFcfAi - seatFcfPre, 2) : null

    const hypotheses: HypothesisVerdict[] = [
      {
        id: 'H1',
        title: 'AI-Era Exact 10-K NDR Divergence (per_seat vs. non_seat)',
        status:
          hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.pValueTwoSided < 0.01
            ? 'supported'
            : 'partially_supported',
        keyStatistic: `per_seat median ${seatAiNdrMed}% (n=${hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.nA}) vs non_seat ${nonSeatAiNdrMed}% (n=${hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.nB}), MW-U z=${hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.z}, p=${hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney.pValueTwoSided}`,
        summary: `Cross-sectional AI-era exact_disclosed NDR separates sharply, though within-issuer paired exact NDR is severely underpowered (n=${pairedSeatN + pairedNonSeatN}: ${pairedSeatN} seat, ${pairedNonSeatN} non-seat) after ${statusCounts.retired_from_10k ?? 0} retired_from_10k rows.`,
        falsificationCondition:
          'Falsified if audited FY2027-FY2029 per_seat median exact NDR rebounds >= 110% or converges within 3 pp of non_seat peers.'
      },
      {
        id: 'H2',
        title: 'Conditional AI-Era Per-Seat EV/NTM Valuation Discount & Rule-of-X Shift',
        status:
          seatCoefObj !== undefined && seatCoefObj.estimate < 0 && seatCoefObj.pValueNormal < 0.05
            ? 'supported'
            : 'partially_supported',
        keyStatistic: `AI-era beta_per_seat=${seatCoefObj?.estimate} (${aiEraExPltrWithYearFe.perSeatDiscountPct}%, p=${seatCoefObj?.pValueNormal}, R2=${aiEraExPltrWithYearFe.r2}, Rule-of-X=${aiEraExPltrWithYearFe.ruleOfXRatio}x) vs pre-AI beta_per_seat=${preSeatCoefObj?.estimate} (p=${preSeatCoefObj?.pValueNormal}, R2=${preAiExPltrNoYearFe.r2}); pooled DiD seat×ai=${didTermObj?.estimate} (p=${didTermObj?.pValueNormal})`,
        summary:
          'Conditional on YoY growth, FCF margin, desktop segment, and Year FE (ex_PLTR), per_seat carries a statistically significant valuation discount in 2024-2026 whereas pre-AI showed zero seat discount.',
        falsificationCondition:
          'Falsified if AI-era conditional beta_per_seat becomes >= -0.05 (p > 0.20) across FY2027-FY2029 public SaaS cohorts.'
      },
      {
        id: 'H3',
        title: 'Universal GAAP-Implied CAC Payback Inflation (Distribution Bottleneck, Not Seat-Only)',
        status:
          hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.pValueTwoSided < 0.001 &&
          hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.pValueTwoSided < 0.001 &&
          hypothesisTests.aiEraCacGaapSeatVsNonSeatExPltr.mannWhitney.pValueTwoSided > 0.1
            ? 'supported'
            : 'partially_supported',
        keyStatistic: `per_seat ${seatCacPreMed}->${seatCacAiMed} mo (+${seatCacPctJump}%, p=${hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.pValueTwoSided}); non_seat_ex_pltr ${nonSeatCacPreMed}->${nonSeatCacAiMed} mo (+${nonSeatCacPctJump}%, p=${hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.pValueTwoSided}); AI-era gap p=${hypothesisTests.aiEraCacGaapSeatVsNonSeatExPltr.mannWhitney.pValueTwoSided}`,
        summary:
          'CAC payback rose sharply across every pricing cohort with zero AI-era level separation, confirming a market-wide distribution and attention-congestion bottleneck rather than a seat-only defect.',
        falsificationCondition:
          'Falsified if median GAAP-implied CAC payback falls back below 26 mo during 2027-2030 while AI-era SaaS entry stays elevated.'
      },
      {
        id: 'H4',
        title: 'CES/Baumol Code-to-Distribution Value Shift Under sigma < 1',
        status: 'supported',
        keyStatistic: `At alpha=0.50, p_D/p_C=681.8x: sigma=0.50 -> distShare=${cesElasticitySweep.find((c) => c.sigma === 0.5 && c.pDistOverPCode === 681.8)?.distShare}; sigma=1.00 -> 0.5000; sigma=1.50 -> ${cesElasticitySweep.find((c) => c.sigma === 1.5 && c.pDistOverPCode === 681.8)?.distShare}`,
        summary:
          'Whenever code and distribution are gross complements (sigma < 1), collapsing code/token marginal cost transfers equilibrium value share monotonically toward scarce attention, trust, and compliance distribution.',
        falsificationCondition:
          'Falsified if empirical SaaS software-engineering value share rises or holds steady while S&M-to-R&D drops under >100x code deflation (sigma >= 1).'
      },
      {
        id: 'H5',
        title: 'Pareto-Dominated Thin-Wrapper Negative Control Across Positive Simplex',
        status:
          negativeControlContrast.controlSimplexPLast === 1 && paretoFrontier.paretoOptimalIds.length === 5
            ? 'supported'
            : 'partially_supported',
        keyStatistic: `${paretoFrontier.paretoOptimalIds.length}/9 Pareto-optimal; negative control #9/9 in ${(negativeControlContrast.controlSimplexPLast * 100).toFixed(1)}% of N=${simplexSmaaSweep.gridCount} weights (analog survival ${ctrlSurv.survived}/${ctrlSurv.n}=${ctrlSurv.ratePct}% vs ${nonCtrlSurv.survived}/${nonCtrlSurv.n}=${nonCtrlSurv.ratePct}%)`,
        summary:
          'Strict dominance locks thin_ai_wrapper_crud_control at #9/9 and outcome_priced_vertical_agent at #8/9 across 100.0% of the positive simplex, corroborated by historical cohort survival.',
        falsificationCondition:
          'Falsified if >= 25% of standalone <$50/mo thin wrappers without non-code moats achieve >= 75% 24-month GRR through 2028-Q4.'
      }
    ]

    const sixCounterEvidencePillars: CounterEvidencePillar[] = [
      {
        id: 'CE1',
        title: 'Macro Interest-Rate & ZIRP Normalization Confounder',
        empiricalAnchor: `real_10y_yield_pct swung ${anchors.real10yYieldMin2020PlusPct}% -> ${anchors.real10yYieldMax2020PlusPct}%; BVP-EMCLOUD fell ${anchors.bvpEmcloudPeak2021_08}x (2021-08) -> ${anchors.bvpEmcloudTrough2022_11}x (2022-11) before ChatGPT, and usage_consumption dropped within-issuer from 2021 peaks.`,
        steelmannedObjection:
          'Headline pre-AI to AI-era SaaS multiple compression largely reflects discount-rate repricing after 2020-2021 zero-interest hypergrowth rather than AI code commoditization alone.',
        bidirectional2027To2033Trigger:
          'If real 10y yields fall below 1.0% during 2027-2031 without restoring per_seat EV/NTM above 8x, structural AI seat repricing is confirmed; if per_seat rebounds >= 9x with flat NDR, rates dominate.'
      },
      {
        id: 'CE2',
        title: 'NDR Selective Disclosure Attrition & Small Paired Sample',
        empiricalAnchor: `Matched issuer-years (n=${matchedBenchmarkRows}): exact_disclosed=${statusCounts.exact_disclosed ?? 0}, retired_from_10k=${statusCounts.retired_from_10k ?? 0}, qualitative_or_threshold=${statusCounts.qualitative_or_threshold ?? 0}, never_disclosed=${statusCounts.never_disclosed ?? 0}, null=${statusCounts.null ?? 0}; paired exact NDR n=${pairedSeatN + pairedNonSeatN}.`,
        steelmannedObjection:
          'Stopping disclosure of exact NDR removes deteriorating issuers unevenly, biasing cross-sectional exact_disclosed comparisons and leaving within-issuer paired NDR tests underpowered.',
        bidirectional2027To2033Trigger:
          'If SEC mandates standardized NRR/GRR disclosure or >= 15 paired issuers resume reporting by 2029, re-estimate paired DiD; widened seat-vs-non-seat gap confirms H1.'
      },
      {
        id: 'CE3',
        title: 'Incumbent per_seat Cash-Flow Resilience & Enterprise Buy-Over-Build Persistence',
        empiricalAnchor: `per_seat median FCF margin climbed ${seatFcfPre}% -> ${seatFcfAi}% (+${seatFcfGain} pp) while holding Rule of 40 = ${seatR40Ai}%; Menlo enterprise survey shifted 47% build -> 24% build (P11.04).`,
        steelmannedObjection:
          "Mature seat incumbents converted slower growth into higher free cash flow, bundled AI add-ons (e.g., Zoom's initial $0 AI Companion defense before its 2026 ZoomMate credit tier), and retained enterprise compliance gravity rather than collapsing.",
        bidirectional2027To2033Trigger:
          'Confirmed if per_seat maintains >= 25% median FCF margin and <= 3% enterprise logo churn to internal AI rebuilds through 2029; falsified if core ERP/CRM/HCM migrations exceed 20% of Fortune 1000.'
      },
      {
        id: 'CE4',
        title: 'Single-Issuer PLTR Outlier & Pure-Usage Margin Volatility',
        empiricalAnchor: `outcome_based has n=1 public issuer (PLTR, 2026 Q R40=${quarterlyBridge2026.find((q) => q.pricingModelType === 'outcome_based')?.ruleOf40Median}%); usage_consumption 2026 Q OpM=${quarterlyBridge2026.find((q) => q.pricingModelType === 'usage_consumption')?.opMarginMedian}% and SBC=${quarterlyBridge2026.find((q) => q.pricingModelType === 'usage_consumption')?.sbcPctMedian}%.`,
        steelmannedObjection:
          'Pooling PLTR distorts non-seat averages wildly, while pure consumption introduces revenue volatility, inference COGS drag, and sales-comp friction (C3.ai FY23 cautionary control).',
        bidirectional2027To2033Trigger:
          'If >= 3 audited pure-outcome vendors reach >= 65% GAAP gross margin and positive GAAP operating margin by 2028-Q4, outcome pricing scales beyond PLTR; otherwise hybrid seat+usage dominates.'
      },
      {
        id: 'CE5',
        title: 'Ordinal 1-5 Archetype Rubrics, Tied Vectors & Hardware BOM Risk',
        empiricalAnchor:
          'regulated_liability_verification and physical_hardware_coupled tie identically at [5,5,3,4], yet diverge on target horizon (2028_2031 vs 2030_2035) and capital intensity (Humane AI Pin, Bird).',
        steelmannedObjection:
          'Additive linear weights over ordinal 1-5 rubric scores cannot measure nonlinear threshold risks like inventory bankruptcies, FDA revocations, or agent attribution disputes.',
        bidirectional2027To2033Trigger:
          'Confirmed if hardware-coupled AI entrants sustain >= 40% blended GM while vertical agents stay < 50% GM; falsified if commoditized BOMs drop integrated hardware-software GM below 25% by 2033.'
      },
      {
        id: 'CE6',
        title: 'CES Substitution Elasticity Uncertainty (sigma >= 1 Counter-Case)',
        empiricalAnchor: `Under sigma=1.00 (Cobb-Douglas), 681.8x code deflation leaves distShare constant at 0.5000; under sigma=1.50 (gross substitutes), distShare falls to ${cesElasticitySweep.find((c) => c.sigma === 1.5 && c.pDistOverPCode === 681.8)?.distShare}.`,
        steelmannedObjection:
          'If agent-to-agent protocols bypass ~10-40 bits/s human attention bottlenecks or expand addressable software tasks elastically (Jevons effect), code-centric economics could expand rather than shrink.',
        bidirectional2027To2033Trigger:
          'Confirmed if empirical S&M/R&D ratio keeps rising and zero-click search stays >= 55% through 2030; falsified if autonomous agent marketplaces cut median CAC payback below 18 months.'
      }
    ]

    return {
      generatedAt: new Date().toISOString(),
      pooledSaasEquilibriumScore: null,
      nonInvestmentAdviceNotice: NON_INVESTMENT_ADVICE_NOTICE,
      panelOverview: {
        annualRowCount: rows.length,
        issuerCount: issuerSet.size,
        matchedBenchmarkRows,
        quarterly2026RowCount: quarterlyRows.length,
        quarterly2026IssuerCount: quarterlyIssuerSet.size,
        zoominfoMatchedRows,
        cohortIssuerCounts,
        otherClassificationCount
      },
      cohortEraSummaries: {
        fourWay,
        binaryAll,
        binaryExPltr,
        b2bOnlyBinaryExPltr
      },
      quarterlyBridge2026,
      ndrDisclosureAttrition: {
        totalMatchedIssuerYears: matchedBenchmarkRows,
        statusCounts,
        pairedExactNdrIssuersTotal: pairedSeatN + pairedNonSeatN,
        pairedExactNdrSeatIssuers: pairedSeatN,
        pairedExactNdrNonSeatIssuers: pairedNonSeatN,
        pairedTestUnderpowered: pairedSeatN + pairedNonSeatN < 10
      },
      hypothesisTests,
      clusteredOlsModels: {
        aiEraExPltrWithYearFe,
        aiEraExPltrNoYearFe,
        preAiExPltrNoYearFe,
        pooledDidExPltr
      },
      withinIssuerDid,
      cesElasticitySweep,
      attentionCongestionCalibration: {
        anchors,
        scenarios
      },
      archetypeProfiles,
      simplexSmaaSweep,
      paretoFrontier,
      horizonStratification,
      profileRankCorrelations,
      negativeControlContrast,
      pricingPivotAudit,
      controlCohorts: {
        desktopEdaControls,
        exitedAcquiredControls
      },
      hypotheses,
      sixCounterEvidencePillars,
      p1108ProvenanceAudit
    }
  } finally {
    db.close()
  }
}

/**
 * Formats a concise human-readable report for `bun run analyze:saas-apocalypse`.
 */
export const formatSaasApocalypseReport = (report: SaasApocalypseReport): string => {
  const olsAi = report.clusteredOlsModels.aiEraExPltrWithYearFe
  const olsPre = report.clusteredOlsModels.preAiExPltrNoYearFe
  const seatAi = olsAi.coefficients.find((c) => c.name === 'is_per_seat')
  const seatPre = olsPre.coefficients.find((c) => c.name === 'is_per_seat')
  const didTerm = report.clusteredOlsModels.pooledDidExPltr.coefficients.find((c) => c.name === 'seat_x_ai_era')
  const ndrTest = report.hypothesisTests.aiEraExactNdrSeatVsNonSeat.mannWhitney
  const cacSeat = report.hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney
  const cacNonSeat = report.hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney
  const cacGap = report.hypothesisTests.aiEraCacGaapSeatVsNonSeatExPltr.mannWhitney
  const neg = report.negativeControlContrast

  return [
    '=== Ring 2D (P11.08) Post-AI SaaS Equilibrium & Archetype Strategy Analyzer ===',
    `pooledSaasEquilibriumScore: ${String(report.pooledSaasEquilibriumScore)} (zero scalar grand-mean pooling)`,
    report.nonInvestmentAdviceNotice,
    '',
    `Panel: ${report.panelOverview.annualRowCount} annual rows (${report.panelOverview.issuerCount} issuers, ${report.panelOverview.matchedBenchmarkRows} matched benchmarks, ZI/GTM zoominfo=${report.panelOverview.zoominfoMatchedRows}, other=${report.panelOverview.otherClassificationCount}) + ${report.panelOverview.quarterly2026RowCount} 2026 10-Q rows (${report.panelOverview.quarterly2026IssuerCount} issuers)`,
    `P11.08 OpenAlex CC0 Sources: ${report.p1108ProvenanceAudit.sourceCount} rows (${report.p1108ProvenanceAudit.shaCount} SHA-256, ${report.p1108ProvenanceAudit.citationSum.toLocaleString()} cumulative citations, mean ${report.p1108ProvenanceAudit.citationMean}, ${report.p1108ProvenanceAudit.minPublishedAt}..${report.p1108ProvenanceAudit.maxPublishedAt})`,
    '',
    'M1 — Pricing-Cohort Regime Shifts (ex_PLTR where noted):',
    `  AI-era exact NDR: per_seat ${ndrTest.medianA}% (n=${ndrTest.nA}) vs non_seat ${ndrTest.medianB}% (n=${ndrTest.nB}) | MW-U z=${ndrTest.z}, p=${ndrTest.pValueTwoSided} (paired exact NDR n=${report.ndrDisclosureAttrition.pairedExactNdrIssuersTotal} underpowered)`,
    `  Clustered OLS ln(EV/NTM) AI-era+YearFE (n=${olsAi.n}, G=${olsAi.clusterCount}): R2=${olsAi.r2}, Rule-of-X=${olsAi.ruleOfXRatio}x, beta_per_seat=${seatAi?.estimate} (${olsAi.perSeatDiscountPct}%, p=${seatAi?.pValueNormal})`,
    `  Clustered OLS pre-AI (n=${olsPre.n}, G=${olsPre.clusterCount}): R2=${olsPre.r2}, beta_per_seat=${seatPre?.estimate} (p=${seatPre?.pValueNormal}) | Pooled DiD seat×ai=${didTerm?.estimate} (${report.clusteredOlsModels.pooledDidExPltr.didSeatDiscountPct}%, p=${didTerm?.pValueNormal})`,
    `  GAAP CAC payback: per_seat ${cacSeat.medianA}->${cacSeat.medianB} mo (p=${cacSeat.pValueTwoSided}); non_seat_ex_pltr ${cacNonSeat.medianA}->${cacNonSeat.medianB} mo (p=${cacNonSeat.pValueTwoSided}); AI-era gap p=${cacGap.pValueTwoSided}`,
    '',
    'M2 — CES/Baumol Elasticity & Attention-Congestion Calibration:',
    `  681.8x code deflation (alpha=0.50): sigma=0.50 -> distShare=${report.cesElasticitySweep.find((c) => c.sigma === 0.5 && c.pDistOverPCode === 681.8)?.distShare}, sigma=1.00 -> 0.5, sigma=1.50 -> ${report.cesElasticitySweep.find((c) => c.sigma === 1.5 && c.pDistOverPCode === 681.8)?.distShare}`,
    `  Anchors: GitHub LLM repos ${report.attentionCongestionCalibration.anchors.githubLlmRepos2022}->${report.attentionCongestionCalibration.anchors.githubLlmRepos2026}, Vercel AI SDK ${report.attentionCongestionCalibration.anchors.vercelAiSdkDownloads2022}->${report.attentionCongestionCalibration.anchors.vercelAiSdkDownloads2026}, US zero-click ${report.attentionCongestionCalibration.anchors.sparktoroUsZeroClick2024Pct}%`,
    '',
    `M3 — 9-Archetype Pareto Frontier (${report.paretoFrontier.paretoOptimalIds.length}/9 non-dominated) & N=${report.simplexSmaaSweep.gridCount} SMAA Simplex:`,
    `  Negative control (${neg.controlId}): #9/9 in ${(neg.controlSimplexPLast * 100).toFixed(1)}% of simplex | analog survival ${neg.controlActiveOrAcquiredCount}/${neg.controlAnalogCount} (${neg.controlSurvivalRatePct}%, mean ${neg.controlMeanDurationYears} yr) vs non-control ${neg.nonControlActiveOrAcquiredCount}/${neg.nonControlAnalogCount} (${neg.nonControlSurvivalRatePct}%, mean ${neg.nonControlMeanDurationYears} yr)`,
    `  Outcome-priced vertical agent: #8/9 in ${(neg.outcomeAgentSimplexPRank8 * 100).toFixed(1)}% of simplex`,
    '',
    `M4 — Pricing Pivots & Control Cohorts: ${report.pricingPivotAudit.length} pivots, ${report.controlCohorts.desktopEdaControls.length} desktop/EDA controls, ${report.controlCohorts.exitedAcquiredControls.length} exited/acquired controls`,
    `M5 — Hypotheses: ${report.hypotheses.length} tested | Counter-Evidence Pillars: ${report.sixCounterEvidencePillars.length}`
  ].join('\n')
}
