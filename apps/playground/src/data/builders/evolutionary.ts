import { Database } from 'bun:sqlite'
import { type PowerEquilibriaForecastSlice, scoreForecasts } from '../../../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzePowerEquilibria,
  type BeckerStiglerBowlesResult,
  type CanonicalScenarioOutput,
  type CounterEvidencePillar,
  type GaussianTraitResult,
  type HypothesisEvaluation,
  type NowakEscapeCheck,
  type PerdomoWedgeResult,
  type PowerEquilibriaReport
} from '../../../../../packages/cli/src/power-equilibria.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type {
  BeckerStiglerBowlesResult,
  CanonicalScenarioOutput,
  CounterEvidencePillar,
  GaussianTraitResult,
  HypothesisEvaluation,
  NowakEscapeCheck,
  PerdomoWedgeResult,
  PowerEquilibriaForecastSlice
}

export const REFUTATION_CUE_RE =
  /\b(not|myth|refute[sd]?|falsif|reductiv|oversimplif|mischaract|rather than|≠|contrast|fail(?:s|ed)? to replicate|limited|parochial)\b/i

export const AFFIRMATIVE_MYTH_RE =
  /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i

export const GOLDWATER_LABEL_RE =
  /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i

export const ACCOUNTABILITY_AND_PRECISION_NOTICE =
  'Strictly peer-reviewed neuroscience, evolutionary game theory, and public corporate/regulatory filings (Paper IX / Ring 3D). Zero pop-neuroscience clichés in affirmative prose, zero Goldwater clinical diagnostic labels, zero cross-unit/cross-horizon scalar pooling (pooledPowerEquilibriumScore === null), and zero investment advice. Two-Layer Accountability Separation: structural incentive convergence explains concentration and defection gradients without extinguishing statutory, fiduciary, disclosure, or antitrust accountability.'

export const EXPECTED_PHASE9_NULL_SHA_IDS = ['src-p906-ca-sb53-2025', 'src-p906-mc-38597-us-gov-veto'] as const

export interface EvolutionaryDicts {
  readonly srcs: readonly string[]
  readonly orgs: readonly string[]
  readonly orgNames: readonly string[]
  readonly tiers: readonly string[]
}

export interface EvolutionaryMeta {
  readonly generatedAt: string
  readonly loopCount: number
  readonly neuromodulatorClassCount: number
  readonly conservationTierCount: number
  readonly loopSourceEdges: number
  readonly caseCount: number
  readonly powerEssCount: number
  readonly coopCommonsCount: number
  readonly contestedMixedCount: number
  readonly domainScaleCount: number
  readonly factorialCellsFilled: number
  readonly orgLinkedCaseCount: number
  readonly bioCulturalEmptyOrgCaseCount: number
  readonly linkedOrgCount: number
  readonly caseSourceEdges: number
  readonly lmOtherCount: number
  readonly gammaOtherCount: number
  readonly forecastCount: number
  readonly preregisteredForecastCount: number
  readonly externalForecastCount: number
  readonly prospectiveBrierNullCount: number
  readonly resolvedForecastCount: number
  readonly forecastNullShaRowCount: number
  readonly findingCount: number
  readonly milestoneCount: number
  readonly reverseAcquihireCount: number
  readonly reverseAcquihireTotalUsdB: number
  readonly reverseAcquihireUndisclosedCount: number
  readonly phase9SourceCount: number
  readonly phase9ShaVerifiedCount: number
  readonly phase9NullShaCount: number
  readonly phase9NullShaSourceIds: readonly string[]
  readonly phase9CitedSourceCount: number
  readonly phase9TotalCitations: number
  readonly phase9DigestCount: number
  readonly phase9OpenCardCount: number
  readonly linkedSourceCount: number
  readonly linkedSourceShaVerifiedCount: number
  readonly pooledPowerEquilibriumScore: null
  readonly antiPoolingPolicy: string
  readonly accountabilityAndPrecisionNotice: string
}

