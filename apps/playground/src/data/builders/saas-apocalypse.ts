import { Database } from 'bun:sqlite'
import type { SoftwareSaasForecastSlice } from '../../../../../packages/cli/src/forecast-scorer.ts'
import { scoreForecasts } from '../../../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzeSaasApocalypse,
  type CohortEraMetrics,
  type CounterEvidencePillar,
  type HypothesisVerdict,
  type QuarterlyBridgeCohort,
  type SaasApocalypseReport
} from '../../../../../packages/cli/src/saas-apocalypse.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type {
  CohortEraMetrics,
  CounterEvidencePillar,
  HypothesisVerdict,
  QuarterlyBridgeCohort,
  SoftwareSaasForecastSlice
}

export const NON_INVESTMENT_ADVICE_NOTICE =
  'Academic Economic Research Notice: This output is strictly academic economic and statistical analysis and is not investment advice. Nothing herein constitutes a valuation recommendation or solicitation to buy or sell any security.'

export interface SaasDicts {
  readonly srcs: readonly string[]
  readonly orgs: readonly string[]
  readonly orgNames: readonly string[]
  readonly tiers: readonly string[]
  readonly segments: readonly string[]
  readonly pricingModels: readonly string[]
  readonly eras: readonly string[]
  readonly ndrStatuses: readonly string[]
  readonly cacMethods: readonly string[]
  readonly evBases: readonly string[]
  readonly dims: readonly string[]
  readonly rings: readonly string[]
  readonly regimes: readonly string[]
  readonly units: readonly string[]
  readonly metrics: readonly string[]
  readonly countries: readonly string[]
  readonly horizons: readonly string[]
  readonly forecasterTypes: readonly string[]
}

export interface SaasMeta {
  readonly generatedAt: string
  readonly totalMarketRows: number
  readonly annualRowCount: number
  readonly quarterlyRowCount: number
  readonly matchedBenchmarkRows: number
  readonly cohortIndexRowCount: number
  readonly pricingPivotRowCount: number
  readonly issuerCount: number
  readonly quarterlyIssuerCount: number
  readonly desktopEdaControlCount: number
  readonly exitedControlCount: number
  readonly zoominfoMatchedRows: number
  readonly exactNdrCount: number
  readonly retiredNdrCount: number
  readonly sub100NdrCount: number
  readonly gaapCacCount: number
  readonly surveyCacCount: number
  readonly trailingLtmCount: number
  readonly saturationRowCount: number
  readonly saturationSeriesCount: number
  readonly saturationMetricCount: number
  readonly archetypeCount: number
  readonly analogCount: number
  readonly analogActiveOrAcquiredCount: number
  readonly analogNonSurvivorCount: number
  readonly analogOfflinePerpetualCount: number
  readonly forecastCount: number
  readonly forecastPreregisteredCount: number
  readonly forecastExternalCount: number
  readonly forecastResolvedCount: number
  readonly findingCount: number
  readonly milestoneCount: number
  readonly mechanismCount: number
  readonly phase11SourceCount: number
  readonly phase11ShaVerifiedCount: number
  readonly phase11NullShaCount: number
  readonly phase11OpenCardCount: number
  readonly phase11DigestCount: number
  readonly phase11CitedSourceCount: number
  readonly phase11TotalCitations: number
  readonly linkedSourceCount: number
  readonly linkedSourceShaVerifiedCount: number
  readonly linkedSourceNullShaCount: number
  readonly pooledSaasEquilibriumScore: null
  readonly nonInvestmentAdviceNotice: string
}

/**
 * [0:orgIdx, 1:countryIdx, 2:secCik, 3:ticker, 4:segIdx, 5:pricingIdx,
 *  6:isExited, 7:hasPivot, 8:isPltr, 9:aiPricingShiftNotes]
 */
export type IssuerTuple = readonly [
  number,
  number,
  string | null,
  string,
  number,
  number,
  0 | 1,
  0 | 1,
  0 | 1,
  string | null
]

/**
 * [0:snapshotId, 1:issuerIdx, 2:period, 3:filingType, 4:periodEndDate, 5:eraIdx,
 *  6:revenueUsdM, 7:yoyGrowthPct, 8:grossMarginPct, 9:opMarginPct, 10:fcfMarginPct,
 *  11:rdPctRev, 12:sbcPctRev, 13:smPctRev, 14:ruleOf40Pct, 15:tierIdx, 16:srcIdx,
 *  17:benchSnapshotId, 18:benchTicker, 19:ndrPct, 20:ndrStatusIdx, 21:cacMo,
 *  22:cacMethodIdx, 23:evNtm, 24:evBasisIdx, 25:benchSrcIdx]
 */
export type AnnualPanelTuple = readonly [
  string,
  number,
  string,
  string | null,
  string | null,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number,
  string | null,
  string | null,
  number | null,
  number,
  number | null,
  number,
  number | null,
  number,
  number
]

/**
 * [0:snapshotId, 1:issuerIdx, 2:period, 3:filingType, 4:periodEndDate,
 *  5:revenueUsdM, 6:yoyGrowthPct, 7:grossMarginPct, 8:opMarginPct, 9:fcfMarginPct,
 *  10:rdPctRev, 11:sbcPctRev, 12:smPctRev, 13:ruleOf40Pct, 14:tierIdx, 15:srcIdx]
 */
export type QuarterlyPanelTuple = readonly [
  string,
  number,
  string,
  string | null,
  string | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number
]

/**
 * [0:snapshotId, 1:cohortTicker, 2:period, 3:periodEndDate, 4:eraIdx, 5:segIdx,
 *  6:yoyGrowthPct, 7:grossMarginPct, 8:fcfMarginPct, 9:ndrPct, 10:ndrStatusIdx,
 *  11:ruleOf40Pct, 12:cacMo, 13:cacMethodIdx, 14:evNtm, 15:evBasisIdx,
 *  16:notes, 17:tierIdx, 18:srcIdx]
 */
