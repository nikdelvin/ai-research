import type {
  AnalogTuple,
  AnnualPanelTuple,
  ArchetypeTuple,
  CohortIndexTuple,
  FindingTuple,
  ForecastTuple,
  IssuerTuple,
  MilestoneTuple,
  PricingPivotTuple,
  QuarterlyPanelTuple,
  SaasDicts,
  SaturationSeriesTuple
} from '@data/builders/saas-apocalypse'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

export const COHORT_ORDER = ['per_seat', 'hybrid_seat_usage', 'usage_consumption', 'outcome_based'] as const
export const ERA_ORDER = ['pre_ai', 'spanning', 'ai_era'] as const
export const SAT_DIM_ORDER = [
  'supply_velocity',
  'distribution_funnel_decay',
  'thin_wrapper_churn_and_mortality',
  'incumbent_cac_overlay'
] as const

export const COHORT_LABELS: Readonly<Record<string, string>> = {
  per_seat: 'Per-Seat',
  hybrid_seat_usage: 'Hybrid (Seat+Usage)',
  usage_consumption: 'Usage / Consumption',
  outcome_based: 'Outcome-Based (PLTR)',
  non_seat_hybrid_usage_outcome: 'Non-Seat Combined',
  non_seat_combined: 'Non-Seat Combined'
}

export const COHORT_COLORS: Readonly<Record<string, string>> = {
  per_seat: '#fb7185',
  hybrid_seat_usage: '#22d3ee',
  usage_consumption: '#fbbf24',
  outcome_based: '#a78bfa'
}

export const ERA_LABELS: Readonly<Record<string, string>> = {
  pre_ai: 'Pre-AI (2019–2022)',
  spanning: 'Spanning (2023)',
  ai_era: 'AI Era (2023–2026)'
}

export const DIM_LABELS: Readonly<Record<string, string>> = {
  supply_velocity: 'Supply Velocity',
  distribution_funnel_decay: 'Distribution Funnel Decay',
  thin_wrapper_churn_and_mortality: 'Thin-Wrapper Churn & Mortality',
  incumbent_cac_overlay: 'Incumbent CAC Overlay'
}

export const NDR_STATUS_LABELS: Readonly<Record<string, string>> = {
  exact_disclosed: 'Exact Disclosed',
  retired_from_10k: 'Retired from 10-K',
  qualitative_or_threshold: 'Qualitative / Threshold',
  never_disclosed: 'Never Disclosed',
  cohort_survey_median: 'Survey Median',
  null: 'Unreported'
}

export const CANONICAL_PROFILES: ReadonlyArray<{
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

export const round = (x: number, digits = 6): number => {
  const f = 10 ** digits
  return Math.round(x * f) / f
}

/**
 * Symmetric round-half-away-from-zero matching SQLite ROUND() and normalizing -0 to 0.
 */
export const symRound = (x: number, digits = 2): number => {
  const f = 10 ** digits
  const r = (Math.sign(x) * Math.round(Math.abs(x) * f)) / f
  return Object.is(r, -0) ? 0 : r
}

export const median = (vals: readonly number[]): number | null => {
  if (vals.length === 0) return null
  const sorted = [...vals].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const hi = sorted[mid]
  if (hi === undefined) return null
  if (sorted.length % 2 === 1) return hi
  const lo = sorted[mid - 1]
  return lo === undefined ? hi : (lo + hi) / 2
}

export const mean = (vals: readonly number[]): number | null => {
  if (vals.length === 0) return null
  let sum = 0
  for (const v of vals) sum += v
  return sum / vals.length
}

const erfc = (x: number): number => {
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * ax)
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  const res = poly * Math.exp(-ax * ax)
  return x >= 0 ? res : 2 - res
}

const normalTwoSidedP = (z: number): number => Math.min(1, Math.max(0, erfc(Math.abs(z) / Math.SQRT2)))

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
    if (tCount > 1) tieTerm += tCount * tCount * tCount - tCount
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

export interface UnpackedIssuer {
  readonly issuerIdx: number
  readonly org_id: string
  readonly org_name: string
  readonly org_country_iso2: string
  readonly org_sec_cik: string | null
  readonly ticker_or_cohort: string
  readonly segment: string
  readonly pricing_model_type: string
  readonly pricing_cohort_binary: 'per_seat' | 'non_seat_hybrid_usage_outcome'
  readonly is_exited_control_flag: 0 | 1
  readonly has_ai_pricing_pivot_flag: 0 | 1
  readonly is_pltr_outcome_outlier: 0 | 1
  readonly ai_pricing_shift_notes: string | null
}

