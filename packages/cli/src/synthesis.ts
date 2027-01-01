import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { CANONICAL_REGIME_IDS, type ForecastScorerReport, scoreForecasts } from './forecast-scorer.ts'

export const SYNTHESIS_LAMBDA_0 = 0.35
export const DEFAULT_BAYES_TAU = 0.5
export const BAYES_TAU_SWEEP = [0.25, 0.5, 1.0] as const

export const CANONICAL_SYNTHESIS_RINGS = ['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4'] as const

export type SynthesisRingCode = (typeof CANONICAL_SYNTHESIS_RINGS)[number]

export const POST_P432_MECHANISM_IDS = [
  'mech-evolutionary-recency-inverse-moravec-prosthetic',
  'mech-performative-niche-construction-power-ess',
  'mech-marginal-code-collapse-saas-oversupply-loop',
  'mech-digital-ownership-erosion-sovereign-software-backlash'
] as const

export const STATUS_WEIGHTS: Readonly<Record<string, number>> = {
  empirically_observed: 1.0,
  partially_observed: 0.65,
  structural_hypothesis: 0.35
}

export const EVIDENCE_TIER_WEIGHTS: Readonly<Record<string, number>> = {
  E1: 1.0,
  E3: 0.9,
  E4: 0.85,
  E2: 0.75,
  E5: 0.65
}

export const CONFIDENCE_WEIGHTS: Readonly<Record<string, number>> = {
  high: 1.0,
  moderate: 0.75,
  preliminary: 0.5
}

export const SYNTHESIS_SCOPE_NOTICE =
  'Academic Cross-Ring Synthesis Notice: Strictly academic meta-analysis and diagnostic Bayesian sensitivity modeling — not investment advice. No pooled scalar grand mean is emitted (pooledCrossRingVerdictScore = null). Immutable P4.32 pre-registered forecasts remain strictly separate from diagnostic synthesis posteriors, and structural mechanisms explain equilibria without weakening legal, fiduciary, or institutional accountability.'

export const POST_P432_MECHANISM_SET: ReadonlySet<string> = new Set(POST_P432_MECHANISM_IDS)

export type BayesianTrackId = 'uniform_all_10' | 'prereg_2030_post_p432' | 'prereg_2040_post_p432'

export interface SynthesisFilterOptions {
  readonly ring?: string
  readonly kind?: string
  readonly tier?: string
  readonly regime?: string
  readonly mechanism?: string
  readonly tau?: number
}

export interface RawMechanismRow {
  readonly id: string
  readonly name: string
  readonly loop_polarity: string
  readonly source_rings: string
  readonly target_rings: string
  readonly linked_paper_ids: string
  readonly mechanism_summary: string
  readonly transmission_channel: string
  readonly quantified_elasticity_or_threshold: string | null
  readonly linked_blocker_ids: string
  readonly favors_regime_ids: string
  readonly opposes_regime_ids: string
  readonly counter_mechanism_notes: string
  readonly empirical_status: string
  readonly source_ids: string
}

export interface RawFindingRow {
  readonly finding_id: string
  readonly recorded_at: string
  readonly step_id: string
  readonly finding_kind: string
  readonly title: string
  readonly rings: string
  readonly paper_ids: string
  readonly evidence_tier: string
  readonly confidence_level: string
  readonly headline_claim: string
  readonly quantitative_effect_summary: string
  readonly baseline_or_prior_refuted: string | null
  readonly counter_evidence_and_limits: string
  readonly falsification_trigger: string
  readonly linked_mechanism_ids: string
  readonly linked_blocker_ids: string
  readonly linked_regime_ids: string
  readonly source_ids: string
}

export interface RawRegimeRow {
  readonly id: string
  readonly code: string
  readonly name: string
  readonly horizon_window: string
  readonly core_thesis: string
  readonly sovereign_floor_interaction: string
  readonly confirming_signals_by_year: string
  readonly falsifying_signals_by_year: string
}

export interface RawBlockerRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly ring: string
  readonly mechanism: string
  readonly affected_field_ids: string
  readonly linked_chokepoint_ids: string
  readonly source_ids: string
  readonly tracking_indicators: string
  readonly current_severity_1_5: number
  readonly bull_falsification_trigger: string
  readonly bear_confirmation_trigger: string
}

export interface MechanismNormalized {
  readonly id: string
  readonly name: string
  readonly loopPolarity: string
  readonly empiricalStatus: string
  readonly sourceRings: readonly string[]
  readonly targetRings: readonly string[]
  readonly linkedPaperIds: readonly string[]
  readonly linkedBlockerIds: readonly string[]
  readonly favorsRegimeIds: readonly string[]
  readonly opposesRegimeIds: readonly string[]
  readonly sourceIds: readonly string[]
  readonly isPostP432: boolean
}

export interface FindingNormalized {
  readonly findingId: string
  readonly recordedAt: string
  readonly stepId: string
  readonly phase: number
  readonly findingKind: string
  readonly title: string
  readonly rings: readonly string[]
  readonly paperIds: readonly string[]
  readonly evidenceTier: string
  readonly tierShort: string
  readonly confidenceLevel: string
  readonly linkedMechanismIds: readonly string[]
  readonly linkedBlockerIds: readonly string[]
  readonly linkedRegimeIds: readonly string[]
  readonly sourceIds: readonly string[]
}