export type CohortIndexTuple = readonly [
  string,
  string,
  string,
  string | null,
  number,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number | null,
  number | null,
  number,
  number | null,
  number,
  string | null,
  number,
  number
]

/**
 * [0:snapshotId, 1:orgIdx, 2:ticker, 3:period, 4:periodEndDate, 5:eraIdx,
 *  6:segIdx, 7:pricingIdx, 8:notes, 9:tierIdx, 10:srcIdx]
 */
export type PricingPivotTuple = readonly [
  string,
  number,
  string,
  string,
  string | null,
  number,
  number,
  number,
  string | null,
  number,
  number
]

/**
 * [0:period, 1:value, 2:signedValue] or [0:period, 1:value, 2:signedValue, 3:overrideSrcIdx]
 */
export type SaturationPointTuple = readonly [string, number, number] | readonly [string, number, number, number]

/**
 * [0:dimIdx, 1:ringIdx, 2:regimeIdx, 3:segIdx, 4:metricIdx, 5:unitIdx,
 *  6:defaultSrcIdx, 7:points]
 */
export type SaturationSeriesTuple = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  readonly SaturationPointTuple[]
]

/**
 * [0:id, 1:name, 2:archetypeClass, 3:isNegCtrl, 4:distChannel, 5:monetizationAndOwnership,
 *  6:codeExp, 7:codeIns, 8:nonCodeMoat, 9:ownRes, 10:distCac, 11:horizon,
 *  12:linkedRings, 13:linkedBlockers, 14:analogProductIds, 15:steelmannedFailure,
 *  16:bullTrigger, 17:bearTrigger, 18:tierIdx, 19:srcIdxs,
 *  20:analogCount, 21:activeOrAcqCount, 22:nonSurvivorCount, 23:offlinePerpCount]
 */
export type ArchetypeTuple = readonly [
  string,
  string,
  string,
  0 | 1,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  string,
  readonly string[],
  readonly string[],
  readonly string[],
  string,
  string,
  string,
  number,
  readonly number[],
  number,
  number,
  number,
  number
]

/**
 * [0:productId, 1:name, 2:segIdx, 3:releaseYear, 4:lifecycleStatus,
 *  5:ownershipTier, 6:durationYears]
 */
export type AnalogTuple = readonly [string, string, number, number, string, string, number]

/**
 * [0:forecastId, 1:clusterId, 2:forecasterTypeIdx, 3:horizonIdx, 4:questionText,
 *  5:metricId, 6:threshold, 7:resDate, 8:registeredAt, 9:gitAnchor,
 *  10:prob, 11:probLo, 12:probHi, 13:outcomeResolved, 14:isPrereg, 15:isResolved,
 *  16:brier, 17:logLoss, 18:tierIdx, 19:orgIdx, 20:srcIdx, 21:hasSha,
 *  22:regimes, 23:blockers, 24:criteriaSummary, 25:rationaleSummary, 26:counterSummary]
 */
export type ForecastTuple = readonly [
  string,
  string,
  number,
  number,
  string,
  string,
  string,
  string,
  string,
  string | null,
  number,
  number | null,
  number | null,
  number | null,
  0 | 1,
  0 | 1,
  number | null,
  number | null,
  number,
  number,
  number,
  0 | 1,
  readonly string[],
  readonly string[],
  string | null,
  string | null,
  string | null
]

/**
 * [0:findingId, 1:stepId, 2:findingKind, 3:tierIdx, 4:confidenceLevel, 5:title,
 *  6:headlineClaim, 7:quantitativeEffectSummary, 8:baselineOrPriorRefuted,
 *  9:counterEvidenceAndLimits, 10:falsificationTrigger, 11:sourceCount, 12:repSrcIdxs]
 */
export type FindingTuple = readonly [
  string,
  string,
  string,
  number,
  string,
  string,
  string,
  string,
  string | null,
  string,
  string,
  number,
  readonly number[]
]

/**
 * [0:eventId, 1:date, 2:epochId, 3:category, 4:title, 5:summary, 6:linkedEntityIds, 7:srcIdx]
 */
export type MilestoneTuple = readonly [string, string, string, string, string, string, readonly string[], number]

export interface MechanismRecord {
  readonly id: string
  readonly name: string
  readonly loopPolarity: string
  readonly empiricalStatus: string
  readonly sourceRings: readonly string[]
  readonly targetRings: readonly string[]
  readonly linkedPaperIds: readonly string[]
  readonly mechanismSummary: string
  readonly transmissionChannel: string
  readonly quantifiedElasticityOrThreshold: string
  readonly linkedBlockerIds: readonly string[]
  readonly favorsRegimeIds: readonly string[]
  readonly opposesRegimeIds: readonly string[]
  readonly counterMechanismNotes: string
  readonly sourceCount: number
  readonly repSrcIdxs: readonly number[]
}

export interface SaasAnalysisSlice {
  readonly panelOverview: SaasApocalypseReport['panelOverview']
  readonly cohortEraSummaries: SaasApocalypseReport['cohortEraSummaries']
  readonly quarterlyBridge2026: readonly QuarterlyBridgeCohort[]
  readonly ndrDisclosureAttrition: SaasApocalypseReport['ndrDisclosureAttrition']
  readonly hypothesisTests: SaasApocalypseReport['hypothesisTests']
  readonly clusteredOlsModels: SaasApocalypseReport['clusteredOlsModels']
  readonly withinIssuerDid: SaasApocalypseReport['withinIssuerDid']
  readonly anchors: SaasApocalypseReport['attentionCongestionCalibration']['anchors']
  readonly negativeControlContrast: SaasApocalypseReport['negativeControlContrast']
  readonly controlCohorts: SaasApocalypseReport['controlCohorts']
  readonly hypotheses: readonly HypothesisVerdict[]
  readonly sixCounterEvidencePillars: readonly CounterEvidencePillar[]
  readonly p1108ProvenanceAudit: SaasApocalypseReport['p1108ProvenanceAudit']
  readonly forecastScorecard: SoftwareSaasForecastSlice
}

