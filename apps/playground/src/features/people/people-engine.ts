import type {
  CausalRegime,
  EdgeTuple,
  FigureCohort,
  FigureTuple,
  FindingTuple,
  PeopleDicts,
  PeoplePayload,
  Polarity,
  RelationType,
  StanceAlignment,
  StanceShiftTuple,
  StanceTopic
} from '@data/builders/people'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

export interface FigureRecord {
  readonly id: string
  readonly fullName: string
  readonly birthYear: number | null
  readonly nationalities: readonly string[]
  readonly cohorts: readonly FigureCohort[]
  readonly primaryCohort: FigureCohort
  readonly primaryOrgId: string
  readonly primaryOrgName: string
  readonly primaryOrgType: string | null
  readonly primaryOrgCountry: string | null
  readonly affiliatedOrgIds: readonly string[]
  readonly educationAndMentors: readonly string[]
  readonly formativeBackgroundSummary: string
  readonly personalGrowthTrajectory: string
  readonly statedWorldviewTags: readonly string[]
  readonly decisionStyleNotes: string
  readonly governanceControlNotes: string
  readonly keyTensionPoints: readonly string[]
  readonly dossierPath: string | null
  readonly primarySourceIds: readonly string[]
  readonly inDegree: number
  readonly outDegree: number
  readonly totalDegree: number
  readonly uniqueNeighbors: number
  readonly betweennessCentrality: number
  readonly normalizedBetweenness: number
  readonly cohortsTouched: number
  readonly schismOrLitigationEdges: number
  readonly capitalOrSpofEdges: number
  readonly shiftTotal: number
  readonly shiftConsistent: number
  readonly shiftEvolvedOpenly: number
  readonly shiftReversed: number
  readonly orgModelsTotal: number
  readonly orgOpenWeightModels: number
  readonly orgClaimAudits: number
  readonly orgInflatedOrFalsifiedClaims: number
  readonly orgStructuredDeals: number
  readonly orgStructuredDealsUsdB: number
  readonly orgLatestFiscalPeriod: string | null
  readonly orgLatestCapexUsdB: number | null
  readonly orgLatestSbcAdjFcfUsdB: number | null
  readonly orgVerifiedRobotShipmentsMax: number | null
  readonly isAcademicSafety: boolean
  readonly isChinaControl: boolean
}

export interface EdgeRecord {
  readonly edgeId: string
  readonly sourceFigureId: string
  readonly targetFigureId: string
  readonly relationType: RelationType
  readonly tensionOrAlliance: Polarity
  readonly startYear: number | null
  readonly endYear: number | null
  readonly isCrossCohort: boolean
  readonly summary: string
  readonly sourceId: string
  readonly hasSha: boolean
}

export interface StanceShiftRecord {
  readonly shiftId: string
  readonly figureId: string
  readonly topic: StanceTopic
  readonly earlierDate: string
  readonly earlierStatedPosition: string
  readonly laterDate: string
  readonly laterStatedOrRevealedPosition: string
  readonly shiftSpanYears: number | null
  readonly catalystEvent: string
  readonly revealedActionAlignment: StanceAlignment
  readonly sourceIds: readonly string[]
  readonly verifiedShaCount: number
  readonly sourceCount: number
}

export interface FindingRecord {
  readonly findingId: string
  readonly stepId: string
  readonly findingKind: string
  readonly title: string
  readonly evidenceTier: string
  readonly confidenceLevel: string
  readonly headlineClaim: string
  readonly quantitativeEffectSummary: string
  readonly sourceIds: readonly string[]
}

export type CounterfactualCase = PeoplePayload['agency']['counterfactualCases'][number]

export interface CohortMeta {
  readonly label: string
  readonly shortLabel: string
  readonly color: string
}

export const COHORT_META: Readonly<Record<FigureCohort, CohortMeta>> = {
  foundational_scientist: { label: 'Foundational Scientist', shortLabel: 'Scientist', color: '#22d3ee' },
  frontier_ai_leader: { label: 'Frontier AI Leader', shortLabel: 'Frontier AI', color: '#a78bfa' },
  robotics_leader: { label: 'Robotics / VLA Leader', shortLabel: 'Robotics', color: '#34d399' },
  hardware_spof_steward: { label: 'Hardware SPOF Steward', shortLabel: 'HW SPOF', color: '#fbbf24' },
  hyperscaler_allocator: { label: 'Hyperscaler Allocator', shortLabel: 'Hyperscaler', color: '#38bdf8' },
  capital_vc_broker: { label: 'Capital / VC Broker', shortLabel: 'Capital/VC', color: '#fb7185' },
  policy_safety_architect: { label: 'Policy & Safety Architect', shortLabel: 'Policy/Safety', color: '#94a3b8' }
}

