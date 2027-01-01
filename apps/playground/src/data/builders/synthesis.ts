import { Database } from 'bun:sqlite'
import { scoreForecasts } from '../../../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzeSynthesis,
  type BayesianRegimeTrack,
  type DirectedRingGraph,
  type JackknifeRange,
  type LinkGapAudit,
  type MechanismWeightEntry,
  type ProvenanceStats,
  type RawBlockerRow,
  type RawFindingRow,
  type RawMechanismRow,
  type RawRegimeRow,
  type SignedRegimeCount,
  type SynthesisTotals
} from '../../../../../packages/cli/src/synthesis.ts'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type {
  BayesianRegimeTrack,
  DirectedRingGraph,
  JackknifeRange,
  LinkGapAudit,
  MechanismWeightEntry,
  ProvenanceStats,
  SignedRegimeCount,
  SynthesisTotals
}

const SHARD_TARGET_BYTES = 180_000

const truncate = (text: string, maxChars: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

export interface SynthesisDicts {
  readonly rings: readonly string[]
  readonly papers: readonly string[]
  readonly kinds: readonly string[]
  readonly tiers: readonly string[]
  readonly confs: readonly string[]
  readonly mechIds: readonly string[]
  readonly blockerIds: readonly string[]
  readonly regimeIds: readonly string[]
}

export interface SynthesisMeta {
  readonly generatedAt: string
  readonly stepId: 'P12.15'
  readonly pooledCrossRingVerdictScore: null
  readonly scopeNotice: string
  readonly lambda0: number
  readonly defaultTau: number
  readonly totals: SynthesisTotals
  readonly provenance: {
    readonly mechanisms: ProvenanceStats
    readonly findings: ProvenanceStats
    readonly union: ProvenanceStats
  }
  readonly shardCount: number
}

export interface SynthesisRegimeRecord {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly horizonWindow: string
  readonly coreThesis: string
  readonly sovereignFloorInteraction: string
  readonly confirmingSignalsByYear: readonly string[]
  readonly falsifyingSignalsByYear: readonly string[]
}

export interface SynthesisBlockerSummary {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly severity: number
  readonly indicatorLead: string
  readonly indicatorCount: number
  readonly sourceCount: number
  readonly mechanismCount: number
  readonly findingCount: number
  readonly forecastCount: number
  readonly mechanismPreview: string
  readonly bullPreview: string
  readonly bearPreview: string
}

export interface SynthesisMechanismRecord {
  readonly id: string
  readonly name: string
  readonly polarity: string
  readonly status: string
  readonly sourceRings: readonly string[]
  readonly targetRings: readonly string[]
  readonly paperIds: readonly string[]
  readonly summary: string
  readonly channel: string
  readonly quant: string | null
  readonly blockerIds: readonly string[]
  readonly favorsRegimeIds: readonly string[]
  readonly opposesRegimeIds: readonly string[]
  readonly counter: string
  readonly srcCount: number
  readonly shaCount: number
  readonly repSources: readonly string[]
  readonly weight: number
  readonly linkedFindingCount: number
  readonly findingWeightSum: number
  readonly rSha: number
  readonly isPostP432: boolean
}

/**
 * Compact finding tuple (verbatim title & headline_claim; detail prose + all source_ids live in static shards):
 * [findingId, recordedAt, stepId, kindIdx, title, ringIdxs, paperIdxs, tierIdx, confIdx,
 *  headlineClaim, mechIdxs, blockerIdxs, regimeIdxs, srcCount, shaCount, shardIdx]
 */
export type SynthesisFindingTuple = readonly [
  string,
  string,
  string,
  number,
  string,
  readonly number[],
  readonly number[],
  number,
  number,
  string,
  readonly number[],
  readonly number[],
  readonly number[],
  number,
  number,
  number
]

/**
 * Lossless finding detail shard tuple (100% verbatim prose + every source_id):
 * [findingId, quantitativeEffectSummary, baselineOrPriorRefuted, counterEvidenceAndLimits, falsificationTrigger, sourceIds]
 */
export type SynthesisFindingDetailTuple = readonly [string, string, string | null, string, string, readonly string[]]

export interface SynthesisFindingShardMeta {
  readonly shardIndex: number
  readonly fileName: string
  readonly url: string
  readonly count: number
  readonly bytes: number
}

export interface SynthesisFindingShardPayload {
  readonly shardIndex: number
  readonly count: number
  readonly items: readonly SynthesisFindingDetailTuple[]
}

export interface SynthesisForecastDivergenceItem {
  readonly clusterId: string
  readonly domain: string | null
  readonly horizon: string | null
  readonly preregId: string
  readonly preregProb: number
  readonly baselineId: string
  readonly baselineType: string
  readonly baselineProb: number
  readonly delta: number
  readonly resolved: boolean
}

export interface SynthesisForecastSummary {
  readonly totals: {
    readonly totalForecasts: number
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
    readonly unresolvedCount: number
    readonly domainsPopulatedCount: number
    readonly shaVerifiedSources: number
    readonly nullShaSources: number
  }
  readonly byForecasterType: readonly {
    readonly forecasterType: string
    readonly count: number
    readonly resolvedCount: number
    readonly shaVerifiedCount: number
    readonly meanBrierResolved: number | null
    readonly meanLogLossResolved: number | null
    readonly brierSkillScoreResolved: number | null
  }[]
  readonly byDomain: readonly {
    readonly forecastDomain: string
    readonly preregisteredCount: number
    readonly externalBaselineCount: number
    readonly resolvedCount: number
  }[]
  readonly calibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
  }
  readonly pairedDivergenceCount: number
  readonly pairedDivergences: readonly SynthesisForecastDivergenceItem[]
}

