import { Database } from 'bun:sqlite'
import {
  analyzeSoftwareHistory,
  type CoxModelComparison,
  type EpochRevocabilityShare,
  type HypothesisVerdict,
  type OwnershipRatchetCell,
  type SoftwareHistoryReport
} from '../../../../../packages/cli/src/software-history.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type { CoxModelComparison, EpochRevocabilityShare, HypothesisVerdict, OwnershipRatchetCell }

export const RING2D_FUNNEL_SAMPLING_NOTE =
  'Ring 2D (P11.03) startup launch funnel series — see /lens/13-saas-apocalypse for full sampling frame.'
export const RING2D_FUNNEL_TRUNCATION_NOTE = 'Cross-ring P11.03 funnel series; do not pool with Ring 2C supply layers.'

export const ACADEMIC_AND_ANTI_SURVIVORSHIP_NOTICE =
  'Strictly academic economic, legal, biostatistical, and software-history research (Paper X / Ring 2C); never investment advice or equity valuation guidance. Zero cross-era, cross-segment, or cross-registry scalar pooling (pooledSoftwareSurvivalScore === null). Outcome-contaminated era_class="pre_ai" (n=74, 0 active / 0 zombie) is banned from causal survival stratification; stratify strictly by exogenous release_year launch_epoch with S(t)=null past maxObservedT. Discloses psi left-truncation, Manski zombie bounds (n=32), landmark OSS vs. registry abandonment, and cloud patching/sync/GPU-COGS trade-offs.'

export interface SoftwareHistoryDicts {
  readonly srcs: readonly string[]
  readonly orgs: readonly string[]
  readonly orgNames: readonly string[]
  readonly tiers: readonly string[]
  readonly layers: readonly string[]
  readonly seriesKinds: readonly string[]
  readonly registries: readonly string[]
  readonly segments: readonly string[]
  readonly units: readonly string[]
  readonly eras: readonly string[]
  readonly distModels: readonly string[]
  readonly monModels: readonly string[]
  readonly revTiers: readonly string[]
  readonly lifecycles: readonly string[]
}

export interface SoftwareHistoryMeta {
  readonly generatedAt: string
  readonly totalSupplyRows: number
  readonly ring2cSupplyRows: number
  readonly ring2dFunnelRows: number
  readonly seriesCount: number
  readonly ring2cSeriesCount: number
  readonly ring2dSeriesCount: number
  readonly distinctRegistries: number
  readonly distinctMetrics: number
  readonly cohortSize: number
  readonly segmentCounts: Readonly<Record<string, number>>
  readonly vendorCount: number
  readonly nullVendorCount: number
  readonly cohortSourceEdges: number
  readonly terminalDeathCount: number
  readonly acquiredCount: number
  readonly undatedZombieCount: number
  readonly sameYearZeroExits: readonly string[]
  readonly initialPerpetualCount: number
  readonly broadSwitcherCount: number
  readonly datedSwitcherCount: number
  readonly undatedDeadSwitchers: readonly string[]
  readonly narrowPerpetualToSubCount: number
  readonly datedPricingShiftCount: number
  readonly seatToUsageOrOutcomeCount: number
  readonly revocationEventCount: number
  readonly eulaLockoutCount: number
  readonly statutoryCount: number
  readonly revocationJurisdictionCount: number
  readonly revocationLinkedOrgCount: number
  readonly findingCount: number
  readonly milestoneCount: number
  readonly mechanismCount: number
  readonly phase10SourceCount: number
  readonly phase10ShaVerifiedCount: number
  readonly phase10NullShaCount: number
  readonly phase10OpenCardCount: number
  readonly phase10DigestCount: number
  readonly phase10CitedSourceCount: number
  readonly phase10TotalCitations: number
  readonly linkedSourceCount: number
  readonly linkedSourceShaVerifiedCount: number
  readonly pooledSoftwareSurvivalScore: null
  readonly antiPoolingPolicy: string
  readonly academicAndAntiSurvivorshipNotice: string
}

/**
 * [0:period, 1:value, 2:eraIdx] or [0:period, 1:value, 2:eraIdx, 3:overrideSrcIdx]
 * Omitting element 3 means the row uses its parent series' modal defaultSrcIdx.
 */
export type SupplyPointTuple = readonly [string, number, number] | readonly [string, number, number, number]

