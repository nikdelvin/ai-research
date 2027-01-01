import { Database } from 'bun:sqlite'
import {
  analyzeDualFrontEquilibrium,
  type DemographicAnchor,
  type DualFrontHypothesisCheck,
  type DualFrontScenarioParams,
  type DualFrontSectorRow,
  type FiscalRedesignChannel,
  type HorizonYear,
  type KaleckianDualFrontRow,
  type OecdFiscalShockRow,
  type OecdTaxProfile
} from '../../../../../packages/cli/src/dual-front-equilibrium.ts'
import {
  type BaselineDivergenceEntry,
  type MurphyDecomposition,
  type QualitativeSensitivityPoint,
  scoreForecasts
} from '../../../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzeRoboticsScaling,
  type Layer6SpofAuditRow,
  type OptimusBomEnvelopes,
  type RoboticsHypothesisCheck
} from '../../../../../packages/cli/src/robotics-audit.ts'
import {
  type AmazonFulfillmentPanelRow,
  analyzeRobotLaborEconometrics,
  type FirmVsMarketWedge,
  type RegimeStratumSummary,
  type RobotLaborHypothesisCheck
} from '../../../../../packages/cli/src/robotics-labor-econometrics.ts'
import {
  analyzeRoboticsTco,
  type FleetSupplySanityRow,
  type RegimeTcoSummary,
  type RegionalBreakevenRow,
  type SectorTcoCurveRow,
  type SensitivityPoint,
  type TcoHypothesisCheck
} from '../../../../../packages/cli/src/robotics-tco-scurves.ts'
import { DIST_DB_PATH } from './shared.ts'

export interface RoboticsDicts {
  readonly orgs: readonly string[]
  readonly srcs: readonly string[]
  readonly meths: readonly string[]
  readonly cats: readonly string[]
  readonly sectors: readonly string[]
}

export interface RoboticsMeta {
  readonly generatedAt: string
  readonly platformCount: number
  readonly humanoidCount: number
  readonly controlCount: number
  readonly deploymentCount: number
  readonly methodologyCount: number
  readonly breakFlagCount: number
  readonly ifr2025GlobalInstalls: number
  readonly ifr2025GlobalStock: number
  readonly q32026CumulativeHumanoids: number
  readonly claimCount: number
  readonly claimResolvedCount: number
  readonly claimShaVerifiedCount: number
  readonly spofLayer6Count: number
  readonly spofDagTotalCount: number
  readonly all19NodesAudited: boolean
  readonly vlaModelCount: number
  readonly vlaTeleopDisclosedCount: number
  readonly vlaSimDisclosedCount: number
  readonly vlaInterventionDisclosedCount: number
  readonly occupationCount: number
  readonly physicalSocCount: number
  readonly whiteCollarControlCount: number
  readonly feltenNullCount: number
  readonly dualExposedSocCount: number
  readonly dualExposedEmpK: number
  readonly regionalBreakevenCount: number
  readonly comparativeLaborCount: number
  readonly causalStudyCount: number
  readonly causalRegimeCount: number
  readonly causalShaVerifiedCount: number
  readonly trajectoryCount: number
  readonly oecdFiscalCount: number
  readonly kaleckianCount: number
  readonly forecastTotalCount: number
  readonly forecastPreregisteredCount: number
  readonly forecastExternalCount: number
  readonly forecastResolvedCount: number
  readonly forecastShaVerifiedCount: number
  readonly forecastNullShaCount: number
  readonly pooledHypeDeltaGrandMean: null
  readonly pooledEconometricsGrandMean: null
  readonly pooledTcoGrandMean: null
  readonly pooledCrossCountryMean: null
  readonly pooledCrossSectorMean: null
  readonly academicDisclaimer: string
  readonly antiPoolingPolicy: string
  readonly amazonConfounderCaveat: string
}

/**
 * [id, orgIdx, orgName, country, name, formFactor, status, payloadKg, dofTotal, handDofPerHand,
 *  batteryHr, estBomUsd, targetAspUsd, claimedAnnual, verifiedAnnual, verifiedPeriod, ratio,
 *  claimCount, resolvedClaims, verifiedClaims, falsifiedOrInflated, embodiedModels, sourceCount]
 */
export type PlatformTuple = readonly [
  string,
  number,
  string,
  string,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string | null,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number
]

/**
 * [claimId, orgIdx, orgName, publishedAt, claimType, targetDate, selfValue, indValue, hypeDelta,
 *  metricUnit, status, isResolved, evidenceTier, hasPrimarySha, srcIdx, indSrcIdx]
 */
export type ClaimTuple = readonly [
  string,
  number,
  string,
  string,
  string,
  string | null,
  number | null,
  number | null,
  number | null,
  string | null,
  string,
  number,
  string | null,
  number,
  number,
  number
]

/**
 * [recordId, period, catIdx, methIdx, obsKind, countryIso2, sectorIdx, orgIdx,
 *  installs, stock, density10k, marketSharePct, headcount, robotsPer10kCheck, breakFlag, srcIdx, note]
 */
export type DeploymentTuple = readonly [
  string,
  string,
  number,
  number,
  string,
  string,
  number,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number,
  string
]

