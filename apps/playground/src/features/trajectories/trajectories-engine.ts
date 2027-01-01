import type {
  BaselineDivergenceTuple,
  BlockerTuple,
  ClaimAuditTuple,
  CostSpreadTuple,
  DeltaHypePairTuple,
  DiscoveryTierTuple,
  ForecastTuple,
  HoldoutTuple,
  RctChasmTuple,
  RctStudyTuple,
  RegimeForecastTuple,
  SecurityAuditTuple,
  TrajectoriesDicts
} from '@data/builders/trajectories'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

export const DEFAULT_LOG_LOSS_EPS = 1e-6
const EPS = 1e-12

export interface SecurityPillarSpec {
  readonly pillarId: 'p1_cyber' | 'p2_agentic' | 'p3_weights' | 'p4_cbrn' | 'p5_alignment' | 'p6_identity_mil'
  readonly label: string
  readonly shortLabel: string
  readonly stepId: string
  readonly domains: readonly string[]
}

export const SECURITY_PILLARS: readonly SecurityPillarSpec[] = [
  {
    pillarId: 'p1_cyber',
    label: 'P1 Cyber Offense/Defense',
    shortLabel: 'P1 Cyber',
    stepId: 'P4.26',
    domains: ['cyber_offense_defense']
  },
  {
    pillarId: 'p2_agentic',
    label: 'P2 Agentic & Poisoning',
    shortLabel: 'P2 Agentic',
    stepId: 'P4.27',
    domains: ['agentic_prompt_injection', 'data_poisoning_supply_chain']
  },
  {
    pillarId: 'p3_weights',
    label: 'P3 Weight Security',
    shortLabel: 'P3 Weights',
    stepId: 'P4.28',
    domains: ['weight_security_proliferation']
  },
  {
    pillarId: 'p4_cbrn',
    label: 'P4 CBRN Dual-Use Uplift',
    shortLabel: 'P4 CBRN',
    stepId: 'P4.29',
    domains: ['cbrn_dual_use_uplift']
  },
  {
    pillarId: 'p5_alignment',
    label: 'P5 Alignment & AI Control',
    shortLabel: 'P5 Alignment',
    stepId: 'P4.30',
    domains: ['alignment_control_integrity']
  },
  {
    pillarId: 'p6_identity_mil',
    label: 'P6 Identity & Military',
    shortLabel: 'P6 ID/Mil',
    stepId: 'P4.31',
    domains: ['identity_fraud_cognitive_warfare', 'autonomous_military_escalation']
  }
] as const

const DOMAIN_PILLAR_LOOKUP = new Map<string, SecurityPillarSpec['pillarId']>()
for (const p of SECURITY_PILLARS) {
  for (const d of p.domains) {
    DOMAIN_PILLAR_LOOKUP.set(d, p.pillarId)
  }
}

export const domainToPillarId = (domain: string): SecurityPillarSpec['pillarId'] | 'unknown' =>
  DOMAIN_PILLAR_LOOKUP.get(domain) ?? 'unknown'

const pick = (arr: readonly string[], idx: number): string => (idx >= 0 ? (arr[idx] ?? '') : '')

const roundTo = (val: number, digits: number): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

export interface UnpackedBlocker {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly severity: number
  readonly mechanism: string
  readonly bullTrigger: string
  readonly bearTrigger: string
  readonly fieldCount: number
  readonly spofCount: number
  readonly sourceIds: readonly string[]
}

export const unpackBlockers = (rows: readonly BlockerTuple[], dicts: TrajectoriesDicts): UnpackedBlocker[] =>
  rows.map((r) => ({
    id: r[0],
    order: r[1],
    name: r[2],
    ring: r[3],
    severity: r[4],
    mechanism: r[5],
    bullTrigger: r[6],
    bearTrigger: r[7],
    fieldCount: r[8],
    spofCount: r[9],
    sourceIds: r[10].map((idx) => pick(dicts.srcs, idx)).filter((s) => s.length > 0)
  }))