export const RELATION_LABELS: Readonly<Record<RelationType, string>> = {
  mentor_protege: 'Mentor–Protégé',
  cofounder: 'Co-Founder',
  lab_successor: 'Lab Successor',
  board_governance_conflict: 'Board Conflict',
  litigation_adversary: 'Litigation',
  capital_investor: 'Capital Investor',
  supply_chain_dependency: 'SPOF Supply',
  policy_coalition: 'Policy Coalition'
}

export const POLARITY_META: Readonly<
  Record<Polarity, { readonly label: string; readonly color: string; readonly dashed: boolean }>
> = {
  alliance: { label: 'Alliance', color: '#22d3ee', dashed: false },
  neutral_institutional: { label: 'Neutral Institutional', color: '#94a3b8', dashed: false },
  tension_or_schism: { label: 'Tension / Schism', color: '#fb7185', dashed: true }
}

export const TOPIC_LABELS: Readonly<Record<StanceTopic, string>> = {
  open_vs_closed_weights: 'Open vs Closed',
  nonprofit_vs_forprofit: 'Nonprofit vs For-Profit',
  safety_vs_speed: 'Safety vs Speed',
  china_export_controls: 'China Export Controls',
  robotics_timelines: 'Robotics Timelines',
  labor_displacement: 'Labor Displacement',
  regulatory_posture: 'Regulatory Posture'
}

export const ALIGNMENT_META: Readonly<
  Record<StanceAlignment, { readonly label: string; readonly color: string; readonly badgeClass: string }>
> = {
  consistent: { label: 'Consistent', color: '#34d399', badgeClass: 'badge-success' },
  evolved_openly: { label: 'Evolved Openly', color: '#fbbf24', badgeClass: 'badge-warning' },
  reversed_or_diverged: { label: 'Reversed / Diverged', color: '#fb7185', badgeClass: 'badge-error' }
}

export const REGIME_META: Readonly<
  Record<CausalRegime, { readonly label: string; readonly shortLabel: string; readonly color: string }>
> = {
  path_dependent_high_agency_lock_in: {
    label: 'Path-Dependent High-Agency Lock-In',
    shortLabel: 'High-Agency Lock-In',
    color: '#22d3ee'
  },
  counter_equilibrium_governance_shape_agency: {
    label: 'Counter-Equilibrium Governance Shape Agency',
    shortLabel: 'Counter-Eq Governance',
    color: '#a78bfa'
  },
  symmetric_structural_convergence: {
    label: 'Symmetric Structural Convergence',
    shortLabel: 'Structural Convergence',
    color: '#fbbf24'
  },
  non_western_parallel_structural_convergence: {
    label: 'Non-Western Parallel Structural Convergence',
    shortLabel: 'CN Parallel Convergence',
    color: '#fb7185'
  }
}

export const humanizeToken = (token: string): string =>
  token
    .split(/[_-]+/)
    .filter((p) => p.length > 0)
    .map((p) => (p[0] ?? '').toUpperCase() + p.slice(1))
    .join(' ')

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const unpackFigures = (tuples: readonly FigureTuple[], dicts: PeopleDicts): FigureRecord[] =>
  tuples.map((t) => {
    const cohorts = t[4].map((ci) => dicts.cohorts[ci] ?? 'foundational_scientist')
    return {
      id: dicts.figs[t[0]] ?? '',
      fullName: t[1],
      birthYear: t[2],
      nationalities: t[3],
      cohorts,
      primaryCohort: cohorts[0] ?? 'foundational_scientist',
      primaryOrgId: dicts.orgs[t[5]] ?? '',
      primaryOrgName: t[6],
      primaryOrgType: t[7],
      primaryOrgCountry: t[8],
      affiliatedOrgIds: t[9].map((oi) => dicts.orgs[oi] ?? ''),
      educationAndMentors: t[10],
      formativeBackgroundSummary: t[11],
      personalGrowthTrajectory: t[12],
      statedWorldviewTags: t[13],
      decisionStyleNotes: t[14],
      governanceControlNotes: t[15],
      keyTensionPoints: t[16],
      dossierPath: t[17],
      primarySourceIds: t[18].map((si) => dicts.srcs[si] ?? ''),
      inDegree: t[19],
      outDegree: t[20],
      totalDegree: t[21],
      uniqueNeighbors: t[22],
      betweennessCentrality: t[23],
      normalizedBetweenness: t[24],
      cohortsTouched: t[25],
      schismOrLitigationEdges: t[26],
      capitalOrSpofEdges: t[27],
      shiftTotal: t[28],
      shiftConsistent: t[29],
      shiftEvolvedOpenly: t[30],
      shiftReversed: t[31],
      orgModelsTotal: t[32],
      orgOpenWeightModels: t[33],
      orgClaimAudits: t[34],
      orgInflatedOrFalsifiedClaims: t[35],
      orgStructuredDeals: t[36],
      orgStructuredDealsUsdB: t[37],
      orgLatestFiscalPeriod: t[38],
      orgLatestCapexUsdB: t[39],
      orgLatestSbcAdjFcfUsdB: t[40],
      orgVerifiedRobotShipmentsMax: t[41],
      isAcademicSafety: t[42] === 1,
      isChinaControl: t[43] === 1
    }
  })

