import { Database } from 'bun:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

export const ACADEMIC_DISCLAIMER_DUAL_FRONT =
  'Academic economic research anchored in audited public filings, FRED/BEA/BLS/Eurostat/ILOSTAT/World Bank/OECD/IFR series, and canonical labor-macro literature — strictly NOT investment, policy, or trading advice. Zero subjective Brier equilibrium probabilities are assigned in P5.08 (deferred to P5.09).'

export type EconomyCode = 'US' | 'CN' | 'EU' | 'DE' | 'JP' | 'KR'
export type HorizonYear = 2030 | 2035 | 2040
export type DualFrontScenarioId =
  'S1_Reinstatement_Demographic_Absorption' | 'S2_Central_Jagged_Pincer' | 'S3_Severe_Dual_Front_Shock'
export type NativeSlackMetric = 'BLS_U6' | 'EUROSTAT_SLACK' | 'ILO_LU2'

export interface DemographicAnchor {
  readonly economy: EconomyCode
  readonly wbCode: 'USA' | 'CHN' | 'EUU' | 'DEU' | 'JPN' | 'KOR'
  readonly pop15_64_2025: number
  readonly pop15_64_2030: number
  readonly pop15_64_2035: number
  readonly pop15_64_2040: number
  readonly deltaPct2025To2030: number
  readonly deltaPct2025To2035: number
  readonly deltaPct2025To2040: number
  readonly oldAgeDepRatio2015: number
  readonly oldAgeDepRatio2020: number
  readonly oldAgeDepRatio2025: number
  readonly oldAgeDepDeltaPp2015To2025: number
  readonly sourceIdPop: string
  readonly sourceIdDep: string
}

export interface OecdTaxProfile {
  readonly wbCode: 'USA' | 'DEU' | 'JPN' | 'KOR'
  readonly economy: Exclude<EconomyCode, 'CN' | 'EU'>
  readonly taxYear: 2021 | 2022
  readonly taxToGdpPct: number
  readonly pitSharePct: number
  readonly sscSharePct: number
  readonly payrollSharePct: number
  readonly citSharePct: number
  readonly vatSharePct: number
  readonly narrowLaborSharePct: number
  readonly broadHouseholdSharePct: number
  readonly pitGdpPct: number
  readonly sscGdpPct: number
  readonly citGdpPct: number
  readonly vatGdpPct: number
  readonly federalMemoNote: string | null
  readonly yearCaveat: string
  readonly sourceId: string
}

export interface DualFrontSectorRow {
  readonly sector_group: string
  readonly soc_count: number
  readonly sector_emp_k: number
  readonly loaded_wage_bill_usd_b: number
  readonly pct_of_us_coe_2026q3: number
  readonly wtd_cognitive_exposure: number
  readonly wtd_eloundou_beta: number | null
  readonly wtd_physical_exposure: number
  readonly wtd_moravec_barrier: number
  readonly dual_exposed_soc_count: number
  readonly dual_exposed_emp_k: number
  readonly gross_phys_displaced_wb_2030_mid_usd_b: number
  readonly gross_phys_displaced_wb_2035_mid_usd_b: number
  readonly gross_phys_displaced_wb_2040_mid_usd_b: number
  readonly tco_model_evidence_tier: string
}

export interface ComparativeLaborBaseline {
  readonly country_iso2: EconomyCode
  readonly period: string
  readonly u3_national_pct: number | null
  readonly u3_ilo_modelled_pct: number | null
  readonly youth_unemp_national_pct: number | null
  readonly youth_unemp_ilo_modelled_pct: number | null
  readonly broad_slack_u6_or_lu4_pct: number | null
  readonly broad_slack_metric_note: string | null
  readonly lu2_ilo_modelled_pct: number | null
  readonly prime_age_epop_25_54_pct: number | null
  readonly cn_epop_25plus_ilo_modelled_pct: number | null
  readonly ifr_robot_density_per_10k: number | null
}

export interface DualFrontScenarioParams {
  readonly id: DualFrontScenarioId
  readonly label: string
  readonly cognitiveShockByYear: Readonly<Record<HorizonYear, number>>
  readonly physicalMultiplier: number
  readonly rhoBase: number
  readonly lambdaPincer: number
  readonly sinkThreshold: number
  readonly phiU3: number
  readonly demographicCushionEffectiveness: number
  readonly laborShareShockPp: number
}

export interface EconomyTrajectoryPoint {
  readonly economy: EconomyCode
  readonly scenario: DualFrontScenarioId
  readonly year: HorizonYear
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly baselineU3Pct: number
  readonly baselineNativeSlackMetric: NativeSlackMetric
  readonly baselineNativeSlackPct: number
  readonly baselineYouthPct: number | null
  readonly baselineEpopLabel: string
  readonly baselineEpopPct: number | null
  readonly cognitiveExposureWeighted: number
  readonly physicalExposureWeighted: number
  readonly grossCogShockPct: number
  readonly grossPhysUnconstrainedPct: number
  readonly grossPhysSpofCappedPct: number
  readonly spofCapScaleFactor: number
  readonly grossDualUnconstrainedPct: number
  readonly grossDualSpofCappedPct: number
  readonly singleFrontRhoBase: number
  readonly dualFrontRhoEffective: number
  readonly pincerDropPp: number
  readonly demographicDeltaPct: number
  readonly demographicBackfillPp: number
  readonly institutionalPassThroughPsi: number
  readonly netShockUnconstrainedPp: number
  readonly netShockSpofCappedPp: number
  readonly deltaU3UnconstrainedPp: number
  readonly deltaU3SpofCappedPp: number
  readonly projectedU3UnconstrainedPct: number
  readonly projectedU3SpofCappedPct: number
  readonly projectedNativeSlackUnconstrainedPct: number
  readonly projectedNativeSlackSpofCappedPct: number
  readonly projectedHiddenEpopDragPp: number
  readonly cnYouth15_24StressUnconstrainedPct: number | null
  readonly cnYouth15_24StressSpofCappedPct: number | null
}

export interface OecdFiscalShockRow {
  readonly wbCode: 'USA' | 'DEU' | 'JPN' | 'KOR'
  readonly economy: Exclude<EconomyCode, 'CN' | 'EU'>
  readonly taxYear: 2021 | 2022
  readonly laborShareShockPp: number
  readonly baselineLaborSharePct: number
  readonly narrowLaborSharePct: number
  readonly citSharePct: number
  readonly taxToGdpPct: number
  readonly grossLaborTaxShockPct: number
  readonly partialCitRecapturePct: number
  readonly netRevenueShockPct: number
  readonly netRevenueShockPctGdp: number
  readonly citRecaptureRatioPct: number
  readonly broadHouseholdShockPct: number
  readonly pop15_64Delta2035Pct: number
  readonly pop15_64Delta2040Pct: number
  readonly doubleSqueeze2035NetPct: number
  readonly doubleSqueeze2040NetPct: number
  readonly oldAgeDepRatio2025: number
  readonly agingFullEmploymentTrapFlag: boolean
}

export interface KaleckianDualFrontRow {
  readonly laborShareShockPp: number
  readonly dMpc: number
  readonly deltaConsumptionUsdB: number
  readonly ratioVsAiHurdleLow: number
  readonly ratioVsAiHurdleHigh: number
}

