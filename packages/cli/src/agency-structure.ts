import type { Database } from 'bun:sqlite'
import { analyzePeopleNetwork } from './people-network.ts'
import { analyzeStanceShifts } from './stance-shifts.ts'

export type CausalRegime =
  | 'path_dependent_high_agency_lock_in'
  | 'counter_equilibrium_governance_shape_agency'
  | 'symmetric_structural_convergence'
  | 'non_western_parallel_structural_convergence'

export interface OrgOpennessRow {
  readonly orgId: string
  readonly totalModels: number
  readonly openWeightModels: number
  readonly openWeightSharePct: number
}

export interface ChipQuarterSnapshot {
  readonly periodQuarter: string
  readonly cumulativeH100EqMillions: number
  readonly nvidiaCumulativeH100EqMillions: number
  readonly nvidiaH100EqSharePct: number
  readonly cumulativePricedCapexUsdB: number
}

export interface SpofSummaryRow {
  readonly id: string
  readonly dominantGeography: string
  readonly topCountryConcentrationPct: number
  readonly leadTimeToDiversifyYears: number
  readonly estimatedGlobalHaltMonthsIfFailed: number
}

export interface DealTypeRollup {
  readonly dealType: string
  readonly count: number
  readonly commitmentSumUsdB: number
}

export interface FinancialParentSnapshot {
  readonly orgId: string
  readonly fiscalPeriod: string
  readonly periodEndDate: string
  readonly capexUsdB: number | null
  readonly freeCashFlowUsdB: number | null
  readonly stockBasedCompensationUsdB: number | null
  readonly sbcAdjustedFcfUsdB: number | null
  readonly note: string | null
}

export interface RobotPlatformRealityRow {
  readonly id: string
  readonly name: string
  readonly orgId: string
  readonly verifiedAnnualShipmentsUnits: number | null
}

export interface StratumSummary {
  readonly stratumId: string
  readonly label: string
  readonly figureCount: number
  readonly avgRelDegree: number
  readonly totalSchismOrLitigationEdges: number
  readonly totalCapitalOrSpofEdges: number
  readonly shiftTotal: number
  readonly shiftConsistent: number
  readonly shiftEvolvedOpenly: number
  readonly shiftReversed: number
  readonly reversedSharePct: number
  readonly consistentSharePct: number
}

export interface CounterfactualCaseStudy {
  readonly caseId:
    | 'cuda_bet'
    | 'tsmc_pure_play'
    | 'deepseek_open_weight'
    | 'anthropic_rsp_ltbt'
    | 'hyperscaler_capex_acquihire_convergence'
    | 'frontier_safety_framework_convergence'
    | 'humanoid_moravec_spof_convergence'
    | 'china_parallel_frontier_convergence'
  readonly title: string
  readonly causalRegime: CausalRegime
  readonly keyFigures: readonly string[]
  readonly keyOrgs: readonly string[]
  readonly liveMetrics: readonly string[]
  readonly observedOutcome: string
  readonly credibleCounterfactual: string
  readonly structuralConstraint: string
  readonly falsificationCondition: string
}

export interface BlockerSeveritySummary {
  readonly totalBlockers: number
  readonly bySeverity: Readonly<Record<string, number>>
  readonly blockers: readonly {
    readonly id: string
    readonly order: number
    readonly name: string
    readonly severity: number
  }[]
}

export interface RegimeForecastRow {
  readonly regimeId: string
  readonly name: string
  readonly p2030: number | null
  readonly p2030Low: number | null
  readonly p2030High: number | null
  readonly p2040: number | null
  readonly p2040Low: number | null
  readonly p2040High: number | null
}