export interface UnpackedAnnualRow {
  readonly snapshot_id: string
  readonly issuerIdx: number
  readonly org_id: string
  readonly org_name: string
  readonly org_country_iso2: string
  readonly org_sec_cik: string | null
  readonly ticker_or_cohort: string
  readonly period: string
  readonly fiscal_year_int: number
  readonly filing_type: string | null
  readonly period_end_date: string | null
  readonly era_class: string
  readonly segment: string
  readonly pricing_model_type: string
  readonly pricing_cohort_binary: 'per_seat' | 'non_seat_hybrid_usage_outcome'
  readonly is_exited_control_flag: 0 | 1
  readonly has_ai_pricing_pivot_flag: 0 | 1
  readonly is_pltr_outcome_outlier: 0 | 1
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly operating_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly rd_pct_revenue: number | null
  readonly sbc_pct_revenue: number | null
  readonly sm_pct_revenue: number | null
  readonly rule_of_40_pct: number | null
  readonly is_rule_of_40_pass: number | null
  readonly gaap_op_to_fcf_sbc_wedge_pp: number | null
  readonly rule_of_x_2x: number | null
  readonly sm_to_rd_ratio: number | null
  readonly evidence_tier: string
  readonly source_id: string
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
  readonly benchmark_source_id: string | null
}

export interface UnpackedQuarterlyRow {
  readonly snapshot_id: string
  readonly org_id: string
  readonly org_name: string
  readonly ticker_or_cohort: string
  readonly period: string
  readonly filing_type: string | null
  readonly period_end_date: string | null
  readonly segment: string
  readonly pricing_model_type: string
  readonly is_pltr_outcome_outlier: 0 | 1
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly operating_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly rd_pct_revenue: number | null
  readonly sbc_pct_revenue: number | null
  readonly sm_pct_revenue: number | null
  readonly rule_of_40_pct: number | null
  readonly is_rule_of_40_pass: number | null
  readonly gaap_op_to_fcf_sbc_wedge_pp: number | null
  readonly evidence_tier: string
  readonly source_id: string
}

export interface UnpackedCohortIndexRow {
  readonly snapshot_id: string
  readonly ticker_or_cohort: string
  readonly period: string
  readonly period_end_date: string | null
  readonly era_class: string
  readonly segment: string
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
}

export interface UnpackedPricingPivotRow {
  readonly snapshot_id: string
  readonly org_id: string | null
  readonly org_name: string
  readonly ticker_or_cohort: string
  readonly period: string
  readonly period_end_date: string | null
  readonly era_class: string
  readonly segment: string
  readonly pricing_model_type: string
  readonly ai_pricing_shift_notes: string | null
  readonly evidence_tier: string
  readonly source_id: string
}

export interface UnpackedSaturationRow {
  readonly panel_dimension: string
  readonly ring: string
  readonly source_regime: string
  readonly segment: string
  readonly metric_name: string
  readonly unit: string
  readonly period: string
  readonly value: number
  readonly signed_value: number
  readonly source_id: string
}

export interface UnpackedSaturationSeries {
  readonly panel_dimension: string
  readonly ring: string
  readonly source_regime: string
  readonly segment: string
  readonly metric_name: string
  readonly unit: string
  readonly default_source_id: string
  readonly points: readonly {
    readonly period: string
    readonly value: number
    readonly signed_value: number
    readonly source_id: string
  }[]
}

export interface UnpackedArchetype {
  readonly id: string
  readonly name: string
  readonly archetypeClass: string
  readonly isNegativeControl: boolean
  readonly distributionChannel: string
  readonly monetizationAndOwnership: string
  readonly codeExposure: number
  readonly codeInsulation: number
  readonly nonCodeMoat: number
  readonly ownershipResilience: number
  readonly distributionCac: number
  readonly targetHorizonWindow: string
  readonly linkedRings: readonly string[]
  readonly linkedBlockerIds: readonly string[]
  readonly empiricalAnalogProductIds: readonly string[]
  readonly steelmannedFailureMode: string
  readonly bullConfirmationTrigger: string
  readonly bearFalsificationTrigger: string
  readonly evidenceTier: string
  readonly sourceIds: readonly string[]
  readonly analogCount: number
  readonly activeOrAcquiredCount: number
  readonly nonSurvivorCount: number
  readonly offlinePerpetualCount: number
}