export interface FiscalRedesignChannel {
  readonly id: string
  readonly channel: string
  readonly revenueMechanism: string
  readonly administrativeFeasibility: string
  readonly keyTradeoffOrRisk: string
}

export interface DualFrontHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface DualFrontReport {
  readonly generatedAt: string
  readonly stepId: 'P5.08'
  readonly academicDisclaimer: string
  readonly evidenceBoundaries: {
    readonly liveSeriesTier: 'E1_DISCLOSED_EXACT'
    readonly iloModelledTier: 'E5_STRUCTURAL_ESTIMATE'
    readonly structuralModelTier: 'E5_STRUCTURAL_ESTIMATE'
    readonly forecastsCount: number
    readonly subjectiveBrierProbabilitiesAssigned: false
    readonly pooledCrossCountryMean: null
    readonly pooledCrossSectorMean: null
  }
  readonly usMacroAnchors: {
    readonly period: string
    readonly gdpUsdB: number
    readonly gdiUsdB: number
    readonly coeUsdB: number
    readonly coePctGdp: number
    readonly coePctGdi: number
    readonly blsLaborShareIdx: number
    readonly aiRevHurdleLowUsdB: number
    readonly aiRevHurdleHighUsdB: number
    readonly totalPanelEmpK: number
    readonly physicalPanelEmpK: number
    readonly physicalLoadedWageBillUsdB: number
    readonly physicalWageBillPctOfCoe: number
    readonly whiteCollarControlEmpK: number
    readonly whiteCollarLoadedWageBillUsdB: number
    readonly dualExposedSocCount: number
    readonly dualExposedEmpK: number
    readonly grossPhysDisplacedMid2030UsdB: number
    readonly grossPhysDisplacedMid2035UsdB: number
    readonly grossPhysDisplacedMid2040UsdB: number
    readonly globalIfr2025FlowUnits: number
    readonly spofCap1p5xIfrUnits: number
    readonly impliedUs2035MidBuildUnitsK: number
    readonly spofCap2035ScaleFactor: number
  }
  readonly sectors: readonly DualFrontSectorRow[]
  readonly demographicAnchors: readonly DemographicAnchor[]
  readonly oecdTaxProfiles: readonly OecdTaxProfile[]
  readonly scenarios: readonly DualFrontScenarioParams[]
  readonly trajectories: readonly EconomyTrajectoryPoint[]
  readonly oecdFiscalMatrix: readonly OecdFiscalShockRow[]
  readonly kaleckianDualFront: readonly KaleckianDualFrontRow[]
  readonly fiscalRedesignChannels: readonly FiscalRedesignChannel[]
  readonly hypotheses: readonly DualFrontHypothesisCheck[]
  readonly causalEconometricsContext: {
    readonly studyCount: number
    readonly shaVerifiedCount: number
    readonly regimeCounts: Readonly<Record<string, number>>
  }
  readonly automationDemandContext: {
    readonly indicatorCount: number
    readonly alignmentCounts: Readonly<Record<string, number>>
  }
}

const GLOBAL_IFR_2025_FLOW_UNITS = 603_307
const SPOF_IFR_CAP_MULTIPLE = 1.5
const SPOF_CAP_UNITS = GLOBAL_IFR_2025_FLOW_UNITS * SPOF_IFR_CAP_MULTIPLE
const ROBOT_LIFE_YEARS_MID = 4
const SHIFT_HOURS_COVERAGE_FACTOR = 1.5
const US_TREASURY_MTS_FEDERAL_SHARE_RANGE = '84.14%-86.19% (FY25-FY26 MTS Table 4, federal-only)'

const round = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const clamp = (val: number, min: number, max: number): number => Math.min(max, Math.max(min, val))

/**
 * Exact verified World Bank Population Estimates & Projections (source=40, lastupdated 2026-07-01)
 * and WDI SP.POP.DPND.OL (lastupdated 2026-12-16) cached under .cache/raw/dual-front/2026-12-27/.
 */
export const WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040: readonly DemographicAnchor[] = [
  {
    economy: 'US',
    wbCode: 'USA',
    pop15_64_2025: 220_498_172,
    pop15_64_2030: 221_394_098,
    pop15_64_2035: 223_065_886,
    pop15_64_2040: 224_871_884,
    deltaPct2025To2030: 0.41,
    deltaPct2025To2035: 1.16,
    deltaPct2025To2040: 1.98,
    oldAgeDepRatio2015: 21.52,
    oldAgeDepRatio2020: 24.52,
    oldAgeDepRatio2025: 28.5,
    oldAgeDepDeltaPp2015To2025: 6.98,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  },
  {
    economy: 'CN',
    wbCode: 'CHN',
    pop15_64_2025: 980_126_399,
    pop15_64_2030: 965_098_887,
    pop15_64_2035: 921_323_083,
    pop15_64_2040: 850_430_792,
    deltaPct2025To2030: -1.53,
    deltaPct2025To2035: -6.0,
    deltaPct2025To2040: -13.23,
    oldAgeDepRatio2015: 14.04,
    oldAgeDepRatio2020: 18.22,
    oldAgeDepRatio2025: 21.4,
    oldAgeDepDeltaPp2015To2025: 7.36,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  },
  {
    economy: 'EU',
    wbCode: 'EUU',
    pop15_64_2025: 285_788_232,
    pop15_64_2030: 277_097_038,
    pop15_64_2035: 267_008_519,
    pop15_64_2040: 256_128_511,
    deltaPct2025To2030: -3.04,
    deltaPct2025To2035: -6.57,
    deltaPct2025To2040: -10.38,
    oldAgeDepRatio2015: 29.27,
    oldAgeDepRatio2020: 32.15,
    oldAgeDepRatio2025: 35.43,
    oldAgeDepDeltaPp2015To2025: 6.16,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  },
  {
    economy: 'DE',
    wbCode: 'DEU',
    pop15_64_2025: 52_107_640,
    pop15_64_2030: 49_379_318,
    pop15_64_2035: 47_333_630,
    pop15_64_2040: 46_327_885,
    deltaPct2025To2030: -5.24,
    deltaPct2025To2035: -9.16,
    deltaPct2025To2040: -11.09,
    oldAgeDepRatio2015: 32.03,
    oldAgeDepRatio2020: 33.92,
    oldAgeDepRatio2025: 37.98,
    oldAgeDepDeltaPp2015To2025: 5.95,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  },
  {
    economy: 'JP',
    wbCode: 'JPN',
    pop15_64_2025: 72_499_552,
    pop15_64_2030: 69_739_165,
    pop15_64_2035: 65_936_152,
    pop15_64_2040: 60_542_934,
    deltaPct2025To2030: -3.81,
    deltaPct2025To2035: -9.05,
    deltaPct2025To2040: -16.49,
    oldAgeDepRatio2015: 44.7,
    oldAgeDepRatio2020: 49.13,
    oldAgeDepRatio2025: 51.04,
    oldAgeDepDeltaPp2015To2025: 6.34,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  },
  {
    economy: 'KR',
    wbCode: 'KOR',
    pop15_64_2025: 35_902_741,
    pop15_64_2030: 33_946_796,
    pop15_64_2035: 31_420_782,
    pop15_64_2040: 28_381_136,
    deltaPct2025To2030: -5.45,
    deltaPct2025To2035: -12.48,
    deltaPct2025To2040: -20.95,
    oldAgeDepRatio2015: 17.68,
    oldAgeDepRatio2020: 21.96,
    oldAgeDepRatio2025: 29.27,
    oldAgeDepDeltaPp2015To2025: 11.59,
    sourceIdPop: 'src-p508-wb-pop-1564-proj-2025-2040',
    sourceIdDep: 'src-p508-wb-old-age-dep-2015-2025'
  }
]