export interface MechanismWeightEntry {
  readonly id: string
  readonly empiricalStatus: string
  readonly statusWeight: number
  readonly linkedFindingCount: number
  readonly findingWeightSum: number
  readonly sourceCount: number
  readonly shaVerifiedCount: number
  readonly rSha: number
  readonly wEff: number
  readonly isPostP432: boolean
}

export interface RingGraphNode {
  readonly ring: string
  readonly inDegree: number
  readonly outDegree: number
  readonly uniqueInDegree: number
  readonly uniqueOutDegree: number
  readonly sccIndex: number
  readonly inFeedbackCore: boolean
  readonly role: 'driver' | 'sink' | 'relay_core'
}

export interface RingGraphEdge {
  readonly source: string
  readonly target: string
  readonly mechanismIds: readonly string[]
  readonly count: number
}

export interface DirectedRingGraph {
  readonly nodeCount: number
  readonly directedEdgeCount: number
  readonly uniquePairCount: number
  readonly sccCount: number
  readonly sccs: readonly (readonly string[])[]
  readonly feedbackCore: readonly string[]
  readonly nodes: readonly RingGraphNode[]
  readonly edges: readonly RingGraphEdge[]
}

export interface BayesianRegimeTrack {
  readonly trackId: BayesianTrackId
  readonly label: string
  readonly tau: number
  readonly lambda0: number
  readonly activeMechanismCount: number
  readonly activeMechanismIds: readonly string[]
  readonly regimes: readonly string[]
  readonly prior: readonly number[]
  readonly logLikelihood: readonly number[]
  readonly posterior: readonly number[]
  readonly bayesFactorsVsA: readonly number[]
  readonly oddsVsA: readonly number[]
  readonly entropyBits: number
  readonly klDivergenceBits: number
  readonly dominantRegimeId: string
  readonly dominantPosterior: number
}

export interface JackknifeRange {
  readonly regimeId: string
  readonly basePosterior: number
  readonly minPosterior: number
  readonly maxPosterior: number
  readonly minDropped: string
  readonly maxDropped: string
}

export interface SignedRegimeCount {
  readonly regimeId: string
  readonly favorsCount: number
  readonly opposesCount: number
  readonly unsignedFindingCount: number
  readonly sampleFindingIds: readonly string[]
}

export interface LinkGapAudit {
  readonly findingsWithoutMechanisms: readonly string[]
  readonly findingsWithoutBlockers: readonly string[]
  readonly findingsWithoutRegimes: readonly string[]
  readonly findingsMissingPaper12: readonly string[]
  readonly blockersWithoutMechanisms: readonly {
    readonly id: string
    readonly findingCount: number
    readonly forecastCount: number
  }[]
}

export interface ProvenanceStats {
  readonly uniqueSources: number
  readonly shaVerified: number
  readonly nullSha: number
  readonly openCards: number
  readonly digests: number
  readonly citationIndexed: number
  readonly totalCitations: number
}

export interface SynthesisTotals {
  readonly mechanismCount: number
  readonly observedMechanismCount: number
  readonly partialMechanismCount: number
  readonly hypothesisMechanismCount: number
  readonly postP432MechanismCount: number
  readonly findingCount: number
  readonly distinctStepCount: number
  readonly inPeriodFindingCount: number
  readonly postP432FindingCount: number
  readonly regimeCount: number
  readonly blockerCount: number
  readonly blockerSev5Count: number
  readonly blockerSev4Count: number
  readonly blockerSev3Count: number
  readonly forecastCount: number
  readonly preregisteredForecastCount: number
  readonly externalBaselineForecastCount: number
  readonly resolvedForecastCount: number
  readonly pairedDivergenceCount: number
  readonly forecastShaVerifiedCount: number
  readonly forecastNullShaCount: number
  readonly mechanismEdgeCount: number
  readonly findingEdgeCount: number
}

export interface FilteredSynthesisSummary {
  readonly options: SynthesisFilterOptions
  readonly mechanismCount: number
  readonly mechanismIds: readonly string[]
  readonly findingCount: number
  readonly findingIds: readonly string[]
  readonly findingsByKind: Readonly<Record<string, number>>
  readonly findingsByTier: Readonly<Record<string, number>>
  readonly findingsByPhase: Readonly<Record<string, number>>
}

export interface SynthesisReport {
  readonly stepId: 'P12.15'
  readonly pooledCrossRingVerdictScore: null
  readonly scopeNotice: string
  readonly lambda0: number
  readonly activeTau: number
  readonly totals: SynthesisTotals
  readonly mechanismPolarityCounts: Readonly<Record<string, number>>
  readonly findingsByPhase: Readonly<Record<string, number>>
  readonly findingsByKind: Readonly<Record<string, number>>
  readonly findingsByTier: Readonly<Record<string, number>>
  readonly findingsByConfidence: Readonly<Record<string, number>>
  readonly mechanismWeights: readonly MechanismWeightEntry[]
  readonly ringGraph: DirectedRingGraph
  readonly provenance: {
    readonly mechanisms: ProvenanceStats
    readonly findings: ProvenanceStats
    readonly union: ProvenanceStats
  }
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
  readonly forecastTotals: ForecastScorerReport['totals']
  readonly forecastByForecasterType: ForecastScorerReport['byForecasterType']
  readonly forecastByDomain: ForecastScorerReport['byDomain']
  readonly forecastCalibration: {
    readonly resolvedCount: number
    readonly meanBrier: number | null
    readonly meanLogLoss: number | null
    readonly baseRate: number | null
    readonly brierSkillScore: number | null
  }
  readonly filtered: FilteredSynthesisSummary
}