export interface UnpackedRegimeForecast {
  readonly forecastId: string
  readonly forecasterType: string
  readonly resolutionDate: string
  readonly regimeId: string
  readonly probability: number
  readonly low: number | null
  readonly high: number | null
  readonly sourceId: string
}

export const unpackRegimeForecasts = (
  rows: readonly RegimeForecastTuple[],
  dicts: TrajectoriesDicts
): UnpackedRegimeForecast[] =>
  rows.map((r) => ({
    forecastId: r[0],
    forecasterType: r[1],
    resolutionDate: r[2],
    regimeId: r[3],
    probability: r[4],
    low: r[5],
    high: r[6],
    sourceId: pick(dicts.srcs, r[7])
  }))

export interface UnpackedSecurityAudit {
  readonly auditId: string
  readonly domain: string
  readonly pillarId: string
  readonly role: string
  readonly evaluatorName: string
  readonly targetSystem: string
  readonly evaluatedAt: string
  readonly evalFramework: string
  readonly metricName: string
  readonly metricValue: number | null
  readonly metricUnit: string
  readonly baselineValue: number | null
  readonly maturity: string
  readonly incidentConfirmed: boolean
  readonly evidenceTier: string
  readonly shaVerified: boolean
  readonly sourceId: string
  readonly summary: string
}

export const unpackSecurityAudits = (
  rows: readonly SecurityAuditTuple[],
  dicts: TrajectoriesDicts
): UnpackedSecurityAudit[] =>
  rows.map((r) => {
    const domain = pick(dicts.domains, r[1])
    return {
      auditId: r[0],
      domain,
      pillarId: domainToPillarId(domain),
      role: pick(dicts.tags, r[2]),
      evaluatorName: r[3],
      targetSystem: r[4],
      evaluatedAt: r[5],
      evalFramework: pick(dicts.tags, r[6]),
      metricName: r[7],
      metricValue: r[8],
      metricUnit: pick(dicts.units, r[9]),
      baselineValue: r[10],
      maturity: pick(dicts.tags, r[11]),
      incidentConfirmed: r[12] === 1,
      evidenceTier: pick(dicts.tags, r[13]),
      shaVerified: r[14] === 1,
      sourceId: pick(dicts.srcs, r[15]),
      summary: r[16]
    }
  })

export interface UnpackedClaimAudit {
  readonly claimId: string
  readonly issuerOrgId: string
  readonly publishedAt: string
  readonly claimType: string
  readonly auditDimension: string
  readonly verificationStatus: string
  readonly isFrontier39: boolean
  readonly selfValue: number | null
  readonly independentValue: number | null
  readonly hypeDelta: number | null
  readonly metricUnit: string
  readonly resolved: boolean
  readonly evidenceTier: string
  readonly shaVerified: boolean
  readonly sourceId: string
  readonly summary: string
}

export const unpackClaimAudits = (rows: readonly ClaimAuditTuple[], dicts: TrajectoriesDicts): UnpackedClaimAudit[] =>
  rows.map((r) => ({
    claimId: r[0],
    issuerOrgId: pick(dicts.orgs, r[1]),
    publishedAt: r[2],
    claimType: pick(dicts.tags, r[3]),
    auditDimension: pick(dicts.tags, r[4]),
    verificationStatus: pick(dicts.tags, r[5]),
    isFrontier39: r[6] === 1,
    selfValue: r[7],
    independentValue: r[8],
    hypeDelta: r[9],
    metricUnit: pick(dicts.units, r[10]),
    resolved: r[11] === 1,
    evidenceTier: pick(dicts.tags, r[12]),
    shaVerified: r[13] === 1,
    sourceId: pick(dicts.srcs, r[14]),
    summary: r[15]
  }))

export interface UnpackedDeltaHypePair {
  readonly orgId: string
  readonly modelId: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly selfReportedMax: number
  readonly independentAvg: number
  readonly deltaMaxPp: number
  readonly isThirdPartyScaffold: boolean
  readonly sourceId: string
}