export interface UnpackedAnalog {
  readonly product_id: string
  readonly name: string
  readonly segment: string
  readonly release_year: number
  readonly lifecycle_status: string
  readonly ownership_revocability_tier: string
  readonly analysis_duration_years: number
}

export interface UnpackedForecast {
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
  readonly is_preregistered: boolean
  readonly is_resolved: boolean
  readonly computed_brier_score: number | null
  readonly computed_log_loss: number | null
  readonly evidence_tier: string
  readonly issuer_org_id: string | null
  readonly issuer_org_name: string | null
  readonly source_id: string
  readonly has_sha: boolean
  readonly linked_regime_ids: readonly string[]
  readonly linked_blocker_ids: readonly string[]
  readonly resolution_criteria_summary: string | null
  readonly rationale_and_anchor_summary: string | null
  readonly counter_evidence_summary: string | null
}

export interface UnpackedFinding {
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
  readonly source_count: number
  readonly rep_source_ids: readonly string[]
}

export interface UnpackedMilestone {
  readonly event_id: string
  readonly date: string
  readonly epoch_id: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linked_entity_ids: readonly string[]
  readonly source_id: string
}

const optDict = (arr: readonly string[], idx: number): string | null => (idx >= 0 ? (arr[idx] ?? null) : null)

export const unpackIssuers = (issuers: readonly IssuerTuple[], dicts: SaasDicts): UnpackedIssuer[] =>
  issuers.map((t, issuerIdx) => {
    const pricing = dicts.pricingModels[t[5]] ?? 'per_seat'
    return {
      issuerIdx,
      org_id: dicts.orgs[t[0]] ?? '',
      org_name: dicts.orgNames[t[0]] ?? '',
      org_country_iso2: dicts.countries[t[1]] ?? 'US',
      org_sec_cik: t[2],
      ticker_or_cohort: t[3],
      segment: dicts.segments[t[4]] ?? 'b2b_web_saas',
      pricing_model_type: pricing,
      pricing_cohort_binary: pricing === 'per_seat' ? 'per_seat' : 'non_seat_hybrid_usage_outcome',
      is_exited_control_flag: t[6],
      has_ai_pricing_pivot_flag: t[7],
      is_pltr_outcome_outlier: t[8],
      ai_pricing_shift_notes: t[9]
    }
  })

export const unpackAnnualPanel = (
  rows: readonly AnnualPanelTuple[],
  issuers: readonly UnpackedIssuer[],
  dicts: SaasDicts
): UnpackedAnnualRow[] =>
  rows.map((t) => {
    const iss = issuers[t[1]]
    const yoy = t[7]
    const op = t[9]
    const fcf = t[10]
    const rd = t[11]
    const sm = t[13]
    const r40 = t[14]
    const ndrPct = t[19]
    const ndrStatus = optDict(dicts.ndrStatuses, t[20])
    const cacMo = t[21]
    const cacMethod = optDict(dicts.cacMethods, t[22])
    const evNtm = t[23]
    const evBasis = optDict(dicts.evBases, t[24])
    return {
      snapshot_id: t[0],
      issuerIdx: t[1],
      org_id: iss?.org_id ?? '',
      org_name: iss?.org_name ?? '',
      org_country_iso2: iss?.org_country_iso2 ?? 'US',
      org_sec_cik: iss?.org_sec_cik ?? null,
      ticker_or_cohort: iss?.ticker_or_cohort ?? '',
      period: t[2],
      fiscal_year_int: Number(t[2]),
      filing_type: t[3],
      period_end_date: t[4],
      era_class: dicts.eras[t[5]] ?? '',
      segment: iss?.segment ?? 'b2b_web_saas',
      pricing_model_type: iss?.pricing_model_type ?? 'per_seat',
      pricing_cohort_binary: iss?.pricing_cohort_binary ?? 'per_seat',
      is_exited_control_flag: iss?.is_exited_control_flag ?? 0,
      has_ai_pricing_pivot_flag: iss?.has_ai_pricing_pivot_flag ?? 0,
      is_pltr_outcome_outlier: iss?.is_pltr_outcome_outlier ?? 0,
      revenue_usd_m: t[6],
      yoy_growth_pct: yoy,
      gross_margin_pct: t[8],
      operating_margin_pct: op,
      fcf_margin_pct: fcf,
      rd_pct_revenue: rd,
      sbc_pct_revenue: t[12],
      sm_pct_revenue: sm,
      rule_of_40_pct: r40,
      is_rule_of_40_pass: r40 === null ? null : r40 >= 40 ? 1 : 0,
      gaap_op_to_fcf_sbc_wedge_pp: fcf !== null && op !== null ? symRound(fcf - op, 2) : null,
      rule_of_x_2x: yoy !== null && fcf !== null ? symRound(2 * yoy + fcf, 2) : null,
      sm_to_rd_ratio: sm !== null && rd !== null && rd > 0 ? symRound(sm / rd, 4) : null,
      evidence_tier: dicts.tiers[t[15]] ?? '',
      source_id: dicts.srcs[t[16]] ?? '',
      benchmark_snapshot_id: t[17],
      benchmark_ticker: t[18],
      net_dollar_retention_pct: ndrPct,
      ndr_disclosure_status: ndrStatus,
      ndr_exact_disclosed_pct: ndrStatus === 'exact_disclosed' ? ndrPct : null,
      cac_payback_months: cacMo,
      cac_payback_method: cacMethod,
      cac_payback_gaap_implied_mo: cacMethod === 'gaap_implied_gm_adjusted' ? cacMo : null,
      ev_ntm_revenue_multiple: evNtm,
      ev_multiple_basis: evBasis,
      ev_multiple_forward_ntm: evBasis !== null && evBasis !== 'trailing_ltm' ? evNtm : null,
      benchmark_source_id: optDict(dicts.srcs, t[25])
    }
  })

