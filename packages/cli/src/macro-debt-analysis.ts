import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export interface MacroDebtViewRow {
  readonly org_id: string
  readonly org_name: string
  readonly latest_fiscal_period: string
  readonly base_annual_period: string
  readonly post_fy_quarters_count: number
  readonly ttm_revenue_usd_b: number | null
  readonly ttm_capex_usd_b: number | null
  readonly ttm_ocf_usd_b: number | null
  readonly ttm_fcf_usd_b: number | null
  readonly ttm_da_usd_b: number | null
  readonly ttm_sbc_usd_b: number | null
  readonly ttm_sbc_adjusted_fcf_usd_b: number | null
  readonly ttm_capex_to_da_ratio: number | null
  readonly latest_q_annualized_capex_usd_b: number | null
  readonly latest_q_annualized_fcf_usd_b: number | null
  readonly latest_q_annualized_da_usd_b: number | null
  readonly valuation_period: string | null
  readonly ttm_ebitda_usd_b: number | null
  readonly market_cap_or_valuation_usd_b: number | null
  readonly enterprise_value_usd_b: number | null
  readonly tier1_financial_debt_usd_b: number
  readonly tier1_debt_to_ebitda: number | null
  readonly operating_lease_liability_usd_b: number
  readonly finance_lease_liability_usd_b: number
  readonly tier2_on_bs_debt_plus_leases_usd_b: number
  readonly tier2_on_bs_to_ebitda: number | null
  readonly uncommenced_lease_commitments_usd_b: number
  readonly unconsolidated_vie_rvg_exposure_usd_b: number
  readonly tier3_pv70_reconsolidated_usd_b: number
  readonly tier3_pv70_to_ebitda: number | null
  readonly tier4_nominal_all_in_usd_b: number
  readonly tier4_nominal_to_ebitda: number | null
  readonly nvda_non_overlapping_backstops_usd_b: number
  readonly tier4_plus_vendor_backstops_usd_b: number
  readonly tier4_plus_backstops_to_ebitda: number | null
  readonly undrawn_lab_equity_commitments_usd_b: number
  readonly gpu_useful_life_years_accounting: number | null
  readonly source_id: string
}

export interface StructuredDealSummaryRow {
  readonly deal_id: string
  readonly deal_name: string
  readonly deal_type: string
  readonly deal_status: string
  readonly sponsor_org_id: string
  readonly principal_or_commitment_usd_b: number
  readonly on_balance_sheet_recognized_usd_b: number | null
  readonly off_balance_sheet_contingent_usd_b: number | null
  readonly net_off_bs_contribution_usd_b: number
  readonly include_in_net_off_bs_sum: number
  readonly maturity_year_or_range: string | null
  readonly coupon_or_spread_bps_note: string | null
  readonly liquidity_mismatch_severity: string | null
  readonly contagion_analog_classification: string | null
}

export interface GpuSpotViewRow {
  readonly point_id: string
  readonly pricing_kind: string
  readonly provider_host: string
  readonly observed_at: string
  readonly gpu_generation: string | null
  readonly gpu_form_factor: string | null
  readonly pricing_tier: string | null
  readonly gpu_hourly_usd: number | null
  readonly gpu_secondary_price_usd: number | null
  readonly hardware_age_months: number | null
  readonly chip_cost_usd: number | null
  readonly chip_tdp_watts: number | null
  readonly unit_h100e: number | null
  readonly usd_per_h100e_hr: number | null
}

export interface PatienceEventRow {
  readonly org_id: string
  readonly ticker_or_index: string
  readonly period: string
  readonly fiscal_period: string | null
  readonly capex_guidance_direction: string
  readonly post_earnings_reaction_pct: number | null
  readonly post_earnings_5d_reaction_pct: number | null
  readonly ttm_revenue_usd_b: number | null
  readonly ttm_ebitda_usd_b: number | null
  readonly market_cap_or_valuation_usd_b: number | null
}

export interface LatestSp500Row {
  readonly period: string
  readonly shiller_cape: number | null
  readonly shiller_tr_cape: number | null
  readonly shiller_excess_cape_yield_pct: number | null
  readonly shiller_gs10_pct: number | null
  readonly real_10y_yield_pct: number | null
  readonly hy_credit_spread_bps: number | null
  readonly ig_credit_spread_bps: number | null
  readonly baa_10y_spread_bps: number | null
  readonly index_top10_concentration_pct: number | null
  readonly index_top10_securities_pct: number | null
}

export interface ChipVendorQ2Row {
  readonly vendor_org_id: string
  readonly q_h100e: number
  readonly cum_h100e: number
  readonly q_spend_usd_b: number
  readonly cum_spend_usd_b: number
}

export interface Asc280Row {
  readonly org_id: string
  readonly fiscal_period: string
  readonly period_kind: string
  readonly total_revenue_usd_b: number | null
  readonly ai_attributed_revenue_usd_b: number | null
  readonly top_customers_count_disclosed: number | null
  readonly top_customers_revenue_share_pct: number | null
}

export interface PvSensitivityEntry {
  readonly pvFactor: number
  readonly totalUsdB: number
  readonly toEbitda: number | null
}

export interface IssuerLeverageRow {
  readonly orgId: string
  readonly orgName: string
  readonly latestFiscalPeriod: string
  readonly baseAnnualPeriod: string
  readonly postFyQuartersCount: number
  readonly ttmRevenueUsdB: number | null
  readonly ttmCapexUsdB: number | null
  readonly ttmOcfUsdB: number | null
  readonly ttmFcfUsdB: number | null
  readonly ttmDaUsdB: number | null
  readonly ttmSbcUsdB: number | null
  readonly ttmSbcAdjustedFcfUsdB: number | null
  readonly ttmCapexToDaRatio: number | null
  readonly latestQAnnualizedCapexUsdB: number | null
  readonly latestQAnnualizedFcfUsdB: number | null
  readonly ttmEbitdaUsdB: number | null
  readonly marketCapUsdB: number | null
  readonly tier1DebtUsdB: number
  readonly tier1ToEbitda: number | null
  readonly tier2OnBsUsdB: number
  readonly tier2ToEbitda: number | null
  readonly uncommencedLeasesUsdB: number
  readonly vieRvgUsdB: number
  readonly tier3PvSensitivity: readonly PvSensitivityEntry[]
  readonly tier3Pv70UsdB: number
  readonly tier3Pv70ToEbitda: number | null
  readonly tier4NominalUsdB: number
  readonly tier4NominalToEbitda: number | null
  readonly nvdaNonOverlappingBackstopsUsdB: number
  readonly tier4PlusBackstopsUsdB: number
  readonly tier4PlusBackstopsToEbitda: number | null
  readonly undrawnLabEquityMemoUsdB: number
  readonly gpuUsefulLifeYears: number | null
}

export interface ReconsolidatedLeverageReport {
  readonly issuers: readonly IssuerLeverageRow[]
  readonly fiveHyperscalers: {
    readonly orgIds: readonly string[]
    readonly ttmRevenueUsdB: number
    readonly ttmCapexUsdB: number
    readonly ttmOcfUsdB: number
    readonly ttmFcfUsdB: number
    readonly ttmSbcUsdB: number
    readonly ttmSbcAdjustedFcfUsdB: number
    readonly ttmDaUsdB: number
    readonly ttmCapexToDaRatio: number
    readonly latestQAnnualizedCapexUsdB: number
    readonly latestQAnnualizedFcfUsdB: number
    readonly latestQAnnualizedDaUsdB: number
    readonly latestQCapexToDaRatio: number
    readonly ttmEbitdaUsdB: number
    readonly tier1DebtUsdB: number
    readonly tier1ToEbitda: number
    readonly tier2OnBsUsdB: number
    readonly tier2ToEbitda: number
    readonly uncommencedLeasesUsdB: number
    readonly vieRvgUsdB: number
    readonly pvSensitivity: readonly PvSensitivityEntry[]
    readonly tier3Pv70UsdB: number
    readonly tier3Pv70ToEbitda: number
    readonly tier4NominalUsdB: number
    readonly tier4NominalToEbitda: number
    readonly undrawnLabEquityMemoUsdB: number
  }
  readonly nvidiaStandalone: IssuerLeverageRow | null
  readonly coreweaveStandalone: {
    readonly recourseDebtUsdB: number
    readonly nonRecourseDebtUsdB: number
    readonly totalDebtUsdB: number
    readonly maturity2027WallUsdB: number
    readonly cancellableDeferredRevUsdB: number
  }
  readonly contingentPoolReconciliation: {
    readonly nvdaBackstopsUsdB: number
    readonly metaVieRvgUsdB: number
    readonly alphabetVieRvgUsdB: number
    readonly amazonUndrawnNpaUsdB: number
    readonly microsoftUndrawnNpaUsdB: number
    readonly summedTotalUsdB: number
    readonly sqlAuditSumUsdB: number
    readonly exactMatch: boolean
  }
}

export interface GpuCrfScenario {
  readonly lifeYears: number
  readonly wacc: number
  readonly spotDecayAnnualPct: number
  readonly crf: number
  readonly requiredAnnualNetRevUsd: number
  readonly npvUsd: number
  readonly discountedPaybackYears: number | null
  readonly viableWithinLife: boolean
}

export interface GpuUnitLifecycleRow {
  readonly gpuGeneration: string
  readonly providerHost: string
  readonly pricingTier: string
  readonly observedAt: string
  readonly gpuHourlyUsd: number
  readonly usdPerH100eHr: number | null
  readonly chipCostUsd: number
  readonly systemCapexUsd: number
  readonly chipTdpWatts: number
  readonly annualGrossUsd: number
  readonly annualOpexUsd: number
  readonly annualNetCashUsd: number
  readonly simplePaybackYears: number | null
  readonly secondaryResaleLatestUsd: number | null
  readonly secondaryAgeMonths: number | null
  readonly scenarios: readonly GpuCrfScenario[]
}

export interface MicroGpuLifecycleReport {
  readonly assumptions: {
    readonly utilizationPct: number
    readonly hoursPerYear: number
    readonly electricityUsdPerKwh: number
    readonly coloUsdPerGpuHr: number
    readonly systemCapexMultiplier: number
  }
  readonly units: readonly GpuUnitLifecycleRow[]
  readonly coreweaveOdToSpotDiscounts: readonly {
    readonly gpuGeneration: string
    readonly onDemandUsd: number
    readonly spotUsd: number
    readonly discountPct: number
  }[]
  readonly awsJune2025Cuts: readonly {
    readonly instance: string
    readonly gpuGeneration: string
    readonly cutPct: number
  }[]
  readonly gaapUsefulLifePolicies: readonly {
    readonly orgId: string
    readonly lifeYears: number
    readonly note: string
  }[]
}

