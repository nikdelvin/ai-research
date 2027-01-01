import type {
  SynthesisBlockerSummary,
  SynthesisDicts,
  SynthesisFindingDetailTuple,
  SynthesisFindingTuple,
  SynthesisForecastDivergenceItem,
  SynthesisMechanismRecord,
  SynthesisPayload
} from '@data/builders/synthesis'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'
import type { MechanismOverrideMode, SynthesisPriorTrack } from './url-state'

export const SYNTHESIS_LAMBDA_0 = 0.35
export const DEFAULT_BAYES_TAU = 0.5
export const CANONICAL_REGIME_IDS = [
  'regime-a-fast-rsi',
  'regime-b-jagged-tool-ai',
  'regime-c-multi-wave-scurves',
  'regime-d-physical-institutional-saturation',
  'regime-e-bubble-reset-digestion'
] as const

export const REGIME_SHORT_LABELS: Readonly<Record<string, string>> = {
  'regime-a-fast-rsi': 'A · Fast-RSI',
  'regime-b-jagged-tool-ai': 'B · Tool-AI',
  'regime-c-multi-wave-scurves': 'C · S-Curves',
  'regime-d-physical-institutional-saturation': 'D · Saturation',
  'regime-e-bubble-reset-digestion': 'E · Bubble Reset'
}

export const REGIME_CODE: Readonly<Record<string, string>> = {
  'regime-a-fast-rsi': 'A',
  'regime-b-jagged-tool-ai': 'B',
  'regime-c-multi-wave-scurves': 'C',
  'regime-d-physical-institutional-saturation': 'D',
  'regime-e-bubble-reset-digestion': 'E'
}

export const RING_LABELS: Readonly<Record<string, string>> = {
  '1A': 'Capabilities & Scaling',
  '1B': 'Data Universe',
  '2': 'Infra & CapEx',
  '2B': 'Robotics & Labor',
  '2C': 'Software History',
  '2D': 'Post-AI SaaS',
  '3': 'Long-Durée Macro',
  '3B': 'Figures Behind',
  '3C': 'Cognition & BCI',
  '3D': 'Power Equilibria',
  '4': 'Audits & Forecasts'
}

export const RING_COLORS: Readonly<Record<string, string>> = {
  '1A': '#22d3ee',
  '1B': '#38bdf8',
  '2': '#fbbf24',
  '2B': '#34d399',
  '2C': '#94a3b8',
  '2D': '#f59e0b',
  '3': '#fb923c',
  '3B': '#a78bfa',
  '3C': '#06b6d4',
  '3D': '#fb7185',
  '4': '#f43f5e'
}

export const MECHANISM_MODE_MULTIPLIERS: Readonly<Record<MechanismOverrideMode, number>> = {
  active: 1.0,
  damped: 0.5,
  reversed: -1.0,
  disabled: 0.0
}

export const POST_P432_MECHANISM_IDS = [
  'mech-evolutionary-recency-inverse-moravec-prosthetic',
  'mech-performative-niche-construction-power-ess',
  'mech-marginal-code-collapse-saas-oversupply-loop',
  'mech-digital-ownership-erosion-sovereign-software-backlash'
] as const

export const CANONICAL_SYNTHESIS_RINGS = ['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4'] as const

export interface UnpackedFinding {
  readonly findingId: string
  readonly recordedAt: string
  readonly stepId: string
  readonly phase: number
  readonly kind: string
  readonly title: string
  readonly rings: readonly string[]
  readonly papers: readonly string[]
  readonly tier: string
  readonly confidence: string
  readonly headlineClaim: string
  readonly mechanismIds: readonly string[]
  readonly blockerIds: readonly string[]
  readonly regimeIds: readonly string[]
  readonly srcCount: number
  readonly shaCount: number
  readonly shardIdx: number
}

export interface UnpackedFindingDetail {
  readonly findingId: string
  readonly quantitativeEffectSummary: string
  readonly baselineOrPriorRefuted: string | null
  readonly counterEvidenceAndLimits: string
  readonly falsificationTrigger: string
  readonly sourceIds: readonly string[]
}