export const unpackEdges = (tuples: readonly EdgeTuple[], dicts: PeopleDicts): EdgeRecord[] =>
  tuples.map((t) => ({
    edgeId: t[0],
    sourceFigureId: dicts.figs[t[1]] ?? '',
    targetFigureId: dicts.figs[t[2]] ?? '',
    relationType: dicts.relTypes[t[3]] ?? 'cofounder',
    tensionOrAlliance: dicts.polarities[t[4]] ?? 'alliance',
    startYear: t[5],
    endYear: t[6],
    isCrossCohort: t[7] === 1,
    summary: t[8],
    sourceId: dicts.srcs[t[9]] ?? '',
    hasSha: t[10] === 1
  }))

export const unpackStanceShifts = (tuples: readonly StanceShiftTuple[], dicts: PeopleDicts): StanceShiftRecord[] =>
  tuples.map((t) => ({
    shiftId: t[0],
    figureId: dicts.figs[t[1]] ?? '',
    topic: dicts.topics[t[2]] ?? 'safety_vs_speed',
    earlierDate: t[3],
    earlierStatedPosition: t[4],
    laterDate: t[5],
    laterStatedOrRevealedPosition: t[6],
    shiftSpanYears: t[7],
    catalystEvent: t[8],
    revealedActionAlignment: dicts.alignments[t[9]] ?? 'consistent',
    sourceIds: t[10].map((si) => dicts.srcs[si] ?? ''),
    verifiedShaCount: t[11],
    sourceCount: t[12]
  }))

export const unpackFindings = (tuples: readonly FindingTuple[], dicts: PeopleDicts): FindingRecord[] =>
  tuples.map((t) => ({
    findingId: t[0],
    stepId: t[1],
    findingKind: t[2],
    title: t[3],
    evidenceTier: t[4],
    confidenceLevel: t[5],
    headlineClaim: t[6],
    quantitativeEffectSummary: t[7],
    sourceIds: t[8].map((si) => dicts.srcs[si] ?? '')
  }))

export const canonicalPairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)

/**
 * Exact Brandes shortest-path betweenness centrality on an unweighted simple undirected graph.
 * Mirrors `packages/cli/src/people-network.ts` (`CB[v] / 2`, normalized by `((n - 1) * (n - 2)) / 2`).
 */