/**
 * [0:layerIdx, 1:kindIdx, 2:registryIdx, 3:segmentIdx, 4:metricName, 5:unitIdx,
 *  6:tierIdx, 7:defaultSrcIdx, 8:samplingFrameNotes, 9:leftTruncationCaveat, 10:points]
 */
export type SupplySeriesTuple = readonly [
  number,
  number,
  number,
  number,
  string,
  number,
  number,
  number,
  string,
  string,
  readonly SupplyPointTuple[]
]

/**
 * [0:productId, 1:name, 2:vendorOrgIdx, 3:segmentIdx, 4:businessCategory, 5:releaseYear,
 *  6:eraIdx, 7:initDistIdx, 8:curDistIdx, 9:initMonIdx, 10:curMonIdx, 11:revTierIdx,
 *  12:pricingShiftYear, 13:pricingShiftSummary, 14:lifecycleIdx, 15:failureOrExitYear,
 *  16:failureMechanism, 17:tierIdx, 18:srcIdxs]
 */
export type CohortTuple = readonly [
  string,
  string,
  number,
  number,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number | null,
  string | null,
  number,
  number | null,
  string | null,
  number,
  readonly number[]
]

/**
 * [0:eventId, 1:date, 2:yearInt, 3:countryIso2, 4:jurisdiction, 5:eventRegime,
 *  6:impactDirection, 7:docketOrStatuteId, 8:legalPosture, 9:tierIdx, 10:linkedOrgIdxs,
 *  11:summary, 12:srcIdx, 13:hasSha]
 */
export type RevocationEventTuple = readonly [
  string,
  string,
  number,
  string,
  string,
  string,
  string,
  string | null,
  string,
  number,
  readonly number[],
  string,
  number,
  0 | 1
]

/**
 * [0:findingId, 1:stepId, 2:findingKind, 3:tierIdx, 4:confidenceLevel, 5:title,
 *  6:headlineClaim, 7:quantitativeEffectSummary, 8:baselineOrPriorRefuted,
 *  9:counterEvidenceAndLimits, 10:falsificationTrigger, 11:sourceCount, 12:repSrcIdxs]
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
  number,
  readonly number[]
]

/**
 * [0:eventId, 1:date, 2:epochId, 3:category, 4:title, 5:summary, 6:linkedEntityIds, 7:srcIdx]
 */
export type MilestoneTuple = readonly [string, string, string, string, string, string, readonly string[], number]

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
  readonly sourceCount: number
  readonly repSrcIdxs: readonly number[]
}

export interface EndOfLifeRevocabilitySummary {
  readonly offlineToTetheredOrCloudCount: number
  readonly offlineStartCount: number
  readonly offlineErosionPct: number
  readonly cloudToOfflineReverseCount: number
  readonly cloudStartCount: number
  readonly artifactExplanation: string
}

export interface SoftwareHistoryAnalysisSlice {
  readonly retrospectiveEraContaminationAudit: SoftwareHistoryReport['retrospectiveEraContaminationAudit']
  readonly sameYearZeroExits: readonly string[]
  readonly undatedZombieCount: number
  readonly pooledSoftwareSurvivalScore: null
  readonly antiPoolingPolicy: string
  readonly coxModels: readonly CoxModelComparison[]
  readonly endOfLifeRevocabilitySummary: EndOfLifeRevocabilitySummary
  readonly ownershipRatchetTransitions: SoftwareHistoryReport['ownershipRatchetTransitions']
  readonly policyRevocationOverlay: SoftwareHistoryReport['policyRevocationOverlay']
  readonly hypotheses: readonly HypothesisVerdict[]
  readonly sixCounterEvidencePillars: SoftwareHistoryReport['sixCounterEvidencePillars']
  readonly p1009ProvenanceAudit: SoftwareHistoryReport['p1009ProvenanceAudit']
}

export interface SoftwareHistoryPayload {
  readonly dicts: SoftwareHistoryDicts
  readonly meta: SoftwareHistoryMeta
  readonly supplySeries: readonly SupplySeriesTuple[]
  readonly cohort: readonly CohortTuple[]
  readonly revocations: readonly RevocationEventTuple[]
  readonly findings: readonly FindingTuple[]
  readonly milestones: readonly MilestoneTuple[]
  readonly mechanisms: readonly MechanismRecord[]
  readonly analysis: SoftwareHistoryAnalysisSlice
}

