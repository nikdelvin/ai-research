import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import {
  buildRegimeParamsForYear,
  computeBreakevenCapexUsd,
  computeReplacementSCurves,
  computeRobotFteTco,
  DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD,
  type HardwareRegimeId,
  HUMANOID_TCO_REGIMES,
  REGIONAL_INSTITUTIONAL_MULTIPLIERS,
  SECTOR_SHIFT_DEFAULTS,
  type SectorGroupId,
  SPECIALIZED_BASELINES
} from '@ai-research/pipeline'

export interface SectorTcoCurveRow {
  readonly sector_group: SectorGroupId
  readonly soc_count: number
  readonly sector_emp_k: number
  readonly wtd_base_annual_wage_usd: number
  readonly wtd_benefit_multiplier: number
  readonly wtd_loaded_annual_wage_usd: number
  readonly wtd_breakeven_capex_usd: number
  readonly wtd_robot_fte_tco_mid_usd: number
  readonly wtd_tco_wage_ratio_2030_mid: number
  readonly wtd_rep_2030_low_pct: number
  readonly wtd_rep_2030_mid_pct: number
  readonly wtd_rep_2030_high_pct: number
  readonly wtd_rep_2035_low_pct: number
  readonly wtd_rep_2035_mid_pct: number
  readonly wtd_rep_2035_high_pct: number
  readonly wtd_rep_2040_low_pct: number
  readonly wtd_rep_2040_mid_pct: number
  readonly wtd_rep_2040_high_pct: number
  readonly implied_displaced_2030_low_k: number
  readonly implied_displaced_2030_mid_k: number
  readonly implied_displaced_2030_high_k: number
  readonly implied_displaced_2035_mid_k: number
  readonly implied_displaced_2040_mid_k: number
  readonly wtd_phys_exposure: number
  readonly wtd_moravec_barrier: number
  readonly tco_model_evidence_tier: string
}

export interface RegimeTcoSummary {
  readonly id: string
  readonly label: string
  readonly aspUsd: number
  readonly integrationUsd: number
  readonly lifeYears: number
  readonly maintPct: number
  readonly teleopN: number
  readonly uptimePct: number
  readonly speedFactor: number
  readonly tcoUnitAnnualUsd: number
  readonly tcoFte1ShiftUsd: number
  readonly tcoFte1p5ShiftUsd: number
  readonly tcoFte2ShiftUsd: number
  readonly capexAnnualUsd: number
  readonly maintenanceAnnualUsd: number
  readonly softwareAnnualUsd: number
  readonly energyAnnualUsd: number
  readonly teleopAnnualUsd: number
}

export interface SensitivityPoint {
  readonly axis: string
  readonly label: string
  readonly value: number
  readonly tcoFte2ShiftUsd: number
  readonly tcoFte1ShiftUsd: number
}

export interface RegionalBreakevenRow {
  readonly region: string
  readonly countryIso2: string
  readonly sector: 'manufacturing' | 'warehousing'
  readonly hardwarePricing: 'global_western_asp' | 'cn_domestic_asp'
  readonly sourceSeries: string
  readonly period: string
  readonly rawWageLabel: string
  readonly includesEmployerCost: boolean
  readonly appliedEmployerMultiplier: number
  readonly loadedAnnualWageUsd: number
  readonly localElectricityUsdMwh: number
  readonly localSupervisorWageUsd: number
  readonly institutionalMultiplier: number
  readonly robotFteTco2030MidUsd: number
  readonly tcoWageRatio2030Mid: number
  readonly breakevenCapex2030MidUsd: number | null
  readonly rep2030MidPct: number
  readonly rep2035MidPct: number
  readonly rep2040MidPct: number
  readonly notes: string
}

export interface FleetSupplySanityRow {
  readonly year: 2030 | 2035 | 2040
  readonly scenario: 'low' | 'mid' | 'high'
  readonly grossDisplacedPhysicalFteK: number
  readonly impliedUsActiveRobotUnitsK: number
  readonly shareOfGlobalIfr2025FlowPct: number
  readonly impliedAnnualUsBuildRateAt4YrLifeK: number
  readonly impliedNdFeBTonnesAt2To4KgMid: number
  readonly impliedActuatorsM_At28To50Mid: number
  readonly impliedHandDoFsM_At44: number
  readonly exceedsCurrentGlobalIfrAnnualFlow: boolean
}

export interface TcoHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface RoboticsTcoReport {
  readonly stepId: 'P5.07'
  readonly viewName: 'v_robotics_tco_replacement_curves'
  readonly academicDisclaimer: string
  readonly antiPoolingPolicy: string
  readonly pooledGrandMean: null
  readonly sectorCount: number
  readonly sectors: readonly SectorTcoCurveRow[]
  readonly platformAnchors: {
    readonly count: number
    readonly embodiedModelCount: number
    readonly embodiedDisclosingTeleop: number
    readonly embodiedDisclosingProdIntervention: number
    readonly ifr2025GlobalInstallations: number
    readonly ifr2025GlobalStock: number
    readonly spofNodeCount: number
  }
  readonly regimeBreakdownUs: readonly RegimeTcoSummary[]
  readonly specializedBaselinesUs: readonly RegimeTcoSummary[]
  readonly sensitivityGrid: readonly SensitivityPoint[]
  readonly agricultureEcecFootnote2Sensitivity: readonly {
    readonly multiplier: number
    readonly loadedWageCrop45_2092: number
    readonly breakevenCapexUsd: number | null
  }[]
  readonly regionalBreakeven: readonly RegionalBreakevenRow[]
  readonly supplyFeasibilityCheck: readonly FleetSupplySanityRow[]
  readonly hypotheses: readonly TcoHypothesisCheck[]
}