export const computeBrandesBetweenness = (
  nodeIds: readonly string[],
  adjacency: ReadonlyMap<string, ReadonlySet<string>>
): { raw: Map<string, number>; normalized: Map<string, number> } => {
  const raw = new Map<string, number>()
  const normalized = new Map<string, number>()
  for (const id of nodeIds) {
    raw.set(id, 0)
    normalized.set(id, 0)
  }

  for (const s of nodeIds) {
    const stack: string[] = []
    const predecessors = new Map<string, string[]>()
    const sigma = new Map<string, number>()
    const dist = new Map<string, number>()

    for (const v of nodeIds) {
      predecessors.set(v, [])
      sigma.set(v, 0)
      dist.set(v, -1)
    }

    sigma.set(s, 1)
    dist.set(s, 0)
    const queue: string[] = [s]
    let head = 0

    while (head < queue.length) {
      const v = queue[head]
      head += 1
      if (v === undefined) continue
      stack.push(v)
      const dv = dist.get(v) ?? -1
      const sv = sigma.get(v) ?? 0
      const neighbors = adjacency.get(v)
      if (!neighbors) continue
      for (const w of neighbors) {
        const dw = dist.get(w) ?? -1
        if (dw < 0) {
          queue.push(w)
          dist.set(w, dv + 1)
        }
        if ((dist.get(w) ?? -1) === dv + 1) {
          sigma.set(w, (sigma.get(w) ?? 0) + sv)
          predecessors.get(w)?.push(v)
        }
      }
    }

    const delta = new Map<string, number>()
    for (const v of nodeIds) delta.set(v, 0)

    while (stack.length > 0) {
      const w = stack.pop()
      if (w === undefined) continue
      const sw = sigma.get(w) ?? 0
      const dw = delta.get(w) ?? 0
      const preds = predecessors.get(w) ?? []
      for (const v of preds) {
        const sv = sigma.get(v) ?? 0
        if (sw > 0) {
          delta.set(v, (delta.get(v) ?? 0) + (sv / sw) * (1 + dw))
        }
      }
      if (w !== s) {
        raw.set(w, (raw.get(w) ?? 0) + dw)
      }
    }
  }

  const n = nodeIds.length
  const normDenom = n >= 3 ? ((n - 1) * (n - 2)) / 2 : 0
  for (const id of nodeIds) {
    const undirectedVal = (raw.get(id) ?? 0) / 2
    raw.set(id, undirectedVal)
    normalized.set(id, normDenom > 0 ? undirectedVal / normDenom : 0)
  }

  return { raw, normalized }
}

export const computeWeaklyConnectedComponents = (
  nodeIds: readonly string[],
  adjacency: ReadonlyMap<string, ReadonlySet<string>>
): string[][] => {
  const visited = new Set<string>()
  const components: string[][] = []

  for (const start of nodeIds) {
    if (visited.has(start)) continue
    const comp: string[] = []
    const queue: string[] = [start]
    visited.add(start)
    let head = 0
    while (head < queue.length) {
      const cur = queue[head]
      head += 1
      if (cur === undefined) continue
      comp.push(cur)
      const nbrs = adjacency.get(cur)
      if (!nbrs) continue
      for (const next of nbrs) {
        if (!visited.has(next)) {
          visited.add(next)
          queue.push(next)
        }
      }
    }
    comp.sort()
    components.push(comp)
  }

  components.sort((a, b) => b.length - a.length || (a[0] ?? '').localeCompare(b[0] ?? ''))
  return components
}

export interface SubgraphAnalysis {
  readonly nodeCount: number
  readonly connectedNodeCount: number
  readonly edgeCount: number
  readonly componentCount: number
  readonly giantSize: number
  readonly giantShareOfConnectedPct: number
  readonly top5BetweennessSharePct: number
  readonly totalBetweennessSum: number
  readonly betweenness: ReadonlyMap<string, number>
  readonly normalizedBetweenness: ReadonlyMap<string, number>
  readonly degrees: ReadonlyMap<string, number>
  readonly topHubIds: readonly { readonly id: string; readonly betweenness: number; readonly degree: number }[]
  readonly isolates: readonly string[]
}

export const analyzeFilteredSubgraph = (
  figures: readonly FigureRecord[],
  edges: readonly EdgeRecord[]
): SubgraphAnalysis => {
  const nodeIds = figures.map((f) => f.id).sort()
  const nodeSet = new Set(nodeIds)
  const adjacency = new Map<string, Set<string>>()
  const degrees = new Map<string, number>()

  for (const id of nodeIds) {
    adjacency.set(id, new Set<string>())
    degrees.set(id, 0)
  }

  let validEdgeCount = 0
  for (const e of edges) {
    if (!nodeSet.has(e.sourceFigureId) || !nodeSet.has(e.targetFigureId)) continue
    validEdgeCount += 1
    degrees.set(e.sourceFigureId, (degrees.get(e.sourceFigureId) ?? 0) + 1)
    degrees.set(e.targetFigureId, (degrees.get(e.targetFigureId) ?? 0) + 1)
    if (e.sourceFigureId !== e.targetFigureId) {
      adjacency.get(e.sourceFigureId)?.add(e.targetFigureId)
      adjacency.get(e.targetFigureId)?.add(e.sourceFigureId)
    }
  }

  const { raw, normalized } = computeBrandesBetweenness(nodeIds, adjacency)
  const components = computeWeaklyConnectedComponents(nodeIds, adjacency)
  const isolates = nodeIds.filter((id) => (degrees.get(id) ?? 0) === 0)
  const connectedNodeCount = nodeIds.length - isolates.length
  const giantSize = components[0]?.length ?? 0
  const giantShareOfConnectedPct = connectedNodeCount > 0 ? Math.round((giantSize / connectedNodeCount) * 1000) / 10 : 0

  let totalBetweennessSum = 0
  const ranked = nodeIds.map((id) => {
    const bw = raw.get(id) ?? 0
    totalBetweennessSum += bw
    return { id, betweenness: bw, degree: degrees.get(id) ?? 0 }
  })
  ranked.sort((a, b) => b.betweenness - a.betweenness || b.degree - a.degree || a.id.localeCompare(b.id))

  const top5Sum = ranked.slice(0, 5).reduce((acc, item) => acc + item.betweenness, 0)
  const top5BetweennessSharePct = totalBetweennessSum > 0 ? Math.round((top5Sum / totalBetweennessSum) * 1000) / 10 : 0

  return {
    nodeCount: nodeIds.length,
    connectedNodeCount,
    edgeCount: validEdgeCount,
    componentCount: components.length,
    giantSize,
    giantShareOfConnectedPct,
    top5BetweennessSharePct,
    totalBetweennessSum: Math.round(totalBetweennessSum * 100) / 100,
    betweenness: raw,
    normalizedBetweenness: normalized,
    degrees,
    topHubIds: ranked.slice(0, 10),
    isolates
  }
}