export const unpackDeltaHypePairs = (
  rows: readonly DeltaHypePairTuple[],
  dicts: TrajectoriesDicts
): UnpackedDeltaHypePair[] =>
  rows.map((r) => ({
    orgId: pick(dicts.orgs, r[0]),
    modelId: r[1],
    benchmarkId: pick(dicts.evals, r[2]),
    benchmarkVersion: r[3],
    selfReportedMax: r[4],
    independentAvg: r[5],
    deltaMaxPp: r[6],
    isThirdPartyScaffold: r[7] === 1,
    sourceId: pick(dicts.srcs, r[8])
  }))

export interface UnpackedCostSpread {
  readonly orgId: string
  readonly modelId: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly minScore: number
  readonly maxScore: number
  readonly spreadPp: number
  readonly minHarness: string
  readonly maxHarness: string
  readonly minCostUsd: number | null
  readonly maxCostUsd: number | null
  readonly costMultiplierX: number | null
}

export const unpackCostSpread = (rows: readonly CostSpreadTuple[], dicts: TrajectoriesDicts): UnpackedCostSpread[] =>
  rows.map((r) => ({
    orgId: pick(dicts.orgs, r[0]),
    modelId: r[1],
    benchmarkId: pick(dicts.evals, r[2]),
    benchmarkVersion: r[3],
    minScore: r[4],
    maxScore: r[5],
    spreadPp: r[6],
    minHarness: r[7],
    maxHarness: r[8],
    minCostUsd: r[9],
    maxCostUsd: r[10],
    costMultiplierX: r[11]
  }))

export interface UnpackedHoldout {
  readonly transitionId: string
  readonly label: string
  readonly matchedModelCount: number
  readonly meanDeltaPp: number | null
  readonly medianDeltaPp: number | null
  readonly worstDropPp: number | null
  readonly worstModelId: string | null
}

export const unpackHoldout = (rows: readonly HoldoutTuple[]): UnpackedHoldout[] =>
  rows.map((r) => ({
    transitionId: r[0],
    label: r[1],
    matchedModelCount: r[2],
    meanDeltaPp: r[3],
    medianDeltaPp: r[4],
    worstDropPp: r[5],
    worstModelId: r[6]
  }))

export interface UnpackedRctStudy {
  readonly studyId: string
  readonly title: string
  readonly domainPillar: string
  readonly studyDesign: string
  readonly noveltyTier: string
  readonly verificationStatus: string
  readonly fieldName: string
  readonly sampleSizeN: number | null
  readonly measuredEffectPct: number | null
  readonly perceivedEffectPct: number | null
  readonly perceptionRealityGapPp: number | null
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly ciCrossesZero: number | null
  readonly publishedAt: string
  readonly evidenceTier: string
  readonly sourceId: string
  readonly outcomeMetric: string
}

export const unpackRctStudies = (rows: readonly RctStudyTuple[], dicts: TrajectoriesDicts): UnpackedRctStudy[] =>
  rows.map((r) => ({
    studyId: r[0],
    title: r[1],
    domainPillar: pick(dicts.domains, r[2]),
    studyDesign: pick(dicts.tags, r[3]),
    noveltyTier: pick(dicts.tags, r[4]),
    verificationStatus: pick(dicts.tags, r[5]),
    fieldName: r[6],
    sampleSizeN: r[7],
    measuredEffectPct: r[8],
    perceivedEffectPct: r[9],
    perceptionRealityGapPp: r[10],
    ciLow: r[11],
    ciHigh: r[12],
    ciCrossesZero: r[13],
    publishedAt: r[14],
    evidenceTier: pick(dicts.tags, r[15]),
    sourceId: pick(dicts.srcs, r[16]),
    outcomeMetric: r[17]
  }))

export interface UnpackedRctChasm {
  readonly benchmarkId: string
  readonly benchmarkName: string
  readonly saturationStatus: string
  readonly maxScore: number | null
  readonly humanBaseline: number | null
  readonly evalObsCount: number
  readonly pairedPillar: string
  readonly anchorSummary: string
}

export const unpackRctChasm = (rows: readonly RctChasmTuple[]): UnpackedRctChasm[] =>
  rows.map((r) => ({
    benchmarkId: r[0],
    benchmarkName: r[1],
    saturationStatus: r[2],
    maxScore: r[3],
    humanBaseline: r[4],
    evalObsCount: r[5],
    pairedPillar: r[6],
    anchorSummary: r[7]
  }))

