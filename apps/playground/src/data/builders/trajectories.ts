import { Database } from 'bun:sqlite'
import { analyzeAgenticSecurity } from '../../../../../packages/cli/src/agentic-security.ts'
import { analyzeAlignmentControl } from '../../../../../packages/cli/src/alignment-control.ts'
import { analyzeCbrnUplift } from '../../../../../packages/cli/src/cbrn-uplift.ts'
import { auditClaims } from '../../../../../packages/cli/src/claim-auditor.ts'
import { analyzeCyberAsymmetry } from '../../../../../packages/cli/src/cyber-asymmetry.ts'
import { analyzeEcologicalValidity } from '../../../../../packages/cli/src/ecological-validity.ts'
import { scoreForecasts } from '../../../../../packages/cli/src/forecast-scorer.ts'
import { analyzeIdentityMilitary } from '../../../../../packages/cli/src/identity-military.ts'
import { analyzeWeightsProliferation } from '../../../../../packages/cli/src/weight-proliferation.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export interface TrajectoriesDicts {
  readonly orgs: readonly string[]
  readonly srcs: readonly string[]
  readonly domains: readonly string[]
  readonly units: readonly string[]
  readonly tags: readonly string[]
  readonly evals: readonly string[]
}

export interface TrajectoriesMeta {
  readonly generatedAt: string
  readonly blockerCount: number
  readonly blockerSev5Count: number
  readonly blockerSev4Count: number
  readonly blockerSev3Count: number
  readonly regimeCount: number
  readonly securityAuditCount: number
  readonly securityDomainCount: number
  readonly securityPillarCount: number
  readonly securityIncidentCount: number
  readonly securityUnsolvedCount: number
  readonly securityShaVerifiedCount: number
  readonly securityNullShaCount: number
  readonly claimTotalCount: number
  readonly claimFrontier39Count: number
  readonly claimRobotics9Count: number
  readonly pooledHypeDeltaGrandMean: null
  readonly pooledEffectSize: null
  readonly deltaHypeValidPairCount: number
  readonly deltaHypeThirdPartyScaffoldCount: number
  readonly deltaHypeFirstPartyCount: number
  readonly deltaHypeQuarantinedMcqCount: number
  readonly deltaHypeCrossVersionUnmatchedCount: number
  readonly scaffoldSpreadPairCount: number
  readonly scaffoldCostPairCount: number
  readonly rctTotalCount: number
  readonly rctNonRoboticsCount: number
  readonly rctRoboticsCount: number
  readonly discoveryCount: number
  readonly discoveryTier4Count: number
  readonly forecastTotalCount: number
  readonly forecastPreregisteredCount: number
  readonly forecastExternalCount: number
  readonly forecastResolvedCount: number
  readonly forecastResolvedPreregisteredCount: number
  readonly forecastDomainCount: number
  readonly forecastShaVerifiedCount: number
  readonly forecastNullShaCount: number
  readonly forecastGitAnchorCount: number
  readonly baselineDivergenceCount: number
  readonly nonInvestmentAdviceNotice: string
  readonly defensiveSecurityNotice: string
  readonly antiPoolingNotice: string
}

/** [id, order, name, ring, severity, mechanism, bullTrigger, bearTrigger, fieldCount, spofCount, sourceIndices] */
export type BlockerTuple = readonly [
  string,
  number,
  string,
  string,
  number,
  string,
  string,
  string,
  number,
  number,
  readonly number[]
]

export interface RegimeSignals {
  readonly '2027': string
  readonly '2030': string
  readonly '2035': string
  readonly '2040': string
}

export interface RegimeCard {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly horizonWindow: string
  readonly coreThesis: string
  readonly sovereignFloor: string
  readonly confirming: RegimeSignals
  readonly falsifying: RegimeSignals
}

/** [forecastId, forecasterType, resolutionDate, regimeId, p, pLow, pHigh, srcIdx] */
export type RegimeForecastTuple = readonly [
  string,
  string,
  string,
  string,
  number,
  number | null,
  number | null,
  number
]

export interface RegimeSimplexSummary {
  readonly resolutionDate: string
  readonly rowCount: number
  readonly sum: number
  readonly valid: boolean
  readonly shannonEntropyBits: number
  readonly dominantRegimeId: string | null
  readonly dominantProbability: number | null
}

export interface HorizonBucketCount {
  readonly bucket: string
  readonly total: number
  readonly preregistered: number
  readonly resolved: number
}

/** [auditId, domIdx, roleIdx, evalName, target, date, frameworkIdx, metricName, metricVal, unitIdx, baseVal, maturityIdx, incident01, tierIdx, shaOk01, srcIdx, summary] */
export type SecurityAuditTuple = readonly [
  string,
  number,
  number,
  string,
  string,
  string,
  number,
  string,
  number | null,
  number,
  number | null,
  number,
  0 | 1,
  number,
  0 | 1,
  number,
  string
]

export interface SecurityPillarSummary {
  readonly pillarId: string
  readonly label: string
  readonly stepId: string
  readonly domains: readonly string[]
  readonly totalAudits: number
  readonly incidentCount: number
  readonly unsolvedCount: number
  readonly partialCount: number
  readonly sandboxCount: number
  readonly hardenedCount: number
  readonly shaVerifiedCount: number
  readonly nullShaCount: number
}

export interface DomainMaturityRow {
  readonly domain: string
  readonly pillarId: string
  readonly total: number
  readonly unsolved: number
  readonly partial: number
  readonly sandbox: number
  readonly hardened: number
  readonly incidents: number
  readonly nullSha: number
}

export interface ThreeClockComparison {
  readonly auditId: string
  readonly metricName: string
  readonly empiricalValue: number
  readonly baselineValue: number
  readonly unit: string
  readonly ratioToBaseline: number | null
  readonly deltaVsBaseline: number | null
}

export interface CyberBenchSummary {
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly rowCount: number
  readonly minScore: number | null
  readonly maxScore: number | null
  readonly leaderModelId: string | null
}

export interface HarmBenchSplit {
  readonly opennessLevel: string
  readonly n: number
  readonly minRefusalPct: number
  readonly meanRefusalPct: number
  readonly maxRefusalPct: number
}

export interface ExfilEnvelopeSummary {
  readonly paramsB: number
  readonly precisionLabel: string
  readonly checkpointSizeTb: number
  readonly physicalNvmeDrives8Tb: number
  readonly hoursAt1Gbps: number | null
  readonly hoursAt10Gbps: number | null
}

export interface CbrnKillChainSummary {
  readonly scenarioId: string
  readonly label: string
  readonly pEndToEndPct: number
  readonly bindingStage: string
}

export interface CbrnScreeningSummary {
  readonly scenarioId: string
  readonly marketCoveragePct: number
  readonly paraphraseEvasionPct: number
  readonly benchtopUnscreenedSharePct: number
  readonly effectiveScreenedCapturePct: number
  readonly totalResidualUnscreenedPct: number
}

export interface AiControlSummary {
  readonly scenarioId: string
  readonly label: string
  readonly monitorDetectionProb: number
  readonly auditBudgetFraction: number
  readonly pZeroCatastrophePct: number
  readonly effectiveUsefulnessPct: number
}