export interface EgoNetworkResult {
  readonly figureId: string
  readonly inbound: readonly EdgeRecord[]
  readonly outbound: readonly EdgeRecord[]
  readonly neighborIds: readonly string[]
}

export const getFigureEgoNetwork = (figureId: string, edges: readonly EdgeRecord[]): EgoNetworkResult => {
  const inbound: EdgeRecord[] = []
  const outbound: EdgeRecord[] = []
  const neighbors = new Set<string>()
  for (const e of edges) {
    if (e.targetFigureId === figureId) {
      inbound.push(e)
      if (e.sourceFigureId !== figureId) neighbors.add(e.sourceFigureId)
    }
    if (e.sourceFigureId === figureId) {
      outbound.push(e)
      if (e.targetFigureId !== figureId) neighbors.add(e.targetFigureId)
    }
  }
  return {
    figureId,
    inbound,
    outbound,
    neighborIds: [...neighbors].sort()
  }
}

export const computeCohortArcSeedPositions = (
  figures: readonly FigureRecord[],
  cohortOrder: readonly FigureCohort[]
): ReadonlyMap<string, { readonly x: number; readonly y: number }> => {
  const grouped = new Map<FigureCohort, FigureRecord[]>()
  for (const c of cohortOrder) grouped.set(c, [])
  for (const f of figures) {
    const arr = grouped.get(f.primaryCohort)
    if (arr) arr.push(f)
  }

  const result = new Map<string, { x: number; y: number }>()
  const totalCohorts = cohortOrder.length
  cohortOrder.forEach((c, cIdx) => {
    const members = (grouped.get(c) ?? []).slice().sort((a, b) => b.betweennessCentrality - a.betweennessCentrality)
    const baseAngle = (cIdx / totalCohorts) * Math.PI * 2 - Math.PI / 2
    const sectorSpan = (Math.PI * 2) / totalCohorts
    members.forEach((m, mIdx) => {
      const frac = members.length <= 1 ? 0.5 : mIdx / (members.length - 1)
      const angle = baseAngle + (frac - 0.5) * sectorSpan * 0.72
      const radius = m.isChinaControl ? 340 : 210 + (mIdx % 3) * 48
      result.set(m.id, {
        x: Math.round(Math.cos(angle) * radius * 10) / 10,
        y: Math.round(Math.sin(angle) * radius * 10) / 10
      })
    })
  })
  return result
}

/**
 * Deterministic Verlet spring-gravity-repulsion layout matching ECharts `forceHelper.js`
 * with zero `Math.random()`. Centers at `(0, 0)` and isotropically scales into `[-300, 300]`
 * so ECharts renders with `layout: 'none'` (eliminating `SymbolDraw` animation desync).
 */