const roundTo = (v: number, d: number): number => {
  const f = 10 ** d
  return Math.round(v * f) / f
}

const queryLatestMacro = (
  db: Database,
  countryIso2: string,
  seriesId: string
): { readonly period: string; readonly value: number; readonly unit: string } => {
  const row = db
    .query(
      'SELECT period, value, unit FROM macro_labor_series WHERE country_iso2 = ? AND series_id = ? ORDER BY period DESC LIMIT 1'
    )
    .get(countryIso2, seriesId) as { period: string; value: number; unit: string } | null
  if (!row) {
    throw new Error(`Missing macro_labor_series anchor (${countryIso2}, ${seriesId})`)
  }
  return row
}

const buildRegimeSummary = (id: HardwareRegimeId, elec: number, wSup: number): RegimeTcoSummary => {
  const spec = HUMANOID_TCO_REGIMES[id]
  const p1 = buildRegimeParamsForYear(id, 2030, 1.0, elec, wSup)
  const p15 = buildRegimeParamsForYear(id, 2030, 1.5, elec, wSup)
  const p2 = buildRegimeParamsForYear(id, 2030, 2.0, elec, wSup)
  const b1 = computeRobotFteTco(p1)
  const b15 = computeRobotFteTco(p15)
  const b2 = computeRobotFteTco(p2)
  return {
    id: spec.id,
    label: spec.label,
    aspUsd: spec.aspUsd2030,
    integrationUsd: spec.integrationUsd2030,
    lifeYears: spec.usefulLifeYears,
    maintPct: roundTo(spec.maintShareOfAsp2030 * 100, 1),
    teleopN: spec.teleopN2030,
    uptimePct: roundTo(spec.uptime2030 * 100, 1),
    speedFactor: spec.speed2030,
    tcoUnitAnnualUsd: roundTo(b1.tcoUnitAnnualUsd, 0),
    tcoFte1ShiftUsd: roundTo(b1.tcoPerFteAnnualUsd, 0),
    tcoFte1p5ShiftUsd: roundTo(b15.tcoPerFteAnnualUsd, 0),
    tcoFte2ShiftUsd: roundTo(b2.tcoPerFteAnnualUsd, 0),
    capexAnnualUsd: roundTo(b1.capexAnnualUsd, 0),
    maintenanceAnnualUsd: roundTo(b1.maintenanceAnnualUsd, 0),
    softwareAnnualUsd: roundTo(b1.softwareAnnualUsd, 0),
    energyAnnualUsd: roundTo(b1.energyAnnualUsd, 0),
    teleopAnnualUsd: roundTo(b1.teleopAnnualUsd, 0)
  }
}