const parseJsonArray = (raw: string | null | undefined): string[] => {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string')
    }
  } catch {
    return []
  }
  return []
}

const parsePhaseNumber = (stepId: string): number => {
  const match = /^P(\d+)\./.exec(stepId)
  return match?.[1] ? Number(match[1]) : 0
}

const countBy = (values: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const val of values) {
    out[val] = (out[val] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => a[0].localeCompare(b[0])))
}

const assertFinite = (val: number, label: string): number => {
  if (!Number.isFinite(val)) {
    throw new Error(`Non-finite numeric value for ${label}: ${val}`)
  }
  return val
}

const round6 = (val: number): number => Math.round(assertFinite(val, 'round6') * 1e6) / 1e6

export const computeMechanismWeights = (
  mechanisms: readonly MechanismNormalized[],
  findings: readonly FindingNormalized[],
  sourceShaMap: ReadonlyMap<string, string | null>
): MechanismWeightEntry[] =>
  mechanisms.map((mech) => {
    let linkedFindingCount = 0
    let findingWeightSum = 0
    for (const finding of findings) {
      if (!finding.linkedMechanismIds.includes(mech.id)) continue
      linkedFindingCount += 1
      const tierW = EVIDENCE_TIER_WEIGHTS[finding.tierShort] ?? 0.65
      const confW = CONFIDENCE_WEIGHTS[finding.confidenceLevel] ?? 0.5
      findingWeightSum += tierW * confW
    }
    const statusWeight = STATUS_WEIGHTS[mech.empiricalStatus] ?? 0.35
    const sourceCount = mech.sourceIds.length
    let shaVerifiedCount = 0
    for (const srcId of mech.sourceIds) {
      const sha = sourceShaMap.get(srcId)
      if (sha !== null && sha !== undefined) shaVerifiedCount += 1
    }
    const rSha = sourceCount > 0 ? shaVerifiedCount / sourceCount : 0
    const evidenceScale = Math.min(1, Math.log(1 + findingWeightSum) / Math.log(26))
    const wEff = statusWeight * (0.55 + 0.45 * evidenceScale * rSha)
    return {
      id: mech.id,
      empiricalStatus: mech.empiricalStatus,
      statusWeight,
      linkedFindingCount,
      findingWeightSum: round6(findingWeightSum),
      sourceCount,
      shaVerifiedCount,
      rSha: round6(rSha),
      wEff: round6(wEff),
      isPostP432: mech.isPostP432
    }
  })

export const computeDirectedRingGraph = (mechanisms: readonly MechanismNormalized[]): DirectedRingGraph => {
  const nodeOrder: string[] = [...CANONICAL_SYNTHESIS_RINGS]
  const nodeSet = new Set<string>(nodeOrder)
  for (const mech of mechanisms) {
    for (const r of [...mech.sourceRings, ...mech.targetRings]) {
      if (!nodeSet.has(r)) {
        nodeSet.add(r)
        nodeOrder.push(r)
      }
    }
  }

  const pairMap = new Map<string, { source: string; target: string; mechanismIds: string[] }>()
  let directedEdgeCount = 0
  const inDeg = new Map<string, number>(nodeOrder.map((r) => [r, 0]))
  const outDeg = new Map<string, number>(nodeOrder.map((r) => [r, 0]))

  for (const mech of mechanisms) {
    for (const src of mech.sourceRings) {
      for (const tgt of mech.targetRings) {
        directedEdgeCount += 1
        outDeg.set(src, (outDeg.get(src) ?? 0) + 1)
        inDeg.set(tgt, (inDeg.get(tgt) ?? 0) + 1)
        const key = `${src}=>${tgt}`
        const existing = pairMap.get(key)
        if (existing) {
          if (!existing.mechanismIds.includes(mech.id)) existing.mechanismIds.push(mech.id)
        } else {
          pairMap.set(key, { source: src, target: tgt, mechanismIds: [mech.id] })
        }
      }
    }
  }

  const edges: RingGraphEdge[] = [...pairMap.values()]
    .map((e) => ({
      source: e.source,
      target: e.target,
      mechanismIds: [...e.mechanismIds].sort(),
      count: e.mechanismIds.length
    }))
    .sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target))

  const adj = new Map<string, string[]>(nodeOrder.map((r) => [r, []]))
  const uniqueIn = new Map<string, number>(nodeOrder.map((r) => [r, 0]))
  const uniqueOut = new Map<string, number>(nodeOrder.map((r) => [r, 0]))
  for (const edge of edges) {
    adj.get(edge.source)?.push(edge.target)
    uniqueOut.set(edge.source, (uniqueOut.get(edge.source) ?? 0) + 1)
    uniqueIn.set(edge.target, (uniqueIn.get(edge.target) ?? 0) + 1)
  }

  // Deterministic Tarjan SCC traversal
  let nextIndex = 0
  const indices = new Map<string, number>()
  const lowlink = new Map<string, number>()
  const onStack = new Set<string>()
  const stack: string[] = []
  const rawSccs: string[][] = []

  const strongConnect = (v: string): void => {
    indices.set(v, nextIndex)
    lowlink.set(v, nextIndex)
    nextIndex += 1
    stack.push(v)
    onStack.add(v)

    const neighbors = adj.get(v) ?? []
    for (const w of neighbors) {
      const wIdx = indices.get(w)
      if (wIdx === undefined) {
        strongConnect(w)
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, lowlink.get(w) ?? 0))
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, wIdx))
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const component: string[] = []
      while (stack.length > 0) {
        const w = stack.pop()
        if (w === undefined) break
        onStack.delete(w)
        component.push(w)
        if (w === v) break
      }
      component.sort()
      rawSccs.push(component)
    }
  }

  for (const node of [...nodeOrder].sort()) {
    if (!indices.has(node)) strongConnect(node)
  }

  rawSccs.sort((a, b) => b.length - a.length || (a[0] ?? '').localeCompare(b[0] ?? ''))
  const nodeScc = new Map<string, number>()
  rawSccs.forEach((comp, idx) => {
    for (const r of comp) nodeScc.set(r, idx)
  })
  const feedbackCore = rawSccs.find((c) => c.length > 1) ?? []
  const coreSet = new Set(feedbackCore)

  const nodes: RingGraphNode[] = nodeOrder.map((ring) => {
    const inDegree = inDeg.get(ring) ?? 0
    const outDegree = outDeg.get(ring) ?? 0
    const role: RingGraphNode['role'] = outDegree === 0 ? 'sink' : inDegree === 0 ? 'driver' : 'relay_core'
    return {
      ring,
      inDegree,
      outDegree,
      uniqueInDegree: uniqueIn.get(ring) ?? 0,
      uniqueOutDegree: uniqueOut.get(ring) ?? 0,
      sccIndex: nodeScc.get(ring) ?? 0,
      inFeedbackCore: coreSet.has(ring),
      role
    }
  })

  return {
    nodeCount: nodeOrder.length,
    directedEdgeCount,
    uniquePairCount: edges.length,
    sccCount: rawSccs.length,
    sccs: rawSccs,
    feedbackCore,
    nodes,
    edges
  }
}