/**
 * [id, orgIdx, orgName, country, name, releaseDate, archType, actionHead, embodimentScope,
 *  openness, paramsB, teleopHr, simHr, simToRealRatio, semHz, ctrlHz, motorToSemRatio,
 *  interventionPct, dataTier, srcIdx]
 */
export type VlaModelTuple = readonly [
  string,
  number,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  number
]

/**
 * [occId, socCode, title, sectorIdx, empK, medianWageUsd, cogExp, beta, feltenAioe, physExp,
 *  moravecBarrier, indoorCx, proximityCx, benefitMult, loadedWageUsd, robotTcoMidUsd,
 *  tcoWageRatio2030, breakevenCapexUsd, r30Low, r30Mid, r30High, r35Low, r35Mid, r35High,
 *  r40Low, r40Mid, r40High, srcIdx]
 */
export type OccupationTuple = readonly [
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number
]

/**
 * [economy, scenarioCode, year, baseU3, slackMetric, baseSlack, baseYouth, epopLabel, baseEpop,
 *  grossCog, grossPhysUncon, grossPhysCap, spofScale, grossDualUncon, grossDualCap,
 *  rhoBase, rhoEff, pincerDropPp, demoDeltaPct, demoBackfillPp, psi,
 *  netUnconPp, netCapPp, dU3UnconPp, dU3CapPp, projU3Uncon, projU3Cap,
 *  projSlackUncon, projSlackCap, epopDragPp, cnYouthUncon, cnYouthCap]
 */
export type TrajectoryTuple = readonly [
  string,
  string,
  number,
  number,
  string,
  number,
  number | null,
  string,
  number | null,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number | null
]

/**
 * [countryIso2, period, u3Nat, u3Ilo, youthNat, youthIlo, slack, lu2, epop2554, cnEpop25p,
 *  mfgEmpK, whEmpK, mfgWage, mfgWageUnit, whWageHr, avgWagePpp, ifrDensity10k,
 *  ifrBreakFlag, ifrInstalls]
 */