export interface MacroBreakevenEnvelopeRow {
  readonly baseId: string
  readonly baseLabel: string
  readonly capitalBaseUsdB: number
  readonly capitalKind: 'cumulative_stock' | 'annual_flow'
  readonly envelope: 'low' | 'mid' | 'high'
  readonly siliconSharePct: number
  readonly siliconLifeYears: number
  readonly shellLifeYears: number
  readonly annualDepreciationChargeUsdB: number
  readonly steadyStateRunRateUsdB: number
  readonly reqEndUserRev50MarginUsdB: number
  readonly reqEndUserRev60MarginUsdB: number
  readonly reqEndUserRev70MarginUsdB: number
  readonly ratioVsTtmDa: number
}

export interface MacroDepreciationBreakevenReport {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly ttmGaapDaUsdB: number
  readonly latestQAnnualizedDaUsdB: number
  readonly ttmCapexToDaRatio: number
  readonly latestQCapexToDaRatio: number
  readonly chipCum2026Q2UsdB: number
  readonly chipFlowAnn2026Q2UsdB: number
  readonly ttmHyperscalerCapexUsdB: number
  readonly latestQHyperscalerCapexUsdB: number
  readonly envelopes: readonly MacroBreakevenEnvelopeRow[]
}

export interface VendorCycledDecompositionReport {
  readonly e1DisclosedPools: readonly {
    readonly dealId: string
    readonly sponsorOrgId: string
    readonly dealStatus: string
    readonly principalOrCommitmentUsdB: number
    readonly onBsRecognizedUsdB: number | null
    readonly offBsContingentUsdB: number | null
    readonly note: string
  }[]
  readonly e5SensitivityShares: readonly {
    readonly vendorCycledSharePct: number
    readonly nvda9mDcAnnCycledUsdB: number
    readonly nvda9mDcAnnOrganicUsdB: number
    readonly nvdaQ3DcAnnCycledUsdB: number
    readonly nvdaQ3DcAnnOrganicUsdB: number
    readonly hyperscalerTtmRevShareBasisUsdB: number
  }[]
  readonly historical2000FraudControls: readonly {
    readonly dealId: string
    readonly sponsorOrgId: string
    readonly principalUsdB: number
    readonly accountingContrast: string
  }[]
  readonly disclosureLimitNote: string
}

export interface NvidiaStressCell {
  readonly megaBuyerBasePct: number
  readonly pullbackPct: number
  readonly asicShiftPp: number
  readonly marginHitBps: number
  readonly stressedTtmRevUsdB: number
  readonly revDeltaPct: number
  readonly stressed9mDcAnnUsdB: number
  readonly stressedQ3DcAnnUsdB: number
  readonly stressedEbitdaMarginPct: number
  readonly stressedTtmEbitdaUsdB: number
  readonly ebitdaDeltaPct: number
}

export interface NvidiaConcentrationStressReport {
  readonly nvdaTtmRevUsdB: number
  readonly nvda9mDcAnnUsdB: number
  readonly nvdaQ3DcAnnUsdB: number
  readonly nvdaQ3DcSharePct: number
  readonly nvdaTtmEbitdaUsdB: number
  readonly nvdaTtmEbitdaMarginPct: number
  readonly chip2026Q2AsicComparison: {
    readonly totalH100eM: number
    readonly totalPricedSpendUsdB: number
    readonly nvidiaH100eSharePct: number
    readonly nvidiaSpendSharePct: number
    readonly nvidiaUsdPerH100e: number
    readonly customAsicH100eSharePct: number
    readonly customAsicSpendSharePct: number
    readonly customAsicUsdPerH100e: number
    readonly spendCompressionRatio: number
  }
  readonly asc280Disclosures: readonly Asc280Row[]
  readonly stressMatrix: readonly NvidiaStressCell[]
  readonly reverseReflexivity: {
    readonly sixFirmMarketCapUsdT: number
    readonly sp500Top10VooIssuerPct: number | null
    readonly sp500Top10SpyIssuerPct: number | null
    readonly hyperscalerFcfReliefAt25PctCapexCutTtmUsdB: number
    readonly hyperscalerFcfReliefAt25PctCapexCutQAnnUsdB: number
  }
  readonly dataQuirkNote: string
}

export interface PrivateCreditContagionReport {
  readonly latestCreditSnapshot: {
    readonly period: string
    readonly shillerCape: number | null
    readonly shillerTrCape: number | null
    readonly excessCapeYieldPct: number | null
    readonly real10yYieldPct: number | null
    readonly hyOasBps: number | null
    readonly igOasBps: number | null
    readonly baa10ySpreadBps: number | null
  }
  readonly bisAndFedAnchors: {
    readonly bis143DebtEnd2025UsdT: number
    readonly bis143DebtMid2026EstUsdT: number
    readonly banksAndPcSharePct: number
    readonly insurersSharePct: number
    readonly fundsSharePct: number
    readonly untracedNonUsBondsSharePct: number
    readonly usNaicChargePer100Usd: number
    readonly solvencyIIChargePer100Usd: number
    readonly capitalChargeWedgeRatio: number
    readonly usLifeInsurerStaticCapitalHitPct: number
    readonly usLifeInsurerP90CapitalHitPct: number
    readonly fedFsrBankNbfiCommitmentsUsdT: number
    readonly fedFsrInsurerNontraditionalUsdB: number
    readonly obdcPikSharePct: number
    readonly owlPermanentCapitalPct: number
    readonly atheneSurrenderChargePct: number
    readonly atheneNonSurrenderablePct: number
    readonly feds200936AbcpRun5moUsdB: number
  }
  readonly activeChannelDealsCount: number
  readonly scenarios: readonly {
    readonly id: '2001_equity_contained' | 'localized_neocloud_pc_stress' | '2008_correlated_credit_tail'
    readonly label: string
    readonly triggerCondition: string
    readonly transmissionPath: string
    readonly estimatedHyOasBandBps: string
    readonly systemicBankSolvencyRisk: 'low' | 'moderate_localized' | 'elevated_tail'
  }[]
}

export interface PatienceCohortStats {
  readonly label: string
  readonly count: number
  readonly mean1dPct: number
  readonly median1dPct: number
  readonly mean5dPct: number
  readonly median5dPct: number
  readonly negativeShare1dPct: number
  readonly negativeShare5dPct: number
}

export interface ExactTwoSampleTestResult {
  readonly comparison: string
  readonly metric: '1d' | '5d'
  readonly nA: number
  readonly nB: number
  readonly meanA: number
  readonly meanB: number
  readonly diffMeanAMinusB: number
  readonly nCombinations: number
  readonly permutationTwoSidedP: number
  readonly permutationOneSidedP: number
  readonly mannWhitneyU: number
  readonly mannWhitneyTwoSidedP: number
}

export interface InvestorPatienceReport {
  readonly totalEvents: number
  readonly raisedCount: number
  readonly maintainedCount: number
  readonly cutCount: number
  readonly metaRaisedShare: {
    readonly metaCount: number
    readonly totalRaised: number
    readonly sharePct: number
  }
  readonly cohorts: readonly PatienceCohortStats[]
  readonly spread2026MaintainedMinusRaised1dPp: number
  readonly spread2026MaintainedMinusRaised5dPp: number
  readonly nonMetaRaisedSummary: PatienceCohortStats
  readonly exactTests: readonly ExactTwoSampleTestResult[]
  readonly verdict: string
  readonly confoundersNote: string
}

export interface MacroDebtAuditReport {
  readonly generatedAt: string
  readonly academicDisclaimer: string
  readonly reconsolidatedLeverage: ReconsolidatedLeverageReport
  readonly microGpuLifecycle: MicroGpuLifecycleReport
  readonly macroDepreciationBreakeven: MacroDepreciationBreakevenReport
  readonly vendorCycledDecomposition: VendorCycledDecompositionReport
  readonly nvidiaConcentrationStress: NvidiaConcentrationStressReport
  readonly privateCreditContagion: PrivateCreditContagionReport
  readonly investorPatience: InvestorPatienceReport
  readonly macroCapexVs2000: {
    readonly period2000Q4: {
      readonly gdpUsdB: number | null
      readonly computersPctGdp: number | null
      readonly ictPctGdp: number | null
      readonly coePctGdp: number | null
    }
    readonly period2026Q3: {
      readonly gdpUsdB: number | null
      readonly computersPctGdp: number | null
      readonly computersPlusDcPctGdp: number | null
      readonly ictPctGdp: number | null
      readonly ictVs2000Q4PeakPp: number | null
      readonly coePctGdp: number | null
    }
  }
  readonly dataCenterPipeline: {
    readonly facilityCount: number
    readonly activeItPowerGw: number
    readonly activeFacilityPowerGw: number
    readonly plannedFacilityPowerGw: number
    readonly unbuiltExpansionGw: number
    readonly activeCapexUsdB: number
    readonly plannedCapexUsdB: number
  }
  readonly spec85Scorecard: readonly {
    readonly dimension: string
    readonly signalState: 'sustainable_lean' | 'mixed_bifurcated' | 'reset_warning'
    readonly evidenceSummary: string
  }[]
  readonly regimeTransmission: readonly {
    readonly regimeId: string
    readonly polarity: string
    readonly note: string
  }[]
}

const HYPERSCALER_IDS = new Set(['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle'])
const SIX_FIRM_IDS = new Set(['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle', 'nvidia'])

const round = (val: number, digits = 3): number => {
  const f = 10 ** digits
  return Math.round(val * f) / f
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length)

const median = (xs: readonly number[]): number => {
  if (xs.length === 0) return 0
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  if (s.length % 2 === 1) return s[mid] ?? 0
  return ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2
}

/**
 * Closed-form Capital Recovery Factor (annuity factor) converting upfront CapEx into
 * equal annual debt-plus-return payments over `years` at discount rate `annualRate`.
 */
export const computeCapitalRecoveryFactor = (annualRate: number, years: number): number => {
  if (years <= 0) throw new Error(`CRF years must be > 0 (received ${years})`)
  if (annualRate === 0) return 1 / years
  const pow = (1 + annualRate) ** years
  return (annualRate * pow) / (pow - 1)
}