export interface AgencyStructureHypothesis {
  readonly id: 'H1' | 'H2' | 'H3' | 'H4'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface AgencyStructureReport {
  readonly generatedAt: string
  readonly stepId: 'P6.06'
  readonly pooledAgencyVsStructureScore: null
  readonly methodologyNote: string
  readonly globalCounts: {
    readonly figures: number
    readonly panelRows: number
    readonly relationships: number
    readonly stanceShifts: number
    readonly orgs: number
    readonly sources: number
    readonly mechanisms: number
    readonly blockers: number
    readonly regimes: number
    readonly forecasts: number
  }
  readonly ring1aOpennessByOrg: readonly OrgOpennessRow[]
  readonly ring2SiliconAndSpof: {
    readonly latestCompleteQuarter: ChipQuarterSnapshot | null
    readonly partialLatestQuarter: ChipQuarterSnapshot | null
    readonly keySpofs: readonly SpofSummaryRow[]
  }
  readonly ring2CapitalAndSpv: {
    readonly totalDeals: number
    readonly byDealType: readonly DealTypeRollup[]
    readonly financialParents: readonly FinancialParentSnapshot[]
    readonly umbrellaNote: string
  }
  readonly ring2bRoboticsReality: readonly RobotPlatformRealityRow[]
  readonly ring3bStrata: {
    readonly academicVsCommercial: readonly StratumSummary[]
    readonly chinaControlVsWesternGiant: readonly StratumSummary[]
    readonly byCohort: readonly StratumSummary[]
  }
  readonly networkSummary: {
    readonly connectedNodes: number
    readonly totalNodes: number
    readonly giantComponentSize: number
    readonly giantComponentShareOfConnectedPct: number
    readonly top5BetweennessSharePct: number
    readonly recoupledWithin1HopCount: number
    readonly distinctSplinterCount: number
    readonly chinaInGiantCount: number
    readonly chinaCrossWestEdgeCount: number
  }
  readonly stanceSummary: {
    readonly shiftCount: number
    readonly distinctFiguresCovered: number
    readonly consistent: number
    readonly evolvedOpenly: number
    readonly reversedOrDiverged: number
    readonly claimAuditsReversedInflated: number
    readonly claimAuditsReversedTotal: number
    readonly claimAuditsConsistentInflated: number
    readonly claimAuditsConsistentTotal: number
  }
  readonly counterfactualCases: readonly CounterfactualCaseStudy[]
  readonly ring4BlockersAndRegimes: {
    readonly blockers: BlockerSeveritySummary
    readonly regimes: readonly RegimeForecastRow[]
  }
  readonly hypothesisTests: readonly AgencyStructureHypothesis[]
}

interface PanelRow {
  readonly figure_id: string
  readonly cohorts: string
  readonly primary_org_id: string
  readonly primary_org_type: string | null
  readonly rel_total_degree: number
  readonly schism_or_litigation_edge_count: number
  readonly capital_or_spof_edge_count: number
  readonly shift_total: number
  readonly shift_consistent: number
  readonly shift_evolved_openly: number
  readonly shift_reversed: number
  readonly org_models_total: number
  readonly org_open_weight_models: number
  readonly org_claim_audits: number
  readonly org_inflated_or_falsified_claims: number
  readonly org_structured_deals: number
  readonly org_structured_deals_usd_b: number
  readonly org_latest_fiscal_period: string | null
  readonly org_latest_capex_usd_b: number | null
  readonly org_latest_sbc_adj_fcf_usd_b: number | null
  readonly org_verified_robot_shipments_max: number | null
}

const TARGET_OPENNESS_ORGS = [
  'google-deepmind',
  'openai',
  'meta-ai',
  'alibaba-qwen',
  'anthropic',
  'mistral-ai',
  'nvidia',
  'deepseek',
  'xai'
] as const

const TARGET_KEY_SPOFS = [
  'asml-euv',
  'tsmc-advanced-node',
  'hbm-memory',
  'ajinomoto-abf-substrate',
  'ndfeb-rare-earth-magnets',
  'dexterous-tactile-hands',
  'precision-robot-actuators'
] as const

const TARGET_FINANCIAL_PARENTS = [
  'alphabet',
  'amazon',
  'asml',
  'meta-ai',
  'microsoft',
  'nvidia',
  'oracle',
  'tsmc'
] as const

const TARGET_ROBOT_PLATFORMS = [
  'amazon-proteus-amr',
  'fanuc-industrial-6axis-ref',
  'agibot-a2',
  'unitree-g1',
  'tesla-optimus-gen3',
  'figure-02',
  'agility-digit',
  '1x-neo',
  'boston-dynamics-atlas-electric'
] as const

const ACADEMIC_SAFETY_COHORTS = new Set<string>(['foundational_scientist', 'policy_safety_architect'])
const ACADEMIC_SAFETY_ORG_TYPES = new Set<string>([
  'academic',
  'eval_org',
  'sovereign',
  'nonprofit',
  'industry_consortium'
])
const CHINA_CONTROL_IDS = new Set<string>(['liang-wenfeng', 'wang-xingxing', 'peng-zhihui', 'ren-zhengfei'])
const FOCUS_COHORTS = [
  'hardware_spof_steward',
  'frontier_ai_leader',
  'hyperscaler_allocator',
  'robotics_leader'
] as const

const REGIME_FORECAST_KEY: Readonly<Record<string, { readonly r2030: string; readonly r2040: string }>> = {
  'regime-a-fast-rsi': { r2030: 'fcst-pre-regime-a-2030', r2040: 'fcst-pre-regime-a-2040' },
  'regime-b-jagged-tool-ai': { r2030: 'fcst-pre-regime-b-2030', r2040: 'fcst-pre-regime-b-2040' },
  'regime-c-multi-wave-scurves': { r2030: 'fcst-pre-regime-c-2030', r2040: 'fcst-pre-regime-c-2040' },
  'regime-d-physical-institutional-saturation': { r2030: 'fcst-pre-regime-d-2030', r2040: 'fcst-pre-regime-d-2040' },
  'regime-e-bubble-reset-digestion': { r2030: 'fcst-pre-regime-e-2030', r2040: 'fcst-pre-regime-e-2040' }
}

const round = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const hasTable = (db: Database, name: string): boolean => {
  const row = db
    .query("SELECT 1 AS ok FROM sqlite_master WHERE type IN ('table', 'view') AND name = ? LIMIT 1")
    .get(name) as { ok: number } | null
  return row?.ok === 1
}

const countRows = (db: Database, name: string): number => {
  if (!hasTable(db, name)) return 0
  const row = db.query(`SELECT COUNT(*) AS cnt FROM "${name}"`).get() as { cnt: number } | null
  return row?.cnt ?? 0
}

const parseStringArray = (raw: string | null | undefined): string[] => {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

const isAcademicAndPublicSafety = (cohorts: readonly string[], orgType: string | null): boolean => {
  if (cohorts.length === 0 || !orgType) return false
  return cohorts.every((c) => ACADEMIC_SAFETY_COHORTS.has(c)) && ACADEMIC_SAFETY_ORG_TYPES.has(orgType)
}

const summarizeStratum = (stratumId: string, label: string, rows: readonly PanelRow[]): StratumSummary => {
  const n = rows.length
  const totalDeg = rows.reduce((acc, r) => acc + r.rel_total_degree, 0)
  const schism = rows.reduce((acc, r) => acc + r.schism_or_litigation_edge_count, 0)
  const capSpof = rows.reduce((acc, r) => acc + r.capital_or_spof_edge_count, 0)
  const sTot = rows.reduce((acc, r) => acc + r.shift_total, 0)
  const sCon = rows.reduce((acc, r) => acc + r.shift_consistent, 0)
  const sEvo = rows.reduce((acc, r) => acc + r.shift_evolved_openly, 0)
  const sRev = rows.reduce((acc, r) => acc + r.shift_reversed, 0)
  return {
    stratumId,
    label,
    figureCount: n,
    avgRelDegree: n > 0 ? round(totalDeg / n, 2) : 0,
    totalSchismOrLitigationEdges: schism,
    totalCapitalOrSpofEdges: capSpof,
    shiftTotal: sTot,
    shiftConsistent: sCon,
    shiftEvolvedOpenly: sEvo,
    shiftReversed: sRev,
    reversedSharePct: sTot > 0 ? round((sRev / sTot) * 100, 1) : 0,
    consistentSharePct: sTot > 0 ? round((sCon / sTot) * 100, 1) : 0
  }
}

const formatSignedUsdB = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return 'n/a'
  return `${val >= 0 ? '+' : '-'}$${Math.abs(val).toFixed(2)}B`
}

/**
 * Deterministic Ring 3B (P6.06) capstone synthesis analyzer testing
 * *Coupled Timing-and-Shape Agency vs. Binding Physical-Capital Envelope*
 * across Rings 1A, 2, 2B, 3B, and 4 with `pooledAgencyVsStructureScore: null`
 * (zero subjective composite scalar scoring).
 */
export const analyzeAgencyStructure = (db: Database): AgencyStructureReport => {
  const panelRows = hasTable(db, 'v_figure_agency_structure_panel')
    ? (db.query('SELECT * FROM v_figure_agency_structure_panel ORDER BY figure_id ASC').all() as PanelRow[])
    : []

  const globalCounts = {
    figures: countRows(db, 'key_figures'),
    panelRows: panelRows.length,
    relationships: countRows(db, 'figure_relationships'),
    stanceShifts: countRows(db, 'figure_stance_shifts'),
    orgs: countRows(db, 'orgs'),
    sources: countRows(db, 'sources'),
    mechanisms: countRows(db, 'cross_ring_mechanisms'),
    blockers: countRows(db, 'blockers'),
    regimes: countRows(db, 'regimes'),
    forecasts: countRows(db, 'forecasts')
  }

  // Ring 1A openness across models U models_tier2
  const opennessMap = new Map<string, OrgOpennessRow>()
  if (hasTable(db, 'models') || hasTable(db, 'models_tier2')) {
    const parts: string[] = []
    if (hasTable(db, 'models')) parts.push('SELECT id, org_id, openness_level FROM models')
    if (hasTable(db, 'models_tier2')) parts.push('SELECT id, org_id, openness_level FROM models_tier2')
    const placeholders = TARGET_OPENNESS_ORGS.map(() => '?').join(', ')
    const rows = db
      .query(
        `WITH all_m AS (${parts.join(' UNION ALL ')})
         SELECT org_id,
                COUNT(*) AS total,
                SUM(CASE WHEN openness_level LIKE 'L1%' OR openness_level LIKE 'L2%' OR openness_level LIKE 'L3%' OR openness_level LIKE 'L4%' THEN 1 ELSE 0 END) AS open_cnt
         FROM all_m
         WHERE org_id IN (${placeholders})
         GROUP BY org_id`
      )
      .all(...TARGET_OPENNESS_ORGS) as { org_id: string; total: number; open_cnt: number }[]
    for (const r of rows) {
      opennessMap.set(r.org_id, {
        orgId: r.org_id,
        totalModels: r.total,
        openWeightModels: r.open_cnt,
        openWeightSharePct: r.total > 0 ? round((r.open_cnt / r.total) * 100, 1) : 0
      })
    }
  }
  const ring1aOpennessByOrg: OrgOpennessRow[] = TARGET_OPENNESS_ORGS.map(
    (orgId) =>
      opennessMap.get(orgId) ?? {
        orgId,
        totalModels: 0,
        openWeightModels: 0,
        openWeightSharePct: 0
      }
  ).sort((a, b) => b.totalModels - a.totalModels || a.orgId.localeCompare(b.orgId))

  // Ring 2 chip supply (explicitly separating partial 100% latest quarter from latest complete multi-vendor quarter)
  let latestCompleteQuarter: ChipQuarterSnapshot | null = null
  let partialLatestQuarter: ChipQuarterSnapshot | null = null
  if (hasTable(db, 'v_chip_supply_quarterly')) {
    const qRows = db
      .query(
        `SELECT period_quarter, cumulative_h100_eq_millions, nvidia_cumulative_h100_eq_millions,
                nvidia_h100_eq_share_pct, cumulative_priced_capex_usd_b
         FROM v_chip_supply_quarterly
         ORDER BY period_quarter DESC
         LIMIT 8`
      )
      .all() as {
      period_quarter: string
      cumulative_h100_eq_millions: number
      nvidia_cumulative_h100_eq_millions: number
      nvidia_h100_eq_share_pct: number
      cumulative_priced_capex_usd_b: number
    }[]
    const toSnap = (r: (typeof qRows)[number]): ChipQuarterSnapshot => ({
      periodQuarter: r.period_quarter,
      cumulativeH100EqMillions: round(r.cumulative_h100_eq_millions, 4),
      nvidiaCumulativeH100EqMillions: round(r.nvidia_cumulative_h100_eq_millions, 4),
      nvidiaH100EqSharePct: round(r.nvidia_h100_eq_share_pct, 2),
      cumulativePricedCapexUsdB: round(r.cumulative_priced_capex_usd_b, 2)
    })
    const top = qRows[0]
    const complete = qRows.find((r) => r.nvidia_h100_eq_share_pct < 100)
    if (top && complete && top.period_quarter !== complete.period_quarter) {
      partialLatestQuarter = toSnap(top)
      latestCompleteQuarter = toSnap(complete)
    } else if (complete) {
      latestCompleteQuarter = toSnap(complete)
    } else if (top) {
      latestCompleteQuarter = toSnap(top)
    }
  }

  // Ring 2 key SPOFs
  const keySpofs: SpofSummaryRow[] = []
  if (hasTable(db, 'supply_chokepoints')) {
    const placeholders = TARGET_KEY_SPOFS.map(() => '?').join(', ')
    const rows = db
      .query(
        `SELECT id, dominant_geography, top_country_concentration_pct, lead_time_to_diversify_years,
                estimated_global_halt_months_if_failed
         FROM supply_chokepoints
         WHERE id IN (${placeholders})
         ORDER BY id ASC`
      )
      .all(...TARGET_KEY_SPOFS) as {
      id: string
      dominant_geography: string
      top_country_concentration_pct: number
      lead_time_to_diversify_years: number
      estimated_global_halt_months_if_failed: number
    }[]
    for (const r of rows) {
      keySpofs.push({
        id: r.id,
        dominantGeography: r.dominant_geography,
        topCountryConcentrationPct: r.top_country_concentration_pct,
        leadTimeToDiversifyYears: r.lead_time_to_diversify_years,
        estimatedGlobalHaltMonthsIfFailed: r.estimated_global_halt_months_if_failed
      })
    }
  }

  // Ring 2 structured deals & financial parents (non-double-counted: alphabet holds google-deepmind financials)
  const byDealType: DealTypeRollup[] = []
  let totalDeals = 0
  if (hasTable(db, 'structured_financing_deals')) {
    const rows = db
      .query(
        `SELECT deal_type, COUNT(*) AS cnt, ROUND(COALESCE(SUM(principal_or_commitment_usd_b), 0), 2) AS sum_usd_b
         FROM structured_financing_deals
         GROUP BY deal_type
         ORDER BY cnt DESC, deal_type ASC`
      )
      .all() as { deal_type: string; cnt: number; sum_usd_b: number }[]
    for (const r of rows) {
      totalDeals += r.cnt
      byDealType.push({
        dealType: r.deal_type,
        count: r.cnt,
        commitmentSumUsdB: r.sum_usd_b
      })
    }
  }

  const financialParentMap = new Map<string, FinancialParentSnapshot>()
  if (hasTable(db, 'v_governance_forensics_sbc')) {
    const placeholders = TARGET_FINANCIAL_PARENTS.map(() => '?').join(', ')
    const rows = db
      .query(
        `SELECT org_id, fiscal_period, period_end_date, capex_usd_b, free_cash_flow_usd_b,
                stock_based_compensation_usd_b, sbc_adjusted_fcf_usd_b
         FROM v_governance_forensics_sbc
         WHERE org_id IN (${placeholders})
         ORDER BY org_id ASC, period_end_date DESC, CASE WHEN period_kind = 'quarterly' THEN 0 ELSE 1 END ASC`
      )
      .all(...TARGET_FINANCIAL_PARENTS) as {
      org_id: string
      fiscal_period: string
      period_end_date: string
      capex_usd_b: number | null
      free_cash_flow_usd_b: number | null
      stock_based_compensation_usd_b: number | null
      sbc_adjusted_fcf_usd_b: number | null
    }[]
    for (const r of rows) {
      if (!financialParentMap.has(r.org_id)) {
        financialParentMap.set(r.org_id, {
          orgId: r.org_id,
          fiscalPeriod: r.fiscal_period,
          periodEndDate: r.period_end_date,
          capexUsdB: r.capex_usd_b,
          freeCashFlowUsdB: r.free_cash_flow_usd_b,
          stockBasedCompensationUsdB: r.stock_based_compensation_usd_b,
          sbcAdjustedFcfUsdB: r.sbc_adjusted_fcf_usd_b,
          note: r.org_id === 'alphabet' ? 'Financial parent covering google-deepmind (counted once).' : null
        })
      }
    }
  }
  const financialParents = TARGET_FINANCIAL_PARENTS.map((id) => financialParentMap.get(id)).filter(
    (x): x is FinancialParentSnapshot => x !== undefined
  )

  // Ring 2B robotics reality
  const ring2bRoboticsReality: RobotPlatformRealityRow[] = []
  if (hasTable(db, 'robot_platforms')) {
    const placeholders = TARGET_ROBOT_PLATFORMS.map(() => '?').join(', ')
    const rows = db
      .query(
        `SELECT id, name, org_id, verified_annual_shipments_units
         FROM robot_platforms
         WHERE id IN (${placeholders})
         ORDER BY verified_annual_shipments_units DESC NULLS LAST, id ASC`
      )
      .all(...TARGET_ROBOT_PLATFORMS) as {
      id: string
      name: string
      org_id: string
      verified_annual_shipments_units: number | null
    }[]
    for (const r of rows) {
      ring2bRoboticsReality.push({
        id: r.id,
        name: r.name,
        orgId: r.org_id,
        verifiedAnnualShipmentsUnits: r.verified_annual_shipments_units
      })
    }
  }

  // Ring 3B network & stance-shifts couplings
  let giantSet = new Set<string>()
  let networkSummary: AgencyStructureReport['networkSummary'] = {
    connectedNodes: 0,
    totalNodes: globalCounts.figures,
    giantComponentSize: 0,
    giantComponentShareOfConnectedPct: 0,
    top5BetweennessSharePct: 0,
    recoupledWithin1HopCount: 0,
    distinctSplinterCount: 0,
    chinaInGiantCount: 0,
    chinaCrossWestEdgeCount: 0
  }
  if (hasTable(db, 'v_figure_relationships') && hasTable(db, 'key_figures')) {
    const net = analyzePeopleNetwork(db)
    const giantComp = net.weaklyConnectedComponents[0]
    giantSet = new Set(giantComp?.nodeIds ?? [])
    networkSummary = {
      connectedNodes: net.connectedNodeCount,
      totalNodes: net.nodeCount,
      giantComponentSize: giantComp?.size ?? 0,
      giantComponentShareOfConnectedPct: giantComp?.shareOfConnectedNodesPct ?? 0,
      top5BetweennessSharePct: net.top5BetweennessSharePct,
      recoupledWithin1HopCount: net.reconsolidationMetrics.recoupledWithin1HopCount,
      distinctSplinterCount: net.reconsolidationMetrics.distinctSplinterOrChallengedIds.length,
      chinaInGiantCount: net.chinaControlMetrics.inGiantComponentIds.length,
      chinaCrossWestEdgeCount: net.chinaControlMetrics.crossWestEdgeCount
    }
  }

  let stanceSummary: AgencyStructureReport['stanceSummary'] = {
    shiftCount: 0,
    distinctFiguresCovered: 0,
    consistent: 0,
    evolvedOpenly: 0,
    reversedOrDiverged: 0,
    claimAuditsReversedInflated: 0,
    claimAuditsReversedTotal: 0,
    claimAuditsConsistentInflated: 0,
    claimAuditsConsistentTotal: 0
  }
  if (hasTable(db, 'v_figure_stance_shifts') && hasTable(db, 'key_figures')) {
    const st = analyzeStanceShifts(db)
    const [revClaims, conClaims] = st.crossRingCouplings.claimAudits
    stanceSummary = {
      shiftCount: st.shiftCount,
      distinctFiguresCovered: st.distinctFiguresCovered,
      consistent: st.byAlignment.consistent,
      evolvedOpenly: st.byAlignment.evolved_openly,
      reversedOrDiverged: st.byAlignment.reversed_or_diverged,
      claimAuditsReversedInflated: revClaims.inflated_or_cherrypicked + revClaims.falsified,
      claimAuditsReversedTotal: revClaims.totalClaims,
      claimAuditsConsistentInflated: conClaims.inflated_or_cherrypicked + conClaims.falsified,
      claimAuditsConsistentTotal: conClaims.totalClaims
    }
  }

  // Observable-attribute strata across panel rows
  const acadRows = panelRows.filter((r) => isAcademicAndPublicSafety(parseStringArray(r.cohorts), r.primary_org_type))
  const commRows = panelRows.filter((r) => !isAcademicAndPublicSafety(parseStringArray(r.cohorts), r.primary_org_type))
  const chinaRows = panelRows.filter((r) => CHINA_CONTROL_IDS.has(r.figure_id))
  const westGiantRows = panelRows.filter((r) => !CHINA_CONTROL_IDS.has(r.figure_id) && giantSet.has(r.figure_id))

  const ring3bStrata: AgencyStructureReport['ring3bStrata'] = {
    academicVsCommercial: [
      summarizeStratum('academic_and_public_safety', 'Academic & Public-Safety Figures', acadRows),
      summarizeStratum('commercial_capital_and_hardware', 'Commercial, Capital & Hardware Figures', commRows)
    ],
    chinaControlVsWesternGiant: [
      summarizeStratum('china_open_weight_control', 'China Parallel / Open-Weight Control', chinaRows),
      summarizeStratum('western_giant_component', 'Western Giant Component Members', westGiantRows)
    ],
    byCohort: FOCUS_COHORTS.map((cohort) =>
      summarizeStratum(
        cohort,
        cohort,
        panelRows.filter((r) => parseStringArray(r.cohorts).includes(cohort))
      )
    )
  }

  // Ring 4 blockers & regimes read-only
  const blockersList: BlockerSeveritySummary['blockers'][number][] = []
  const bySeverity: Record<string, number> = {}
  if (hasTable(db, 'blockers')) {
    const bRows = db
      .query('SELECT id, "order" AS ord, name, current_severity_1_5 FROM blockers ORDER BY "order" ASC')
      .all() as { id: string; ord: number; name: string; current_severity_1_5: number }[]
    for (const b of bRows) {
      const k = `sev_${b.current_severity_1_5}`
      bySeverity[k] = (bySeverity[k] ?? 0) + 1
      blockersList.push({ id: b.id, order: b.ord, name: b.name, severity: b.current_severity_1_5 })
    }
  }

  const forecastById = new Map<string, { p: number; low: number | null; high: number | null }>()
  if (hasTable(db, 'v_forecast_scorecard')) {
    const fRows = db
      .query(
        `SELECT forecast_id, probability_0_to_1, probability_low_0_to_1, probability_high_0_to_1
         FROM v_forecast_scorecard
         WHERE forecast_domain = 'macro_regime' AND forecaster_type = 'ai_research_preregistered'`
      )
      .all() as {
      forecast_id: string
      probability_0_to_1: number
      probability_low_0_to_1: number | null
      probability_high_0_to_1: number | null
    }[]
    for (const r of fRows) {
      forecastById.set(r.forecast_id, {
        p: r.probability_0_to_1,
        low: r.probability_low_0_to_1,
        high: r.probability_high_0_to_1
      })
    }
  }

  const regimes: RegimeForecastRow[] = []
  if (hasTable(db, 'regimes')) {
    const rRows = db.query('SELECT id, name FROM regimes ORDER BY id ASC').all() as { id: string; name: string }[]
    for (const r of rRows) {
      const keys = REGIME_FORECAST_KEY[r.id]
      const f30 = keys ? forecastById.get(keys.r2030) : undefined
      const f40 = keys ? forecastById.get(keys.r2040) : undefined
      regimes.push({
        regimeId: r.id,
        name: r.name,
        p2030: f30?.p ?? null,
        p2030Low: f30?.low ?? null,
        p2030High: f30?.high ?? null,
        p2040: f40?.p ?? null,
        p2040Low: f40?.low ?? null,
        p2040High: f40?.high ?? null
      })
    }
  }

  // Pull live case-specific anchors cleanly
  const openMap = new Map(ring1aOpennessByOrg.map((r) => [r.orgId, r]))
  const finMap = new Map(financialParents.map((r) => [r.orgId, r]))
  const robMap = new Map(ring2bRoboticsReality.map((r) => [r.id, r]))
  const spofMap = new Map(keySpofs.map((r) => [r.id, r]))
  const panelById = new Map(panelRows.map((r) => [r.figure_id, r]))
  const acadStratum = ring3bStrata.academicVsCommercial[0]
  const commStratum = ring3bStrata.academicVsCommercial[1]
  const chinaStratum = ring3bStrata.chinaControlVsWesternGiant[0]

  const nvdaFin = finMap.get('nvidia')
  const tsmcFin = finMap.get('tsmc')
  const amznFin = finMap.get('amazon')
  const googlFin = finMap.get('alphabet')
  const metaFin = finMap.get('meta-ai')
  const orclFin = finMap.get('oracle')
  const dsOpen = openMap.get('deepseek')
  const antOpen = openMap.get('anthropic')
  const qwenOpen = openMap.get('alibaba-qwen')
  const nvdaOpen = openMap.get('nvidia')
  const ndfeb = spofMap.get('ndfeb-rare-earth-magnets')
  const tsmcSpof = spofMap.get('tsmc-advanced-node')

  const qStr = latestCompleteQuarter
    ? `${latestCompleteQuarter.periodQuarter}: ${latestCompleteQuarter.cumulativeH100EqMillions.toFixed(2)}M cum H100-eq, NVIDIA ${latestCompleteQuarter.nvidiaH100EqSharePct.toFixed(2)}% ($${latestCompleteQuarter.cumulativePricedCapexUsdB.toFixed(2)}B cum priced CapEx)`
    : 'chip supply panel unavailable'

  const counterfactualCases: readonly CounterfactualCaseStudy[] = [
    {
      caseId: 'cuda_bet',
      title: 'NVIDIA CUDA Unified GPU-Computing Bet (2006–2026)',
      causalRegime: 'path_dependent_high_agency_lock_in',
      keyFigures: ['jensen-huang'],
      keyOrgs: ['nvidia'],
      liveMetrics: [
        qStr,
        `nvidia ${nvdaFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(nvdaFin?.sbcAdjustedFcfUsdB)}`,
        `nvidia open-weight models: ${nvdaOpen?.openWeightModels ?? 0}/${nvdaOpen?.totalModels ?? 0} (${nvdaOpen?.openWeightSharePct ?? 0}%)`,
        `jensen-huang panel rel_degree=${panelById.get('jensen-huang')?.rel_total_degree ?? 0}`
      ],
      observedOutcome:
        'NVIDIA funded general-purpose parallel programming (CUDA, 2006) across years of negative near-term margin contribution before AlexNet (2012) triggered demand, creating durable software-stack lock-in and commanding dominant AI accelerator share.',
      credibleCounterfactual:
        'Without founder-controlled long-horizon persistence during 2006–2011 wall-street margin scrutiny, GPGPU adoption would likely have arrived later via fragmented Khronos/OpenCL or academic Brook-style toolchains, altering ecosystem timing and competitive margin split.',
      structuralConstraint:
        'Once deep-learning scaling laws kicked in (post-2012/2017), accelerator demand became bound by TSMC leading-node capacity, HBM bandwidth, and CoWoS packaging regardless of software vendor.',
      falsificationCondition:
        'Weakened if non-CUDA custom ASICs/open compilers drop NVIDIA share of cumulative frontier H100-eq shipments below 50% while sustaining comparable developer adoption before 2030.'
    },
    {
      caseId: 'tsmc_pure_play',
      title: 'TSMC Pure-Play Foundry Trust Architecture (1987–2026)',
      causalRegime: 'path_dependent_high_agency_lock_in',
      keyFigures: ['morris-chang', 'cc-wei'],
      keyOrgs: ['tsmc'],
      liveMetrics: [
        `tsmc ${tsmcFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(tsmcFin?.sbcAdjustedFcfUsdB)}`,
        `tsmc-advanced-node concentration: ${tsmcSpof?.topCountryConcentrationPct ?? 'n/a'}%, halt=${tsmcSpof?.estimatedGlobalHaltMonthsIfFailed ?? 'n/a'} mo`,
        `cc-wei panel rel_degree=${panelById.get('cc-wei')?.rel_total_degree ?? 0}`
      ],
      observedOutcome:
        'Morris Chang codified a structural non-competition covenant (never designing competing chips) that unlocked fabless trust across Apple, NVIDIA, AMD, and hyperscaler custom silicon, consolidating leading-edge logic fabrication in Taiwan.',
      credibleCounterfactual:
        'Had Taiwan pursued an IDM national champion model resembling Korea/Japan in the 1980s, competing fabless designers would have faced acute IP-conflict risks, slowing specialization between design and advanced process nodes.',
      structuralConstraint:
        'Extreme EUV lithography capex and yield learning-curve economies of scale push leading-edge logic toward natural monopoly regardless of founder identity, concentrating geographic SPOF risk inside Taiwan.',
      falsificationCondition:
        'Weakened if non-Taiwanese leading-edge fabs (US/EU/JP) capture >= 30% of sub-2nm AI accelerator wafers at competitive yields without a pure-play non-competition split by 2030.'
    },
    {
      caseId: 'deepseek_open_weight',
      title: 'DeepSeek Self-Funded Research Culture & Permissive Open Weights',
      causalRegime: 'counter_equilibrium_governance_shape_agency',
      keyFigures: ['liang-wenfeng'],
      keyOrgs: ['deepseek'],
      liveMetrics: [
        `deepseek open-weight share: ${dsOpen?.openWeightModels ?? 0}/${dsOpen?.totalModels ?? 0} (${dsOpen?.openWeightSharePct ?? 0}%)`,
        `china control in Western giant component: ${networkSummary.chinaInGiantCount}/4 (cross-West edges=${networkSummary.chinaCrossWestEdgeCount})`,
        `china control stance consistency: ${chinaStratum?.shiftConsistent ?? 0}/${chinaStratum?.shiftTotal ?? 0}`
      ],
      observedOutcome:
        'Backed by High-Flyer quantitative trading cash flows rather than Western VC/hyperscaler cloud credits, DeepSeek retained full permissive open-weight distribution across all tracked releases and operated outside Western mentor-graph ties.',
      credibleCounterfactual:
        'Under typical venture-backed cloud-credit covenants, frontier efficiency breakthroughs (MLA, MoE, FP8/RLVR) would have been retained behind closed APIs to defend gross margins and satisfy investor payback timelines.',
      structuralConstraint:
        'Western export controls restricted compute supply while Transformer + RLVR scaling laws drove convergence onto the exact same mathematical paradigm as US closed labs.',
      falsificationCondition:
        'Falsified as a governance-shape counter-equilibrium if DeepSeek shifts flagship frontier models behind proprietary closed APIs with < 50% open-weight share before 2030.'
    },
    {
      caseId: 'anthropic_rsp_ltbt',
      title: 'Anthropic PBC + Long-Term Benefit Trust Governance & RSP Split',
      causalRegime: 'counter_equilibrium_governance_shape_agency',
      keyFigures: ['dario-amodei', 'daniela-amodei'],
      keyOrgs: ['anthropic'],
      liveMetrics: [
        `anthropic open-weight share: ${antOpen?.openWeightModels ?? 0}/${antOpen?.totalModels ?? 0} (${antOpen?.openWeightSharePct ?? 0}%)`,
        `dario-amodei panel schism/lit edges=${panelById.get('dario-amodei')?.schism_or_litigation_edge_count ?? 0}`,
        `1-hop CapEx/SPOF reconsolidation across splinter principals: ${networkSummary.recoupledWithin1HopCount}/${networkSummary.distinctSplinterCount}`
      ],
      observedOutcome:
        'Splitting from OpenAI produced a distinct corporate charter (Delaware PBC + Long-Term Benefit Trust) and early formal Responsible Scaling Policy (RSP) commitments, alongside 0% open-weight model releases.',
      credibleCounterfactual:
        'Without the 2020–2021 leadership departure, frontier safety-evaluation governance norms (RSP/ASL frameworks) would likely have lacked an independent multi-billion-dollar commercial peer competing on safety posture.',
      structuralConstraint:
        'Despite legal separation, Anthropic re-coupled within 1 hop to hyperscaler cloud/equity sponsors (Amazon, Google) and revised RSP commitments conditionally when competitive capability thresholds compressed.',
      falsificationCondition:
        'Weakened as durable governance-shape agency if Anthropic dissolves its LTBT veto structure or eliminates pre-deployment third-party evaluations before 2030.'
    },
    {
      caseId: 'hyperscaler_capex_acquihire_convergence',
      title: 'Hyperscaler CapEx Drawdown, SBC-FCF & Reverse-Acquihire Convergence',
      causalRegime: 'symmetric_structural_convergence',
      keyFigures: ['satya-nadella', 'sundar-pichai', 'andy-jassy', 'mark-zuckerberg', 'larry-ellison'],
      keyOrgs: ['microsoft', 'alphabet', 'amazon', 'meta-ai', 'oracle'],
      liveMetrics: [
        `amazon ${amznFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(amznFin?.sbcAdjustedFcfUsdB)}`,
        `alphabet ${googlFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(googlFin?.sbcAdjustedFcfUsdB)}`,
        `meta-ai ${metaFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(metaFin?.sbcAdjustedFcfUsdB)}`,
        `oracle ${orclFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF: ${formatSignedUsdB(orclFin?.sbcAdjustedFcfUsdB)}`,
        `total structured_financing_deals rows: ${totalDeals}`
      ],
      observedOutcome:
        'Distinct CEOs with radically different backgrounds (founder-controlled Meta/Oracle vs. professional managers at Microsoft/Alphabet/Amazon) converged symmetrically onto massive CapEx expansion, off-BS lease/SPV structures, and IP-license reverse-acquihires.',
      credibleCounterfactual:
        'Even if a single CEO declined the infrastructure buildout, public-market expectations, cloud-share defense, and HSR merger scrutiny would push remaining hyperscalers into the same capital-intensity and licensing workarounds.',
      structuralConstraint:
        'Scaling-law compute intensity, multi-year data-center lead times, and antitrust enforcement thresholds bind all public hyperscalers identically regardless of personal style.',
      falsificationCondition:
        'Weakened if >= 3 of 5 hyperscalers sustain positive SBC-adjusted FCF while expanding frontier AI share via low-CapEx algorithmic efficiency alone across 2027–2029.'
    },
    {
      caseId: 'frontier_safety_framework_convergence',
      title: 'Frontier Lab Safety-Framework & Commercial Reversal Convergence',
      causalRegime: 'symmetric_structural_convergence',
      keyFigures: ['sam-altman', 'dario-amodei', 'demis-hassabis', 'elon-musk'],
      keyOrgs: ['openai', 'anthropic', 'google-deepmind', 'xai'],
      liveMetrics: [
        `academic_and_public_safety reversed: ${acadStratum?.shiftReversed ?? 0}/${acadStratum?.shiftTotal ?? 0} (${acadStratum?.reversedSharePct ?? 0}%)`,
        `commercial_capital_and_hardware reversed: ${commStratum?.shiftReversed ?? 0}/${commStratum?.shiftTotal ?? 0} (${commStratum?.reversedSharePct ?? 0}%)`,
        `v_claim_audits reversed-principal inflated/falsified: ${stanceSummary.claimAuditsReversedInflated}/${stanceSummary.claimAuditsReversedTotal}`
      ],
      observedOutcome:
        'Across competing governance forms (nonprofit-to-PBC, PBC+LTBT, Alphabet subsidiary, private xAI), frontier labs converged toward conditional capability-threshold safety policies while shifting away from absolute early pledges.',
      credibleCounterfactual:
        'Independent academic and public-safety figures without commercial compute burn showed 0% reversal rate on comparable topics, demonstrating how institutional balance-sheet incentives shape posture drift.',
      structuralConstraint:
        '1,000x training-cost inflation, investor return horizons, and prisoner-dilemma race dynamics squeeze unilateral pause commitments symmetrically across commercial operators.',
      falsificationCondition:
        'Falsified if a capital-intensive commercial frontier lab executes a unilateral >= 12-month flagship release halt solely on internal safety grounds while trailing competitors by 2030.'
    },
    {
      caseId: 'humanoid_moravec_spof_convergence',
      title: 'Humanoid Moravec-2.0 & Layer-6 NdFeB SPOF Convergence',
      causalRegime: 'symmetric_structural_convergence',
      keyFigures: ['elon-musk', 'brett-adcock', 'bernt-bornich', 'peng-zhihui', 'wang-xingxing'],
      keyOrgs: ['tesla', 'figure-ai', '1x-technologies', 'agibot', 'unitree-robotics'],
      liveMetrics: [
        `industrial baseline: Amazon Proteus ${robMap.get('amazon-proteus-amr')?.verifiedAnnualShipmentsUnits ?? 'n/a'} / FANUC ${robMap.get('fanuc-industrial-6axis-ref')?.verifiedAnnualShipmentsUnits ?? 'n/a'}`,
        `China humanoids: AgiBot ${robMap.get('agibot-a2')?.verifiedAnnualShipmentsUnits ?? 'n/a'} / Unitree ${robMap.get('unitree-g1')?.verifiedAnnualShipmentsUnits ?? 'n/a'}`,
        `Western humanoids: Optimus ${robMap.get('tesla-optimus-gen3')?.verifiedAnnualShipmentsUnits ?? 'n/a'} / Figure ${robMap.get('figure-02')?.verifiedAnnualShipmentsUnits ?? 'n/a'} / Agility ${robMap.get('agility-digit')?.verifiedAnnualShipmentsUnits ?? 'n/a'} / 1X ${robMap.get('1x-neo')?.verifiedAnnualShipmentsUnits ?? 'n/a'}`,
        `ndfeb-rare-earth-magnets concentration: ${ndfeb?.topCountryConcentrationPct ?? 'n/a'}%`
      ],
      observedOutcome:
        'Across radically different CEO personas and capital pools, every Western humanoid OEM remains constrained to hundreds-to-low-thousands of verified annual units versus tens of thousands for Chinese integrators and 100k–200k for wheeled AMRs/6-axis arms.',
      credibleCounterfactual:
        'Founder charisma and equity valuation unlock prototype funding and media attention, yet cannot bypass tactile-hand durability, actuator BOM cost, or rare-earth magnet supply physics on compressed 12-month timelines.',
      structuralConstraint:
        'Physical Moravec-2.0 dexterity limits, battery/actuator maintenance cycles, and China-concentrated NdFeB supply chains constrain every robotics entrant symmetrically.',
      falsificationCondition:
        'Weakened if any Western humanoid OEM sustains >= 50,000 verified autonomous multi-shift annual shipments without Chinese magnet/actuator inputs before 2029.'
    },
    {
      caseId: 'china_parallel_frontier_convergence',
      title: 'Parallel Chinese Frontier Convergence Outside the Western Mentor Graph',
      causalRegime: 'non_western_parallel_structural_convergence',
      keyFigures: ['liang-wenfeng', 'wang-xingxing', 'peng-zhihui', 'ren-zhengfei'],
      keyOrgs: ['deepseek', 'alibaba-qwen', 'agibot', 'unitree-robotics', 'huawei'],
      liveMetrics: [
        `china control giant-component overlap: ${networkSummary.chinaInGiantCount}/4 (cross-West edges=${networkSummary.chinaCrossWestEdgeCount})`,
        `deepseek open-weight: ${dsOpen?.openWeightModels ?? 0}/${dsOpen?.totalModels ?? 0} (${dsOpen?.openWeightSharePct ?? 0}%)`,
        `alibaba-qwen open-weight: ${qwenOpen?.openWeightModels ?? 0}/${qwenOpen?.totalModels ?? 0} (${qwenOpen?.openWeightSharePct ?? 0}%)`,
        `china control stance consistency: ${chinaStratum?.shiftConsistent ?? 0}/${chinaStratum?.shiftTotal ?? 0} (${chinaStratum?.consistentSharePct ?? 0}%)`
      ],
      observedOutcome:
        'Despite zero direct mentor/co-founder edges linking Chinese control principals to the Western giant component, Chinese frontier labs and robotics OEMs converged onto identical Transformer/MoE/RLVR and bipedal-actuator architectures.',
      credibleCounterfactual:
        'If Western elite social lineage were causally necessary to discover modern scaling architectures, a disconnected domestic ecosystem facing export controls should have diverged into incompatible paradigms or lagged indefinitely.',
      structuralConstraint:
        'Shared mathematical scaling laws, public arXiv/open-weight knowledge diffusion, and hardware physics induce multiple-discovery convergence across disconnected social graphs.',
      falsificationCondition:
        'Weakened if Chinese frontier labs diverge permanently away from Transformer/RLVR compute-optimal architectures while closing benchmark gaps via an incompatible domestic paradigm before 2030.'
    }
  ]

  const westHumanoids = ['tesla-optimus-gen3', 'figure-02', 'agility-digit', '1x-neo', 'boston-dynamics-atlas-electric']
    .map((id) => robMap.get(id)?.verifiedAnnualShipmentsUnits)
    .filter((v): v is number => typeof v === 'number')
  const westMin = westHumanoids.length > 0 ? Math.min(...westHumanoids) : null
  const westMax = westHumanoids.length > 0 ? Math.max(...westHumanoids) : null
  const proteusUnits = robMap.get('amazon-proteus-amr')?.verifiedAnnualShipmentsUnits ?? null
  const fanucUnits = robMap.get('fanuc-industrial-6axis-ref')?.verifiedAnnualShipmentsUnits ?? null
  const westRangeStr =
    westMin !== null && westMax !== null
      ? westMin === westMax
        ? westMin.toLocaleString('en-US')
        : `${westMin.toLocaleString('en-US')}–${westMax.toLocaleString('en-US')}`
      : 'n/a'
  const proteusStr = proteusUnits !== null ? proteusUnits.toLocaleString('en-US') : 'n/a'
  const fanucStr = fanucUnits !== null ? fanucUnits.toLocaleString('en-US') : 'n/a'

  const h1Verdict: AgencyStructureHypothesis['verdict'] =
    latestCompleteQuarter !== null &&
    latestCompleteQuarter.nvidiaH100EqSharePct >= 60 &&
    (tsmcFin?.sbcAdjustedFcfUsdB ?? -1) > 0 &&
    (tsmcSpof?.topCountryConcentrationPct ?? 0) >= 75
      ? 'supported'
      : latestCompleteQuarter !== null &&
          latestCompleteQuarter.nvidiaH100EqSharePct >= 50 &&
          (tsmcSpof === undefined || tsmcSpof.topCountryConcentrationPct > 70)
        ? 'mixed_conditional'
        : 'refuted'

  const h2Core =
    (dsOpen?.openWeightSharePct ?? 0) >= 50 &&
    (antOpen?.totalModels ?? 0) > 0 &&
    (antOpen?.openWeightSharePct ?? 100) < 50 &&
    (acadStratum?.shiftTotal ?? 0) > 0 &&
    (commStratum?.shiftTotal ?? 0) > 0 &&
    (acadStratum?.reversedSharePct ?? 100) < (commStratum?.reversedSharePct ?? 0)
  const h2Verdict: AgencyStructureHypothesis['verdict'] =
    h2Core && (acadStratum?.shiftTotal ?? 0) >= 20 && (acadStratum?.reversedSharePct ?? 100) === 0
      ? 'supported'
      : h2Core
        ? 'mixed_conditional'
        : 'refuted'

  const h3CommRev = (commStratum?.shiftTotal ?? 0) > 0 && (commStratum?.reversedSharePct ?? 0) >= 25
  const h3Recoupled =
    networkSummary.distinctSplinterCount > 0 &&
    networkSummary.recoupledWithin1HopCount / networkSummary.distinctSplinterCount >= 0.4
  const h3Robotics = westMax !== null && westMax < 20_000 && proteusUnits !== null && proteusUnits >= 50_000
  const h3Verdict: AgencyStructureHypothesis['verdict'] =
    h3CommRev && h3Recoupled && h3Robotics
      ? 'supported'
      : [h3CommRev, h3Recoupled, h3Robotics].filter(Boolean).length >= 2
        ? 'mixed_conditional'
        : 'refuted'

  const h4DataPresent =
    (chinaStratum?.figureCount ?? 0) > 0 && globalCounts.relationships > 0 && (chinaStratum?.shiftTotal ?? 0) > 0
  const h4Verdict: AgencyStructureHypothesis['verdict'] =
    h4DataPresent &&
    networkSummary.chinaInGiantCount === 0 &&
    networkSummary.chinaCrossWestEdgeCount === 0 &&
    (qwenOpen?.openWeightSharePct ?? 0) >= 50 &&
    (chinaStratum?.consistentSharePct ?? 0) >= 75
      ? 'supported'
      : h4DataPresent &&
          networkSummary.chinaInGiantCount <= 1 &&
          networkSummary.chinaCrossWestEdgeCount <= 1 &&
          (qwenOpen?.openWeightSharePct ?? 0) >= 50
        ? 'mixed_conditional'
        : 'refuted'

  const hypothesisTests: readonly AgencyStructureHypothesis[] = [
    {
      id: 'H1',
      title: 'Early Path-Dependent Timing & Architecture Agency',
      verdict: h1Verdict,
      keyMetrics: [
        qStr,
        `nvidia ${nvdaFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF ${formatSignedUsdB(nvdaFin?.sbcAdjustedFcfUsdB)}`,
        `tsmc ${tsmcFin?.fiscalPeriod ?? 'n/a'} SBC-adj FCF ${formatSignedUsdB(tsmcFin?.sbcAdjustedFcfUsdB)}`
      ],
      steelmannedCounterEvidence:
        'Increasing-returns network effects (Arthur 1989) and natural monopoly EUV economics imply that once *any* first mover locked in GPGPU software or pure-play foundry neutrality, the market would still have tipped to one dominant winner; founder identity may have selected *who* won and *when* rather than the equilibrium market structure.',
      falsificationTrigger:
        'Refuted if open-compiler/ASIC rivals eliminate NVIDIA software lock-in (< 50% H100-eq share) or non-Taiwanese IDMs capture >= 30% of sub-2nm AI wafer volume by 2030.'
    },
    {
      id: 'H2',
      title: 'Governance-Shape & Open-Weight Counter-Equilibrium Agency',
      verdict: h2Verdict,
      keyMetrics: [
        `deepseek ${dsOpen?.openWeightModels ?? 0}/${dsOpen?.totalModels ?? 0} (${dsOpen?.openWeightSharePct ?? 0}%) vs anthropic ${antOpen?.openWeightModels ?? 0}/${antOpen?.totalModels ?? 0} (${antOpen?.openWeightSharePct ?? 0}%)`,
        `academic_and_public_safety reversed ${acadStratum?.shiftReversed ?? 0}/${acadStratum?.shiftTotal ?? 0} (${acadStratum?.reversedSharePct ?? 0}%)`
      ],
      steelmannedCounterEvidence:
        'DeepSeek MIT openness and Anthropic PBC/LTBT safety positioning are partly incentive-aligned with their respective funding sources (quant-fund self-funding vs. enterprise safety brand differentiation); governance charters remained permeable to competitive CapEx and hyperscaler cloud dependence.',
      falsificationTrigger:
        'Refuted if DeepSeek closes flagship model weights (< 50% open share) AND Anthropic dissolves its LTBT veto structure under commercial pressure before 2030.'
    },
    {
      id: 'H3',
      title: 'Symmetric CapEx, Credit-Cycle & Physics Convergence',
      verdict: h3Verdict,
      keyMetrics: [
        `commercial reversed ${commStratum?.shiftReversed ?? 0}/${commStratum?.shiftTotal ?? 0} (${commStratum?.reversedSharePct ?? 0}%)`,
        `1-hop CapEx/SPOF reconsolidation ${networkSummary.recoupledWithin1HopCount}/${networkSummary.distinctSplinterCount}`,
        `structured_financing_deals=${totalDeals}; Western humanoids ${westRangeStr} vs Proteus ${proteusStr} / FANUC ${fanucStr}`
      ],
      steelmannedCounterEvidence:
        'Sample selection over headline frontier firms amplifies convergence metrics, and firms retain meaningful heterogeneity in balance-sheet buffering (e.g., Microsoft positive SBC-adj FCF vs. negative Amazon/Alphabet/Meta/Oracle quarterly draws) and open-weight distribution.',
      falsificationTrigger:
        'Refuted if >= 50% of frontier splinter labs scale competitive frontier runs independently of top-5 hyperscaler/silicon hubs OR Western humanoid OEMs hit >= 50k autonomous units/yr ex-China magnets by 2029.'
    },
    {
      id: 'H4',
      title: 'Non-Western Parallel Structural Convergence',
      verdict: h4Verdict,
      keyMetrics: [
        `china control in Western giant component: ${networkSummary.chinaInGiantCount}/4`,
        `cross-West mentor/cofounder edges: ${networkSummary.chinaCrossWestEdgeCount}`,
        `alibaba-qwen open-weight ${qwenOpen?.openWeightModels ?? 0}/${qwenOpen?.totalModels ?? 0} (${qwenOpen?.openWeightSharePct ?? 0}%)`,
        `china control stance consistency ${chinaStratum?.shiftConsistent ?? 0}/${chinaStratum?.shiftTotal ?? 0}`
      ],
      steelmannedCounterEvidence:
        'Absence of direct mentor/co-founder edges does not mean epistemic isolation: Chinese labs rapidly absorb public Western arXiv preprints, open-source toolchains, and pre-ban hardware architectures, so parallel convergence still relies on shared global scientific spillovers.',
      falsificationTrigger:
        'Refuted if export-control divergence produces fundamentally non-Transformer paradigms in China that outperform Western frontier labs by >= 10 ECI points without public arXiv cross-pollination by 2030.'
    }
  ]

  return {
    generatedAt: new Date().toISOString(),
    stepId: 'P6.06',
    pooledAgencyVsStructureScore: null,
    methodologyNote:
      'Cross-ring synthesis testing Timing-and-Shape Agency vs. Binding Physical-Capital Envelope across 4 observable causal regimes and 8 matched counterfactual cases. Explicitly forbids any subjective scalar composite agency score (pooledAgencyVsStructureScore: null) and separates structural causal explanation from legal, fiduciary, or antitrust accountability.',
    globalCounts,
    ring1aOpennessByOrg,
    ring2SiliconAndSpof: {
      latestCompleteQuarter,
      partialLatestQuarter,
      keySpofs
    },
    ring2CapitalAndSpv: {
      totalDeals,
      byDealType,
      financialParents,
      umbrellaNote:
        'google-deepmind figures roll financially under alphabet in v_governance_forensics_sbc and structured_financing_deals; alphabet financials are reported once and never double-counted.'
    },
    ring2bRoboticsReality,
    ring3bStrata,
    networkSummary,
    stanceSummary,
    counterfactualCases,
    ring4BlockersAndRegimes: {
      blockers: {
        totalBlockers: blockersList.length,
        bySeverity,
        blockers: blockersList
      },
      regimes
    },
    hypothesisTests
  }
}

export const formatAgencyStructureReport = (report: AgencyStructureReport): string => {
  const g = report.globalCounts
  const q = report.ring2SiliconAndSpof.latestCompleteQuarter
  const p = report.ring2SiliconAndSpof.partialLatestQuarter
  const [acad, comm] = report.ring3bStrata.academicVsCommercial
  return [
    `=== Ring 3B Agency vs. Structural Determinism Capstone (${report.stepId}) ===`,
    `Pooled agency score: ${String(report.pooledAgencyVsStructureScore)} (strictly stratified & counterfactual)`,
    `Panel: ${g.panelRows}/${g.figures} figures | Edges: ${g.relationships} | Shifts: ${g.stanceShifts} | Orgs: ${g.orgs} | Sources: ${g.sources}`,
    `Registries: mechanisms=${g.mechanisms}, blockers=${g.blockers}, regimes=${g.regimes}, forecasts=${g.forecasts}`,
    q
      ? `Chip supply (${q.periodQuarter} complete): ${q.cumulativeH100EqMillions.toFixed(2)}M cum H100-eq | NVIDIA ${q.nvidiaH100EqSharePct.toFixed(2)}% | CapEx $${q.cumulativePricedCapexUsdB.toFixed(2)}B${p ? ` (partial ${p.periodQuarter} excluded from share)` : ''}`
      : 'Chip supply: n/a',
    `Network: ${report.networkSummary.giantComponentSize}/${report.networkSummary.connectedNodes} (${report.networkSummary.giantComponentShareOfConnectedPct}%) giant component | Top-5 Brandes ${report.networkSummary.top5BetweennessSharePct}% | 1-hop reconsolidation ${report.networkSummary.recoupledWithin1HopCount}/${report.networkSummary.distinctSplinterCount} | China in giant ${report.networkSummary.chinaInGiantCount}/4`,
    `Stance splits: academic reversed ${acad?.shiftReversed ?? 0}/${acad?.shiftTotal ?? 0} (${acad?.reversedSharePct ?? 0}%) vs commercial reversed ${comm?.shiftReversed ?? 0}/${comm?.shiftTotal ?? 0} (${comm?.reversedSharePct ?? 0}%)`,
    `Counterfactual cases: ${report.counterfactualCases.length} | Hypotheses: ${report.hypothesisTests.map((h) => `${h.id}=${h.verdict}`).join(', ')}`
  ].join('\n')
}