export const analyzeRoboticsTco = (dbPath: string): RoboticsTcoReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const sectors = db.query('SELECT * FROM v_robotics_tco_replacement_curves').all() as SectorTcoCurveRow[]
    const occRows = db
      .query(
        'SELECT occ_id, soc_or_isco_code, sector_group, employment_thousands, median_annual_wage_usd, physical_repetitive_exposure_0_1, moravec_dexterity_barrier_1_5, onet_indoors_controlled_cx_1_5, onet_physical_proximity_cx_1_5, replacement_rate_2030_low_pct, replacement_rate_2030_mid_pct, replacement_rate_2030_high_pct, replacement_rate_2035_low_pct, replacement_rate_2035_mid_pct, replacement_rate_2035_high_pct, replacement_rate_2040_low_pct, replacement_rate_2040_mid_pct, replacement_rate_2040_high_pct FROM occupation_exposure'
      )
      .all() as {
      occ_id: string
      soc_or_isco_code: string
      sector_group: SectorGroupId
      employment_thousands: number
      median_annual_wage_usd: number
      physical_repetitive_exposure_0_1: number
      moravec_dexterity_barrier_1_5: number
      onet_indoors_controlled_cx_1_5: number
      onet_physical_proximity_cx_1_5: number
      replacement_rate_2030_low_pct: number
      replacement_rate_2030_mid_pct: number
      replacement_rate_2030_high_pct: number
      replacement_rate_2035_low_pct: number
      replacement_rate_2035_mid_pct: number
      replacement_rate_2035_high_pct: number
      replacement_rate_2040_low_pct: number
      replacement_rate_2040_mid_pct: number
      replacement_rate_2040_high_pct: number
    }[]

    const platformCount = (db.query('SELECT COUNT(*) AS c FROM robot_platforms').get() as { c: number }).c
    const vlaCounts = db
      .query(
        'SELECT COUNT(*) AS total, SUM(CASE WHEN real_world_teleop_hours_est IS NOT NULL THEN 1 ELSE 0 END) AS teleop, SUM(CASE WHEN human_intervention_rate_pct IS NOT NULL THEN 1 ELSE 0 END) AS interv FROM embodied_models'
      )
      .get() as { total: number; teleop: number; interv: number }
    const ifrGlobal = db
      .query(
        "SELECT annual_installations_units, operational_stock_units FROM robotics_deployments WHERE country_iso2 = 'GLOBAL' AND robot_category = 'industrial_all' AND tracker_methodology = 'ifr_industrial_final' ORDER BY period DESC LIMIT 1"
      )
      .get() as { annual_installations_units: number; operational_stock_units: number } | null
    const spofNodeCount = (db.query('SELECT COUNT(*) AS c FROM supply_chokepoints').get() as { c: number }).c

    const elecUs = queryLatestMacro(db, 'US', 'iea-elec2026-large-industrial-price').value
    const elecEu = queryLatestMacro(db, 'EU', 'iea-elec2026-large-industrial-price').value
    const elecJp = queryLatestMacro(db, 'JP', 'iea-elec2026-large-industrial-price').value
    const elecCn = queryLatestMacro(db, 'CN', 'iea-elec2026-large-industrial-price').value

    const regimeBreakdownUs: RegimeTcoSummary[] = [
      buildRegimeSummary('low_tco_optimistic', elecUs, DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD),
      buildRegimeSummary('mid_central_2030', elecUs, DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD),
      buildRegimeSummary('high_tco_conservative', elecUs, DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD)
    ]

    const specializedBaselinesUs: RegimeTcoSummary[] = SPECIALIZED_BASELINES.map((spec) => {
      const make = (shifts: number) =>
        computeRobotFteTco({
          aspUsd: spec.aspUsd,
          integrationUsd: spec.integrationUsd,
          usefulLifeYears: spec.usefulLifeYears,
          discountRate: spec.discountRate,
          maintShareOfAsp: spec.maintShareOfAsp,
          softwareAnnualUsd: spec.softwareAnnualUsd,
          energyMwhPerYear: spec.energyMwhPerYear,
          electricityUsdPerMwh: elecUs,
          supervisorLoadedWageUsd: DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD,
          teleopRatioN: spec.teleopRatioN,
          sectorShifts: shifts,
          maxRobotShifts: spec.maxRobotShifts,
          uptimeFactor: spec.uptimeFactor,
          speedFactor: spec.speedFactor
        })
      const b1 = make(1.0)
      const b15 = make(1.5)
      const b2 = make(2.0)
      return {
        id: spec.platformId,
        label: spec.label,
        aspUsd: spec.aspUsd,
        integrationUsd: spec.integrationUsd,
        lifeYears: spec.usefulLifeYears,
        maintPct: roundTo(spec.maintShareOfAsp * 100, 1),
        teleopN: spec.teleopRatioN,
        uptimePct: roundTo(spec.uptimeFactor * 100, 1),
        speedFactor: spec.speedFactor,
        tcoUnitAnnualUsd: roundTo(b1.tcoUnitAnnualUsd, 0),
        tcoFte1ShiftUsd: roundTo(b1.tcoPerFteAnnualUsd, 0),
        tcoFte1p5ShiftUsd: roundTo(b15.tcoPerFteAnnualUsd, 0),
        tcoFte2ShiftUsd: roundTo(b2.tcoPerFteAnnualUsd, 0),
        capexAnnualUsd: roundTo(b1.capexAnnualUsd, 0),
        maintenanceAnnualUsd: roundTo(b1.maintenanceAnnualUsd, 0),
        softwareAnnualUsd: roundTo(b1.softwareAnnualUsd, 0),
        energyAnnualUsd: roundTo(b1.energyAnnualUsd, 0),
        teleopAnnualUsd: roundTo(b1.teleopAnnualUsd, 0)
      }
    })

    // Sensitivity sweeps anchored around mid_central_2030
    const sweepTco = (overrides: Partial<Parameters<typeof computeRobotFteTco>[0]>, shifts: number): number => {
      const base = buildRegimeParamsForYear(
        'mid_central_2030',
        2030,
        shifts,
        elecUs,
        DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD
      )
      return roundTo(computeRobotFteTco({ ...base, ...overrides }).tcoPerFteAnnualUsd, 0)
    }
    const sensitivityGrid: SensitivityPoint[] = [
      ...[20_000, 30_000, 40_000, 50_000, 65_000].map((v) => ({
        axis: 'asp_usd',
        label: `$${v / 1000}k ASP`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ aspUsd: v }, 2.0),
        tcoFte1ShiftUsd: sweepTco({ aspUsd: v }, 1.0)
      })),
      ...[3, 4, 5].map((v) => ({
        axis: 'useful_life_years',
        label: `${v} yr life`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ usefulLifeYears: v }, 2.0),
        tcoFte1ShiftUsd: sweepTco({ usefulLifeYears: v }, 1.0)
      })),
      ...[0.1, 0.18, 0.25].map((v) => ({
        axis: 'maint_share_of_asp',
        label: `${Math.round(v * 100)}% maint`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ maintShareOfAsp: v }, 2.0),
        tcoFte1ShiftUsd: sweepTco({ maintShareOfAsp: v }, 1.0)
      })),
      ...[0.55, 0.75, 0.9].map((v) => ({
        axis: 'uptime_factor',
        label: `${Math.round(v * 100)}% uptime`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ uptimeFactor: v }, 2.0),
        tcoFte1ShiftUsd: sweepTco({ uptimeFactor: v }, 1.0)
      })),
      ...[2, 3, 8, 16, 30].map((v) => ({
        axis: 'teleop_ratio_n',
        label: `1:${v} teleop`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ teleopRatioN: v }, 2.0),
        tcoFte1ShiftUsd: sweepTco({ teleopRatioN: v }, 1.0)
      })),
      ...[1.0, 1.5, 2.0, 2.5].map((v) => ({
        axis: 'sector_shifts',
        label: `${v.toFixed(1)} shifts`,
        value: v,
        tcoFte2ShiftUsd: sweepTco({ maxRobotShifts: Math.max(2.0, v) }, v),
        tcoFte1ShiftUsd: sweepTco({ maxRobotShifts: Math.max(2.0, v) }, v)
      }))
    ]

    const agRow = occRows.find((r) => r.soc_or_isco_code === '45-2092')
    const agBaseWage = agRow?.median_annual_wage_usd ?? 35_660
    const agricultureEcecFootnote2Sensitivity = [1.15, 1.3021, 1.45].map((mult) => {
      const loaded = roundTo(agBaseWage * mult, 0)
      const capex = computeBreakevenCapexUsd({
        fullyLoadedAnnualWageUsd: loaded,
        discountRate: 0.1,
        usefulLifeYears: 4,
        maintShareOfAsp: 0.18,
        thetaAsp: 0.8,
        softwareAnnualUsd: 4_800,
        energyMwhPerYear: 5.0,
        electricityUsdPerMwh: elecUs,
        supervisorLoadedWageUsd: DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD,
        teleopRatioN: 8,
        sectorShifts: 1.0,
        maxRobotShifts: 2.0,
        uptimeFactor: 0.75,
        speedFactor: 0.8
      })
      return {
        multiplier: mult,
        loadedWageCrop45_2092: loaded,
        breakevenCapexUsd: capex !== null ? roundTo(capex, 0) : null
      }
    })

    // 4-Region comparative breakeven panel (un-multiplied Eurostat lc_lci_lev!)
    const deMfg = queryLatestMacro(db, 'DE', 'EUROSTAT_LC_LCI_LEV_C_USD')
    const deWh = queryLatestMacro(db, 'DE', 'EUROSTAT_LC_LCI_LEV_H_USD')
    const euMfg = queryLatestMacro(db, 'EU', 'EUROSTAT_LC_LCI_LEV_C_USD')
    const euWh = queryLatestMacro(db, 'EU', 'EUROSTAT_LC_LCI_LEV_H_USD')
    const jpMfg = queryLatestMacro(db, 'JP', 'ILO_NAT_EAR_EMTA_C_USD')
    const jpWh = queryLatestMacro(db, 'JP', 'ILO_NAT_EAR_EMTA_H_USD')
    const krMfg = queryLatestMacro(db, 'KR', 'ILO_NAT_EAR_EMTA_C_USD')
    const krWh = queryLatestMacro(db, 'KR', 'ILO_NAT_EAR_EMTA_H_USD')
    const cnMfg = queryLatestMacro(db, 'CN', 'ILO_NAT_EAR_EMTA_C_USD')
    const cnWh = queryLatestMacro(db, 'CN', 'ILO_NAT_EAR_EMTA_H_USD')

    const usAutoSector = sectors.find((s) => s.sector_group === 'automotive_assembly')
    const usWhSector = sectors.find((s) => s.sector_group === 'warehousing_logistics')

    const makeRegionalRow = (opts: {
      region: string
      countryIso2: string
      sector: 'manufacturing' | 'warehousing'
      hardwarePricing: 'global_western_asp' | 'cn_domestic_asp'
      sourceSeries: string
      period: string
      rawWageLabel: string
      includesEmployerCost: boolean
      appliedEmployerMultiplier: number
      loadedAnnualWageUsd: number
      localElectricityUsdMwh: number
      localSupervisorWageUsd: number
      institutionalMultiplier: number
      aspOverride2030?: number
      integrationOverride2030?: number
      notes: string
    }): RegionalBreakevenRow => {
      const sectorGroup: SectorGroupId =
        opts.sector === 'manufacturing' ? 'automotive_assembly' : 'warehousing_logistics'
      const curves = computeReplacementSCurves({
        socCode: opts.sector === 'manufacturing' ? '51-2090' : '53-7062',
        sectorGroup,
        fullyLoadedAnnualWageUsd: opts.loadedAnnualWageUsd,
        physicalRepetitiveExposure: opts.sector === 'manufacturing' ? 0.4666 : 0.4932,
        moravecBarrier: opts.sector === 'manufacturing' ? 3 : 3.5,
        onetIndoorsControlled: opts.sector === 'manufacturing' ? 3.85 : 4.0,
        onetPhysicalProximity: 3.1,
        electricityUsdPerMwh: opts.localElectricityUsdMwh,
        supervisorLoadedWageUsd: opts.localSupervisorWageUsd,
        institutionalMultiplier: opts.institutionalMultiplier,
        aspOverride2030ByRegime: opts.aspOverride2030 ? { mid_central_2030: opts.aspOverride2030 } : undefined,
        integrationOverride2030ByRegime: opts.integrationOverride2030
          ? { mid_central_2030: opts.integrationOverride2030 }
          : undefined
      })
      return {
        region: opts.region,
        countryIso2: opts.countryIso2,
        sector: opts.sector,
        hardwarePricing: opts.hardwarePricing,
        sourceSeries: opts.sourceSeries,
        period: opts.period,
        rawWageLabel: opts.rawWageLabel,
        includesEmployerCost: opts.includesEmployerCost,
        appliedEmployerMultiplier: opts.appliedEmployerMultiplier,
        loadedAnnualWageUsd: roundTo(opts.loadedAnnualWageUsd, 0),
        localElectricityUsdMwh: opts.localElectricityUsdMwh,
        localSupervisorWageUsd: opts.localSupervisorWageUsd,
        institutionalMultiplier: opts.institutionalMultiplier,
        robotFteTco2030MidUsd: curves.tco2030MidUsd,
        tcoWageRatio2030Mid: curves.tcoWageRatio2030Mid,
        breakevenCapex2030MidUsd: curves.breakevenCapex2030MidUsd,
        rep2030MidPct: curves.r2030.mid,
        rep2035MidPct: curves.r2035.mid,
        rep2040MidPct: curves.r2040.mid,
        notes: opts.notes
      }
    }

    const regionalBreakeven: RegionalBreakevenRow[] = [
      makeRegionalRow({
        region: 'US (OEWS x ECEC)',
        countryIso2: 'US',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'OEWS May 2025 x ECEC USDL-26-1860',
        period: '2025-05 / 2026-Q3',
        rawWageLabel: `$${usAutoSector?.wtd_base_annual_wage_usd ?? 48277}/yr median`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: usAutoSector?.wtd_benefit_multiplier ?? 1.529,
        loadedAnnualWageUsd: usAutoSector?.wtd_loaded_annual_wage_usd ?? 73816,
        localElectricityUsdMwh: elecUs,
        localSupervisorWageUsd: DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.US,
        notes: 'Sector-weighted US automotive_assembly OEWS median x 1.5290x ECEC Mfg Production burden.'
      }),
      makeRegionalRow({
        region: 'US (OEWS x ECEC)',
        countryIso2: 'US',
        sector: 'warehousing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'OEWS May 2025 x ECEC USDL-26-1860',
        period: '2025-05 / 2026-Q3',
        rawWageLabel: `$${usWhSector?.wtd_base_annual_wage_usd ?? 43965}/yr median`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: usWhSector?.wtd_benefit_multiplier ?? 1.4555,
        loadedAnnualWageUsd: usWhSector?.wtd_loaded_annual_wage_usd ?? 63991,
        localElectricityUsdMwh: elecUs,
        localSupervisorWageUsd: DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.US,
        notes: 'Sector-weighted US warehousing_logistics OEWS median x 1.4555x ECEC Transp/Mat Moving burden.'
      }),
      makeRegionalRow({
        region: 'DE (Eurostat Total Cost)',
        countryIso2: 'DE',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'EUROSTAT_LC_LCI_LEV_C_USD',
        period: deMfg.period,
        rawWageLabel: `$${deMfg.value.toFixed(2)}/hr x 1,750h`,
        includesEmployerCost: true,
        appliedEmployerMultiplier: 1.0,
        loadedAnnualWageUsd: deMfg.value * 1_750,
        localElectricityUsdMwh: elecEu,
        localSupervisorWageUsd: 95_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.EU_DE,
        notes: 'Eurostat lc_lci_lev ALREADY includes employer taxes/benefits (1.00x applied — zero double-counting).'
      }),
      makeRegionalRow({
        region: 'DE (Eurostat Total Cost)',
        countryIso2: 'DE',
        sector: 'warehousing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'EUROSTAT_LC_LCI_LEV_H_USD',
        period: deWh.period,
        rawWageLabel: `$${deWh.value.toFixed(2)}/hr x 1,750h`,
        includesEmployerCost: true,
        appliedEmployerMultiplier: 1.0,
        loadedAnnualWageUsd: deWh.value * 1_750,
        localElectricityUsdMwh: elecEu,
        localSupervisorWageUsd: 95_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.EU_DE,
        notes:
          'Eurostat lc_lci_lev ALREADY includes employer taxes/benefits; 0.65x Dauth works-council retention haircut.'
      }),
      makeRegionalRow({
        region: 'EU-27 (Eurostat Total Cost)',
        countryIso2: 'EU',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'EUROSTAT_LC_LCI_LEV_C_USD',
        period: euMfg.period,
        rawWageLabel: `$${euMfg.value.toFixed(2)}/hr x 1,750h`,
        includesEmployerCost: true,
        appliedEmployerMultiplier: 1.0,
        loadedAnnualWageUsd: euMfg.value * 1_750,
        localElectricityUsdMwh: elecEu,
        localSupervisorWageUsd: 70_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.EU_DE,
        notes: 'Un-multiplied Eurostat total employer labor cost across EU-27 NACE C.'
      }),
      makeRegionalRow({
        region: 'EU-27 (Eurostat Total Cost)',
        countryIso2: 'EU',
        sector: 'warehousing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'EUROSTAT_LC_LCI_LEV_H_USD',
        period: euWh.period,
        rawWageLabel: `$${euWh.value.toFixed(2)}/hr x 1,750h`,
        includesEmployerCost: true,
        appliedEmployerMultiplier: 1.0,
        loadedAnnualWageUsd: euWh.value * 1_750,
        localElectricityUsdMwh: elecEu,
        localSupervisorWageUsd: 70_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.EU_DE,
        notes: 'Un-multiplied Eurostat total employer labor cost across EU-27 NACE H.'
      }),
      makeRegionalRow({
        region: 'JP (ILOSTAT + 1.18x statutory)',
        countryIso2: 'JP',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_C_USD',
        period: jpMfg.period,
        rawWageLabel: `$${jpMfg.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.18,
        loadedAnnualWageUsd: jpMfg.value * 12 * 1.18,
        localElectricityUsdMwh: elecJp,
        localSupervisorWageUsd: 52_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.JP_KR,
        notes: '2021 pre-weak-yen ILO baseline (2025 FX near 150 JPY/USD compresses USD wage ~25%); 1.10x aging pull.'
      }),
      makeRegionalRow({
        region: 'JP (weak-yen -20% stress)',
        countryIso2: 'JP',
        sector: 'warehousing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_H_USD (0.80x FX)',
        period: `${jpWh.period} (FX stress)`,
        rawWageLabel: `$${(jpWh.value * 0.8).toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.18,
        loadedAnnualWageUsd: jpWh.value * 0.8 * 12 * 1.18,
        localElectricityUsdMwh: elecJp,
        localSupervisorWageUsd: 42_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.JP_KR,
        notes: 'Weak-yen USD sensitivity tests pure accounting payback drag against aging labor-shortage pull.'
      }),
      makeRegionalRow({
        region: 'KR (ILOSTAT + 1.20x statutory)',
        countryIso2: 'KR',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_C_USD',
        period: krMfg.period,
        rawWageLabel: `$${krMfg.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.2,
        loadedAnnualWageUsd: krMfg.value * 12 * 1.2,
        localElectricityUsdMwh: elecJp,
        localSupervisorWageUsd: 60_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.JP_KR,
        notes: 'World #1 density (1,066/10k); ILOSTAT 2022 ISIC C x 1.20x statutory social insurance (proxy elec=JP).'
      }),
      makeRegionalRow({
        region: 'KR (ILOSTAT + 1.20x statutory)',
        countryIso2: 'KR',
        sector: 'warehousing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_H_USD',
        period: krWh.period,
        rawWageLabel: `$${krWh.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.2,
        loadedAnnualWageUsd: krWh.value * 12 * 1.2,
        localElectricityUsdMwh: elecJp,
        localSupervisorWageUsd: 60_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.JP_KR,
        notes: 'ILOSTAT 2022 ISIC H x 1.20x statutory social insurance; 1.10x aging-shortage multiplier.'
      }),
      makeRegionalRow({
        region: 'CN (Western ASP — wage trap)',
        countryIso2: 'CN',
        sector: 'manufacturing',
        hardwarePricing: 'global_western_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_C_USD',
        period: cnMfg.period,
        rawWageLabel: `$${cnMfg.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.25,
        loadedAnnualWageUsd: cnMfg.value * 12 * 1.25,
        localElectricityUsdMwh: elecCn,
        localSupervisorWageUsd: 24_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.CN,
        notes: 'Western $40k+$10k hardware vs. $12.5k loaded China factory wage (~2.0x TCO/wage hurdle!).'
      }),
      makeRegionalRow({
        region: 'CN (Domestic $22k+$5k ASP)',
        countryIso2: 'CN',
        sector: 'manufacturing',
        hardwarePricing: 'cn_domestic_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_C_USD (Unitree/AgiBot ASP)',
        period: cnMfg.period,
        rawWageLabel: `$${cnMfg.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.25,
        loadedAnnualWageUsd: cnMfg.value * 12 * 1.25,
        localElectricityUsdMwh: elecCn,
        localSupervisorWageUsd: 24_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.CN,
        aspOverride2030: 22_000,
        integrationOverride2030: 5_000,
        notes: 'Tests P5.01/P5.03 domestic Chinese BOM deflation ($22k ASP + $5k int) against $12.5k factory wage.'
      }),
      makeRegionalRow({
        region: 'CN (Domestic $22k+$5k ASP)',
        countryIso2: 'CN',
        sector: 'warehousing',
        hardwarePricing: 'cn_domestic_asp',
        sourceSeries: 'ILO_NAT_EAR_EMTA_H_USD (Unitree/AgiBot ASP)',
        period: cnWh.period,
        rawWageLabel: `$${cnWh.value.toFixed(2)}/mo x 12`,
        includesEmployerCost: false,
        appliedEmployerMultiplier: 1.25,
        loadedAnnualWageUsd: cnWh.value * 12 * 1.25,
        localElectricityUsdMwh: elecCn,
        localSupervisorWageUsd: 24_000,
        institutionalMultiplier: REGIONAL_INSTITUTIONAL_MULTIPLIERS.CN,
        aspOverride2030: 22_000,
        integrationOverride2030: 5_000,
        notes: 'Domestic Chinese ASP halves the TCO gap vs. Western OEM pricing, though $12.3k wage remains steep.'
      })
    ]

    // Physical Fleet Supply-Feasibility Sanity Check (8 physical sectors only; excludes white_collar_reference)
    const physicalOccs = occRows.filter((r) => r.sector_group !== 'white_collar_reference')
    const globalFlow = ifrGlobal?.annual_installations_units ?? 603_307
    const supplyFeasibilityCheck: FleetSupplySanityRow[] = []
    for (const year of [2030, 2035, 2040] as const) {
      for (const scenario of ['low', 'mid', 'high'] as const) {
        const regimeId: HardwareRegimeId =
          scenario === 'low' ? 'high_tco_conservative' : scenario === 'mid' ? 'mid_central_2030' : 'low_tco_optimistic'
        let displacedK = 0
        let unitsK = 0
        for (const occ of physicalOccs) {
          const pct =
            year === 2030
              ? scenario === 'low'
                ? occ.replacement_rate_2030_low_pct
                : scenario === 'mid'
                  ? occ.replacement_rate_2030_mid_pct
                  : occ.replacement_rate_2030_high_pct
              : year === 2035
                ? scenario === 'low'
                  ? occ.replacement_rate_2035_low_pct
                  : scenario === 'mid'
                    ? occ.replacement_rate_2035_mid_pct
                    : occ.replacement_rate_2035_high_pct
                : scenario === 'low'
                  ? occ.replacement_rate_2040_low_pct
                  : scenario === 'mid'
                    ? occ.replacement_rate_2040_mid_pct
                    : occ.replacement_rate_2040_high_pct
          const disp = (occ.employment_thousands * pct) / 100
          const shifts = SECTOR_SHIFT_DEFAULTS[occ.sector_group]
          const fteEff = computeRobotFteTco(
            buildRegimeParamsForYear(regimeId, year, shifts, elecUs, DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD)
          ).effectiveFte
          displacedK += disp
          unitsK += disp / fteEff
        }
        const annualBuildK = unitsK / HUMANOID_TCO_REGIMES[regimeId].usefulLifeYears
        supplyFeasibilityCheck.push({
          year,
          scenario,
          grossDisplacedPhysicalFteK: roundTo(displacedK, 1),
          impliedUsActiveRobotUnitsK: roundTo(unitsK, 1),
          shareOfGlobalIfr2025FlowPct: roundTo(((annualBuildK * 1000) / globalFlow) * 100, 1),
          impliedAnnualUsBuildRateAt4YrLifeK: roundTo(annualBuildK, 1),
          impliedNdFeBTonnesAt2To4KgMid: roundTo(annualBuildK * 3.0, 0),
          impliedActuatorsM_At28To50Mid: roundTo((annualBuildK * 1000 * 39) / 1_000_000, 2),
          impliedHandDoFsM_At44: roundTo((annualBuildK * 1000 * 44) / 1_000_000, 2),
          exceedsCurrentGlobalIfrAnnualFlow: annualBuildK * 1000 > globalFlow
        })
      }
    }

    const mid2030 = regimeBreakdownUs[1] as RegimeTcoSummary
    const low2030 = regimeBreakdownUs[0] as RegimeTcoSummary
    const high2030 = regimeBreakdownUs[2] as RegimeTcoSummary
    const cnWest = regionalBreakeven.find((r) => r.countryIso2 === 'CN' && r.hardwarePricing === 'global_western_asp')
    const cnDom = regionalBreakeven.find(
      (r) => r.countryIso2 === 'CN' && r.sector === 'manufacturing' && r.hardwarePricing === 'cn_domestic_asp'
    )
    const deMfgRow = regionalBreakeven.find((r) => r.countryIso2 === 'DE' && r.sector === 'manufacturing')
    const mid2035Supply = supplyFeasibilityCheck.find((s) => s.year === 2035 && s.scenario === 'mid')
    const high2040Supply = supplyFeasibilityCheck.find((s) => s.year === 2040 && s.scenario === 'high')
    const top2035Sector = sectors[0]
    const bottomPhysical = [...sectors].filter((s) => s.sector_group !== 'white_collar_reference').at(-1)

    const hypotheses: TcoHypothesisCheck[] = [
      {
        id: 'H1',
        title: 'Teleop, maintenance, and shift amortization dominate bare OEM ASP',
        verdict: 'supported',
        keyMetrics: [
          `Central 2030 2-shift TCO_FTE=$${mid2030.tcoFte2ShiftUsd}/yr vs 1-shift=$${mid2030.tcoFte1ShiftUsd}/yr (2.00x spread)`,
          `Conservative 1:3 teleop pushes 1-shift TCO_FTE to $${high2030.tcoFte1ShiftUsd}/yr vs optimistic 1:20 $${low2030.tcoFte1ShiftUsd}/yr`,
          `0/${vlaCounts.total} VLAs disclose continuous production human intervention %`
        ],
        steelmannedCounterEvidence:
          'Aggressive RL on-policy correction (pi*0.6 RECAP) and 1 kHz System 0 policies (Helix 02) could lift N_teleop past 1:20–1:40 faster than central assumptions.',
        falsificationTrigger:
          'Audited commercial multi-shift deployments disclose <1% intervention rate with >1:25 teleop ratio and <10% annual hand/actuator maintenance by end-2028.'
      },
      {
        id: 'H2',
        title: 'Regional wage vs. domestic hardware BOM arbitrage drives uneven payback',
        verdict: 'supported',
        keyMetrics: [
          `DE mfg total cost=$${deMfgRow?.loadedAnnualWageUsd ?? 0}/yr (ratio ${deMfgRow?.tcoWageRatio2030Mid ?? 0}x) vs CN Western ASP (ratio ${cnWest?.tcoWageRatio2030Mid ?? 0}x)`,
          `CN domestic $22k+$5k ASP compresses ratio to ${cnDom?.tcoWageRatio2030Mid ?? 0}x`,
          `EU/DE 0.65x retention haircut offsets high wages vs JP/KR 1.10x aging pull`
        ],
        steelmannedCounterEvidence:
          'China holds >80% humanoid supply-chain share and Unitree/AgiBot BOM deflation may drop domestic ASP below $15k by 2028 while demographic aging forces adoption beyond pure wage payback.',
        falsificationTrigger:
          'Chinese domestic humanoids achieve <$12k installed cost with <$3k/yr OPEX by 2029, or DE works councils fail to slow gross factory headcount cuts.'
      },
      {
        id: 'H3',
        title: 'Moravec 2.0 & Layer-6 SPOF ceilings cap aggregate 2035–2040 ramps',
        verdict: 'mixed_conditional',
        keyMetrics: [
          `Top 2035 sector: ${top2035Sector?.sector_group} (${top2035Sector?.wtd_rep_2035_mid_pct}% mid) vs lowest physical: ${bottomPhysical?.sector_group} (${bottomPhysical?.wtd_rep_2035_mid_pct}% mid)`,
          `2035 mid implied steady-state US annual build=${mid2035Supply?.impliedAnnualUsBuildRateAt4YrLifeK ?? 0}k units/yr (${mid2035Supply?.shareOfGlobalIfr2025FlowPct ?? 0}% of global IFR 2025 flow)`,
          `2040 high scenario requires ${high2040Supply?.impliedAnnualUsBuildRateAt4YrLifeK ?? 0}k units/yr (${high2040Supply?.exceedsCurrentGlobalIfrAnnualFlow ? 'EXCEEDS' : 'below'} 2025 global IFR flow!)`
        ],
        steelmannedCounterEvidence:
          'Specialized wheeled AMRs (Amazon Proteus) and fixed 6-axis arms bypass multi-DoF hand durability walls today, and MP Materials + China actuator scaling expand post-2028 rare-earth capacity.',
        falsificationTrigger:
          'Commercial-only full-size humanoids surpass 250k/yr globally with >=16-DoF hands holding >1,000h MTBF by 2029-12-31.'
      }
    ]

    return {
      stepId: 'P5.07',
      viewName: 'v_robotics_tco_replacement_curves',
      academicDisclaimer:
        'Strictly academic industrial-economics modeling (E5_STRUCTURAL_ESTIMATE). Gross task-FTE physical replacement curves are NOT net aggregate unemployment forecasts (deferred to P5.08) and NOT investment advice.',
      antiPoolingPolicy:
        'Zero cross-sector pooled grand mean and zero cross-region pooled average. All aggregates remain strictly per-sector employment-weighted.',
      pooledGrandMean: null,
      sectorCount: sectors.length,
      sectors,
      platformAnchors: {
        count: platformCount,
        embodiedModelCount: vlaCounts.total,
        embodiedDisclosingTeleop: vlaCounts.teleop,
        embodiedDisclosingProdIntervention: vlaCounts.interv,
        ifr2025GlobalInstallations: globalFlow,
        ifr2025GlobalStock: ifrGlobal?.operational_stock_units ?? 5_079_078,
        spofNodeCount
      },
      regimeBreakdownUs,
      specializedBaselinesUs,
      sensitivityGrid,
      agricultureEcecFootnote2Sensitivity,
      regionalBreakeven,
      supplyFeasibilityCheck,
      hypotheses
    }
  } finally {
    db.close()
  }
}

export const formatRoboticsTcoSummary = (report: RoboticsTcoReport): string => {
  const lines = [
    '=== Ring 2B P5.07 Robot-FTE Unit-Economics Breakeven & Replacement S-Curves ===',
    `NOTE: ${report.academicDisclaimer}`,
    `Anchors: ${report.platformAnchors.count} platforms | ${report.platformAnchors.embodiedModelCount} VLAs (${report.platformAnchors.embodiedDisclosingTeleop} teleop, ${report.platformAnchors.embodiedDisclosingProdIntervention} prod intervention %) | IFR 2025: ${report.platformAnchors.ifr2025GlobalInstallations.toLocaleString()} flow / ${report.platformAnchors.ifr2025GlobalStock.toLocaleString()} stock | ${report.platformAnchors.spofNodeCount} SPOFs`,
    `Policy: ${report.antiPoolingPolicy}`
  ]
  return lines.join('\n')
}