export interface SynthesisAnalysis {
  readonly mechanismPolarityCounts: Readonly<Record<string, number>>
  readonly findingsByPhase: Readonly<Record<string, number>>
  readonly findingsByKind: Readonly<Record<string, number>>
  readonly findingsByTier: Readonly<Record<string, number>>
  readonly findingsByConfidence: Readonly<Record<string, number>>
  readonly mechanismWeights: readonly MechanismWeightEntry[]
  readonly ringGraph: DirectedRingGraph
  readonly signedVsUnsignedRegimes: readonly SignedRegimeCount[]
  readonly linkGaps: LinkGapAudit
  readonly bayesian: {
    readonly defaultTau: number
    readonly tracksActive: {
      readonly uniform_all_10: BayesianRegimeTrack
      readonly prereg_2030_post_p432: BayesianRegimeTrack
      readonly prereg_2040_post_p432: BayesianRegimeTrack
    }
    readonly tauSweepUniform: readonly BayesianRegimeTrack[]
    readonly tauSweepPrereg2030: readonly BayesianRegimeTrack[]
    readonly tauSweepPrereg2040: readonly BayesianRegimeTrack[]
    readonly lomoUniformActive: readonly JackknifeRange[]
    readonly loroUniformActive: readonly JackknifeRange[]
    readonly immutabilityNote: string
  }
  readonly forecastSummary: SynthesisForecastSummary
}

export interface SynthesisPayload {
  readonly meta: SynthesisMeta
  readonly dicts: SynthesisDicts
  readonly regimes: readonly SynthesisRegimeRecord[]
  readonly blockers: readonly SynthesisBlockerSummary[]
  readonly mechanisms: readonly SynthesisMechanismRecord[]
  readonly findings: readonly SynthesisFindingTuple[]
  readonly analysis: SynthesisAnalysis
  readonly shards: readonly SynthesisFindingShardMeta[]
}

export interface SynthesisBuildOutput {
  readonly core: SynthesisPayload
  readonly shards: readonly SynthesisFindingShardPayload[]
}

const buildIndex = (values: Iterable<string>): { readonly list: string[]; readonly map: Map<string, number> } => {
  const unique = [...new Set(values)].sort()
  return {
    list: unique,
    map: new Map(unique.map((v, i) => [v, i]))
  }
}

const packFindingShards = (
  details: readonly SynthesisFindingDetailTuple[]
): {
  readonly shards: SynthesisFindingShardPayload[]
  readonly shardMetas: SynthesisFindingShardMeta[]
  readonly findingToShard: Map<string, number>
} => {
  const buckets: SynthesisFindingDetailTuple[][] = []
  let current: SynthesisFindingDetailTuple[] = []
  let currentBytes = 64

  for (const tuple of details) {
    const itemBytes = Buffer.byteLength(JSON.stringify(tuple), 'utf-8') + 1
    if (current.length > 0 && currentBytes + itemBytes > SHARD_TARGET_BYTES) {
      buckets.push(current)
      current = [tuple]
      currentBytes = 64 + itemBytes
    } else {
      current.push(tuple)
      currentBytes += itemBytes
    }
  }
  if (current.length > 0) buckets.push(current)

  const findingToShard = new Map<string, number>()
  const shards: SynthesisFindingShardPayload[] = buckets.map((items, shardIndex) => {
    for (const item of items) findingToShard.set(item[0], shardIndex)
    return { shardIndex, count: items.length, items }
  })

  const shardMetas: SynthesisFindingShardMeta[] = shards.map((shard) => {
    const fileName = `findings-${shard.shardIndex}.json`
    const bytes = Buffer.byteLength(`${JSON.stringify(shard)}\n`, 'utf-8')
    return {
      shardIndex: shard.shardIndex,
      fileName,
      url: `/data/synthesis/${fileName}`,
      count: shard.count,
      bytes
    }
  })

  return { shards, shardMetas, findingToShard }
}