const toPvSensitivity = (
  onBsPlusLeases: number,
  vieRvg: number,
  uncommencedLeases: number,
  ebitda: number | null,
  pvFactors: readonly number[]
): readonly PvSensitivityEntry[] =>
  pvFactors.map((pvFactor) => {
    const totalUsdB = round(onBsPlusLeases + vieRvg + pvFactor * uncommencedLeases, 3)
    return {
      pvFactor,
      totalUsdB,
      toEbitda: ebitda !== null && ebitda > 0 ? round(totalUsdB / ebitda, 2) : null
    }
  })

export const computeReconsolidatedLeverage = (
  viewRows: readonly MacroDebtViewRow[],
  deals: readonly StructuredDealSummaryRow[],
  pvFactors: readonly number[] = [0.5, 0.7, 0.85]
): ReconsolidatedLeverageReport => {
  const issuers: IssuerLeverageRow[] = viewRows.map((r) => ({
    orgId: r.org_id,
    orgName: r.org_name,
    latestFiscalPeriod: r.latest_fiscal_period,
    baseAnnualPeriod: r.base_annual_period,
    postFyQuartersCount: r.post_fy_quarters_count,
    ttmRevenueUsdB: r.ttm_revenue_usd_b,
    ttmCapexUsdB: r.ttm_capex_usd_b,
    ttmOcfUsdB: r.ttm_ocf_usd_b,
    ttmFcfUsdB: r.ttm_fcf_usd_b,
    ttmDaUsdB: r.ttm_da_usd_b,
    ttmSbcUsdB: r.ttm_sbc_usd_b,
    ttmSbcAdjustedFcfUsdB: r.ttm_sbc_adjusted_fcf_usd_b,
    ttmCapexToDaRatio: r.ttm_capex_to_da_ratio,
    latestQAnnualizedCapexUsdB: r.latest_q_annualized_capex_usd_b,
    latestQAnnualizedFcfUsdB: r.latest_q_annualized_fcf_usd_b,
    ttmEbitdaUsdB: r.ttm_ebitda_usd_b,
    marketCapUsdB: r.market_cap_or_valuation_usd_b,
    tier1DebtUsdB: r.tier1_financial_debt_usd_b,
    tier1ToEbitda: r.tier1_debt_to_ebitda,
    tier2OnBsUsdB: r.tier2_on_bs_debt_plus_leases_usd_b,
    tier2ToEbitda: r.tier2_on_bs_to_ebitda,
    uncommencedLeasesUsdB: r.uncommenced_lease_commitments_usd_b,
    vieRvgUsdB: r.unconsolidated_vie_rvg_exposure_usd_b,
    tier3PvSensitivity: toPvSensitivity(
      r.tier2_on_bs_debt_plus_leases_usd_b,
      r.unconsolidated_vie_rvg_exposure_usd_b,
      r.uncommenced_lease_commitments_usd_b,
      r.ttm_ebitda_usd_b,
      pvFactors
    ),
    tier3Pv70UsdB: r.tier3_pv70_reconsolidated_usd_b,
    tier3Pv70ToEbitda: r.tier3_pv70_to_ebitda,
    tier4NominalUsdB: r.tier4_nominal_all_in_usd_b,
    tier4NominalToEbitda: r.tier4_nominal_to_ebitda,
    nvdaNonOverlappingBackstopsUsdB: r.nvda_non_overlapping_backstops_usd_b,
    tier4PlusBackstopsUsdB: r.tier4_plus_vendor_backstops_usd_b,
    tier4PlusBackstopsToEbitda: r.tier4_plus_backstops_to_ebitda,
    undrawnLabEquityMemoUsdB: r.undrawn_lab_equity_commitments_usd_b,
    gpuUsefulLifeYears: r.gpu_useful_life_years_accounting
  }))

  const h5 = viewRows.filter((r) => HYPERSCALER_IDS.has(r.org_id))
  const sum = (fn: (r: MacroDebtViewRow) => number | null): number =>
    round(
      h5.reduce((acc, r) => acc + (fn(r) ?? 0), 0),
      3
    )

  const ttmRevenueUsdB = sum((r) => r.ttm_revenue_usd_b)
  const ttmCapexUsdB = sum((r) => r.ttm_capex_usd_b)
  const ttmOcfUsdB = sum((r) => r.ttm_ocf_usd_b)
  const ttmFcfUsdB = sum((r) => r.ttm_fcf_usd_b)
  const ttmSbcUsdB = sum((r) => r.ttm_sbc_usd_b)
  const ttmSbcAdjustedFcfUsdB = round(ttmFcfUsdB - ttmSbcUsdB, 3)
  const ttmDaUsdB = sum((r) => r.ttm_da_usd_b)
  const latestQAnnualizedCapexUsdB = sum((r) => r.latest_q_annualized_capex_usd_b)
  const latestQAnnualizedFcfUsdB = sum((r) => r.latest_q_annualized_fcf_usd_b)
  const latestQAnnualizedDaUsdB = sum((r) => r.latest_q_annualized_da_usd_b)
  const ttmEbitdaUsdB = sum((r) => r.ttm_ebitda_usd_b)
  const tier1DebtUsdB = sum((r) => r.tier1_financial_debt_usd_b)
  const tier2OnBsUsdB = sum((r) => r.tier2_on_bs_debt_plus_leases_usd_b)
  const uncommencedLeasesUsdB = sum((r) => r.uncommenced_lease_commitments_usd_b)
  const vieRvgUsdB = sum((r) => r.unconsolidated_vie_rvg_exposure_usd_b)
  const tier3Pv70UsdB = sum((r) => r.tier3_pv70_reconsolidated_usd_b)
  const tier4NominalUsdB = sum((r) => r.tier4_nominal_all_in_usd_b)
  const undrawnLabEquityMemoUsdB = sum((r) => r.undrawn_lab_equity_commitments_usd_b)

  const crwvRecourse = deals.find((d) => d.deal_id === 'deal-crwv-recourse-ddtl-oem-debt-2026')
  const crwvNonRecourse = deals.find((d) => d.deal_id === 'deal-crwv-nonrecourse-ddtl4-oem-2026')
  const recourseDebtUsdB = crwvRecourse?.principal_or_commitment_usd_b ?? 0
  const nonRecourseDebtUsdB = crwvNonRecourse?.principal_or_commitment_usd_b ?? 0

  const byOrg = new Map(viewRows.map((r) => [r.org_id, r]))
  const nvdaBackstopsUsdB = byOrg.get('nvidia')?.nvda_non_overlapping_backstops_usd_b ?? 0
  const metaVieRvgUsdB = byOrg.get('meta-ai')?.unconsolidated_vie_rvg_exposure_usd_b ?? 0
  const alphabetVieRvgUsdB = byOrg.get('alphabet')?.unconsolidated_vie_rvg_exposure_usd_b ?? 0
  const amazonUndrawnNpaUsdB = byOrg.get('amazon')?.undrawn_lab_equity_commitments_usd_b ?? 0
  const microsoftUndrawnNpaUsdB = byOrg.get('microsoft')?.undrawn_lab_equity_commitments_usd_b ?? 0
  const summedTotalUsdB = round(
    nvdaBackstopsUsdB + metaVieRvgUsdB + alphabetVieRvgUsdB + amazonUndrawnNpaUsdB + microsoftUndrawnNpaUsdB,
    3
  )
  const sqlAuditSumUsdB = round(
    deals.reduce((acc, d) => acc + (d.net_off_bs_contribution_usd_b ?? 0), 0),
    3
  )

  return {
    issuers,
    fiveHyperscalers: {
      orgIds: [...HYPERSCALER_IDS],
      ttmRevenueUsdB,
      ttmCapexUsdB,
      ttmOcfUsdB,
      ttmFcfUsdB,
      ttmSbcUsdB,
      ttmSbcAdjustedFcfUsdB,
      ttmDaUsdB,
      ttmCapexToDaRatio: ttmDaUsdB > 0 ? round(ttmCapexUsdB / ttmDaUsdB, 2) : 0,
      latestQAnnualizedCapexUsdB,
      latestQAnnualizedFcfUsdB,
      latestQAnnualizedDaUsdB,
      latestQCapexToDaRatio:
        latestQAnnualizedDaUsdB > 0 ? round(latestQAnnualizedCapexUsdB / latestQAnnualizedDaUsdB, 2) : 0,
      ttmEbitdaUsdB,
      tier1DebtUsdB,
      tier1ToEbitda: ttmEbitdaUsdB > 0 ? round(tier1DebtUsdB / ttmEbitdaUsdB, 2) : 0,
      tier2OnBsUsdB,
      tier2ToEbitda: ttmEbitdaUsdB > 0 ? round(tier2OnBsUsdB / ttmEbitdaUsdB, 2) : 0,
      uncommencedLeasesUsdB,
      vieRvgUsdB,
      pvSensitivity: toPvSensitivity(tier2OnBsUsdB, vieRvgUsdB, uncommencedLeasesUsdB, ttmEbitdaUsdB, pvFactors),
      tier3Pv70UsdB,
      tier3Pv70ToEbitda: ttmEbitdaUsdB > 0 ? round(tier3Pv70UsdB / ttmEbitdaUsdB, 2) : 0,
      tier4NominalUsdB,
      tier4NominalToEbitda: ttmEbitdaUsdB > 0 ? round(tier4NominalUsdB / ttmEbitdaUsdB, 2) : 0,
      undrawnLabEquityMemoUsdB
    },
    nvidiaStandalone: issuers.find((r) => r.orgId === 'nvidia') ?? null,
    coreweaveStandalone: {
      recourseDebtUsdB,
      nonRecourseDebtUsdB,
      totalDebtUsdB: round(recourseDebtUsdB + nonRecourseDebtUsdB, 3),
      maturity2027WallUsdB: 10.974,
      cancellableDeferredRevUsdB: 1.9
    },
    contingentPoolReconciliation: {
      nvdaBackstopsUsdB,
      metaVieRvgUsdB,
      alphabetVieRvgUsdB,
      amazonUndrawnNpaUsdB,
      microsoftUndrawnNpaUsdB,
      summedTotalUsdB,
      sqlAuditSumUsdB,
      exactMatch: Math.abs(summedTotalUsdB - sqlAuditSumUsdB) < 0.002
    }
  }
}