export const unpackQuarterlyPanel = (
  rows: readonly QuarterlyPanelTuple[],
  issuers: readonly UnpackedIssuer[],
  dicts: SaasDicts
): UnpackedQuarterlyRow[] =>
  rows.map((t) => {
    const iss = issuers[t[1]]
    const op = t[8]
    const fcf = t[9]
    const r40 = t[13]
    return {
      snapshot_id: t[0],
      org_id: iss?.org_id ?? '',
      org_name: iss?.org_name ?? '',
      ticker_or_cohort: iss?.ticker_or_cohort ?? '',
      period: t[2],
      filing_type: t[3],
      period_end_date: t[4],
      segment: iss?.segment ?? 'b2b_web_saas',
      pricing_model_type: iss?.pricing_model_type ?? 'per_seat',
      is_pltr_outcome_outlier: iss?.is_pltr_outcome_outlier ?? 0,
      revenue_usd_m: t[5],
      yoy_growth_pct: t[6],
      gross_margin_pct: t[7],
      operating_margin_pct: op,
      fcf_margin_pct: fcf,
      rd_pct_revenue: t[10],
      sbc_pct_revenue: t[11],
      sm_pct_revenue: t[12],
      rule_of_40_pct: r40,
      is_rule_of_40_pass: r40 === null ? null : r40 >= 40 ? 1 : 0,
      gaap_op_to_fcf_sbc_wedge_pp: fcf !== null && op !== null ? symRound(fcf - op, 2) : null,
      evidence_tier: dicts.tiers[t[14]] ?? '',
      source_id: dicts.srcs[t[15]] ?? ''
    }
  })

export const unpackCohortIndexes = (rows: readonly CohortIndexTuple[], dicts: SaasDicts): UnpackedCohortIndexRow[] =>
  rows.map((t) => ({
    snapshot_id: t[0],
    ticker_or_cohort: t[1],
    period: t[2],
    period_end_date: t[3],
    era_class: dicts.eras[t[4]] ?? '',
    segment: dicts.segments[t[5]] ?? '',
    yoy_growth_pct: t[6],
    gross_margin_pct: t[7],
    fcf_margin_pct: t[8],
    net_dollar_retention_pct: t[9],
    ndr_disclosure_status: optDict(dicts.ndrStatuses, t[10]),
    rule_of_40_pct: t[11],
    cac_payback_months: t[12],
    cac_payback_method: optDict(dicts.cacMethods, t[13]),
    ev_ntm_revenue_multiple: t[14],
    ev_multiple_basis: optDict(dicts.evBases, t[15]),
    ai_pricing_shift_notes: t[16],
    evidence_tier: dicts.tiers[t[17]] ?? '',
    source_id: dicts.srcs[t[18]] ?? ''
  }))

