import { Database } from 'bun:sqlite'
import {
  type AgencyStructureHypothesis,
  analyzeAgencyStructure,
  type BlockerSeveritySummary,
  type CausalRegime,
  type ChipQuarterSnapshot,
  type CounterfactualCaseStudy,
  type DealTypeRollup,
  type FinancialParentSnapshot,
  type OrgOpennessRow,
  type RegimeForecastRow,
  type RobotPlatformRealityRow,
  type SpofSummaryRow,
  type StratumSummary
} from '../../../../../packages/cli/src/agency-structure.ts'
import {
  analyzePeopleNetwork,
  type ConnectedComponentSummary,
  FIGURE_COHORTS,
  type FigureCohort,
  type HubMetrics,
  type LineageClusterSummary,
  type NetworkHypothesisCheck,
  POLARITIES,
  type Polarity,
  RELATION_TYPES,
  type RelationType
} from '../../../../../packages/cli/src/people-network.ts'
import {
  type AlignmentCounts,
  analyzeStanceShifts,
  type ClaimAuditCouplingBucket,
  type GovernanceDealBucket,
  type HubCouplingSummary,
  type RoleStratumSummary,
  STANCE_ALIGNMENTS,
  STANCE_TOPICS,
  type StanceAlignment,
  type StanceHypothesisCheck,
  type StanceTopic
} from '../../../../../packages/cli/src/stance-shifts.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export interface PeopleDicts {
  readonly orgs: readonly string[]
  readonly srcs: readonly string[]
  readonly figs: readonly string[]
  readonly cohorts: readonly FigureCohort[]
  readonly relTypes: readonly RelationType[]
  readonly polarities: readonly Polarity[]
  readonly topics: readonly StanceTopic[]
  readonly alignments: readonly StanceAlignment[]
}

export interface PeopleMeta {
  readonly generatedAt: string
  readonly figureCount: number
  readonly cohortCount: number
  readonly nationalityCount: number
  readonly dossierCount: number
  readonly birthNullCount: number
  readonly emptyAffilCount: number
  readonly edgeCount: number
  readonly connectedNodeCount: number
  readonly connectedNodeSharePct: number
  readonly isolatedFigureIds: readonly string[]
  readonly uniqueUndirectedPairCount: number
  readonly multiplexPairCount: number
  readonly crossCohortEdgeCount: number
  readonly crossCohortSharePct: number
  readonly ongoingEdgeCount: number
  readonly wafNullEdgeCount: number
  readonly shaVerifiedEdgeCount: number
  readonly giantComponentSize: number
  readonly giantComponentShareOfConnectedPct: number
  readonly giantComponentShareOfAllPct: number
  readonly top5BetweennessSharePct: number
  readonly shiftCount: number
  readonly shiftDistinctFigures: number
  readonly shiftFigureCoveragePct: number
  readonly shiftShaAnchoredCount: number
  readonly shiftAllShaVerifiedCount: number
  readonly shiftPartialShaCount: number
  readonly uniqueLinkedSourceCount: number
  readonly shaVerifiedLinkedSourceCount: number
  readonly wafNullLinkedSourceCount: number
  readonly counterfactualCaseCount: number
  readonly findingCount: number
  readonly pooledCrossTopicHypocrisyScore: null
  readonly pooledAgencyVsStructureScore: null
  readonly goldwaterRuleNotice: string
}