export const computeMicroGpuLifecycleModel = (gpuRows: readonly GpuSpotViewRow[]): MicroGpuLifecycleReport => {
  const utilizationPct = 75
  const hoursPerYear = 8760 * (utilizationPct / 100)
  const electricityUsdPerKwh = 0.1
  const coloUsdPerGpuHr = 0.3
  const systemCapexMultiplier = 1.4

  const targetGens = ['A100', 'H100', 'H200', 'B200', 'B300', 'MI300X']
  const lives = [3, 4, 5, 5.5, 6]
  const waccs = [0.07, 0.12, 0.15]
  const decays = [0, -0.2, -0.35]

  const latestMap = new Map<string, GpuSpotViewRow>()
  const resaleMap = new Map<string, GpuSpotViewRow>()

  for (const row of gpuRows) {
    if (!row.gpu_generation || !targetGens.includes(row.gpu_generation)) continue
    if (row.pricing_kind === 'gpu_secondary_hardware' && row.pricing_tier === 'resale_secondary_card') {
      const prev = resaleMap.get(row.gpu_generation)
      if (!prev || row.observed_at > prev.observed_at) resaleMap.set(row.gpu_generation, row)
      continue
    }
    if (row.pricing_kind !== 'gpu_cloud_rental' || row.gpu_hourly_usd === null) continue
    const key = `${row.gpu_generation}|${row.provider_host}|${row.pricing_tier ?? ''}`
    const prev = latestMap.get(key)
    if (!prev || row.observed_at > prev.observed_at) latestMap.set(key, row)
  }

  const units: GpuUnitLifecycleRow[] = []
  for (const gen of targetGens) {
    for (const [host, tier] of [
      ['silicon-data', 'market_index_blended'],
      ['silicon-data', 'market_index_neocloud'],
      ['coreweave', 'on_demand'],
      ['coreweave', 'spot_interruptible']
    ] as const) {
      const row = latestMap.get(`${gen}|${host}|${tier}`)
      if (!row || row.gpu_hourly_usd === null || row.chip_cost_usd === null || row.chip_tdp_watts === null) continue

      const systemCapexUsd = round(row.chip_cost_usd * systemCapexMultiplier, 0)
      const annualGrossUsd = round(row.gpu_hourly_usd * hoursPerYear, 0)
      const annualOpexUsd = round(
        hoursPerYear * ((row.chip_tdp_watts / 1000) * electricityUsdPerKwh + coloUsdPerGpuHr),
        0
      )
      const annualNetCashUsd = round(annualGrossUsd - annualOpexUsd, 0)
      const simplePaybackYears = annualNetCashUsd > 0 ? round(systemCapexUsd / annualNetCashUsd, 2) : null
      const resale = resaleMap.get(gen)

      const scenarios: GpuCrfScenario[] = []
      for (const lifeYears of lives) {
        const fullYears = Math.floor(lifeYears)
        const fracYear = lifeYears - fullYears
        for (const wacc of waccs) {
          const crf = computeCapitalRecoveryFactor(wacc, lifeYears)
          const requiredAnnualNetRevUsd = round(systemCapexUsd * crf, 0)
          for (const decay of decays) {
            let npv = -systemCapexUsd
            let cumulativePv = 0
            let discountedPaybackYears: number | null = null

            for (let t = 1; t <= fullYears; t += 1) {
              const grossT = annualGrossUsd * (1 + decay) ** (t - 1)
              const netT = grossT - annualOpexUsd
              const pvT = netT / (1 + wacc) ** t
              const prevPv = cumulativePv
              cumulativePv += pvT
              npv += pvT
              if (discountedPaybackYears === null && cumulativePv >= systemCapexUsd && pvT > 0) {
                discountedPaybackYears = round(t - 1 + (systemCapexUsd - prevPv) / pvT, 2)
              }
            }
            if (fracYear > 0) {
              const t = fullYears + fracYear
              const grossT = annualGrossUsd * (1 + decay) ** fullYears
              const netT = (grossT - annualOpexUsd) * fracYear
              const pvT = netT / (1 + wacc) ** t
              const prevPv = cumulativePv
              cumulativePv += pvT
              npv += pvT
              if (discountedPaybackYears === null && cumulativePv >= systemCapexUsd && pvT > 0) {
                discountedPaybackYears = round(fullYears + ((systemCapexUsd - prevPv) / pvT) * fracYear, 2)
              }
            }

            scenarios.push({
              lifeYears,
              wacc,
              spotDecayAnnualPct: Math.round(decay * 100),
              crf: round(crf, 6),
              requiredAnnualNetRevUsd,
              npvUsd: round(npv, 0),
              discountedPaybackYears,
              viableWithinLife: npv >= 0
            })
          }
        }
      }

      units.push({
        gpuGeneration: gen,
        providerHost: host,
        pricingTier: tier,
        observedAt: row.observed_at,
        gpuHourlyUsd: row.gpu_hourly_usd,
        usdPerH100eHr: row.usd_per_h100e_hr,
        chipCostUsd: row.chip_cost_usd,
        systemCapexUsd,
        chipTdpWatts: row.chip_tdp_watts,
        annualGrossUsd,
        annualOpexUsd,
        annualNetCashUsd,
        simplePaybackYears,
        secondaryResaleLatestUsd: resale?.gpu_secondary_price_usd ?? null,
        secondaryAgeMonths: resale?.hardware_age_months ?? null,
        scenarios
      })
    }
  }

  const coreweaveOdToSpotDiscounts: {
    gpuGeneration: string
    onDemandUsd: number
    spotUsd: number
    discountPct: number
  }[] = []
  for (const gen of ['A100', 'H100', 'H200', 'B200', 'B300']) {
    const od = latestMap.get(`${gen}|coreweave|on_demand`)?.gpu_hourly_usd
    const sp = latestMap.get(`${gen}|coreweave|spot_interruptible`)?.gpu_hourly_usd
    if (od !== undefined && od !== null && sp !== undefined && sp !== null && od > 0) {
      coreweaveOdToSpotDiscounts.push({
        gpuGeneration: gen,
        onDemandUsd: od,
        spotUsd: sp,
        discountPct: round(((sp - od) / od) * 100, 1)
      })
    }
  }

  return {
    assumptions: {
      utilizationPct,
      hoursPerYear,
      electricityUsdPerKwh,
      coloUsdPerGpuHr,
      systemCapexMultiplier
    },
    units,
    coreweaveOdToSpotDiscounts,
    awsJune2025Cuts: [
      { instance: 'p5 (H100)', gpuGeneration: 'H100', cutPct: -44 },
      { instance: 'p5en (H200)', gpuGeneration: 'H200', cutPct: -25 },
      { instance: 'p4d (A100)', gpuGeneration: 'A100', cutPct: -33 }
    ],
    gaapUsefulLifePolicies: [
      { orgId: 'amazon', lifeYears: 5, note: 'Jan 2025 reversal from 6 yr -> 5 yr on AI/ML subset (+$1.4B/yr D&A)' },
      { orgId: 'meta-ai', lifeYears: 5.5, note: 'Extended to 5.5 yr in FY2025 (-$2.92B/yr depreciation)' },
      { orgId: 'microsoft', lifeYears: 6, note: '6 yr useful life across servers/network equipment' },
      { orgId: 'alphabet', lifeYears: 6, note: '6 yr useful life across servers/network equipment' },
      { orgId: 'oracle', lifeYears: 6, note: '6 yr useful life across servers/network equipment' },
      { orgId: 'coreweave', lifeYears: 6, note: '6 yr useful life on GPU fleet (vs. 9%-15% DDTL debt maturity)' }
    ]
  }
}

export const computeMacroDepreciationBreakeven = (input: {
  readonly chipCumUsdB: number
  readonly chipFlowAnnUsdB: number
  readonly ttmCapexUsdB: number
  readonly qAnnCapexUsdB: number
  readonly ttmDaUsdB: number
  readonly qAnnDaUsdB: number
}): MacroDepreciationBreakevenReport => {
  const specs: readonly {
    baseId: string
    baseLabel: string
    capitalBaseUsdB: number
    capitalKind: 'cumulative_stock' | 'annual_flow'
    siliconMap: Readonly<Record<'low' | 'mid' | 'high', { share: number; siLife: number; shLife: number }>>
  }[] = [
    {
      baseId: 'p404_chip_cum_2026q2',
      baseLabel: 'P4.04 Chip-Only Cumulative Stock (2026-Q2)',
      capitalBaseUsdB: input.chipCumUsdB,
      capitalKind: 'cumulative_stock',
      siliconMap: {
        low: { share: 1.0, siLife: 6.0, shLife: 25 },
        mid: { share: 1.0, siLife: 4.5, shLife: 25 },
        high: { share: 1.0, siLife: 3.0, shLife: 25 }
      }
    },
    {
      baseId: 'p404_chip_flow_ann_2026q2',
      baseLabel: 'P4.04 Chip-Only Annualized Flow (4 x 2026-Q2)',
      capitalBaseUsdB: input.chipFlowAnnUsdB,
      capitalKind: 'annual_flow',
      siliconMap: {
        low: { share: 1.0, siLife: 6.0, shLife: 25 },
        mid: { share: 1.0, siLife: 4.5, shLife: 25 },
        high: { share: 1.0, siLife: 3.0, shLife: 25 }
      }
    },
    {
      baseId: 'h5_ttm_capex',
      baseLabel: '5-Hyperscaler True TTM CapEx (P4.12)',
      capitalBaseUsdB: input.ttmCapexUsdB,
      capitalKind: 'annual_flow',
      siliconMap: {
        low: { share: 0.5, siLife: 6.0, shLife: 30 },
        mid: { share: 0.6, siLife: 4.5, shLife: 25 },
        high: { share: 0.7, siLife: 3.0, shLife: 20 }
      }
    },
    {
      baseId: 'h5_latest_q_ann_capex',
      baseLabel: '5-Hyperscaler Latest-Q Annualized CapEx (P4.12)',
      capitalBaseUsdB: input.qAnnCapexUsdB,
      capitalKind: 'annual_flow',
      siliconMap: {
        low: { share: 0.5, siLife: 6.0, shLife: 30 },
        mid: { share: 0.6, siLife: 4.5, shLife: 25 },
        high: { share: 0.7, siLife: 3.0, shLife: 20 }
      }
    }
  ]

  const envelopes: MacroBreakevenEnvelopeRow[] = []
  for (const s of specs) {
    for (const env of ['low', 'mid', 'high'] as const) {
      const p = s.siliconMap[env]
      // Incremental 1-year vintage depreciation if annual_flow, or full stock annual D&A if cumulative_stock
      const annualDepreciationChargeUsdB = round(s.capitalBaseUsdB * (p.share / p.siLife + (1 - p.share) / p.shLife), 2)
      // For sustained annual CapEx flow C, steady-state annual replacement D&A converges to C itself (silicon+shell)
      const steadyStateRunRateUsdB =
        s.capitalKind === 'annual_flow' ? round(s.capitalBaseUsdB, 2) : annualDepreciationChargeUsdB
      const basis = s.capitalKind === 'annual_flow' ? steadyStateRunRateUsdB : annualDepreciationChargeUsdB
      envelopes.push({
        baseId: s.baseId,
        baseLabel: s.baseLabel,
        capitalBaseUsdB: round(s.capitalBaseUsdB, 3),
        capitalKind: s.capitalKind,
        envelope: env,
        siliconSharePct: Math.round(p.share * 100),
        siliconLifeYears: p.siLife,
        shellLifeYears: p.shLife,
        annualDepreciationChargeUsdB,
        steadyStateRunRateUsdB,
        reqEndUserRev50MarginUsdB: round(basis / 0.5, 2),
        reqEndUserRev60MarginUsdB: round(basis / 0.6, 2),
        reqEndUserRev70MarginUsdB: round(basis / 0.7, 2),
        ratioVsTtmDa: input.ttmDaUsdB > 0 ? round(basis / input.ttmDaUsdB, 2) : 0
      })
    }
  }

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    ttmGaapDaUsdB: round(input.ttmDaUsdB, 3),
    latestQAnnualizedDaUsdB: round(input.qAnnDaUsdB, 3),
    ttmCapexToDaRatio: input.ttmDaUsdB > 0 ? round(input.ttmCapexUsdB / input.ttmDaUsdB, 2) : 0,
    latestQCapexToDaRatio: input.qAnnDaUsdB > 0 ? round(input.qAnnCapexUsdB / input.qAnnDaUsdB, 2) : 0,
    chipCum2026Q2UsdB: round(input.chipCumUsdB, 3),
    chipFlowAnn2026Q2UsdB: round(input.chipFlowAnnUsdB, 3),
    ttmHyperscalerCapexUsdB: round(input.ttmCapexUsdB, 3),
    latestQHyperscalerCapexUsdB: round(input.qAnnCapexUsdB, 3),
    envelopes
  }
}