export const computeBayesianRegimeTrack = (
  trackId: BayesianTrackId,
  label: string,
  prior: readonly number[],
  activeMechanisms: readonly MechanismNormalized[],
  weightsById: ReadonlyMap<string, number>,
  tau: number = DEFAULT_BAYES_TAU,
  lambda0: number = SYNTHESIS_LAMBDA_0
): BayesianRegimeTrack => {
  const regimes = CANONICAL_REGIME_IDS
  if (prior.length !== regimes.length) {
    throw new Error(`Expected ${regimes.length} prior entries for ${trackId}, got ${prior.length}`)
  }
  const ll = new Array<number>(regimes.length).fill(0)
  const regimeIdx = new Map<string, number>(regimes.map((r, i) => [r, i]))

  for (const mech of activeMechanisms) {
    const w = weightsById.get(mech.id) ?? 0
    if (mech.favorsRegimeIds.length > 0) {
      const share = (lambda0 * w) / mech.favorsRegimeIds.length
      for (const rId of mech.favorsRegimeIds) {
        const idx = regimeIdx.get(rId)
        if (idx !== undefined) ll[idx] = (ll[idx] ?? 0) + share
      }
    }
    if (mech.opposesRegimeIds.length > 0) {
      const share = (lambda0 * w) / mech.opposesRegimeIds.length
      for (const rId of mech.opposesRegimeIds) {
        const idx = regimeIdx.get(rId)
        if (idx !== undefined) ll[idx] = (ll[idx] ?? 0) - share
      }
    }
  }

  const unnorm = regimes.map((_, i) => (prior[i] ?? 0) * Math.exp(tau * (ll[i] ?? 0)))
  const Z = unnorm.reduce((acc, v) => acc + v, 0)
  if (Z <= 0 || !Number.isFinite(Z)) {
    throw new Error(`Invalid normalizing constant Z=${Z} for track ${trackId}`)
  }
  const posterior = unnorm.map((v) => v / Z)
  const llA = ll[0] ?? 0
  const postA = posterior[0] ?? 1e-12
  const bayesFactorsVsA = ll.map((v) => Math.exp(tau * (v - llA)))
  const oddsVsA = posterior.map((p) => p / postA)

  let entropyBits = 0
  let klBits = 0
  let dominantIdx = 0
  for (let i = 0; i < posterior.length; i += 1) {
    const p = posterior[i] ?? 0
    const pr = prior[i] ?? 0
    if (p > 0) {
      entropyBits -= p * Math.log2(p)
      if (pr > 0) klBits += p * Math.log2(p / pr)
    }
    if (p > (posterior[dominantIdx] ?? 0)) dominantIdx = i
  }

  return {
    trackId,
    label,
    tau,
    lambda0,
    activeMechanismCount: activeMechanisms.length,
    activeMechanismIds: activeMechanisms.map((m) => m.id),
    regimes: [...regimes],
    prior: prior.map(round6),
    logLikelihood: ll.map(round6),
    posterior: posterior.map(round6),
    bayesFactorsVsA: bayesFactorsVsA.map(round6),
    oddsVsA: oddsVsA.map(round6),
    entropyBits: round6(entropyBits),
    klDivergenceBits: round6(Math.max(0, klBits)),
    dominantRegimeId: regimes[dominantIdx] ?? regimes[0],
    dominantPosterior: round6(posterior[dominantIdx] ?? 0)
  }
}

