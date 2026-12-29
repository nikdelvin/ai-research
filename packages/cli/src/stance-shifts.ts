import type { Database } from 'bun:sqlite'
import { analyzePeopleNetwork } from './people-network.ts'

export const STANCE_TOPICS = [
  'open_vs_closed_weights',
  'nonprofit_vs_forprofit',
  'safety_vs_speed',
  'china_export_controls',
  'robotics_timelines',
  'labor_displacement',
  'regulatory_posture'
] as const

export const STANCE_ALIGNMENTS = ['consistent', 'evolved_openly', 'reversed_or_diverged'] as const

export const FIGURE_COHORTS = [
  'foundational_scientist',
  'frontier_ai_leader',
  'robotics_leader',
  'hardware_spof_steward',
  'hyperscaler_allocator',
  'capital_vc_broker',
  'policy_safety_architect'
] as const

export type StanceTopic = (typeof STANCE_TOPICS)[number]
export type StanceAlignment = (typeof STANCE_ALIGNMENTS)[number]
export type FigureCohort = (typeof FIGURE_COHORTS)[number]

export interface AlignmentCounts {
  readonly consistent: number
  readonly evolved_openly: number
  readonly reversed_or_diverged: number
  readonly total: number
  readonly consistentPct: number
  readonly evolvedOpenlyPct: number
  readonly reversedOrDivergedPct: number
}

export interface RoleStratumSummary {
  readonly stratum: 'academic_and_public_safety' | 'commercial_capital_and_hardware'
  readonly figureIds: readonly string[]
  readonly distinctFiguresInShifts: number
  readonly shiftCount: number
  readonly counts: AlignmentCounts
}

export interface ClaimAuditCouplingBucket {
  readonly label: 'reversed_or_diverged_principals' | 'consistent_only_principals'
  readonly orgIds: readonly string[]
  readonly totalClaims: number
  readonly verified: number
  readonly partially_verified: number
  readonly inflated_or_cherrypicked: number
  readonly falsified: number
  readonly pending: number
  readonly unverifiable: number
  readonly inflatedOrFalsifiedSharePct: number
}

export interface GovernanceDealBucket {
  readonly label: 'reversed_or_diverged_principals' | 'consistent_only_principals'
  readonly orgIds: readonly string[]
  readonly reverseAcquihireDeals: number
  readonly secondaryInsiderDeals: number
  readonly circularEquityComputeDeals: number
  readonly totalMatchedDeals: number
  readonly latestSbcAdjustedFcfOrgs: readonly {
    readonly orgId: string
    readonly fiscalPeriod: string
    readonly sbcUsdB: number | null
    readonly buybacksUsdB: number | null
    readonly sbcAdjustedFcfUsdB: number | null
    readonly buybackToSbcRatio: number | null
  }[]
}

export interface HubCouplingSummary {
  readonly top15HubFigureIds: readonly string[]
  readonly top15HubShifts: AlignmentCounts
  readonly nonHubShifts: AlignmentCounts
  readonly top15HubAvgDegree: number
  readonly nonHubAvgDegree: number
  readonly chinaControlShifts: {
    readonly memberIds: readonly string[]
    readonly shiftCount: number
    readonly counts: AlignmentCounts
  }
}