/**
 * [0:figIdx, 1:fullName, 2:birthYear, 3:nationalities, 4:cohortIdxs, 5:primaryOrgIdx, 6:primaryOrgName,
 *  7:primaryOrgType, 8:primaryOrgCountry, 9:affilOrgIdxs, 10:educationAndMentors, 11:formativeBg,
 *  12:growthTraj, 13:worldviewTags, 14:decisionStyle, 15:governanceControl, 16:keyTensions,
 *  17:dossierPath, 18:primarySrcIdxs, 19:inDeg, 20:outDeg, 21:totalDeg, 22:uniqueNeighbors,
 *  23:betweenness, 24:normBetweenness, 25:cohortsTouched, 26:schismLitEdges, 27:capSpofEdges,
 *  28:shiftTotal, 29:shiftConsistent, 30:shiftEvolved, 31:shiftReversed, 32:orgModels, 33:orgOpenModels,
 *  34:orgClaims, 35:orgInflatedClaims, 36:orgDeals, 37:orgDealsUsdB, 38:orgFiscalPeriod,
 *  39:orgCapexUsdB, 40:orgSbcAdjFcfUsdB, 41:orgRobotShipMax, 42:isAcademicSafety, 43:isChinaControl]
 */
export type FigureTuple = readonly [
  number,
  string,
  number | null,
  readonly string[],
  readonly number[],
  number,
  string,
  string | null,
  string | null,
  readonly number[],
  readonly string[],
  string,
  string,
  readonly string[],
  string,
  string,
  readonly string[],
  string | null,
  readonly number[],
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
  string | null,
  number | null,
  number | null,
  number | null,
  0 | 1,
  0 | 1
]

/**
 * [0:edgeId, 1:srcFigIdx, 2:tgtFigIdx, 3:relTypeIdx, 4:polarityIdx, 5:startYear, 6:endYear,
 *  7:isCrossCohort, 8:summary, 9:srcIdx, 10:hasSha]
 */
export type EdgeTuple = readonly [
  string,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  0 | 1,
  string,
  number,
  0 | 1
]

/**
 * [0:shiftId, 1:figIdx, 2:topicIdx, 3:earlierDate, 4:earlierPos, 5:laterDate, 6:laterPos,
 *  7:spanYears, 8:catalyst, 9:alignmentIdx, 10:srcIdxs, 11:verifiedShaCount, 12:totalSrcCount]
 */
export type StanceShiftTuple = readonly [
  string,
  number,
  number,
  string,
  string,
  string,
  string,
  number | null,
  string,
  number,
  readonly number[],
  number,
  number
]

/**
 * [0:findingId, 1:stepId, 2:kind, 3:title, 4:evidenceTier, 5:confidence, 6:headline, 7:effectSummary, 8:srcIdxs]
 */
export type FindingTuple = readonly [string, string, string, string, string, string, string, string, readonly number[]]

export interface PeopleNetworkSummary {
  readonly methodologyNote: string
  readonly byRelationType: Readonly<Record<RelationType, number>>
  readonly byPolarity: Readonly<Record<Polarity, number>>
  readonly relationByPolarityMatrix: Readonly<Record<RelationType, Readonly<Record<Polarity, number>>>>
  readonly cohortAdjacencyPrimary: Readonly<Record<FigureCohort, Readonly<Record<FigureCohort, number>>>>
  readonly cohortAdjacencyAllPairs: Readonly<Record<FigureCohort, Readonly<Record<FigureCohort, number>>>>
  readonly topHubs: readonly HubMetrics[]
  readonly totalBetweennessSum: number
  readonly weaklyConnectedComponents: readonly ConnectedComponentSummary[]
  readonly namedLineageClusters: readonly LineageClusterSummary[]
  readonly reconsolidationMetrics: {
    readonly schismOrDiasporaEdgeCount: number
    readonly distinctSplinterOrChallengedIds: readonly string[]
    readonly recoupledWithin1HopCount: number
    readonly recoupledWithin2HopsCount: number
    readonly recoupledWithin2HopsPct: number
    readonly selfHubTargetIds: readonly string[]
    readonly strictNonHubSplinterIds: readonly string[]
    readonly strictNonHubRecoupledWithin1HopCount: number
    readonly strictNonHubRecoupledWithin2HopsCount: number
    readonly strictNonHubRecoupledWithin2HopsPct: number
  }
  readonly chinaControlMetrics: {
    readonly memberIds: readonly string[]
    readonly connectedCount: number
    readonly inGiantComponentIds: readonly string[]
    readonly crossWestEdgeCount: number
  }
  readonly hypothesisTests: readonly NetworkHypothesisCheck[]
}