export const computeForceNodePositions = (
  figures: readonly FigureRecord[],
  edges: readonly EdgeRecord[],
  cohortOrder: readonly FigureCohort[]
): ReadonlyMap<string, { readonly x: number; readonly y: number }> => {
  const seeds = computeCohortArcSeedPositions(figures, cohortOrder)
  const n = figures.length
  if (n === 0) return new Map()

  const idxById = new Map<string, number>(figures.map((f, i) => [f.id, i]))
  const px = new Float64Array(n)
  const py = new Float64Array(n)
  const ppx = new Float64Array(n)
  const ppy = new Float64Array(n)

  for (let i = 0; i < n; i += 1) {
    const f = figures[i]
    const seed = f ? seeds.get(f.id) : undefined
    const x = seed?.x ?? 0
    const y = seed?.y ?? 0
    px[i] = x
    py[i] = y
    ppx[i] = x
    ppy[i] = y
  }

  const simEdges: { readonly a: number; readonly b: number; readonly d: number }[] = []
  for (const e of edges) {
    const a = idxById.get(e.sourceFigureId)
    const b = idxById.get(e.targetFigureId)
    if (a === undefined || b === undefined || a === b) continue
    simEdges.push({ a, b, d: e.tensionOrAlliance === 'tension_or_schism' ? 58 : 125 })
  }

  const rep = 240
  const gravity = 0.14
  let friction = 0.6

  while (friction >= 0.01) {
    for (const e of simEdges) {
      const dx = (px[e.b] ?? 0) - (px[e.a] ?? 0)
      const dy = (py[e.b] ?? 0) - (py[e.a] ?? 0)
      const len = Math.hypot(dx, dy)
      if (len < 1e-6) continue
      const diff = (len - e.d) * 0.5 * friction
      const nx = (dx / len) * diff
      const ny = (dy / len) * diff
      px[e.a] = (px[e.a] ?? 0) + nx
      py[e.a] = (py[e.a] ?? 0) + ny
      px[e.b] = (px[e.b] ?? 0) - nx
      py[e.b] = (py[e.b] ?? 0) - ny
    }

    for (let i = 0; i < n; i += 1) {
      px[i] = (px[i] ?? 0) + (0 - (px[i] ?? 0)) * gravity * friction
      py[i] = (py[i] ?? 0) + (0 - (py[i] ?? 0)) * gravity * friction
    }

    for (let i = 0; i < n; i += 1) {
      const x1 = px[i] ?? 0
      const y1 = py[i] ?? 0
      for (let j = i + 1; j < n; j += 1) {
        let dx = (px[j] ?? 0) - x1
        let dy = (py[j] ?? 0) - y1
        let d = Math.hypot(dx, dy)
        if (d < 1e-6) {
          dx = Math.cos(i + j * 1.7) * 0.5
          dy = Math.sin(i + j * 1.7) * 0.5
          d = 1
        }
        const repFact = (rep * 2) / d / d
        const rx = dx * repFact
        const ry = dy * repFact
        ppx[i] = (ppx[i] ?? 0) + rx
        ppy[i] = (ppy[i] ?? 0) + ry
        ppx[j] = (ppx[j] ?? 0) - rx
        ppy[j] = (ppy[j] ?? 0) - ry
      }
    }

    for (let i = 0; i < n; i += 1) {
      const vx = (px[i] ?? 0) - (ppx[i] ?? 0)
      const vy = (py[i] ?? 0) - (ppy[i] ?? 0)
      const nx = (px[i] ?? 0) + vx * friction
      const ny = (py[i] ?? 0) + vy * friction
      px[i] = nx
      py[i] = ny
      ppx[i] = nx
      ppy[i] = ny
    }

    friction *= 0.992
  }

  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  for (let i = 0; i < n; i += 1) {
    const x = px[i] ?? 0
    const y = py[i] ?? 0
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }

  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const span = Math.max(maxX - minX, maxY - minY, 1)
  const scale = 600 / span

  const out = new Map<string, { x: number; y: number }>()
  for (let i = 0; i < n; i += 1) {
    const f = figures[i]
    if (!f) continue
    out.set(f.id, {
      x: Math.round(((px[i] ?? 0) - cx) * scale * 10) / 10,
      y: Math.round(((py[i] ?? 0) - cy) * scale * 10) / 10
    })
  }
  return out
}

/**
 * Even circular placement sharing the exact `[-300, 300]` centered coordinate frame
 * of `computeForceNodePositions` so Force ↔ Circular morphs cleanly in lockstep.
 */
export const computeCircularNodePositions = (
  orderedFigures: readonly FigureRecord[],
  radius = 300
): ReadonlyMap<string, { readonly x: number; readonly y: number }> => {
  const n = orderedFigures.length
  const out = new Map<string, { x: number; y: number }>()
  if (n === 0) return out
  for (let i = 0; i < n; i += 1) {
    const f = orderedFigures[i]
    if (!f) continue
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2
    out.set(f.id, {
      x: Math.round(Math.cos(angle) * radius * 10) / 10,
      y: Math.round(Math.sin(angle) * radius * 10) / 10
    })
  }
  return out
}