interface RawSupplyRow {
  readonly registry_source: string
  readonly segment: string
  readonly era_class: string
  readonly period: string
  readonly metric_name: string
  readonly value: number
  readonly unit: string
  readonly sampling_frame_notes: string
  readonly left_truncation_caveat: string
  readonly evidence_tier: string
  readonly source_id: string
  readonly series_kind: string
  readonly supply_layer: string
}

interface RawCohortRow {
  readonly product_id: string
  readonly name: string
  readonly vendor_org_id: string | null
  readonly vendor_name: string | null
  readonly segment: string
  readonly business_category: string
  readonly release_year: number
  readonly era_class: string
  readonly initial_distribution_model: string
  readonly current_distribution_model: string
  readonly initial_monetization_model: string
  readonly current_monetization_model: string
  readonly ownership_revocability_tier: string
  readonly pricing_shift_year: number | null
  readonly pricing_shift_summary: string | null
  readonly lifecycle_status: string
  readonly failure_or_exit_year: number | null
  readonly failure_mechanism: string | null
  readonly is_terminal_death: number
  readonly perpetual_to_subscription_flag: number
  readonly seat_to_usage_or_outcome_flag: number
  readonly evidence_tier: string
  readonly source_ids: string
}

interface RawRevocationRow {
  readonly event_id: string
  readonly date: string
  readonly year_int: number
  readonly country_iso2: string
  readonly jurisdiction: string
  readonly event_regime: string
  readonly impact_direction: string
  readonly docket_or_statute_id: string | null
  readonly legal_posture: string
  readonly evidence_tier: string
  readonly linked_org_ids: string | null
  readonly summary: string
  readonly source_id: string
  readonly content_sha256: string | null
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
  readonly linked_entity_ids: string | null
  readonly source_id: string
}

interface RawMechanismRow {
  readonly id: string
  readonly name: string
  readonly loop_polarity: string
  readonly empirical_status: string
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
  readonly source_ids: string
}

interface RawSourceRollup {
  readonly n: number
  readonly sha_ok: number
  readonly null_sha: number
  readonly open_cards: number
  readonly digests: number
  readonly cited: number
  readonly cites: number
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
      `software-history builder invariant failed [${label}]: expected ${String(expected)}, got ${String(actual)}`
    )
  }
}