export const computeVendorCycledDecomposition = (
  deals: readonly StructuredDealSummaryRow[],
  nvda9mDcAnnUsdB: number,
  nvdaQ3DcAnnUsdB: number,
  hyperscalerTtmRevUsdB: number
): VendorCycledDecompositionReport => {
  const e1Ids = new Set([
    'deal-msft-openai-equity-revshare-2026',
    'deal-amzn-openai-series-c-aws-2026',
    'deal-amzn-anthropic-notes-facility-2026',
    'deal-googl-anthropic-equity-cloud-2026',
    'deal-googl-crux-ai-jv-backlog-2026',
    'deal-nvda-coreweave-equity-msa-2026',
    'deal-nvidia-sb-energy-ports-pike-2026',
    'deal-nvda-neocloud-cloud-backstops-2026',
    'deal-nvidia-neocloud-power-guarantees-2026'
  ])

  const notesById: Readonly<Record<string, string>> = {
    'deal-msft-openai-equity-revshare-2026': 'Q1 FY27 ASC 850 related-party rev $10.0B / AR $7.2B; $1B undrawn NPA',
    'deal-amzn-openai-series-c-aws-2026': '$50B Series C equity + $138B multi-year AWS commitment',
    'deal-amzn-anthropic-notes-facility-2026': '$18B funded + $15B undrawn NPA + >$100B AWS backlog',
    'deal-googl-anthropic-equity-cloud-2026': '$121.3B non-cancelable GCP + $10B Class N ($10B NPA in VIE deriv.)',
    'deal-googl-crux-ai-jv-backlog-2026': '$16.8B Crux AI JV backlog',
    'deal-nvda-coreweave-equity-msa-2026': '$2.0B CoreWeave equity stake (CRWV $1.9B cancellable deferred rev)',
    'deal-nvidia-sb-energy-ports-pike-2026': '$105.0B SB Energy 4.25 GW Ohio ASC 815 VIE backstop',
    'deal-nvda-neocloud-cloud-backstops-2026': '$60.0B cloud/neocloud capacity backstops',
    'deal-nvidia-neocloud-power-guarantees-2026': '$13.0B neocloud/power ASC 815 guarantees'
  }

  const e1DisclosedPools = deals
    .filter((d) => e1Ids.has(d.deal_id))
    .map((d) => ({
      dealId: d.deal_id,
      sponsorOrgId: d.sponsor_org_id,
      dealStatus: d.deal_status,
      principalOrCommitmentUsdB: d.principal_or_commitment_usd_b,
      onBsRecognizedUsdB: d.on_balance_sheet_recognized_usd_b,
      offBsContingentUsdB: d.off_balance_sheet_contingent_usd_b,
      note: notesById[d.deal_id] ?? d.deal_name
    }))

  const e5SensitivityShares = [10, 20, 35].map((pct) => {
    const f = pct / 100
    return {
      vendorCycledSharePct: pct,
      nvda9mDcAnnCycledUsdB: round(nvda9mDcAnnUsdB * f, 2),
      nvda9mDcAnnOrganicUsdB: round(nvda9mDcAnnUsdB * (1 - f), 2),
      nvdaQ3DcAnnCycledUsdB: round(nvdaQ3DcAnnUsdB * f, 2),
      nvdaQ3DcAnnOrganicUsdB: round(nvdaQ3DcAnnUsdB * (1 - f), 2),
      hyperscalerTtmRevShareBasisUsdB: round(hyperscalerTtmRevUsdB, 2)
    }
  })

  const historical2000FraudControls = deals
    .filter((d) => d.deal_status === 'historical_benchmark' && d.deal_type === 'circular_equity_compute_loop')
    .map((d) => ({
      dealId: d.deal_id,
      sponsorOrgId: d.sponsor_org_id,
      principalUsdB: d.principal_or_commitment_usd_b,
      accountingContrast:
        d.sponsor_org_id === 'lucent-technologies'
          ? 'SEC AAER 2004-67 / LR-18715: undisclosed side letters & improper revenue recognition (fraud control)'
          : 'SEC LR-20333 (2007): improper bill-and-hold & reserve releases (fraud control)'
    }))

  return {
    e1DisclosedPools,
    e5SensitivityShares,
    historical2000FraudControls,
    disclosureLimitNote:
      'Exact organic end-user AI revenue share is undisclosed in GAAP filings; 2026 pools are legally GAAP-disclosed (unlike Lucent/Nortel secret side letters), while 10%/20%/35% circular shares are strictly E5_STRUCTURAL_ESTIMATE sensitivity bands.'
  }
}

export const computeNvidiaConcentrationStressMatrix = (input: {
  readonly nvdaTtmRevUsdB: number
  readonly nvda9mDcAnnUsdB: number
  readonly nvdaQ3DcAnnUsdB: number
  readonly nvdaQ3DcSharePct: number
  readonly nvdaTtmEbitdaUsdB: number
  readonly totalSixFirmMcapUsdT: number
  readonly sp500Top10VooIssuerPct: number | null
  readonly sp500Top10SpyIssuerPct: number | null
  readonly hyperscalerTtmCapexUsdB: number
  readonly hyperscalerQAnnCapexUsdB: number
  readonly chip2026Q2: readonly ChipVendorQ2Row[]
  readonly asc280Disclosures: readonly Asc280Row[]
}): NvidiaConcentrationStressReport => {
  const totalH100eM = round(
    input.chip2026Q2.reduce((a, r) => a + r.cum_h100e, 0),
    4
  )
  const totalPricedSpendUsdB = round(
    input.chip2026Q2.reduce((a, r) => a + r.cum_spend_usd_b, 0),
    4
  )
  const nv = input.chip2026Q2.find((r) => r.vendor_org_id === 'nvidia')
  const asicH100e = input.chip2026Q2
    .filter((r) => r.vendor_org_id === 'alphabet' || r.vendor_org_id === 'amazon')
    .reduce((a, r) => a + r.cum_h100e, 0)
  const asicSpend = input.chip2026Q2
    .filter((r) => r.vendor_org_id === 'alphabet' || r.vendor_org_id === 'amazon')
    .reduce((a, r) => a + r.cum_spend_usd_b, 0)

  const nvidiaUsdPerH100e = nv && nv.cum_h100e > 0 ? Math.round((nv.cum_spend_usd_b * 1000) / nv.cum_h100e) : 0
  const customAsicUsdPerH100e = asicH100e > 0 ? Math.round((asicSpend * 1000) / asicH100e) : 0

  const baseMargin = input.nvdaTtmRevUsdB > 0 ? input.nvdaTtmEbitdaUsdB / input.nvdaTtmRevUsdB : 0
  const stressMatrix: NvidiaStressCell[] = []
  const asicSpecs: readonly { shiftPp: number; marginHitBps: number }[] = [
    { shiftPp: 0, marginHitBps: 0 },
    { shiftPp: 5, marginHitBps: -300 },
    { shiftPp: 10, marginHitBps: -600 },
    { shiftPp: 20, marginHitBps: -1000 }
  ]

  for (const megaBuyerBasePct of [48, 60] as const) {
    for (const pullbackPct of [0, -15, -30, -50] as const) {
      for (const asic of asicSpecs) {
        const pullbackFactor = 1 + (megaBuyerBasePct / 100) * (pullbackPct / 100)
        // Custom-ASIC shift reduces addressable merchant GPU volume proportionally
        const asicFactor = Math.max(0, 1 - asic.shiftPp / 100)
        const combinedFactor = pullbackFactor * asicFactor
        const stressedTtmRevUsdB = round(input.nvdaTtmRevUsdB * combinedFactor, 2)
        const stressed9mDcAnnUsdB = round(input.nvda9mDcAnnUsdB * combinedFactor, 2)
        const stressedQ3DcAnnUsdB = round(input.nvdaQ3DcAnnUsdB * combinedFactor, 2)
        const stressedMargin = Math.max(0, baseMargin + asic.marginHitBps / 10000)
        const stressedTtmEbitdaUsdB = round(stressedTtmRevUsdB * stressedMargin, 2)

        stressMatrix.push({
          megaBuyerBasePct,
          pullbackPct,
          asicShiftPp: asic.shiftPp,
          marginHitBps: asic.marginHitBps,
          stressedTtmRevUsdB,
          revDeltaPct: round((combinedFactor - 1) * 100, 1),
          stressed9mDcAnnUsdB,
          stressedQ3DcAnnUsdB,
          stressedEbitdaMarginPct: round(stressedMargin * 100, 2),
          stressedTtmEbitdaUsdB,
          ebitdaDeltaPct:
            input.nvdaTtmEbitdaUsdB > 0
              ? round(((stressedTtmEbitdaUsdB - input.nvdaTtmEbitdaUsdB) / input.nvdaTtmEbitdaUsdB) * 100, 1)
              : 0
        })
      }
    }
  }

  return {
    nvdaTtmRevUsdB: round(input.nvdaTtmRevUsdB, 3),
    nvda9mDcAnnUsdB: round(input.nvda9mDcAnnUsdB, 3),
    nvdaQ3DcAnnUsdB: round(input.nvdaQ3DcAnnUsdB, 3),
    nvdaQ3DcSharePct: round(input.nvdaQ3DcSharePct, 2),
    nvdaTtmEbitdaUsdB: round(input.nvdaTtmEbitdaUsdB, 3),
    nvdaTtmEbitdaMarginPct: round(baseMargin * 100, 2),
    chip2026Q2AsicComparison: {
      totalH100eM,
      totalPricedSpendUsdB,
      nvidiaH100eSharePct: totalH100eM > 0 && nv ? round((nv.cum_h100e / totalH100eM) * 100, 2) : 0,
      nvidiaSpendSharePct:
        totalPricedSpendUsdB > 0 && nv ? round((nv.cum_spend_usd_b / totalPricedSpendUsdB) * 100, 2) : 0,
      nvidiaUsdPerH100e,
      customAsicH100eSharePct: totalH100eM > 0 ? round((asicH100e / totalH100eM) * 100, 2) : 0,
      customAsicSpendSharePct: totalPricedSpendUsdB > 0 ? round((asicSpend / totalPricedSpendUsdB) * 100, 2) : 0,
      customAsicUsdPerH100e,
      spendCompressionRatio: customAsicUsdPerH100e > 0 ? round(nvidiaUsdPerH100e / customAsicUsdPerH100e, 2) : 0
    },
    asc280Disclosures: input.asc280Disclosures,
    stressMatrix,
    reverseReflexivity: {
      sixFirmMarketCapUsdT: round(input.totalSixFirmMcapUsdT, 3),
      sp500Top10VooIssuerPct: input.sp500Top10VooIssuerPct !== null ? round(input.sp500Top10VooIssuerPct, 2) : null,
      sp500Top10SpyIssuerPct: input.sp500Top10SpyIssuerPct !== null ? round(input.sp500Top10SpyIssuerPct, 2) : null,
      hyperscalerFcfReliefAt25PctCapexCutTtmUsdB: round(input.hyperscalerTtmCapexUsdB * 0.25, 2),
      hyperscalerFcfReliefAt25PctCapexCutQAnnUsdB: round(input.hyperscalerQAnnCapexUsdB * 0.25, 2)
    },
    dataQuirkNote:
      'Q1-Q3 FY2026 NVIDIA ai_attributed_revenue_usd_b rows are null in companyfacts; stress baseline annualizes audited 9M FY2027 ($271.879B -> $362.505B/yr) and Q3 FY2027 ($107.610B -> $430.440B/yr). Direct ASC 280 shares reflect ODM/OEM billing intermediaries rather than pure end-buyer counts.'
  }
}