/**
 * Exact verified OECD DSD_REV_COMP_OECD@DF_RSOECD v1.0 General Government (S13) shares.
 * Note: JPN 2022 omits _T, T_2000, and PT_OTR_SECTOR on v1.0; JPN 2021 is the latest complete S13 year.
 */
export const OECD_S13_TAX_PROFILES_2022: readonly OecdTaxProfile[] = [
  {
    wbCode: 'USA',
    economy: 'US',
    taxYear: 2022,
    taxToGdpPct: 27.656,
    pitSharePct: 45.282,
    sscSharePct: 21.885,
    payrollSharePct: 0.048,
    citSharePct: 6.508,
    vatSharePct: 0,
    narrowLaborSharePct: 67.215,
    broadHouseholdSharePct: 67.215,
    pitGdpPct: 12.523,
    sscGdpPct: 6.053,
    citGdpPct: 1.8,
    vatGdpPct: 0,
    federalMemoNote: US_TREASURY_MTS_FEDERAL_SHARE_RANGE,
    yearCaveat:
      'Complete 2022 S13 general gov (state/local property & sales taxes dilute labor share vs. federal MTS).',
    sourceId: 'src-p508-oecd-rev-comp-s13-2022'
  },
  {
    wbCode: 'DEU',
    economy: 'DE',
    taxYear: 2022,
    taxToGdpPct: 39.314,
    pitSharePct: 27.096,
    sscSharePct: 37.192,
    payrollSharePct: 0,
    citSharePct: 6.162,
    vatSharePct: 18.764,
    narrowLaborSharePct: 64.288,
    broadHouseholdSharePct: 83.052,
    pitGdpPct: 10.653,
    sscGdpPct: 14.622,
    citGdpPct: 2.423,
    vatGdpPct: 7.377,
    federalMemoNote: null,
    yearCaveat: 'Complete 2022 S13 general gov.',
    sourceId: 'src-p508-oecd-rev-comp-s13-2022'
  },
  {
    wbCode: 'JPN',
    economy: 'JP',
    taxYear: 2021,
    taxToGdpPct: 34.075,
    pitSharePct: 18.86,
    sscSharePct: 39.176,
    payrollSharePct: 0,
    citSharePct: 13.074,
    vatSharePct: 14.933,
    narrowLaborSharePct: 58.036,
    broadHouseholdSharePct: 72.969,
    pitGdpPct: 6.427,
    sscGdpPct: 13.349,
    citGdpPct: 4.455,
    vatGdpPct: 5.088,
    federalMemoNote: null,
    yearCaveat: '2021 latest complete S13 year on v1.0 (2022 omits _T, T_2000 SSC & PT_OTR_SECTOR; zero imputation).',
    sourceId: 'src-p508-oecd-rev-comp-s13-2022'
  },
  {
    wbCode: 'KOR',
    economy: 'KR',
    taxYear: 2022,
    taxToGdpPct: 31.976,
    pitSharePct: 20.532,
    sscSharePct: 25.569,
    payrollSharePct: 0.287,
    citSharePct: 16.82,
    vatSharePct: 15.27,
    narrowLaborSharePct: 46.388,
    broadHouseholdSharePct: 61.658,
    pitGdpPct: 6.565,
    sscGdpPct: 8.176,
    citGdpPct: 5.378,
    vatGdpPct: 4.883,
    federalMemoNote: null,
    yearCaveat: 'Complete 2022 S13 general gov.',
    sourceId: 'src-p508-oecd-rev-comp-s13-2022'
  }
]

const ECONOMY_INSTITUTIONAL_PARAMS: Readonly<
  Record<
    EconomyCode,
    {
      readonly cogExposureWeight: number
      readonly physExposureWeight: number
      readonly institutionalPassThroughPsi: number
      readonly nativeSlackMetric: NativeSlackMetric
      readonly epopLabel: string
    }
  >
> = {
  US: {
    cogExposureWeight: 0.42,
    physExposureWeight: 0.34,
    institutionalPassThroughPsi: 1.0,
    nativeSlackMetric: 'BLS_U6',
    epopLabel: 'EPOP_25_54'
  },
  CN: {
    cogExposureWeight: 0.26,
    physExposureWeight: 0.38,
    institutionalPassThroughPsi: 0.65,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'CN_EPOP_25PLUS_ILO'
  },
  EU: {
    cogExposureWeight: 0.38,
    physExposureWeight: 0.35,
    institutionalPassThroughPsi: 0.68,
    nativeSlackMetric: 'EUROSTAT_SLACK',
    epopLabel: 'EPOP_25_54'
  },
  DE: {
    cogExposureWeight: 0.36,
    physExposureWeight: 0.38,
    institutionalPassThroughPsi: 0.58,
    nativeSlackMetric: 'EUROSTAT_SLACK',
    epopLabel: 'EPOP_25_54'
  },
  JP: {
    cogExposureWeight: 0.34,
    physExposureWeight: 0.39,
    institutionalPassThroughPsi: 0.45,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'EPOP_25_54'
  },
  KR: {
    cogExposureWeight: 0.36,
    physExposureWeight: 0.42,
    institutionalPassThroughPsi: 0.55,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'EPOP_25_54'
  }
}

export const DUAL_FRONT_SCENARIOS: readonly DualFrontScenarioParams[] = [
  {
    id: 'S1_Reinstatement_Demographic_Absorption',
    label: 'S1 — Task Reinstatement & Demographic Absorption',
    cognitiveShockByYear: { 2030: 0.02, 2035: 0.05, 2040: 0.1 },
    physicalMultiplier: 0.55,
    rhoBase: 0.85,
    lambdaPincer: 0.35,
    sinkThreshold: 0.08,
    phiU3: 0.5,
    demographicCushionEffectiveness: 0.55,
    laborShareShockPp: -2.0
  },
  {
    id: 'S2_Central_Jagged_Pincer',
    label: 'S2 — Central Jagged Pincer & Partial Reabsorption',
    cognitiveShockByYear: { 2030: 0.05, 2035: 0.14, 2040: 0.25 },
    physicalMultiplier: 1.0,
    rhoBase: 0.78,
    lambdaPincer: 1.15,
    sinkThreshold: 0.06,
    phiU3: 0.58,
    demographicCushionEffectiveness: 0.45,
    laborShareShockPp: -4.5
  },
  {
    id: 'S3_Severe_Dual_Front_Shock',
    label: 'S3 — Severe Dual-Front Shock & Sink Compression',
    cognitiveShockByYear: { 2030: 0.08, 2035: 0.22, 2040: 0.38 },
    physicalMultiplier: 1.45,
    rhoBase: 0.7,
    lambdaPincer: 1.65,
    sinkThreshold: 0.04,
    phiU3: 0.65,
    demographicCushionEffectiveness: 0.35,
    laborShareShockPp: -8.5
  }
]