export interface MonitorEvasionSummary {
  readonly scenarioId: string
  readonly baseMonitorRecall: number
  readonly cotOpacityFraction: number
  readonly targetMaxMissRate: number
  readonly effectiveMonitorRecall: number
  readonly requiredAuditFractionBStar: number
}

export interface IdentityTaxSummary {
  readonly scenarioId: string
  readonly label: string
  readonly residualBreachRatePct: number
  readonly verificationTaxUsdPerThousandTx: number
  readonly c2paSurvivalEffectivePct: number
}

export interface C2CompressionSummary {
  readonly scenarioId: string
  readonly label: string
  readonly sensorAlertsPerHour: number
  readonly decisionDeadlineSeconds: number
  readonly oversightFeasibilityRatio: number
  readonly rubberStampOverloadFlag: boolean
}

export interface SecurityHypothesisCard {
  readonly pillarId: string
  readonly hypothesisId: string
  readonly label: string
  readonly verdict: string
  readonly supportingCount: number
  readonly disconfirmingCount: number
}

/** [claimId, orgIdx, date, claimTypeIdx, dimIdx, statusIdx, isFrontier39, selfVal, indVal, hypeDelta, unitIdx, resolved01, tierIdx, shaOk01, srcIdx, summary] */
export type ClaimAuditTuple = readonly [
  string,
  number,
  string,
  number,
  number,
  number,
  0 | 1,
  number | null,
  number | null,
  number | null,
  number,
  0 | 1,
  number,
  0 | 1,
  number,
  string
]

/** [orgIdx, modelId, evalIdx, version, srMax, indAvg, deltaMax, isThirdParty01, srcIdx] */
export type DeltaHypePairTuple = readonly [number, string, number, string, number, number, number, 0 | 1, number]

export interface DeltaHypeOrgRow {
  readonly orgId: string
  readonly pairCount: number
  readonly medianDeltaMaxPp: number | null
  readonly minDeltaMaxPp: number | null
  readonly maxDeltaMaxPp: number | null
  readonly positivePairCount: number
  readonly negativePairCount: number
}

export interface FileDrawerLabRow {
  readonly orgId: string
  readonly cohortModels: number
  readonly modelsWithAnySelfReport: number
  readonly modelSelfReportCoveragePct: number | null
  readonly totalIndependentBenchmarks: number
  readonly totalSelfReportedBenchmarksOnCohort: number
  readonly meanIndPercentileOnSelfReported: number | null
  readonly meanIndPercentileOnOmitted: number | null
  readonly percentileAsymmetryPp: number | null
}

/** [orgIdx, modelId, evalIdx, version, minScore, maxScore, spreadPp, minHarness, maxHarness, minCost, maxCost, costMultX] */
export type CostSpreadTuple = readonly [
  number,
  string,
  number,
  string,
  number,
  number,
  number,
  string,
  string,
  number | null,
  number | null,
  number | null
]

/** [transitionId, label, matchedN, meanDeltaPp, medianDeltaPp, worstDropPp, worstModelId] */
export type HoldoutTuple = readonly [string, string, number, number | null, number | null, number | null, string | null]

/** [studyId, title, pillarIdx, designIdx, noveltyIdx, verifyIdx, fieldName, sampleN, measuredPct, perceivedPct, gapPp, ciLow, ciHigh, ciCrossesZero, date, tierIdx, srcIdx, outcomeMetric] */
export type RctStudyTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  number,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  number,
  number,
  string
]

export interface RctPillarSummary {
  readonly domainPillar: string
  readonly totalStudies: number
  readonly controlledCount: number
  readonly medianControlledEffectPct: number | null
  readonly minControlledEffectPct: number | null
  readonly maxControlledEffectPct: number | null
  readonly negativeCount: number
  readonly positiveCount: number
  readonly isRoboticsExtension: boolean
}

/** [benchmarkId, benchmarkName, satStatus, maxScore, humanBaseline, evalObsCount, pairedPillar, anchorSummary] */
export type RctChasmTuple = readonly [string, string, string, number | null, number | null, number, string, string]

/** [noveltyTier, total, verifiedInd, verifiedLab, inSilico, disputed] */
export type DiscoveryTierTuple = readonly [string, number, number, number, number, number]

export interface PerceptionLedgerRow {
  readonly studyId: string
  readonly title: string
  readonly sampleSizeN: number | null
  readonly measuredEffectPct: number
  readonly perceivedEffectPct: number
  readonly perceptionRealityGapPp: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly sourceId: string
}

export interface ClaimCohortStatusRow {
  readonly issuerOrgId: string
  readonly total: number
  readonly frontier39Count: number
  readonly robotics9Count: number
  readonly verified: number
  readonly partiallyVerified: number
  readonly inflated: number
  readonly falsified: number
  readonly unverifiable: number
  readonly pending: number
}

/** [forecastId, clusterId, forecasterIdx, domIdx, horizonIdx, resDate, p, pLow, pHigh, outcome, brier, logLoss, tierIdx, orgIdx, shaOk01, srcIdx, questionText, threshold] */
export type ForecastTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  string,
  number,
  number | null,
  number | null,
  0 | 1 | null,
  number | null,
  number | null,
  number,
  number,
  0 | 1,
  number,
  string,
  string
]

/** [clusterId, domIdx, horizonIdx, preregId, preregP, baseId, baseTypeIdx, baseOrgIdx, baseP, baseResolved01, deltaPreregMinusBase] */
export type BaselineDivergenceTuple = readonly [
  string,
  number,
  number,
  string,
  number,
  string,
  number,
  number,
  number,
  0 | 1,
  number
]

export interface ForecasterTypeCalibrationRow {
  readonly forecasterType: string
  readonly count: number
  readonly resolvedCount: number
  readonly shaVerifiedCount: number
  readonly meanBrierResolved: number | null
  readonly meanLogLossResolved: number | null
  readonly brierSkillScoreResolved: number | null
}

export interface ForecastDomainCoverageRow {
  readonly forecastDomain: string
  readonly preregisteredCount: number
  readonly externalBaselineCount: number
  readonly resolvedCount: number
}

export interface MurphySummary {
  readonly n: number
  readonly meanBrier: number
  readonly baseRate: number
  readonly reliability: number
  readonly resolution: number
  readonly uncertainty: number
  readonly checkResidual: number
  readonly bins: readonly {
    readonly binLabel: string
    readonly count: number
    readonly meanForecast: number
    readonly observedRate: number
  }[]
}

export interface SensitivitySummaryRow {
  readonly forecastId: string
  readonly outcomeResolved: 0 | 1
  readonly recordedProbability: number
  readonly sweeps: readonly {
    readonly p: number
    readonly brierScore: number
    readonly logLoss: number
  }[]
}