export const computePrivateCreditContagionEnvelopes = (
  latestSp500: LatestSp500Row,
  activeChannelDealsCount: number
): PrivateCreditContagionReport => ({
  latestCreditSnapshot: {
    period: latestSp500.period,
    shillerCape: latestSp500.shiller_cape,
    shillerTrCape: latestSp500.shiller_tr_cape,
    excessCapeYieldPct: latestSp500.shiller_excess_cape_yield_pct,
    real10yYieldPct: latestSp500.real_10y_yield_pct,
    hyOasBps: latestSp500.hy_credit_spread_bps,
    igOasBps: latestSp500.ig_credit_spread_bps,
    baa10ySpreadBps: latestSp500.baa_10y_spread_bps
  },
  bisAndFedAnchors: {
    bis143DebtEnd2025UsdT: 1.174,
    bis143DebtMid2026EstUsdT: 1.5,
    banksAndPcSharePct: 30,
    insurersSharePct: 18,
    fundsSharePct: 16,
    untracedNonUsBondsSharePct: 17.5,
    usNaicChargePer100Usd: 0.8,
    solvencyIIChargePer100Usd: 75,
    capitalChargeWedgeRatio: 93.75,
    usLifeInsurerStaticCapitalHitPct: 2,
    usLifeInsurerP90CapitalHitPct: 7,
    fedFsrBankNbfiCommitmentsUsdT: 2.6,
    fedFsrInsurerNontraditionalUsdB: 531,
    obdcPikSharePct: 9.9,
    owlPermanentCapitalPct: 85,
    atheneSurrenderChargePct: 87,
    atheneNonSurrenderablePct: 36,
    feds200936AbcpRun5moUsdB: 350
  },
  activeChannelDealsCount,
  scenarios: [
    {
      id: '2001_equity_contained',
      label: 'Scenario 1: Contained 2001-Style Equity Digestion',
      triggerCondition: 'Hyperscaler CapEx slows 10%-20% without IG downgrades; CoreWeave refinances 2027 wall <=9%',
      transmissionPath:
        'Multiple compression across top-10 S&P 500 ($15.74T 6-firm cap) absorbed by equity & $728.1B OCF',
      estimatedHyOasBandBps: '350-500 bps',
      systemicBankSolvencyRisk: 'low'
    },
    {
      id: 'localized_neocloud_pc_stress',
      label: 'Scenario 2: Localized Neocloud & Private-Credit Stress (Hybrid Base Tail)',
      triggerCondition: 'H100 spot <$1.50/hr + CRWV $10.974B 2027 refi crunch + retail BDC non-accruals >4% FV',
      transmissionPath:
        'DDTL restructuring, perpetual-life BDC tender gating, PLR downgrades, ~2%->7% insurer RBC drag',
      estimatedHyOasBandBps: '550-750 bps',
      systemicBankSolvencyRisk: 'moderate_localized'
    },
    {
      id: '2008_correlated_credit_tail',
      label: 'Scenario 3: 2008-Analog Correlated Shadow-Credit Contagion',
      triggerCondition: 'Correlated hyperscaler downgrade + >=2 top-10 life insurers <300% RBC + macro recession shock',
      transmissionPath:
        'NBFI warehouse pullback ($2.6T bank commitments), FHLB/FABN rollover strain, fire-sale DC ABS repricing',
      estimatedHyOasBandBps: '>800 bps',
      systemicBankSolvencyRisk: 'elevated_tail'
    }
  ]
})

const forEachCombination = (n: number, k: number, cb: (chosen: Int32Array) => void): void => {
  const chosen = new Int32Array(k)
  const dfs = (start: number, depth: number): void => {
    if (depth === k) {
      cb(chosen)
      return
    }
    const maxStart = n - (k - depth)
    for (let i = start; i <= maxStart; i += 1) {
      chosen[depth] = i
      dfs(i + 1, depth + 1)
    }
  }
  dfs(0, 0)
}

const computeMidranks = (values: readonly number[]): Float64Array => {
  const n = values.length
  const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => (values[a] ?? 0) - (values[b] ?? 0))
  const ranks = new Float64Array(n)
  let i = 0
  while (i < n) {
    let j = i
    const vi = values[idx[i] ?? 0] ?? 0
    while (j + 1 < n && values[idx[j + 1] ?? 0] === vi) j += 1
    const avgRank = (i + j) / 2 + 1
    for (let t = i; t <= j; t += 1) {
      ranks[idx[t] ?? 0] = avgRank
    }
    i = j + 1
  }
  return ranks
}

/**
 * Exact zero-RNG combinatoric two-sample permutation & Mann-Whitney U test.
 * Always enumerates the smaller group size k = min(|A|, |B|) across all C(|A|+|B|, k) splits.
 */
export const exactTwoSamplePermutationTest = (
  comparison: string,
  metric: '1d' | '5d',
  groupA: readonly number[],
  groupB: readonly number[]
): ExactTwoSampleTestResult => {
  const nA = groupA.length
  const nB = groupB.length
  if (nA === 0 || nB === 0) {
    throw new Error(`Permutation test requires non-empty groups (got nA=${nA}, nB=${nB})`)
  }
  const pooled = [...groupA, ...groupB]
  const total = pooled.length
  const sumTotal = pooled.reduce((a, b) => a + b, 0)
  const ranks = computeMidranks(pooled)
  const sumRanksTotal = ranks.reduce((a, b) => a + b, 0)

  const meanA = mean(groupA)
  const meanB = mean(groupB)
  const obsDiff = meanA - meanB
  const absObsDiff = Math.abs(obsDiff)
  const obsRankSumA = ranks.slice(0, nA).reduce((a, b) => a + b, 0)
  const obsU = obsRankSumA - (nA * (nA + 1)) / 2
  const expectedU = (nA * nB) / 2
  const absObsUCentered = Math.abs(obsU - expectedU)

  // Enumerate smaller side for speed while keeping exact mathematical equivalence
  const pickA = nA <= nB
  const k = pickA ? nA : nB
  const eps = 1e-12

  let nCombinations = 0
  let geTwoSidedDiff = 0
  let geOneSidedDiff = 0
  let geTwoSidedU = 0

  forEachCombination(total, k, (chosen) => {
    let subSum = 0
    let subRank = 0
    for (let i = 0; i < k; i += 1) {
      const idx = chosen[i] ?? 0
      subSum += pooled[idx] ?? 0
      subRank += ranks[idx] ?? 0
    }
    const sumA = pickA ? subSum : sumTotal - subSum
    const rankA = pickA ? subRank : sumRanksTotal - subRank
    const d = sumA / nA - (sumTotal - sumA) / nB
    const u = rankA - (nA * (nA + 1)) / 2

    nCombinations += 1
    if (Math.abs(d) >= absObsDiff - eps) geTwoSidedDiff += 1
    if (obsDiff >= 0 ? d >= obsDiff - eps : d <= obsDiff + eps) geOneSidedDiff += 1
    if (Math.abs(u - expectedU) >= absObsUCentered - eps) geTwoSidedU += 1
  })

  return {
    comparison,
    metric,
    nA,
    nB,
    meanA: round(meanA, 2),
    meanB: round(meanB, 2),
    diffMeanAMinusB: round(obsDiff, 2),
    nCombinations,
    permutationTwoSidedP: round(geTwoSidedDiff / nCombinations, 4),
    permutationOneSidedP: round(geOneSidedDiff / nCombinations, 4),
    mannWhitneyU: round(obsU, 2),
    mannWhitneyTwoSidedP: round(geTwoSidedU / nCombinations, 4)
  }
}