export const FISCAL_REDESIGN_CHANNELS: readonly FiscalRedesignChannel[] = [
  {
    id: 'capital_corporate_broadening',
    channel: 'Capital, Corporate & Rent Base Broadening',
    revenueMechanism: 'Minimum effective CIT, accelerated-expensing sunsets, land/spectrum/economic-rent surcharges.',
    administrativeFeasibility: 'High (reuses existing CIT/IRS/OECD Pillar Two infrastructure).',
    keyTradeoffOrRisk: 'Cross-border profit shifting and lower domestic greenfield investment elasticity.'
  },
  {
    id: 'vat_consumption_shift',
    channel: 'Broad-Based VAT / Consumption Tax Shift',
    revenueMechanism:
      'Shift social-insurance funding from payroll wedges (T_2000) toward broad consumption (T_5111) with refundable low-income rebates.',
    administrativeFeasibility:
      'High in EU/DE/JP/KR (14.9%-18.8% S13 share already); politically harder in US (0% federal VAT).',
    keyTradeoffOrRisk: 'Regressive first-round incidence unless paired with targeted refundable household credits.'
  },
  {
    id: 'compute_robot_excise',
    channel: 'Compute, Token & Automation Capital Excise',
    revenueMechanism: 'Targeted per-unit/per-FLOP/depreciation excise on automated capital replacing labor.',
    administrativeFeasibility: 'Low-to-Moderate (definitional arbitrage between "tools" and "autonomous agents").',
    keyTradeoffOrRisk:
      'Severe capital-flight, offshoring, and slower productivity/TFP catch-up if enacted unilaterally.'
  },
  {
    id: 'sovereign_equity_dividends',
    channel: 'Sovereign Equity / Public Wealth Dividends',
    revenueMechanism:
      'Publicly held index/sovereign-fund equity stakes recycling capital-share gains into universal dividends.',
    administrativeFeasibility:
      'Moderate (long build-up horizon; Norway GPFG precedent requires fiscal surplus or debt issuance).',
    keyTradeoffOrRisk: 'Governance politicization, sequence-of-returns risk during bubble resets, and transition lag.'
  }
]

/**
 * Exact inclusion-exclusion union preventing double-counting on dual-exposed occupations
 * (e.g., 43-4051 Customer Service Representatives, 43-5071 Shipping Clerks, 29-1141 RNs).
 */
export const computeInclusionExclusionDisplacement = (gCog: number, gPhys: number): number => {
  const c = clamp(gCog, 0, 1)
  const p = clamp(gPhys, 0, 1)
  return clamp(c + p - c * p, 0, 1)
}

/**
 * Reallocation dead-end ("Pincer Compression"): smoothly drops effective task-reabsorption rate
 * rho_dual below single-front rho_base when entry-level cognitive AND routine manual sinks compress together.
 */
export const computePincerReallocationRate = (
  rhoBase: number,
  lambdaPincer: number,
  gCogEntry: number,
  gPhysSink: number,
  sinkThreshold = 0.06
): number => {
  const base = clamp(rhoBase, 0.2, 0.98)
  const c = clamp(gCogEntry, 0, 1)
  const p = clamp(gPhysSink, 0, 1)
  const lam = Math.max(0, lambdaPincer)
  const excess = Math.max(0, c + p - sinkThreshold)
  const interaction = Math.sqrt(c * p)
  const drop = lam * (0.65 * excess + 0.35 * interaction)
  return clamp(base - drop, 0.2, base)
}

const getDemographicDeltaForYear = (anchor: DemographicAnchor, year: HorizonYear): number => {
  if (year === 2030) return anchor.deltaPct2025To2030
  if (year === 2035) return anchor.deltaPct2025To2035
  return anchor.deltaPct2025To2040
}

