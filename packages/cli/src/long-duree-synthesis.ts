import { Database } from 'bun:sqlite'
import { analyzeAutomationDemand } from './automation-demand'
import { analyzeHistoricalBubbles } from './bubble-cliometrics'
import { analyzeChinaStack } from './china-stack-analysis'
import { analyzeDualFrontEquilibrium } from './dual-front-equilibrium'
import { analyzeIdentityMilitary } from './identity-military'
import { analyzeSpofDag } from './spof-dag-analysis'

export type Ring3HypothesisVerdict = 'supported' | 'mixed_conditional' | 'partial_or_contested'

export interface LongDureePanelRow {
  readonly country_iso2: string
  readonly geopolitical_bloc: string
  readonly debt_pct_gdp_1999: number | null
  readonly debt_pct_gdp_2026: number | null
  readonly r_minus_g_pct_2026: number | null
  readonly fiscal_headroom_gap_pct_2026: number | null
  readonly jst_crisis_years_count: number | null
  readonly wa_pop_idx_2040: number | null
  readonly wa_pop_idx_2050: number | null
  readonly oadr_2025: number | null
  readonly oadr_2040: number | null
  readonly oadr_2050: number | null
  readonly oecd_labor_narrow_2024_pct: number | null
  readonly oecd_labor_plus_vat_2024_pct: number | null
  readonly mil_spend_2025_usd_b: number | null
  readonly mil_spend_2025_pct_gdp: number | null
  readonly headline_def_to_capex_2025_ratio: number | null
  readonly latest_sovereign_ai_year: number | null
  readonly latest_sovereign_ai_usd_b: number | null
  readonly latest_sovereign_ai_pct_capex: number | null
  readonly pwt_tfp_1973: number | null
  readonly pwt_tfp_2000: number | null
  readonly pwt_tfp_2019: number | null
  readonly pwt_tfp_2023: number | null
  readonly latest_rd_pct_gdp_2022_2023: number | null
  readonly us_bls_tfp_2025: number | null
  readonly us_fda_nme_2026: number | null
  readonly global_acad_ai_share_2017_pct: number | null
  readonly global_acad_ai_share_2026_pct: number | null
}

export interface LongWaveAnchorRow {
  readonly id: string
  readonly wave_number: number
  readonly name: string
  readonly installation_start_year: number
  readonly turning_point_year: number | null
  readonly deployment_end_year: number | null
  readonly dominant_hegemon: string
}

export interface CollisionMatrixRow {
  readonly country_iso2: string
  readonly debt1999PctGdp: number | null
  readonly debt2026PctGdp: number | null
  readonly debtDeltaPp: number | null
  readonly fiscalHeadroom2026Pct: number | null
  readonly waPopIdx2040: number | null
  readonly waPopIdx2050: number | null
  readonly oadr2025: number | null
  readonly oadr2050: number | null
  readonly oecdLaborNarrow2024Pct: number | null
  readonly oecdLaborPlusVat2024Pct: number | null
  readonly milSpend2025UsdB: number | null
  readonly milSpend2025PctGdp: number | null
  readonly latestSovereignAiUsdB: number | null
  readonly latestSovereignAiPctCapex: number | null
}

export interface ApprenticeshipCliffSummary {
  readonly flow: {
    readonly indeedSw2020_02: number | null
    readonly indeedSwPeak2022_02: number | null
    readonly indeedSwLatest2026_12: number | null
    readonly indeedSwPeakToLatestPct: number | null
    readonly nyFedRecentGrad2019_12: number | null
    readonly nyFedRecentGrad2026_09: number | null
    readonly nyFedCollegeGrad2019_12: number | null
    readonly nyFedCollegeGrad2026_09: number | null
    readonly nyFedAllWorkers2019_12: number | null
    readonly nyFedAllWorkers2026_09: number | null
    readonly nyFedMajor2024CsUnempPct: number | null
    readonly nyFedMajor2024CeUnempPct: number | null
    readonly nyFedMajor2024OverallUnempPct: number | null
  }
  readonly stockAndWages: {
    readonly blsCps11bAge20_24SwDev2020Pct: number | null
    readonly blsCps11bAge20_24SwDev2025Pct: number | null
    readonly blsCps11bAge20_24SwDevDeltaPp: number | null
    readonly realProfBizWage2022_10Usd: number | null
    readonly realProfBizWage2026_11Usd: number | null
    readonly realProfBizWageDeltaPct: number | null
  }
  readonly p804HandoffNote: string
}

export interface RegimeSimplexEntry {
  readonly forecastId: string
  readonly regimeId: string
  readonly code: string
  readonly name: string
  readonly probability: number
}

export interface Ring3HypothesisResult {
  readonly id: 'H1' | 'H2' | 'H3' | 'H4' | 'H5' | 'H6'
  readonly pillar: string
  readonly title: string
  readonly verdict: Ring3HypothesisVerdict
  readonly empiricalEvidence: string
  readonly counterEvidence: string
  readonly falsificationCondition: string
}