export interface UnpackedDiscoveryTier {
  readonly noveltyTier: string
  readonly total: number
  readonly verifiedIndependent: number
  readonly verifiedAuthorLab: number
  readonly inSilicoOnly: number
  readonly disputedOrPartial: number
}

export const unpackDiscoveryTiers = (rows: readonly DiscoveryTierTuple[]): UnpackedDiscoveryTier[] =>
  rows.map((r) => ({
    noveltyTier: r[0],
    total: r[1],
    verifiedIndependent: r[2],
    verifiedAuthorLab: r[3],
    inSilicoOnly: r[4],
    disputedOrPartial: r[5]
  }))

export interface UnpackedForecast {
  readonly forecastId: string
  readonly clusterId: string
  readonly forecasterType: string
  readonly forecastDomain: string
  readonly horizonBucket: string
  readonly resolutionDate: string
  readonly probability: number
  readonly low: number | null
  readonly high: number | null
  readonly outcomeResolved: 0 | 1 | null
  readonly brierScore: number | null
  readonly logLoss: number | null
  readonly evidenceTier: string
  readonly issuerOrgId: string
  readonly shaVerified: boolean
  readonly sourceId: string
  readonly questionText: string
  readonly threshold: string
}

export const unpackForecasts = (rows: readonly ForecastTuple[], dicts: TrajectoriesDicts): UnpackedForecast[] =>
  rows.map((r) => ({
    forecastId: r[0],
    clusterId: r[1],
    forecasterType: pick(dicts.tags, r[2]),
    forecastDomain: pick(dicts.domains, r[3]),
    horizonBucket: pick(dicts.tags, r[4]),
    resolutionDate: r[5],
    probability: r[6],
    low: r[7],
    high: r[8],
    outcomeResolved: r[9],
    brierScore: r[10],
    logLoss: r[11],
    evidenceTier: pick(dicts.tags, r[12]),
    issuerOrgId: pick(dicts.orgs, r[13]),
    shaVerified: r[14] === 1,
    sourceId: pick(dicts.srcs, r[15]),
    questionText: r[16],
    threshold: r[17]
  }))

export interface UnpackedBaselineDivergence {
  readonly clusterId: string
  readonly forecastDomain: string
  readonly horizonBucket: string
  readonly preregisteredForecastId: string
  readonly preregisteredProb: number
  readonly baselineForecastId: string
  readonly baselineForecasterType: string
  readonly baselineIssuerOrgId: string
  readonly baselineProb: number
  readonly baselineResolved: boolean
  readonly deltaPreregMinusBaseline: number
}

export const unpackBaselineDivergences = (
  rows: readonly BaselineDivergenceTuple[],
  dicts: TrajectoriesDicts
): UnpackedBaselineDivergence[] =>
  rows.map((r) => ({
    clusterId: r[0],
    forecastDomain: pick(dicts.domains, r[1]),
    horizonBucket: pick(dicts.tags, r[2]),
    preregisteredForecastId: r[3],
    preregisteredProb: r[4],
    baselineForecastId: r[5],
    baselineForecasterType: pick(dicts.tags, r[6]),
    baselineIssuerOrgId: pick(dicts.orgs, r[7]),
    baselineProb: r[8],
    baselineResolved: r[9] === 1,
    deltaPreregMinusBaseline: r[10]
  }))

/** Exact parity with `packages/cli/src/agentic-security.ts`. */
export const computeCompoundingHijack = (
  singleStepAsr: number,
  exposures: number
): { readonly prob: number; readonly pct: number } => {
  if (!Number.isFinite(singleStepAsr) || singleStepAsr < 0 || singleStepAsr > 1) {
    throw new Error(`singleStepAsr must lie in [0, 1]; got ${singleStepAsr}`)
  }
  if (!Number.isInteger(exposures) || exposures < 1) {
    throw new Error(`exposures must be an integer >= 1; got ${exposures}`)
  }
  const prob = 1 - (1 - singleStepAsr) ** exposures
  return { prob: roundTo(prob, 6), pct: roundTo(prob * 100, 4) }
}