export interface StanceHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface StanceShiftsReport {
  readonly generatedAt: string
  readonly stepId: 'P6.05'
  readonly pooledCrossTopicHypocrisyScore: null
  readonly methodologyNote: string
  readonly shiftCount: number
  readonly figureCount: number
  readonly distinctFiguresCovered: number
  readonly figureCoveragePct: number
  readonly topicsCovered: number
  readonly alignmentsCovered: number
  readonly minEarlierDate: string | null
  readonly maxLaterDate: string | null
  readonly medianShiftSpanYears: number | null
  readonly meanShiftSpanYears: number | null
  readonly shaAnchoredShiftCount: number
  readonly shaAnchoredShiftSharePct: number
  readonly allSourcesShaVerifiedCount: number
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

interface KeyFigureOrgRow {
  readonly id: string
  readonly full_name: string
  readonly cohorts: string
  readonly primary_org_id: string
  readonly org_type: string | null
}

interface StanceShiftViewRow {
  readonly shift_id: string
  readonly figure_id: string
  readonly primary_org_id: string | null
  readonly cohorts: string | null
  readonly topic: StanceTopic
  readonly earlier_date: string
  readonly later_date: string
  readonly shift_span_years: number | null
  readonly revealed_action_alignment: StanceAlignment
  readonly source_count: number
  readonly verified_sha_source_count: number
}

interface ClaimAuditRow {
  readonly issuer_org_id: string
  readonly verification_status: string
}

interface DealRow {
  readonly deal_type: string
  readonly sponsor_org_id: string
}

interface SbcRow {
  readonly org_id: string
  readonly fiscal_period: string
  readonly period_end_date: string
  readonly stock_based_compensation_usd_b: number | null
  readonly share_repurchases_usd_b: number | null
  readonly sbc_adjusted_fcf_usd_b: number | null
  readonly buyback_to_sbc_ratio: number | null
}

const ACADEMIC_SAFETY_COHORTS = new Set<string>(['foundational_scientist', 'policy_safety_architect'])
const ACADEMIC_SAFETY_ORG_TYPES = new Set<string>([
  'academic',
  'eval_org',
  'sovereign',
  'nonprofit',
  'industry_consortium'
])
const CHINA_CONTROL_IDS = ['liang-wenfeng', 'wang-xingxing', 'peng-zhihui', 'ren-zhengfei'] as const

const round = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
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

const makeAlignmentCounts = (consistent: number, evolved: number, reversed: number): AlignmentCounts => {
  const total = consistent + evolved + reversed
  return {
    consistent,
    evolved_openly: evolved,
    reversed_or_diverged: reversed,
    total,
    consistentPct: total > 0 ? round((consistent / total) * 100, 1) : 0,
    evolvedOpenlyPct: total > 0 ? round((evolved / total) * 100, 1) : 0,
    reversedOrDivergedPct: total > 0 ? round((reversed / total) * 100, 1) : 0
  }
}

const countAlignments = (rows: readonly StanceShiftViewRow[]): AlignmentCounts => {
  let c = 0
  let e = 0
  let r = 0
  for (const row of rows) {
    if (row.revealed_action_alignment === 'consistent') c += 1
    else if (row.revealed_action_alignment === 'evolved_openly') e += 1
    else if (row.revealed_action_alignment === 'reversed_or_diverged') r += 1
  }
  return makeAlignmentCounts(c, e, r)
}

const median = (vals: readonly number[]): number | null => {
  if (vals.length === 0) return null
  const sorted = [...vals].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return round(sorted[mid] ?? 0, 2)
  const left = sorted[mid - 1] ?? 0
  const right = sorted[mid] ?? 0
  return round((left + right) / 2, 2)
}

const isAcademicAndPublicSafety = (cohorts: readonly string[], orgType: string | null): boolean => {
  if (cohorts.length === 0 || !orgType) return false
  return cohorts.every((c) => ACADEMIC_SAFETY_COHORTS.has(c)) && ACADEMIC_SAFETY_ORG_TYPES.has(orgType)
}

const buildClaimBucket = (
  label: ClaimAuditCouplingBucket['label'],
  orgIds: readonly string[],
  claimsByOrg: ReadonlyMap<string, readonly ClaimAuditRow[]>
): ClaimAuditCouplingBucket => {
  let verified = 0
  let partiallyVerified = 0
  let inflated = 0
  let falsified = 0
  let pending = 0
  let unverifiable = 0
  const matchedOrgs = new Set<string>()
  for (const orgId of orgIds) {
    const orgClaims = claimsByOrg.get(orgId)
    if (!orgClaims || orgClaims.length === 0) continue
    matchedOrgs.add(orgId)
    for (const c of orgClaims) {
      if (c.verification_status === 'verified') verified += 1
      else if (c.verification_status === 'partially_verified') partiallyVerified += 1
      else if (c.verification_status === 'inflated_or_cherrypicked') inflated += 1
      else if (c.verification_status === 'falsified') falsified += 1
      else if (c.verification_status === 'pending') pending += 1
      else if (c.verification_status === 'unverifiable') unverifiable += 1
    }
  }
  const totalClaims = verified + partiallyVerified + inflated + falsified + pending + unverifiable
  return {
    label,
    orgIds: [...matchedOrgs].sort(),
    totalClaims,
    verified,
    partially_verified: partiallyVerified,
    inflated_or_cherrypicked: inflated,
    falsified,
    pending,
    unverifiable,
    inflatedOrFalsifiedSharePct: totalClaims > 0 ? round(((inflated + falsified) / totalClaims) * 100, 1) : 0
  }
}

const buildDealBucket = (
  label: GovernanceDealBucket['label'],
  orgIds: readonly string[],
  dealsByOrg: ReadonlyMap<string, readonly DealRow[]>,
  latestSbcByOrg: ReadonlyMap<string, SbcRow>
): GovernanceDealBucket => {
  let reverseAcquihireDeals = 0
  let secondaryInsiderDeals = 0
  let circularEquityComputeDeals = 0
  const matchedOrgs = new Set<string>()
  const latestSbcAdjustedFcfOrgs: GovernanceDealBucket['latestSbcAdjustedFcfOrgs'][number][] = []

  for (const orgId of [...orgIds].sort()) {
    const orgDeals = dealsByOrg.get(orgId) ?? []
    for (const d of orgDeals) {
      if (d.deal_type === 'reverse_acquihire_license_hire') reverseAcquihireDeals += 1
      else if (d.deal_type === 'secondary_tender_or_insider_liquidity') secondaryInsiderDeals += 1
      else if (d.deal_type === 'circular_equity_compute_loop') circularEquityComputeDeals += 1
      else continue
      matchedOrgs.add(orgId)
    }
    const sbc = latestSbcByOrg.get(orgId)
    if (sbc) {
      latestSbcAdjustedFcfOrgs.push({
        orgId: sbc.org_id,
        fiscalPeriod: sbc.fiscal_period,
        sbcUsdB: sbc.stock_based_compensation_usd_b,
        buybacksUsdB: sbc.share_repurchases_usd_b,
        sbcAdjustedFcfUsdB: sbc.sbc_adjusted_fcf_usd_b,
        buybackToSbcRatio: sbc.buyback_to_sbc_ratio
      })
    }
  }

  return {
    label,
    orgIds: [...matchedOrgs].sort(),
    reverseAcquihireDeals,
    secondaryInsiderDeals,
    circularEquityComputeDeals,
    totalMatchedDeals: reverseAcquihireDeals + secondaryInsiderDeals + circularEquityComputeDeals,
    latestSbcAdjustedFcfOrgs
  }
}

const hasTable = (db: Database, name: string): boolean => {
  const row = db
    .query("SELECT 1 AS ok FROM sqlite_master WHERE type IN ('table', 'view') AND name = ? LIMIT 1")
    .get(name) as { ok: number } | null
  return row?.ok === 1
}

/**
 * Deterministic Ring 3B (P6.05) longitudinal worldview evolution & stated-vs-revealed-preference analyzer.
 * Strictly stratified by topic, cohort, and institutional role with `pooledCrossTopicHypocrisyScore: null`
 * (zero composite personal moral scoring).
 */
export const analyzeStanceShifts = (db: Database): StanceShiftsReport => {
  const figures = db
    .query(
      'SELECT kf.id, kf.full_name, kf.cohorts, kf.primary_org_id, o.org_type FROM key_figures kf LEFT JOIN orgs o ON o.id = kf.primary_org_id ORDER BY kf.id ASC'
    )
    .all() as KeyFigureOrgRow[]

  const shifts = db
    .query(
      'SELECT shift_id, figure_id, primary_org_id, cohorts, topic, earlier_date, later_date, shift_span_years, revealed_action_alignment, source_count, verified_sha_source_count FROM v_figure_stance_shifts ORDER BY shift_id ASC'
    )
    .all() as StanceShiftViewRow[]

  const figureMap = new Map<string, { id: string; cohorts: string[]; primaryOrgId: string; orgType: string | null }>()
  for (const f of figures) {
    figureMap.set(f.id, {
      id: f.id,
      cohorts: parseStringArray(f.cohorts),
      primaryOrgId: f.primary_org_id,
      orgType: f.org_type
    })
  }

  const byTopic = Object.fromEntries(STANCE_TOPICS.map((t) => [t, 0])) as Record<StanceTopic, number>
  const byAlignment = Object.fromEntries(STANCE_ALIGNMENTS.map((a) => [a, 0])) as Record<StanceAlignment, number>
  const topicRows = new Map<StanceTopic, StanceShiftViewRow[]>()
  for (const t of STANCE_TOPICS) topicRows.set(t, [])

  const cohortPrimaryRows = new Map<FigureCohort, StanceShiftViewRow[]>()
  const cohortAllRows = new Map<FigureCohort, StanceShiftViewRow[]>()
  for (const c of FIGURE_COHORTS) {
    cohortPrimaryRows.set(c, [])
    cohortAllRows.set(c, [])
  }

  const distinctFigures = new Set<string>()
  const spans: number[] = []
  let minEarlierDate: string | null = null
  let maxLaterDate: string | null = null
  let shaAnchoredShiftCount = 0
  let allSourcesShaVerifiedCount = 0

  const acadShifts: StanceShiftViewRow[] = []
  const commShifts: StanceShiftViewRow[] = []
  const acadFigsInShifts = new Set<string>()
  const commFigsInShifts = new Set<string>()

  const reversedPrincipalOrgs = new Set<string>()
  const consistentPrincipalOrgs = new Set<string>()
  const figureAlignments = new Map<string, Set<StanceAlignment>>()

  for (const s of shifts) {
    distinctFigures.add(s.figure_id)
    byTopic[s.topic] = (byTopic[s.topic] ?? 0) + 1
    byAlignment[s.revealed_action_alignment] = (byAlignment[s.revealed_action_alignment] ?? 0) + 1
    topicRows.get(s.topic)?.push(s)

    if (typeof s.shift_span_years === 'number' && Number.isFinite(s.shift_span_years)) {
      spans.push(s.shift_span_years)
    }
    if (minEarlierDate === null || s.earlier_date < minEarlierDate) minEarlierDate = s.earlier_date
    if (maxLaterDate === null || s.later_date > maxLaterDate) maxLaterDate = s.later_date
    if (s.verified_sha_source_count >= 1) shaAnchoredShiftCount += 1
    if (s.verified_sha_source_count === s.source_count && s.source_count > 0) allSourcesShaVerifiedCount += 1

    const fInfo = figureMap.get(s.figure_id)
    const cohorts = fInfo?.cohorts ?? parseStringArray(s.cohorts)
    const primaryCohort = cohorts[0] as FigureCohort | undefined
    if (primaryCohort && cohortPrimaryRows.has(primaryCohort)) {
      cohortPrimaryRows.get(primaryCohort)?.push(s)
    }
    for (const c of cohorts as FigureCohort[]) {
      if (cohortAllRows.has(c)) cohortAllRows.get(c)?.push(s)
    }

    if (isAcademicAndPublicSafety(cohorts, fInfo?.orgType ?? null)) {
      acadShifts.push(s)
      acadFigsInShifts.add(s.figure_id)
    } else {
      commShifts.push(s)
      commFigsInShifts.add(s.figure_id)
    }

    const alignSet = figureAlignments.get(s.figure_id) ?? new Set<StanceAlignment>()
    alignSet.add(s.revealed_action_alignment)
    figureAlignments.set(s.figure_id, alignSet)
  }

  // Classify orgs based on their audited principals (mutually exclusive: reversed beats consistent-only)
  for (const [figId, alignSet] of figureAlignments.entries()) {
    const orgId = figureMap.get(figId)?.primaryOrgId
    if (!orgId) continue
    if (alignSet.has('reversed_or_diverged')) {
      reversedPrincipalOrgs.add(orgId)
    } else if (alignSet.has('consistent') && !alignSet.has('evolved_openly')) {
      consistentPrincipalOrgs.add(orgId)
    }
  }
  for (const orgId of reversedPrincipalOrgs) consistentPrincipalOrgs.delete(orgId)

  // Mirror Google DeepMind / Alphabet corporate umbrella without double-counting claims
  const claimOrgsReversed = new Set<string>(reversedPrincipalOrgs)
  const claimOrgsConsistent = new Set<string>(consistentPrincipalOrgs)
  if (claimOrgsReversed.has('alphabet') && !claimOrgsReversed.has('google-deepmind')) {
    claimOrgsReversed.add('google-deepmind')
    claimOrgsConsistent.delete('google-deepmind')
  }

  const topicByAlignmentMatrix = {} as Record<StanceTopic, AlignmentCounts>
  for (const t of STANCE_TOPICS) topicByAlignmentMatrix[t] = countAlignments(topicRows.get(t) ?? [])

  const cohortByAlignmentPrimary = {} as Record<FigureCohort, AlignmentCounts>
  const cohortByAlignmentAllMemberships = {} as Record<FigureCohort, AlignmentCounts>
  for (const c of FIGURE_COHORTS) {
    cohortByAlignmentPrimary[c] = countAlignments(cohortPrimaryRows.get(c) ?? [])
    cohortByAlignmentAllMemberships[c] = countAlignments(cohortAllRows.get(c) ?? [])
  }

  const acadFigIdsAll = figures
    .filter((f) => isAcademicAndPublicSafety(parseStringArray(f.cohorts), f.org_type))
    .map((f) => f.id)
  const commFigIdsAll = figures
    .filter((f) => !isAcademicAndPublicSafety(parseStringArray(f.cohorts), f.org_type))
    .map((f) => f.id)

  const institutionalRoleSplit: readonly [RoleStratumSummary, RoleStratumSummary] = [
    {
      stratum: 'academic_and_public_safety',
      figureIds: acadFigIdsAll,
      distinctFiguresInShifts: acadFigsInShifts.size,
      shiftCount: acadShifts.length,
      counts: countAlignments(acadShifts)
    },
    {
      stratum: 'commercial_capital_and_hardware',
      figureIds: commFigIdsAll,
      distinctFiguresInShifts: commFigsInShifts.size,
      shiftCount: commShifts.length,
      counts: countAlignments(commShifts)
    }
  ]

  // Cross-ring coupling 1: v_claim_audits (P4.25 / P5.03)
  const claimsByOrg = new Map<string, ClaimAuditRow[]>()
  if (hasTable(db, 'v_claim_audits')) {
    const claimRows = db.query('SELECT issuer_org_id, verification_status FROM v_claim_audits').all() as ClaimAuditRow[]
    for (const row of claimRows) {
      const list = claimsByOrg.get(row.issuer_org_id) ?? []
      list.push(row)
      claimsByOrg.set(row.issuer_org_id, list)
    }
  }
  const claimAudits: readonly [ClaimAuditCouplingBucket, ClaimAuditCouplingBucket] = [
    buildClaimBucket('reversed_or_diverged_principals', [...claimOrgsReversed], claimsByOrg),
    buildClaimBucket('consistent_only_principals', [...claimOrgsConsistent], claimsByOrg)
  ]

  // Cross-ring coupling 2: structured_financing_deals + v_governance_forensics_sbc (P4.17)
  const dealsByOrg = new Map<string, DealRow[]>()
  if (hasTable(db, 'structured_financing_deals')) {
    const dealRows = db.query('SELECT deal_type, sponsor_org_id FROM structured_financing_deals').all() as DealRow[]
    for (const row of dealRows) {
      const list = dealsByOrg.get(row.sponsor_org_id) ?? []
      list.push(row)
      dealsByOrg.set(row.sponsor_org_id, list)
    }
  }
  const latestSbcByOrg = new Map<string, SbcRow>()
  if (hasTable(db, 'v_governance_forensics_sbc')) {
    const sbcRows = db
      .query(
        "SELECT org_id, fiscal_period, period_end_date, stock_based_compensation_usd_b, share_repurchases_usd_b, sbc_adjusted_fcf_usd_b, buyback_to_sbc_ratio FROM v_governance_forensics_sbc ORDER BY org_id ASC, period_end_date DESC, CASE WHEN period_kind = 'quarterly' THEN 0 ELSE 1 END ASC"
      )
      .all() as SbcRow[]
    for (const row of sbcRows) {
      if (!latestSbcByOrg.has(row.org_id)) latestSbcByOrg.set(row.org_id, row)
    }
  }
  const governanceAndFinancing: readonly [GovernanceDealBucket, GovernanceDealBucket] = [
    buildDealBucket('reversed_or_diverged_principals', [...reversedPrincipalOrgs], dealsByOrg, latestSbcByOrg),
    buildDealBucket('consistent_only_principals', [...consistentPrincipalOrgs], dealsByOrg, latestSbcByOrg)
  ]

  // Cross-ring coupling 3: P6.04 Brandes hubs
  const networkAvailable = hasTable(db, 'v_figure_relationships')
  let top15Ids: string[] = []
  const degreeByFigure = new Map<string, number>()
  if (networkAvailable) {
    const net = analyzePeopleNetwork(db)
    top15Ids = net.topHubs.map((h) => h.id)
    for (const h of net.topHubs) degreeByFigure.set(h.id, h.totalDegree)
    const relCounts = db
      .query(
        'SELECT source_figure_id AS fig, COUNT(*) AS cnt FROM v_figure_relationships GROUP BY source_figure_id UNION ALL SELECT target_figure_id AS fig, COUNT(*) AS cnt FROM v_figure_relationships GROUP BY target_figure_id'
      )
      .all() as { fig: string; cnt: number }[]
    const fullDeg = new Map<string, number>()
    for (const rc of relCounts) fullDeg.set(rc.fig, (fullDeg.get(rc.fig) ?? 0) + rc.cnt)
    for (const [k, v] of fullDeg.entries()) degreeByFigure.set(k, v)
  }
  const top15Set = new Set(top15Ids)
  const top15Shifts = shifts.filter((s) => top15Set.has(s.figure_id))
  const nonHubShifts = shifts.filter((s) => !top15Set.has(s.figure_id))
  const avgDeg = (figIds: readonly string[]): number => {
    if (figIds.length === 0) return 0
    const sum = figIds.reduce((acc, id) => acc + (degreeByFigure.get(id) ?? 0), 0)
    return round(sum / figIds.length, 2)
  }
  const top15DistinctInShifts = [...new Set(top15Shifts.map((s) => s.figure_id))]
  const nonHubDistinctInShifts = [...new Set(nonHubShifts.map((s) => s.figure_id))]
  const chinaSet = new Set<string>(CHINA_CONTROL_IDS)
  const chinaShifts = shifts.filter((s) => chinaSet.has(s.figure_id))

  const meanSpan = spans.length > 0 ? round(spans.reduce((a, b) => a + b, 0) / spans.length, 2) : null
  const acadCounts = institutionalRoleSplit[0].counts
  const commCounts = institutionalRoleSplit[1].counts
  const revClaims = claimAudits[0]
  const conClaims = claimAudits[1]
  const revDeals = governanceAndFinancing[0]
  const conDeals = governanceAndFinancing[1]

  const h1Supported =
    acadCounts.total > 0 && commCounts.total > 0 && commCounts.reversedOrDivergedPct > acadCounts.reversedOrDivergedPct
  const h2Verdict: StanceHypothesisCheck['verdict'] =
    acadCounts.total > 0 &&
    commCounts.total > 0 &&
    acadCounts.evolvedOpenlyPct > commCounts.evolvedOpenlyPct &&
    revDeals.totalMatchedDeals > conDeals.totalMatchedDeals
      ? 'supported'
      : acadCounts.total > 0 &&
          commCounts.total > 0 &&
          (acadCounts.evolvedOpenlyPct > commCounts.evolvedOpenlyPct ||
            revDeals.totalMatchedDeals > conDeals.totalMatchedDeals)
        ? 'mixed_conditional'
        : 'refuted'
  const h3Mixed = commCounts.consistent >= 8 && commCounts.consistentPct >= 20

  const hypothesisTests: readonly StanceHypothesisCheck[] = [
    {
      id: 'H1',
      title: 'Commercial Incentive Gradient in Reversal Concentration',
      verdict: h1Supported ? 'supported' : 'refuted',
      keyMetrics: [
        `academic_and_public_safety: ${acadCounts.reversed_or_diverged}/${acadCounts.total} reversed (${acadCounts.reversedOrDivergedPct}%), ${acadCounts.evolved_openly}/${acadCounts.total} evolved_openly (${acadCounts.evolvedOpenlyPct}%)`,
        `commercial_capital_and_hardware: ${commCounts.reversed_or_diverged}/${commCounts.total} reversed (${commCounts.reversedOrDivergedPct}%), ${commCounts.evolved_openly}/${commCounts.total} evolved_openly (${commCounts.evolvedOpenlyPct}%)`,
        `nonprofit_vs_forprofit reversed: ${topicByAlignmentMatrix.nonprofit_vs_forprofit.reversed_or_diverged}/${topicByAlignmentMatrix.nonprofit_vs_forprofit.total} (${topicByAlignmentMatrix.nonprofit_vs_forprofit.reversedOrDivergedPct}%)`,
        `open_vs_closed_weights reversed: ${topicByAlignmentMatrix.open_vs_closed_weights.reversed_or_diverged}/${topicByAlignmentMatrix.open_vs_closed_weights.total} (${topicByAlignmentMatrix.open_vs_closed_weights.reversedOrDivergedPct}%)`
      ],
      steelmannedCounterEvidence:
        'Commercial operators face 1,000x training-cost scaling since 2015, binding quarterly fiduciary duties, and race-to-deploy survival pressure that pure academic or public-service scientists do not face; observed governance and weight-release shifts may reflect lawful adaptation to capital intensity rather than bad faith.',
      falsificationTrigger:
        'Refuted if expanding the canonical roster to >= 100 randomly sampled commercial and academic AI leaders yields an academic reversal share >= the commercial reversal share across comparable multi-year windows.'
    },
    {
      id: 'H2',
      title: 'Open Scientific Revision vs. Governance-Locked Divergence',
      verdict: h2Verdict,
      keyMetrics: [
        `P4.25/P5.03 claim_audits (reversed-principal orgs): ${revClaims.inflated_or_cherrypicked + revClaims.falsified}/${revClaims.totalClaims} inflated/falsified (${revClaims.inflatedOrFalsifiedSharePct}%) across ${revClaims.orgIds.join(', ') || 'none'}`,
        `P4.25/P5.03 claim_audits (consistent-only orgs): ${conClaims.inflated_or_cherrypicked + conClaims.falsified}/${conClaims.totalClaims} inflated/falsified (${conClaims.inflatedOrFalsifiedSharePct}%) across ${conClaims.orgIds.join(', ') || 'none'}`,
        `P4.17 structured deals (reversed-principal orgs): ${revDeals.totalMatchedDeals} (${revDeals.reverseAcquihireDeals} reverse-acquihire, ${revDeals.secondaryInsiderDeals} secondary/insider, ${revDeals.circularEquityComputeDeals} circular-equity)`,
        `P4.17 structured deals (consistent-only orgs): ${conDeals.totalMatchedDeals} (${conDeals.reverseAcquihireDeals} reverse-acquihire, ${conDeals.secondaryInsiderDeals} secondary/insider, ${conDeals.circularEquityComputeDeals} circular-equity)`
      ],
      steelmannedCounterEvidence:
        'Leading frontier labs generate both more public claims and more structured compute financings simply because they operate at higher capital scale; auditing headline-selected firms introduces exposure-volume bias relative to smaller or private consistent-only firms.',
      falsificationTrigger:
        'Refuted if normalized per-$10B-CapEx claim-inflation rates and structured-financing incidence across 2027-2030 show no difference between reversed_or_diverged and consistent-only corporate sponsors.'
    },
    {
      id: 'H3',
      title: 'Commercial Consistency Controls Against Structural Determinism',
      verdict: h3Mixed ? 'mixed_conditional' : 'refuted',
      keyMetrics: [
        `commercial_capital_and_hardware consistent: ${commCounts.consistent}/${commCounts.total} (${commCounts.consistentPct}%)`,
        `china_control consistent: ${countAlignments(chinaShifts).consistent}/${chinaShifts.length} (${countAlignments(chinaShifts).consistentPct}%)`,
        `top15 Brandes hubs reversed: ${countAlignments(top15Shifts).reversed_or_diverged}/${top15Shifts.length} (${countAlignments(top15Shifts).reversedOrDivergedPct}%) vs non-hub: ${countAlignments(nonHubShifts).reversed_or_diverged}/${nonHubShifts.length} (${countAlignments(nonHubShifts).reversedOrDivergedPct}%)`
      ],
      steelmannedCounterEvidence:
        'Many commercial consistent controls (TSMC pure-play foundry neutrality, NVIDIA CUDA openness/anti-ban stance, DeepSeek MIT open-weights, Unitree BOM compression) possess business models directly rewarded by maintaining their stated stance, meaning consistency itself is often incentive-aligned rather than purely principled sacrifice.',
      falsificationTrigger:
        'Refuted as a determinism counter-example if >= 50% of those commercial control orgs (TSMC, NVIDIA, DeepSeek, Unitree, AMI Labs) reverse their core founding architecture/licensing stances by 2030 under comparable competitive pressure.'
    }
  ]

  return {
    generatedAt: new Date().toISOString(),
    stepId: 'P6.05',
    pooledCrossTopicHypocrisyScore: null,
    methodologyNote:
      'Strictly behavioral public-record longitudinal audit across 7 topics and 3 revealed-action alignments with unique (figure_id, topic) cells. Zero composite cross-topic hypocrisy score and zero clinical/motive attribution.',
    shiftCount: shifts.length,
    figureCount: figures.length,
    distinctFiguresCovered: distinctFigures.size,
    figureCoveragePct: figures.length > 0 ? round((distinctFigures.size / figures.length) * 100, 1) : 0,
    topicsCovered: STANCE_TOPICS.filter((t) => byTopic[t] > 0).length,
    alignmentsCovered: STANCE_ALIGNMENTS.filter((a) => byAlignment[a] > 0).length,
    minEarlierDate,
    maxLaterDate,
    medianShiftSpanYears: median(spans),
    meanShiftSpanYears: meanSpan,
    shaAnchoredShiftCount,
    shaAnchoredShiftSharePct: shifts.length > 0 ? round((shaAnchoredShiftCount / shifts.length) * 100, 1) : 0,
    allSourcesShaVerifiedCount,
    byTopic,
    byAlignment,
    topicByAlignmentMatrix,
    cohortByAlignmentPrimary,
    cohortByAlignmentAllMemberships,
    institutionalRoleSplit,
    crossRingCouplings: {
      claimAudits,
      claimAuditMappingNote:
        'Primary org_id join against v_claim_audits; google-deepmind inherits alphabet principal status for non-double-counted corporate umbrella mapping. tesla is mapped directly via elon-musk (primary_org_id="tesla"), while xai (8 claims) is excluded from the primary-org join because xai appears only under elon-musk.affiliated_org_ids (avoiding multi-org affiliate double-attribution).',
      governanceAndFinancing,
      networkHubs: {
        top15HubFigureIds: top15Ids,
        top15HubShifts: countAlignments(top15Shifts),
        nonHubShifts: countAlignments(nonHubShifts),
        top15HubAvgDegree: avgDeg(top15DistinctInShifts),
        nonHubAvgDegree: avgDeg(nonHubDistinctInShifts),
        chinaControlShifts: {
          memberIds: [...CHINA_CONTROL_IDS],
          shiftCount: chinaShifts.length,
          counts: countAlignments(chinaShifts)
        }
      }
    },
    hypothesisTests
  }
}

export const formatStanceShiftsReport = (report: StanceShiftsReport): string => {
  const [acad, comm] = report.institutionalRoleSplit
  const [revClaims, conClaims] = report.crossRingCouplings.claimAudits
  const [revDeals, conDeals] = report.crossRingCouplings.governanceAndFinancing
  const nh = report.crossRingCouplings.networkHubs
  return [
    `=== Ring 3B Stance-Shift & Revealed-Preference Audit (${report.stepId}) ===`,
    `Shifts: ${report.shiftCount} | Figures: ${report.distinctFiguresCovered}/${report.figureCount} (${report.figureCoveragePct}%) | Topics: ${report.topicsCovered}/7 | Alignments: ${report.alignmentsCovered}/3`,
    `Span: ${report.minEarlierDate ?? 'n/a'} .. ${report.maxLaterDate ?? 'n/a'} | Median=${report.medianShiftSpanYears ?? 'n/a'} yr | Mean=${report.meanShiftSpanYears ?? 'n/a'} yr`,
    `SHA-256 anchored: ${report.shaAnchoredShiftCount}/${report.shiftCount} (${report.shaAnchoredShiftSharePct}%) | All sources SHA-verified: ${report.allSourcesShaVerifiedCount}`,
    `Pooled hypocrisy index: ${String(report.pooledCrossTopicHypocrisyScore)} (strictly stratified only)`,
    `Alignments: consistent=${report.byAlignment.consistent}, evolved_openly=${report.byAlignment.evolved_openly}, reversed_or_diverged=${report.byAlignment.reversed_or_diverged}`,
    `Role Split:`,
    `  academic_and_public_safety (${acad.distinctFiguresInShifts}/${acad.figureIds.length} figs, ${acad.shiftCount} shifts): consistent=${acad.counts.consistent} (${acad.counts.consistentPct}%), evolved=${acad.counts.evolved_openly} (${acad.counts.evolvedOpenlyPct}%), reversed=${acad.counts.reversed_or_diverged} (${acad.counts.reversedOrDivergedPct}%)`,
    `  commercial_capital_and_hardware (${comm.distinctFiguresInShifts}/${comm.figureIds.length} figs, ${comm.shiftCount} shifts): consistent=${comm.counts.consistent} (${comm.counts.consistentPct}%), evolved=${comm.counts.evolved_openly} (${comm.counts.evolvedOpenlyPct}%), reversed=${comm.counts.reversed_or_diverged} (${comm.counts.reversedOrDivergedPct}%)`,
    `Cross-Ring Couplings:`,
    `  v_claim_audits reversed-orgs: ${revClaims.inflated_or_cherrypicked + revClaims.falsified}/${revClaims.totalClaims} inflated/falsified (${revClaims.inflatedOrFalsifiedSharePct}%) vs consistent-only: ${conClaims.inflated_or_cherrypicked + conClaims.falsified}/${conClaims.totalClaims} (${conClaims.inflatedOrFalsifiedSharePct}%)`,
    `  P4.17 deals reversed-orgs: ${revDeals.totalMatchedDeals} vs consistent-only: ${conDeals.totalMatchedDeals}`,
    `  P6.04 top-15 hubs reversed: ${nh.top15HubShifts.reversed_or_diverged}/${nh.top15HubShifts.total} (${nh.top15HubShifts.reversedOrDivergedPct}%, avgDeg=${nh.top15HubAvgDegree}) vs non-hub: ${nh.nonHubShifts.reversed_or_diverged}/${nh.nonHubShifts.total} (${nh.nonHubShifts.reversedOrDivergedPct}%, avgDeg=${nh.nonHubAvgDegree})`,
    `  China control (${nh.chinaControlShifts.shiftCount} shifts): consistent=${nh.chinaControlShifts.counts.consistent}, evolved=${nh.chinaControlShifts.counts.evolved_openly}, reversed=${nh.chinaControlShifts.counts.reversed_or_diverged}`
  ].join('\n')
}