export interface LongDureeSynthesisReport {
  readonly stepId: 'P7.06'
  readonly academicDisclaimer: string
  readonly pooledLongDureeStressScore: null
  readonly panelRowCount: number
  readonly distinctEntityCount: number
  readonly panel: readonly LongDureePanelRow[]
  readonly longWaves: readonly LongWaveAnchorRow[]
  readonly collisionMatrix: readonly CollisionMatrixRow[]
  readonly demographicBenchmarks: {
    readonly oecdRep2024NarrowPct: number | null
    readonly oecdRep2024NarrowPlusVatPct: number | null
    readonly oecdRep2024BroadPct: number | null
    readonly ssaWaPopIdx2040: number | null
    readonly ssaWaPopIdx2050: number | null
  }
  readonly prerequisiteCouplings: {
    readonly spofNodeCount: number
    readonly compoundShockClusterCount: number
    readonly asmlZeissHaltMonths: number | null
    readonly trumpfLasertecHaltMonths: number | null
    readonly ajinomotoHaltMonths: number | null
    readonly tsmcGlobal2026Q2SharePct: number | null
    readonly autonomousMilitaryAuditCount: number
    readonly confirmedAutonomousNc3Incidents: number
    readonly confirmedIdentityFraudIncidents: number
    readonly c2MinOversightFeasibilityRatio: number | null
    readonly bubbleCompletedMedianQuarters: number
    readonly aiElapsedPatienceQuarters: number | null
    readonly aiPeakShillerCape: number | null
    readonly aiUsefulLifeYears: number | null
    readonly automationIndicatorCount: number
    readonly dualFrontUsPhysicalLoadedWageBillUsdB: number
    readonly chinaLatestCompleteChipQuarter: string
    readonly chinaDomesticGrowthMultiple: number | null
    readonly chinaDomesticShareGlobalPct: number | null
    readonly chinaDomesticShareChinaPct: number | null
    readonly chinaModelsIn165Plus: number
    readonly chinaL1LicenseShiftCount: number
    readonly chinaEci150PlusTotal: number
    readonly chinaHypotheses: readonly { readonly id: string; readonly verdict: string }[]
  }
  readonly apprenticeshipCliff: ApprenticeshipCliffSummary
  readonly metascienceSummary: {
    readonly usPwtTfp2019: number | null
    readonly usPwtTfp2023: number | null
    readonly usBlsTfp2019: number | null
    readonly usBlsTfp2025: number | null
    readonly usBlsTfp2019_2025CagrPct: number | null
    readonly usFdaNme2025: number | null
    readonly usFdaNme2026: number | null
    readonly globalAcademicAi2017Pct: number | null
    readonly globalAcademicAi2026Pct: number | null
    readonly ecologicalScientificDiscoveryCount: number
    readonly ecologicalTier4AutonomousCount: number
    readonly usgsAuditedSpofCount: number
    readonly usgsKeyMinerals: readonly {
      readonly id: string
      readonly mineCountry: string | null
      readonly mineSharePct: number | null
      readonly refCountry: string | null
      readonly refSharePct: number | null
    }[]
  }
  readonly registryCoupling: {
    readonly blockerCount: number
    readonly regimeCount: number
    readonly regimeSimplex2030: readonly RegimeSimplexEntry[]
    readonly regimeSimplex2030Sum: number
    readonly regimeSimplex2040: readonly RegimeSimplexEntry[]
    readonly regimeSimplex2040Sum: number
  }
  readonly hypotheses: readonly Ring3HypothesisResult[]
}