export interface SaasApocalypsePayload {
  readonly dicts: SaasDicts
  readonly meta: SaasMeta
  readonly issuers: readonly IssuerTuple[]
  readonly annualPanel: readonly AnnualPanelTuple[]
  readonly quarterlyPanel: readonly QuarterlyPanelTuple[]
  readonly cohortIndexes: readonly CohortIndexTuple[]
  readonly pricingPivots: readonly PricingPivotTuple[]
  readonly saturationSeries: readonly SaturationSeriesTuple[]
  readonly archetypes: readonly ArchetypeTuple[]
  readonly analogs: readonly AnalogTuple[]
  readonly forecasts: readonly ForecastTuple[]
  readonly findings: readonly FindingTuple[]
  readonly milestones: readonly MilestoneTuple[]
  readonly mechanisms: readonly MechanismRecord[]
  readonly analysis: SaasAnalysisSlice
}

interface RawEquilibriumRow {
  readonly snapshot_id: string
  readonly org_id: string
  readonly org_name: string | null
  readonly org_country_iso2: string | null
  readonly org_sec_cik: string | null
  readonly ticker_or_cohort: string
  readonly period: string
  readonly filing_type: string | null
  readonly period_end_date: string | null
  readonly era_class: string
  readonly segment: string
  readonly pricing_model_type: string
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
  readonly benchmark_snapshot_id: string | null
  readonly benchmark_ticker: string | null
  readonly net_dollar_retention_pct: number | null
  readonly ndr_disclosure_status: string | null
  readonly cac_payback_months: number | null
  readonly cac_payback_method: string | null
  readonly ev_ntm_revenue_multiple: number | null
  readonly ev_multiple_basis: string | null
  readonly evidence_tier: string
  readonly source_id: string
  readonly benchmark_source_id: string | null
}

interface RawQuarterlyRow {
  readonly snapshot_id: string
  readonly org_id: string
  readonly ticker_or_cohort: string
  readonly period: string
  readonly filing_type: string | null
  readonly period_end_date: string | null
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly operating_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly rd_pct_revenue: number | null
  readonly sbc_pct_revenue: number | null
  readonly sm_pct_revenue: number | null
  readonly rule_of_40_pct: number | null
  readonly evidence_tier: string
  readonly source_id: string
  readonly ai_pricing_shift_notes: string | null
}

interface RawBenchmarkRow {
  readonly snapshot_id: string
  readonly org_id: string | null
  readonly ticker_or_cohort: string
  readonly period: string
  readonly period_end_date: string | null
  readonly era_class: string
  readonly segment: string
  readonly pricing_model_type: string
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly net_dollar_retention_pct: number | null
  readonly ndr_disclosure_status: string | null
  readonly rule_of_40_pct: number | null
  readonly cac_payback_months: number | null
  readonly cac_payback_method: string | null
  readonly ev_ntm_revenue_multiple: number | null
  readonly ev_multiple_basis: string | null
  readonly ai_pricing_shift_notes: string | null
  readonly evidence_tier: string
  readonly source_id: string
  readonly is_cohort_index_row: number
  readonly is_ai_pricing_pivot_case: number
}

interface RawSaturationRow {
  readonly panel_dimension: string
  readonly ring: string
  readonly source_regime: string
  readonly segment: string
  readonly metric_name: string
  readonly period: string
  readonly value: number
  readonly signed_value: number
  readonly unit: string
  readonly source_id: string
}

interface RawArchetypeRow {
  readonly id: string
  readonly name: string
  readonly archetype_class: string
  readonly is_negative_control: number
  readonly distribution_channel: string
  readonly monetization_and_ownership_model: string
  readonly code_commoditization_exposure_1_5: number
  readonly code_insulation_1_5: number
  readonly non_code_moat_strength_1_5: number
  readonly ownership_backlash_resilience_1_5: number
  readonly distribution_cac_defensibility_1_5: number
  readonly target_horizon_window: string
  readonly linked_rings: string
  readonly linked_blocker_ids: string
  readonly empirical_analog_product_ids: string
  readonly steelmanned_failure_mode: string
  readonly bull_confirmation_trigger: string
  readonly bear_falsification_trigger: string
  readonly evidence_tier: string
  readonly source_ids: string
  readonly analog_count: number
  readonly active_or_acquired_analog_count: number
  readonly non_survivor_analog_count: number
  readonly offline_perpetual_analog_count: number
}

interface RawAnalogRow {
  readonly product_id: string
  readonly name: string
  readonly segment: string
  readonly release_year: number
  readonly lifecycle_status: string
  readonly ownership_revocability_tier: string
  readonly analysis_duration_years: number
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly question_cluster_id: string
  readonly forecaster_type: string
  readonly horizon_bucket: string
  readonly question_text: string
  readonly resolution_metric_id: string
  readonly resolution_threshold: string
  readonly resolution_date: string
  readonly registered_at: string
  readonly git_commit_or_doi_anchor: string | null
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly outcome_resolved: number | null
  readonly is_preregistered: number
  readonly is_resolved: number
  readonly computed_brier_score: number | null
  readonly computed_log_loss: number | null
  readonly evidence_tier: string
  readonly issuer_org_id: string | null
  readonly issuer_org_name: string | null
  readonly source_id: string
  readonly source_sha256: string | null
  readonly linked_regime_ids: string
  readonly linked_blocker_ids: string
  readonly resolution_criteria_summary: string | null
  readonly rationale_and_anchor_summary: string | null
  readonly counter_evidence_summary: string | null
}

interface RawFindingRow {
  readonly finding_id: string
  readonly step_id: string
  readonly finding_kind: string
  readonly evidence_tier: string
  readonly confidence_level: string
  readonly title: string
  readonly headline_claim: string
  readonly quantitative_effect_summary: string
  readonly baseline_or_prior_refuted: string | null
  readonly counter_evidence_and_limits: string
  readonly falsification_trigger: string
  readonly source_ids: string
}