/**
 * [0:id, 1:systemName, 2:primaryClass, 3:conservationLevel, 4:conservationOrder,
 *  5:classOrder, 6:coreComputationalRole, 7:possessionLoopRole, 8:incentiveMapping,
 *  9:popularMythCorrected, 10:prosocialCounterMechanism, 11:srcIdxs]
 */
export type LoopTuple = readonly [
  string,
  string,
  string,
  string,
  number,
  number,
  string,
  string,
  string,
  string,
  string,
  readonly number[]
]

/**
 * [0:caseId, 1:title, 2:domainScale, 3:polarity, 4:polarityScore, 5:scaleOrder,
 *  6:polarityOrder, 7:tierIdx, 8:lmLockInDegree, 9:gammaTimescaleBucket,
 *  10:statutoryFlag, 11:oscillatoryFlag, 12:performativeFeedbackMechanism,
 *  13:intergenerationalImitationChannel, 14:dominantStrategyDescription,
 *  15:empiricalIndicatorSummary, 16:steelmannedCounterExplanation,
 *  17:falsificationCondition, 18:linkedRingCodes, 19:linkedOrgIdxs,
 *  20:linkedMechanismIds, 21:srcIdxs]
 */
export type CaseTuple = readonly [
  string,
  string,
  string,
  'power_ess_lock_in' | 'cooperative_or_commons_equilibrium' | 'contested_mixed_regime',
  number,
  number,
  number,
  number,
  string,
  string,
  0 | 1,
  0 | 1,
  string,
  string,
  string,
  string,
  string,
  string,
  readonly string[],
  readonly number[],
  readonly string[],
  readonly number[]
]

/**
 * [0:forecastId, 1:questionClusterId, 2:forecasterType, 3:horizonBucket,
 *  4:resolutionDate, 5:questionText, 6:resolutionThreshold, 7:prob, 8:probLow,
 *  9:probHigh, 10:outcomeResolved, 11:isPreregistered, 12:isResolved,
 *  13:brierScore, 14:logLoss, 15:tierIdx, 16:issuerOrgName, 17:srcIdx,
 *  18:hasSha, 19:linkedRegimeIds, 20:linkedBlockerIds, 21:rationaleSummary,
 *  22:counterEvidenceSummary]
 */
export type ForecastTuple = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number,
  number | null,
  number | null,
  number | null,
  0 | 1,
  0 | 1,
  number | null,
  number | null,
  number,
  string | null,
  number,
  0 | 1,
  readonly string[],
  readonly string[],
  string,
  string
]

/**
 * [0:findingId, 1:stepId, 2:findingKind, 3:tierIdx, 4:confidenceLevel, 5:title,
 *  6:headlineClaim, 7:quantitativeEffectSummary, 8:baselineRefuted, 9:counterEvidence,
 *  10:falsificationTrigger, 11:srcIdxs]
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
  readonly number[]
]

/**
 * [0:eventId, 1:date, 2:epochId, 3:category, 4:title, 5:summary, 6:linkedEntityIds, 7:srcIdx]
 */
export type MilestoneTuple = readonly [string, string, string, string, string, string, readonly string[], number]

export interface ReverseAcquihireRecord {
  readonly dealId: string
  readonly dealName: string
  readonly sponsorOrgId: string
  readonly counterpartyOrgs: readonly string[]
  readonly announcedDate: string
  readonly principalUsdB: number
  readonly hsrNotifiedFlag: string
  readonly governanceWorkaroundType: string
  readonly regulatoryReviewStatus: string
  readonly sourceId: string
  readonly undisclosedConsideration: boolean
}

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
  readonly sourceIds: readonly string[]
}

export type EvolutionaryAnalysisSlice = Omit<PowerEquilibriaReport, 'casePanel'>

export interface EvolutionaryPayload {
  readonly dicts: EvolutionaryDicts
  readonly meta: EvolutionaryMeta
  readonly loops: readonly LoopTuple[]
  readonly cases: readonly CaseTuple[]
  readonly forecasts: readonly ForecastTuple[]
  readonly findings: readonly FindingTuple[]
  readonly milestones: readonly MilestoneTuple[]
  readonly reverseAcquihires: readonly ReverseAcquihireRecord[]
  readonly mechanism: MechanismRecord
  readonly analysis: EvolutionaryAnalysisSlice
  readonly forecastSummary: PowerEquilibriaForecastSlice
}