export const computeSixEconomyDualFrontTrajectories = (
  baselines: readonly ComparativeLaborBaseline[],
  demographicAnchors: readonly DemographicAnchor[],
  physicalBaseRateByYear: Readonly<Record<HorizonYear, number>>,
  spofScaleFactorByYear: Readonly<Record<HorizonYear, number>>,
  scenarios: readonly DualFrontScenarioParams[] = DUAL_FRONT_SCENARIOS
): readonly EconomyTrajectoryPoint[] => {
  const baseByEcon = new Map<EconomyCode, ComparativeLaborBaseline>()
  for (const b of baselines) baseByEcon.set(b.country_iso2, b)
  const demoByEcon = new Map<EconomyCode, DemographicAnchor>()
  for (const d of demographicAnchors) demoByEcon.set(d.economy, d)

  const economies: readonly EconomyCode[] = ['US', 'CN', 'EU', 'DE', 'JP', 'KR']
  const horizons: readonly HorizonYear[] = [2030, 2035, 2040]
  const out: EconomyTrajectoryPoint[] = []

  for (const econ of economies) {
    const base = baseByEcon.get(econ)
    const demo = demoByEcon.get(econ)
    const inst = ECONOMY_INSTITUTIONAL_PARAMS[econ]
    if (!base || !demo) continue

    const baselineU3 =
      econ === 'CN' ? (base.u3_ilo_modelled_pct ?? 0) : (base.u3_national_pct ?? base.u3_ilo_modelled_pct ?? 0)
    const baselineNativeSlack =
      inst.nativeSlackMetric === 'ILO_LU2'
        ? (base.lu2_ilo_modelled_pct ?? baselineU3)
        : (base.broad_slack_u6_or_lu4_pct ?? baselineU3)
    const baselineYouth =
      econ === 'CN'
        ? (base.youth_unemp_ilo_modelled_pct ?? null)
        : (base.youth_unemp_national_pct ?? base.youth_unemp_ilo_modelled_pct ?? null)
    const baselineEpop =
      econ === 'CN' ? (base.cn_epop_25plus_ilo_modelled_pct ?? null) : (base.prime_age_epop_25_54_pct ?? null)

    for (const sc of scenarios) {
      for (const year of horizons) {
        const gCog = clamp(sc.cognitiveShockByYear[year] * inst.cogExposureWeight, 0, 0.95)
        const rawPhys = clamp(physicalBaseRateByYear[year] * sc.physicalMultiplier * inst.physExposureWeight, 0, 0.95)
        const spofScale = clamp(spofScaleFactorByYear[year], 0, 1)
        const gPhysCapped = clamp(rawPhys * spofScale, 0, rawPhys)

        const gDualUncon = computeInclusionExclusionDisplacement(gCog, rawPhys)
        const gDualCap = computeInclusionExclusionDisplacement(gCog, gPhysCapped)

        const rhoUncon = computePincerReallocationRate(
          sc.rhoBase,
          sc.lambdaPincer,
          sc.cognitiveShockByYear[year],
          physicalBaseRateByYear[year] * sc.physicalMultiplier,
          sc.sinkThreshold
        )
        const rhoCap = computePincerReallocationRate(
          sc.rhoBase,
          sc.lambdaPincer,
          sc.cognitiveShockByYear[year],
          physicalBaseRateByYear[year] * sc.physicalMultiplier * spofScale,
          sc.sinkThreshold
        )

        const demoDeltaPct = getDemographicDeltaForYear(demo, year)
        // Only shrinking working-age populations create shortage backfill cushion; USA (+1.98%) provides 0 cushion.
        const demoBackfillPp = demoDeltaPct < 0 ? Math.abs(demoDeltaPct) * sc.demographicCushionEffectiveness * 0.45 : 0

        const netUnconPp = Math.max(
          0,
          (gDualUncon * 100 * (1 - rhoUncon) - demoBackfillPp) * inst.institutionalPassThroughPsi
        )
        const netCapPp = Math.max(
          0,
          (gDualCap * 100 * (1 - rhoCap) - demoBackfillPp) * inst.institutionalPassThroughPsi
        )

        const dU3Uncon = netUnconPp * sc.phiU3
        const dU3Cap = netCapPp * sc.phiU3
        const epopDragPp = netCapPp * (1 - sc.phiU3)

        // China youth 15-24 cohort absorbs disproportionately higher entry-level compression
        const cnYouthUncon = econ === 'CN' && baselineYouth !== null ? baselineYouth + dU3Uncon * 1.45 : null
        const cnYouthCap = econ === 'CN' && baselineYouth !== null ? baselineYouth + dU3Cap * 1.45 : null

        out.push({
          economy: econ,
          scenario: sc.id,
          year,
          evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
          baselineU3Pct: round(baselineU3, 2),
          baselineNativeSlackMetric: inst.nativeSlackMetric,
          baselineNativeSlackPct: round(baselineNativeSlack, 2),
          baselineYouthPct: baselineYouth !== null ? round(baselineYouth, 2) : null,
          baselineEpopLabel: inst.epopLabel,
          baselineEpopPct: baselineEpop !== null ? round(baselineEpop, 2) : null,
          cognitiveExposureWeighted: inst.cogExposureWeight,
          physicalExposureWeighted: inst.physExposureWeight,
          grossCogShockPct: round(gCog * 100, 2),
          grossPhysUnconstrainedPct: round(rawPhys * 100, 2),
          grossPhysSpofCappedPct: round(gPhysCapped * 100, 2),
          spofCapScaleFactor: round(spofScale, 4),
          grossDualUnconstrainedPct: round(gDualUncon * 100, 2),
          grossDualSpofCappedPct: round(gDualCap * 100, 2),
          singleFrontRhoBase: round(sc.rhoBase, 3),
          dualFrontRhoEffective: round(rhoUncon, 3),
          pincerDropPp: round((sc.rhoBase - rhoUncon) * 100, 2),
          demographicDeltaPct: round(demoDeltaPct, 2),
          demographicBackfillPp: round(demoBackfillPp, 2),
          institutionalPassThroughPsi: inst.institutionalPassThroughPsi,
          netShockUnconstrainedPp: round(netUnconPp, 2),
          netShockSpofCappedPp: round(netCapPp, 2),
          deltaU3UnconstrainedPp: round(dU3Uncon, 2),
          deltaU3SpofCappedPp: round(dU3Cap, 2),
          projectedU3UnconstrainedPct: round(baselineU3 + dU3Uncon, 2),
          projectedU3SpofCappedPct: round(baselineU3 + dU3Cap, 2),
          projectedNativeSlackUnconstrainedPct: round(baselineNativeSlack + netUnconPp, 2),
          projectedNativeSlackSpofCappedPct: round(baselineNativeSlack + netCapPp, 2),
          projectedHiddenEpopDragPp: round(epopDragPp, 2),
          cnYouth15_24StressUnconstrainedPct: cnYouthUncon !== null ? round(cnYouthUncon, 2) : null,
          cnYouth15_24StressSpofCappedPct: cnYouthCap !== null ? round(cnYouthCap, 2) : null
        })
      }
    }
  }

  return out
}

/**
 * Exact partial-CIT-recapture tax formula:
 * dR/R = tau_labor * (d_sL / sL0) + tau_CIT * (-d_sL / (1 - sL0))
 * Demonstrates quantitatively why 6.16%-6.51% CIT shares cannot offset 64.29%-67.22% labor-tax losses,
 * and compounds with World Bank 2025-2040 working-age contributor-base contraction.
 */
export const computeOecdFiscalCliffMatrix = (
  taxProfiles: readonly OecdTaxProfile[],
  laborShareShocksPp: readonly number[],
  demographicAnchors: readonly DemographicAnchor[],
  baselineLaborSharePct: number
): readonly OecdFiscalShockRow[] => {
  const demoByWb = new Map<string, DemographicAnchor>()
  for (const d of demographicAnchors) demoByWb.set(d.wbCode, d)

  const sL0 = clamp(baselineLaborSharePct / 100, 0.2, 0.8)
  const sK0 = 1 - sL0
  const out: OecdFiscalShockRow[] = []

  for (const p of taxProfiles) {
    const demo = demoByWb.get(p.wbCode)
    if (!demo) continue
    const tauLabor = p.narrowLaborSharePct / 100
    const tauCit = p.citSharePct / 100
    const tauBroad = p.broadHouseholdSharePct / 100

    for (const dSlPp of laborShareShocksPp) {
      const dSl = dSlPp / 100
      const grossLaborShock = tauLabor * (dSl / sL0)
      const citRecapture = tauCit * (-dSl / sK0)
      const netShock = grossLaborShock + citRecapture
      const broadShock = tauBroad * (dSl / sL0) + citRecapture
      const recaptureRatio = grossLaborShock < 0 ? Math.abs(citRecapture / grossLaborShock) * 100 : 0

      // Compound contributor-base contraction against narrow-labor-dependent S13 revenue
      const contribDrag2035 = demo.deltaPct2025To2035 < 0 ? tauLabor * (demo.deltaPct2025To2035 / 100) : 0
      const contribDrag2040 = demo.deltaPct2025To2040 < 0 ? tauLabor * (demo.deltaPct2025To2040 / 100) : 0

      out.push({
        wbCode: p.wbCode,
        economy: p.economy,
        taxYear: p.taxYear,
        laborShareShockPp: round(dSlPp, 2),
        baselineLaborSharePct: round(sL0 * 100, 3),
        narrowLaborSharePct: p.narrowLaborSharePct,
        citSharePct: p.citSharePct,
        taxToGdpPct: p.taxToGdpPct,
        grossLaborTaxShockPct: round(grossLaborShock * 100, 2),
        partialCitRecapturePct: round(citRecapture * 100, 2),
        netRevenueShockPct: round(netShock * 100, 2),
        netRevenueShockPctGdp: round(netShock * p.taxToGdpPct, 2),
        citRecaptureRatioPct: round(recaptureRatio, 1),
        broadHouseholdShockPct: round(broadShock * 100, 2),
        pop15_64Delta2035Pct: demo.deltaPct2025To2035,
        pop15_64Delta2040Pct: demo.deltaPct2025To2040,
        doubleSqueeze2035NetPct: round((netShock + contribDrag2035) * 100, 2),
        doubleSqueeze2040NetPct: round((netShock + contribDrag2040) * 100, 2),
        oldAgeDepRatio2025: demo.oldAgeDepRatio2025,
        agingFullEmploymentTrapFlag: demo.deltaPct2025To2040 <= -10 && demo.oldAgeDepRatio2025 >= 29
      })
    }
  }

  return out
}