const summarizePatienceCohort = (label: string, rows: readonly PatienceEventRow[]): PatienceCohortStats => {
  const r1 = rows.map((r) => r.post_earnings_reaction_pct).filter((v): v is number => v !== null)
  const r5 = rows.map((r) => r.post_earnings_5d_reaction_pct).filter((v): v is number => v !== null)
  const neg1 = r1.filter((v) => v < 0).length
  const neg5 = r5.filter((v) => v < 0).length
  return {
    label,
    count: rows.length,
    mean1dPct: round(mean(r1), 2),
    median1dPct: round(median(r1), 2),
    mean5dPct: round(mean(r5), 2),
    median5dPct: round(median(r5), 2),
    negativeShare1dPct: r1.length > 0 ? round((neg1 / r1.length) * 100, 1) : 0,
    negativeShare5dPct: r5.length > 0 ? round((neg5 / r5.length) * 100, 1) : 0
  }
}

export const computeInvestorPatienceDiagnostics = (
  patienceRows: readonly PatienceEventRow[]
): InvestorPatienceReport => {
  const events = patienceRows.filter(
    (r) =>
      r.capex_guidance_direction === 'raised' ||
      r.capex_guidance_direction === 'maintained' ||
      r.capex_guidance_direction === 'cut'
  )
  const raised = events.filter((r) => r.capex_guidance_direction === 'raised')
  const maintained = events.filter((r) => r.capex_guidance_direction === 'maintained')
  const cut = events.filter((r) => r.capex_guidance_direction === 'cut')

  const raised2024 = raised.filter((r) => r.period.startsWith('2024-'))
  const raised2025 = raised.filter((r) => r.period.startsWith('2025-'))
  const raised2024_2025 = raised.filter((r) => r.period.startsWith('2024-') || r.period.startsWith('2025-'))
  const raised2026 = raised.filter((r) => r.period.startsWith('2026-'))
  const maintained2026 = maintained.filter((r) => r.period.startsWith('2026-'))
  const nonMetaRaised = raised.filter((r) => r.ticker_or_index !== 'META')
  const metaRaisedCount = raised.filter((r) => r.ticker_or_index === 'META').length

  const cohorts: PatienceCohortStats[] = [
    summarizePatienceCohort('2024 raised', raised2024),
    summarizePatienceCohort('2025 raised', raised2025),
    summarizePatienceCohort('2026 raised', raised2026),
    summarizePatienceCohort('2026 maintained', maintained2026),
    summarizePatienceCohort('All raised (2024-2026)', raised)
  ]

  const get1d = (xs: readonly PatienceEventRow[]): number[] =>
    xs.map((r) => r.post_earnings_reaction_pct).filter((v): v is number => v !== null)
  const get5d = (xs: readonly PatienceEventRow[]): number[] =>
    xs.map((r) => r.post_earnings_5d_reaction_pct).filter((v): v is number => v !== null)

  const exactTests: ExactTwoSampleTestResult[] = [
    exactTwoSamplePermutationTest('2026 maintained vs 2026 raised', '1d', get1d(maintained2026), get1d(raised2026)),
    exactTwoSamplePermutationTest('2026 maintained vs 2026 raised', '5d', get5d(maintained2026), get5d(raised2026)),
    exactTwoSamplePermutationTest('2026 raised vs 2024-2025 raised', '1d', get1d(raised2026), get1d(raised2024_2025)),
    exactTwoSamplePermutationTest('2026 raised vs 2024-2025 raised', '5d', get5d(raised2026), get5d(raised2024_2025))
  ]

  const r26 = summarizePatienceCohort('2026 raised', raised2026)
  const m26 = summarizePatienceCohort('2026 maintained', maintained2026)

  return {
    totalEvents: events.length,
    raisedCount: raised.length,
    maintainedCount: maintained.length,
    cutCount: cut.length,
    metaRaisedShare: {
      metaCount: metaRaisedCount,
      totalRaised: raised.length,
      sharePct: raised.length > 0 ? round((metaRaisedCount / raised.length) * 100, 2) : 0
    },
    cohorts,
    spread2026MaintainedMinusRaised1dPp: round(m26.mean1dPct - r26.mean1dPct, 2),
    spread2026MaintainedMinusRaised5dPp: round(m26.mean5dPct - r26.mean5dPct, 2),
    nonMetaRaisedSummary: summarizePatienceCohort('Non-META raised (2024-2026)', nonMetaRaised),
    exactTests,
    verdict: 'Early Equity-Market Patience Fatigue Without Public Credit-Market Stress',
    confoundersNote:
      'Small sample (n=22; 2026 maintained n=3), META represents 12/19 (63.16%) of all CapEx raises, and 1d/5d windows conflate simultaneous revenue/EPS beats and macro swings. Public credit spreads (HY OAS 355 bps, IG OAS 96 bps) show zero acute bond stress as of Dec 2026.'
  }
}