interface RawLoopRow {
  readonly id: string
  readonly system_name: string
  readonly primary_neuromodulator_class: string
  readonly evolutionary_conservation_level: string
  readonly core_computational_role: string
  readonly problem_solving_and_possession_loop_role: string
  readonly economic_and_tech_incentive_mapping: string
  readonly popular_myth_corrected: string
  readonly prosocial_or_balancing_counter_mechanism: string
  readonly source_ids: string
  readonly conservation_order: number
  readonly class_order: number
}

interface RawCaseJoinedRow {
  readonly case_id: string
  readonly title: string
  readonly domain_scale: string
  readonly equilibrium_polarity: 'power_ess_lock_in' | 'cooperative_or_commons_equilibrium' | 'contested_mixed_regime'
  readonly polarity_score: number
  readonly scale_order: number
  readonly polarity_order: number
  readonly evidence_tier: string
  readonly lm_lock_in_degree: string
  readonly gamma_timescale_bucket: string
  readonly statutory_or_sanction_flag: number
  readonly oscillatory_or_contested_flag: number
  readonly performative_feedback_mechanism: string
  readonly intergenerational_imitation_channel: string
  readonly dominant_strategy_description: string
  readonly empirical_indicator_summary: string
  readonly steelmanned_counter_explanation: string
  readonly falsification_condition: string
  readonly linked_ring_codes: string
  readonly linked_org_ids: string
  readonly linked_mechanism_ids: string
  readonly source_ids: string
}

interface RawForecastRow {
  readonly forecast_id: string
  readonly question_cluster_id: string
  readonly forecaster_type: string
  readonly horizon_bucket: string
  readonly resolution_date: string
  readonly question_text: string
  readonly resolution_threshold: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly outcome_resolved: number | null
  readonly is_preregistered: number
  readonly is_resolved: number
  readonly brier_score: number | null
  readonly log_loss: number | null
  readonly evidence_tier: string
  readonly issuer_org_name: string | null
  readonly source_id: string
  readonly source_sha256: string | null
  readonly linked_regime_ids: string
  readonly linked_blocker_ids: string
  readonly rationale_and_anchor_summary: string
  readonly counter_evidence_summary: string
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
  readonly empirical_status: string
  readonly source_ids: string
}

interface RawAcquihireRow {
  readonly deal_id: string
  readonly deal_name: string
  readonly sponsor_org_id: string
  readonly counterparty_orgs: string
  readonly announced_date: string
  readonly principal_or_commitment_usd_b: number
  readonly hsr_notified_flag: string
  readonly governance_workaround_type: string
  readonly regulatory_review_status: string
  readonly source_id: string
}

const makeInterner = () => {
  const list: string[] = []
  const map = new Map<string, number>()
  const intern = (value: string): number => {
    const existing = map.get(value)
    if (existing !== undefined) return existing
    const idx = list.length
    list.push(value)
    map.set(value, idx)
    return idx
  }
  return { list, intern }
}

const assertEq = (label: string, actual: unknown, expected: unknown): void => {
  if (actual !== expected) {
    throw new Error(
      `evolutionary builder assertion failed [${label}]: expected ${String(expected)}, got ${String(actual)}`
    )
  }
}