export const unpackPricingPivots = (rows: readonly PricingPivotTuple[], dicts: SaasDicts): UnpackedPricingPivotRow[] =>
  rows.map((t) => ({
    snapshot_id: t[0],
    org_id: optDict(dicts.orgs, t[1]),
    org_name: t[1] >= 0 ? (dicts.orgNames[t[1]] ?? t[2]) : t[2],
    ticker_or_cohort: t[2],
    period: t[3],
    period_end_date: t[4],
    era_class: dicts.eras[t[5]] ?? '',
    segment: dicts.segments[t[6]] ?? '',
    pricing_model_type: dicts.pricingModels[t[7]] ?? '',
    ai_pricing_shift_notes: t[8],
    evidence_tier: dicts.tiers[t[9]] ?? '',
    source_id: dicts.srcs[t[10]] ?? ''
  }))

export const unpackSaturationSeriesList = (
  series: readonly SaturationSeriesTuple[],
  dicts: SaasDicts
): UnpackedSaturationSeries[] =>
  series.map((s) => {
    const defaultSrc = dicts.srcs[s[6]] ?? ''
    return {
      panel_dimension: dicts.dims[s[0]] ?? '',
      ring: dicts.rings[s[1]] ?? '',
      source_regime: dicts.regimes[s[2]] ?? '',
      segment: dicts.segments[s[3]] ?? '',
      metric_name: dicts.metrics[s[4]] ?? '',
      unit: dicts.units[s[5]] ?? '',
      default_source_id: defaultSrc,
      points: s[7].map((p) => ({
        period: p[0],
        value: p[1],
        signed_value: p[2],
        source_id: p.length === 4 ? (dicts.srcs[p[3]] ?? defaultSrc) : defaultSrc
      }))
    }
  })

export const unpackSaturationSeries = (
  series: readonly SaturationSeriesTuple[],
  dicts: SaasDicts
): UnpackedSaturationRow[] => {
  const out: UnpackedSaturationRow[] = []
  for (const s of unpackSaturationSeriesList(series, dicts)) {
    for (const p of s.points) {
      out.push({
        panel_dimension: s.panel_dimension,
        ring: s.ring,
        source_regime: s.source_regime,
        segment: s.segment,
        metric_name: s.metric_name,
        unit: s.unit,
        period: p.period,
        value: p.value,
        signed_value: p.signed_value,
        source_id: p.source_id
      })
    }
  }
  return out
}

export const unpackArchetypes = (rows: readonly ArchetypeTuple[], dicts: SaasDicts): UnpackedArchetype[] =>
  rows.map((t) => ({
    id: t[0],
    name: t[1],
    archetypeClass: t[2],
    isNegativeControl: t[3] === 1,
    distributionChannel: t[4],
    monetizationAndOwnership: t[5],
    codeExposure: t[6],
    codeInsulation: t[7],
    nonCodeMoat: t[8],
    ownershipResilience: t[9],
    distributionCac: t[10],
    targetHorizonWindow: t[11],
    linkedRings: t[12],
    linkedBlockerIds: t[13],
    empiricalAnalogProductIds: t[14],
    steelmannedFailureMode: t[15],
    bullConfirmationTrigger: t[16],
    bearFalsificationTrigger: t[17],
    evidenceTier: dicts.tiers[t[18]] ?? '',
    sourceIds: t[19].map((i) => dicts.srcs[i] ?? ''),
    analogCount: t[20],
    activeOrAcquiredCount: t[21],
    nonSurvivorCount: t[22],
    offlinePerpetualCount: t[23]
  }))

export const unpackAnalogs = (rows: readonly AnalogTuple[], dicts: SaasDicts): UnpackedAnalog[] =>
  rows.map((t) => ({
    product_id: t[0],
    name: t[1],
    segment: dicts.segments[t[2]] ?? '',
    release_year: t[3],
    lifecycle_status: t[4],
    ownership_revocability_tier: t[5],
    analysis_duration_years: t[6]
  }))