export type ComparativeLaborTuple = readonly [
  string,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

/**
 * [studyId, title, studyType, evidenceTier, region, regime, unitLevel, idStrategy, period,
 *  direction, sampleSizeN, effectPct, outcomeMetric, publishedAt, hasSha, citations, srcIdx]
 */
export type CausalStudyTuple = readonly [
  string,
  string,
  string,
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
  number | null,
  number | null,
  string | null,
  string,
  number,
  number | null,
  number
]

/**
 * [forecastId, clusterId, forecasterType, domain, horizonBucket, questionText, resDate,
 *  p, pLow, pHigh, outcome, isPrereg, isResolved, brier, logLoss, tier, orgIdx, hasSha, srcIdx]
 */
export type RoboticsForecastTuple = readonly [
  string,
  string | null,
  string,
  string | null,
  string | null,
  string,
  string,
  number,
  number | null,
  number | null,
  number | null,
  number,
  number,
  number | null,
  number | null,
  string | null,
  number,
  number,
  number
]

export interface ComparativeLaborBaseline2026 {
  readonly countryIso2: string
  readonly u3NationalPct: number | null
  readonly u3IloModelledPct: number | null
  readonly youthUnempNationalPct: number | null
  readonly youthUnempIloModelledPct: number | null
  readonly broadSlackU6OrLu4Pct: number | null
  readonly lu2IloModelledPct: number | null
  readonly primeAgeEpop2554Pct: number | null
  readonly cnEpop25PlusIloModelledPct: number | null
}

export interface CompactDualFrontAnchors {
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
  readonly physicalBaseRateByYear: Readonly<Record<HorizonYear, number>>
  readonly spofScaleFactorByYear: Readonly<Record<HorizonYear, number>>
}

export interface RoboticsPayload {
  readonly meta: RoboticsMeta
  readonly dicts: RoboticsDicts
  readonly scaling: {
    readonly platforms: readonly PlatformTuple[]
    readonly claims: readonly ClaimTuple[]
    readonly claimByStatus: Readonly<Record<string, number>>
    readonly claimByOrg: Readonly<Record<string, number>>
    readonly deployments: readonly DeploymentTuple[]
    readonly optimusBom: OptimusBomEnvelopes
    readonly spofLayer6: readonly Layer6SpofAuditRow[]
    readonly amazonPanel: {
      readonly rows: readonly AmazonFulfillmentPanelRow[]
      readonly headcountChange2021To2025Pct: number | null
      readonly revPerEmployeeChange2021To2025Pct: number | null
      readonly amrDensityChange2022To2025Pct: number | null
    }
    readonly hypotheses: readonly RoboticsHypothesisCheck[]
  }
  readonly vla: {
    readonly models: readonly VlaModelTuple[]
    readonly byArchitecture: Readonly<Record<string, number>>
    readonly byOpenness: Readonly<Record<string, number>>
  }
  readonly tco: {
    readonly occupations: readonly OccupationTuple[]
    readonly sectors: readonly SectorTcoCurveRow[]
    readonly regimesUs: readonly RegimeTcoSummary[]
    readonly specializedBaselinesUs: readonly RegimeTcoSummary[]
    readonly sensitivityGrid: readonly SensitivityPoint[]
    readonly agricultureFootnote2: readonly {
      readonly multiplier: number
      readonly loadedWageCrop45_2092: number
      readonly breakevenCapexUsd: number | null
    }[]
    readonly regionalBreakeven: readonly RegionalBreakevenRow[]
    readonly supplyFeasibility: readonly FleetSupplySanityRow[]
    readonly hypotheses: readonly TcoHypothesisCheck[]
  }
  readonly dualFront: {
    readonly usMacroAnchors: CompactDualFrontAnchors
    readonly dualFrontSectors: readonly DualFrontSectorRow[]
    readonly demographicAnchors: readonly DemographicAnchor[]
    readonly oecdTaxProfiles: readonly OecdTaxProfile[]
    readonly scenarios: readonly DualFrontScenarioParams[]
    readonly laborBaselines2026: readonly ComparativeLaborBaseline2026[]
    readonly trajectories: readonly TrajectoryTuple[]
    readonly comparativeLabor: readonly ComparativeLaborTuple[]
    readonly causalStudies: readonly CausalStudyTuple[]
    readonly causalMatrix: readonly RegimeStratumSummary[]
    readonly firmVsMarketWedge: FirmVsMarketWedge
    readonly oecdFiscalMatrix: readonly OecdFiscalShockRow[]
    readonly kaleckianDualFront: readonly KaleckianDualFrontRow[]
    readonly fiscalRedesignChannels: readonly FiscalRedesignChannel[]
    readonly laborHypotheses: readonly RobotLaborHypothesisCheck[]
    readonly dualFrontHypotheses: readonly DualFrontHypothesisCheck[]
  }
  readonly forecasts: {
    readonly rows: readonly RoboticsForecastTuple[]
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
  }
}

class DictBuilder {
  private readonly items: string[] = []
  private readonly indexByValue = new Map<string, number>()

  intern(value: string | null | undefined): number {
    if (value === null || value === undefined || value.length === 0) return -1
    const existing = this.indexByValue.get(value)
    if (existing !== undefined) return existing
    const idx = this.items.length
    this.items.push(value)
    this.indexByValue.set(value, idx)
    return idx
  }

  values(): string[] {
    return [...this.items]
  }
}

const trunc = (value: string | null | undefined, maxLen: number): string => {
  if (!value) return ''
  const compact = value.replace(/\s+/g, ' ').trim()
  if (compact.length <= maxLen) return compact
  return `${compact.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

const scenarioToCode = (scenario: string): string => {
  if (scenario.startsWith('S1')) return 'S1'
  if (scenario.startsWith('S2')) return 'S2'
  return 'S3'
}

export const buildRoboticsData = (paths?: { readonly dbPath?: string }): RoboticsPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const scaling = analyzeRoboticsScaling(dbPath)
  const labor = analyzeRobotLaborEconometrics(dbPath)
  const tco = analyzeRoboticsTco(dbPath)
  const dualFront = analyzeDualFrontEquilibrium(dbPath)
  const fcst = scoreForecasts(dbPath).roboticsSlice

  const orgs = new DictBuilder()
  const srcs = new DictBuilder()
  const meths = new DictBuilder()
  const cats = new DictBuilder()
  const sectors = new DictBuilder()

  const db = new Database(dbPath, { readonly: true })
  try {
    const claimSourceRows = db
      .query(
        `SELECT claim_id, source_id, independent_source_id, primary_source_sha256
         FROM v_claim_audits
         WHERE issuer_org_id NOT IN ('openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai')`
      )
      .all() as {
      claim_id: string
      source_id: string | null
      independent_source_id: string | null
      primary_source_sha256: string | null
    }[]
    const claimSrcMap = new Map<string, { src: string | null; indSrc: string | null; hasSha: number }>()
    for (const row of claimSourceRows) {
      claimSrcMap.set(row.claim_id, {
        src: row.source_id,
        indSrc: row.independent_source_id,
        hasSha: row.primary_source_sha256 ? 1 : 0
      })
    }

    const deploymentRows = db
      .query(
        `SELECT record_id, period, robot_category, tracker_methodology, observation_kind,
                country_iso2, sector, linked_org_id, annual_installations_units,
                operational_stock_units, robot_density_per_10k_workers, market_share_pct,
                linked_headcount_units, robots_per_10k_headcount_check, methodology_break_flag,
                notes, source_id
         FROM v_robotics_deployments_panel
         ORDER BY period ASC, tracker_methodology ASC, country_iso2 ASC, record_id ASC`
      )
      .all() as {
      record_id: string
      period: string
      robot_category: string
      tracker_methodology: string
      observation_kind: string
      country_iso2: string
      sector: string
      linked_org_id: string | null
      annual_installations_units: number | null
      operational_stock_units: number | null
      robot_density_per_10k_workers: number | null
      market_share_pct: number | null
      linked_headcount_units: number | null
      robots_per_10k_headcount_check: number | null
      methodology_break_flag: number
      notes: string | null
      source_id: string | null
    }[]

    const vlaRows = db
      .query(
        `SELECT id, org_id, org_name, org_country_iso2, name, release_date, architecture_type,
                action_head_type, target_embodiment_scope, openness_level, param_count_billions,
                real_world_teleop_hours_est, sim_hours_est, sim_to_real_hours_ratio,
                semantic_loop_frequency_hz, control_frequency_hz, motor_to_semantic_freq_ratio,
                human_intervention_rate_pct, data_scale_evidence_tier, source_id
         FROM v_embodied_vla_landscape
         ORDER BY release_date ASC, id ASC`
      )
      .all() as {
      id: string
      org_id: string
      org_name: string
      org_country_iso2: string
      name: string
      release_date: string
      architecture_type: string
      action_head_type: string
      target_embodiment_scope: string
      openness_level: string
      param_count_billions: number | null
      real_world_teleop_hours_est: number | null
      sim_hours_est: number | null
      sim_to_real_hours_ratio: number | null
      semantic_loop_frequency_hz: number | null
      control_frequency_hz: number | null
      motor_to_semantic_freq_ratio: number | null
      human_intervention_rate_pct: number | null
      data_scale_evidence_tier: string
      source_id: string | null
    }[]

    const occRows = db
      .query(
        `SELECT occ_id, soc_or_isco_code, title, sector_group, employment_thousands,
                median_annual_wage_usd, cognitive_automation_exposure_0_1, eloundou_gpt4_beta_0_1,
                felten_aioe_score, physical_repetitive_exposure_0_1, moravec_dexterity_barrier_1_5,
                onet_indoors_controlled_cx_1_5, onet_physical_proximity_cx_1_5,
                employer_benefit_multiplier, fully_loaded_annual_wage_usd,
                robot_fte_annual_tco_mid_usd, tco_wage_ratio_2030_mid, robot_fte_breakeven_capex_usd,
                replacement_rate_2030_low_pct, replacement_rate_2030_mid_pct, replacement_rate_2030_high_pct,
                replacement_rate_2035_low_pct, replacement_rate_2035_mid_pct, replacement_rate_2035_high_pct,
                replacement_rate_2040_low_pct, replacement_rate_2040_mid_pct, replacement_rate_2040_high_pct,
                source_id
         FROM v_occupation_exposure_panel
         ORDER BY sector_group ASC, employment_thousands DESC, soc_or_isco_code ASC`
      )
      .all() as {
      occ_id: string
      soc_or_isco_code: string
      title: string
      sector_group: string
      employment_thousands: number
      median_annual_wage_usd: number
      cognitive_automation_exposure_0_1: number
      eloundou_gpt4_beta_0_1: number | null
      felten_aioe_score: number | null
      physical_repetitive_exposure_0_1: number
      moravec_dexterity_barrier_1_5: number
      onet_indoors_controlled_cx_1_5: number
      onet_physical_proximity_cx_1_5: number
      employer_benefit_multiplier: number
      fully_loaded_annual_wage_usd: number
      robot_fte_annual_tco_mid_usd: number
      tco_wage_ratio_2030_mid: number
      robot_fte_breakeven_capex_usd: number | null
      replacement_rate_2030_low_pct: number
      replacement_rate_2030_mid_pct: number
      replacement_rate_2030_high_pct: number
      replacement_rate_2035_low_pct: number
      replacement_rate_2035_mid_pct: number
      replacement_rate_2035_high_pct: number
      replacement_rate_2040_low_pct: number
      replacement_rate_2040_mid_pct: number
      replacement_rate_2040_high_pct: number
      source_id: string | null
    }[]

    const compRows = db
      .query(
        `SELECT country_iso2, period, u3_national_pct, u3_ilo_modelled_pct,
                youth_unemp_national_pct, youth_unemp_ilo_modelled_pct,
                broad_slack_u6_or_lu4_pct, lu2_ilo_modelled_pct,
                prime_age_epop_25_54_pct, cn_epop_25plus_ilo_modelled_pct,
                manufacturing_emp_k, warehousing_or_transport_emp_k,
                mfg_wage_usd_hr_or_mo, mfg_wage_unit, warehousing_wage_usd_hr,
                avg_annual_wage_usd_ppp, ifr_robot_density_per_10k,
                ifr_methodology_break_flag, ifr_annual_installations_units
         FROM v_comparative_labor_and_robot_density
         ORDER BY country_iso2 ASC, period ASC`
      )
      .all() as {
      country_iso2: string
      period: string
      u3_national_pct: number | null
      u3_ilo_modelled_pct: number | null
      youth_unemp_national_pct: number | null
      youth_unemp_ilo_modelled_pct: number | null
      broad_slack_u6_or_lu4_pct: number | null
      lu2_ilo_modelled_pct: number | null
      prime_age_epop_25_54_pct: number | null
      cn_epop_25plus_ilo_modelled_pct: number | null
      manufacturing_emp_k: number | null
      warehousing_or_transport_emp_k: number | null
      mfg_wage_usd_hr_or_mo: number | null
      mfg_wage_unit: string | null
      warehousing_wage_usd_hr: number | null
      avg_annual_wage_usd_ppp: number | null
      ifr_robot_density_per_10k: number | null
      ifr_methodology_break_flag: number | null
      ifr_annual_installations_units: number | null
    }[]

    const forecastRows = db
      .query(
        `SELECT forecast_id, question_cluster_id, forecaster_type, forecast_domain,
                horizon_bucket, question_text, resolution_date, probability_0_to_1,
                probability_low_0_to_1, probability_high_0_to_1, outcome_resolved,
                is_preregistered, is_resolved, brier_score, log_loss, evidence_tier,
                issuer_org_id, source_sha256, source_id
         FROM v_robotics_forecast_scorecard
         ORDER BY forecast_domain ASC, resolution_date ASC, forecast_id ASC`
      )
      .all() as {
      forecast_id: string
      question_cluster_id: string | null
      forecaster_type: string
      forecast_domain: string | null
      horizon_bucket: string | null
      question_text: string
      resolution_date: string
      probability_0_to_1: number
      probability_low_0_to_1: number | null
      probability_high_0_to_1: number | null
      outcome_resolved: number | null
      is_preregistered: number
      is_resolved: number
      brier_score: number | null
      log_loss: number | null
      evidence_tier: string | null
      issuer_org_id: string | null
      source_sha256: string | null
      source_id: string | null
    }[]

    const platforms: PlatformTuple[] = scaling.platforms.map((p) => [
      p.id,
      orgs.intern(p.org_id),
      p.org_name,
      p.org_country,
      p.name,
      p.form_factor,
      p.status,
      p.payload_kg,
      p.dof_total,
      p.hand_dof_per_hand,
      p.battery_runtime_hours,
      p.est_bom_usd,
      p.target_asp_usd,
      p.claimed_annual_production_units,
      p.verified_annual_shipments_units,
      p.verified_shipments_period,
      p.claimed_to_verified_ratio,
      p.claim_count,
      p.resolved_claim_count,
      p.verified_claim_count,
      p.falsified_or_inflated_count,
      p.embodied_model_count,
      p.source_count
    ])

    const claims: ClaimTuple[] = scaling.ring2bClaimLedger.rows.map((c) => {
      const ref = claimSrcMap.get(c.claim_id)
      return [
        c.claim_id,
        orgs.intern(c.issuer_org_id),
        c.issuer_org_name,
        c.published_at,
        c.claim_type,
        c.target_date,
        c.self_reported_value,
        c.independent_value,
        c.hype_delta,
        c.metric_unit,
        c.verification_status,
        c.is_resolved,
        c.evidence_tier,
        c.primary_source_sha256 ? 1 : 0,
        srcs.intern(ref?.src),
        srcs.intern(c.independent_source_id ?? ref?.indSrc)
      ]
    })

    const deployments: DeploymentTuple[] = deploymentRows.map((d) => [
      d.record_id,
      d.period,
      cats.intern(d.robot_category),
      meths.intern(d.tracker_methodology),
      d.observation_kind,
      d.country_iso2,
      sectors.intern(d.sector),
      orgs.intern(d.linked_org_id),
      d.annual_installations_units,
      d.operational_stock_units,
      d.robot_density_per_10k_workers,
      d.market_share_pct,
      d.linked_headcount_units,
      d.robots_per_10k_headcount_check,
      d.methodology_break_flag,
      srcs.intern(d.source_id),
      trunc(d.notes, 96)
    ])

    const byArchitecture: Record<string, number> = {}
    const byOpenness: Record<string, number> = {}
    const models: VlaModelTuple[] = vlaRows.map((v) => {
      byArchitecture[v.architecture_type] = (byArchitecture[v.architecture_type] ?? 0) + 1
      byOpenness[v.openness_level] = (byOpenness[v.openness_level] ?? 0) + 1
      return [
        v.id,
        orgs.intern(v.org_id),
        v.org_name,
        v.org_country_iso2,
        v.name,
        v.release_date,
        v.architecture_type,
        v.action_head_type,
        v.target_embodiment_scope,
        v.openness_level,
        v.param_count_billions,
        v.real_world_teleop_hours_est,
        v.sim_hours_est,
        v.sim_to_real_hours_ratio,
        v.semantic_loop_frequency_hz,
        v.control_frequency_hz,
        v.motor_to_semantic_freq_ratio,
        v.human_intervention_rate_pct,
        v.data_scale_evidence_tier,
        srcs.intern(v.source_id)
      ]
    })

    const occupations: OccupationTuple[] = occRows.map((o) => [
      o.occ_id,
      o.soc_or_isco_code,
      trunc(o.title, 64),
      sectors.intern(o.sector_group),
      o.employment_thousands,
      o.median_annual_wage_usd,
      o.cognitive_automation_exposure_0_1,
      o.eloundou_gpt4_beta_0_1,
      o.felten_aioe_score,
      o.physical_repetitive_exposure_0_1,
      o.moravec_dexterity_barrier_1_5,
      o.onet_indoors_controlled_cx_1_5,
      o.onet_physical_proximity_cx_1_5,
      o.employer_benefit_multiplier,
      o.fully_loaded_annual_wage_usd,
      o.robot_fte_annual_tco_mid_usd,
      o.tco_wage_ratio_2030_mid,
      o.robot_fte_breakeven_capex_usd,
      o.replacement_rate_2030_low_pct,
      o.replacement_rate_2030_mid_pct,
      o.replacement_rate_2030_high_pct,
      o.replacement_rate_2035_low_pct,
      o.replacement_rate_2035_mid_pct,
      o.replacement_rate_2035_high_pct,
      o.replacement_rate_2040_low_pct,
      o.replacement_rate_2040_mid_pct,
      o.replacement_rate_2040_high_pct,
      srcs.intern(o.source_id)
    ])

    const trajectories: TrajectoryTuple[] = dualFront.trajectories.map((t) => [
      t.economy,
      scenarioToCode(t.scenario),
      t.year,
      t.baselineU3Pct,
      t.baselineNativeSlackMetric,
      t.baselineNativeSlackPct,
      t.baselineYouthPct,
      t.baselineEpopLabel,
      t.baselineEpopPct,
      t.grossCogShockPct,
      t.grossPhysUnconstrainedPct,
      t.grossPhysSpofCappedPct,
      t.spofCapScaleFactor,
      t.grossDualUnconstrainedPct,
      t.grossDualSpofCappedPct,
      t.singleFrontRhoBase,
      t.dualFrontRhoEffective,
      t.pincerDropPp,
      t.demographicDeltaPct,
      t.demographicBackfillPp,
      t.institutionalPassThroughPsi,
      t.netShockUnconstrainedPp,
      t.netShockSpofCappedPp,
      t.deltaU3UnconstrainedPp,
      t.deltaU3SpofCappedPp,
      t.projectedU3UnconstrainedPct,
      t.projectedU3SpofCappedPct,
      t.projectedNativeSlackUnconstrainedPct,
      t.projectedNativeSlackSpofCappedPct,
      t.projectedHiddenEpopDragPp,
      t.cnYouth15_24StressUnconstrainedPct,
      t.cnYouth15_24StressSpofCappedPct
    ])

    const comparativeLabor: ComparativeLaborTuple[] = compRows.map((c) => [
      c.country_iso2,
      c.period,
      c.u3_national_pct,
      c.u3_ilo_modelled_pct,
      c.youth_unemp_national_pct,
      c.youth_unemp_ilo_modelled_pct,
      c.broad_slack_u6_or_lu4_pct,
      c.lu2_ilo_modelled_pct,
      c.prime_age_epop_25_54_pct,
      c.cn_epop_25plus_ilo_modelled_pct,
      c.manufacturing_emp_k,
      c.warehousing_or_transport_emp_k,
      c.mfg_wage_usd_hr_or_mo,
      c.mfg_wage_unit,
      c.warehousing_wage_usd_hr,
      c.avg_annual_wage_usd_ppp,
      c.ifr_robot_density_per_10k,
      c.ifr_methodology_break_flag,
      c.ifr_annual_installations_units
    ])

    const laborBaselines2026: ComparativeLaborBaseline2026[] = compRows
      .filter((c) => c.period === '2026')
      .map((c) => ({
        countryIso2: c.country_iso2,
        u3NationalPct: c.u3_national_pct,
        u3IloModelledPct: c.u3_ilo_modelled_pct,
        youthUnempNationalPct: c.youth_unemp_national_pct,
        youthUnempIloModelledPct: c.youth_unemp_ilo_modelled_pct,
        broadSlackU6OrLu4Pct: c.broad_slack_u6_or_lu4_pct,
        lu2IloModelledPct: c.lu2_ilo_modelled_pct,
        primeAgeEpop2554Pct: c.prime_age_epop_25_54_pct,
        cnEpop25PlusIloModelledPct: c.cn_epop_25plus_ilo_modelled_pct
      }))

    const causalStudies: CausalStudyTuple[] = labor.studies.map((s) => [
      s.study_id,
      trunc(s.title, 76),
      s.study_type,
      s.evidence_tier,
      s.country_or_region,
      s.institutional_regime,
      s.analysis_unit_level,
      trunc(s.identification_strategy, 42),
      s.sample_period,
      s.employment_effect_direction,
      s.sample_size_n,
      s.measured_effect_pct,
      trunc(s.outcome_metric, 42),
      s.published_at,
      s.content_sha256 ? 1 : 0,
      s.citation_count,
      srcs.intern(s.source_id)
    ])

    const forecasts: RoboticsForecastTuple[] = forecastRows.map((f) => [
      f.forecast_id,
      f.question_cluster_id,
      f.forecaster_type,
      f.forecast_domain,
      f.horizon_bucket,
      trunc(f.question_text, 108),
      f.resolution_date,
      f.probability_0_to_1,
      f.probability_low_0_to_1,
      f.probability_high_0_to_1,
      f.outcome_resolved,
      f.is_preregistered,
      f.is_resolved,
      f.brier_score,
      f.log_loss,
      f.evidence_tier,
      orgs.intern(f.issuer_org_id),
      f.source_sha256 ? 1 : 0,
      srcs.intern(f.source_id)
    ])

    // Compute exact physical base rates & SPOF cap scale factors used by analyzeDualFrontEquilibrium
    const physTco = tco.sectors.filter((r) => r.sector_group !== 'white_collar_reference')
    const physEmpK = physTco.reduce((a, r) => a + r.sector_emp_k, 0)
    const physDisp30K = physTco.reduce((a, r) => a + r.implied_displaced_2030_mid_k, 0)
    const physDisp35K = physTco.reduce((a, r) => a + r.implied_displaced_2035_mid_k, 0)
    const physDisp40K = physTco.reduce((a, r) => a + r.implied_displaced_2040_mid_k, 0)
    const spofCapUnitsK = dualFront.usMacroAnchors.spofCap1p5xIfrUnits / 1000
    const impliedUs2030UnitsK = (physDisp30K / 1.5 / 4) * 1.3878
    const impliedUs2035UnitsK = Math.round((physDisp35K / 1.5 / 4) * 1.3878 * 10) / 10
    const impliedUs2040UnitsK = (physDisp40K / 1.5 / 4) * 1.3878

    const physicalBaseRateByYear: Record<HorizonYear, number> = {
      2030: physDisp30K / physEmpK,
      2035: physDisp35K / physEmpK,
      2040: physDisp40K / physEmpK
    }
    const spofScaleFactorByYear: Record<HorizonYear, number> = {
      2030: clamp01(spofCapUnitsK / impliedUs2030UnitsK),
      2035: clamp01(spofCapUnitsK / impliedUs2035UnitsK),
      2040: clamp01(spofCapUnitsK / impliedUs2040UnitsK)
    }

    const breakFlagCount = deploymentRows.filter((d) => d.methodology_break_flag === 1).length
    const methSet = new Set(deploymentRows.map((d) => d.tracker_methodology))
    const vlaTeleopCount = vlaRows.filter((v) => v.real_world_teleop_hours_est !== null).length
    const vlaSimCount = vlaRows.filter((v) => v.sim_hours_est !== null).length
    const vlaIntervCount = vlaRows.filter((v) => v.human_intervention_rate_pct !== null).length
    const feltenNullCount = occRows.filter((o) => o.felten_aioe_score === null).length
    const physicalSocCount = occRows.filter((o) => o.sector_group !== 'white_collar_reference').length
    const whiteCollarControlCount = occRows.filter((o) => o.sector_group === 'white_collar_reference').length

    // Build-time structural invariant guards (locked by P12.09 grill.md & plan.md)
    if (platforms.length !== 15) throw new Error(`Expected 15 platforms, got ${platforms.length}`)
    if (deployments.length !== 107) throw new Error(`Expected 107 deployments, got ${deployments.length}`)
    if (methSet.size !== 8) throw new Error(`Expected 8 tracker methodologies, got ${methSet.size}`)
    if (breakFlagCount !== 6) throw new Error(`Expected 6 methodology_break_flag rows, got ${breakFlagCount}`)
    if (models.length !== 27) throw new Error(`Expected 27 embodied models, got ${models.length}`)
    if (vlaIntervCount !== 0) throw new Error(`Expected 0 disclosed intervention %, got ${vlaIntervCount}`)
    if (claims.length !== 10) throw new Error(`Expected 10 Ring 2B claims, got ${claims.length}`)
    if (scaling.ring2bClaimLedger.pooledHypeDeltaGrandMean !== null) {
      throw new Error('Anti-pooling violation: pooledHypeDeltaGrandMean must be null')
    }
    if (labor.totals.pooledGrandMean !== null) {
      throw new Error('Anti-pooling violation: labor pooledGrandMean must be null')
    }
    if (tco.pooledGrandMean !== null) {
      throw new Error('Anti-pooling violation: TCO pooledGrandMean must be null')
    }
    if (dualFront.evidenceBoundaries.pooledCrossCountryMean !== null) {
      throw new Error('Anti-pooling violation: pooledCrossCountryMean must be null')
    }
    if (dualFront.evidenceBoundaries.pooledCrossSectorMean !== null) {
      throw new Error('Anti-pooling violation: pooledCrossSectorMean must be null')
    }
    if (scaling.spofLayer6Audit.nodes.length !== 3 || !scaling.spofLayer6Audit.all19NodesAudited) {
      throw new Error('Expected 3/3 Layer-6 SPOFs and all19NodesAudited === true')
    }
    if (occupations.length !== 64) throw new Error(`Expected 64 occupations, got ${occupations.length}`)
    if (feltenNullCount !== 1) throw new Error(`Expected 1 null Felten AIOE row, got ${feltenNullCount}`)
    if (comparativeLabor.length !== 72) {
      throw new Error(`Expected 72 comparative labor rows, got ${comparativeLabor.length}`)
    }
    if (causalStudies.length !== 24) throw new Error(`Expected 24 causal studies, got ${causalStudies.length}`)
    if (trajectories.length !== 54) throw new Error(`Expected 54 Dual-Front trajectories, got ${trajectories.length}`)
    if (dualFront.oecdFiscalMatrix.length !== 12) {
      throw new Error(`Expected 12 OECD S13 rows, got ${dualFront.oecdFiscalMatrix.length}`)
    }
    if (forecasts.length !== 33) throw new Error(`Expected 33 Ring 2B forecasts, got ${forecasts.length}`)
    if (fcst.retrospectiveOemCalibration.murphyExact?.checkResidual !== 0) {
      throw new Error('Murphy decomposition residual must be 0')
    }
    if (dualFront.academicDisclaimer.trim().length < 20) {
      throw new Error('academicDisclaimer must be non-empty')
    }

    const compactRegional = tco.regionalBreakeven.map((r) => ({
      ...r,
      notes: trunc(r.notes, 96)
    }))

    return {
      meta: {
        generatedAt: new Date().toISOString(),
        platformCount: platforms.length,
        humanoidCount: scaling.platformSummary.humanoidPlatforms,
        controlCount: scaling.platformSummary.industrialOrAmrControls,
        deploymentCount: deployments.length,
        methodologyCount: methSet.size,
        breakFlagCount,
        ifr2025GlobalInstalls: scaling.optimusBomEnvelopes.ifr2025GlobalIndustrialUnits,
        ifr2025GlobalStock: tco.platformAnchors.ifr2025GlobalStock,
        q32026CumulativeHumanoids: scaling.optimusBomEnvelopes.q32026CumulativeHumanoidsUnits,
        claimCount: claims.length,
        claimResolvedCount: scaling.ring2bClaimLedger.resolvedClaims,
        claimShaVerifiedCount: scaling.ring2bClaimLedger.shaVerifiedPrimaryClaims,
        spofLayer6Count: scaling.spofLayer6Audit.layer6AuditedCount,
        spofDagTotalCount: scaling.spofLayer6Audit.totalDagNodes,
        all19NodesAudited: scaling.spofLayer6Audit.all19NodesAudited,
        vlaModelCount: models.length,
        vlaTeleopDisclosedCount: vlaTeleopCount,
        vlaSimDisclosedCount: vlaSimCount,
        vlaInterventionDisclosedCount: vlaIntervCount,
        occupationCount: occupations.length,
        physicalSocCount,
        whiteCollarControlCount,
        feltenNullCount,
        dualExposedSocCount: dualFront.usMacroAnchors.dualExposedSocCount,
        dualExposedEmpK: dualFront.usMacroAnchors.dualExposedEmpK,
        regionalBreakevenCount: compactRegional.length,
        comparativeLaborCount: comparativeLabor.length,
        causalStudyCount: causalStudies.length,
        causalRegimeCount: labor.totals.regimesCovered,
        causalShaVerifiedCount: labor.totals.shaVerifiedPrimaryCount,
        trajectoryCount: trajectories.length,
        oecdFiscalCount: dualFront.oecdFiscalMatrix.length,
        kaleckianCount: dualFront.kaleckianDualFront.length,
        forecastTotalCount: fcst.totals.totalRows,
        forecastPreregisteredCount: fcst.totals.preregisteredCount,
        forecastExternalCount: fcst.totals.externalBaselineCount,
        forecastResolvedCount: fcst.totals.resolvedCount,
        forecastShaVerifiedCount: fcst.totals.shaVerifiedSources,
        forecastNullShaCount: fcst.totals.nullShaSources,
        pooledHypeDeltaGrandMean: null,
        pooledEconometricsGrandMean: null,
        pooledTcoGrandMean: null,
        pooledCrossCountryMean: null,
        pooledCrossSectorMean: null,
        academicDisclaimer: dualFront.academicDisclaimer,
        antiPoolingPolicy: scaling.ring2bClaimLedger.antiPoolingPolicy,
        amazonConfounderCaveat: trunc(labor.amazonPanel.confounderCaveat, 200)
      },
      dicts: {
        orgs: orgs.values(),
        srcs: srcs.values(),
        meths: meths.values(),
        cats: cats.values(),
        sectors: sectors.values()
      },
      scaling: {
        platforms,
        claims,
        claimByStatus: scaling.ring2bClaimLedger.byStatus,
        claimByOrg: scaling.ring2bClaimLedger.byOrg,
        deployments,
        optimusBom: scaling.optimusBomEnvelopes,
        spofLayer6: scaling.spofLayer6Audit.nodes,
        amazonPanel: {
          rows: labor.amazonPanel.rows,
          headcountChange2021To2025Pct: labor.amazonPanel.headcountChange2021To2025Pct,
          revPerEmployeeChange2021To2025Pct: labor.amazonPanel.revPerEmployeeChange2021To2025Pct,
          amrDensityChange2022To2025Pct: labor.amazonPanel.amrDensityChange2022To2025Pct
        },
        hypotheses: scaling.hypotheses
      },
      vla: {
        models,
        byArchitecture: Object.fromEntries(Object.entries(byArchitecture).sort(([a], [b]) => a.localeCompare(b))),
        byOpenness: Object.fromEntries(Object.entries(byOpenness).sort(([a], [b]) => a.localeCompare(b)))
      },
      tco: {
        occupations,
        sectors: tco.sectors,
        regimesUs: tco.regimeBreakdownUs,
        specializedBaselinesUs: tco.specializedBaselinesUs,
        sensitivityGrid: tco.sensitivityGrid,
        agricultureFootnote2: tco.agricultureEcecFootnote2Sensitivity,
        regionalBreakeven: compactRegional,
        supplyFeasibility: tco.supplyFeasibilityCheck,
        hypotheses: tco.hypotheses
      },
      dualFront: {
        usMacroAnchors: {
          ...dualFront.usMacroAnchors,
          physicalBaseRateByYear,
          spofScaleFactorByYear
        },
        dualFrontSectors: dualFront.sectors,
        demographicAnchors: dualFront.demographicAnchors,
        oecdTaxProfiles: dualFront.oecdTaxProfiles,
        scenarios: dualFront.scenarios,
        laborBaselines2026,
        trajectories,
        comparativeLabor,
        causalStudies,
        causalMatrix: labor.regimeMatrix,
        firmVsMarketWedge: labor.firmVsMarketWedge,
        oecdFiscalMatrix: dualFront.oecdFiscalMatrix,
        kaleckianDualFront: dualFront.kaleckianDualFront,
        fiscalRedesignChannels: dualFront.fiscalRedesignChannels,
        laborHypotheses: labor.hypotheses,
        dualFrontHypotheses: dualFront.hypotheses
      },
      forecasts: {
        rows: forecasts,
        byDomain: fcst.byDomain,
        retrospectiveOemCalibration: fcst.retrospectiveOemCalibration,
        pairedRoboticsDivergence: fcst.pairedRoboticsDivergence
      }
    }
  } finally {
    db.close()
  }
}