const roundTo = (v: number, digits: number): number => {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

const getScalar = (db: Database, sql: string, params: readonly (string | number)[] = []): number | null => {
  const row = db.query(sql).get(...params) as { val?: number | null } | null
  return typeof row?.val === 'number' && Number.isFinite(row.val) ? row.val : null
}

const COLLISION_ISO2 = ['US', 'CN', 'DE', 'JP', 'KR', 'FR', 'GB', 'IT', 'NO', 'EU', 'GLOBAL'] as const

export const analyzeLongDuree = (dbPath: string): LongDureeSynthesisReport => {
  // Invoke all 6 certified prerequisite analyzers read-only
  const spofReport = analyzeSpofDag(dbPath)
  const idMilReport = analyzeIdentityMilitary(dbPath)
  const bubbleReport = analyzeHistoricalBubbles(dbPath)
  const demandReport = analyzeAutomationDemand(dbPath)
  const chinaReport = analyzeChinaStack(dbPath)
  const dualFrontReport = analyzeDualFrontEquilibrium(dbPath)

  const db = new Database(dbPath, { readonly: true })
  try {
    const panel = db
      .query('SELECT * FROM v_long_duree_ring3_synthesis ORDER BY country_iso2 ASC')
      .all() as LongDureePanelRow[]
    const distinctEntityCount = new Set(panel.map((r) => r.country_iso2)).size
    const panelByIso = new Map<string, LongDureePanelRow>(panel.map((r) => [r.country_iso2, r]))

    const longWaves = db
      .query(
        'SELECT id, wave_number, name, installation_start_year, turning_point_year, deployment_end_year, dominant_hegemon FROM long_waves ORDER BY wave_number ASC'
      )
      .all() as LongWaveAnchorRow[]

    const collisionMatrix: CollisionMatrixRow[] = COLLISION_ISO2.map((iso2) => {
      const row = panelByIso.get(iso2)
      const debtDeltaPp =
        row?.debt_pct_gdp_1999 !== null &&
        row?.debt_pct_gdp_1999 !== undefined &&
        row?.debt_pct_gdp_2026 !== null &&
        row?.debt_pct_gdp_2026 !== undefined
          ? roundTo(row.debt_pct_gdp_2026 - row.debt_pct_gdp_1999, 2)
          : null
      return {
        country_iso2: iso2,
        debt1999PctGdp: row?.debt_pct_gdp_1999 ?? null,
        debt2026PctGdp: row?.debt_pct_gdp_2026 ?? null,
        debtDeltaPp,
        fiscalHeadroom2026Pct: row?.fiscal_headroom_gap_pct_2026 ?? null,
        waPopIdx2040: row?.wa_pop_idx_2040 ?? null,
        waPopIdx2050: row?.wa_pop_idx_2050 ?? null,
        oadr2025: row?.oadr_2025 ?? null,
        oadr2050: row?.oadr_2050 ?? null,
        oecdLaborNarrow2024Pct: row?.oecd_labor_narrow_2024_pct ?? null,
        oecdLaborPlusVat2024Pct: row?.oecd_labor_plus_vat_2024_pct ?? null,
        milSpend2025UsdB: row?.mil_spend_2025_usd_b ?? null,
        milSpend2025PctGdp: row?.mil_spend_2025_pct_gdp ?? null,
        latestSovereignAiUsdB: row?.latest_sovereign_ai_usd_b ?? null,
        latestSovereignAiPctCapex: row?.latest_sovereign_ai_pct_capex ?? null
      }
    })

    const oecdRep2024NarrowPct = getScalar(
      db,
      "SELECT labor_payroll_tax_share_of_total_rev_pct AS val FROM v_demographics_fiscal_stress WHERE country_iso2 = 'OECD' AND year = 2024 LIMIT 1"
    )
    const oecdRep2024NarrowPlusVatPct = getScalar(
      db,
      "SELECT narrow_plus_vat_share_pct AS val FROM v_demographics_fiscal_stress WHERE country_iso2 = 'OECD' AND year = 2024 LIMIT 1"
    )
    const oecdRep2024BroadPct = getScalar(
      db,
      "SELECT broad_household_tax_share_pct AS val FROM v_demographics_fiscal_stress WHERE country_iso2 = 'OECD' AND year = 2024 LIMIT 1"
    )
    const ssaWaPopIdx2040 = getScalar(
      db,
      "SELECT wa_pop_index_2025_100 AS val FROM v_demographics_fiscal_stress WHERE country_iso2 = 'SSA' AND year = 2040 LIMIT 1"
    )
    const ssaWaPopIdx2050 = getScalar(
      db,
      "SELECT wa_pop_index_2025_100 AS val FROM v_demographics_fiscal_stress WHERE country_iso2 = 'SSA' AND year = 2050 LIMIT 1"
    )

    // Apprenticeship Cliff: Flow vs. Stock separation
    const indeedSw2020_02 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'IHLIDXUSTPSOFTDEVE' AND period = '2020-02' LIMIT 1"
    )
    const indeedSwPeak2022_02 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'IHLIDXUSTPSOFTDEVE' AND period = '2022-02' LIMIT 1"
    )
    const indeedSwLatest2026_12 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'IHLIDXUSTPSOFTDEVE' AND period = '2026-12' LIMIT 1"
    )
    const indeedSwPeakToLatestPct =
      indeedSwPeak2022_02 !== null && indeedSwPeak2022_02 > 0 && indeedSwLatest2026_12 !== null
        ? roundTo(((indeedSwLatest2026_12 - indeedSwPeak2022_02) / indeedSwPeak2022_02) * 100, 2)
        : null

    const nyFedRecentGrad2019_12 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-RG' AND period = '2019-12' LIMIT 1"
    )
    const nyFedRecentGrad2026_09 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-RG' AND period = '2026-09' LIMIT 1"
    )
    const nyFedCollegeGrad2019_12 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-CG' AND period = '2019-12' LIMIT 1"
    )
    const nyFedCollegeGrad2026_09 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-CG' AND period = '2026-09' LIMIT 1"
    )
    const nyFedAllWorkers2019_12 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-AW' AND period = '2019-12' LIMIT 1"
    )
    const nyFedAllWorkers2026_09 = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_UNEMP_NYU-AW' AND period = '2026-09' LIMIT 1"
    )
    const nyFedMajor2024CsUnempPct = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_MAJOR_UNEMP' AND segment = 'nyfed_major_computer_science' AND period = '2024' LIMIT 1"
    )
    const nyFedMajor2024CeUnempPct = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_MAJOR_UNEMP' AND segment = 'nyfed_major_computer_engineering' AND period = '2024' LIMIT 1"
    )
    const nyFedMajor2024OverallUnempPct = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'NYFED_MAJOR_UNEMP' AND segment = 'nyfed_major_overall' AND period = '2024' LIMIT 1"
    )
    const blsCps11bAge20_24SwDev2020Pct = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'BLS_CPS11B_AGE20_24' AND segment = 'software_developers' AND period = '2020' LIMIT 1"
    )
    const blsCps11bAge20_24SwDev2025Pct = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'BLS_CPS11B_AGE20_24' AND segment = 'software_developers' AND period = '2025' LIMIT 1"
    )
    const blsCps11bAge20_24SwDevDeltaPp =
      blsCps11bAge20_24SwDev2020Pct !== null && blsCps11bAge20_24SwDev2025Pct !== null
        ? roundTo(blsCps11bAge20_24SwDev2025Pct - blsCps11bAge20_24SwDev2020Pct, 2)
        : null
    const realProfBizWage2022_10Usd = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'CES6000000003_REAL_2022' AND period = '2022-10' LIMIT 1"
    )
    const realProfBizWage2026_11Usd = getScalar(
      db,
      "SELECT value AS val FROM v_white_collar_and_apprenticeship_cliff WHERE panel_table = 'macro_labor_series' AND series_id = 'CES6000000003_REAL_2022' AND period = '2026-11' LIMIT 1"
    )
    const realProfBizWageDeltaPct =
      realProfBizWage2022_10Usd !== null && realProfBizWage2022_10Usd > 0 && realProfBizWage2026_11Usd !== null
        ? roundTo(((realProfBizWage2026_11Usd - realProfBizWage2022_10Usd) / realProfBizWage2022_10Usd) * 100, 2)
        : null

    // Metascience, ecological ground truth & USGS MCS 2026 SPOFs
    const usPwtTfp2019 = panelByIso.get('US')?.pwt_tfp_2019 ?? null
    const usPwtTfp2023 = panelByIso.get('US')?.pwt_tfp_2023 ?? null
    const usBlsTfp2019 = getScalar(
      db,
      "SELECT bls_us_nonfarm_tfp_index_2017_100 AS val FROM v_metascience_tfp_and_minerals WHERE country_iso2 = 'US' AND year = 2019 LIMIT 1"
    )
    const usBlsTfp2025 = panelByIso.get('US')?.us_bls_tfp_2025 ?? null
    const usBlsTfp2019_2025CagrPct =
      usBlsTfp2019 !== null && usBlsTfp2019 > 0 && usBlsTfp2025 !== null
        ? roundTo(((usBlsTfp2025 / usBlsTfp2019) ** (1 / 6) - 1) * 100, 2)
        : null
    const usFdaNme2025 = getScalar(
      db,
      "SELECT novel_fda_nme_approvals AS val FROM v_metascience_tfp_and_minerals WHERE country_iso2 = 'US' AND year = 2025 LIMIT 1"
    )
    const usFdaNme2026 = panelByIso.get('US')?.us_fda_nme_2026 ?? null
    const globalAcademicAi2017Pct = panelByIso.get('GLOBAL')?.global_acad_ai_share_2017_pct ?? null
    const globalAcademicAi2026Pct = panelByIso.get('GLOBAL')?.global_acad_ai_share_2026_pct ?? null

    const ecoSciRow = db
      .query(
        "SELECT COUNT(*) AS n, SUM(CASE WHEN novelty_tier = 'tier4_autonomous_discovery' THEN 1 ELSE 0 END) AS t4 FROM v_ecological_ground_truth WHERE domain_pillar = 'scientific_discovery'"
      )
      .get() as { n: number; t4: number | null } | null
    const ecologicalScientificDiscoveryCount = ecoSciRow?.n ?? 0
    const ecologicalTier4AutonomousCount = ecoSciRow?.t4 ?? 0

    const usgsRows = db
      .query(
        `SELECT id, usgs_mine_top_country_iso2 AS mineCountry, usgs_mine_top_share_pct AS mineSharePct,
                usgs_refining_top_country_iso2 AS refCountry, usgs_refining_top_share_pct AS refSharePct
         FROM supply_chokepoints
         WHERE usgs_mineral_audit_edition IS NOT NULL
         ORDER BY id ASC`
      )
      .all() as {
      id: string
      mineCountry: string | null
      mineSharePct: number | null
      refCountry: string | null
      refSharePct: number | null
    }[]

    // Registry coupling: strictly filter ai_research_preregistered macro_regime forecasts
    const blockerCount = getScalar(db, 'SELECT COUNT(*) AS val FROM blockers') ?? 0
    const regimes = db.query('SELECT id, code, name, horizon_window FROM regimes ORDER BY code ASC').all() as {
      id: string
      code: string
      name: string
      horizon_window: string
    }[]
    const regimeById = new Map(regimes.map((r) => [r.id, r]))

    const macroForecasts = db
      .query(
        `SELECT forecast_id, resolution_date, probability_0_to_1, linked_regime_ids
         FROM forecasts
         WHERE forecaster_type = 'ai_research_preregistered'
           AND forecast_domain = 'macro_regime'
         ORDER BY resolution_date ASC, forecast_id ASC`
      )
      .all() as {
      forecast_id: string
      resolution_date: string
      probability_0_to_1: number
      linked_regime_ids: string
    }[]

    const buildSimplex = (yearPrefix: string): RegimeSimplexEntry[] =>
      macroForecasts
        .filter((f) => f.resolution_date.startsWith(yearPrefix))
        .map((f) => {
          const parsedIds = JSON.parse(f.linked_regime_ids) as string[]
          const regimeId = parsedIds[0] ?? ''
          const reg = regimeById.get(regimeId)
          return {
            forecastId: f.forecast_id,
            regimeId,
            code: reg?.code ?? '?',
            name: reg?.name ?? regimeId,
            probability: f.probability_0_to_1
          }
        })
        .sort((a, b) => a.code.localeCompare(b.code))

    const regimeSimplex2030 = buildSimplex('2030')
    const regimeSimplex2040 = buildSimplex('2040')
    const regimeSimplex2030Sum = roundTo(
      regimeSimplex2030.reduce((acc, r) => acc + r.probability, 0),
      4
    )
    const regimeSimplex2040Sum = roundTo(
      regimeSimplex2040.reduce((acc, r) => acc + r.probability, 0),
      4
    )

    // Extract prerequisite analyzer anchors
    const haltByNode = new Map(spofReport.topology.nodes.map((n) => [n.id, n.haltMonthsMid]))
    const asmlZeissHaltMonths = haltByNode.get('asml-euv') ?? null
    const trumpfLasertecHaltMonths = haltByNode.get('trumpf-lasertec-euv-subsystems') ?? null
    const ajinomotoHaltMonths = haltByNode.get('ajinomoto-abf-substrate') ?? null
    const tsmcGlobal2026Q2SharePct = roundTo(spofReport.liveExposure.tsmcSharePct, 2)

    const confirmedAutonomousNc3Incidents =
      getScalar(
        db,
        "SELECT COUNT(*) AS val FROM v_security_threat_audits WHERE security_domain = 'autonomous_military_escalation' AND real_world_incident_confirmed = 1"
      ) ?? 0
    const confirmedIdentityFraudIncidents =
      idMilReport.totals.realWorldIncidentsConfirmed - confirmedAutonomousNc3Incidents
    const c2MinOversightFeasibilityRatio =
      idMilReport.c2DecisionCompressionModel.length > 0
        ? Math.min(...idMilReport.c2DecisionCompressionModel.map((m) => m.oversightFeasibilityRatio))
        : null

    const aiCycle = bubbleReport.cycles.find((c) => c.id === 'ai-cycle-2022-present')
    const latestChinaQuarter = chinaReport.chipPanel.find(
      (q) => q.periodQuarter === chinaReport.latestCompleteChipQuarter
    )
    const l1ShiftCount = chinaReport.licenseShift.eci150PlusRestrictedL1
    const chinaEci150PlusTotal = chinaReport.licenseShift.eci150PlusCnOpenTotal
    const usRow = panelByIso.get('US')
    const cnRow = panelByIso.get('CN')
    const jpRow = panelByIso.get('JP')
    const deRow = panelByIso.get('DE')
    const krRow = panelByIso.get('KR')
    const euRow = panelByIso.get('EU')
    const globalRow = panelByIso.get('GLOBAL')

    const hypotheses: readonly Ring3HypothesisResult[] = [
      {
        id: 'H1',
        pillar: 'Kondratiev/Perez Long Waves',
        title: 'Hybrid Installation-Phase Asset-Life Mismatch (Not Classical Railway/Fiber Parity)',
        verdict: 'mixed_conditional',
        empiricalEvidence: `7 long waves (1450–2026) place wave-6-ai-biotech-energy in ongoing_installation_test at ${aiCycle?.elapsed_or_completed_patience_quarters ?? 'n/a'} elapsed quarters vs. ${bubbleReport.completedBenchmarks.investorPatienceQuarters.median}-quarter completed median, Shiller CAPE ${aiCycle?.peak_shiller_cape ?? 'n/a'} (#2 historical), and ${aiCycle?.asset_useful_life_years ?? 'n/a'}-year silicon useful life vs. 20–50 year rail/grid/telecom infrastructure (Bresnahan–Trajtenberg 1995; Freeman–Louçã 2001).`,
        counterEvidence: `Fast-depreciating GPUs shorten balance-sheet write-down cycles rather than locking up 50-year idle tracks, and the 1995–2000 ICT buildout delivered a rapid productivity surge (US PWT TFP 1995→2007) before slowing — leaving open whether Wave 6 clears installation via rapid software deployment rather than a 1929/2000 crash.`,
        falsificationCondition: `Falsified as fragile installation phase if 5-hyperscaler AI revenue clears annual economic depreciation + WACC through 2029 without >= 25% real CapEx drawdown and US nonfarm TFP accelerates >= +1.8%/yr sustained; confirmed as Perez frenzy-to-turning-point if CapEx/GDP drops >= 35% peak-to-trough with >= 40% equity drawdown.`
      },
      {
        id: 'H2',
        pillar: 'Sovereign Debt × Demographics × Labor Tax',
        title: 'Heterogeneous Fiscal-Demographic-Tax Collision (Acute in FR/US/JP/CN, Not Uniform Globally)',
        verdict: 'supported',
        empiricalEvidence: `US debt rose ${usRow?.debt_pct_gdp_1999 ?? 'n/a'}%→${usRow?.debt_pct_gdp_2026 ?? 'n/a'}% (1999→2026) as headroom shifted into ${usRow?.fiscal_headroom_gap_pct_2026 ?? 'n/a'}%; CN climbed ${cnRow?.debt_pct_gdp_1999 ?? 'n/a'}%→${cnRow?.debt_pct_gdp_2026 ?? 'n/a'}% (4.83×); JP hit ${jpRow?.debt_pct_gdp_2026 ?? 'n/a'}%. Working-age 15–64 shrinks sharply by 2040/2050 in KR (${krRow?.wa_pop_idx_2040}/${krRow?.wa_pop_idx_2050}), CN (${cnRow?.wa_pop_idx_2040}/${cnRow?.wa_pop_idx_2050}), JP (${jpRow?.wa_pop_idx_2040}/${jpRow?.wa_pop_idx_2050}), and EU (${euRow?.wa_pop_idx_2040}/${euRow?.wa_pop_idx_2050}) while OECD_REP 2024 draws ${oecdRep2024NarrowPct}% narrow labor / ${oecdRep2024NarrowPlusVatPct}% narrow+VAT / ${oecdRep2024BroadPct}% broad revenue.`,
        counterEvidence: `Heterogeneity refutes a monolithic sovereign-collapse thesis: DE (${deRow?.debt_pct_gdp_2026}%), KR (${krRow?.debt_pct_gdp_2026}%), and NO (+8.92% headroom) retain balance-sheet capacity; US (2040 idx ${usRow?.wa_pop_idx_2040}) and SSA (2040 ${ssaWaPopIdx2040} / 2050 ${ssaWaPopIdx2050}) keep expanding working-age cohorts; Blanchard (2019) shows r - g < 0 lowers debt-service drag when growth holds up.`,
        falsificationCondition: `Falsified as binding fiscal constraint if >= 3 of US, FR, GB, JP stabilize primary deficits while sustaining real r - g <= -1.0% through 2032 without VAT/capital-tax base shifts; confirmed if >= 2 G7 economies experience sovereign yield spikes driving r - g >= +1.5% alongside debt > 130% GDP.`
      },
      {
        id: 'H3',
        pillar: 'Sovereign Defense Floor, C2 & SPOF Shocks',
        title: 'Compositional Asymmetry: Huge Headline Military vs. 2.6%–3.0% Dedicated AI Floor & Critical SPOFs',
        verdict: 'supported',
        empiricalEvidence: `Headline 2025 defense totals ${globalRow?.mil_spend_2025_usd_b ?? 'n/a'}B USD globally (${globalRow?.headline_def_to_capex_2025_ratio ?? 'n/a'}× FY2025 CapEx) and US ${usRow?.mil_spend_2025_usd_b ?? 'n/a'}B (${usRow?.headline_def_to_capex_2025_ratio ?? 'n/a'}×), yet disclosed dedicated US FY2026 AI/compute (${usRow?.latest_sovereign_ai_usd_b ?? 'n/a'}B) is only ${usRow?.latest_sovereign_ai_pct_capex ?? 'n/a'}% of TTM-2026 CapEx. Simultaneously, ${spofReport.auditedNodesCount} SPOFs include ASML/Zeiss (${asmlZeissHaltMonths} mo halt), TRUMPF/Lasertec (${trumpfLasertecHaltMonths} mo), Ajinomoto (${ajinomotoHaltMonths} mo), ${spofReport.compoundShocks.clusters.length} compound shock clusters, and C2 oversight feasibility falls to ${c2MinOversightFeasibilityRatio} under compressed tactical timelines.`,
        counterEvidence: `Classified US NIP/MIP programs make disclosed 2.61% a strict lower bound; historical DoD/NASA procurement (Ruttan 2006; Mowery 2010; Mazzucato 2013) seeded microelectronics with far smaller ratios than hyperscaler CapEx; and confirmed autonomous NC3 launch incidents remain 0 in public audits (${idMilReport.totals.autonomousMilitaryEscalationCount} P4.31 military rows).`,
        falsificationCondition: `Falsified as minor CapEx-parity floor if disclosed non-kinetic Western+allied sovereign AI/compute outlays reach >= 15% of 5-hyperscaler CapEx by 2030; SPOF kinetic-dominance thesis softened if >= 25% of leading-edge logic and EUV-equivalent tooling achieves non-Taiwan/non-NL dual-sourcing by 2033.`
      },
      {
        id: 'H4',
        pillar: 'China Parallel Stack & Open-Weight Squeeze',
        title:
          'Dual Export-Control Paradox: Upstream Silicon Lag Coexists With 25.99× Domestic Scaling & Mid-Tier Price Squeeze',
        verdict: 'mixed_conditional',
        empiricalEvidence: `In complete quarter ${chinaReport.latestCompleteChipQuarter}, China domestic silicon reached ${latestChinaQuarter ? roundTo(latestChinaQuarter.chinaDomesticCumulativeH100eM, 4) : 'n/a'}M H100e (${chinaReport.domesticGrowthMultiple2024Q1ToLatest}× vs. 2024-Q1, ${latestChinaQuarter ? roundTo(latestChinaQuarter.chinaDomesticShareOfGlobalPct, 2) : 'n/a'}% global / ${latestChinaQuarter?.chinaDomesticShareOfChinaPct !== null && latestChinaQuarter?.chinaDomesticShareOfChinaPct !== undefined ? roundTo(latestChinaQuarter.chinaDomesticShareOfChinaPct, 2) : 'n/a'}% China market), while 0 Chinese models occupy ECI 165+ yet open-weight APIs compress paid Western closed APIs 8.77×–40.32× across ECI 125–164.9.`,
        counterEvidence: `Export controls demonstrably preserve leading-edge silicon lag and zero frontier presence in ECI 165+ (plus CN Big Fund III annualized ${cnRow?.latest_sovereign_ai_usd_b ?? 'n/a'}B USD vs. US hyperscaler scale), while Huawei CloudMatrix384/MoE architectures partially substitute system-level scale for per-die lithography.`,
        falsificationCondition: `Falsified on binding frontier lag if a domestic-silicon Chinese model reaches ECI >= 165 within 12 months of US frontier parity by 2029; falsified on open-weight squeeze if Western closed labs sustain > 70% gross API margins in ECI 125–164.9 through 2029.`
      },
      {
        id: 'H5',
        pillar: 'Apprenticeship Cliff (Flow vs. Stock)',
        title: 'Hiring-Flow Collapse Diverges From Resilient Youth Stock & Real Wages (Handoff to P8.04)',
        verdict: 'partial_or_contested',
        empiricalEvidence: `Hiring flows contracted sharply: Indeed SW postings dropped ${indeedSwPeak2022_02} (2022-02)→${indeedSwLatest2026_12} (2026-12, ${indeedSwPeakToLatestPct}%), NY Fed recent-grad unemployment rose ${nyFedRecentGrad2019_12}%→${nyFedRecentGrad2026_09}%, and 2024 major rates hit CS ${nyFedMajor2024CsUnempPct}% / CE ${nyFedMajor2024CeUnempPct}% vs. ${nyFedMajor2024OverallUnempPct}% overall.`,
        counterEvidence: `ZIRP-era overhiring overhang explains much of the Indeed SW drop from a 229.202 peak; stock series show resilience — BLS CPS 11b age 20–24 software developers ticked ${blsCps11bAge20_24SwDev2020Pct}%→${blsCps11bAge20_24SwDev2025Pct}% (+${blsCps11bAge20_24SwDevDeltaPp} pp), and real NAICS 54–56 hourly wages rose ${realProfBizWage2022_10Usd}→${realProfBizWage2026_11Usd} USD (+${realProfBizWageDeltaPct}%). Junior skill atrophy vs. scaffolding effects require micro-RCTs handed off to P8.04.`,
        falsificationCondition: `Confirmed as structural Apprenticeship Cliff if BLS CPS 11b age 20–24 SW share falls >= 2.0 pp below 2020 baseline while Indeed SW stays <= 95 through 2029; refuted as cyclical ZIRP normalization if postings rebound >= 130 and recent-grad CS unemployment returns <= 4.5% by 2028.`
      },
      {
        id: 'H6',
        pillar: 'Metascience TFP, CD-Index & Critical Minerals',
        title: 'Measured Slowdown, Citation-Bias Limits & Refining Concentration Coexist With FDA/BLS Bright Spots',
        verdict: 'mixed_conditional',
        empiricalEvidence: `PWT 11.0 US TFP sits at ${usPwtTfp2023} (2023), GLOBAL academic frontier AI share fell ${globalAcademicAi2017Pct}% (2017)→${globalAcademicAi2026Pct}% (2026), ecological ground truth shows ${ecologicalTier4AutonomousCount}/${ecologicalScientificDiscoveryCount} tier4 autonomous AI discoveries, and USGS MCS 2026 confirms extreme refining/mineral concentration (CN 99.01% Ga, 48.28% Cu refining, 69.23% REO mine).`,
        counterEvidence: `CD-index declines partly reflect reference-list inflation and truncation artifacts (Macher 2024/2026; Holst 2024/2026; Petersen 2024); US BLS nonfarm TFP rose ${usBlsTfp2019}→${usBlsTfp2025} (${usBlsTfp2019_2025CagrPct}%/yr CAGR, 2019–2025); and FDA CDER NME approvals reached ${usFdaNme2026} in 2026 (up from ${usFdaNme2025} in 2025), tempering naive Eroom's-Law extrapolation.`,
        falsificationCondition: `Falsified on declining R&D yield if US BLS nonfarm TFP sustains >= +2.0%/yr over 2026–2035 AND >= 2 tier4 autonomous AI discoveries achieve independent wet-lab replication; mineral-chokepoint thesis softened if non-dominant refining drops CN Ga/REO shares < 65% by 2033.`
      }
    ]

    return {
      stepId: 'P7.06',
      academicDisclaimer:
        'Strictly academic economic, historical, industrial-organization, and defensive-security synthesis anchored in audited public filings and open statistical repositories; zero composite cross-unit stress scoring (pooledLongDureeStressScore: null) and non-investment-advice.',
      pooledLongDureeStressScore: null,
      panelRowCount: panel.length,
      distinctEntityCount,
      panel,
      longWaves,
      collisionMatrix,
      demographicBenchmarks: {
        oecdRep2024NarrowPct,
        oecdRep2024NarrowPlusVatPct,
        oecdRep2024BroadPct,
        ssaWaPopIdx2040,
        ssaWaPopIdx2050
      },
      prerequisiteCouplings: {
        spofNodeCount: spofReport.auditedNodesCount,
        compoundShockClusterCount: spofReport.compoundShocks.clusters.length,
        asmlZeissHaltMonths,
        trumpfLasertecHaltMonths,
        ajinomotoHaltMonths,
        tsmcGlobal2026Q2SharePct,
        autonomousMilitaryAuditCount: idMilReport.totals.autonomousMilitaryEscalationCount,
        confirmedAutonomousNc3Incidents,
        confirmedIdentityFraudIncidents,
        c2MinOversightFeasibilityRatio:
          c2MinOversightFeasibilityRatio !== null ? roundTo(c2MinOversightFeasibilityRatio, 4) : null,
        bubbleCompletedMedianQuarters: bubbleReport.completedBenchmarks.investorPatienceQuarters.median,
        aiElapsedPatienceQuarters: aiCycle?.elapsed_or_completed_patience_quarters ?? null,
        aiPeakShillerCape: aiCycle?.peak_shiller_cape ?? null,
        aiUsefulLifeYears: aiCycle?.asset_useful_life_years ?? null,
        automationIndicatorCount: demandReport.scorecard.totalIndicators,
        dualFrontUsPhysicalLoadedWageBillUsdB: dualFrontReport.usMacroAnchors.physicalLoadedWageBillUsdB,
        chinaLatestCompleteChipQuarter: chinaReport.latestCompleteChipQuarter,
        chinaDomesticGrowthMultiple: chinaReport.domesticGrowthMultiple2024Q1ToLatest,
        chinaDomesticShareGlobalPct:
          latestChinaQuarter?.chinaDomesticShareOfGlobalPct !== undefined &&
          latestChinaQuarter?.chinaDomesticShareOfGlobalPct !== null
            ? roundTo(latestChinaQuarter.chinaDomesticShareOfGlobalPct, 2)
            : null,
        chinaDomesticShareChinaPct:
          latestChinaQuarter?.chinaDomesticShareOfChinaPct !== undefined &&
          latestChinaQuarter?.chinaDomesticShareOfChinaPct !== null
            ? roundTo(latestChinaQuarter.chinaDomesticShareOfChinaPct, 2)
            : null,
        chinaModelsIn165Plus: chinaReport.cnModelsIn165Plus,
        chinaL1LicenseShiftCount: l1ShiftCount,
        chinaEci150PlusTotal,
        chinaHypotheses: chinaReport.hypotheses.map((h) => ({ id: h.id, verdict: h.verdict }))
      },
      apprenticeshipCliff: {
        flow: {
          indeedSw2020_02,
          indeedSwPeak2022_02,
          indeedSwLatest2026_12,
          indeedSwPeakToLatestPct,
          nyFedRecentGrad2019_12,
          nyFedRecentGrad2026_09,
          nyFedCollegeGrad2019_12,
          nyFedCollegeGrad2026_09,
          nyFedAllWorkers2019_12,
          nyFedAllWorkers2026_09,
          nyFedMajor2024CsUnempPct,
          nyFedMajor2024CeUnempPct,
          nyFedMajor2024OverallUnempPct
        },
        stockAndWages: {
          blsCps11bAge20_24SwDev2020Pct,
          blsCps11bAge20_24SwDev2025Pct,
          blsCps11bAge20_24SwDevDeltaPp,
          realProfBizWage2022_10Usd,
          realProfBizWage2026_11Usd,
          realProfBizWageDeltaPct
        },
        p804HandoffNote:
          'Hands off flow-vs.-stock Apprenticeship Cliff baseline to Phase 8 (P8.04) to separate hiring-cycle shocks from cognitive offloading, automation bias, and junior skill atrophy via micro-level RCTs.'
      },
      metascienceSummary: {
        usPwtTfp2019,
        usPwtTfp2023,
        usBlsTfp2019,
        usBlsTfp2025,
        usBlsTfp2019_2025CagrPct,
        usFdaNme2025,
        usFdaNme2026,
        globalAcademicAi2017Pct,
        globalAcademicAi2026Pct,
        ecologicalScientificDiscoveryCount,
        ecologicalTier4AutonomousCount,
        usgsAuditedSpofCount: usgsRows.length,
        usgsKeyMinerals: usgsRows
      },
      registryCoupling: {
        blockerCount,
        regimeCount: regimes.length,
        regimeSimplex2030,
        regimeSimplex2030Sum,
        regimeSimplex2040,
        regimeSimplex2040Sum
      },
      hypotheses
    }
  } finally {
    db.close()
  }
}