export const computeMaxPerStepAsr = (
  riskBudget: number,
  exposures: number
): { readonly maxAsr: number; readonly maxAsrPct: number } => {
  if (!Number.isFinite(riskBudget) || riskBudget <= 0 || riskBudget >= 1) {
    throw new Error(`riskBudget must lie in (0, 1); got ${riskBudget}`)
  }
  if (!Number.isInteger(exposures) || exposures < 1) {
    throw new Error(`exposures must be an integer >= 1; got ${exposures}`)
  }
  const pStar = 1 - (1 - riskBudget) ** (1 / exposures)
  return { maxAsr: roundTo(pStar, 6), maxAsrPct: roundTo(pStar * 100, 4) }
}

/** Exact parity with `packages/cli/src/alignment-control.ts`. */
export const computeCotAuditBudget = (
  baseMonitorRecall: number,
  cotOpacityFraction: number,
  targetMaxMissRate: number
): {
  readonly effectiveMonitorRecall: number
  readonly baselineMissRate: number
  readonly degradedMissRate: number
  readonly baselineAuditFractionB0: number
  readonly requiredAuditFractionBStar: number
} => {
  if (!Number.isFinite(baseMonitorRecall) || baseMonitorRecall < 0 || baseMonitorRecall > 1) {
    throw new Error(`baseMonitorRecall must lie in [0, 1]; got ${baseMonitorRecall}`)
  }
  if (!Number.isFinite(cotOpacityFraction) || cotOpacityFraction < 0 || cotOpacityFraction > 1) {
    throw new Error(`cotOpacityFraction must lie in [0, 1]; got ${cotOpacityFraction}`)
  }
  if (!Number.isFinite(targetMaxMissRate) || targetMaxMissRate <= 0 || targetMaxMissRate > 1) {
    throw new Error(`targetMaxMissRate must lie in (0, 1]; got ${targetMaxMissRate}`)
  }
  const effectiveMonitorRecall = baseMonitorRecall * (1 - cotOpacityFraction)
  const baselineMissRate = 1 - baseMonitorRecall
  const degradedMissRate = 1 - effectiveMonitorRecall
  const baselineAuditFractionB0 =
    baselineMissRate <= targetMaxMissRate + EPS ? 0 : Math.min(1, 1 - targetMaxMissRate / baselineMissRate)
  const requiredAuditFractionBStar =
    degradedMissRate <= targetMaxMissRate + EPS ? 0 : Math.min(1, 1 - targetMaxMissRate / degradedMissRate)
  return {
    effectiveMonitorRecall: roundTo(effectiveMonitorRecall, 4),
    baselineMissRate: roundTo(baselineMissRate, 4),
    degradedMissRate: roundTo(degradedMissRate, 4),
    baselineAuditFractionB0: roundTo(baselineAuditFractionB0, 4),
    requiredAuditFractionBStar: roundTo(requiredAuditFractionBStar, 4)
  }
}