const computeJackknifeRanges = (
  baseTrack: BayesianRegimeTrack,
  groups: readonly { readonly dropped: string; readonly remaining: readonly MechanismNormalized[] }[],
  prior: readonly number[],
  weightsById: ReadonlyMap<string, number>,
  tau: number
): JackknifeRange[] => {
  const runs = groups.map((g) => ({
    dropped: g.dropped,
    track: computeBayesianRegimeTrack('uniform_all_10', g.dropped, prior, g.remaining, weightsById, tau)
  }))
  return CANONICAL_REGIME_IDS.map((regimeId, i) => {
    let minPosterior = baseTrack.posterior[i] ?? 0
    let maxPosterior = baseTrack.posterior[i] ?? 0
    let minDropped = 'none'
    let maxDropped = 'none'
    for (const run of runs) {
      const p = run.track.posterior[i] ?? 0
      if (p < minPosterior || minDropped === 'none') {
        minPosterior = p
        minDropped = run.dropped
      }
      if (p > maxPosterior || maxDropped === 'none') {
        maxPosterior = p
        maxDropped = run.dropped
      }
    }
    return {
      regimeId,
      basePosterior: baseTrack.posterior[i] ?? 0,
      minPosterior: round6(minPosterior),
      maxPosterior: round6(maxPosterior),
      minDropped,
      maxDropped
    }
  })
}

const computeProvenanceStats = (
  sourceIds: Iterable<string>,
  sourceMap: ReadonlyMap<
    string,
    { readonly sha: string | null; readonly storageMode: string; readonly citationCount: number | null }
  >
): ProvenanceStats => {
  const unique = new Set<string>()
  let shaVerified = 0
  let nullSha = 0
  let openCards = 0
  let digests = 0
  let citationIndexed = 0
  let totalCitations = 0

  for (const id of sourceIds) {
    if (unique.has(id)) continue
    unique.add(id)
    const row = sourceMap.get(id)
    if (!row) {
      nullSha += 1
      continue
    }
    if (row.sha !== null) shaVerified += 1
    else nullSha += 1
    if (row.storageMode === 'full_markdown_snapshot') openCards += 1
    else digests += 1
    if (row.citationCount !== null) {
      citationIndexed += 1
      totalCitations += row.citationCount
    }
  }

  return {
    uniqueSources: unique.size,
    shaVerified,
    nullSha,
    openCards,
    digests,
    citationIndexed,
    totalCitations
  }
}

const extractPreregPriors = (db: Database, resolutionDate: string): number[] => {
  const rows = db
    .query(
      `SELECT probability_0_to_1, linked_regime_ids
       FROM v_forecast_scorecard
       WHERE forecast_domain = 'macro_regime'
         AND forecaster_type = 'ai_research_preregistered'
         AND resolution_date = ?`
    )
    .all(resolutionDate) as { readonly probability_0_to_1: number; readonly linked_regime_ids: string }[]
  const byRegime = new Map<string, number>()
  for (const row of rows) {
    const linked = parseJsonArray(row.linked_regime_ids)
    if (linked[0]) byRegime.set(linked[0], row.probability_0_to_1)
  }
  const prior = CANONICAL_REGIME_IDS.map((r) => {
    const p = byRegime.get(r)
    if (p === undefined) {
      throw new Error(`Missing P4.32 preregistered prior for ${r} at ${resolutionDate}`)
    }
    return p
  })
  const sum = prior.reduce((a, b) => a + b, 0)
  if (Math.abs(sum - 1) > 1e-6) {
    throw new Error(`P4.32 prior simplex ${resolutionDate} does not sum to 1 (sum=${sum})`)
  }
  return prior
}