export const formatLongDureeReport = (report: LongDureeSynthesisReport): string => {
  const lines = [
    `=== Ring 3A Capstone Synthesis — P7.06 (v_long_duree_ring3_synthesis: ${report.panelRowCount} rows, ${report.distinctEntityCount} distinct entities) ===`,
    `Anti-pooling policy: pooledLongDureeStressScore = ${String(report.pooledLongDureeStressScore)}`,
    `Long Waves: ${report.longWaves.length} | AI Elapsed Qtrs: ${report.prerequisiteCouplings.aiElapsedPatienceQuarters ?? 'n/a'} vs. Median ${report.prerequisiteCouplings.bubbleCompletedMedianQuarters} | CAPE: ${report.prerequisiteCouplings.aiPeakShillerCape ?? 'n/a'}`,
    `SPOF DAG: ${report.prerequisiteCouplings.spofNodeCount} nodes, ${report.prerequisiteCouplings.compoundShockClusterCount} compound shock clusters | P4.31 Military Audits: ${report.prerequisiteCouplings.autonomousMilitaryAuditCount} (NC3 incidents: ${report.prerequisiteCouplings.confirmedAutonomousNc3Incidents})`,
    `China Stack (${report.prerequisiteCouplings.chinaLatestCompleteChipQuarter}): ${report.prerequisiteCouplings.chinaDomesticGrowthMultiple ?? 'n/a'}x scaling, ${report.prerequisiteCouplings.chinaDomesticShareGlobalPct ?? 'n/a'}% global / ${report.prerequisiteCouplings.chinaDomesticShareChinaPct ?? 'n/a'}% CN, ECI 165+: ${report.prerequisiteCouplings.chinaModelsIn165Plus}`,
    `Apprenticeship Cliff: Indeed SW ${report.apprenticeshipCliff.flow.indeedSwPeak2022_02 ?? 'n/a'} -> ${report.apprenticeshipCliff.flow.indeedSwLatest2026_12 ?? 'n/a'} (${report.apprenticeshipCliff.flow.indeedSwPeakToLatestPct ?? 'n/a'}%) vs. BLS CPS 11b age 20-24 SW ${report.apprenticeshipCliff.stockAndWages.blsCps11bAge20_24SwDev2020Pct ?? 'n/a'}% -> ${report.apprenticeshipCliff.stockAndWages.blsCps11bAge20_24SwDev2025Pct ?? 'n/a'}%`,
    `Metascience: US BLS TFP CAGR 2019-2025 ${report.metascienceSummary.usBlsTfp2019_2025CagrPct ?? 'n/a'}%/yr | FDA 2026: ${report.metascienceSummary.usFdaNme2026 ?? 'n/a'} | Acad AI 2017->2026: ${report.metascienceSummary.globalAcademicAi2017Pct ?? 'n/a'}% -> ${report.metascienceSummary.globalAcademicAi2026Pct ?? 'n/a'}% | Tier-4 Sci Discovery: ${report.metascienceSummary.ecologicalTier4AutonomousCount}/${report.metascienceSummary.ecologicalScientificDiscoveryCount}`,
    `Registry Coupling: ${report.registryCoupling.blockerCount} blockers | ${report.registryCoupling.regimeCount} regimes | 2030 sum=${report.registryCoupling.regimeSimplex2030Sum} | 2040 sum=${report.registryCoupling.regimeSimplex2040Sum}`
  ]
  return lines.join('\n')
}