export interface ClientBayesianTrackResult {
  readonly trackId: SynthesisPriorTrack
  readonly tau: number
  readonly lambda0: number
  readonly activeMechanismCount: number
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

export interface ClientJackknifeRange {
  readonly regimeId: string
  readonly basePosterior: number
  readonly minPosterior: number
  readonly maxPosterior: number
  readonly minDropped: string
  readonly maxDropped: string
}

export interface ClientRingGraphNode {
  readonly ring: string
  readonly inDegree: number
  readonly outDegree: number
  readonly uniqueInDegree: number
  readonly uniqueOutDegree: number
  readonly sccIndex: number
  readonly inFeedbackCore: boolean
  readonly role: 'driver' | 'sink' | 'relay_core'
}

export interface ClientRingGraphEdge {
  readonly source: string
  readonly target: string
  readonly mechanismIds: readonly string[]
  readonly count: number
}

export interface ClientDirectedRingGraph {
  readonly nodeCount: number
  readonly directedEdgeCount: number
  readonly uniquePairCount: number
  readonly sccCount: number
  readonly sccs: readonly (readonly string[])[]
  readonly feedbackCore: readonly string[]
  readonly nodes: readonly ClientRingGraphNode[]
  readonly edges: readonly ClientRingGraphEdge[]
}

const round6 = (v: number): number => Math.round(v * 1e6) / 1e6

const parsePhase = (stepId: string): number => {
  const m = /^P(\d+)\./.exec(stepId)
  return m?.[1] ? Number(m[1]) : 0
}

export const unpackFindingTuple = (tuple: SynthesisFindingTuple, dicts: SynthesisDicts): UnpackedFinding => ({
  findingId: tuple[0],
  recordedAt: tuple[1],
  stepId: tuple[2],
  phase: parsePhase(tuple[2]),
  kind: dicts.kinds[tuple[3]] ?? 'unknown',
  title: tuple[4],
  rings: tuple[5].map((i) => dicts.rings[i] ?? '?'),
  papers: tuple[6].map((i) => dicts.papers[i] ?? '?'),
  tier: dicts.tiers[tuple[7]] ?? 'E5',
  confidence: dicts.confs[tuple[8]] ?? 'moderate',
  headlineClaim: tuple[9],
  mechanismIds: tuple[10].map((i) => dicts.mechIds[i] ?? '?'),
  blockerIds: tuple[11].map((i) => dicts.blockerIds[i] ?? '?'),
  regimeIds: tuple[12].map((i) => dicts.regimeIds[i] ?? '?'),
  srcCount: tuple[13],
  shaCount: tuple[14],
  shardIdx: tuple[15]
})

export const unpackFindings = (data: SynthesisPayload): UnpackedFinding[] =>
  data.findings.map((t) => unpackFindingTuple(t, data.dicts))

export const unpackFindingDetailTuple = (tuple: SynthesisFindingDetailTuple): UnpackedFindingDetail => ({
  findingId: tuple[0],
  quantitativeEffectSummary: tuple[1],
  baselineOrPriorRefuted: tuple[2],
  counterEvidenceAndLimits: tuple[3],
  falsificationTrigger: tuple[4],
  sourceIds: tuple[5]
})

export const getPriorVector = (data: SynthesisPayload, trackId: SynthesisPriorTrack): readonly number[] => {
  if (trackId === 'prereg_2030_post_p432') return data.analysis.bayesian.tracksActive.prereg_2030_post_p432.prior
  if (trackId === 'prereg_2040_post_p432') return data.analysis.bayesian.tracksActive.prereg_2040_post_p432.prior
  return [0.2, 0.2, 0.2, 0.2, 0.2]
}

export const computeInteractiveBayesianTrack = (
  mechanisms: readonly SynthesisMechanismRecord[],
  prior: readonly number[],
  trackId: SynthesisPriorTrack,
  tau: number,
  modeOverrides: Readonly<Record<string, MechanismOverrideMode>> = {},
  lambda0: number = SYNTHESIS_LAMBDA_0
): ClientBayesianTrackResult => {
  const ll = [0, 0, 0, 0, 0]
  const regimeIdx = new Map<string, number>(CANONICAL_REGIME_IDS.map((r, i) => [r, i]))
  const useOnlyPostP432 = trackId !== 'uniform_all_10'

  let activeMechanismCount = 0
  for (const mech of mechanisms) {
    if (useOnlyPostP432 && !mech.isPostP432) continue
    const mode = modeOverrides[mech.id] ?? 'active'
    const mult = MECHANISM_MODE_MULTIPLIERS[mode]
    if (mult === 0) continue
    activeMechanismCount += 1
    const eff = mech.weight * mult
    if (mech.favorsRegimeIds.length > 0) {
      const share = (lambda0 * eff) / mech.favorsRegimeIds.length
      for (const rId of mech.favorsRegimeIds) {
        const idx = regimeIdx.get(rId)
        if (idx !== undefined) ll[idx] = (ll[idx] ?? 0) + share
      }
    }
    if (mech.opposesRegimeIds.length > 0) {
      const share = (lambda0 * eff) / mech.opposesRegimeIds.length
      for (const rId of mech.opposesRegimeIds) {
        const idx = regimeIdx.get(rId)
        if (idx !== undefined) ll[idx] = (ll[idx] ?? 0) - share
      }
    }
  }

  const unnorm = CANONICAL_REGIME_IDS.map((_, i) => (prior[i] ?? 0) * Math.exp(tau * (ll[i] ?? 0)))
  const Z = unnorm.reduce((acc, v) => acc + v, 0)
  const safeZ = Z > 0 && Number.isFinite(Z) ? Z : 1
  const posterior = unnorm.map((v) => v / safeZ)
  const llA = ll[0] ?? 0
  const postA = Math.max(posterior[0] ?? 1e-12, 1e-12)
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
    tau: round6(tau),
    lambda0,
    activeMechanismCount,
    prior: prior.map(round6),
    logLikelihood: ll.map(round6),
    posterior: posterior.map(round6),
    bayesFactorsVsA: bayesFactorsVsA.map(round6),
    oddsVsA: oddsVsA.map(round6),
    entropyBits: round6(entropyBits),
    klDivergenceBits: round6(Math.max(0, klBits)),
    dominantRegimeId: CANONICAL_REGIME_IDS[dominantIdx] ?? CANONICAL_REGIME_IDS[0],
    dominantPosterior: round6(posterior[dominantIdx] ?? 0)
  }
}