export const analyzeMacroDebt = (dbPath: string): MacroDebtAuditReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const viewRows = db.query('SELECT * FROM v_macro_debt_reconsolidation').all() as MacroDebtViewRow[]
    const deals = db
      .query(
        `SELECT deal_id, deal_name, deal_type, deal_status, sponsor_org_id, principal_or_commitment_usd_b,
                on_balance_sheet_recognized_usd_b, off_balance_sheet_contingent_usd_b, net_off_bs_contribution_usd_b,
                include_in_net_off_bs_sum, maturity_year_or_range, coupon_or_spread_bps_note,
                liquidity_mismatch_severity, contagion_analog_classification
         FROM v_structured_financing_audit`
      )
      .all() as StructuredDealSummaryRow[]
    const gpuRows = db
      .query(
        `SELECT point_id, pricing_kind, provider_host, observed_at, gpu_generation, gpu_form_factor,
                pricing_tier, gpu_hourly_usd, gpu_secondary_price_usd, hardware_age_months,
                chip_cost_usd, chip_tdp_watts, unit_h100e, usd_per_h100e_hr
         FROM v_gpu_spot_depreciation`
      )
      .all() as GpuSpotViewRow[]
    const patienceRows = db
      .query(
        `SELECT org_id, ticker_or_index, period, fiscal_period, capex_guidance_direction,
                post_earnings_reaction_pct, post_earnings_5d_reaction_pct,
                ttm_revenue_usd_b, ttm_ebitda_usd_b, market_cap_or_valuation_usd_b
         FROM v_investor_patience_thermometer`
      )
      .all() as PatienceEventRow[]
    const sp500Rows = db
      .query(
        `SELECT period, shiller_cape, shiller_tr_cape, shiller_excess_cape_yield_pct, shiller_gs10_pct,
                real_10y_yield_pct, hy_credit_spread_bps, ig_credit_spread_bps, baa_10y_spread_bps,
                index_top10_concentration_pct, index_top10_securities_pct
         FROM v_equity_valuation_cycles
         WHERE period IN ('2026-09', '2026-12')
         ORDER BY period ASC`
      )
      .all() as LatestSp500Row[]
    const chip2026Q2 = db
      .query(
        `SELECT vendor_org_id,
                ROUND(SUM(COALESCE(quarterly_h100_eq_millions, 0)), 4) AS q_h100e,
                ROUND(SUM(COALESCE(cumulative_h100_eq_millions, 0)), 4) AS cum_h100e,
                ROUND(SUM(COALESCE(implied_hardware_capex_usd_b, 0)), 4) AS q_spend_usd_b,
                ROUND(SUM(COALESCE(cumulative_hardware_capex_usd_b, 0)), 4) AS cum_spend_usd_b
         FROM chip_supply
         WHERE period_quarter = '2026-Q2'
         GROUP BY vendor_org_id
         ORDER BY cum_h100e DESC`
      )
      .all() as ChipVendorQ2Row[]
    const asc280Disclosures = db
      .query(
        `SELECT org_id, fiscal_period, period_kind, total_revenue_usd_b, ai_attributed_revenue_usd_b,
                top_customers_count_disclosed, top_customers_revenue_share_pct
         FROM corporate_financials
         WHERE top_customers_revenue_share_pct IS NOT NULL
           AND period_end_date >= '2024-01-01'
         ORDER BY org_id ASC, period_end_date ASC`
      )
      .all() as Asc280Row[]
    const nvdaDc9mRow = db
      .query(
        `SELECT ROUND(SUM(ai_attributed_revenue_usd_b), 3) AS dc_9m,
                COUNT(*) AS n_q
         FROM corporate_financials
         WHERE org_id = 'nvidia'
           AND period_kind = 'quarterly'
           AND fiscal_period IN ('Q1-FY2027', 'Q2-FY2027', 'Q3-FY2027')`
      )
      .get() as { dc_9m: number; n_q: number }
    const nvdaQ3Row = db
      .query(
        `SELECT total_revenue_usd_b, ai_attributed_revenue_usd_b
         FROM corporate_financials
         WHERE org_id = 'nvidia' AND fiscal_period = 'Q3-FY2027'`
      )
      .get() as { total_revenue_usd_b: number; ai_attributed_revenue_usd_b: number }
    const macroRows = db
      .query(
        `SELECT period, gdp_usd_b, computers_pct_gdp, computers_plus_dc_pct_gdp,
                ict_pct_gdp, ict_vs_2000q4_peak_pp, coe_pct_gdp
         FROM v_macro_capex_and_labor_share
         WHERE period IN ('2000-Q4', '2026-Q3')`
      )
      .all() as {
      period: string
      gdp_usd_b: number | null
      computers_pct_gdp: number | null
      computers_plus_dc_pct_gdp: number | null
      ict_pct_gdp: number | null
      ict_vs_2000q4_peak_pp: number | null
      coe_pct_gdp: number | null
    }[]
    const dcTotals = db
      .query(
        `SELECT COUNT(*) AS n,
                ROUND(SUM(COALESCE(current_it_power_mw, 0)) / 1000.0, 3) AS active_it_gw,
                ROUND(SUM(COALESCE(current_power_capacity_mw, 0)) / 1000.0, 3) AS active_gw,
                ROUND(SUM(COALESCE(power_capacity_mw, 0)) / 1000.0, 3) AS planned_gw,
                ROUND(SUM(COALESCE(current_capex_usd_b, 0)), 2) AS active_capex_b,
                ROUND(SUM(COALESCE(capex_usd_b, 0)), 2) AS planned_capex_b
         FROM v_datacenter_pipeline`
      )
      .get() as {
      n: number
      active_it_gw: number
      active_gw: number
      planned_gw: number
      active_capex_b: number
      planned_capex_b: number
    }
    const creditChannelCountRow = db
      .query(`SELECT COUNT(*) AS n FROM v_private_credit_contagion WHERE deal_status != 'historical_benchmark'`)
      .get() as { n: number }

    const reconsolidatedLeverage = computeReconsolidatedLeverage(viewRows, deals)
    const microGpuLifecycle = computeMicroGpuLifecycleModel(gpuRows)

    const chipCumUsdB = chip2026Q2.reduce((a, r) => a + r.cum_spend_usd_b, 0)
    const chipFlowAnnUsdB = chip2026Q2.reduce((a, r) => a + r.q_spend_usd_b, 0) * 4

    const macroDepreciationBreakeven = computeMacroDepreciationBreakeven({
      chipCumUsdB,
      chipFlowAnnUsdB,
      ttmCapexUsdB: reconsolidatedLeverage.fiveHyperscalers.ttmCapexUsdB,
      qAnnCapexUsdB: reconsolidatedLeverage.fiveHyperscalers.latestQAnnualizedCapexUsdB,
      ttmDaUsdB: reconsolidatedLeverage.fiveHyperscalers.ttmDaUsdB,
      qAnnDaUsdB: reconsolidatedLeverage.fiveHyperscalers.latestQAnnualizedDaUsdB
    })

    const nvda9mDcAnnUsdB = round((nvdaDc9mRow.dc_9m * 4) / Math.max(1, nvdaDc9mRow.n_q), 3)
    const nvdaQ3DcAnnUsdB = round(nvdaQ3Row.ai_attributed_revenue_usd_b * 4, 3)
    const nvdaQ3DcSharePct = round((nvdaQ3Row.ai_attributed_revenue_usd_b / nvdaQ3Row.total_revenue_usd_b) * 100, 2)

    const vendorCycledDecomposition = computeVendorCycledDecomposition(
      deals,
      nvda9mDcAnnUsdB,
      nvdaQ3DcAnnUsdB,
      reconsolidatedLeverage.fiveHyperscalers.ttmRevenueUsdB
    )

    const sixFirmMcapUsdT =
      viewRows
        .filter((r) => SIX_FIRM_IDS.has(r.org_id))
        .reduce((a, r) => a + (r.market_cap_or_valuation_usd_b ?? 0), 0) / 1000
    const sp202609 = sp500Rows.find((r) => r.period === '2026-09')
    const sp202612 = sp500Rows.find((r) => r.period === '2026-12') ?? sp500Rows.at(-1)
    if (!sp202612) {
      throw new Error('Missing latest S&P 500 row in v_equity_valuation_cycles.')
    }

    const nvidiaConcentrationStress = computeNvidiaConcentrationStressMatrix({
      nvdaTtmRevUsdB: reconsolidatedLeverage.nvidiaStandalone?.ttmRevenueUsdB ?? 0,
      nvda9mDcAnnUsdB,
      nvdaQ3DcAnnUsdB,
      nvdaQ3DcSharePct,
      nvdaTtmEbitdaUsdB: reconsolidatedLeverage.nvidiaStandalone?.ttmEbitdaUsdB ?? 0,
      totalSixFirmMcapUsdT: sixFirmMcapUsdT,
      sp500Top10VooIssuerPct: sp202609?.index_top10_concentration_pct ?? null,
      sp500Top10SpyIssuerPct: sp202612.index_top10_concentration_pct ?? null,
      hyperscalerTtmCapexUsdB: reconsolidatedLeverage.fiveHyperscalers.ttmCapexUsdB,
      hyperscalerQAnnCapexUsdB: reconsolidatedLeverage.fiveHyperscalers.latestQAnnualizedCapexUsdB,
      chip2026Q2,
      asc280Disclosures
    })

    const privateCreditContagion = computePrivateCreditContagionEnvelopes(sp202612, creditChannelCountRow.n)
    const investorPatience = computeInvestorPatienceDiagnostics(patienceRows)

    const m2000 = macroRows.find((r) => r.period === '2000-Q4')
    const m2026 = macroRows.find((r) => r.period === '2026-Q3')

    return {
      generatedAt: new Date().toISOString(),
      academicDisclaimer:
        'ACADEMIC ECONOMIC RESEARCH ONLY — NOT INVESTMENT ADVICE. Anchored strictly in audited public filings (SEC EDGAR, FRED, Shiller, BIS, Epoch AI) and labeled E1–E5 epistemic tiers.',
      reconsolidatedLeverage,
      microGpuLifecycle,
      macroDepreciationBreakeven,
      vendorCycledDecomposition,
      nvidiaConcentrationStress,
      privateCreditContagion,
      investorPatience,
      macroCapexVs2000: {
        period2000Q4: {
          gdpUsdB: m2000?.gdp_usd_b ?? null,
          computersPctGdp: m2000?.computers_pct_gdp ?? null,
          ictPctGdp: m2000?.ict_pct_gdp ?? null,
          coePctGdp: m2000?.coe_pct_gdp ?? null
        },
        period2026Q3: {
          gdpUsdB: m2026?.gdp_usd_b ?? null,
          computersPctGdp: m2026?.computers_pct_gdp ?? null,
          computersPlusDcPctGdp: m2026?.computers_plus_dc_pct_gdp ?? null,
          ictPctGdp: m2026?.ict_pct_gdp ?? null,
          ictVs2000Q4PeakPp: m2026?.ict_vs_2000q4_peak_pp ?? null,
          coePctGdp: m2026?.coe_pct_gdp ?? null
        }
      },
      dataCenterPipeline: {
        facilityCount: dcTotals.n,
        activeItPowerGw: dcTotals.active_it_gw,
        activeFacilityPowerGw: dcTotals.active_gw,
        plannedFacilityPowerGw: dcTotals.planned_gw,
        unbuiltExpansionGw: round(dcTotals.planned_gw - dcTotals.active_gw, 3),
        activeCapexUsdB: dcTotals.active_capex_b,
        plannedCapexUsdB: dcTotals.planned_capex_b
      },
      spec85Scorecard: [
        {
          dimension: 'AI Unit Revenue vs. Depreciation',
          signalState: 'reset_warning',
          evidenceSummary: `True TTM CapEx $${reconsolidatedLeverage.fiveHyperscalers.ttmCapexUsdB.toFixed(1)}B (${reconsolidatedLeverage.fiveHyperscalers.ttmCapexToDaRatio.toFixed(2)}x D&A; Q-ann $${reconsolidatedLeverage.fiveHyperscalers.latestQAnnualizedCapexUsdB.toFixed(1)}B / ${reconsolidatedLeverage.fiveHyperscalers.latestQCapexToDaRatio.toFixed(2)}x) requires multi-hundred-billion incremental annual net AI gross profit.`
        },
        {
          dimension: 'Balance-Sheet & Credit Markets',
          signalState: 'mixed_bifurcated',
          evidenceSummary: `5-hyperscaler leverage expands ${reconsolidatedLeverage.fiveHyperscalers.tier1ToEbitda.toFixed(2)}x -> ${reconsolidatedLeverage.fiveHyperscalers.tier3Pv70ToEbitda.toFixed(2)}x (PV70) -> ${reconsolidatedLeverage.fiveHyperscalers.tier4NominalToEbitda.toFixed(2)}x nominal; yet HY OAS stays ${sp202612.hy_credit_spread_bps ?? 'n/a'} bps and IG OAS ${sp202612.ig_credit_spread_bps ?? 'n/a'} bps.`
        },
        {
          dimension: 'GPU Spot Yield vs. Useful Life',
          signalState: 'mixed_bifurcated',
          evidenceSummary:
            '6.5-yr A100 fleets still earn $1.29-$1.72/hr, refuting Year-4 e-waste panic, while AWS -44% p5 cuts, AMZN 6->5 yr reversal, and -57.5%..-71.3% OD-to-spot cliffs expose neocloud 12%-15% DDTL fragility.'
        },
        {
          dimension: 'Equity Valuation & Investor Patience',
          signalState: 'reset_warning',
          evidenceSummary: `2026 raised CapEx (n=7) averaged ${investorPatience.cohorts.find((c) => c.label === '2026 raised')?.mean1dPct ?? 0}% 1d / ${investorPatience.cohorts.find((c) => c.label === '2026 raised')?.mean5dPct ?? 0}% 5d vs. maintained (n=3) +${investorPatience.cohorts.find((c) => c.label === '2026 maintained')?.mean1dPct ?? 0}% / +${investorPatience.cohorts.find((c) => c.label === '2026 maintained')?.mean5dPct ?? 0}% alongside CAPE ${sp202612.shiller_cape ?? 'n/a'} / ECY ${sp202612.shiller_excess_cape_yield_pct ?? 'n/a'}%.`
        }
      ],
      regimeTransmission: [
        {
          regimeId: 'regime-a-fast-rsi',
          polarity: 'opposes_unless_profit_breakout',
          note: 'Needs rapid autonomous revenue surge to outrun $710B-$931B/yr CapEx and 3-6 yr obsolescence clocks.'
        },
        {
          regimeId: 'regime-b-jagged-tool-ai',
          polarity: 'compatible_with_capex_discipline',
          note: 'Coding/cyber/verifiable-domain margins can amortize right-sized fleets if hyperscalers shift from blitz to harvest.'
        },
        {
          regimeId: 'regime-c-multi-wave-scurves',
          polarity: 'mixed_vintage_stranding_risk',
          note: 'Architectural pauses strand prior 3-6 yr GPU vintages while rewarding efficiency breakthroughs and custom ASICs.'
        },
        {
          regimeId: 'regime-d-physical-institutional-saturation',
          polarity: 'favors_slower_payback',
          note: 'Slow enterprise diffusion and grid delays stretch CapEx payback past neocloud DDTL maturities.'
        },
        {
          regimeId: 'regime-e-bubble-reset-digestion',
          polarity: 'strongly_favors_if_patience_breaks',
          note: 'Classic installation-phase reset path: equity/neocloud digestion cushioned by $728B OCF core & sovereign defense floor.'
        }
      ]
    }
  } finally {
    db.close()
  }
}