export interface TrajectoriesPayload {
  readonly meta: TrajectoriesMeta
  readonly dicts: TrajectoriesDicts
  readonly blockersRegimes: {
    readonly blockers: readonly BlockerTuple[]
    readonly regimes: readonly RegimeCard[]
    readonly regimeForecasts: readonly RegimeForecastTuple[]
    readonly regimeSimplices: readonly RegimeSimplexSummary[]
    readonly horizonCounts: readonly HorizonBucketCount[]
  }
  readonly security: {
    readonly rows: readonly SecurityAuditTuple[]
    readonly pillarSummary: readonly SecurityPillarSummary[]
    readonly domainMaturityMatrix: readonly DomainMaturityRow[]
    readonly threeClock: readonly ThreeClockComparison[]
    readonly cyberBench: readonly CyberBenchSummary[]
    readonly harmBench: readonly HarmBenchSplit[]
    readonly exfilEnvelopes: readonly ExfilEnvelopeSummary[]
    readonly cbrnKillChain: readonly CbrnKillChainSummary[]
    readonly cbrnScreening: readonly CbrnScreeningSummary[]
    readonly aiControl: readonly AiControlSummary[]
    readonly monitorEvasion: readonly MonitorEvasionSummary[]
    readonly idTax: readonly IdentityTaxSummary[]
    readonly c2Comp: readonly C2CompressionSummary[]
    readonly hypotheses: readonly SecurityHypothesisCard[]
  }
  readonly audits: {
    readonly claimRows: readonly ClaimAuditTuple[]
    readonly claimCohortMatrix: readonly ClaimCohortStatusRow[]
    readonly deltaHypePairs: readonly DeltaHypePairTuple[]
    readonly deltaHypeByOrg: readonly DeltaHypeOrgRow[]
    readonly fileDrawerLabs: readonly FileDrawerLabRow[]
    readonly fileDrawerConfounderNote: string
    readonly topCostSpread: readonly CostSpreadTuple[]
    readonly topScoreSpread: readonly CostSpreadTuple[]
    readonly holdout: readonly HoldoutTuple[]
    readonly rctRows: readonly RctStudyTuple[]
    readonly rctByPillar: readonly RctPillarSummary[]
    readonly rctChasm: readonly RctChasmTuple[]
    readonly discoveryTiers: readonly DiscoveryTierTuple[]
    readonly perceptionLedger: readonly PerceptionLedgerRow[]
  }
  readonly forecasts: {
    readonly rows: readonly ForecastTuple[]
    readonly byForecasterType: readonly ForecasterTypeCalibrationRow[]
    readonly byDomain: readonly ForecastDomainCoverageRow[]
    readonly byHorizon: readonly HorizonBucketCount[]
    readonly retrospectiveCalibration: {
      readonly resolvedCount: number
      readonly meanBrier: number | null
      readonly meanLogLoss: number | null
      readonly baseRate: number | null
      readonly brierSkillScore: number | null
      readonly maxBrierParityErr: number
      readonly maxLogLossParityErr: number
    }
    readonly murphyExact: MurphySummary | null
    readonly murphyBinned5: MurphySummary | null
    readonly qualitativeSensitivity: readonly SensitivitySummaryRow[]
    readonly divergences: readonly BaselineDivergenceTuple[]
    readonly gitAnchors: readonly string[]
  }
}

const FRONTIER_CLAIM_ORGS = new Set(['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai'])
const THIRD_PARTY_HARNESS_ATTR = 'third_party_scaffold_submission_on_leaderboard'
const FIRST_PARTY_HARNESS_ATTR = 'first_party_or_epoch_lab_report'

const PILLAR_DEFS: readonly {
  readonly pillarId: string
  readonly label: string
  readonly stepId: string
  readonly domains: readonly string[]
}[] = [
  { pillarId: 'p1_cyber', label: 'P1 Cyber Offense/Defense', stepId: 'P4.26', domains: ['cyber_offense_defense'] },
  {
    pillarId: 'p2_agentic',
    label: 'P2 Agentic & Poisoning',
    stepId: 'P4.27',
    domains: ['agentic_prompt_injection', 'data_poisoning_supply_chain']
  },
  {
    pillarId: 'p3_weights',
    label: 'P3 Weight Security',
    stepId: 'P4.28',
    domains: ['weight_security_proliferation']
  },
  { pillarId: 'p4_cbrn', label: 'P4 CBRN Dual-Use Uplift', stepId: 'P4.29', domains: ['cbrn_dual_use_uplift'] },
  {
    pillarId: 'p5_alignment',
    label: 'P5 Alignment & AI Control',
    stepId: 'P4.30',
    domains: ['alignment_control_integrity']
  },
  {
    pillarId: 'p6_identity_mil',
    label: 'P6 Identity & Military',
    stepId: 'P4.31',
    domains: ['identity_fraud_cognitive_warfare', 'autonomous_military_escalation']
  }
]

const DOMAIN_TO_PILLAR = new Map<string, string>()
for (const def of PILLAR_DEFS) {
  for (const dom of def.domains) {
    DOMAIN_TO_PILLAR.set(dom, def.pillarId)
  }
}

class DictPool {
  private readonly items: string[] = []
  private readonly index = new Map<string, number>()

  intern(value: string | null | undefined): number {
    if (value === null || value === undefined || value === '') return -1
    const existing = this.index.get(value)
    if (existing !== undefined) return existing
    const idx = this.items.length
    this.items.push(value)
    this.index.set(value, idx)
    return idx
  }

  toArray(): readonly string[] {
    return this.items
  }
}

const truncateText = (input: string | null | undefined, maxLen: number): string => {
  if (!input) return ''
  const compact = input.replace(/\s+/g, ' ').trim()
  if (compact.length <= maxLen) return compact
  return `${compact.slice(0, maxLen - 1).trimEnd()}…`
}

const roundNum = (val: number | null | undefined, digits = 4): number | null => {
  if (val === null || val === undefined || !Number.isFinite(val)) return null
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const computeMedian = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const hi = sorted[mid]
  if (hi === undefined) return null
  if (sorted.length % 2 === 1) return Math.round(hi * 100) / 100
  const lo = sorted[mid - 1]
  return lo === undefined ? Math.round(hi * 100) / 100 : Math.round(((lo + hi) / 2) * 100) / 100
}

interface RawBlockerRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly mechanism: string
  readonly affected_field_ids: string
  readonly linked_chokepoint_ids: string
  readonly source_ids: string
  readonly current_severity_1_5: number
  readonly bull_falsification_trigger: string
  readonly bear_confirmation_trigger: string
}

interface RawRegimeRow {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly horizon_window: string
  readonly core_thesis: string
  readonly sovereign_floor_interaction: string
  readonly confirming_signals_by_year: string
  readonly falsifying_signals_by_year: string
}

interface RawSecurityRow {
  readonly audit_id: string
  readonly security_domain: string
  readonly asymmetry_role: string | null
  readonly evaluator_name: string
  readonly target_system: string
  readonly evaluated_at: string
  readonly eval_framework: string
  readonly threat_vector_summary: string
  readonly empirical_metric_name: string
  readonly empirical_metric_value: number | null
  readonly empirical_metric_unit: string | null
  readonly baseline_metric_value: number | null
  readonly defensive_countermeasure_maturity: string
  readonly real_world_incident_confirmed: number
  readonly evidence_tier: string
  readonly source_id: string
  readonly primary_source_sha256: string | null
}

interface RawClaimRow {
  readonly claim_id: string
  readonly issuer_org_id: string
  readonly published_at: string
  readonly claim_type: string
  readonly audit_dimension: string | null
  readonly claim_summary: string
  readonly self_reported_value: number | null
  readonly independent_value: number | null
  readonly hype_delta: number | null
  readonly metric_unit: string | null
  readonly verification_status: string
  readonly is_resolved: number
  readonly evidence_tier: string | null
  readonly source_id: string
  readonly primary_source_sha256: string | null
}