export const buildSoftwareHistoryData = (paths?: { readonly dbPath?: string }): SoftwareHistoryPayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const report = analyzeSoftwareHistory(dbPath)
  const db = new Database(dbPath, { readonly: true })

  try {
    const srcDict = makeInterner()
    const orgDict = makeInterner()
    const orgNames: string[] = []
    const internOrg = (orgId: string, orgName: string | null): number => {
      const idx = orgDict.intern(orgId)
      if (idx === orgNames.length) {
        orgNames.push(orgName ?? orgId)
      }
      return idx
    }
    const tierDict = makeInterner()
    const layerDict = makeInterner()
    const kindDict = makeInterner()
    const regDict = makeInterner()
    const segDict = makeInterner()
    const unitDict = makeInterner()
    const eraDict = makeInterner()
    const distDict = makeInterner()
    const monDict = makeInterner()
    const revTierDict = makeInterner()
    const lifeDict = makeInterner()

    const rawSupply = db
      .query(
        `SELECT registry_source, segment, era_class, period, metric_name, value, unit,
                sampling_frame_notes, left_truncation_caveat, evidence_tier, source_id,
                series_kind, supply_layer
         FROM v_software_supply_series
         ORDER BY registry_source ASC, segment ASC, metric_name ASC, period ASC`
      )
      .all() as RawSupplyRow[]

    const seriesBuckets = new Map<string, RawSupplyRow[]>()
    for (const row of rawSupply) {
      const key = `${row.supply_layer}\0${row.series_kind}\0${row.registry_source}\0${row.segment}\0${row.metric_name}`
      const arr = seriesBuckets.get(key) ?? []
      arr.push(row)
      seriesBuckets.set(key, arr)
    }

    let ring2cSupplyRows = 0
    let ring2dFunnelRows = 0
    let ring2cSeriesCount = 0
    let ring2dSeriesCount = 0
    const distinctRegs = new Set<string>()
    const distinctMetrics = new Set<string>()
    const linked2cSources = new Set<string>()

    const supplySeries: SupplySeriesTuple[] = []
    for (const rows of seriesBuckets.values()) {
      const head = rows[0]
      if (!head) continue
      distinctRegs.add(head.registry_source)
      distinctMetrics.add(head.metric_name)

      const isRing2dFunnel = head.supply_layer === 'startup_launch_and_distribution_funnel'
      if (isRing2dFunnel) {
        ring2dSeriesCount += 1
        ring2dFunnelRows += rows.length
      } else {
        ring2cSeriesCount += 1
        ring2cSupplyRows += rows.length
      }

      const srcCounts = new Map<string, number>()
      for (const r of rows) {
        srcCounts.set(r.source_id, (srcCounts.get(r.source_id) ?? 0) + 1)
        if (!isRing2dFunnel) linked2cSources.add(r.source_id)
      }
      let modalSrc = head.source_id
      let modalCount = -1
      for (const [sid, cnt] of srcCounts.entries()) {
        if (cnt > modalCount) {
          modalCount = cnt
          modalSrc = sid
        }
      }
      const defaultSrcIdx = srcDict.intern(modalSrc)

      const points: SupplyPointTuple[] = rows.map((r) => {
        const eraIdx = eraDict.intern(r.era_class)
        if (r.source_id === modalSrc) {
          return [r.period, r.value, eraIdx] as const
        }
        return [r.period, r.value, eraIdx, srcDict.intern(r.source_id)] as const
      })

      const samplingNotes = isRing2dFunnel ? '' : head.sampling_frame_notes
      const truncationNotes = isRing2dFunnel ? '' : head.left_truncation_caveat

      supplySeries.push([
        layerDict.intern(head.supply_layer),
        kindDict.intern(head.series_kind),
        regDict.intern(head.registry_source),
        segDict.intern(head.segment),
        head.metric_name,
        unitDict.intern(head.unit),
        tierDict.intern(head.evidence_tier),
        defaultSrcIdx,
        samplingNotes,
        truncationNotes,
        points
      ])
    }

    const rawCohort = db
      .query(
        `SELECT product_id, name, vendor_org_id, vendor_name, segment, business_category,
                release_year, era_class, initial_distribution_model, current_distribution_model,
                initial_monetization_model, current_monetization_model, ownership_revocability_tier,
                pricing_shift_year, pricing_shift_summary, lifecycle_status, failure_or_exit_year,
                failure_mechanism, is_terminal_death, perpetual_to_subscription_flag,
                seat_to_usage_or_outcome_flag, evidence_tier, source_ids
         FROM v_software_product_cohort
         ORDER BY segment ASC, release_year ASC, product_id ASC`
      )
      .all() as RawCohortRow[]

    const segmentCounts: Record<string, number> = {}
    const vendorIds = new Set<string>()
    let nullVendorCount = 0
    let cohortSourceEdges = 0
    let terminalDeathCount = 0
    let acquiredCount = 0
    let narrowPerpetualToSubCount = 0
    let datedPricingShiftCount = 0
    let seatToUsageOrOutcomeCount = 0

    const cohort: CohortTuple[] = rawCohort.map((row) => {
      segmentCounts[row.segment] = (segmentCounts[row.segment] ?? 0) + 1
      if (row.vendor_org_id === null) {
        nullVendorCount += 1
      } else {
        vendorIds.add(row.vendor_org_id)
      }
      if (row.is_terminal_death === 1) terminalDeathCount += 1
      if (row.lifecycle_status === 'acquired') acquiredCount += 1
      if (row.perpetual_to_subscription_flag === 1) narrowPerpetualToSubCount += 1
      if (row.pricing_shift_year !== null) datedPricingShiftCount += 1
      if (row.seat_to_usage_or_outcome_flag === 1) seatToUsageOrOutcomeCount += 1

      const srcIds = parseJsonStringArray(row.source_ids)
      cohortSourceEdges += srcIds.length
      for (const sid of srcIds) linked2cSources.add(sid)

      return [
        row.product_id,
        row.name,
        internOrg(row.vendor_org_id ?? 'unknown', row.vendor_name ?? row.vendor_org_id),
        segDict.intern(row.segment),
        row.business_category,
        row.release_year,
        eraDict.intern(row.era_class),
        distDict.intern(row.initial_distribution_model),
        distDict.intern(row.current_distribution_model),
        monDict.intern(row.initial_monetization_model),
        monDict.intern(row.current_monetization_model),
        revTierDict.intern(row.ownership_revocability_tier),
        row.pricing_shift_year,
        row.pricing_shift_summary,
        lifeDict.intern(row.lifecycle_status),
        row.failure_or_exit_year,
        row.failure_mechanism,
        tierDict.intern(row.evidence_tier),
        srcIds.map((sid) => srcDict.intern(sid))
      ]
    })

    const rawRevocations = db
      .query(
        `SELECT event_id, date, year_int, country_iso2, jurisdiction, event_regime,
                impact_direction, docket_or_statute_id, legal_posture, evidence_tier,
                linked_org_ids, summary, source_id, content_sha256
         FROM v_digital_ownership_revocation_events
         ORDER BY date ASC, event_id ASC`
      )
      .all() as RawRevocationRow[]

    const revOrgIds = new Set<string>()
    const revJurisdictions = new Set<string>()
    let eulaLockoutCount = 0
    let statutoryCount = 0
    const allOrgNameRows = db.query('SELECT id, name FROM orgs').all() as { id: string; name: string }[]
    const orgLookup = new Map(allOrgNameRows.map((o) => [o.id, o.name]))

    const revocations: RevocationEventTuple[] = rawRevocations.map((row) => {
      revJurisdictions.add(row.country_iso2)
      if (row.event_regime === 'eula_lockout_or_shutdown') eulaLockoutCount += 1
      else statutoryCount += 1
      linked2cSources.add(row.source_id)

      const linkedOrgs = parseJsonStringArray(row.linked_org_ids)
      for (const oid of linkedOrgs) revOrgIds.add(oid)
      const hasSha: 0 | 1 = row.content_sha256 !== null && row.content_sha256.length === 64 ? 1 : 0

      return [
        row.event_id,
        row.date,
        row.year_int,
        row.country_iso2,
        row.jurisdiction,
        row.event_regime,
        row.impact_direction,
        row.docket_or_statute_id,
        row.legal_posture,
        tierDict.intern(row.evidence_tier),
        linkedOrgs.map((oid) => internOrg(oid, orgLookup.get(oid) ?? oid)),
        row.summary,
        srcDict.intern(row.source_id),
        hasSha
      ]
    })

    const rawFindings = db
      .query(
        `SELECT finding_id, step_id, finding_kind, evidence_tier, confidence_level, title,
                headline_claim, quantitative_effect_summary, baseline_or_prior_refuted,
                counter_evidence_and_limits, falsification_trigger, source_ids
         FROM v_synthesis_findings
         WHERE step_id LIKE 'P10.%'
         ORDER BY step_id ASC, finding_id ASC`
      )
      .all() as RawFindingRow[]

    const findings: FindingTuple[] = rawFindings.map((row) => {
      const srcIds = parseJsonStringArray(row.source_ids)
      return [
        row.finding_id,
        row.step_id,
        row.finding_kind,
        tierDict.intern(row.evidence_tier),
        row.confidence_level,
        row.title,
        row.headline_claim,
        row.quantitative_effect_summary,
        row.baseline_or_prior_refuted,
        row.counter_evidence_and_limits,
        row.falsification_trigger,
        srcIds.length,
        srcIds.slice(0, 4).map((sid) => srcDict.intern(sid))
      ]
    })

    const rawMilestones = db
      .query(
        `SELECT event_id, date, epoch_id, category, title, summary, linked_entity_ids, source_id
         FROM milestones
         WHERE source_id LIKE 'src-p10%'
         ORDER BY date ASC, event_id ASC`
      )
      .all() as RawMilestoneRow[]

    const milestones: MilestoneTuple[] = rawMilestones.map((row) => {
      linked2cSources.add(row.source_id)
      return [
        row.event_id,
        row.date,
        row.epoch_id,
        row.category,
        row.title,
        row.summary,
        parseJsonStringArray(row.linked_entity_ids),
        srcDict.intern(row.source_id)
      ]
    })

    const rawMechanisms = db
      .query(
        `SELECT id, name, loop_polarity, empirical_status, source_rings, target_rings,
                linked_paper_ids, mechanism_summary, transmission_channel,
                quantified_elasticity_or_threshold, linked_blocker_ids, favors_regime_ids,
                opposes_regime_ids, counter_mechanism_notes, source_ids
         FROM cross_ring_mechanisms
         WHERE source_rings LIKE '%2C%' OR target_rings LIKE '%2C%'
         ORDER BY id ASC`
      )
      .all() as RawMechanismRow[]

    const mechanisms: MechanismRecord[] = rawMechanisms.map((row) => {
      const srcIds = parseJsonStringArray(row.source_ids)
      return {
        id: row.id,
        name: row.name,
        loopPolarity: row.loop_polarity,
        empiricalStatus: row.empirical_status,
        sourceRings: parseJsonStringArray(row.source_rings),
        targetRings: parseJsonStringArray(row.target_rings),
        linkedPaperIds: parseJsonStringArray(row.linked_paper_ids),
        mechanismSummary: row.mechanism_summary,
        transmissionChannel: row.transmission_channel,
        quantifiedElasticityOrThreshold: row.quantified_elasticity_or_threshold,
        linkedBlockerIds: parseJsonStringArray(row.linked_blocker_ids),
        favorsRegimeIds: parseJsonStringArray(row.favors_regime_ids),
        opposesRegimeIds: parseJsonStringArray(row.opposes_regime_ids),
        counterMechanismNotes: row.counter_mechanism_notes,
        sourceCount: srcIds.length,
        repSrcIdxs: srcIds.slice(0, 4).map((sid) => srcDict.intern(sid))
      }
    })

    const p10Rollup = db
      .query(
        `SELECT COUNT(*) AS n,
                SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok,
                SUM(CASE WHEN content_sha256 IS NULL THEN 1 ELSE 0 END) AS null_sha,
                SUM(CASE WHEN storage_mode = 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS open_cards,
                SUM(CASE WHEN storage_mode != 'full_markdown_snapshot' THEN 1 ELSE 0 END) AS digests,
                SUM(CASE WHEN citation_count IS NOT NULL AND citation_count > 0 THEN 1 ELSE 0 END) AS cited,
                COALESCE(SUM(citation_count), 0) AS cites
         FROM sources
         WHERE source_id LIKE 'src-p10%'`
      )
      .get() as RawSourceRollup

    const linkedList = [...linked2cSources]
    const placeholders = linkedList.map(() => '?').join(',')
    const linkedRollup = db
      .query(
        `SELECT COUNT(*) AS n,
                SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok
         FROM sources
         WHERE source_id IN (${placeholders})`
      )
      .get(...linkedList) as { readonly n: number; readonly sha_ok: number }

    const meta: SoftwareHistoryMeta = {
      generatedAt: report.generatedAt,
      totalSupplyRows: rawSupply.length,
      ring2cSupplyRows,
      ring2dFunnelRows,
      seriesCount: supplySeries.length,
      ring2cSeriesCount,
      ring2dSeriesCount,
      distinctRegistries: distinctRegs.size,
      distinctMetrics: distinctMetrics.size,
      cohortSize: rawCohort.length,
      segmentCounts,
      vendorCount: vendorIds.size,
      nullVendorCount,
      cohortSourceEdges,
      terminalDeathCount,
      acquiredCount,
      undatedZombieCount: report.undatedZombieCount,
      sameYearZeroExits: report.sameYearZeroExits,
      initialPerpetualCount: report.perpetualSwitchImmortalTimeAudit.initialPerpetualCount,
      broadSwitcherCount: report.perpetualSwitchImmortalTimeAudit.broadSwitchersTotal,
      datedSwitcherCount: report.perpetualSwitchImmortalTimeAudit.datedSwitchersCount,
      undatedDeadSwitchers: report.perpetualSwitchImmortalTimeAudit.undatedDeadSwitchers,
      narrowPerpetualToSubCount,
      datedPricingShiftCount,
      seatToUsageOrOutcomeCount,
      revocationEventCount: rawRevocations.length,
      eulaLockoutCount,
      statutoryCount,
      revocationJurisdictionCount: revJurisdictions.size,
      revocationLinkedOrgCount: revOrgIds.size,
      findingCount: rawFindings.length,
      milestoneCount: rawMilestones.length,
      mechanismCount: rawMechanisms.length,
      phase10SourceCount: p10Rollup.n,
      phase10ShaVerifiedCount: p10Rollup.sha_ok,
      phase10NullShaCount: p10Rollup.null_sha,
      phase10OpenCardCount: p10Rollup.open_cards,
      phase10DigestCount: p10Rollup.digests,
      phase10CitedSourceCount: p10Rollup.cited,
      phase10TotalCitations: p10Rollup.cites,
      linkedSourceCount: linkedRollup.n,
      linkedSourceShaVerifiedCount: linkedRollup.sha_ok,
      pooledSoftwareSurvivalScore: null,
      antiPoolingPolicy: report.antiPoolingPolicy,
      academicAndAntiSurvivorshipNotice: ACADEMIC_AND_ANTI_SURVIVORSHIP_NOTICE
    }

    // Structural & epistemic invariants from P12.13 plan.md
    assertEq('totalSupplyRows', meta.totalSupplyRows, 1204)
    assertEq('ring2cSupplyRows', meta.ring2cSupplyRows, 1004)
    assertEq('ring2dFunnelRows', meta.ring2dFunnelRows, 200)
    assertEq('seriesCount', meta.seriesCount, 129)
    assertEq('cohortSize', meta.cohortSize, 296)
    assertEq('vendorCount', meta.vendorCount, 229)
    assertEq('nullVendorCount', meta.nullVendorCount, 0)
    assertEq('revocationEventCount', meta.revocationEventCount, 31)
    assertEq('findingCount', meta.findingCount, 10)
    assertEq('milestoneCount', meta.milestoneCount, 16)
    assertEq('mechanismCount', meta.mechanismCount, 2)
    assertEq('phase10SourceCount', meta.phase10SourceCount, 651)
    assertEq('phase10ShaVerifiedCount', meta.phase10ShaVerifiedCount, 651)
    assertEq('phase10NullShaCount', meta.phase10NullShaCount, 0)
    assertEq('linkedSourceCount', meta.linkedSourceCount, 352)
    assertEq('linkedSourceShaVerifiedCount', meta.linkedSourceShaVerifiedCount, 352)
    assertEq('pooledSoftwareSurvivalScore', meta.pooledSoftwareSurvivalScore, null)
    assertEq('preAiActive', report.retrospectiveEraContaminationAudit.preAiActive, 0)
    assertEq('preAiZombie', report.retrospectiveEraContaminationAudit.preAiZombie, 0)
    assertEq('cloudToOfflineReverseCount', report.endOfLifeRevocabilityArtifact.cloudToOfflineReverseCount, 0)
    assertEq(
      'terminalCloudGamesCount',
      report.ownershipRatchetTransitions.userUtilityVsVendorEntity.terminalCloudGamesCount,
      10
    )
    assertEq(
      'terminalOssWithForkOrSuccessorCount',
      report.ownershipRatchetTransitions.userUtilityVsVendorEntity.terminalOssWithForkOrSuccessorCount,
      10
    )

    const analysis: SoftwareHistoryAnalysisSlice = {
      retrospectiveEraContaminationAudit: report.retrospectiveEraContaminationAudit,
      sameYearZeroExits: report.sameYearZeroExits,
      undatedZombieCount: report.undatedZombieCount,
      pooledSoftwareSurvivalScore: null,
      antiPoolingPolicy: report.antiPoolingPolicy,
      coxModels: report.coxModels,
      endOfLifeRevocabilitySummary: {
        offlineToTetheredOrCloudCount: report.endOfLifeRevocabilityArtifact.offlineToTetheredOrCloudCount,
        offlineStartCount: report.endOfLifeRevocabilityArtifact.offlineStartCount,
        offlineErosionPct: report.endOfLifeRevocabilityArtifact.offlineErosionPct,
        cloudToOfflineReverseCount: report.endOfLifeRevocabilityArtifact.cloudToOfflineReverseCount,
        cloudStartCount: report.endOfLifeRevocabilityArtifact.cloudStartCount,
        artifactExplanation: report.endOfLifeRevocabilityArtifact.artifactExplanation
      },
      ownershipRatchetTransitions: report.ownershipRatchetTransitions,
      policyRevocationOverlay: report.policyRevocationOverlay,
      hypotheses: report.hypotheses,
      sixCounterEvidencePillars: report.sixCounterEvidencePillars,
      p1009ProvenanceAudit: report.p1009ProvenanceAudit
    }

    return {
      dicts: {
        srcs: srcDict.list,
        orgs: orgDict.list,
        orgNames,
        tiers: tierDict.list,
        layers: layerDict.list,
        seriesKinds: kindDict.list,
        registries: regDict.list,
        segments: segDict.list,
        units: unitDict.list,
        eras: eraDict.list,
        distModels: distDict.list,
        monModels: monDict.list,
        revTiers: revTierDict.list,
        lifecycles: lifeDict.list
      },
      meta,
      supplySeries,
      cohort,
      revocations,
      findings,
      milestones,
      mechanisms,
      analysis
    }
  } finally {
    db.close()
  }
}