export const computeBayesianSensitivitySweep = (
  mechanisms: readonly SynthesisMechanismRecord[],
  prior: readonly number[],
  trackId: SynthesisPriorTrack,
  modeOverrides: Readonly<Record<string, MechanismOverrideMode>> = {},
  taus: readonly number[] = [0.1, 0.25, 0.4, 0.5, 0.75, 1.0, 1.25, 1.5]
): ClientBayesianTrackResult[] =>
  taus.map((tau) => computeInteractiveBayesianTrack(mechanisms, prior, trackId, tau, modeOverrides))

const computeJackknife = (
  base: ClientBayesianTrackResult,
  groups: readonly { readonly dropped: string; readonly remaining: readonly SynthesisMechanismRecord[] }[],
  prior: readonly number[],
  trackId: SynthesisPriorTrack,
  tau: number,
  modeOverrides: Readonly<Record<string, MechanismOverrideMode>>
): ClientJackknifeRange[] => {
  const runs = groups.map((g) => ({
    dropped: g.dropped,
    res: computeInteractiveBayesianTrack(g.remaining, prior, trackId, tau, modeOverrides)
  }))
  return CANONICAL_REGIME_IDS.map((regimeId, i) => {
    let minPosterior = base.posterior[i] ?? 0
    let maxPosterior = base.posterior[i] ?? 0
    let minDropped = 'none'
    let maxDropped = 'none'
    for (const run of runs) {
      const p = run.res.posterior[i] ?? 0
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
      basePosterior: base.posterior[i] ?? 0,
      minPosterior: round6(minPosterior),
      maxPosterior: round6(maxPosterior),
      minDropped,
      maxDropped
    }
  })
}

export const computeLomoRanges = (
  mechanisms: readonly SynthesisMechanismRecord[],
  prior: readonly number[],
  trackId: SynthesisPriorTrack,
  tau: number,
  modeOverrides: Readonly<Record<string, MechanismOverrideMode>> = {}
): ClientJackknifeRange[] => {
  const pool = trackId === 'uniform_all_10' ? mechanisms : mechanisms.filter((m) => m.isPostP432)
  const base = computeInteractiveBayesianTrack(mechanisms, prior, trackId, tau, modeOverrides)
  return computeJackknife(
    base,
    pool.map((drop) => ({
      dropped: drop.id,
      remaining: mechanisms.filter((m) => m.id !== drop.id)
    })),
    prior,
    trackId,
    tau,
    modeOverrides
  )
}