export const analyzeSynthesis = (dbPath: string, options: SynthesisFilterOptions = {}): SynthesisReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const activeTau = options.tau ?? DEFAULT_BAYES_TAU
  if (!Number.isFinite(activeTau) || activeTau <= 0 || activeTau > 2) {
    throw new Error(`Invalid --tau "${activeTau}". Expected a finite number in (0, 2].`)
  }

  const forecastReport = scoreForecasts(dbPath)
  const db = new Database(dbPath, { readonly: true })
  try {
    const mechRows = db.query('SELECT * FROM cross_ring_mechanisms ORDER BY id ASC').all() as RawMechanismRow[]
    const findingRows = db
      .query('SELECT * FROM v_synthesis_findings ORDER BY recorded_at DESC, finding_id ASC')
      .all() as RawFindingRow[]
    const regimeRows = db.query('SELECT * FROM regimes ORDER BY code ASC').all() as RawRegimeRow[]
    const blockerRows = db.query('SELECT * FROM blockers ORDER BY "order" ASC').all() as RawBlockerRow[]
    const sourceRows = db
      .query('SELECT source_id, content_sha256, storage_mode, citation_count FROM sources')
      .all() as {
      readonly source_id: string
      readonly content_sha256: string | null
      readonly storage_mode: string
      readonly citation_count: number | null
    }[]
    const forecastBlockerRows = db.query('SELECT linked_blocker_ids FROM v_forecast_scorecard').all() as {
      readonly linked_blocker_ids: string
    }[]

    const sourceMap = new Map(
      sourceRows.map((s) => [
        s.source_id,
        { sha: s.content_sha256, storageMode: s.storage_mode, citationCount: s.citation_count }
      ])
    )
    const sourceShaMap = new Map(sourceRows.map((s) => [s.source_id, s.content_sha256]))

    const mechanisms: MechanismNormalized[] = mechRows.map((m) => ({
      id: m.id,
      name: m.name,
      loopPolarity: m.loop_polarity,
      empiricalStatus: m.empirical_status,
      sourceRings: parseJsonArray(m.source_rings),
      targetRings: parseJsonArray(m.target_rings),
      linkedPaperIds: parseJsonArray(m.linked_paper_ids),
      linkedBlockerIds: parseJsonArray(m.linked_blocker_ids),
      favorsRegimeIds: parseJsonArray(m.favors_regime_ids),
      opposesRegimeIds: parseJsonArray(m.opposes_regime_ids),
      sourceIds: parseJsonArray(m.source_ids),
      isPostP432: POST_P432_MECHANISM_SET.has(m.id)
    }))

    const findings: FindingNormalized[] = findingRows.map((f) => ({
      findingId: f.finding_id,
      recordedAt: f.recorded_at,
      stepId: f.step_id,
      phase: parsePhaseNumber(f.step_id),
      findingKind: f.finding_kind,
      title: f.title,
      rings: parseJsonArray(f.rings),
      paperIds: parseJsonArray(f.paper_ids),
      evidenceTier: f.evidence_tier,
      tierShort: f.evidence_tier.slice(0, 2),
      confidenceLevel: f.confidence_level,
      linkedMechanismIds: parseJsonArray(f.linked_mechanism_ids),
      linkedBlockerIds: parseJsonArray(f.linked_blocker_ids),
      linkedRegimeIds: parseJsonArray(f.linked_regime_ids),
      sourceIds: parseJsonArray(f.source_ids)
    }))

    const mechanismWeights = computeMechanismWeights(mechanisms, findings, sourceShaMap)
    const weightsById = new Map(mechanismWeights.map((w) => [w.id, w.wEff]))
    const ringGraph = computeDirectedRingGraph(mechanisms)

    const mechSources = mechanisms.flatMap((m) => m.sourceIds)
    const findingSources = findings.flatMap((f) => f.sourceIds)
    const provenance = {
      mechanisms: computeProvenanceStats(mechSources, sourceMap),
      findings: computeProvenanceStats(findingSources, sourceMap),
      union: computeProvenanceStats([...mechSources, ...findingSources], sourceMap)
    }

    const uniformPrior = [0.2, 0.2, 0.2, 0.2, 0.2] as const
    const prereg2030Prior = extractPreregPriors(db, '2030-12-31')
    const prereg2040Prior = extractPreregPriors(db, '2040-12-31')
    const postP432Mechanisms = mechanisms.filter((m) => m.isPostP432)

    const uniformActive = computeBayesianRegimeTrack(
      'uniform_all_10',
      'Uniform Prior · All 10 Signed Mechanisms',
      uniformPrior,
      mechanisms,
      weightsById,
      activeTau
    )
    const prereg2030Active = computeBayesianRegimeTrack(
      'prereg_2030_post_p432',
      'Locked P4.32 (2030) · 4 Post-P4.32 Mechanisms',
      prereg2030Prior,
      postP432Mechanisms,
      weightsById,
      activeTau
    )
    const prereg2040Active = computeBayesianRegimeTrack(
      'prereg_2040_post_p432',
      'Locked P4.32 (2040) · 4 Post-P4.32 Mechanisms',
      prereg2040Prior,
      postP432Mechanisms,
      weightsById,
      activeTau
    )

    const lomoUniformActive = computeJackknifeRanges(
      uniformActive,
      mechanisms.map((drop) => ({
        dropped: drop.id,
        remaining: mechanisms.filter((m) => m.id !== drop.id)
      })),
      uniformPrior,
      weightsById,
      activeTau
    )
    const loroUniformActive = computeJackknifeRanges(
      uniformActive,
      CANONICAL_SYNTHESIS_RINGS.map((ring) => ({
        dropped: `ring:${ring}`,
        remaining: mechanisms.filter((m) => !m.sourceRings.includes(ring) && !m.targetRings.includes(ring))
      })),
      uniformPrior,
      weightsById,
      activeTau
    )

    const signedVsUnsignedRegimes: SignedRegimeCount[] = CANONICAL_REGIME_IDS.map((regimeId) => {
      const favorsCount = mechanisms.filter((m) => m.favorsRegimeIds.includes(regimeId)).length
      const opposesCount = mechanisms.filter((m) => m.opposesRegimeIds.includes(regimeId)).length
      const linkedFindings = findings.filter((f) => f.linkedRegimeIds.includes(regimeId))
      return {
        regimeId,
        favorsCount,
        opposesCount,
        unsignedFindingCount: linkedFindings.length,
        sampleFindingIds: linkedFindings.slice(0, 5).map((f) => f.findingId)
      }
    })

    const forecastBlockerCounts = new Map<string, number>()
    for (const row of forecastBlockerRows) {
      for (const bId of parseJsonArray(row.linked_blocker_ids)) {
        forecastBlockerCounts.set(bId, (forecastBlockerCounts.get(bId) ?? 0) + 1)
      }
    }

    const linkGaps: LinkGapAudit = {
      findingsWithoutMechanisms: findings
        .filter((f) => f.linkedMechanismIds.length === 0)
        .map((f) => f.findingId)
        .sort(),
      findingsWithoutBlockers: findings
        .filter((f) => f.linkedBlockerIds.length === 0)
        .map((f) => f.findingId)
        .sort(),
      findingsWithoutRegimes: findings
        .filter((f) => f.linkedRegimeIds.length === 0)
        .map((f) => f.findingId)
        .sort(),
      findingsMissingPaper12: findings
        .filter((f) => !f.paperIds.includes('paper_12'))
        .map((f) => f.findingId)
        .sort(),
      blockersWithoutMechanisms: blockerRows
        .filter((b) => !mechanisms.some((m) => m.linkedBlockerIds.includes(b.id)))
        .map((b) => ({
          id: b.id,
          findingCount: findings.filter((f) => f.linkedBlockerIds.includes(b.id)).length,
          forecastCount: forecastBlockerCounts.get(b.id) ?? 0
        }))
    }

    const filteredMechs = mechanisms.filter((m) => {
      if (options.ring && !m.sourceRings.includes(options.ring) && !m.targetRings.includes(options.ring)) return false
      if (
        options.regime &&
        !m.favorsRegimeIds.includes(options.regime) &&
        !m.opposesRegimeIds.includes(options.regime)
      ) {
        return false
      }
      if (options.mechanism && m.id !== options.mechanism) return false
      return true
    })

    const filteredFindings = findings.filter((f) => {
      if (options.ring && !f.rings.includes(options.ring)) return false
      if (options.kind && f.findingKind !== options.kind) return false
      if (options.tier && f.tierShort !== options.tier.slice(0, 2) && f.evidenceTier !== options.tier) return false
      if (options.regime && !f.linkedRegimeIds.includes(options.regime)) return false
      if (options.mechanism && !f.linkedMechanismIds.includes(options.mechanism)) return false
      return true
    })

    const distinctSteps = new Set(findings.map((f) => f.stepId))
    const inPeriodFindingCount = findings.filter((f) => f.phase <= 4).length
    const postP432FindingCount = findings.filter((f) => f.phase >= 5).length

    const totals: SynthesisTotals = {
      mechanismCount: mechanisms.length,
      observedMechanismCount: mechanisms.filter((m) => m.empiricalStatus === 'empirically_observed').length,
      partialMechanismCount: mechanisms.filter((m) => m.empiricalStatus === 'partially_observed').length,
      hypothesisMechanismCount: mechanisms.filter((m) => m.empiricalStatus === 'structural_hypothesis').length,
      postP432MechanismCount: postP432Mechanisms.length,
      findingCount: findings.length,
      distinctStepCount: distinctSteps.size,
      inPeriodFindingCount,
      postP432FindingCount,
      regimeCount: regimeRows.length,
      blockerCount: blockerRows.length,
      blockerSev5Count: blockerRows.filter((b) => b.current_severity_1_5 === 5).length,
      blockerSev4Count: blockerRows.filter((b) => b.current_severity_1_5 === 4).length,
      blockerSev3Count: blockerRows.filter((b) => b.current_severity_1_5 === 3).length,
      forecastCount: forecastReport.totals.totalForecasts,
      preregisteredForecastCount: forecastReport.totals.preregisteredCount,
      externalBaselineForecastCount: forecastReport.totals.externalBaselineCount,
      resolvedForecastCount: forecastReport.totals.resolvedCount,
      pairedDivergenceCount: forecastReport.pairedBaselineDivergence.length,
      forecastShaVerifiedCount: forecastReport.totals.shaVerifiedSources,
      forecastNullShaCount: forecastReport.totals.nullShaSources,
      mechanismEdgeCount: mechSources.length,
      findingEdgeCount: findingSources.length
    }

    return {
      stepId: 'P12.15',
      pooledCrossRingVerdictScore: null,
      scopeNotice: SYNTHESIS_SCOPE_NOTICE,
      lambda0: SYNTHESIS_LAMBDA_0,
      activeTau,
      totals,
      mechanismPolarityCounts: countBy(mechanisms.map((m) => m.loopPolarity)),
      findingsByPhase: countBy(findings.map((f) => `P${f.phase}`)),
      findingsByKind: countBy(findings.map((f) => f.findingKind)),
      findingsByTier: countBy(findings.map((f) => f.tierShort)),
      findingsByConfidence: countBy(findings.map((f) => f.confidenceLevel)),
      mechanismWeights,
      ringGraph,
      provenance,
      signedVsUnsignedRegimes,
      linkGaps,
      bayesian: {
        defaultTau: DEFAULT_BAYES_TAU,
        tracksActive: {
          uniform_all_10: uniformActive,
          prereg_2030_post_p432: prereg2030Active,
          prereg_2040_post_p432: prereg2040Active
        },
        tauSweepUniform: BAYES_TAU_SWEEP.map((tau) =>
          computeBayesianRegimeTrack(
            'uniform_all_10',
            `Uniform · tau=${tau.toFixed(2)}`,
            uniformPrior,
            mechanisms,
            weightsById,
            tau
          )
        ),
        tauSweepPrereg2030: BAYES_TAU_SWEEP.map((tau) =>
          computeBayesianRegimeTrack(
            'prereg_2030_post_p432',
            `P4.32 2030 · tau=${tau.toFixed(2)}`,
            prereg2030Prior,
            postP432Mechanisms,
            weightsById,
            tau
          )
        ),
        tauSweepPrereg2040: BAYES_TAU_SWEEP.map((tau) =>
          computeBayesianRegimeTrack(
            'prereg_2040_post_p432',
            `P4.32 2040 · tau=${tau.toFixed(2)}`,
            prereg2040Prior,
            postP432Mechanisms,
            weightsById,
            tau
          )
        ),
        lomoUniformActive,
        loroUniformActive,
        immutabilityNote:
          'P4.32 2030/2040 pre-registered priors remain immutable; prereg_*_post_p432 tracks update strictly with the 4 post-P4.32 mechanisms to prevent double-counting Phases 1–4 evidence.'
      },
      forecastTotals: forecastReport.totals,
      forecastByForecasterType: forecastReport.byForecasterType,
      forecastByDomain: forecastReport.byDomain,
      forecastCalibration: {
        resolvedCount: forecastReport.retrospectiveCalibration.resolvedCount,
        meanBrier: forecastReport.retrospectiveCalibration.meanBrier,
        meanLogLoss: forecastReport.retrospectiveCalibration.meanLogLoss,
        baseRate: forecastReport.retrospectiveCalibration.baseRate,
        brierSkillScore: forecastReport.retrospectiveCalibration.brierSkillScore
      },
      filtered: {
        options,
        mechanismCount: filteredMechs.length,
        mechanismIds: filteredMechs.map((m) => m.id),
        findingCount: filteredFindings.length,
        findingIds: filteredFindings.map((f) => f.findingId),
        findingsByKind: countBy(filteredFindings.map((f) => f.findingKind)),
        findingsByTier: countBy(filteredFindings.map((f) => f.tierShort)),
        findingsByPhase: countBy(filteredFindings.map((f) => `P${f.phase}`))
      }
    }
  } finally {
    db.close()
  }
}