interface RawMilestoneRow {
  readonly event_id: string
  readonly date: string
  readonly epoch_id: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linked_entity_ids: string
  readonly source_id: string
}

interface RawMechanismRow {
  readonly id: string
  readonly name: string
  readonly loop_polarity: string
  readonly empirical_status: string
  readonly source_rings: string
  readonly target_rings: string
  readonly linked_paper_ids: string
  readonly mechanism_summary: string
  readonly transmission_channel: string
  readonly quantified_elasticity_or_threshold: string
  readonly linked_blocker_ids: string
  readonly favors_regime_ids: string
  readonly opposes_regime_ids: string
  readonly counter_mechanism_notes: string
  readonly source_ids: string
}

interface RawSourceRollup {
  readonly n: number
  readonly sha_ok: number
  readonly null_sha: number
  readonly open_cards: number
  readonly digests: number
  readonly cited: number
  readonly cites: number
}

const createDict = () => {
  const map = new Map<string, number>()
  const list: string[] = []
  const intern = (value: string): number => {
    const existing = map.get(value)
    if (existing !== undefined) return existing
    const idx = list.length
    map.set(value, idx)
    list.push(value)
    return idx
  }
  return { list, intern }
}

const assertEq = <T>(label: string, actual: T, expected: T): void => {
  if (actual !== expected) {
    throw new Error(
      `saas-apocalypse builder invariant failed: ${label} = ${String(actual)}, expected ${String(expected)}`
    )
  }
}