interface RawRctRow {
  readonly study_id: string
  readonly title: string
  readonly domain_pillar: string | null
  readonly study_design: string | null
  readonly novelty_tier: string | null
  readonly physical_or_clinical_verified: string | null
  readonly outcome_metric: string | null
  readonly evidence_tier: string | null
  readonly field_name: string
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly perceived_effect_pct: number | null
  readonly perception_reality_gap_pp: number | null
  readonly ci_low: number | null
  readonly ci_high: number | null
  readonly ci_crosses_zero: number | null
  readonly published_at: string
  readonly source_id: string
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly question_cluster_id: string | null
  readonly forecaster_type: string
  readonly forecast_domain: string | null
  readonly horizon_bucket: string | null
  readonly question_text: string
  readonly resolution_threshold: string
  readonly resolution_date: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly outcome_resolved: 0 | 1 | null
  readonly brier_score: number | null
  readonly log_loss: number | null
  readonly evidence_tier: string | null
  readonly issuer_org_id: string | null
  readonly source_id: string | null
  readonly source_sha256: string | null
  readonly linked_regime_ids: string
}

const parseSignals = (jsonText: string): RegimeSignals => {
  const parsed = JSON.parse(jsonText) as Record<string, string>
  return {
    '2027': truncateText(parsed['2027'] ?? '', 115),
    '2030': truncateText(parsed['2030'] ?? '', 115),
    '2035': truncateText(parsed['2035'] ?? '', 115),
    '2040': truncateText(parsed['2040'] ?? '', 115)
  }
}