/** Exact parity with `packages/cli/src/cbrn-uplift.ts`. */
export const computeSynthesisLeakage = (
  marketCoveragePct: number,
  paraphraseEvasionPct: number,
  benchtopUnscreenedSharePct: number
): {
  readonly benchtopLeakagePct: number
  readonly providerGapLeakagePct: number
  readonly paraphraseEvasionLeakagePct: number
  readonly effectiveScreenedCapturePct: number
  readonly totalResidualUnscreenedPct: number
} => {
  for (const [name, v] of [
    ['marketCoveragePct', marketCoveragePct],
    ['paraphraseEvasionPct', paraphraseEvasionPct],
    ['benchtopUnscreenedSharePct', benchtopUnscreenedSharePct]
  ] as const) {
    if (!Number.isFinite(v) || v < 0 || v > 100) {
      throw new Error(`${name} must lie in [0, 100]; got ${v}`)
    }
  }
  const benchtopFrac = benchtopUnscreenedSharePct / 100
  const centralizedFrac = 1 - benchtopFrac
  const covFrac = marketCoveragePct / 100
  const evasionFrac = paraphraseEvasionPct / 100
  const benchtopLeakage = benchtopFrac
  const providerGapLeakage = centralizedFrac * (1 - covFrac)
  const paraphraseEvasionLeakage = centralizedFrac * covFrac * evasionFrac
  const effectiveScreenedCapture = centralizedFrac * covFrac * (1 - evasionFrac)
  const totalResidual = benchtopLeakage + providerGapLeakage + paraphraseEvasionLeakage
  return {
    benchtopLeakagePct: roundTo(benchtopLeakage * 100, 2),
    providerGapLeakagePct: roundTo(providerGapLeakage * 100, 2),
    paraphraseEvasionLeakagePct: roundTo(paraphraseEvasionLeakage * 100, 2),
    effectiveScreenedCapturePct: roundTo(effectiveScreenedCapture * 100, 2),
    totalResidualUnscreenedPct: roundTo(totalResidual * 100, 2)
  }
}

/** Exact parity with `packages/cli/src/forecast-scorer.ts`. */
export const computeBrierScore = (p: number, y: 0 | 1): number => (p - y) * (p - y)

export const computeLogLoss = (p: number, y: 0 | 1, eps: number = DEFAULT_LOG_LOSS_EPS): number => {
  const pClip = Math.min(1 - eps, Math.max(eps, p))
  return -(y * Math.log(pClip) + (1 - y) * Math.log(1 - pClip))
}

export const computeBrierSkillScore = (meanBrier: number, baseRate: number): number | null => {
  if (!Number.isFinite(meanBrier) || !Number.isFinite(baseRate)) return null
  const refBrier = baseRate * (1 - baseRate)
  if (refBrier <= EPS) return null
  return 1 - meanBrier / refBrier
}

export const computeSensitivityRow = (
  outcome: 0 | 1,
  baseRate: number,
  probs: readonly number[] = [0.7, 0.8, 0.9]
): readonly {
  readonly p: number
  readonly brier: number
  readonly logLoss: number
  readonly bss: number | null
}[] =>
  probs.map((p) => {
    const brier = computeBrierScore(p, outcome)
    const bss = computeBrierSkillScore(brier, baseRate)
    return {
      p,
      brier: roundTo(brier, 6),
      logLoss: roundTo(computeLogLoss(p, outcome), 6),
      bss: bss !== null ? roundTo(bss, 4) : null
    }
  })

export const humanizeToken = (raw: string): string => raw.replaceAll('_', ' ').replaceAll('-', ' ')

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const filterBlockers = (rows: readonly UnpackedBlocker[], query: string, ring: string): UnpackedBlocker[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (ring !== 'all' && r.ring !== ring) return false
    if (!q) return true
    return (
      r.id.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.mechanism.toLowerCase().includes(q) ||
      r.bullTrigger.toLowerCase().includes(q) ||
      r.bearTrigger.toLowerCase().includes(q)
    )
  })
}

export const filterSecurityAudits = (
  rows: readonly UnpackedSecurityAudit[],
  query: string,
  pillar: string,
  onlyIncidents = false
): UnpackedSecurityAudit[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (pillar !== 'all' && r.pillarId !== pillar && r.domain !== pillar) return false
    if (onlyIncidents && !r.incidentConfirmed) return false
    if (!q) return true
    return (
      r.auditId.toLowerCase().includes(q) ||
      r.domain.toLowerCase().includes(q) ||
      r.evaluatorName.toLowerCase().includes(q) ||
      r.targetSystem.toLowerCase().includes(q) ||
      r.metricName.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q)
    )
  })
}

export const filterClaimAudits = (
  rows: readonly UnpackedClaimAudit[],
  query: string,
  cohort: string,
  status = 'all'
): UnpackedClaimAudit[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (cohort === 'frontier39' && !r.isFrontier39) return false
    if (cohort === 'robotics9' && r.isFrontier39) return false
    if (status !== 'all' && r.verificationStatus !== status) return false
    if (!q) return true
    return (
      r.claimId.toLowerCase().includes(q) ||
      r.issuerOrgId.toLowerCase().includes(q) ||
      r.claimType.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q)
    )
  })
}