export const unpackForecasts = (rows: readonly ForecastTuple[], dicts: SaasDicts): UnpackedForecast[] =>
  rows.map((t) => ({
    forecast_id: t[0],
    question_cluster_id: t[1],
    forecaster_type: dicts.forecasterTypes[t[2]] ?? '',
    horizon_bucket: dicts.horizons[t[3]] ?? '',
    question_text: t[4],
    resolution_metric_id: t[5],
    resolution_threshold: t[6],
    resolution_date: t[7],
    registered_at: t[8],
    git_commit_or_doi_anchor: t[9],
    probability_0_to_1: t[10],
    probability_low_0_to_1: t[11],
    probability_high_0_to_1: t[12],
    outcome_resolved: t[13],
    is_preregistered: t[14] === 1,
    is_resolved: t[15] === 1,
    computed_brier_score: t[16],
    computed_log_loss: t[17],
    evidence_tier: dicts.tiers[t[18]] ?? '',
    issuer_org_id: optDict(dicts.orgs, t[19]),
    issuer_org_name: t[19] >= 0 ? (dicts.orgNames[t[19]] ?? null) : null,
    source_id: dicts.srcs[t[20]] ?? '',
    has_sha: t[21] === 1,
    linked_regime_ids: t[22],
    linked_blocker_ids: t[23],
    resolution_criteria_summary: t[24],
    rationale_and_anchor_summary: t[25],
    counter_evidence_summary: t[26]
  }))

export const unpackFindings = (rows: readonly FindingTuple[], dicts: SaasDicts): UnpackedFinding[] =>
  rows.map((t) => ({
    finding_id: t[0],
    step_id: t[1],
    finding_kind: t[2],
    evidence_tier: dicts.tiers[t[3]] ?? '',
    confidence_level: t[4],
    title: t[5],
    headline_claim: t[6],
    quantitative_effect_summary: t[7],
    baseline_or_prior_refuted: t[8],
    counter_evidence_and_limits: t[9],
    falsification_trigger: t[10],
    source_count: t[11],
    rep_source_ids: t[12].map((i) => dicts.srcs[i] ?? '')
  }))

export const unpackMilestones = (rows: readonly MilestoneTuple[], dicts: SaasDicts): UnpackedMilestone[] =>
  rows.map((t) => ({
    event_id: t[0],
    date: t[1],
    epoch_id: t[2],
    category: t[3],
    title: t[4],
    summary: t[5],
    linked_entity_ids: t[6],
    source_id: dicts.srcs[t[7]] ?? ''
  }))

export interface ArchetypeVectorLike {
  readonly id: string
  readonly name: string
  readonly archetypeClass: string
  readonly isNegativeControl: boolean
  readonly targetHorizonWindow: string
  readonly codeInsulation: number
  readonly nonCodeMoat: number
  readonly ownershipResilience: number
  readonly distributionCac: number
}

const toVector = (a: ArchetypeVectorLike): readonly [number, number, number, number] => [
  a.codeInsulation,
  a.nonCodeMoat,
  a.ownershipResilience,
  a.distributionCac
]

export interface CesSweepRow {
  readonly alpha: number
  readonly sigma: number
  readonly pDistOverPCode: number
  readonly distToCodeRatio: number
  readonly distShare: number
  readonly codeShare: number
}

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

export interface AttentionCongestionPoint {
  readonly label: string
  readonly entryCostRatio: number
  readonly congestionEta: number
  readonly zeroClickShare: number
  readonly supplyAmplifier: number
  readonly funnelDecayAmplifier: number
  readonly cacMultiplier: number
}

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