const parseSignalList = (raw: string | null | undefined): string[] => {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string')
    }
    if (parsed && typeof parsed === 'object') {
      return Object.entries(parsed as Record<string, unknown>).map(([k, v]) => {
        if (typeof v === 'string') return `${k}: ${v}`
        if (Array.isArray(v)) return `${k}: ${v.join('; ')}`
        return `${k}: ${String(v)}`
      })
    }
  } catch {
    return [raw]
  }
  return []
}

export const buildSynthesisData = (paths: { readonly dbPath?: string } = {}): SynthesisBuildOutput => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const report = analyzeSynthesis(dbPath)
  const forecastReport = scoreForecasts(dbPath)

  const db = new Database(dbPath, { readonly: true })
  try {
    const mechRows = db.query('SELECT * FROM cross_ring_mechanisms ORDER BY id ASC').all() as RawMechanismRow[]
    const findingRows = db
      .query('SELECT * FROM v_synthesis_findings ORDER BY recorded_at DESC, finding_id ASC')
      .all() as RawFindingRow[]
    const regimeRows = db.query('SELECT * FROM regimes ORDER BY code ASC').all() as RawRegimeRow[]
    const blockerRows = db.query('SELECT * FROM blockers ORDER BY "order" ASC').all() as RawBlockerRow[]
    const sourceRows = db.query('SELECT source_id, content_sha256 FROM sources').all() as {
      readonly source_id: string
      readonly content_sha256: string | null
    }[]
    const forecastBlockerRows = db.query('SELECT linked_blocker_ids FROM v_forecast_scorecard').all() as {
      readonly linked_blocker_ids: string
    }[]

    const sourceShaMap = new Map(sourceRows.map((s) => [s.source_id, s.content_sha256]))
    const weightMap = new Map(report.mechanismWeights.map((w) => [w.id, w]))

    const regimes: SynthesisRegimeRecord[] = regimeRows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      horizonWindow: r.horizon_window,
      coreThesis: r.core_thesis,
      sovereignFloorInteraction: r.sovereign_floor_interaction,
      confirmingSignalsByYear: parseSignalList(r.confirming_signals_by_year),
      falsifyingSignalsByYear: parseSignalList(r.falsifying_signals_by_year)
    }))

    const mechBlockerCounts = new Map<string, number>()
    for (const m of mechRows) {
      for (const bId of parseJsonStringArray(m.linked_blocker_ids)) {
        mechBlockerCounts.set(bId, (mechBlockerCounts.get(bId) ?? 0) + 1)
      }
    }
    const findingBlockerCounts = new Map<string, number>()
    for (const f of findingRows) {
      for (const bId of parseJsonStringArray(f.linked_blocker_ids)) {
        findingBlockerCounts.set(bId, (findingBlockerCounts.get(bId) ?? 0) + 1)
      }
    }
    const forecastBlockerCounts = new Map<string, number>()
    for (const fb of forecastBlockerRows) {
      for (const bId of parseJsonStringArray(fb.linked_blocker_ids)) {
        forecastBlockerCounts.set(bId, (forecastBlockerCounts.get(bId) ?? 0) + 1)
      }
    }

    const blockers: SynthesisBlockerSummary[] = blockerRows.map((b) => {
      const indicators = parseJsonStringArray(b.tracking_indicators)
      const sources = parseJsonStringArray(b.source_ids)
      return {
        id: b.id,
        order: b.order,
        name: b.name,
        ring: b.ring,
        severity: b.current_severity_1_5,
        indicatorLead: truncate(indicators[0] ?? 'Unspecified indicator', 96),
        indicatorCount: indicators.length,
        sourceCount: sources.length,
        mechanismCount: mechBlockerCounts.get(b.id) ?? 0,
        findingCount: findingBlockerCounts.get(b.id) ?? 0,
        forecastCount: forecastBlockerCounts.get(b.id) ?? 0,
        mechanismPreview: truncate(b.mechanism, 140),
        bullPreview: truncate(b.bull_falsification_trigger, 120),
        bearPreview: truncate(b.bear_confirmation_trigger, 120)
      }
    })

    const mechanisms: SynthesisMechanismRecord[] = mechRows.map((m) => {
      const srcIds = parseJsonStringArray(m.source_ids)
      const shaCount = srcIds.filter((s) => sourceShaMap.get(s) != null).length
      const w = weightMap.get(m.id)
      return {
        id: m.id,
        name: m.name,
        polarity: m.loop_polarity,
        status: m.empirical_status,
        sourceRings: parseJsonStringArray(m.source_rings),
        targetRings: parseJsonStringArray(m.target_rings),
        paperIds: parseJsonStringArray(m.linked_paper_ids),
        summary: m.mechanism_summary,
        channel: m.transmission_channel,
        quant: m.quantified_elasticity_or_threshold,
        blockerIds: parseJsonStringArray(m.linked_blocker_ids),
        favorsRegimeIds: parseJsonStringArray(m.favors_regime_ids),
        opposesRegimeIds: parseJsonStringArray(m.opposes_regime_ids),
        counter: m.counter_mechanism_notes,
        srcCount: srcIds.length,
        shaCount,
        repSources: srcIds.slice(0, 6),
        weight: w?.wEff ?? 0,
        linkedFindingCount: w?.linkedFindingCount ?? 0,
        findingWeightSum: w?.findingWeightSum ?? 0,
        rSha: w?.rSha ?? 0,
        isPostP432: w?.isPostP432 ?? false
      }
    })

    const ringDict = buildIndex([
      ...findingRows.flatMap((f) => parseJsonStringArray(f.rings)),
      ...mechanisms.flatMap((m) => [...m.sourceRings, ...m.targetRings])
    ])
    const paperDict = buildIndex([
      ...findingRows.flatMap((f) => parseJsonStringArray(f.paper_ids)),
      ...mechanisms.flatMap((m) => m.paperIds)
    ])
    const kindDict = buildIndex(findingRows.map((f) => f.finding_kind))
    const tierDict = buildIndex(findingRows.map((f) => f.evidence_tier.slice(0, 2)))
    const confDict = buildIndex(findingRows.map((f) => f.confidence_level))
    const mechDict = buildIndex(mechanisms.map((m) => m.id))
    const blockerDict = buildIndex(blockers.map((b) => b.id))
    const regimeDict = buildIndex(regimes.map((r) => r.id))

    const detailTuples: SynthesisFindingDetailTuple[] = findingRows.map((f) => [
      f.finding_id,
      f.quantitative_effect_summary,
      f.baseline_or_prior_refuted,
      f.counter_evidence_and_limits,
      f.falsification_trigger,
      parseJsonStringArray(f.source_ids)
    ])

    const { shards, shardMetas, findingToShard } = packFindingShards(detailTuples)

    const mapIndices = (values: readonly string[], dict: ReadonlyMap<string, number>): number[] =>
      values.map((v) => {
        const idx = dict.get(v)
        if (idx === undefined) throw new Error(`Missing dictionary entry "${v}"`)
        return idx
      })

    const findings: SynthesisFindingTuple[] = findingRows.map((f) => {
      const srcIds = parseJsonStringArray(f.source_ids)
      const shaCount = srcIds.filter((s) => sourceShaMap.get(s) != null).length
      const shardIdx = findingToShard.get(f.finding_id)
      if (shardIdx === undefined) throw new Error(`Missing shard mapping for finding ${f.finding_id}`)
      return [
        f.finding_id,
        f.recorded_at,
        f.step_id,
        kindDict.map.get(f.finding_kind) ?? 0,
        f.title,
        mapIndices(parseJsonStringArray(f.rings), ringDict.map),
        mapIndices(parseJsonStringArray(f.paper_ids), paperDict.map),
        tierDict.map.get(f.evidence_tier.slice(0, 2)) ?? 0,
        confDict.map.get(f.confidence_level) ?? 0,
        f.headline_claim,
        mapIndices(parseJsonStringArray(f.linked_mechanism_ids), mechDict.map),
        mapIndices(parseJsonStringArray(f.linked_blocker_ids), blockerDict.map),
        mapIndices(parseJsonStringArray(f.linked_regime_ids), regimeDict.map),
        srcIds.length,
        shaCount,
        shardIdx
      ]
    })

    const uniqueFindingIds = new Set(findings.map((f) => f[0]))
    const shardSum = shards.reduce((acc, s) => acc + s.count, 0)
    if (mechanisms.length !== 10) throw new Error(`Expected 10 mechanisms, got ${mechanisms.length}`)
    if (findings.length !== 119 || uniqueFindingIds.size !== 119) {
      throw new Error(`Expected 119 unique findings, got ${findings.length} (${uniqueFindingIds.size} unique)`)
    }
    if (regimes.length !== 5) throw new Error(`Expected 5 regimes, got ${regimes.length}`)
    if (blockers.length !== 13) throw new Error(`Expected 13 blockers, got ${blockers.length}`)
    if (report.totals.forecastCount !== 174) {
      throw new Error(`Expected 174 forecasts, got ${report.totals.forecastCount}`)
    }
    if (report.totals.inPeriodFindingCount !== 67 || report.totals.postP432FindingCount !== 52) {
      throw new Error(
        `Unexpected finding split: ${report.totals.inPeriodFindingCount}/${report.totals.postP432FindingCount}`
      )
    }
    if (
      report.provenance.union.uniqueSources !== 2557 ||
      report.provenance.union.shaVerified !== 2518 ||
      report.provenance.union.nullSha !== 39
    ) {
      throw new Error(`Unexpected Ring X union provenance: ${JSON.stringify(report.provenance.union)}`)
    }
    if (report.pooledCrossRingVerdictScore !== null) {
      throw new Error('pooledCrossRingVerdictScore must remain null')
    }
    if (shardSum !== 119) throw new Error(`Shard finding sum mismatch: ${shardSum} !== 119`)

    const pairedDivergences: SynthesisForecastDivergenceItem[] = forecastReport.pairedBaselineDivergence.map((d) => ({
      clusterId: d.questionClusterId,
      domain: d.forecastDomain,
      horizon: d.horizonBucket,
      preregId: d.preregisteredForecastId,
      preregProb: d.preregisteredProb,
      baselineId: d.baselineForecastId,
      baselineType: d.baselineForecasterType,
      baselineProb: d.baselineProb,
      delta: d.deltaPreregMinusBaseline,
      resolved: d.baselineResolved
    }))

    const core: SynthesisPayload = {
      meta: {
        generatedAt: new Date().toISOString(),
        stepId: 'P12.15',
        pooledCrossRingVerdictScore: null,
        scopeNotice: report.scopeNotice,
        lambda0: report.lambda0,
        defaultTau: report.bayesian.defaultTau,
        totals: report.totals,
        provenance: report.provenance,
        shardCount: shards.length
      },
      dicts: {
        rings: ringDict.list,
        papers: paperDict.list,
        kinds: kindDict.list,
        tiers: tierDict.list,
        confs: confDict.list,
        mechIds: mechDict.list,
        blockerIds: blockerDict.list,
        regimeIds: regimeDict.list
      },
      regimes,
      blockers,
      mechanisms,
      findings,
      analysis: {
        mechanismPolarityCounts: report.mechanismPolarityCounts,
        findingsByPhase: report.findingsByPhase,
        findingsByKind: report.findingsByKind,
        findingsByTier: report.findingsByTier,
        findingsByConfidence: report.findingsByConfidence,
        mechanismWeights: report.mechanismWeights,
        ringGraph: report.ringGraph,
        signedVsUnsignedRegimes: report.signedVsUnsignedRegimes,
        linkGaps: report.linkGaps,
        bayesian: report.bayesian,
        forecastSummary: {
          totals: {
            totalForecasts: forecastReport.totals.totalForecasts,
            preregisteredCount: forecastReport.totals.preregisteredCount,
            externalBaselineCount: forecastReport.totals.externalBaselineCount,
            resolvedCount: forecastReport.totals.resolvedCount,
            unresolvedCount: forecastReport.totals.unresolvedCount,
            domainsPopulatedCount: forecastReport.totals.domainsPopulatedCount,
            shaVerifiedSources: forecastReport.totals.shaVerifiedSources,
            nullShaSources: forecastReport.totals.nullShaSources
          },
          byForecasterType: forecastReport.byForecasterType,
          byDomain: forecastReport.byDomain,
          calibration: report.forecastCalibration,
          pairedDivergenceCount: pairedDivergences.length,
          pairedDivergences
        }
      },
      shards: shardMetas
    }

    return { core, shards }
  } finally {
    db.close()
  }
}