const computeKaleckianDualFront = (
  gdpUsdB: number,
  hurdleLowUsdB: number,
  hurdleHighUsdB: number,
  shocksPp: readonly number[]
): readonly KaleckianDualFrontRow[] => {
  const mpcs = [0.35, 0.5, 0.65] as const
  const rows: KaleckianDualFrontRow[] = []
  for (const dSlPp of shocksPp) {
    for (const dMpc of mpcs) {
      const dC = round(dMpc * gdpUsdB * (dSlPp / 100), 2)
      rows.push({
        laborShareShockPp: dSlPp,
        dMpc,
        deltaConsumptionUsdB: dC,
        ratioVsAiHurdleLow: round(Math.abs(dC) / hurdleLowUsdB, 3),
        ratioVsAiHurdleHigh: round(Math.abs(dC) / hurdleHighUsdB, 3)
      })
    }
  }
  return rows
}

const evaluateDualFrontHypotheses = (
  trajectories: readonly EconomyTrajectoryPoint[],
  fiscalMatrix: readonly OecdFiscalShockRow[],
  usAnchors: DualFrontReport['usMacroAnchors']
): readonly DualFrontHypothesisCheck[] => {
  const usS2_2035 = trajectories.find(
    (t) => t.economy === 'US' && t.scenario === 'S2_Central_Jagged_Pincer' && t.year === 2035
  )
  const usS3_2040 = trajectories.find(
    (t) => t.economy === 'US' && t.scenario === 'S3_Severe_Dual_Front_Shock' && t.year === 2040
  )
  const cnS2_2035 = trajectories.find(
    (t) => t.economy === 'CN' && t.scenario === 'S2_Central_Jagged_Pincer' && t.year === 2035
  )
  const jpS2_2040 = trajectories.find(
    (t) => t.economy === 'JP' && t.scenario === 'S2_Central_Jagged_Pincer' && t.year === 2040
  )
  const deS2_2040 = trajectories.find(
    (t) => t.economy === 'DE' && t.scenario === 'S2_Central_Jagged_Pincer' && t.year === 2040
  )
  const deFiscal = fiscalMatrix.find((f) => f.wbCode === 'DEU' && f.laborShareShockPp === -4.5)
  const usFiscal = fiscalMatrix.find((f) => f.wbCode === 'USA' && f.laborShareShockPp === -4.5)
  const krFiscal = fiscalMatrix.find((f) => f.wbCode === 'KOR' && f.laborShareShockPp === -4.5)
  const jpFiscal = fiscalMatrix.find((f) => f.wbCode === 'JPN' && f.laborShareShockPp === -4.5)

  return [
    {
      id: 'H1',
      title: 'Reallocation Pincer Compression vs. Single-Front Service Absorption',
      verdict: 'mixed_conditional',
      keyMetrics: [
        `3 dual-exposed SOCs (${usAnchors.dualExposedEmpK.toFixed(2)}k workers) require inclusion-exclusion`,
        `US S2 2035 rho drops ${usS2_2035 ? (usS2_2035.singleFrontRhoBase * 100).toFixed(1) : '78.0'}% -> ${usS2_2035 ? (usS2_2035.dualFrontRhoEffective * 100).toFixed(1) : '0'}% (SPOF cap scale ${usAnchors.spofCap2035ScaleFactor.toFixed(3)}x)`,
        `US S2 2035 U-3: ${usS2_2035?.projectedU3SpofCappedPct ?? 0}% (SPOF-capped) vs ${usS2_2035?.projectedU3UnconstrainedPct ?? 0}% (unconstrained); S3 2040 U-3: ${usS3_2040?.projectedU3SpofCappedPct ?? 0}%`
      ],
      steelmannedCounterEvidence:
        'Autor & Dorn (2013) document historical labor absorption into low-skill interpersonal services, P5.03 Layer-6 NdFeB/actuator bottlenecks physically cap 2035 U.S. humanoid builds to ~0.49x of unconstrained demand, and 2026 U.S. U-3 sits at 4.0% with 0/16 collapse triggers hit.',
      falsificationTrigger:
        'Refuted if 2027-2030 entry-level white-collar postings recover >120 (Indeed SW Dev) alongside <4.0% NY Fed grad unemp AND warehousing/food/retail absorption keeps U-3 <=4.5% even as robot density doubles.'
    },
    {
      id: 'H2',
      title: 'Demographic Divergence & Youth-Cohort Mismatch Across 6 Economies',
      verdict: 'supported',
      keyMetrics: [
        'WB source=40 2025->2040 15-64 delta: USA +1.98% vs EUU -10.38%, DEU -11.09%, CHN -13.23%, JPN -16.49%, KOR -20.95%',
        `JP S2 2040 SPOF-capped U-3: ${jpS2_2040?.projectedU3SpofCappedPct ?? 0}% (vs DE ${deS2_2040?.projectedU3SpofCappedPct ?? 0}%)`,
        `CN S2 2035 ILO 15-24 youth stress: ${cnS2_2035?.cnYouth15_24StressSpofCappedPct ?? 0}% (from 15.73% 2026 baseline)`
      ],
      steelmannedCounterEvidence:
        'China faces rapid aging (old-age dependency 14.04->21.40) and high industrial robot density alongside strong state industrial policy, while German/Japanese incumbent protection may slow adjustment rather than prevent youth-entry scarring (Kim 2024 Korea vacancy evidence).',
      falsificationTrigger:
        'Refuted if net immigration lifts EU/DE/JP/KR 2025-2040 working-age trajectories above -2% OR if CN 15-24 unemployment compresses below 9% while industrial automation accelerates.'
    },
    {
      id: 'H3',
      title: 'OECD Labor-vs-CIT Fiscal Cliff & Aging Full-Employment Solvency Trap',
      verdict: 'supported',
      keyMetrics: [
        `At -4.5 pp labor share: USA net ${usFiscal?.netRevenueShockPct ?? 0}% (CIT recaptures ${usFiscal?.citRecaptureRatioPct ?? 0}%), DEU ${deFiscal?.netRevenueShockPct ?? 0}% (${deFiscal?.citRecaptureRatioPct ?? 0}%), JPN ${jpFiscal?.netRevenueShockPct ?? 0}% (${jpFiscal?.citRecaptureRatioPct ?? 0}%), KOR ${krFiscal?.netRevenueShockPct ?? 0}% (${krFiscal?.citRecaptureRatioPct ?? 0}%)`,
        `Double Squeeze (2040 contributor drag + -4.5 pp): DEU ${deFiscal?.doubleSqueeze2040NetPct ?? 0}%, JPN ${jpFiscal?.doubleSqueeze2040NetPct ?? 0}%, KOR ${krFiscal?.doubleSqueeze2040NetPct ?? 0}%`,
        `U.S. physical panel loaded wage bill = $${usAnchors.physicalLoadedWageBillUsdB.toFixed(2)}B (${usAnchors.physicalWageBillPctOfCoe.toFixed(2)}% of 2026-Q3 COE)`
      ],
      steelmannedCounterEvidence:
        'Higher automation-driven TFP could expand the aggregate GDP tax base even at lower labor share, VAT/consumption taxes (14.9%-18.8% in DE/JP/KR) remain resilient if capital owners spend or governments tax corporate rents, and U.S. federal-vs-state/local mixes differ from S13 averages.',
      falsificationTrigger:
        'Refuted if OECD CIT + capital-income share rises fast enough to hold total tax/GDP constant (+/-0.5 pp) across a >=3 pp labor-share decline without raising statutory VAT or payroll rates.'
    }
  ]
}