/**
 * Assigns symmetric ECharts `curveness` offsets across parallel undirected edge pairs
 * so all 13 multiplex pairs remain visually separable instead of stacking identically.
 */
export const allocateMultiplexEdgeCurves = (edges: readonly EdgeRecord[]): ReadonlyMap<string, number> => {
  const groups = new Map<string, EdgeRecord[]>()
  for (const e of edges) {
    const key = canonicalPairKey(e.sourceFigureId, e.targetFigureId)
    const arr = groups.get(key)
    if (arr) arr.push(e)
    else groups.set(key, [e])
  }

  const out = new Map<string, number>()
  for (const [, group] of groups) {
    if (group.length <= 1) {
      const only = group[0]
      if (only) out.set(only.edgeId, 0.08)
      continue
    }
    const sorted = group.slice().sort((a, b) => a.edgeId.localeCompare(b.edgeId))
    const mid = (sorted.length - 1) / 2
    sorted.forEach((edge, idx) => {
      const rawOffset = (idx - mid) * 0.22
      out.set(edge.edgeId, Math.round(rawOffset * 1000) / 1000)
    })
  }
  return out
}

export interface NetworkFilterState {
  readonly cohort: string
  readonly relType: string
  readonly polarity: string
  readonly clusterId: string
  readonly chinaOnly: boolean
  readonly query: string
}