export interface PeopleStancesSummary {
  readonly pooledCrossTopicHypocrisyScore: null
  readonly methodologyNote: string
  readonly minEarlierDate: string | null
  readonly maxLaterDate: string | null
  readonly medianShiftSpanYears: number | null
  readonly meanShiftSpanYears: number | null
  readonly byTopic: Readonly<Record<StanceTopic, number>>
  readonly byAlignment: Readonly<Record<StanceAlignment, number>>
  readonly topicByAlignmentMatrix: Readonly<Record<StanceTopic, AlignmentCounts>>
  readonly cohortByAlignmentPrimary: Readonly<Record<FigureCohort, AlignmentCounts>>
  readonly cohortByAlignmentAllMemberships: Readonly<Record<FigureCohort, AlignmentCounts>>
  readonly institutionalRoleSplit: readonly [RoleStratumSummary, RoleStratumSummary]
  readonly crossRingCouplings: {
    readonly claimAudits: readonly [ClaimAuditCouplingBucket, ClaimAuditCouplingBucket]
    readonly claimAuditMappingNote: string
    readonly governanceAndFinancing: readonly [GovernanceDealBucket, GovernanceDealBucket]
    readonly networkHubs: HubCouplingSummary
  }
  readonly hypothesisTests: readonly StanceHypothesisCheck[]
}

export interface PeopleAgencySummary {
  readonly pooledAgencyVsStructureScore: null
  readonly methodologyNote: string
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
  readonly counterfactualCases: readonly CounterfactualCaseStudy[]
  readonly ring4BlockersAndRegimes: {
    readonly blockers: BlockerSeveritySummary
    readonly regimes: readonly RegimeForecastRow[]
  }
  readonly hypothesisTests: readonly AgencyStructureHypothesis[]
}

export interface NationalityCount {
  readonly iso2: string
  readonly count: number
}

export interface PeoplePayload {
  readonly dicts: PeopleDicts
  readonly meta: PeopleMeta
  readonly nationalities: readonly NationalityCount[]
  readonly figures: readonly FigureTuple[]
  readonly edges: readonly EdgeTuple[]
  readonly stanceShifts: readonly StanceShiftTuple[]
  readonly findings: readonly FindingTuple[]
  readonly network: PeopleNetworkSummary
  readonly stances: PeopleStancesSummary
  readonly agency: PeopleAgencySummary
}

export type { CausalRegime, FigureCohort, Polarity, RelationType, StanceAlignment, StanceTopic }

interface RawFigureRow {
  readonly id: string
  readonly full_name: string
  readonly birth_year: number | null
  readonly nationality_iso2s: string
  readonly cohorts: string
  readonly primary_org_id: string
  readonly primary_org_name: string | null
  readonly primary_org_type: string | null
  readonly primary_org_country: string | null
  readonly affiliated_org_ids: string
  readonly education_and_mentors: string
  readonly formative_background_summary: string
  readonly personal_growth_trajectory: string
  readonly stated_worldview_tags: string
  readonly decision_style_notes: string
  readonly governance_control_notes: string
  readonly key_tension_points: string
  readonly dossier_path: string | null
  readonly primary_source_ids: string
}

interface RawEdgeRow {
  readonly edge_id: string
  readonly source_figure_id: string
  readonly target_figure_id: string
  readonly relation_type: RelationType
  readonly tension_or_alliance: Polarity
  readonly start_year: number | null
  readonly end_year: number | null
  readonly is_cross_cohort: number
  readonly summary: string
  readonly source_id: string
  readonly source_content_sha256: string | null
}