export const buildSaasApocalypseData = (paths?: { readonly dbPath?: string }): SaasApocalypsePayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const report = analyzeSaasApocalypse(dbPath)
  const forecastScorecard = scoreForecasts(dbPath).softwareSaasSlice
  const db = new Database(dbPath, { readonly: true })

  try {
    const srcDict = createDict()
    const orgDict = createDict()
    const orgNames: string[] = []
    const internOrg = (id: string, name: string): number => {
      const idx = orgDict.intern(id)
      if (idx === orgNames.length) orgNames.push(name)
      return idx
    }
    const tierDict = createDict()
    const segDict = createDict()
    const pricingDict = createDict()
    const eraDict = createDict()
    const ndrStatusDict = createDict()
    const cacMethodDict = createDict()
    const evBasisDict = createDict()
    const dimDict = createDict()
    const ringDict = createDict()
    const regimeDict = createDict()
    const unitDict = createDict()
    const metricDict = createDict()
    const countryDict = createDict()
    const horizonDict = createDict()
    const forecasterDict = createDict()

    const linked2dSources = new Set<string>()
    for (const r of db.query('SELECT DISTINCT source_id FROM v_saas_market_panel').all() as { source_id: string }[]) {
      linked2dSources.add(r.source_id)
    }

    const totalMarketRow = db.query('SELECT COUNT(*) AS n FROM v_saas_market_panel').get() as { n: number }

    const rawOrgNotes = db
      .query(
        `SELECT org_id, ai_pricing_shift_notes
         FROM v_saas_market_panel
         WHERE org_id IS NOT NULL AND ai_pricing_shift_notes IS NOT NULL AND period_kind IN ('annual', 'quarterly')`
      )
      .all() as { org_id: string; ai_pricing_shift_notes: string }[]
    const issuerNoteMap = new Map<string, string>()
    for (const r of rawOrgNotes) {
      if (!issuerNoteMap.has(r.org_id)) issuerNoteMap.set(r.org_id, r.ai_pricing_shift_notes)
    }

    const rawEq = db
      .query('SELECT * FROM v_saas_equilibrium_panel ORDER BY org_id ASC, fiscal_year_int ASC')
      .all() as RawEquilibriumRow[]

    const issuerIdxByOrg = new Map<string, number>()
    const issuers: IssuerTuple[] = []
    const ensureIssuer = (row: RawEquilibriumRow): number => {
      const existing = issuerIdxByOrg.get(row.org_id)
      if (existing !== undefined) return existing
      const idx = issuers.length
      issuerIdxByOrg.set(row.org_id, idx)
      issuers.push([
        internOrg(row.org_id, row.org_name ?? row.org_id),
        countryDict.intern(row.org_country_iso2 ?? 'US'),
        row.org_sec_cik,
        row.ticker_or_cohort,
        segDict.intern(row.segment),
        pricingDict.intern(row.pricing_model_type),
        row.is_exited_control_flag === 1 ? 1 : 0,
        row.has_ai_pricing_pivot_flag === 1 ? 1 : 0,
        row.is_pltr_outcome_outlier === 1 ? 1 : 0,
        issuerNoteMap.get(row.org_id) ?? null
      ])
      return idx
    }

    let matchedBenchmarkRows = 0
    let zoominfoMatchedRows = 0
    const annualPanel: AnnualPanelTuple[] = rawEq.map((row) => {
      const issuerIdx = ensureIssuer(row)
      if (row.benchmark_snapshot_id !== null) {
        matchedBenchmarkRows += 1
        if (row.org_id === 'zoominfo') zoominfoMatchedRows += 1
      }
      return [
        row.snapshot_id,
        issuerIdx,
        row.period,
        row.filing_type,
        row.period_end_date,
        eraDict.intern(row.era_class),
        row.revenue_usd_m,
        row.yoy_growth_pct,
        row.gross_margin_pct,
        row.operating_margin_pct,
        row.fcf_margin_pct,
        row.rd_pct_revenue,
        row.sbc_pct_revenue,
        row.sm_pct_revenue,
        row.rule_of_40_pct,
        tierDict.intern(row.evidence_tier),
        srcDict.intern(row.source_id),
        row.benchmark_snapshot_id,
        row.benchmark_ticker,
        row.net_dollar_retention_pct,
        row.ndr_disclosure_status !== null ? ndrStatusDict.intern(row.ndr_disclosure_status) : -1,
        row.cac_payback_months,
        row.cac_payback_method !== null ? cacMethodDict.intern(row.cac_payback_method) : -1,
        row.ev_ntm_revenue_multiple,
        row.ev_multiple_basis !== null ? evBasisDict.intern(row.ev_multiple_basis) : -1,
        row.benchmark_source_id !== null ? srcDict.intern(row.benchmark_source_id) : -1
      ]
    })

    const rawQ = db
      .query(
        `SELECT snapshot_id, org_id, ticker_or_cohort, period, filing_type, period_end_date,
                revenue_usd_m, yoy_growth_pct, gross_margin_pct, operating_margin_pct,
                fcf_margin_pct, rd_pct_revenue, sbc_pct_revenue, sm_pct_revenue,
                rule_of_40_pct, evidence_tier, source_id, ai_pricing_shift_notes
         FROM v_saas_market_panel
         WHERE period_kind = 'quarterly'
         ORDER BY org_id ASC, period ASC`
      )
      .all() as RawQuarterlyRow[]

    const qOrgSet = new Set<string>()
    const quarterlyPanel: QuarterlyPanelTuple[] = rawQ.map((row) => {
      const issuerIdx = issuerIdxByOrg.get(row.org_id)
      if (issuerIdx === undefined) {
        throw new Error(`Quarterly row ${row.snapshot_id} references unknown issuer ${row.org_id}`)
      }
      qOrgSet.add(row.org_id)
      return [
        row.snapshot_id,
        issuerIdx,
        row.period,
        row.filing_type,
        row.period_end_date,
        row.revenue_usd_m,
        row.yoy_growth_pct,
        row.gross_margin_pct,
        row.operating_margin_pct,
        row.fcf_margin_pct,
        row.rd_pct_revenue,
        row.sbc_pct_revenue,
        row.sm_pct_revenue,
        row.rule_of_40_pct,
        tierDict.intern(row.evidence_tier),
        srcDict.intern(row.source_id)
      ]
    })

    const rawBench = db
      .query(
        `SELECT snapshot_id, org_id, ticker_or_cohort, period, period_end_date, era_class, segment,
                pricing_model_type, yoy_growth_pct, gross_margin_pct, fcf_margin_pct,
                net_dollar_retention_pct, ndr_disclosure_status, rule_of_40_pct,
                cac_payback_months, cac_payback_method, ev_ntm_revenue_multiple, ev_multiple_basis,
                ai_pricing_shift_notes, evidence_tier, source_id,
                is_cohort_index_row, is_ai_pricing_pivot_case
         FROM v_saas_benchmarks_and_pivots
         ORDER BY ticker_or_cohort ASC, period ASC, snapshot_id ASC`
      )
      .all() as RawBenchmarkRow[]

    let exactNdrCount = 0
    let retiredNdrCount = 0
    let sub100NdrCount = 0
    let gaapCacCount = 0
    let surveyCacCount = 0
    let trailingLtmCount = 0
    for (const b of rawBench) {
      if (b.ndr_disclosure_status === 'exact_disclosed') exactNdrCount += 1
      if (b.ndr_disclosure_status === 'retired_from_10k') retiredNdrCount += 1
      if (b.net_dollar_retention_pct !== null && b.net_dollar_retention_pct < 100) sub100NdrCount += 1
      if (b.cac_payback_method === 'gaap_implied_gm_adjusted') gaapCacCount += 1
      if (b.cac_payback_method === 'survey_new_arr_median') surveyCacCount += 1
      if (b.ev_multiple_basis === 'trailing_ltm') trailingLtmCount += 1
    }

    const orgLookupRows = db.query('SELECT id, name FROM orgs').all() as { id: string; name: string }[]
    const orgNameLookup = new Map(orgLookupRows.map((r) => [r.id, r.name]))

    const cohortIndexes: CohortIndexTuple[] = rawBench
      .filter((b) => b.is_cohort_index_row === 1)
      .map((b) => [
        b.snapshot_id,
        b.ticker_or_cohort,
        b.period,
        b.period_end_date,
        eraDict.intern(b.era_class),
        segDict.intern(b.segment),
        b.yoy_growth_pct,
        b.gross_margin_pct,
        b.fcf_margin_pct,
        b.net_dollar_retention_pct,
        b.ndr_disclosure_status !== null ? ndrStatusDict.intern(b.ndr_disclosure_status) : -1,
        b.rule_of_40_pct,
        b.cac_payback_months,
        b.cac_payback_method !== null ? cacMethodDict.intern(b.cac_payback_method) : -1,
        b.ev_ntm_revenue_multiple,
        b.ev_multiple_basis !== null ? evBasisDict.intern(b.ev_multiple_basis) : -1,
        b.ai_pricing_shift_notes,
        tierDict.intern(b.evidence_tier),
        srcDict.intern(b.source_id)
      ])

    const pricingPivots: PricingPivotTuple[] = rawBench
      .filter((b) => b.is_ai_pricing_pivot_case === 1)
      .map((b) => [
        b.snapshot_id,
        b.org_id !== null ? internOrg(b.org_id, orgNameLookup.get(b.org_id) ?? b.org_id) : -1,
        b.ticker_or_cohort,
        b.period,
        b.period_end_date,
        eraDict.intern(b.era_class),
        segDict.intern(b.segment),
        pricingDict.intern(b.pricing_model_type),
        b.ai_pricing_shift_notes,
        tierDict.intern(b.evidence_tier),
        srcDict.intern(b.source_id)
      ])

    const rawSat = db
      .query(
        `SELECT panel_dimension, ring, source_regime, segment, metric_name, period, value, signed_value, unit, source_id
         FROM v_ai_micro_saas_saturation_panel
         ORDER BY panel_dimension ASC, source_regime ASC, metric_name ASC, period ASC`
      )
      .all() as RawSaturationRow[]

    const satGroups = new Map<string, RawSaturationRow[]>()
    const satMetrics = new Set<string>()
    for (const row of rawSat) {
      linked2dSources.add(row.source_id)
      satMetrics.add(row.metric_name)
      const key = `${row.panel_dimension}\u0000${row.ring}\u0000${row.source_regime}\u0000${row.segment}\u0000${row.metric_name}\u0000${row.unit}`
      let arr = satGroups.get(key)
      if (!arr) {
        arr = []
        satGroups.set(key, arr)
      }
      arr.push(row)
    }

    const saturationSeries: SaturationSeriesTuple[] = []
    for (const group of satGroups.values()) {
      const first = group[0]
      if (!first) continue
      const srcFreq = new Map<string, number>()
      for (const p of group) {
        srcFreq.set(p.source_id, (srcFreq.get(p.source_id) ?? 0) + 1)
      }
      let modalSrc = first.source_id
      let modalCount = 0
      for (const [sid, count] of srcFreq.entries()) {
        if (count > modalCount) {
          modalSrc = sid
          modalCount = count
        }
      }
      const defaultSrcIdx = srcDict.intern(modalSrc)
      const points: SaturationPointTuple[] = group.map((p) => {
        if (p.source_id === modalSrc) {
          return [p.period, p.value, p.signed_value]
        }
        return [p.period, p.value, p.signed_value, srcDict.intern(p.source_id)]
      })
      saturationSeries.push([
        dimDict.intern(first.panel_dimension),
        ringDict.intern(first.ring),
        regimeDict.intern(first.source_regime),
        segDict.intern(first.segment),
        metricDict.intern(first.metric_name),
        unitDict.intern(first.unit),
        defaultSrcIdx,
        points
      ])
    }

    const rawArch = db
      .query('SELECT * FROM v_post_ai_archetypes ORDER BY is_negative_control ASC, id ASC')
      .all() as RawArchetypeRow[]

    const analogIdSet = new Set<string>()
    const archetypes: ArchetypeTuple[] = rawArch.map((row) => {
      const analogIds = parseJsonStringArray(row.empirical_analog_product_ids)
      for (const id of analogIds) analogIdSet.add(id)
      const srcIds = parseJsonStringArray(row.source_ids)
      for (const sid of srcIds) linked2dSources.add(sid)
      return [
        row.id,
        row.name,
        row.archetype_class,
        row.is_negative_control === 1 ? 1 : 0,
        row.distribution_channel,
        row.monetization_and_ownership_model,
        row.code_commoditization_exposure_1_5,
        row.code_insulation_1_5,
        row.non_code_moat_strength_1_5,
        row.ownership_backlash_resilience_1_5,
        row.distribution_cac_defensibility_1_5,
        row.target_horizon_window,
        parseJsonStringArray(row.linked_rings),
        parseJsonStringArray(row.linked_blocker_ids),
        analogIds,
        row.steelmanned_failure_mode,
        row.bull_confirmation_trigger,
        row.bear_falsification_trigger,
        tierDict.intern(row.evidence_tier),
        srcIds.map((sid) => srcDict.intern(sid)),
        row.analog_count,
        row.active_or_acquired_analog_count,
        row.non_survivor_analog_count,
        row.offline_perpetual_analog_count
      ]
    })

    const analogIdList = [...analogIdSet].sort((a, b) => a.localeCompare(b))
    const analogPlaceholders = analogIdList.map(() => '?').join(',')
    const rawAnalogs = db
      .query(
        `SELECT product_id, name, segment, release_year, lifecycle_status,
                ownership_revocability_tier, analysis_duration_years
         FROM v_software_survival_panel
         WHERE product_id IN (${analogPlaceholders})
         ORDER BY product_id ASC`
      )
      .all(...analogIdList) as RawAnalogRow[]

    let analogActiveOrAcquiredCount = 0
    let analogNonSurvivorCount = 0
    let analogOfflinePerpetualCount = 0
    const analogs: AnalogTuple[] = rawAnalogs.map((row) => {
      if (row.lifecycle_status === 'active' || row.lifecycle_status === 'acquired') {
        analogActiveOrAcquiredCount += 1
      } else {
        analogNonSurvivorCount += 1
      }
      if (row.ownership_revocability_tier === 'offline_perpetual') {
        analogOfflinePerpetualCount += 1
      }
      return [
        row.product_id,
        row.name,
        segDict.intern(row.segment),
        row.release_year,
        row.lifecycle_status,
        row.ownership_revocability_tier,
        row.analysis_duration_years
      ]
    })

    const rawForecasts = db
      .query(
        `SELECT forecast_id, question_cluster_id, forecaster_type, horizon_bucket, question_text,
                resolution_metric_id, resolution_threshold, resolution_date, registered_at,
                git_commit_or_doi_anchor, probability_0_to_1, probability_low_0_to_1,
                probability_high_0_to_1, outcome_resolved, is_preregistered, is_resolved,
                computed_brier_score, computed_log_loss, evidence_tier, issuer_org_id,
                issuer_org_name, source_id, source_sha256, linked_regime_ids, linked_blocker_ids,
                resolution_criteria_summary, rationale_and_anchor_summary, counter_evidence_summary
         FROM v_software_saas_forecast_scorecard`
      )
      .all() as RawForecastRow[]

    const forecasts: ForecastTuple[] = rawForecasts.map((row) => {
      linked2dSources.add(row.source_id)
      const hasSha: 0 | 1 = row.source_sha256 !== null && row.source_sha256.length === 64 ? 1 : 0
      return [
        row.forecast_id,
        row.question_cluster_id,
        forecasterDict.intern(row.forecaster_type),
        horizonDict.intern(row.horizon_bucket),
        row.question_text,
        row.resolution_metric_id,
        row.resolution_threshold,
        row.resolution_date,
        row.registered_at,
        row.git_commit_or_doi_anchor,
        row.probability_0_to_1,
        row.probability_low_0_to_1,
        row.probability_high_0_to_1,
        row.outcome_resolved,
        row.is_preregistered === 1 ? 1 : 0,
        row.is_resolved === 1 ? 1 : 0,
        row.computed_brier_score,
        row.computed_log_loss,
        tierDict.intern(row.evidence_tier),
        row.issuer_org_id !== null ? internOrg(row.issuer_org_id, row.issuer_org_name ?? row.issuer_org_id) : -1,
        srcDict.intern(row.source_id),
        hasSha,
        parseJsonStringArray(row.linked_regime_ids),
        parseJsonStringArray(row.linked_blocker_ids),
        row.resolution_criteria_summary,
        row.rationale_and_anchor_summary,
        row.counter_evidence_summary
      ]
    })

    const rawFindings = db
      .query(
        `SELECT finding_id, step_id, finding_kind, evidence_tier, confidence_level, title,
                headline_claim, quantitative_effect_summary, baseline_or_prior_refuted,
                counter_evidence_and_limits, falsification_trigger, source_ids
         FROM v_synthesis_findings
         WHERE step_id LIKE 'P11.%'
         ORDER BY step_id ASC, finding_id ASC`
      )
      .all() as RawFindingRow[]

    const findings: FindingTuple[] = rawFindings.map((row) => {
      const srcIds = parseJsonStringArray(row.source_ids)
      return [
        row.finding_id,
        row.step_id,
        row.finding_kind,
        tierDict.intern(row.evidence_tier),
        row.confidence_level,
        row.title,
        row.headline_claim,
        row.quantitative_effect_summary,
        row.baseline_or_prior_refuted,
        row.counter_evidence_and_limits,
        row.falsification_trigger,
        srcIds.length,
        srcIds.slice(0, 4).map((sid) => srcDict.intern(sid))
      ]
    })

    const rawMilestones = db
      .query(
        `SELECT event_id, date, epoch_id, category, title, summary, linked_entity_ids, source_id
         FROM milestones
         WHERE source_id LIKE 'src-p11%'
         ORDER BY date ASC, event_id ASC`
      )
      .all() as RawMilestoneRow[]

    const milestones: MilestoneTuple[] = rawMilestones.map((row) => {
      linked2dSources.add(row.source_id)
      return [
        row.event_id,
        row.date,
        row.epoch_id,
        row.category,
        row.title,
        row.summary,
        parseJsonStringArray(row.linked_entity_ids),
        srcDict.intern(row.source_id)
      ]
    })

    const rawMechanisms = db
      .query(
        `SELECT id, name, loop_polarity, empirical_status, source_rings, target_rings,
                linked_paper_ids, mechanism_summary, transmission_channel,
                quantified_elasticity_or_threshold, linked_blocker_ids, favors_regime_ids,
                opposes_regime_ids, counter_mechanism_notes, source_ids
         FROM cross_ring_mechanisms
         WHERE source_rings LIKE '%2D%' OR target_rings LIKE '%2D%'
         ORDER BY id ASC`
      )
      .all() as RawMechanismRow[]

    const mechanisms: MechanismRecord[] = rawMechanisms.map((row) => {
      const srcIds = parseJsonStringArray(row.source_ids)
      return {
        id: row.id,
        name: row.name,
        loopPolarity: row.loop_polarity,
        empiricalStatus: row.empirical_status,
        sourceRings: parseJsonStringArray(row.source_rings),
        targetRings: parseJsonStringArray(row.target_rings),
        linkedPaperIds: parseJsonStringArray(row.linked_paper_ids),
        mechanismSummary: row.mechanism_summary,
        transmissionChannel: row.transmission_channel,
        quantifiedElasticityOrThreshold: row.quantified_elasticity_or_threshold,
        linkedBlockerIds: parseJsonStringArray(row.linked_blocker_ids),
        favorsRegimeIds: parseJsonStringArray(row.favors_regime_ids),
        opposesRegimeIds: parseJsonStringArray(row.opposes_regime_ids),
        counterMechanismNotes: row.counter_mechanism_notes,
        sourceCount: srcIds.length,
        repSrcIdxs: srcIds.slice(0, 4).map((sid) => srcDict.intern(sid))
      }
    })

    const p11Rollup = db
      .query(
        `SELECT COUNT(*) AS n,
                SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok,
                SUM(CASE WHEN content_sha256 IS NULL THEN 1 ELSE 0 END) AS null_sha,
                SUM(CASE WHEN storage_mode = 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards,
                SUM(CASE WHEN storage_mode != 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS digests,
                SUM(CASE WHEN citation_count IS NOT NULL AND citation_count > 0 THEN 1 ELSE 0 END) AS cited,
                COALESCE(SUM(citation_count), 0) AS cites
         FROM sources
         WHERE source_id LIKE 'src-p11%'`
      )
      .get() as RawSourceRollup

    const linkedList = [...linked2dSources]
    const linkedPlaceholders = linkedList.map(() => '?').join(',')
    const linkedRollup = db
      .query(
        `SELECT COUNT(*) AS n,
                SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok,
                SUM(CASE WHEN content_sha256 IS NULL THEN 1 ELSE 0 END) AS null_sha
         FROM sources
         WHERE source_id IN (${linkedPlaceholders})`
      )
      .get(...linkedList) as { readonly n: number; readonly sha_ok: number; readonly null_sha: number }

    const meta: SaasMeta = {
      generatedAt: report.generatedAt,
      totalMarketRows: totalMarketRow.n,
      annualRowCount: annualPanel.length,
      quarterlyRowCount: quarterlyPanel.length,
      matchedBenchmarkRows,
      cohortIndexRowCount: cohortIndexes.length,
      pricingPivotRowCount: pricingPivots.length,
      issuerCount: issuers.length,
      quarterlyIssuerCount: qOrgSet.size,
      desktopEdaControlCount: report.controlCohorts.desktopEdaControls.length,
      exitedControlCount: report.controlCohorts.exitedAcquiredControls.length,
      zoominfoMatchedRows,
      exactNdrCount,
      retiredNdrCount,
      sub100NdrCount,
      gaapCacCount,
      surveyCacCount,
      trailingLtmCount,
      saturationRowCount: rawSat.length,
      saturationSeriesCount: saturationSeries.length,
      saturationMetricCount: satMetrics.size,
      archetypeCount: archetypes.length,
      analogCount: analogs.length,
      analogActiveOrAcquiredCount,
      analogNonSurvivorCount,
      analogOfflinePerpetualCount,
      forecastCount: forecasts.length,
      forecastPreregisteredCount: forecastScorecard.totals.preregisteredCount,
      forecastExternalCount: forecastScorecard.totals.externalBaselineCount,
      forecastResolvedCount: forecastScorecard.totals.resolvedCount,
      findingCount: findings.length,
      milestoneCount: milestones.length,
      mechanismCount: mechanisms.length,
      phase11SourceCount: p11Rollup.n,
      phase11ShaVerifiedCount: p11Rollup.sha_ok,
      phase11NullShaCount: p11Rollup.null_sha,
      phase11OpenCardCount: p11Rollup.open_cards,
      phase11DigestCount: p11Rollup.digests,
      phase11CitedSourceCount: p11Rollup.cited,
      phase11TotalCitations: p11Rollup.cites,
      linkedSourceCount: linkedRollup.n,
      linkedSourceShaVerifiedCount: linkedRollup.sha_ok,
      linkedSourceNullShaCount: linkedRollup.null_sha,
      pooledSaasEquilibriumScore: null,
      nonInvestmentAdviceNotice: NON_INVESTMENT_ADVICE_NOTICE
    }

    assertEq('totalMarketRows', meta.totalMarketRows, 679)
    assertEq('annualRowCount', meta.annualRowCount, 283)
    assertEq('quarterlyRowCount', meta.quarterlyRowCount, 101)
    assertEq('matchedBenchmarkRows', meta.matchedBenchmarkRows, 267)
    assertEq('cohortIndexRowCount', meta.cohortIndexRowCount, 15)
    assertEq('pricingPivotRowCount', meta.pricingPivotRowCount, 13)
    assertEq('issuerCount', meta.issuerCount, 40)
    assertEq('quarterlyIssuerCount', meta.quarterlyIssuerCount, 34)
    assertEq('zoominfoMatchedRows', meta.zoominfoMatchedRows, 7)
    assertEq('saturationRowCount', meta.saturationRowCount, 456)
    assertEq('saturationSeriesCount', meta.saturationSeriesCount, 93)
    assertEq('archetypeCount', meta.archetypeCount, 9)
    assertEq('analogCount', meta.analogCount, 54)
    assertEq('forecastCount', meta.forecastCount, 31)
    assertEq('findingCount', meta.findingCount, 9)
    assertEq('milestoneCount', meta.milestoneCount, 16)
    assertEq('mechanismCount', meta.mechanismCount, 2)
    assertEq('phase11SourceCount', meta.phase11SourceCount, 594)
    assertEq('phase11ShaVerifiedCount', meta.phase11ShaVerifiedCount, 590)
    assertEq('phase11NullShaCount', meta.phase11NullShaCount, 4)
    assertEq('linkedSourceCount', meta.linkedSourceCount, 289)
    assertEq('linkedSourceShaVerifiedCount', meta.linkedSourceShaVerifiedCount, 285)
    assertEq('linkedSourceNullShaCount', meta.linkedSourceNullShaCount, 4)
    assertEq('pooledSaasEquilibriumScore', meta.pooledSaasEquilibriumScore, null)
    assertEq('pairedTestUnderpowered', report.ndrDisclosureAttrition.pairedTestUnderpowered, true)
    assertEq('controlSimplexPLast', report.negativeControlContrast.controlSimplexPLast, 1)
    assertEq('outcomeAgentSimplexPRank8', report.negativeControlContrast.outcomeAgentSimplexPRank8, 1)
    assertEq('otherClassificationCount', report.panelOverview.otherClassificationCount, 0)

    const analysis: SaasAnalysisSlice = {
      panelOverview: report.panelOverview,
      cohortEraSummaries: report.cohortEraSummaries,
      quarterlyBridge2026: report.quarterlyBridge2026,
      ndrDisclosureAttrition: report.ndrDisclosureAttrition,
      hypothesisTests: report.hypothesisTests,
      clusteredOlsModels: report.clusteredOlsModels,
      withinIssuerDid: report.withinIssuerDid,
      anchors: report.attentionCongestionCalibration.anchors,
      negativeControlContrast: report.negativeControlContrast,
      controlCohorts: report.controlCohorts,
      hypotheses: report.hypotheses,
      sixCounterEvidencePillars: report.sixCounterEvidencePillars,
      p1108ProvenanceAudit: report.p1108ProvenanceAudit,
      forecastScorecard
    }

    return {
      dicts: {
        srcs: srcDict.list,
        orgs: orgDict.list,
        orgNames,
        tiers: tierDict.list,
        segments: segDict.list,
        pricingModels: pricingDict.list,
        eras: eraDict.list,
        ndrStatuses: ndrStatusDict.list,
        cacMethods: cacMethodDict.list,
        evBases: evBasisDict.list,
        dims: dimDict.list,
        rings: ringDict.list,
        regimes: regimeDict.list,
        units: unitDict.list,
        metrics: metricDict.list,
        countries: countryDict.list,
        horizons: horizonDict.list,
        forecasterTypes: forecasterDict.list
      },
      meta,
      issuers,
      annualPanel,
      quarterlyPanel,
      cohortIndexes,
      pricingPivots,
      saturationSeries,
      archetypes,
      analogs,
      forecasts,
      findings,
      milestones,
      mechanisms,
      analysis
    }
  } finally {
    db.close()
  }
}