export const filterNetworkGraph = (
  figures: readonly FigureRecord[],
  edges: readonly EdgeRecord[],
  clusters: readonly { readonly clusterId: string; readonly memberIds: readonly string[] }[],
  filter: NetworkFilterState
): { readonly figures: FigureRecord[]; readonly edges: EdgeRecord[] } => {
  const q = filter.query.trim().toLowerCase()
  const clusterMembers =
    filter.clusterId !== 'all' ? new Set(clusters.find((c) => c.clusterId === filter.clusterId)?.memberIds ?? []) : null

  const candidateFigs = figures.filter((f) => {
    if (filter.chinaOnly && !f.isChinaControl) return false
    if (clusterMembers && !clusterMembers.has(f.id)) return false
    if (filter.cohort !== 'all' && !f.cohorts.includes(filter.cohort as FigureCohort)) return false
    if (q.length > 0) {
      const hay = `${f.id} ${f.fullName} ${f.primaryOrgName} ${f.primaryCohort}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const figSet = new Set(candidateFigs.map((f) => f.id))
  const filteredEdges = edges.filter((e) => {
    if (!figSet.has(e.sourceFigureId) || !figSet.has(e.targetFigureId)) return false
    if (filter.relType !== 'all' && e.relationType !== filter.relType) return false
    if (filter.polarity !== 'all' && e.tensionOrAlliance !== filter.polarity) return false
    return true
  })

  return { figures: candidateFigs, edges: filteredEdges }
}

export const filterFigures = (
  figures: readonly FigureRecord[],
  query: string,
  cohort = 'all',
  stratum = 'all',
  nationality = 'all'
): FigureRecord[] => {
  const q = query.trim().toLowerCase()
  return figures.filter((f) => {
    if (cohort !== 'all' && !f.cohorts.includes(cohort as FigureCohort)) return false
    if (stratum === 'academic' && !f.isAcademicSafety) return false
    if (stratum === 'commercial' && f.isAcademicSafety) return false
    if (stratum === 'china' && !f.isChinaControl) return false
    if (nationality !== 'all' && !f.nationalities.includes(nationality)) return false
    if (q.length > 0) {
      const hay =
        `${f.id} ${f.fullName} ${f.primaryOrgName} ${f.statedWorldviewTags.join(' ')} ${f.formativeBackgroundSummary} ${f.personalGrowthTrajectory}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterEdges = (
  edges: readonly EdgeRecord[],
  query: string,
  relType = 'all',
  polarity = 'all',
  nameMap?: ReadonlyMap<string, string>
): EdgeRecord[] => {
  const q = query.trim().toLowerCase()
  return edges.filter((e) => {
    if (relType !== 'all' && e.relationType !== relType) return false
    if (polarity !== 'all' && e.tensionOrAlliance !== polarity) return false
    if (q.length > 0) {
      const sName = nameMap?.get(e.sourceFigureId) ?? ''
      const tName = nameMap?.get(e.targetFigureId) ?? ''
      const hay =
        `${e.edgeId} ${e.sourceFigureId} ${sName} ${e.targetFigureId} ${tName} ${e.summary} ${e.sourceId}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterStanceShifts = (
  shifts: readonly StanceShiftRecord[],
  query: string,
  topic = 'all',
  alignment = 'all',
  stratum = 'all',
  figureMap?: ReadonlyMap<string, FigureRecord>
): StanceShiftRecord[] => {
  const q = query.trim().toLowerCase()
  return shifts.filter((s) => {
    const fig = figureMap?.get(s.figureId)
    if (topic !== 'all' && s.topic !== topic) return false
    if (alignment !== 'all' && s.revealedActionAlignment !== alignment) return false
    if (stratum === 'academic' && !fig?.isAcademicSafety) return false
    if (stratum === 'commercial' && fig?.isAcademicSafety !== false) return false
    if (stratum === 'china' && !fig?.isChinaControl) return false
    if (q.length > 0) {
      const hay =
        `${s.shiftId} ${s.figureId} ${fig?.fullName ?? ''} ${s.earlierStatedPosition} ${s.laterStatedOrRevealedPosition} ${s.catalystEvent} ${s.topic}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const filterCounterfactualCases = (
  cases: readonly CounterfactualCase[],
  query: string,
  regime = 'all'
): CounterfactualCase[] => {
  const q = query.trim().toLowerCase()
  return cases.filter((c) => {
    if (regime !== 'all' && c.causalRegime !== regime) return false
    if (q.length > 0) {
      const hay =
        `${c.caseId} ${c.title} ${c.keyFigures.join(' ')} ${c.keyOrgs.join(' ')} ${c.observedOutcome} ${c.structuralConstraint}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export const buildFiguresCsvRows = (figures: readonly FigureRecord[]): Record<string, CsvPrimitive>[] =>
  figures.map((f) => ({
    figure_id: f.id,
    full_name: f.fullName,
    birth_year: f.birthYear,
    nationalities: f.nationalities.join('; '),
    primary_cohort: f.primaryCohort,
    all_cohorts: f.cohorts.join('; '),
    primary_org_id: f.primaryOrgId,
    primary_org_name: f.primaryOrgName,
    stratum: f.isAcademicSafety ? 'academic_and_public_safety' : 'commercial_capital_and_hardware',
    china_control: f.isChinaControl,
    in_degree: f.inDegree,
    out_degree: f.outDegree,
    total_degree: f.totalDegree,
    betweenness: f.betweennessCentrality,
    shifts_total: f.shiftTotal,
    shifts_reversed: f.shiftReversed,
    org_models_total: f.orgModelsTotal,
    org_open_weight_models: f.orgOpenWeightModels,
    dossier_path: f.dossierPath
  }))

export const buildEdgesCsvRows = (edges: readonly EdgeRecord[]): Record<string, CsvPrimitive>[] =>
  edges.map((e) => ({
    edge_id: e.edgeId,
    source_figure_id: e.sourceFigureId,
    target_figure_id: e.targetFigureId,
    relation_type: e.relationType,
    polarity: e.tensionOrAlliance,
    start_year: e.startYear,
    end_year: e.endYear,
    is_cross_cohort: e.isCrossCohort,
    has_sha256: e.hasSha,
    source_id: e.sourceId,
    summary: e.summary
  }))

export const buildShiftsCsvRows = (shifts: readonly StanceShiftRecord[]): Record<string, CsvPrimitive>[] =>
  shifts.map((s) => ({
    shift_id: s.shiftId,
    figure_id: s.figureId,
    topic: s.topic,
    earlier_date: s.earlierDate,
    later_date: s.laterDate,
    span_years: s.shiftSpanYears,
    alignment: s.revealedActionAlignment,
    verified_sha_count: s.verifiedShaCount,
    source_count: s.sourceCount,
    catalyst_event: s.catalystEvent,
    earlier_position: s.earlierStatedPosition,
    later_position: s.laterStatedOrRevealedPosition
  }))

export const buildCasesCsvRows = (cases: readonly CounterfactualCase[]): Record<string, CsvPrimitive>[] =>
  cases.map((c) => ({
    case_id: c.caseId,
    title: c.title,
    causal_regime: c.causalRegime,
    key_figures: c.keyFigures.join('; '),
    key_orgs: c.keyOrgs.join('; '),
    observed_outcome: c.observedOutcome,
    credible_counterfactual: c.credibleCounterfactual,
    structural_constraint: c.structuralConstraint,
    falsification_condition: c.falsificationCondition
  }))