interface RawShiftRow {
  readonly shift_id: string
  readonly figure_id: string
  readonly topic: StanceTopic
  readonly earlier_date: string
  readonly earlier_stated_position: string
  readonly later_date: string
  readonly later_stated_or_revealed_position: string
  readonly shift_span_years: number | null
  readonly catalyst_event: string
  readonly revealed_action_alignment: StanceAlignment
  readonly source_ids: string
  readonly source_count: number
  readonly verified_sha_source_count: number
}

interface RawPanelRow {
  readonly figure_id: string
  readonly rel_in_degree: number
  readonly rel_out_degree: number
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

interface RawFindingRow {
  readonly finding_id: string
  readonly step_id: string
  readonly finding_kind: string
  readonly title: string
  readonly evidence_tier: string
  readonly confidence_level: string
  readonly headline_claim: string
  readonly quantitative_effect_summary: string
  readonly source_ids: string
}

interface RawSourceShaRow {
  readonly source_id: string
  readonly content_sha256: string | null
}

const GOLDWATER_RULE_NOTICE =
  'Public-record documentary psychobiography only; zero clinical/medical attribution, zero private PII, zero subjective composite hypocrisy/agency scores; structural explanation is strictly separated from legal, fiduciary, or antitrust accountability.'

const internValue = (list: string[], index: Map<string, number>, value: string): number => {
  const existing = index.get(value)
  if (existing !== undefined) return existing
  const next = list.length
  list.push(value)
  index.set(value, next)
  return next
}

const roundNum = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

export const buildPeopleData = (paths?: { readonly dbPath?: string }): PeoplePayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const db = new Database(dbPath, { readonly: true })
  try {
    const net = analyzePeopleNetwork(db)
    const shifts = analyzeStanceShifts(db)
    const agency = analyzeAgencyStructure(db)

    const rawFigures = db
      .query(
        `SELECT f.id, f.full_name, f.birth_year, f.nationality_iso2s, f.cohorts,
                f.primary_org_id, o.name AS primary_org_name, o.org_type AS primary_org_type,
                o.country_iso2 AS primary_org_country, f.affiliated_org_ids, f.education_and_mentors,
                f.formative_background_summary, f.personal_growth_trajectory, f.stated_worldview_tags,
                f.decision_style_notes, f.governance_control_notes, f.key_tension_points,
                f.dossier_path, f.primary_source_ids
         FROM key_figures f
         LEFT JOIN orgs o ON f.primary_org_id = o.id
         ORDER BY f.id ASC`
      )
      .all() as RawFigureRow[]

    const rawEdges = db
      .query(
        `SELECT edge_id, source_figure_id, target_figure_id, relation_type, tension_or_alliance,
                start_year, end_year, is_cross_cohort, summary, source_id, source_content_sha256
         FROM v_figure_relationships
         ORDER BY edge_id ASC`
      )
      .all() as RawEdgeRow[]

    const rawShifts = db
      .query(
        `SELECT shift_id, figure_id, topic, earlier_date, earlier_stated_position, later_date,
                later_stated_or_revealed_position, shift_span_years, catalyst_event,
                revealed_action_alignment, source_ids, source_count, verified_sha_source_count
         FROM v_figure_stance_shifts
         ORDER BY earlier_date ASC, shift_id ASC`
      )
      .all() as RawShiftRow[]

    const rawPanels = db
      .query(
        `SELECT figure_id, rel_in_degree, rel_out_degree, rel_total_degree,
                schism_or_litigation_edge_count, capital_or_spof_edge_count,
                shift_total, shift_consistent, shift_evolved_openly, shift_reversed,
                org_models_total, org_open_weight_models, org_claim_audits,
                org_inflated_or_falsified_claims, org_structured_deals, org_structured_deals_usd_b,
                org_latest_fiscal_period, org_latest_capex_usd_b, org_latest_sbc_adj_fcf_usd_b,
                org_verified_robot_shipments_max
         FROM v_figure_agency_structure_panel
         ORDER BY figure_id ASC`
      )
      .all() as RawPanelRow[]

    const rawFindings = db
      .query(
        `SELECT finding_id, step_id, finding_kind, title, evidence_tier, confidence_level,
                headline_claim, quantitative_effect_summary, source_ids
         FROM v_synthesis_findings
         WHERE step_id LIKE 'P6.%'
         ORDER BY finding_id ASC`
      )
      .all() as RawFindingRow[]

    const allSourceRows = db.query('SELECT source_id, content_sha256 FROM sources').all() as RawSourceShaRow[]
    const sourceShaMap = new Map<string, string | null>()
    for (const s of allSourceRows) sourceShaMap.set(s.source_id, s.content_sha256)

    const orgs: string[] = []
    const orgIdx = new Map<string, number>()
    const srcs: string[] = []
    const srcIdx = new Map<string, number>()
    const figs: string[] = []
    const figIdx = new Map<string, number>()

    const cohortIdx = new Map<FigureCohort, number>(FIGURE_COHORTS.map((c, i) => [c, i]))
    const relTypeIdx = new Map<RelationType, number>(RELATION_TYPES.map((t, i) => [t, i]))
    const polarityIdx = new Map<Polarity, number>(POLARITIES.map((p, i) => [p, i]))
    const topicIdx = new Map<StanceTopic, number>(STANCE_TOPICS.map((t, i) => [t, i]))
    const alignmentIdx = new Map<StanceAlignment, number>(STANCE_ALIGNMENTS.map((a, i) => [a, i]))

    const nodeMetricsMap = new Map<string, HubMetrics>()
    for (const m of net.allNodeMetrics) nodeMetricsMap.set(m.id, m)

    const panelMap = new Map<string, RawPanelRow>()
    for (const p of rawPanels) panelMap.set(p.figure_id, p)

    const academicSet = new Set<string>(shifts.institutionalRoleSplit[0].figureIds)
    const chinaControlSet = new Set<string>(net.chinaControlMetrics.memberIds)

    for (const f of rawFigures) internValue(figs, figIdx, f.id)

    const nationalityCounter = new Map<string, number>()
    const linkedSourceIds = new Set<string>()
    let birthNullCount = 0
    let emptyAffilCount = 0
    let dossierCount = 0

    const figures: FigureTuple[] = rawFigures.map((f) => {
      const nats = parseJsonStringArray(f.nationality_iso2s)
      for (const iso2 of nats) {
        nationalityCounter.set(iso2, (nationalityCounter.get(iso2) ?? 0) + 1)
      }
      const cohorts = parseJsonStringArray(f.cohorts) as FigureCohort[]
      const affils = parseJsonStringArray(f.affiliated_org_ids)
      const edu = parseJsonStringArray(f.education_and_mentors)
      const worldview = parseJsonStringArray(f.stated_worldview_tags)
      const tensions = parseJsonStringArray(f.key_tension_points)
      const srcList = parseJsonStringArray(f.primary_source_ids)

      if (f.birth_year === null) birthNullCount += 1
      if (affils.length === 0) emptyAffilCount += 1
      if (f.dossier_path) dossierCount += 1
      for (const sid of srcList) linkedSourceIds.add(sid)

      const nm = nodeMetricsMap.get(f.id)
      const pm = panelMap.get(f.id)
      const inDeg = pm?.rel_in_degree ?? nm?.inDegree ?? 0
      const outDeg = pm?.rel_out_degree ?? nm?.outDegree ?? 0
      const totalDeg = pm?.rel_total_degree ?? nm?.totalDegree ?? inDeg + outDeg

      return [
        internValue(figs, figIdx, f.id),
        f.full_name,
        f.birth_year,
        nats,
        cohorts.map((c) => cohortIdx.get(c) ?? 0),
        internValue(orgs, orgIdx, f.primary_org_id),
        f.primary_org_name ?? f.primary_org_id,
        f.primary_org_type,
        f.primary_org_country,
        affils.map((a) => internValue(orgs, orgIdx, a)),
        edu,
        f.formative_background_summary,
        f.personal_growth_trajectory,
        worldview,
        f.decision_style_notes,
        f.governance_control_notes,
        tensions,
        f.dossier_path,
        srcList.map((sid) => internValue(srcs, srcIdx, sid)),
        inDeg,
        outDeg,
        totalDeg,
        nm?.uniqueNeighbors ?? 0,
        roundNum(nm?.betweennessCentrality ?? 0, 2),
        roundNum(nm?.normalizedBetweenness ?? 0, 4),
        nm?.cohortsTouched ?? 0,
        pm?.schism_or_litigation_edge_count ?? 0,
        pm?.capital_or_spof_edge_count ?? 0,
        pm?.shift_total ?? 0,
        pm?.shift_consistent ?? 0,
        pm?.shift_evolved_openly ?? 0,
        pm?.shift_reversed ?? 0,
        pm?.org_models_total ?? 0,
        pm?.org_open_weight_models ?? 0,
        pm?.org_claim_audits ?? 0,
        pm?.org_inflated_or_falsified_claims ?? 0,
        pm?.org_structured_deals ?? 0,
        roundNum(pm?.org_structured_deals_usd_b ?? 0, 3),
        pm?.org_latest_fiscal_period ?? null,
        pm?.org_latest_capex_usd_b ?? null,
        pm?.org_latest_sbc_adj_fcf_usd_b ?? null,
        pm?.org_verified_robot_shipments_max ?? null,
        academicSet.has(f.id) ? 1 : 0,
        chinaControlSet.has(f.id) ? 1 : 0
      ]
    })

    let ongoingEdgeCount = 0
    let wafNullEdgeCount = 0
    let shaVerifiedEdgeCount = 0

    const edges: EdgeTuple[] = rawEdges.map((e) => {
      if (e.end_year === null) ongoingEdgeCount += 1
      const hasSha = typeof e.source_content_sha256 === 'string' && e.source_content_sha256.length > 0
      if (hasSha) shaVerifiedEdgeCount += 1
      else wafNullEdgeCount += 1
      linkedSourceIds.add(e.source_id)

      return [
        e.edge_id,
        internValue(figs, figIdx, e.source_figure_id),
        internValue(figs, figIdx, e.target_figure_id),
        relTypeIdx.get(e.relation_type) ?? 0,
        polarityIdx.get(e.tension_or_alliance) ?? 0,
        e.start_year,
        e.end_year,
        e.is_cross_cohort === 1 ? 1 : 0,
        e.summary,
        internValue(srcs, srcIdx, e.source_id),
        hasSha ? 1 : 0
      ]
    })

    let shiftPartialShaCount = 0
    const stanceShifts: StanceShiftTuple[] = rawShifts.map((s) => {
      const sids = parseJsonStringArray(s.source_ids)
      for (const sid of sids) linkedSourceIds.add(sid)
      if (s.verified_sha_source_count < s.source_count) shiftPartialShaCount += 1

      return [
        s.shift_id,
        internValue(figs, figIdx, s.figure_id),
        topicIdx.get(s.topic) ?? 0,
        s.earlier_date,
        s.earlier_stated_position,
        s.later_date,
        s.later_stated_or_revealed_position,
        s.shift_span_years !== null ? roundNum(s.shift_span_years, 2) : null,
        s.catalyst_event,
        alignmentIdx.get(s.revealed_action_alignment) ?? 0,
        sids.map((sid) => internValue(srcs, srcIdx, sid)),
        s.verified_sha_source_count,
        s.source_count
      ]
    })

    const findings: FindingTuple[] = rawFindings.map((fn) => {
      const sids = parseJsonStringArray(fn.source_ids)
      return [
        fn.finding_id,
        fn.step_id,
        fn.finding_kind,
        fn.title,
        fn.evidence_tier,
        fn.confidence_level,
        fn.headline_claim,
        fn.quantitative_effect_summary,
        sids.map((sid) => internValue(srcs, srcIdx, sid))
      ]
    })

    let shaVerifiedLinkedSourceCount = 0
    let wafNullLinkedSourceCount = 0
    for (const sid of linkedSourceIds) {
      const sha = sourceShaMap.get(sid)
      if (typeof sha === 'string' && sha.length > 0) shaVerifiedLinkedSourceCount += 1
      else wafNullLinkedSourceCount += 1
    }

    const nationalities: NationalityCount[] = [...nationalityCounter.entries()]
      .map(([iso2, count]) => ({ iso2, count }))
      .sort((a, b) => b.count - a.count || a.iso2.localeCompare(b.iso2))

    const giant = net.weaklyConnectedComponents[0]

    // Structural build-time guards
    if (figures.length !== 59) throw new Error(`Expected 59 key_figures, got ${figures.length}`)
    if (edges.length !== 117) throw new Error(`Expected 117 relationships, got ${edges.length}`)
    if (stanceShifts.length !== 81) throw new Error(`Expected 81 stance shifts, got ${stanceShifts.length}`)
    if (findings.length !== 6) throw new Error(`Expected 6 P6.% findings, got ${findings.length}`)
    if (birthNullCount !== 6) throw new Error(`Expected 6 null birth_year rows, got ${birthNullCount}`)
    if (emptyAffilCount !== 2) throw new Error(`Expected 2 empty affiliated_org_ids rows, got ${emptyAffilCount}`)
    if (ongoingEdgeCount !== 45) throw new Error(`Expected 45 ongoing end_year=null edges, got ${ongoingEdgeCount}`)
    if (wafNullEdgeCount !== 4) throw new Error(`Expected 4 WAF null-SHA edges, got ${wafNullEdgeCount}`)
    if (net.isolatedFigureIds.length !== 2) {
      throw new Error(`Expected 2 isolated figures, got ${net.isolatedFigureIds.length}`)
    }
    if (shifts.pooledCrossTopicHypocrisyScore !== null) {
      throw new Error('pooledCrossTopicHypocrisyScore MUST remain null')
    }
    if (agency.pooledAgencyVsStructureScore !== null) {
      throw new Error('pooledAgencyVsStructureScore MUST remain null')
    }
    if (agency.counterfactualCases.length !== 8) {
      throw new Error(`Expected 8 counterfactual cases, got ${agency.counterfactualCases.length}`)
    }
    if (net.chinaControlMetrics.inGiantComponentIds.length !== 0) {
      throw new Error('Expected 0 China control nodes in Western giant component')
    }
    if (net.chinaControlMetrics.crossWestEdgeCount !== 0) {
      throw new Error('Expected 0 cross-West edges for China control nodes')
    }
    if (GOLDWATER_RULE_NOTICE.length === 0) {
      throw new Error('goldwaterRuleNotice must be non-empty')
    }

    return {
      dicts: {
        orgs,
        srcs,
        figs,
        cohorts: FIGURE_COHORTS,
        relTypes: RELATION_TYPES,
        polarities: POLARITIES,
        topics: STANCE_TOPICS,
        alignments: STANCE_ALIGNMENTS
      },
      meta: {
        generatedAt: agency.generatedAt,
        figureCount: figures.length,
        cohortCount: FIGURE_COHORTS.length,
        nationalityCount: nationalities.length,
        dossierCount,
        birthNullCount,
        emptyAffilCount,
        edgeCount: edges.length,
        connectedNodeCount: net.connectedNodeCount,
        connectedNodeSharePct: net.connectedNodeSharePct,
        isolatedFigureIds: net.isolatedFigureIds,
        uniqueUndirectedPairCount: net.uniqueUndirectedPairCount,
        multiplexPairCount: net.multiplexPairCount,
        crossCohortEdgeCount: net.crossCohortEdgeCount,
        crossCohortSharePct: net.crossCohortSharePct,
        ongoingEdgeCount,
        wafNullEdgeCount,
        shaVerifiedEdgeCount,
        giantComponentSize: giant?.size ?? 0,
        giantComponentShareOfConnectedPct: net.largestComponentShareOfConnectedPct,
        giantComponentShareOfAllPct: net.largestComponentShareOfAllPct,
        top5BetweennessSharePct: net.top5BetweennessSharePct,
        shiftCount: stanceShifts.length,
        shiftDistinctFigures: shifts.distinctFiguresCovered,
        shiftFigureCoveragePct: shifts.figureCoveragePct,
        shiftShaAnchoredCount: shifts.shaAnchoredShiftCount,
        shiftAllShaVerifiedCount: shifts.allSourcesShaVerifiedCount,
        shiftPartialShaCount,
        uniqueLinkedSourceCount: linkedSourceIds.size,
        shaVerifiedLinkedSourceCount,
        wafNullLinkedSourceCount,
        counterfactualCaseCount: agency.counterfactualCases.length,
        findingCount: findings.length,
        pooledCrossTopicHypocrisyScore: null,
        pooledAgencyVsStructureScore: null,
        goldwaterRuleNotice: GOLDWATER_RULE_NOTICE
      },
      nationalities,
      figures,
      edges,
      stanceShifts,
      findings,
      network: {
        methodologyNote: net.methodologyNote,
        byRelationType: net.byRelationType,
        byPolarity: net.byPolarity,
        relationByPolarityMatrix: net.relationByPolarityMatrix,
        cohortAdjacencyPrimary: net.cohortAdjacencyPrimary,
        cohortAdjacencyAllPairs: net.cohortAdjacencyAllPairs,
        topHubs: net.topHubs,
        totalBetweennessSum: net.totalBetweennessSum,
        weaklyConnectedComponents: net.weaklyConnectedComponents,
        namedLineageClusters: net.namedLineageClusters,
        reconsolidationMetrics: net.reconsolidationMetrics,
        chinaControlMetrics: net.chinaControlMetrics,
        hypothesisTests: net.hypothesisTests
      },
      stances: {
        pooledCrossTopicHypocrisyScore: null,
        methodologyNote: shifts.methodologyNote,
        minEarlierDate: shifts.minEarlierDate,
        maxLaterDate: shifts.maxLaterDate,
        medianShiftSpanYears: shifts.medianShiftSpanYears,
        meanShiftSpanYears: shifts.meanShiftSpanYears,
        byTopic: shifts.byTopic,
        byAlignment: shifts.byAlignment,
        topicByAlignmentMatrix: shifts.topicByAlignmentMatrix,
        cohortByAlignmentPrimary: shifts.cohortByAlignmentPrimary,
        cohortByAlignmentAllMemberships: shifts.cohortByAlignmentAllMemberships,
        institutionalRoleSplit: shifts.institutionalRoleSplit,
        crossRingCouplings: shifts.crossRingCouplings,
        hypothesisTests: shifts.hypothesisTests
      },
      agency: {
        pooledAgencyVsStructureScore: null,
        methodologyNote: agency.methodologyNote,
        ring1aOpennessByOrg: agency.ring1aOpennessByOrg,
        ring2SiliconAndSpof: agency.ring2SiliconAndSpof,
        ring2CapitalAndSpv: agency.ring2CapitalAndSpv,
        ring2bRoboticsReality: agency.ring2bRoboticsReality,
        ring3bStrata: agency.ring3bStrata,
        counterfactualCases: agency.counterfactualCases,
        ring4BlockersAndRegimes: agency.ring4BlockersAndRegimes,
        hypothesisTests: agency.hypothesisTests
      }
    }
  } finally {
    db.close()
  }
}