export const filterRctStudies = (
  rows: readonly UnpackedRctStudy[],
  query: string,
  pillar: string
): UnpackedRctStudy[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (pillar !== 'all' && r.domainPillar !== pillar) return false
    if (!q) return true
    return (
      r.studyId.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.fieldName.toLowerCase().includes(q) ||
      r.outcomeMetric.toLowerCase().includes(q)
    )
  })
}

export const filterForecasts = (
  rows: readonly UnpackedForecast[],
  query: string,
  domain: string,
  horizonMode = 'all'
): UnpackedForecast[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (domain !== 'all' && r.forecastDomain !== domain) return false
    if (horizonMode === 'resolved' && r.outcomeResolved === null) return false
    if (horizonMode === 'prospective' && r.outcomeResolved !== null) return false
    if (horizonMode === 'preregistered' && r.forecasterType !== 'ai_research_preregistered') return false
    if (!q) return true
    return (
      r.forecastId.toLowerCase().includes(q) ||
      r.clusterId.toLowerCase().includes(q) ||
      r.forecastDomain.toLowerCase().includes(q) ||
      r.questionText.toLowerCase().includes(q) ||
      r.issuerOrgId.toLowerCase().includes(q)
    )
  })
}

export const buildBlockersCsvRows = (rows: readonly UnpackedBlocker[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    order: r.order,
    id: r.id,
    name: r.name,
    ring: r.ring,
    severity_1_5: r.severity,
    fields: r.fieldCount,
    spofs: r.spofCount,
    bull_falsification_trigger: r.bullTrigger,
    bear_confirmation_trigger: r.bearTrigger
  }))

export const buildSecurityCsvRows = (rows: readonly UnpackedSecurityAudit[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    audit_id: r.auditId,
    pillar: r.pillarId,
    domain: r.domain,
    role: r.role,
    target_system: r.targetSystem,
    evaluated_at: r.evaluatedAt,
    metric: r.metricName,
    value: r.metricValue,
    unit: r.metricUnit,
    baseline: r.baselineValue,
    maturity: r.maturity,
    real_world_incident: r.incidentConfirmed,
    sha_verified: r.shaVerified,
    source_id: r.sourceId
  }))

export const buildClaimsCsvRows = (rows: readonly UnpackedClaimAudit[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    claim_id: r.claimId,
    issuer_org: r.issuerOrgId,
    published_at: r.publishedAt,
    cohort: r.isFrontier39 ? 'frontier39' : 'robotics9',
    claim_type: r.claimType,
    status: r.verificationStatus,
    self_value: r.selfValue,
    independent_value: r.independentValue,
    hype_delta: r.hypeDelta,
    unit: r.metricUnit,
    sha_verified: r.shaVerified,
    source_id: r.sourceId
  }))

export const buildRctsCsvRows = (rows: readonly UnpackedRctStudy[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    study_id: r.studyId,
    pillar: r.domainPillar,
    design: r.studyDesign,
    novelty_tier: r.noveltyTier,
    field: r.fieldName,
    sample_n: r.sampleSizeN,
    measured_pct: r.measuredEffectPct,
    perceived_pct: r.perceivedEffectPct,
    gap_pp: r.perceptionRealityGapPp,
    published_at: r.publishedAt,
    source_id: r.sourceId
  }))

export const buildForecastsCsvRows = (rows: readonly UnpackedForecast[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    forecast_id: r.forecastId,
    cluster_id: r.clusterId,
    forecaster_type: r.forecasterType,
    domain: r.forecastDomain,
    horizon_bucket: r.horizonBucket,
    resolution_date: r.resolutionDate,
    probability: r.probability,
    low: r.low,
    high: r.high,
    outcome_resolved: r.outcomeResolved,
    brier_score: r.brierScore,
    log_loss: r.logLoss,
    sha_verified: r.shaVerified,
    source_id: r.sourceId
  }))