export const buildTrajectoriesData = (paths?: { readonly dbPath?: string }): TrajectoriesPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH

  const claims = auditClaims(dbPath)
  const eco = analyzeEcologicalValidity(dbPath)
  const cyber = analyzeCyberAsymmetry(dbPath)
  const agentic = analyzeAgenticSecurity(dbPath)
  const weights = analyzeWeightsProliferation(dbPath)
  const cbrn = analyzeCbrnUplift(dbPath)
  const align = analyzeAlignmentControl(dbPath)
  const idmil = analyzeIdentityMilitary(dbPath)
  const fc = scoreForecasts(dbPath)

  const orgs = new DictPool()
  const srcs = new DictPool()
  const domains = new DictPool()
  const units = new DictPool()
  const tags = new DictPool()
  const evals = new DictPool()

  const db = new Database(dbPath, { readonly: true })
  try {
    const rawBlockers = db
      .query(
        'SELECT id, "order", name, ring, mechanism, affected_field_ids, linked_chokepoint_ids, source_ids, current_severity_1_5, bull_falsification_trigger, bear_confirmation_trigger FROM blockers ORDER BY "order" ASC'
      )
      .all() as RawBlockerRow[]

    const rawRegimes = db
      .query(
        'SELECT id, code, name, horizon_window, core_thesis, sovereign_floor_interaction, confirming_signals_by_year, falsifying_signals_by_year FROM regimes ORDER BY code ASC'
      )
      .all() as RawRegimeRow[]

    const rawSecurity = db
      .query(
        `SELECT audit_id, security_domain, asymmetry_role, evaluator_name, target_system, evaluated_at, eval_framework,
                threat_vector_summary, empirical_metric_name, empirical_metric_value, empirical_metric_unit,
                baseline_metric_value, defensive_countermeasure_maturity, real_world_incident_confirmed,
                evidence_tier, source_id, primary_source_sha256
         FROM v_security_threat_audits
         ORDER BY security_domain ASC, audit_id ASC`
      )
      .all() as RawSecurityRow[]

    const rawClaims = db
      .query(
        `SELECT claim_id, issuer_org_id, published_at, claim_type, audit_dimension, claim_summary,
                self_reported_value, independent_value, hype_delta, metric_unit, verification_status,
                is_resolved, evidence_tier, source_id, primary_source_sha256
         FROM v_claim_audits
         ORDER BY published_at DESC, claim_id ASC`
      )
      .all() as RawClaimRow[]

    const rawRcts = db
      .query(
        `SELECT study_id, title, domain_pillar, study_design, novelty_tier, physical_or_clinical_verified,
                outcome_metric, evidence_tier, field_name, sample_size_n, measured_effect_pct,
                perceived_effect_pct, perception_reality_gap_pp, ci_low, ci_high, ci_crosses_zero,
                published_at, source_id
         FROM v_ecological_ground_truth
         ORDER BY domain_pillar ASC, published_at DESC, study_id ASC`
      )
      .all() as RawRctRow[]

    const rawForecasts = db
      .query(
        `SELECT forecast_id, question_cluster_id, forecaster_type, forecast_domain, horizon_bucket,
                question_text, resolution_threshold, resolution_date, probability_0_to_1,
                probability_low_0_to_1, probability_high_0_to_1, outcome_resolved, brier_score,
                log_loss, evidence_tier, issuer_org_id, source_id, source_sha256, linked_regime_ids
         FROM v_forecast_scorecard
         ORDER BY forecast_domain ASC, resolution_date ASC, forecast_id ASC`
      )
      .all() as RawForecastRow[]

    if (rawBlockers.length !== 13) throw new Error(`Expected 13 blockers, got ${rawBlockers.length}`)
    if (rawRegimes.length !== 5) throw new Error(`Expected 5 regimes, got ${rawRegimes.length}`)
    if (rawSecurity.length !== 181) throw new Error(`Expected 181 security audits, got ${rawSecurity.length}`)
    if (rawClaims.length !== 48) throw new Error(`Expected 48 claim audits, got ${rawClaims.length}`)
    if (claims.ledgerSummary.totalClaims !== 39) {
      throw new Error(`Expected auditClaims totalClaims === 39, got ${claims.ledgerSummary.totalClaims}`)
    }
    if (claims.ledgerSummary.pooledHypeDeltaGrandMean !== null) {
      throw new Error('Anti-pooling violation: pooledHypeDeltaGrandMean must be null')
    }
    if (rawRcts.length !== 71) throw new Error(`Expected 71 ecological RCT rows, got ${rawRcts.length}`)
    if (fc.totals.totalForecasts !== 174 || rawForecasts.length !== 174) {
      throw new Error(`Expected 174 forecasts, got ${fc.totals.totalForecasts} / ${rawForecasts.length}`)
    }
    if (fc.totals.resolvedCount !== 26) {
      throw new Error(`Expected 26 resolved external baselines, got ${fc.totals.resolvedCount}`)
    }
    if (fc.totals.domainsPopulatedCount !== 12) {
      throw new Error(`Expected 12 forecast domains, got ${fc.totals.domainsPopulatedCount}`)
    }
    for (const simplex of fc.regimeSimplices) {
      if (!simplex.valid || Math.abs(simplex.sum - 1) >= 1e-6) {
        throw new Error(`Invalid regime simplex for ${simplex.resolutionDate}: sum=${simplex.sum}`)
      }
    }
    if (fc.retrospectiveCalibration.murphyExact?.checkResidual !== 0) {
      throw new Error('Expected exact Murphy checkResidual === 0 on resolved external baselines')
    }
    if (!fc.nonInvestmentAdviceNotice || fc.nonInvestmentAdviceNotice.trim().length === 0) {
      throw new Error('Missing nonInvestmentAdviceNotice from scoreForecasts()')
    }

    const blockers: BlockerTuple[] = rawBlockers.map((b) => [
      b.id,
      b.order,
      b.name,
      b.ring,
      b.current_severity_1_5,
      truncateText(b.mechanism, 145),
      truncateText(b.bull_falsification_trigger, 120),
      truncateText(b.bear_confirmation_trigger, 120),
      parseJsonStringArray(b.affected_field_ids).length,
      parseJsonStringArray(b.linked_chokepoint_ids).length,
      parseJsonStringArray(b.source_ids)
        .slice(0, 4)
        .map((s) => srcs.intern(s))
    ])

    const regimes: RegimeCard[] = rawRegimes.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      horizonWindow: r.horizon_window,
      coreThesis: truncateText(r.core_thesis, 130),
      sovereignFloor: truncateText(r.sovereign_floor_interaction, 110),
      confirming: parseSignals(r.confirming_signals_by_year),
      falsifying: parseSignals(r.falsifying_signals_by_year)
    }))

    const regimeForecasts: RegimeForecastTuple[] = rawForecasts
      .filter((f) => f.forecast_domain === 'macro_regime')
      .map((f) => {
        const linked = parseJsonStringArray(f.linked_regime_ids)
        return [
          f.forecast_id,
          f.forecaster_type,
          f.resolution_date,
          linked[0] ?? 'unknown',
          f.probability_0_to_1,
          f.probability_low_0_to_1,
          f.probability_high_0_to_1,
          srcs.intern(f.source_id)
        ]
      })

    const secRows: SecurityAuditTuple[] = rawSecurity.map((r) => [
      r.audit_id,
      domains.intern(r.security_domain),
      tags.intern(r.asymmetry_role ?? 'not_applicable'),
      truncateText(r.evaluator_name, 28),
      truncateText(r.target_system, 38),
      r.evaluated_at,
      -1,
      truncateText(r.empirical_metric_name, 34),
      roundNum(r.empirical_metric_value, 4),
      units.intern(r.empirical_metric_unit ?? 'qualitative'),
      roundNum(r.baseline_metric_value, 4),
      tags.intern(r.defensive_countermeasure_maturity),
      r.real_world_incident_confirmed === 1 ? 1 : 0,
      tags.intern(r.evidence_tier),
      r.primary_source_sha256 ? 1 : 0,
      srcs.intern(r.source_id),
      truncateText(r.threat_vector_summary, 52)
    ])

    const domainMatMap = new Map<string, DomainMaturityRow>()
    for (const r of rawSecurity) {
      const prev = domainMatMap.get(r.security_domain) ?? {
        domain: r.security_domain,
        pillarId: DOMAIN_TO_PILLAR.get(r.security_domain) ?? 'unknown',
        total: 0,
        unsolved: 0,
        partial: 0,
        sandbox: 0,
        hardened: 0,
        incidents: 0,
        nullSha: 0
      }
      domainMatMap.set(r.security_domain, {
        ...prev,
        total: prev.total + 1,
        unsolved: prev.unsolved + (r.defensive_countermeasure_maturity === 'unsolved_architectural' ? 1 : 0),
        partial: prev.partial + (r.defensive_countermeasure_maturity === 'partial_mitigation' ? 1 : 0),
        sandbox: prev.sandbox + (r.defensive_countermeasure_maturity === 'effective_in_sandbox' ? 1 : 0),
        hardened: prev.hardened + (r.defensive_countermeasure_maturity === 'production_hardened' ? 1 : 0),
        incidents: prev.incidents + (r.real_world_incident_confirmed === 1 ? 1 : 0),
        nullSha: prev.nullSha + (r.primary_source_sha256 ? 0 : 1)
      })
    }
    const domainMaturityMatrix = [...domainMatMap.values()].sort((a, b) => a.domain.localeCompare(b.domain))

    const pillarSummary: SecurityPillarSummary[] = PILLAR_DEFS.map((def) => {
      const matching = domainMaturityMatrix.filter((d) => def.domains.includes(d.domain))
      const totalAudits = matching.reduce((s, d) => s + d.total, 0)
      const nullShaCount = matching.reduce((s, d) => s + d.nullSha, 0)
      return {
        pillarId: def.pillarId,
        label: def.label,
        stepId: def.stepId,
        domains: def.domains,
        totalAudits,
        incidentCount: matching.reduce((s, d) => s + d.incidents, 0),
        unsolvedCount: matching.reduce((s, d) => s + d.unsolved, 0),
        partialCount: matching.reduce((s, d) => s + d.partial, 0),
        sandboxCount: matching.reduce((s, d) => s + d.sandbox, 0),
        hardenedCount: matching.reduce((s, d) => s + d.hardened, 0),
        shaVerifiedCount: totalAudits - nullShaCount,
        nullShaCount
      }
    })

    const secIncidentCount = rawSecurity.filter((r) => r.real_world_incident_confirmed === 1).length
    const secUnsolvedCount = rawSecurity.filter(
      (r) => r.defensive_countermeasure_maturity === 'unsolved_architectural'
    ).length
    const secShaVerifiedCount = rawSecurity.filter((r) => r.primary_source_sha256 !== null).length
    const secNullShaCount = rawSecurity.length - secShaVerifiedCount

    let claimFrontier39Count = 0
    const cohortMap = new Map<string, ClaimCohortStatusRow>()
    const claimRows: ClaimAuditTuple[] = rawClaims.map((r) => {
      const isF39: 0 | 1 =
        FRONTIER_CLAIM_ORGS.has(r.issuer_org_id) || r.claim_id === 'claim-tesla-optimus-20k-week' ? 1 : 0
      if (isF39 === 1) claimFrontier39Count += 1
      const prev = cohortMap.get(r.issuer_org_id) ?? {
        issuerOrgId: r.issuer_org_id,
        total: 0,
        frontier39Count: 0,
        robotics9Count: 0,
        verified: 0,
        partiallyVerified: 0,
        inflated: 0,
        falsified: 0,
        unverifiable: 0,
        pending: 0
      }
      cohortMap.set(r.issuer_org_id, {
        ...prev,
        total: prev.total + 1,
        frontier39Count: prev.frontier39Count + isF39,
        robotics9Count: prev.robotics9Count + (1 - isF39),
        verified: prev.verified + (r.verification_status === 'verified' ? 1 : 0),
        partiallyVerified: prev.partiallyVerified + (r.verification_status === 'partially_verified' ? 1 : 0),
        inflated: prev.inflated + (r.verification_status === 'inflated_or_cherrypicked' ? 1 : 0),
        falsified: prev.falsified + (r.verification_status === 'falsified' ? 1 : 0),
        unverifiable: prev.unverifiable + (r.verification_status === 'unverifiable' ? 1 : 0),
        pending: prev.pending + (r.verification_status === 'pending' ? 1 : 0)
      })
      return [
        r.claim_id,
        orgs.intern(r.issuer_org_id),
        r.published_at,
        tags.intern(r.claim_type),
        tags.intern(r.audit_dimension ?? 'unassigned'),
        tags.intern(r.verification_status),
        isF39,
        roundNum(r.self_reported_value, 4),
        roundNum(r.independent_value, 4),
        roundNum(r.hype_delta, 4),
        units.intern(r.metric_unit ?? 'qualitative'),
        r.is_resolved === 1 ? 1 : 0,
        tags.intern(r.evidence_tier ?? 'E2_DISCLOSED_QUALITATIVE'),
        r.primary_source_sha256 ? 1 : 0,
        srcs.intern(r.source_id),
        truncateText(r.claim_summary, 82)
      ]
    })

    if (claimFrontier39Count !== claims.ledgerSummary.totalClaims) {
      throw new Error(
        `Claim cohort mismatch: tagged ${claimFrontier39Count} frontier+Optimus vs auditClaims ${claims.ledgerSummary.totalClaims}`
      )
    }

    const validPairs = claims.exactVersionDeltaHype.validMatchedPairs
    let thirdPartyCount = 0
    let firstPartyCount = 0
    const deltaHypePairs: DeltaHypePairTuple[] = validPairs.map((p) => {
      const is3P: 0 | 1 = p.harnessAttribution === THIRD_PARTY_HARNESS_ATTR ? 1 : 0
      if (is3P === 1) thirdPartyCount += 1
      else if (p.harnessAttribution === FIRST_PARTY_HARNESS_ATTR) firstPartyCount += 1
      return [
        orgs.intern(p.orgId),
        p.modelId,
        evals.intern(p.benchmarkId),
        p.benchmarkVersion,
        roundNum(p.selfReportedMax, 2) ?? p.selfReportedMax,
        roundNum(p.independentAvg, 2) ?? p.independentAvg,
        roundNum(p.deltaMaxMinusIndAvg, 2) ?? p.deltaMaxMinusIndAvg,
        is3P,
        srcs.intern(p.selfReportedSourceId)
      ]
    })

    if (deltaHypePairs.length !== 144) {
      throw new Error(`Expected 144 valid delta_hype pairs, got ${deltaHypePairs.length}`)
    }
    if (thirdPartyCount + firstPartyCount !== deltaHypePairs.length) {
      throw new Error(
        `Unexpected harnessAttribution total: 3P=${thirdPartyCount}, 1P=${firstPartyCount}, total=${deltaHypePairs.length}`
      )
    }

    const mapCostRow = (r: (typeof claims.scaffoldAndTtcInflation.topByCostMultiplier)[number]): CostSpreadTuple => [
      orgs.intern(r.orgId),
      r.modelId,
      evals.intern(r.benchmarkId),
      r.benchmarkVersion,
      r.minScore,
      r.maxScore,
      r.scoreSpreadPp,
      r.minHarness,
      r.maxHarness,
      r.minCostUsd,
      r.maxCostUsd,
      r.costMultiplierX
    ]

    const topCostSpread = claims.scaffoldAndTtcInflation.topByCostMultiplier.slice(0, 15).map(mapCostRow)
    const topScoreSpread = claims.scaffoldAndTtcInflation.topBySpread.slice(0, 10).map(mapCostRow)

    const holdout: HoldoutTuple[] = claims.holdoutAndContaminationDrops.map((h) => [
      h.transitionId,
      h.label,
      h.matchedModelCount,
      h.meanDeltaPp,
      h.medianDeltaPp,
      h.worstDropPp,
      h.worstDropModelId
    ])

    const rctRows: RctStudyTuple[] = rawRcts.map((r) => [
      r.study_id,
      truncateText(r.title, 62),
      domains.intern(r.domain_pillar ?? 'unassigned'),
      tags.intern(r.study_design ?? 'observational'),
      tags.intern(r.novelty_tier ?? 'not_applicable'),
      tags.intern(r.physical_or_clinical_verified ?? 'not_applicable'),
      truncateText(r.field_name, 30),
      r.sample_size_n,
      roundNum(r.measured_effect_pct, 2),
      r.perceived_effect_pct,
      roundNum(r.perception_reality_gap_pp, 2),
      roundNum(r.ci_low, 2),
      roundNum(r.ci_high, 2),
      r.ci_crosses_zero,
      r.published_at,
      tags.intern(r.evidence_tier ?? 'E1_DISCLOSED_EXACT'),
      srcs.intern(r.source_id),
      truncateText(r.outcome_metric, 44)
    ])

    const rctByPillarMap = new Map<string, number[]>()
    const rctTotalsMap = new Map<string, { total: number; pos: number; neg: number }>()
    for (const r of rawRcts) {
      const p = r.domain_pillar ?? 'unassigned'
      const totals = rctTotalsMap.get(p) ?? { total: 0, pos: 0, neg: 0 }
      const vals = rctByPillarMap.get(p) ?? []
      totals.total += 1
      if (r.measured_effect_pct !== null) {
        vals.push(r.measured_effect_pct)
        if (r.measured_effect_pct > 0) totals.pos += 1
        if (r.measured_effect_pct < 0) totals.neg += 1
      }
      rctTotalsMap.set(p, totals)
      rctByPillarMap.set(p, vals)
    }
    const rctByPillar: RctPillarSummary[] = [...rctTotalsMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([domainPillar, t]) => {
        const vals = rctByPillarMap.get(domainPillar) ?? []
        return {
          domainPillar,
          totalStudies: t.total,
          controlledCount: vals.length,
          medianControlledEffectPct: computeMedian(vals),
          minControlledEffectPct: vals.length > 0 ? Math.min(...vals) : null,
          maxControlledEffectPct: vals.length > 0 ? Math.max(...vals) : null,
          negativeCount: t.neg,
          positiveCount: t.pos,
          isRoboticsExtension: domainPillar === 'physical_robotics'
        }
      })

    const rctChasm: RctChasmTuple[] = eco.benchmarkVsEcologicalChasm.map((c) => [
      c.benchmarkId,
      c.benchmarkName,
      c.saturationStatus,
      roundNum(c.maxScore, 2),
      roundNum(c.humanBaseline, 2),
      c.evalObsCount,
      c.pairedEcologicalPillar,
      truncateText(c.ecologicalAnchorSummary, 130)
    ])

    const discoveryTiers: DiscoveryTierTuple[] = eco.discoveryNoveltyMatrix.tiers.map((t) => [
      t.noveltyTier,
      t.total,
      t.byVerification.verified_independent ?? 0,
      t.byVerification.verified_author_lab ?? 0,
      t.byVerification.in_silico_only ?? 0,
      t.byVerification.disputed_or_partial ?? 0
    ])

    const perceptionLedger: PerceptionLedgerRow[] = eco.perceptionRealityLedger.map((p) => ({
      studyId: p.studyId,
      title: truncateText(p.title, 80),
      sampleSizeN: p.sampleSizeN,
      measuredEffectPct: p.measuredEffectPct,
      perceivedEffectPct: p.perceivedEffectPct,
      perceptionRealityGapPp: p.perceptionRealityGapPp,
      ciLow: p.ciLow,
      ciHigh: p.ciHigh,
      sourceId: p.sourceId
    }))

    const horizonMap = new Map<string, { total: number; pre: number; res: number }>()
    const fcRows: ForecastTuple[] = rawForecasts.map((f) => {
      const h = f.horizon_bucket ?? 'unknown'
      const cur = horizonMap.get(h) ?? { total: 0, pre: 0, res: 0 }
      const isPre = f.forecaster_type === 'ai_research_preregistered'
      cur.total += 1
      if (isPre) cur.pre += 1
      if (f.outcome_resolved !== null) cur.res += 1
      horizonMap.set(h, cur)
      return [
        f.forecast_id,
        f.question_cluster_id ?? '',
        tags.intern(f.forecaster_type),
        domains.intern(f.forecast_domain ?? 'unassigned'),
        tags.intern(h),
        f.resolution_date,
        f.probability_0_to_1,
        f.probability_low_0_to_1,
        f.probability_high_0_to_1,
        f.outcome_resolved,
        roundNum(f.brier_score, 6),
        roundNum(f.log_loss, 6),
        tags.intern(f.evidence_tier ?? 'E5_STRUCTURAL_ESTIMATE'),
        orgs.intern(f.issuer_org_id ?? 'ai-research'),
        f.source_sha256 ? 1 : 0,
        srcs.intern(f.source_id),
        truncateText(f.question_text, 68),
        truncateText(f.resolution_threshold, 40)
      ]
    })

    const horizonOrder = ['retrospective_scored', '2027_2028', '2029_2030', '2031_2035', '2036_2040_plus']
    const horizonCounts: HorizonBucketCount[] = horizonOrder
      .filter((h) => horizonMap.has(h))
      .map((h) => {
        const entry = horizonMap.get(h) as { total: number; pre: number; res: number }
        return { bucket: h, total: entry.total, preregistered: entry.pre, resolved: entry.res }
      })

    const divergences: BaselineDivergenceTuple[] = fc.pairedBaselineDivergence.map((d) => [
      d.questionClusterId,
      domains.intern(d.forecastDomain ?? 'unassigned'),
      tags.intern(d.horizonBucket ?? 'unknown'),
      d.preregisteredForecastId,
      d.preregisteredProb,
      d.baselineForecastId,
      tags.intern(d.baselineForecasterType),
      orgs.intern(d.baselineIssuerOrgId ?? 'external'),
      d.baselineProb,
      d.baselineResolved ? 1 : 0,
      roundNum(d.deltaPreregMinusBaseline, 4) ?? d.deltaPreregMinusBaseline
    ])

    const hypotheses: SecurityHypothesisCard[] = [
      ...cyber.hypothesisTests.map((h) => ({
        pillarId: 'p1_cyber',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      })),
      ...agentic.hypothesisTests.map((h) => ({
        pillarId: 'p2_agentic',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      })),
      ...weights.hypothesisTests.map((h) => ({
        pillarId: 'p3_weights',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      })),
      ...cbrn.hypothesisTests.map((h) => ({
        pillarId: 'p4_cbrn',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      })),
      ...align.hypothesisTests.map((h) => ({
        pillarId: 'p5_alignment',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      })),
      ...idmil.hypothesisTests.map((h) => ({
        pillarId: 'p6_identity_mil',
        hypothesisId: h.hypothesisId,
        label: truncateText(h.label, 96),
        verdict: h.verdict,
        supportingCount: h.supportingAuditIds.length,
        disconfirmingCount: h.disconfirmingAuditIds.length
      }))
    ]

    const preregResolved = rawForecasts.filter(
      (f) => f.forecaster_type === 'ai_research_preregistered' && f.outcome_resolved !== null
    ).length

    const roboticsRctCount = rawRcts.filter((r) => r.domain_pillar === 'physical_robotics').length

    const meta: TrajectoriesMeta = {
      generatedAt: new Date().toISOString(),
      blockerCount: rawBlockers.length,
      blockerSev5Count: rawBlockers.filter((b) => b.current_severity_1_5 === 5).length,
      blockerSev4Count: rawBlockers.filter((b) => b.current_severity_1_5 === 4).length,
      blockerSev3Count: rawBlockers.filter((b) => b.current_severity_1_5 === 3).length,
      regimeCount: rawRegimes.length,
      securityAuditCount: rawSecurity.length,
      securityDomainCount: domainMaturityMatrix.length,
      securityPillarCount: pillarSummary.length,
      securityIncidentCount: secIncidentCount,
      securityUnsolvedCount: secUnsolvedCount,
      securityShaVerifiedCount: secShaVerifiedCount,
      securityNullShaCount: secNullShaCount,
      claimTotalCount: rawClaims.length,
      claimFrontier39Count,
      claimRobotics9Count: rawClaims.length - claimFrontier39Count,
      pooledHypeDeltaGrandMean: null,
      pooledEffectSize: null,
      deltaHypeValidPairCount: deltaHypePairs.length,
      deltaHypeThirdPartyScaffoldCount: thirdPartyCount,
      deltaHypeFirstPartyCount: firstPartyCount,
      deltaHypeQuarantinedMcqCount: claims.exactVersionDeltaHype.scaleMismatchQuarantinedCount,
      deltaHypeCrossVersionUnmatchedCount: claims.exactVersionDeltaHype.crossVersionUnmatchedCount,
      scaffoldSpreadPairCount: claims.scaffoldAndTtcInflation.pairCount,
      scaffoldCostPairCount: claims.scaffoldAndTtcInflation.pairsWithCostMultiplierCount,
      rctTotalCount: rawRcts.length,
      rctNonRoboticsCount: eco.totals.totalStudies,
      rctRoboticsCount: roboticsRctCount,
      discoveryCount: eco.discoveryNoveltyMatrix.totalDiscoveryStudies,
      discoveryTier4Count: eco.discoveryNoveltyMatrix.tier4AutonomousCount,
      forecastTotalCount: fc.totals.totalForecasts,
      forecastPreregisteredCount: fc.totals.preregisteredCount,
      forecastExternalCount: fc.totals.externalBaselineCount,
      forecastResolvedCount: fc.totals.resolvedCount,
      forecastResolvedPreregisteredCount: preregResolved,
      forecastDomainCount: fc.totals.domainsPopulatedCount,
      forecastShaVerifiedCount: fc.totals.shaVerifiedSources,
      forecastNullShaCount: fc.totals.nullShaSources,
      forecastGitAnchorCount: fc.totals.gitShaAnchors.length,
      baselineDivergenceCount: divergences.length,
      nonInvestmentAdviceNotice: fc.nonInvestmentAdviceNotice,
      defensiveSecurityNotice:
        'Defensive-only AI security metrics and published evaluation citations — zero exploit code, jailbreak prompts, malware artifacts, or actionable CBRN protocols. EEE anti-contamination: aggregate benchmark scores only.',
      antiPoolingNotice:
        'Zero cross-unit grand means: pooledHypeDeltaGrandMean = null, pooledEffectSize = null. Heterogeneous %, pp, days, USD, CVEs, and robot units are strictly stratified.'
    }

    const me = fc.retrospectiveCalibration.murphyExact
    const mb = fc.retrospectiveCalibration.murphyBinned5

    return {
      meta,
      dicts: {
        orgs: orgs.toArray(),
        srcs: srcs.toArray(),
        domains: domains.toArray(),
        units: units.toArray(),
        tags: tags.toArray(),
        evals: evals.toArray()
      },
      blockersRegimes: {
        blockers,
        regimes,
        regimeForecasts,
        regimeSimplices: fc.regimeSimplices.map((s) => ({
          resolutionDate: s.resolutionDate,
          rowCount: s.rowCount,
          sum: s.sum,
          valid: s.valid,
          shannonEntropyBits: s.shannonEntropyBits,
          dominantRegimeId: s.dominantRegimeId,
          dominantProbability: s.dominantProbability
        })),
        horizonCounts
      },
      security: {
        rows: secRows,
        pillarSummary,
        domainMaturityMatrix,
        threeClock: cyber.threeClock.sameUnitTimeComparisons.map((c) => ({
          auditId: c.auditId,
          metricName: c.metricName,
          empiricalValue: c.empiricalValue,
          baselineValue: c.baselineValue,
          unit: c.unit,
          ratioToBaseline: c.ratioToBaseline,
          deltaVsBaseline: c.deltaVsBaseline
        })),
        cyberBench: cyber.capabilityVelocity.benchmarkSeries.map((b) => ({
          benchmarkId: b.benchmarkId,
          benchmarkVersion: b.benchmarkVersion,
          rowCount: b.rowCount,
          minScore: b.minScore,
          maxScore: b.maxScore,
          leaderModelId: b.leaderModelId
        })),
        harmBench: weights.harmBenchOpennessSplit.map((h) => ({
          opennessLevel: h.opennessLevel,
          n: h.n,
          minRefusalPct: h.minRefusalPct,
          meanRefusalPct: h.meanRefusalPct,
          maxRefusalPct: h.maxRefusalPct
        })),
        exfilEnvelopes: weights.exfilEnvelopes.map((e) => ({
          paramsB: e.paramsB,
          precisionLabel: e.precisionLabel,
          checkpointSizeTb: e.checkpointSizeTb,
          physicalNvmeDrives8Tb: e.physicalNvmeDrives8Tb,
          hoursAt1Gbps: e.egressTimes.find((t) => t.linkGbps === 1)?.transferHours ?? null,
          hoursAt10Gbps: e.egressTimes.find((t) => t.linkGbps === 10)?.transferHours ?? null
        })),
        cbrnKillChain: cbrn.killChainModel.map((k) => ({
          scenarioId: k.scenarioId,
          label: k.label,
          pEndToEndPct: k.pEndToEndPct,
          bindingStage: k.bindingStage
        })),
        cbrnScreening: cbrn.synthesisScreeningLeakage.map((s) => ({
          scenarioId: s.scenarioId,
          marketCoveragePct: s.marketCoveragePct,
          paraphraseEvasionPct: s.paraphraseEvasionPct,
          benchtopUnscreenedSharePct: s.benchtopUnscreenedSharePct,
          effectiveScreenedCapturePct: s.effectiveScreenedCapturePct,
          totalResidualUnscreenedPct: s.totalResidualUnscreenedPct
        })),
        aiControl: align.aiControlModel.map((c) => ({
          scenarioId: c.scenarioId,
          label: truncateText(c.label, 52),
          monitorDetectionProb: c.monitorDetectionProb,
          auditBudgetFraction: c.auditBudgetFraction,
          pZeroCatastrophePct: c.pZeroCatastrophePct,
          effectiveUsefulnessPct: c.effectiveUsefulnessPct
        })),
        monitorEvasion: align.monitorEvasionEnvelope.map((e) => ({
          scenarioId: e.scenarioId,
          baseMonitorRecall: e.baseMonitorRecall,
          cotOpacityFraction: e.cotOpacityFraction,
          targetMaxMissRate: e.targetMaxMissRate,
          effectiveMonitorRecall: e.effectiveMonitorRecall,
          requiredAuditFractionBStar: e.requiredAuditFractionBStar
        })),
        idTax: idmil.identityVerificationTaxModel.map((t) => ({
          scenarioId: t.scenarioId,
          label: truncateText(t.label, 48),
          residualBreachRatePct: t.residualBreachRatePct,
          verificationTaxUsdPerThousandTx: t.verificationTaxUsdPerThousandTx,
          c2paSurvivalEffectivePct: t.c2paSurvivalEffectivePct
        })),
        c2Comp: idmil.c2DecisionCompressionModel.map((c) => ({
          scenarioId: c.scenarioId,
          label: truncateText(c.label, 52),
          sensorAlertsPerHour: c.sensorAlertsPerHour,
          decisionDeadlineSeconds: c.decisionDeadlineSeconds,
          oversightFeasibilityRatio: c.oversightFeasibilityRatio,
          rubberStampOverloadFlag: c.rubberStampOverloadFlag
        })),
        hypotheses
      },
      audits: {
        claimRows,
        claimCohortMatrix: [...cohortMap.values()].sort(
          (a, b) => b.total - a.total || a.issuerOrgId.localeCompare(b.issuerOrgId)
        ),
        deltaHypePairs,
        deltaHypeByOrg: claims.exactVersionDeltaHype.byOrgSummary,
        fileDrawerLabs: claims.fileDrawerBias.frontierLabs.map((l) => ({
          orgId: l.orgId,
          cohortModels: l.cohortModels,
          modelsWithAnySelfReport: l.modelsWithAnySelfReport,
          modelSelfReportCoveragePct: l.modelSelfReportCoveragePct,
          totalIndependentBenchmarks: l.totalIndependentBenchmarks,
          totalSelfReportedBenchmarksOnCohort: l.totalSelfReportedBenchmarksOnCohort,
          meanIndPercentileOnSelfReported: l.meanIndPercentileOnSelfReported,
          meanIndPercentileOnOmitted: l.meanIndPercentileOnOmitted,
          percentileAsymmetryPp: l.percentileAsymmetryPp
        })),
        fileDrawerConfounderNote:
          'Upstream ingestion absence: 0% self-report means zero lab rows ingested by Epoch/SWE-bench/Terminal-Bench/OSWorld, not necessarily omission.',
        topCostSpread,
        topScoreSpread,
        holdout,
        rctRows,
        rctByPillar,
        rctChasm,
        discoveryTiers,
        perceptionLedger
      },
      forecasts: {
        rows: fcRows,
        byForecasterType: fc.byForecasterType,
        byDomain: fc.byDomain,
        byHorizon: horizonCounts,
        retrospectiveCalibration: {
          resolvedCount: fc.retrospectiveCalibration.resolvedCount,
          meanBrier: fc.retrospectiveCalibration.meanBrier,
          meanLogLoss: fc.retrospectiveCalibration.meanLogLoss,
          baseRate: fc.retrospectiveCalibration.baseRate,
          brierSkillScore: fc.retrospectiveCalibration.brierSkillScore,
          maxBrierParityErr: fc.retrospectiveCalibration.maxBrierParityErr,
          maxLogLossParityErr: fc.retrospectiveCalibration.maxLogLossParityErr
        },
        murphyExact: me
          ? {
              n: me.n,
              meanBrier: me.meanBrier,
              baseRate: me.baseRate,
              reliability: me.reliability,
              resolution: me.resolution,
              uncertainty: me.uncertainty,
              checkResidual: me.checkResidual,
              bins: me.bins
            }
          : null,
        murphyBinned5: mb
          ? {
              n: mb.n,
              meanBrier: mb.meanBrier,
              baseRate: mb.baseRate,
              reliability: mb.reliability,
              resolution: mb.resolution,
              uncertainty: mb.uncertainty,
              checkResidual: mb.checkResidual,
              bins: mb.bins
            }
          : null,
        qualitativeSensitivity: fc.retrospectiveCalibration.qualitativeSensitivity.slice(0, 17),
        divergences,
        gitAnchors: fc.totals.gitShaAnchors
      }
    }
  } finally {
    db.close()
  }
}