const verifyCachedPrimaryAnchorsIfPresent = (rootDir: string): void => {
  const wbPath = join(rootDir, '.cache', 'raw', 'dual-front', '2026-12-27', 'wb-sp-pop-1564-to-source40.json')
  if (!existsSync(wbPath)) return
  const payload = JSON.parse(readFileSync(wbPath, 'utf-8')) as [
    Record<string, unknown>,
    { countryiso3code: string; date: string; value: number | null }[]
  ]
  const rows = payload[1]
  for (const anchor of WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040) {
    const match = rows.find((r) => r.countryiso3code === anchor.wbCode && r.date === '2040')
    if (match && match.value !== null && Math.round(match.value) !== anchor.pop15_64_2040) {
      throw new Error(
        `World Bank SP.POP.1564.TO drift for ${anchor.wbCode} 2040: cache=${match.value} vs const=${anchor.pop15_64_2040}`
      )
    }
  }
}

export const analyzeDualFrontEquilibrium = (dbPath: string): DualFrontReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const repoRoot = resolve(dbPath, '../..')
  verifyCachedPrimaryAnchorsIfPresent(repoRoot)

  const db = new Database(dbPath, { readonly: true })
  try {
    const sectors = db.query('SELECT * FROM v_dual_front_exposure_summary').all() as DualFrontSectorRow[]
    if (sectors.length !== 9) {
      throw new Error(`Expected 9 sectors in v_dual_front_exposure_summary, got ${sectors.length}`)
    }

    const q3 = db
      .query(
        'SELECT period, gdp_usd_b, gdi_usd_b, coe_usd_b, coe_pct_gdp, coe_pct_gdi, bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE coe_usd_b IS NOT NULL ORDER BY period DESC LIMIT 1'
      )
      .get() as {
      period: string
      gdp_usd_b: number
      gdi_usd_b: number
      coe_usd_b: number
      coe_pct_gdp: number
      coe_pct_gdi: number
      bls_labor_share_idx: number
    } | null
    if (!q3) throw new Error('Missing latest macro row in v_macro_capex_and_labor_share')

    const h5Ids = ['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle']
    const debtRows = db
      .query(
        `SELECT ttm_capex_usd_b, latest_q_annualized_capex_usd_b FROM v_macro_debt_reconsolidation WHERE org_id IN (${h5Ids.map(() => '?').join(', ')})`
      )
      .all(...h5Ids) as { ttm_capex_usd_b: number | null; latest_q_annualized_capex_usd_b: number | null }[]
    const h5TtmCapex = debtRows.reduce((a, r) => a + (r.ttm_capex_usd_b ?? 0), 0)
    const h5QAnnCapex = debtRows.reduce((a, r) => a + (r.latest_q_annualized_capex_usd_b ?? 0), 0)
    const hurdleLow = round(h5TtmCapex / 0.7, 2)
    const hurdleHigh = round(h5QAnnCapex / 0.5, 2)

    const compLabor = db
      .query(
        `SELECT country_iso2, period, u3_national_pct, u3_ilo_modelled_pct, youth_unemp_national_pct, youth_unemp_ilo_modelled_pct,
                broad_slack_u6_or_lu4_pct, broad_slack_metric_note, lu2_ilo_modelled_pct, prime_age_epop_25_54_pct,
                cn_epop_25plus_ilo_modelled_pct, ifr_robot_density_per_10k
         FROM v_comparative_labor_and_robot_density WHERE period = '2026' ORDER BY country_iso2 ASC`
      )
      .all() as ComparativeLaborBaseline[]

    const tcoRows = db
      .query(
        'SELECT sector_group, sector_emp_k, implied_displaced_2030_mid_k, implied_displaced_2035_mid_k, implied_displaced_2040_mid_k FROM v_robotics_tco_replacement_curves'
      )
      .all() as {
      sector_group: string
      sector_emp_k: number
      implied_displaced_2030_mid_k: number
      implied_displaced_2035_mid_k: number
      implied_displaced_2040_mid_k: number
    }[]

    const physTco = tcoRows.filter((r) => r.sector_group !== 'white_collar_reference')
    const physEmpK = round(
      physTco.reduce((a, r) => a + r.sector_emp_k, 0),
      2
    )
    const physDisp30K = physTco.reduce((a, r) => a + r.implied_displaced_2030_mid_k, 0)
    const physDisp35K = physTco.reduce((a, r) => a + r.implied_displaced_2035_mid_k, 0)
    const physDisp40K = physTco.reduce((a, r) => a + r.implied_displaced_2040_mid_k, 0)

    const physRate30 = physDisp30K / physEmpK
    const physRate35 = physDisp35K / physEmpK
    const physRate40 = physDisp40K / physEmpK

    // Match P5.07 implied annual US robot build rate at 4-yr life & 1.5x shift coverage factor
    const impliedUs2035UnitsK = round((physDisp35K / SHIFT_HOURS_COVERAGE_FACTOR / ROBOT_LIFE_YEARS_MID) * 1.3878, 1)
    const spof2035Scale = clamp(SPOF_CAP_UNITS / 1000 / impliedUs2035UnitsK, 0, 1)
    const impliedUs2030UnitsK = (physDisp30K / SHIFT_HOURS_COVERAGE_FACTOR / ROBOT_LIFE_YEARS_MID) * 1.3878
    const impliedUs2040UnitsK = (physDisp40K / SHIFT_HOURS_COVERAGE_FACTOR / ROBOT_LIFE_YEARS_MID) * 1.3878

    const physSectors = sectors.filter((s) => s.sector_group !== 'white_collar_reference')
    const wcRow = sectors.find((s) => s.sector_group === 'white_collar_reference')
    const totalPanelEmpK = round(
      sectors.reduce((a, s) => a + s.sector_emp_k, 0),
      2
    )
    const physicalLoadedWageBillUsdB = round(
      physSectors.reduce((a, s) => a + s.loaded_wage_bill_usd_b, 0),
      2
    )
    const dualExposedSocCount = sectors.reduce((a, s) => a + s.dual_exposed_soc_count, 0)
    const dualExposedEmpK = round(
      sectors.reduce((a, s) => a + s.dual_exposed_emp_k, 0),
      2
    )
    const grossPhysMid30B = round(
      physSectors.reduce((a, s) => a + s.gross_phys_displaced_wb_2030_mid_usd_b, 0),
      2
    )
    const grossPhysMid35B = round(
      physSectors.reduce((a, s) => a + s.gross_phys_displaced_wb_2035_mid_usd_b, 0),
      2
    )
    const grossPhysMid40B = round(
      physSectors.reduce((a, s) => a + s.gross_phys_displaced_wb_2040_mid_usd_b, 0),
      2
    )

    const usMacroAnchors: DualFrontReport['usMacroAnchors'] = {
      period: q3.period,
      gdpUsdB: round(q3.gdp_usd_b, 3),
      gdiUsdB: round(q3.gdi_usd_b, 3),
      coeUsdB: round(q3.coe_usd_b, 3),
      coePctGdp: round(q3.coe_pct_gdp, 3),
      coePctGdi: round(q3.coe_pct_gdi, 3),
      blsLaborShareIdx: round(q3.bls_labor_share_idx, 3),
      aiRevHurdleLowUsdB: hurdleLow,
      aiRevHurdleHighUsdB: hurdleHigh,
      totalPanelEmpK,
      physicalPanelEmpK: physEmpK,
      physicalLoadedWageBillUsdB,
      physicalWageBillPctOfCoe: round((physicalLoadedWageBillUsdB / q3.coe_usd_b) * 100, 2),
      whiteCollarControlEmpK: wcRow?.sector_emp_k ?? 0,
      whiteCollarLoadedWageBillUsdB: wcRow?.loaded_wage_bill_usd_b ?? 0,
      dualExposedSocCount,
      dualExposedEmpK,
      grossPhysDisplacedMid2030UsdB: grossPhysMid30B,
      grossPhysDisplacedMid2035UsdB: grossPhysMid35B,
      grossPhysDisplacedMid2040UsdB: grossPhysMid40B,
      globalIfr2025FlowUnits: GLOBAL_IFR_2025_FLOW_UNITS,
      spofCap1p5xIfrUnits: SPOF_CAP_UNITS,
      impliedUs2035MidBuildUnitsK: impliedUs2035UnitsK,
      spofCap2035ScaleFactor: round(spof2035Scale, 4)
    }

    const trajectories = computeSixEconomyDualFrontTrajectories(
      compLabor,
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      { 2030: physRate30, 2035: physRate35, 2040: physRate40 },
      {
        2030: clamp(SPOF_CAP_UNITS / 1000 / impliedUs2030UnitsK, 0, 1),
        2035: spof2035Scale,
        2040: clamp(SPOF_CAP_UNITS / 1000 / impliedUs2040UnitsK, 0, 1)
      }
    )

    const shocksPp = DUAL_FRONT_SCENARIOS.map((s) => s.laborShareShockPp)
    const oecdFiscalMatrix = computeOecdFiscalCliffMatrix(
      OECD_S13_TAX_PROFILES_2022,
      shocksPp,
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      q3.coe_pct_gdp
    )
    const kaleckianDualFront = computeKaleckianDualFront(q3.gdp_usd_b, hurdleLow, hurdleHigh, shocksPp)

    const econRows = db
      .query('SELECT institutional_regime, content_sha256 FROM v_robotics_causal_econometrics')
      .all() as { institutional_regime: string; content_sha256: string | null }[]
    const regimeCounts: Record<string, number> = {}
    let shaVerifiedCount = 0
    for (const r of econRows) {
      regimeCounts[r.institutional_regime] = (regimeCounts[r.institutional_regime] ?? 0) + 1
      if (r.content_sha256) shaVerifiedCount += 1
    }

    const demandRows = db.query('SELECT current_signal_alignment FROM v_automation_demand_signals').all() as {
      current_signal_alignment: string
    }[]
    const alignmentCounts: Record<string, number> = {}
    for (const d of demandRows) {
      alignmentCounts[d.current_signal_alignment] = (alignmentCounts[d.current_signal_alignment] ?? 0) + 1
    }

    const fcstRow = db.query('SELECT COUNT(*) AS n FROM forecasts').get() as { n: number } | null

    return {
      generatedAt: new Date().toISOString(),
      stepId: 'P5.08',
      academicDisclaimer: ACADEMIC_DISCLAIMER_DUAL_FRONT,
      evidenceBoundaries: {
        liveSeriesTier: 'E1_DISCLOSED_EXACT',
        iloModelledTier: 'E5_STRUCTURAL_ESTIMATE',
        structuralModelTier: 'E5_STRUCTURAL_ESTIMATE',
        forecastsCount: fcstRow?.n ?? 0,
        subjectiveBrierProbabilitiesAssigned: false,
        pooledCrossCountryMean: null,
        pooledCrossSectorMean: null
      },
      usMacroAnchors,
      sectors,
      demographicAnchors: WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      oecdTaxProfiles: OECD_S13_TAX_PROFILES_2022,
      scenarios: DUAL_FRONT_SCENARIOS,
      trajectories,
      oecdFiscalMatrix,
      kaleckianDualFront,
      fiscalRedesignChannels: FISCAL_REDESIGN_CHANNELS,
      hypotheses: evaluateDualFrontHypotheses(trajectories, oecdFiscalMatrix, usMacroAnchors),
      causalEconometricsContext: {
        studyCount: econRows.length,
        shaVerifiedCount,
        regimeCounts
      },
      automationDemandContext: {
        indicatorCount: demandRows.length,
        alignmentCounts
      }
    }
  } finally {
    db.close()
  }
}