export const computeLoroRanges = (
  mechanisms: readonly SynthesisMechanismRecord[],
  prior: readonly number[],
  trackId: SynthesisPriorTrack,
  tau: number,
  modeOverrides: Readonly<Record<string, MechanismOverrideMode>> = {}
): ClientJackknifeRange[] => {
  const base = computeInteractiveBayesianTrack(mechanisms, prior, trackId, tau, modeOverrides)
  return computeJackknife(
    base,
    CANONICAL_SYNTHESIS_RINGS.map((ring) => ({
      dropped: `ring:${ring}`,
      remaining: mechanisms.filter((m) => !m.sourceRings.includes(ring) && !m.targetRings.includes(ring))
    })),
    prior,
    trackId,
    tau,
    modeOverrides
  )
}

export const computeDirectedRingGraphClient = (
  mechanisms: readonly SynthesisMechanismRecord[]
): ClientDirectedRingGraph => {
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

  const edges: ClientRingGraphEdge[] = [...pairMap.values()]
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
    for (const w of adj.get(v) ?? []) {
      const wIdx = indices.get(w)
      if (wIdx === undefined) {
        strongConnect(w)
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, lowlink.get(w) ?? 0))
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, wIdx))
      }
    }
    if (lowlink.get(v) === indices.get(v)) {
      const comp: string[] = []
      while (stack.length > 0) {
        const w = stack.pop()
        if (w === undefined) break
        onStack.delete(w)
        comp.push(w)
        if (w === v) break
      }
      comp.sort()
      rawSccs.push(comp)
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

  const nodes: ClientRingGraphNode[] = nodeOrder.map((ring) => {
    const inDegree = inDeg.get(ring) ?? 0
    const outDegree = outDeg.get(ring) ?? 0
    const role: ClientRingGraphNode['role'] = outDegree === 0 ? 'sink' : inDegree === 0 ? 'driver' : 'relay_core'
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

export interface FindingFilters {
  readonly ring?: string
  readonly paper?: string
  readonly kind?: string
  readonly tier?: string
  readonly conf?: string
  readonly regime?: string
  readonly mechanism?: string
  readonly blocker?: string
  readonly phase?: string
  readonly query?: string
}

export const filterFindings = (items: readonly UnpackedFinding[], filters: FindingFilters): UnpackedFinding[] => {
  const q = (filters.query ?? '').trim().toLowerCase()
  return items.filter((f) => {
    if (filters.ring && filters.ring !== 'all' && !f.rings.includes(filters.ring)) return false
    if (filters.paper && filters.paper !== 'all' && !f.papers.includes(filters.paper)) return false
    if (filters.kind && filters.kind !== 'all' && f.kind !== filters.kind) return false
    if (filters.tier && filters.tier !== 'all' && f.tier !== filters.tier) return false
    if (filters.conf && filters.conf !== 'all' && f.confidence !== filters.conf) return false
    if (filters.regime && filters.regime !== 'all' && !f.regimeIds.includes(filters.regime)) return false
    if (filters.mechanism && filters.mechanism !== 'all' && !f.mechanismIds.includes(filters.mechanism)) return false
    if (filters.blocker && filters.blocker !== 'all' && !f.blockerIds.includes(filters.blocker)) return false
    if (filters.phase && filters.phase !== 'all') {
      if (filters.phase === 'in_period' && f.phase > 4) return false
      if (filters.phase === 'post_p432' && f.phase < 5) return false
      if (filters.phase.startsWith('P') && `P${f.phase}` !== filters.phase) return false
    }
    if (q.length > 0) {
      const hay = `${f.findingId} ${f.title} ${f.headlineClaim} ${f.stepId} ${f.kind}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterMechanisms = (
  items: readonly SynthesisMechanismRecord[],
  ring: string,
  regime: string,
  query: string
): SynthesisMechanismRecord[] => {
  const q = query.trim().toLowerCase()
  return items.filter((m) => {
    if (ring && ring !== 'all' && !m.sourceRings.includes(ring) && !m.targetRings.includes(ring)) return false
    if (regime && regime !== 'all' && !m.favorsRegimeIds.includes(regime) && !m.opposesRegimeIds.includes(regime)) {
      return false
    }
    if (q.length > 0) {
      const hay = `${m.id} ${m.name} ${m.summary} ${m.channel}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterBlockers = (
  items: readonly SynthesisBlockerSummary[],
  ring: string,
  query: string
): SynthesisBlockerSummary[] => {
  const q = query.trim().toLowerCase()
  return items.filter((b) => {
    if (ring && ring !== 'all' && b.ring !== ring) return false
    if (q.length > 0) {
      const hay = `${b.id} ${b.name} ${b.ring} ${b.indicatorLead}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const buildFindingCsvRows = (items: readonly UnpackedFinding[]): Record<string, CsvPrimitive>[] =>
  items.map((f) => ({
    finding_id: f.findingId,
    recorded_at: f.recordedAt,
    step_id: f.stepId,
    kind: f.kind,
    tier: f.tier,
    confidence: f.confidence,
    rings: f.rings.join(';'),
    papers: f.papers.join(';'),
    title: f.title,
    sources: f.srcCount,
    sha_verified: f.shaCount
  }))

export const buildMechanismCsvRows = (items: readonly SynthesisMechanismRecord[]): Record<string, CsvPrimitive>[] =>
  items.map((m) => ({
    id: m.id,
    name: m.name,
    polarity: m.polarity,
    status: m.status,
    source_rings: m.sourceRings.join(';'),
    target_rings: m.targetRings.join(';'),
    favors: m.favorsRegimeIds.join(';'),
    opposes: m.opposesRegimeIds.join(';'),
    weight: m.weight,
    linked_findings: m.linkedFindingCount,
    sources: m.srcCount,
    sha_verified: m.shaCount
  }))

export const buildBlockerCsvRows = (items: readonly SynthesisBlockerSummary[]): Record<string, CsvPrimitive>[] =>
  items.map((b) => ({
    id: b.id,
    order: b.order,
    name: b.name,
    ring: b.ring,
    severity: b.severity,
    mechanisms: b.mechanismCount,
    findings: b.findingCount,
    forecasts: b.forecastCount,
    sources: b.sourceCount
  }))

export const buildForecastDivergenceCsvRows = (
  items: readonly SynthesisForecastDivergenceItem[]
): Record<string, CsvPrimitive>[] =>
  items.map((d) => ({
    cluster_id: d.clusterId,
    domain: d.domain ?? '',
    horizon: d.horizon ?? '',
    prereg_id: d.preregId,
    prereg_prob: d.preregProb,
    baseline_id: d.baselineId,
    baseline_type: d.baselineType,
    baseline_prob: d.baselineProb,
    delta_pre_minus_base: d.delta,
    resolved: d.resolved ? 'yes' : 'no'
  }))

export const ringToLensHref = (ring: string): string => {
  switch (ring) {
    case '1A':
      return withBase('/lens/01-progress')
    case '1B':
      return withBase('/lens/05-corpora')
    case '2':
    case '3':
      return withBase('/lens/06-macro')
    case '2B':
      return withBase('/lens/08-robotics')
    case '2C':
      return withBase('/lens/12-software-history')
    case '2D':
      return withBase('/lens/13-saas-apocalypse')
    case '3B':
      return withBase('/lens/09-people')
    case '3C':
      return withBase('/lens/10-cognition')
    case '3D':
      return withBase('/lens/11-evolutionary')
    case '4':
      return withBase('/lens/07-trajectories')
    case 'M':
      return withBase('/lens/15-methodology')
    default:
      return withBase('/lens/14-synthesis')
  }
}

export const stepToLensHref = (stepId: string): string => {
  const phase = parsePhase(stepId)
  switch (phase) {
    case 2:
      return withBase('/lens/01-progress')
    case 3:
      return withBase('/lens/05-corpora')
    case 4: {
      const stepNum = Number(stepId.split('.')[1] ?? 0)
      return withBase(stepNum >= 24 ? '/lens/07-trajectories' : '/lens/06-macro')
    }
    case 5:
      return withBase('/lens/08-robotics')
    case 6:
      return withBase('/lens/09-people')
    case 7:
      return withBase('/lens/06-macro')
    case 8:
      return withBase('/lens/10-cognition')
    case 9:
      return withBase('/lens/11-evolutionary')
    case 10:
      return withBase('/lens/12-software-history')
    case 11:
      return withBase('/lens/13-saas-apocalypse')
    default:
      return withBase('/lens/14-synthesis')
  }
}

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const blockerTrajectoryHref = (blockerId: string): string =>
  withBase(`/lens/07-trajectories?section=blockers&q=${encodeURIComponent(blockerId)}`)

export const humanizeToken = (raw: string): string => raw.replace(/[_-]+/g, ' ')

export const shortMechLabel = (id: string): string =>
  id
    .replace(/^mech-/, '')
    .split('-')
    .slice(0, 3)
    .join(' ')