export const formatSynthesisReport = (report: SynthesisReport): string => {
  const t = report.totals
  const u = report.bayesian.tracksActive.uniform_all_10
  const p30 = report.bayesian.tracksActive.prereg_2030_post_p432
  const p40 = report.bayesian.tracksActive.prereg_2040_post_p432
  const fmtPct = (arr: readonly number[]): string => arr.map((p) => `${(p * 100).toFixed(2)}%`).join(' / ')
  const lines = [
    '=== Ring X P12.15 Cross-Domain Synthesis Engine (Paper XII) ===',
    `Anti-pooling: pooledCrossRingVerdictScore = ${report.pooledCrossRingVerdictScore}`,
    `Totals: ${t.mechanismCount} mechanisms (${t.observedMechanismCount} observed, ${t.partialMechanismCount} partial, ${t.postP432MechanismCount} post-P4.32) | ${t.findingCount} findings (${t.distinctStepCount} steps; ${t.inPeriodFindingCount} <=P4.32 / ${t.postP432FindingCount} post-P4.32) | ${t.regimeCount} regimes | ${t.blockerCount} blockers (${t.blockerSev5Count}/${t.blockerSev4Count}/${t.blockerSev3Count})`,
    `Ring Graph: ${report.ringGraph.nodeCount} nodes | ${report.ringGraph.directedEdgeCount} directed edges | ${report.ringGraph.uniquePairCount} unique pairs | ${report.ringGraph.sccCount} Tarjan SCCs | core=[${report.ringGraph.feedbackCore.join(', ')}]`,
    `Provenance Union: ${report.provenance.union.shaVerified}/${report.provenance.union.uniqueSources} SHA-verified (${report.provenance.union.nullSha} honest WAF null) | ${report.provenance.union.openCards} open-cards, ${report.provenance.union.digests} digests | ${report.provenance.union.citationIndexed} cited (${report.provenance.union.totalCitations.toLocaleString('en-US')} cites)`,
    `Bayesian (lambda0=${report.lambda0}, tau=${report.activeTau.toFixed(2)}, A/B/C/D/E):`,
    `  uniform_all_10:        [${fmtPct(u.posterior)}] H=${u.entropyBits.toFixed(4)}b KL=${u.klDivergenceBits.toFixed(4)}b`,
    `  prereg_2030_post_p432: [${fmtPct(p30.posterior)}] H=${p30.entropyBits.toFixed(4)}b KL=${p30.klDivergenceBits.toFixed(4)}b`,
    `  prereg_2040_post_p432: [${fmtPct(p40.posterior)}] H=${p40.entropyBits.toFixed(4)}b KL=${p40.klDivergenceBits.toFixed(4)}b`,
    `Link Gaps: ${report.linkGaps.findingsWithoutMechanisms.length} unlinked-mech | ${report.linkGaps.findingsWithoutBlockers.length} unlinked-blk | ${report.linkGaps.findingsWithoutRegimes.length} unlinked-reg | ${report.linkGaps.findingsMissingPaper12.length} missing-paper_12 | ${report.linkGaps.blockersWithoutMechanisms.length} blocker-0-mech`,
    `Forecasts: ${t.forecastCount} total (${t.preregisteredForecastCount} prereg / ${t.externalBaselineForecastCount} ext / ${t.resolvedForecastCount} resolved / ${t.pairedDivergenceCount} paired / ${t.forecastShaVerifiedCount} SHA)`,
    `Filtered View: ${report.filtered.mechanismCount} mechanisms, ${report.filtered.findingCount} findings`
  ]
  return lines.join('\n')
}