export const formatDualFrontSummary = (report: DualFrontReport): string => {
  const a = report.usMacroAnchors
  return [
    '=== P5.08 Dual-Front Automation Equilibrium (Cognitive + Physical) ===',
    `Disclaimer: ${report.academicDisclaimer}`,
    `Macro (${a.period}): GDP $${a.gdpUsdB.toFixed(1)}B | COE $${a.coeUsdB.toFixed(1)}B (${a.coePctGdp.toFixed(3)}% GDP) | AI Hurdle $${a.aiRevHurdleLowUsdB.toFixed(2)}B-$${a.aiRevHurdleHighUsdB.toFixed(2)}B/yr`,
    `Exposure Panel: 52 physical SOCs (${a.physicalPanelEmpK.toFixed(1)}k, $${a.physicalLoadedWageBillUsdB.toFixed(2)}B = ${a.physicalWageBillPctOfCoe.toFixed(2)}% COE) | ${a.dualExposedSocCount} dual-exposed (${a.dualExposedEmpK.toFixed(1)}k)`,
    `Gross Mid Displaced Physical Wage Bill: 2030 $${a.grossPhysDisplacedMid2030UsdB.toFixed(2)}B | 2035 $${a.grossPhysDisplacedMid2035UsdB.toFixed(2)}B | 2040 $${a.grossPhysDisplacedMid2040UsdB.toFixed(2)}B`,
    `SPOF Cap: 1.5x IFR 2025 (${a.spofCap1p5xIfrUnits.toLocaleString('en-US')} units/yr) vs. 2035 mid implied ${a.impliedUs2035MidBuildUnitsK.toFixed(1)}k -> scale ${a.spofCap2035ScaleFactor.toFixed(4)}x`,
    `Non-Pooling Lock: pooledCrossCountryMean=${String(report.evidenceBoundaries.pooledCrossCountryMean)} | pooledCrossSectorMean=${String(report.evidenceBoundaries.pooledCrossSectorMean)} | BrierOdds=${String(report.evidenceBoundaries.subjectiveBrierProbabilitiesAssigned)}`
  ].join('\n')
}