export const computeParetoFrontier = (archetypes: readonly ArchetypeVectorLike[]): ParetoFrontierResult => {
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

export const runSimplexWeightSweep = (
  archetypes: readonly ArchetypeVectorLike[],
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

export const normalizeWeights = (
  raw: readonly [number, number, number, number]
): readonly [number, number, number, number] => {
  const clamped: [number, number, number, number] = [
    Math.max(0, raw[0]),
    Math.max(0, raw[1]),
    Math.max(0, raw[2]),
    Math.max(0, raw[3])
  ]
  const sum = clamped[0] + clamped[1] + clamped[2] + clamped[3]
  if (sum <= 0) return [0.25, 0.25, 0.25, 0.25]
  return [clamped[0] / sum, clamped[1] / sum, clamped[2] / sum, clamped[3] / sum]
}

export interface ScoredArchetypeItem {
  readonly id: string
  readonly name: string
  readonly archetypeClass: string
  readonly targetHorizonWindow: string
  readonly isNegativeControl: boolean
  readonly score: number
  readonly rank: number
  readonly vector: readonly [number, number, number, number]
}

export const scoreArchetypesWithWeights = (
  archetypes: readonly ArchetypeVectorLike[],
  rawWeights: readonly [number, number, number, number]
): readonly ScoredArchetypeItem[] => {
  const w = normalizeWeights(rawWeights)
  const scored = archetypes.map((a) => {
    const v = toVector(a)
    const s = w[0] * v[0] + w[1] * v[1] + w[2] * v[2] + w[3] * v[3]
    return { a, v, score: round(s, 4) }
  })
  return scored
    .map((item) => ({
      id: item.a.id,
      name: item.a.name,
      archetypeClass: item.a.archetypeClass,
      targetHorizonWindow: item.a.targetHorizonWindow,
      isNegativeControl: item.a.isNegativeControl,
      score: item.score,
      rank: 1 + scored.filter((o) => o.score > item.score + 1e-12).length,
      vector: item.v
    }))
    .sort((a, b) => a.rank - b.rank || b.score - a.score || a.id.localeCompare(b.id))
}

export interface FilteredCohortSummary {
  readonly rowCount: number
  readonly issuerCount: number
  readonly evNtmMedian: number | null
  readonly ndrExactMedian: number | null
  readonly ndrExactCount: number
  readonly ndrSub100Count: number
  readonly cacGaapMedian: number | null
  readonly yoyMedian: number | null
  readonly fcfMedian: number | null
  readonly ruleOf40Median: number | null
  readonly ruleOfXMedian: number | null
  readonly smToRdMedian: number | null
}

export const summarizeFilteredCohort = (rows: readonly UnpackedAnnualRow[]): FilteredCohortSummary => {
  const issuers = new Set(rows.map((r) => r.org_id))
  const ev = rows.map((r) => r.ev_multiple_forward_ntm).filter((v): v is number => v !== null)
  const ndr = rows.map((r) => r.ndr_exact_disclosed_pct).filter((v): v is number => v !== null)
  const cac = rows.map((r) => r.cac_payback_gaap_implied_mo).filter((v): v is number => v !== null)
  const yoy = rows.map((r) => r.yoy_growth_pct).filter((v): v is number => v !== null)
  const fcf = rows.map((r) => r.fcf_margin_pct).filter((v): v is number => v !== null)
  const r40 = rows.map((r) => r.rule_of_40_pct).filter((v): v is number => v !== null)
  const rx = rows.map((r) => r.rule_of_x_2x).filter((v): v is number => v !== null)
  const smrd = rows.map((r) => r.sm_to_rd_ratio).filter((v): v is number => v !== null)
  const rOpt = (v: number | null): number | null => (v === null ? null : round(v, 2))
  return {
    rowCount: rows.length,
    issuerCount: issuers.size,
    evNtmMedian: rOpt(median(ev)),
    ndrExactMedian: rOpt(median(ndr)),
    ndrExactCount: ndr.length,
    ndrSub100Count: ndr.filter((v) => v < 100).length,
    cacGaapMedian: rOpt(median(cac)),
    yoyMedian: rOpt(median(yoy)),
    fcfMedian: rOpt(median(fcf)),
    ruleOf40Median: rOpt(median(r40)),
    ruleOfXMedian: rOpt(median(rx)),
    smToRdMedian: rOpt(median(smrd))
  }
}

export interface PanelFilterOpts {
  readonly issuerId?: string
  readonly cohort?: string
  readonly era?: string
  readonly segment?: string
  readonly exPltr?: boolean
  readonly query?: string
}

export const filterPanelRows = (
  rows: readonly UnpackedAnnualRow[],
  opts: PanelFilterOpts = {}
): UnpackedAnnualRow[] => {
  const q = (opts.query ?? '').trim().toLowerCase()
  const issuerId = (opts.issuerId ?? '').trim()
  return rows.filter((r) => {
    if (issuerId.length > 0) {
      if (r.org_id !== issuerId) return false
    } else if (opts.exPltr && r.is_pltr_outcome_outlier === 1) {
      return false
    }
    if (opts.cohort && opts.cohort !== 'all' && r.pricing_model_type !== opts.cohort) return false
    if (opts.era && opts.era !== 'all' && r.era_class !== opts.era) return false
    if (opts.segment && opts.segment !== 'all' && r.segment !== opts.segment) return false
    if (q.length > 0) {
      const hay =
        `${r.org_id} ${r.org_name} ${r.ticker_or_cohort} ${r.benchmark_ticker ?? ''} ${r.period} ${r.pricing_model_type} ${r.ndr_disclosure_status ?? ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterPivotRows = (rows: readonly UnpackedPricingPivotRow[], query = ''): UnpackedPricingPivotRow[] => {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return [...rows]
  return rows.filter((r) =>
    `${r.org_name} ${r.ticker_or_cohort} ${r.period} ${r.pricing_model_type} ${r.ai_pricing_shift_notes ?? ''}`
      .toLowerCase()
      .includes(q)
  )
}

export interface SaturationFilterOpts {
  readonly dim?: string
  readonly regime?: string
  readonly metric?: string
  readonly query?: string
}

export const filterSaturationRows = (
  rows: readonly UnpackedSaturationRow[],
  opts: SaturationFilterOpts = {}
): UnpackedSaturationRow[] => {
  const q = (opts.query ?? '').trim().toLowerCase()
  return rows.filter((r) => {
    if (opts.dim && opts.dim !== 'all' && r.panel_dimension !== opts.dim) return false
    if (opts.regime && opts.regime !== 'all' && r.source_regime !== opts.regime) return false
    if (opts.metric && opts.metric !== 'all' && r.metric_name !== opts.metric) return false
    if (q.length > 0) {
      const hay =
        `${r.panel_dimension} ${r.source_regime} ${r.metric_name} ${r.period} ${r.unit} ${r.source_id}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterForecastRows = (
  rows: readonly UnpackedForecast[],
  query = '',
  horizon = 'all'
): UnpackedForecast[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (horizon !== 'all' && r.horizon_bucket !== horizon) return false
    if (q.length > 0) {
      const hay =
        `${r.forecast_id} ${r.forecaster_type} ${r.horizon_bucket} ${r.question_text} ${r.resolution_threshold}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const buildPanelCsvRows = (rows: readonly UnpackedAnnualRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    snapshot_id: r.snapshot_id,
    org_id: r.org_id,
    ticker: r.ticker_or_cohort,
    benchmark_ticker: r.benchmark_ticker ?? '',
    period: r.period,
    era_class: r.era_class,
    segment: r.segment,
    pricing_model: r.pricing_model_type,
    revenue_usd_m: r.revenue_usd_m,
    yoy_growth_pct: r.yoy_growth_pct,
    fcf_margin_pct: r.fcf_margin_pct,
    rule_of_40_pct: r.rule_of_40_pct,
    rule_of_x_2x: r.rule_of_x_2x,
    sm_to_rd_ratio: r.sm_to_rd_ratio,
    ndr_exact_pct: r.ndr_exact_disclosed_pct,
    ndr_status: r.ndr_disclosure_status ?? '',
    cac_payback_gaap_mo: r.cac_payback_gaap_implied_mo,
    ev_forward_ntm: r.ev_multiple_forward_ntm,
    ev_basis: r.ev_multiple_basis ?? '',
    source_id: r.source_id
  }))

export const buildPivotCsvRows = (
  pivots: readonly UnpackedPricingPivotRow[],
  indexes: readonly UnpackedCohortIndexRow[]
): Record<string, CsvPrimitive>[] => [
  ...pivots.map((p) => ({
    kind: 'pricing_pivot',
    ticker_or_cohort: p.ticker_or_cohort,
    period: p.period,
    pricing_model: p.pricing_model_type,
    ev_ntm: null,
    notes: p.ai_pricing_shift_notes ?? '',
    source_id: p.source_id
  })),
  ...indexes.map((i) => ({
    kind: 'cohort_index',
    ticker_or_cohort: i.ticker_or_cohort,
    period: i.period,
    pricing_model: 'cohort_index',
    ev_ntm: i.ev_ntm_revenue_multiple,
    notes: i.ai_pricing_shift_notes ?? '',
    source_id: i.source_id
  }))
]

export const buildSaturationCsvRows = (rows: readonly UnpackedSaturationRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    dimension: r.panel_dimension,
    ring: r.ring,
    source_regime: r.source_regime,
    segment: r.segment,
    metric_name: r.metric_name,
    period: r.period,
    value: r.value,
    signed_value: r.signed_value,
    unit: r.unit,
    source_id: r.source_id
  }))

export const buildForecastCsvRows = (rows: readonly UnpackedForecast[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    forecast_id: r.forecast_id,
    forecaster_type: r.forecaster_type,
    horizon_bucket: r.horizon_bucket,
    probability: r.probability_0_to_1,
    outcome_resolved: r.outcome_resolved,
    brier_score: r.computed_brier_score,
    resolution_date: r.resolution_date,
    question_text: r.question_text,
    source_id: r.source_id,
    has_sha: r.has_sha
  }))

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const softwareCohortHref = (productId: string): string =>
  withBase(`/lens/12-software-history?section=survival&productId=${encodeURIComponent(productId)}`)