export const buildEvolutionaryData = (paths?: { readonly dbPath?: string }): EvolutionaryPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const report = analyzePowerEquilibria(dbPath)
  const forecastSummary = scoreForecasts(dbPath).powerEquilibriaSlice

  const srcInterner = makeInterner()
  const tierInterner = makeInterner()
  const orgIdInterner = makeInterner()
  const orgNameLookup = new Map<string, string>()

  const db = new Database(dbPath, { readonly: true })
  let rawLoops: RawLoopRow[] = []
  let rawCases: RawCaseJoinedRow[] = []
  let rawForecasts: RawForecastRow[] = []
  let rawFindings: RawFindingRow[] = []
  let rawMilestones: RawMilestoneRow[] = []
  let rawMech: RawMechanismRow | null = null
  let rawAcquihires: RawAcquihireRow[] = []
  let phase9Prov = {
    total: 0,
    shaOk: 0,
    nullSha: 0,
    citedN: 0,
    cites: 0,
    digests: 0,
    openCards: 0
  }
  let phase9NullShaIds: string[] = []
  let linkedSourceCount = 0
  let linkedSourceShaVerifiedCount = 0

  try {
    rawLoops = db.query('SELECT * FROM v_neuromodulatory_loops').all() as RawLoopRow[]

    rawCases = db
      .query(
        `SELECT
          e.case_id,
          e.title,
          e.domain_scale,
          e.equilibrium_polarity,
          p.polarity_score,
          e.scale_order,
          e.polarity_order,
          e.evidence_tier,
          p.lm_lock_in_degree,
          p.gamma_timescale_bucket,
          p.statutory_or_sanction_flag,
          p.oscillatory_or_contested_flag,
          e.performative_feedback_mechanism,
          e.intergenerational_imitation_channel,
          e.dominant_strategy_description,
          e.empirical_indicator_summary,
          e.steelmanned_counter_explanation,
          e.falsification_condition,
          e.linked_ring_codes,
          e.linked_org_ids,
          e.linked_mechanism_ids,
          e.source_ids
        FROM v_niche_construction_equilibria e
        INNER JOIN v_power_equilibria_panel p ON p.case_id = e.case_id
        ORDER BY e.scale_order ASC, e.polarity_order ASC, e.case_id ASC`
      )
      .all() as RawCaseJoinedRow[]

    rawForecasts = db.query('SELECT * FROM v_power_equilibria_forecast_scorecard').all() as RawForecastRow[]

    rawFindings = db
      .query("SELECT * FROM v_synthesis_findings WHERE step_id LIKE 'P9.%' ORDER BY step_id ASC, finding_id ASC")
      .all() as RawFindingRow[]

    rawMilestones = db
      .query("SELECT * FROM milestones WHERE source_id LIKE 'src-p9%' ORDER BY date ASC, event_id ASC")
      .all() as RawMilestoneRow[]

    rawMech = db
      .query("SELECT * FROM cross_ring_mechanisms WHERE id = 'mech-performative-niche-construction-power-ess'")
      .get() as RawMechanismRow | null

    rawAcquihires = db
      .query(
        `SELECT
          deal_id,
          deal_name,
          sponsor_org_id,
          counterparty_orgs,
          announced_date,
          principal_or_commitment_usd_b,
          hsr_notified_flag,
          governance_workaround_type,
          regulatory_review_status,
          source_id
        FROM structured_financing_deals
        WHERE deal_type = 'reverse_acquihire_license_hire'
        ORDER BY announced_date ASC, deal_id ASC`
      )
      .all() as RawAcquihireRow[]

    const allCaseOrgIds = new Set<string>()
    for (const c of rawCases) {
      for (const oid of parseJsonStringArray(c.linked_org_ids)) {
        allCaseOrgIds.add(oid)
      }
    }
    if (allCaseOrgIds.size > 0) {
      const sortedIds = [...allCaseOrgIds].sort()
      const placeholders = sortedIds.map(() => '?').join(',')
      const orgRows = db.query(`SELECT id, name FROM orgs WHERE id IN (${placeholders})`).all(...sortedIds) as {
        readonly id: string
        readonly name: string
      }[]
      for (const row of orgRows) {
        orgNameLookup.set(row.id, row.name)
      }
    }

    const p9Row = db
      .query(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok,
          SUM(CASE WHEN content_sha256 IS NULL THEN 1 ELSE 0 END) AS null_sha,
          SUM(CASE WHEN citation_count IS NOT NULL THEN 1 ELSE 0 END) AS cited_n,
          SUM(COALESCE(citation_count, 0)) AS cites,
          SUM(CASE WHEN local_path LIKE 'content/sources/digests/%' THEN 1 ELSE 0 END) AS digests,
          SUM(CASE WHEN local_path LIKE 'content/sources/open-cards/%' THEN 1 ELSE 0 END) AS open_cards
        FROM sources
        WHERE source_id LIKE 'src-p9%'`
      )
      .get() as {
      readonly total: number
      readonly sha_ok: number
      readonly null_sha: number
      readonly cited_n: number
      readonly cites: number
      readonly digests: number
      readonly open_cards: number
    } | null
    if (p9Row) {
      phase9Prov = {
        total: p9Row.total,
        shaOk: p9Row.sha_ok,
        nullSha: p9Row.null_sha,
        citedN: p9Row.cited_n,
        cites: p9Row.cites,
        digests: p9Row.digests,
        openCards: p9Row.open_cards
      }
    }

    phase9NullShaIds = (
      db
        .query(
          "SELECT source_id FROM sources WHERE source_id LIKE 'src-p9%' AND content_sha256 IS NULL ORDER BY source_id ASC"
        )
        .all() as { readonly source_id: string }[]
    ).map((r) => r.source_id)

    const linkedSet = new Set<string>()
    for (const l of rawLoops) {
      for (const sid of parseJsonStringArray(l.source_ids)) linkedSet.add(sid)
    }
    for (const c of rawCases) {
      for (const sid of parseJsonStringArray(c.source_ids)) linkedSet.add(sid)
    }
    for (const f of rawForecasts) {
      linkedSet.add(f.source_id)
    }
    for (const m of rawMilestones) {
      linkedSet.add(m.source_id)
    }
    linkedSourceCount = linkedSet.size
    if (linkedSet.size > 0) {
      const ids = [...linkedSet]
      const placeholders = ids.map(() => '?').join(',')
      const row = db
        .query(
          `SELECT SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok
           FROM sources WHERE source_id IN (${placeholders})`
        )
        .get(...ids) as { readonly sha_ok: number } | null
      linkedSourceShaVerifiedCount = row?.sha_ok ?? 0
    }
  } finally {
    db.close()
  }

  if (!rawMech) {
    throw new Error('Missing canonical cross_ring_mechanisms row: mech-performative-niche-construction-power-ess')
  }

  // Pass 4bl hygiene verification before packing tuples
  for (const row of rawLoops) {
    const affirmativeTexts = [
      row.system_name,
      row.core_computational_role,
      row.problem_solving_and_possession_loop_role,
      row.economic_and_tech_incentive_mapping,
      row.prosocial_or_balancing_counter_mechanism
    ]
    for (const text of affirmativeTexts) {
      if (AFFIRMATIVE_MYTH_RE.test(text)) {
        throw new Error(`Pass 4bl affirmative pop-neuro violation in circuit ${row.id}`)
      }
    }
    const allTexts = [...affirmativeTexts, row.popular_myth_corrected]
    for (const text of allTexts) {
      if (GOLDWATER_LABEL_RE.test(text)) {
        throw new Error(`Pass 4bl Goldwater clinical label violation in circuit ${row.id}`)
      }
    }
    if (row.popular_myth_corrected.trim().length < 80 || !REFUTATION_CUE_RE.test(row.popular_myth_corrected)) {
      throw new Error(`Pass 4bl popular_myth_corrected violation in circuit ${row.id}`)
    }
    if (row.prosocial_or_balancing_counter_mechanism.trim().length < 80) {
      throw new Error(`Pass 4bl prosocial_or_balancing_counter_mechanism length violation in circuit ${row.id}`)
    }
  }

  let loopSourceEdges = 0
  const loops: LoopTuple[] = rawLoops.map((row) => {
    const sids = parseJsonStringArray(row.source_ids)
    loopSourceEdges += sids.length
    return [
      row.id,
      row.system_name,
      row.primary_neuromodulator_class,
      row.evolutionary_conservation_level,
      row.conservation_order,
      row.class_order,
      row.core_computational_role,
      row.problem_solving_and_possession_loop_role,
      row.economic_and_tech_incentive_mapping,
      row.popular_myth_corrected,
      row.prosocial_or_balancing_counter_mechanism,
      sids.map((s) => srcInterner.intern(s))
    ]
  })

  let caseSourceEdges = 0
  let orgLinkedCaseCount = 0
  let bioCulturalEmptyOrgCaseCount = 0
  let lmOtherCount = 0
  let gammaOtherCount = 0
  const factorialSet = new Set<string>()
  const scaleSet = new Set<string>()
  const cases: CaseTuple[] = rawCases.map((row) => {
    const sids = parseJsonStringArray(row.source_ids)
    const oids = parseJsonStringArray(row.linked_org_ids)
    const rings = parseJsonStringArray(row.linked_ring_codes)
    const mechs = parseJsonStringArray(row.linked_mechanism_ids)
    caseSourceEdges += sids.length
    if (oids.length > 0) {
      orgLinkedCaseCount += 1
    } else {
      bioCulturalEmptyOrgCaseCount += 1
    }
    if (row.lm_lock_in_degree === 'other') lmOtherCount += 1
    if (row.gamma_timescale_bucket === 'other') gammaOtherCount += 1
    scaleSet.add(row.domain_scale)
    factorialSet.add(`${row.domain_scale}::${row.equilibrium_polarity}`)

    const nonMythFields = [
      row.title,
      row.performative_feedback_mechanism,
      row.intergenerational_imitation_channel,
      row.dominant_strategy_description,
      row.empirical_indicator_summary,
      row.steelmanned_counter_explanation,
      row.falsification_condition
    ]
    for (const text of nonMythFields) {
      if (GOLDWATER_LABEL_RE.test(text)) {
        throw new Error(`Goldwater clinical label violation in case ${row.case_id}`)
      }
    }

    return [
      row.case_id,
      row.title,
      row.domain_scale,
      row.equilibrium_polarity,
      row.polarity_score,
      row.scale_order,
      row.polarity_order,
      tierInterner.intern(row.evidence_tier),
      row.lm_lock_in_degree,
      row.gamma_timescale_bucket,
      row.statutory_or_sanction_flag === 1 ? 1 : 0,
      row.oscillatory_or_contested_flag === 1 ? 1 : 0,
      row.performative_feedback_mechanism,
      row.intergenerational_imitation_channel,
      row.dominant_strategy_description,
      row.empirical_indicator_summary,
      row.steelmanned_counter_explanation,
      row.falsification_condition,
      rings,
      oids.map((oid) => orgIdInterner.intern(oid)),
      mechs,
      sids.map((s) => srcInterner.intern(s))
    ]
  })

  const forecasts: ForecastTuple[] = rawForecasts.map((row) => [
    row.forecast_id,
    row.question_cluster_id,
    row.forecaster_type,
    row.horizon_bucket,
    row.resolution_date,
    row.question_text,
    row.resolution_threshold,
    row.probability_0_to_1,
    row.probability_low_0_to_1,
    row.probability_high_0_to_1,
    row.outcome_resolved,
    row.is_preregistered === 1 ? 1 : 0,
    row.is_resolved === 1 ? 1 : 0,
    row.brier_score,
    row.log_loss,
    tierInterner.intern(row.evidence_tier),
    row.issuer_org_name,
    srcInterner.intern(row.source_id),
    row.source_sha256 !== null && row.source_sha256.length === 64 ? 1 : 0,
    parseJsonStringArray(row.linked_regime_ids),
    parseJsonStringArray(row.linked_blocker_ids),
    row.rationale_and_anchor_summary,
    row.counter_evidence_summary
  ])

  const findings: FindingTuple[] = rawFindings.map((row) => [
    row.finding_id,
    row.step_id,
    row.finding_kind,
    tierInterner.intern(row.evidence_tier),
    row.confidence_level,
    row.title,
    row.headline_claim,
    row.quantitative_effect_summary,
    row.baseline_or_prior_refuted,
    row.counter_evidence_and_limits,
    row.falsification_trigger,
    parseJsonStringArray(row.source_ids).map((s) => srcInterner.intern(s))
  ])

  const milestones: MilestoneTuple[] = rawMilestones.map((row) => [
    row.event_id,
    row.date,
    row.epoch_id,
    row.category,
    row.title,
    row.summary,
    parseJsonStringArray(row.linked_entity_ids),
    srcInterner.intern(row.source_id)
  ])

  const reverseAcquihires: ReverseAcquihireRecord[] = rawAcquihires.map((row) => ({
    dealId: row.deal_id,
    dealName: row.deal_name,
    sponsorOrgId: row.sponsor_org_id,
    counterpartyOrgs: parseJsonStringArray(row.counterparty_orgs),
    announcedDate: row.announced_date,
    principalUsdB: row.principal_or_commitment_usd_b,
    hsrNotifiedFlag: row.hsr_notified_flag,
    governanceWorkaroundType: row.governance_workaround_type,
    regulatoryReviewStatus: row.regulatory_review_status,
    sourceId: row.source_id,
    undisclosedConsideration: row.principal_or_commitment_usd_b === 0
  }))

  const mechanism: MechanismRecord = {
    id: rawMech.id,
    name: rawMech.name,
    loopPolarity: rawMech.loop_polarity,
    empiricalStatus: rawMech.empirical_status,
    sourceRings: parseJsonStringArray(rawMech.source_rings),
    targetRings: parseJsonStringArray(rawMech.target_rings),
    linkedPaperIds: parseJsonStringArray(rawMech.linked_paper_ids),
    mechanismSummary: rawMech.mechanism_summary,
    transmissionChannel: rawMech.transmission_channel,
    quantifiedElasticityOrThreshold: rawMech.quantified_elasticity_or_threshold,
    linkedBlockerIds: parseJsonStringArray(rawMech.linked_blocker_ids),
    favorsRegimeIds: parseJsonStringArray(rawMech.favors_regime_ids),
    opposesRegimeIds: parseJsonStringArray(rawMech.opposes_regime_ids),
    counterMechanismNotes: rawMech.counter_mechanism_notes,
    sourceIds: parseJsonStringArray(rawMech.source_ids)
  }

  const { casePanel: _omittedCasePanel, ...analysis } = report

  const orgNames = orgIdInterner.list.map((oid) => orgNameLookup.get(oid) ?? oid)
  const preregisteredForecastCount = rawForecasts.filter((f) => f.is_preregistered === 1).length
  const externalForecastCount = rawForecasts.filter((f) => f.is_preregistered === 0).length
  const prospectiveBrierNullCount = rawForecasts.filter(
    (f) => f.is_preregistered === 1 && f.brier_score === null
  ).length
  const resolvedForecastCount = rawForecasts.filter((f) => f.is_resolved === 1).length
  const forecastNullShaRowCount = rawForecasts.filter((f) => f.source_sha256 === null).length

  const classCount = new Set(rawLoops.map((l) => l.primary_neuromodulator_class)).size
  const tierCount = new Set(rawLoops.map((l) => l.evolutionary_conservation_level)).size
  const reverseAcquihireTotalUsdB = Number(reverseAcquihires.reduce((sum, r) => sum + r.principalUsdB, 0).toFixed(3))
  const reverseAcquihireUndisclosedCount = reverseAcquihires.filter((r) => r.undisclosedConsideration).length

  const meta: EvolutionaryMeta = {
    generatedAt: new Date().toISOString(),
    loopCount: loops.length,
    neuromodulatorClassCount: classCount,
    conservationTierCount: tierCount,
    loopSourceEdges,
    caseCount: cases.length,
    powerEssCount: rawCases.filter((c) => c.equilibrium_polarity === 'power_ess_lock_in').length,
    coopCommonsCount: rawCases.filter((c) => c.equilibrium_polarity === 'cooperative_or_commons_equilibrium').length,
    contestedMixedCount: rawCases.filter((c) => c.equilibrium_polarity === 'contested_mixed_regime').length,
    domainScaleCount: scaleSet.size,
    factorialCellsFilled: factorialSet.size,
    orgLinkedCaseCount,
    bioCulturalEmptyOrgCaseCount,
    linkedOrgCount: orgIdInterner.list.length,
    caseSourceEdges,
    lmOtherCount,
    gammaOtherCount,
    forecastCount: forecasts.length,
    preregisteredForecastCount,
    externalForecastCount,
    prospectiveBrierNullCount,
    resolvedForecastCount,
    forecastNullShaRowCount,
    findingCount: findings.length,
    milestoneCount: milestones.length,
    reverseAcquihireCount: reverseAcquihires.length,
    reverseAcquihireTotalUsdB,
    reverseAcquihireUndisclosedCount,
    phase9SourceCount: phase9Prov.total,
    phase9ShaVerifiedCount: phase9Prov.shaOk,
    phase9NullShaCount: phase9Prov.nullSha,
    phase9NullShaSourceIds: phase9NullShaIds,
    phase9CitedSourceCount: phase9Prov.citedN,
    phase9TotalCitations: phase9Prov.cites,
    phase9DigestCount: phase9Prov.digests,
    phase9OpenCardCount: phase9Prov.openCards,
    linkedSourceCount,
    linkedSourceShaVerifiedCount,
    pooledPowerEquilibriumScore: report.pooledPowerEquilibriumScore,
    antiPoolingPolicy: report.antiPoolingPolicy,
    accountabilityAndPrecisionNotice: ACCOUNTABILITY_AND_PRECISION_NOTICE
  }

  // Structural invariants from locked plan
  assertEq('loopCount', meta.loopCount, 10)
  assertEq('caseCount', meta.caseCount, 21)
  assertEq('powerEssCount', meta.powerEssCount, 7)
  assertEq('coopCommonsCount', meta.coopCommonsCount, 7)
  assertEq('contestedMixedCount', meta.contestedMixedCount, 7)
  assertEq('factorialCellsFilled', meta.factorialCellsFilled, 18)
  assertEq('orgLinkedCaseCount', meta.orgLinkedCaseCount, 15)
  assertEq('bioCulturalEmptyOrgCaseCount', meta.bioCulturalEmptyOrgCaseCount, 6)
  assertEq('linkedOrgCount', meta.linkedOrgCount, 33)
  assertEq('lmOtherCount', meta.lmOtherCount, 0)
  assertEq('gammaOtherCount', meta.gammaOtherCount, 0)
  assertEq('forecastCount', meta.forecastCount, 28)
  assertEq('preregisteredForecastCount', meta.preregisteredForecastCount, 18)
  assertEq('prospectiveBrierNullCount', meta.prospectiveBrierNullCount, 18)
  assertEq('resolvedForecastCount', meta.resolvedForecastCount, 5)
  assertEq('findingCount', meta.findingCount, 6)
  assertEq('milestoneCount', meta.milestoneCount, 16)
  assertEq('reverseAcquihireCount', meta.reverseAcquihireCount, 8)
  assertEq('pooledPowerEquilibriumScore', meta.pooledPowerEquilibriumScore, null)
  assertEq('linkedSourceCount', meta.linkedSourceCount, 170)
  assertEq('linkedSourceShaVerifiedCount', meta.linkedSourceShaVerifiedCount, 169)
  assertEq(
    'phase9NullShaIds',
    JSON.stringify(meta.phase9NullShaSourceIds),
    JSON.stringify(EXPECTED_PHASE9_NULL_SHA_IDS)
  )
  if (meta.accountabilityAndPrecisionNotice.length <= 80) {
    throw new Error('accountabilityAndPrecisionNotice must exceed 80 characters')
  }

  return {
    dicts: {
      srcs: srcInterner.list,
      orgs: orgIdInterner.list,
      orgNames,
      tiers: tierInterner.list
    },
    meta,
    loops,
    cases,
    forecasts,
    findings,
    milestones,
    reverseAcquihires,
    mechanism,
    analysis,
    forecastSummary
  }
}
