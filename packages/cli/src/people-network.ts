import type { Database } from 'bun:sqlite'

export const RELATION_TYPES = [
  'mentor_protege',
  'cofounder',
  'lab_successor',
  'board_governance_conflict',
  'litigation_adversary',
  'capital_investor',
  'supply_chain_dependency',
  'policy_coalition'
] as const

export const POLARITIES = ['alliance', 'neutral_institutional', 'tension_or_schism'] as const

export const FIGURE_COHORTS = [
  'foundational_scientist',
  'frontier_ai_leader',
  'robotics_leader',
  'hardware_spof_steward',
  'hyperscaler_allocator',
  'capital_vc_broker',
  'policy_safety_architect'
] as const

export type RelationType = (typeof RELATION_TYPES)[number]
export type Polarity = (typeof POLARITIES)[number]
export type FigureCohort = (typeof FIGURE_COHORTS)[number]

export interface NetworkNodeRow {
  readonly id: string
  readonly full_name: string
  readonly primary_org_id: string
  readonly cohorts: string
}

export interface NetworkEdgeRow {
  readonly edge_id: string
  readonly source_figure_id: string
  readonly target_figure_id: string
  readonly relation_type: RelationType
  readonly tension_or_alliance: Polarity
  readonly start_year: number | null
  readonly end_year: number | null
  readonly is_cross_cohort: number
  readonly source_id: string
}

export interface HubMetrics {
  readonly id: string
  readonly fullName: string
  readonly primaryOrgId: string
  readonly cohorts: readonly string[]
  readonly inDegree: number
  readonly outDegree: number
  readonly totalDegree: number
  readonly uniqueNeighbors: number
  readonly betweennessCentrality: number
  readonly normalizedBetweenness: number
  readonly cohortsTouched: number
}

export interface ConnectedComponentSummary {
  readonly componentIndex: number
  readonly size: number
  readonly shareOfAllNodesPct: number
  readonly shareOfConnectedNodesPct: number
  readonly nodeIds: readonly string[]
}

export interface LineageClusterSummary {
  readonly clusterId: string
  readonly label: string
  readonly memberIds: readonly string[]
  readonly presentMemberCount: number
  readonly connectedMemberCount: number
  readonly giantComponentMemberCount: number
  readonly internalEdgeCount: number
  readonly boundaryEdgeCount: number
  readonly internalDensityPct: number
}

export interface NetworkHypothesisCheck {
  readonly id: 'H1' | 'H2' | 'H3'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'refuted'
  readonly keyMetrics: readonly string[]
  readonly steelmannedCounterEvidence: string
  readonly falsificationTrigger: string
}

export interface PeopleNetworkReport {
  readonly generatedAt: string
  readonly stepId: 'P6.04'
  readonly methodologyNote: string
  readonly nodeCount: number
  readonly connectedNodeCount: number
  readonly connectedNodeSharePct: number
  readonly isolatedFigureIds: readonly string[]
  readonly edgeCount: number
  readonly uniqueUndirectedPairCount: number
  readonly multiplexPairCount: number
  readonly crossCohortEdgeCount: number
  readonly crossCohortSharePct: number
  readonly distinctRelationTypesCovered: number
  readonly distinctPolaritiesCovered: number
  readonly byRelationType: Readonly<Record<RelationType, number>>
  readonly byPolarity: Readonly<Record<Polarity, number>>
  readonly relationByPolarityMatrix: Readonly<Record<RelationType, Readonly<Record<Polarity, number>>>>
  readonly cohortAdjacencyPrimary: Readonly<Record<FigureCohort, Readonly<Record<FigureCohort, number>>>>
  readonly cohortAdjacencyAllPairs: Readonly<Record<FigureCohort, Readonly<Record<FigureCohort, number>>>>
  readonly topHubs: readonly HubMetrics[]
  readonly allNodeMetrics: readonly HubMetrics[]
  readonly top5BetweennessSharePct: number
  readonly totalBetweennessSum: number
  readonly weaklyConnectedComponents: readonly ConnectedComponentSummary[]
  readonly largestComponentShareOfAllPct: number
  readonly largestComponentShareOfConnectedPct: number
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

const NAMED_CLUSTERS: readonly {
  readonly id: string
  readonly label: string
  readonly members: readonly string[]
}[] = [
  {
    id: 'toronto_hinton',
    label: 'Toronto / Geoffrey Hinton Lineage',
    members: ['geoffrey-hinton', 'ilya-sutskever', 'yann-lecun', 'yoshua-bengio', 'andrej-karpathy']
  },
  {
    id: 'openai_diaspora',
    label: 'OpenAI Founding & Diaspora Tree',
    members: [
      'sam-altman',
      'greg-brockman',
      'elon-musk',
      'ilya-sutskever',
      'john-schulman',
      'andrej-karpathy',
      'mira-murati',
      'dario-amodei',
      'daniela-amodei',
      'beth-barnes',
      'noam-shazeer'
    ]
  },
  {
    id: 'google_deepmind_diaspora',
    label: 'Google Brain / DeepMind Diaspora',
    members: [
      'demis-hassabis',
      'shane-legg',
      'mustafa-suleyman',
      'arthur-mensch',
      'noam-shazeer',
      'ashish-vaswani',
      'sergey-levine',
      'karol-hausman'
    ]
  },
  {
    id: 'tesla_robotics_ai',
    label: 'Tesla / Embodied Robotics & VLA',
    members: [
      'elon-musk',
      'andrej-karpathy',
      'mira-murati',
      'brett-adcock',
      'bernt-bornich',
      'sergey-levine',
      'karol-hausman',
      'marc-raibert'
    ]
  },
  {
    id: 'semiconductor_spof_spine',
    label: 'Semiconductor SPOF & Foundry Spine',
    members: [
      'morris-chang',
      'cc-wei',
      'peter-wennink',
      'christophe-fouquet',
      'jensen-huang',
      'lisa-su',
      'hock-tan',
      'chey-tae-won',
      'ren-zhengfei'
    ]
  },
  {
    id: 'policy_antitrust_governance',
    label: 'Policy, Safety Evals & Antitrust Architects',
    members: [
      'beth-barnes',
      'ian-hogarth',
      'gina-raimondo',
      'jake-sullivan',
      'david-sacks',
      'lina-khan',
      'margrethe-vestager'
    ]
  },
  {
    id: 'china_open_weight_control',
    label: 'Parallel China / Open-Weight & Hardware Control',
    members: ['liang-wenfeng', 'wang-xingxing', 'peng-zhihui', 'ren-zhengfei']
  }
]

const CAPITAL_AND_SPOF_HUBS = new Set<string>([
  'satya-nadella',
  'sundar-pichai',
  'andy-jassy',
  'mark-zuckerberg',
  'larry-ellison',
  'masayoshi-son',
  'jensen-huang',
  'lisa-su',
  'cc-wei',
  'christophe-fouquet',
  'chey-tae-won',
  'doug-ostrover',
  'marc-rowan',
  'hock-tan',
  'reid-hoffman',
  'peter-thiel',
  'vinod-khosla',
  'marc-andreessen'
])

const CHINA_CONTROL_IDS = ['liang-wenfeng', 'wang-xingxing', 'peng-zhihui', 'ren-zhengfei'] as const

const round = (val: number, digits = 2): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const parseStringArray = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

const canonicalPairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)

/**
 * Exact Brandes shortest-path betweenness centrality on an unweighted simple undirected graph.
 * Returns raw undirected scores (`CB[v] / 2`, matching unordered `{s, t}` pairs) and normalized
 * scores divided by `((n - 1) * (n - 2)) / 2` when `n >= 3`.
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

const initCohortMatrix = (): Record<FigureCohort, Record<FigureCohort, number>> => {
  const matrix = {} as Record<FigureCohort, Record<FigureCohort, number>>
  for (const a of FIGURE_COHORTS) {
    const row = {} as Record<FigureCohort, number>
    for (const b of FIGURE_COHORTS) row[b] = 0
    matrix[a] = row
  }
  return matrix
}

export const analyzePeopleNetwork = (db: Database): PeopleNetworkReport => {
  const nodes = db
    .query('SELECT id, full_name, primary_org_id, cohorts FROM key_figures ORDER BY id ASC')
    .all() as NetworkNodeRow[]
  const edges = db
    .query(
      'SELECT edge_id, source_figure_id, target_figure_id, relation_type, tension_or_alliance, start_year, end_year, is_cross_cohort, source_id FROM v_figure_relationships ORDER BY edge_id ASC'
    )
    .all() as NetworkEdgeRow[]

  const nodeMap = new Map<string, { id: string; fullName: string; primaryOrgId: string; cohorts: string[] }>()
  const nodeIds: string[] = []
  const adjacency = new Map<string, Set<string>>()
  const inDegree = new Map<string, number>()
  const outDegree = new Map<string, number>()

  for (const n of nodes) {
    const cohorts = parseStringArray(n.cohorts)
    nodeMap.set(n.id, { id: n.id, fullName: n.full_name, primaryOrgId: n.primary_org_id, cohorts })
    nodeIds.push(n.id)
    adjacency.set(n.id, new Set<string>())
    inDegree.set(n.id, 0)
    outDegree.set(n.id, 0)
  }

  const byRelationType = Object.fromEntries(RELATION_TYPES.map((t) => [t, 0])) as Record<RelationType, number>
  const byPolarity = Object.fromEntries(POLARITIES.map((p) => [p, 0])) as Record<Polarity, number>
  const relationByPolarityMatrix = {} as Record<RelationType, Record<Polarity, number>>
  for (const t of RELATION_TYPES) {
    relationByPolarityMatrix[t] = Object.fromEntries(POLARITIES.map((p) => [p, 0])) as Record<Polarity, number>
  }

  const cohortAdjacencyPrimary = initCohortMatrix()
  const cohortAdjacencyAllPairs = initCohortMatrix()
  const pairEdgeCounts = new Map<string, number>()
  let crossCohortEdgeCount = 0

  for (const e of edges) {
    byRelationType[e.relation_type] = (byRelationType[e.relation_type] ?? 0) + 1
    byPolarity[e.tension_or_alliance] = (byPolarity[e.tension_or_alliance] ?? 0) + 1
    const relRow = relationByPolarityMatrix[e.relation_type]
    if (relRow) relRow[e.tension_or_alliance] = (relRow[e.tension_or_alliance] ?? 0) + 1
    if (e.is_cross_cohort === 1) crossCohortEdgeCount += 1

    outDegree.set(e.source_figure_id, (outDegree.get(e.source_figure_id) ?? 0) + 1)
    inDegree.set(e.target_figure_id, (inDegree.get(e.target_figure_id) ?? 0) + 1)

    if (e.source_figure_id !== e.target_figure_id) {
      adjacency.get(e.source_figure_id)?.add(e.target_figure_id)
      adjacency.get(e.target_figure_id)?.add(e.source_figure_id)
      const pKey = canonicalPairKey(e.source_figure_id, e.target_figure_id)
      pairEdgeCounts.set(pKey, (pairEdgeCounts.get(pKey) ?? 0) + 1)
    }

    const srcNode = nodeMap.get(e.source_figure_id)
    const tgtNode = nodeMap.get(e.target_figure_id)
    if (srcNode && tgtNode) {
      const sp = srcNode.cohorts[0] as FigureCohort | undefined
      const tp = tgtNode.cohorts[0] as FigureCohort | undefined
      if (sp && tp) {
        cohortAdjacencyPrimary[sp][tp] += 1
        if (sp !== tp) cohortAdjacencyPrimary[tp][sp] += 1
      }
      const seenPairs = new Set<string>()
      for (const sc of srcNode.cohorts as FigureCohort[]) {
        for (const tc of tgtNode.cohorts as FigureCohort[]) {
          const ck = sc < tc ? `${sc}|${tc}` : `${tc}|${sc}`
          if (seenPairs.has(ck)) continue
          seenPairs.add(ck)
          cohortAdjacencyAllPairs[sc][tc] += 1
          if (sc !== tc) cohortAdjacencyAllPairs[tc][sc] += 1
        }
      }
    }
  }

  const connectedIds = nodeIds.filter((id) => (inDegree.get(id) ?? 0) + (outDegree.get(id) ?? 0) > 0)
  const isolatedFigureIds = nodeIds.filter((id) => (inDegree.get(id) ?? 0) + (outDegree.get(id) ?? 0) === 0)
  const multiplexPairCount = [...pairEdgeCounts.values()].filter((c) => c > 1).length

  const { raw: rawBw, normalized: normBw } = computeBrandesBetweenness(nodeIds, adjacency)
  const totalBetweennessSum = [...rawBw.values()].reduce((acc, v) => acc + v, 0)

  const allHubs: HubMetrics[] = nodeIds.map((id) => {
    const info = nodeMap.get(id)
    const neighbors = adjacency.get(id) ?? new Set<string>()
    const touched = new Set<string>()
    for (const nb of neighbors) {
      for (const c of nodeMap.get(nb)?.cohorts ?? []) touched.add(c)
    }
    const ind = inDegree.get(id) ?? 0
    const outd = outDegree.get(id) ?? 0
    return {
      id,
      fullName: info?.fullName ?? id,
      primaryOrgId: info?.primaryOrgId ?? 'unknown',
      cohorts: info?.cohorts ?? [],
      inDegree: ind,
      outDegree: outd,
      totalDegree: ind + outd,
      uniqueNeighbors: neighbors.size,
      betweennessCentrality: round(rawBw.get(id) ?? 0, 2),
      normalizedBetweenness: round(normBw.get(id) ?? 0, 4),
      cohortsTouched: touched.size
    }
  })

  allHubs.sort(
    (a, b) =>
      b.betweennessCentrality - a.betweennessCentrality || b.totalDegree - a.totalDegree || a.id.localeCompare(b.id)
  )
  const topHubs = allHubs.slice(0, 15)
  const top5Sum = allHubs.slice(0, 5).reduce((acc, h) => acc + (rawBw.get(h.id) ?? 0), 0)
  const top5BetweennessSharePct = totalBetweennessSum > 0 ? round((top5Sum / totalBetweennessSum) * 100, 1) : 0

  // Weakly connected components (on undirected simple adjacency)
  const visited = new Set<string>()
  const rawComponents: string[][] = []
  for (const start of nodeIds) {
    if (visited.has(start)) continue
    const comp: string[] = []
    const q: string[] = [start]
    visited.add(start)
    let head = 0
    while (head < q.length) {
      const u = q[head]
      head += 1
      if (u === undefined) continue
      comp.push(u)
      for (const v of adjacency.get(u) ?? []) {
        if (!visited.has(v)) {
          visited.add(v)
          q.push(v)
        }
      }
    }
    comp.sort()
    rawComponents.push(comp)
  }
  rawComponents.sort((a, b) => b.length - a.length || (a[0] ?? '').localeCompare(b[0] ?? ''))

  const weaklyConnectedComponents: ConnectedComponentSummary[] = rawComponents.map((comp, idx) => ({
    componentIndex: idx,
    size: comp.length,
    shareOfAllNodesPct: nodeIds.length > 0 ? round((comp.length / nodeIds.length) * 100, 1) : 0,
    shareOfConnectedNodesPct:
      connectedIds.length > 0 && comp.length > 1 ? round((comp.length / connectedIds.length) * 100, 1) : 0,
    nodeIds: comp
  }))

  const giantSet = new Set<string>(rawComponents[0] ?? [])
  const largestComponentShareOfAllPct = nodeIds.length > 0 ? round((giantSet.size / nodeIds.length) * 100, 1) : 0
  const largestComponentShareOfConnectedPct =
    connectedIds.length > 0 && giantSet.size > 1 ? round((giantSet.size / connectedIds.length) * 100, 1) : 0

  const namedLineageClusters: LineageClusterSummary[] = NAMED_CLUSTERS.map((cluster) => {
    const present = cluster.members.filter((m) => nodeMap.has(m))
    const memberSet = new Set<string>(present)
    let internalEdgeCount = 0
    let boundaryEdgeCount = 0
    for (const e of edges) {
      const srcIn = memberSet.has(e.source_figure_id)
      const tgtIn = memberSet.has(e.target_figure_id)
      if (srcIn && tgtIn) internalEdgeCount += 1
      else if (srcIn || tgtIn) boundaryEdgeCount += 1
    }
    const connectedMemberCount = present.filter((m) => (inDegree.get(m) ?? 0) + (outDegree.get(m) ?? 0) > 0).length
    const giantMemberCount = present.filter((m) => giantSet.has(m)).length
    const maxUndirectedPairs = present.length >= 2 ? (present.length * (present.length - 1)) / 2 : 0
    const internalPairs = new Set<string>()
    for (const e of edges) {
      if (memberSet.has(e.source_figure_id) && memberSet.has(e.target_figure_id)) {
        internalPairs.add(canonicalPairKey(e.source_figure_id, e.target_figure_id))
      }
    }
    return {
      clusterId: cluster.id,
      label: cluster.label,
      memberIds: present,
      presentMemberCount: present.length,
      connectedMemberCount,
      giantComponentMemberCount: giantMemberCount,
      internalEdgeCount,
      boundaryEdgeCount,
      internalDensityPct: maxUndirectedPairs > 0 ? round((internalPairs.size / maxUndirectedPairs) * 100, 1) : 0
    }
  })

  // Reconsolidation metrics: conflict / litigation / lab_successor splinter principals coupled via capital or supply-chain edges
  const capSpofAdj = new Map<string, Set<string>>()
  for (const id of nodeIds) capSpofAdj.set(id, new Set<string>())
  for (const e of edges) {
    if (e.relation_type === 'capital_investor' || e.relation_type === 'supply_chain_dependency') {
      capSpofAdj.get(e.source_figure_id)?.add(e.target_figure_id)
      capSpofAdj.get(e.target_figure_id)?.add(e.source_figure_id)
    }
  }
  const schismEdges = edges.filter(
    (e) =>
      e.relation_type === 'board_governance_conflict' ||
      e.relation_type === 'litigation_adversary' ||
      e.relation_type === 'lab_successor'
  )
  const countRecoupledToHubs = (
    ids: readonly string[]
  ): { readonly recoupled1Hop: number; readonly recoupled2Hops: number; readonly pct2Hops: number } => {
    let recoupled1Hop = 0
    let recoupled2Hops = 0
    for (const id of ids) {
      const hop1 = capSpofAdj.get(id) ?? new Set<string>()
      const hit1 = [...hop1].some((n) => CAPITAL_AND_SPOF_HUBS.has(n))
      if (hit1) {
        recoupled1Hop += 1
        recoupled2Hops += 1
        continue
      }
      let hit2 = false
      for (const n1 of hop1) {
        if ([...(capSpofAdj.get(n1) ?? [])].some((n2) => n2 !== id && CAPITAL_AND_SPOF_HUBS.has(n2))) {
          hit2 = true
          break
        }
      }
      if (hit2) recoupled2Hops += 1
    }
    return {
      recoupled1Hop,
      recoupled2Hops,
      pct2Hops: ids.length > 0 ? round((recoupled2Hops / ids.length) * 100, 1) : 0
    }
  }

  const splinterTargets = new Set<string>()
  const strictNonHubSplinterTargets = new Set<string>()
  for (const e of schismEdges) {
    if (e.relation_type === 'lab_successor' || e.tension_or_alliance === 'tension_or_schism') {
      splinterTargets.add(e.target_figure_id)
    }
    if (
      !CAPITAL_AND_SPOF_HUBS.has(e.target_figure_id) &&
      (e.tension_or_alliance === 'tension_or_schism' ||
        (e.relation_type === 'lab_successor' && e.tension_or_alliance !== 'alliance'))
    ) {
      strictNonHubSplinterTargets.add(e.target_figure_id)
    }
  }
  const splinterList = [...splinterTargets].sort()
  const selfHubTargetIds = splinterList.filter((id) => CAPITAL_AND_SPOF_HUBS.has(id))
  const strictNonHubSplinterIds = [...strictNonHubSplinterTargets].sort()
  const { recoupled1Hop, recoupled2Hops, pct2Hops: recoupledWithin2HopsPct } = countRecoupledToHubs(splinterList)
  const {
    recoupled1Hop: strictNonHubRecoupledWithin1HopCount,
    recoupled2Hops: strictNonHubRecoupledWithin2HopsCount,
    pct2Hops: strictNonHubRecoupledWithin2HopsPct
  } = countRecoupledToHubs(strictNonHubSplinterIds)

  // Parallel China / open-weight control cluster
  const chinaSet = new Set<string>(CHINA_CONTROL_IDS)
  const chinaPresent = CHINA_CONTROL_IDS.filter((id) => nodeMap.has(id))
  const chinaConnected = chinaPresent.filter((id) => (inDegree.get(id) ?? 0) + (outDegree.get(id) ?? 0) > 0)
  const chinaInGiant = chinaPresent.filter((id) => giantSet.has(id))
  const crossWestEdgeCount = edges.filter((e) => {
    const sIn = chinaSet.has(e.source_figure_id)
    const tIn = chinaSet.has(e.target_figure_id)
    return sIn !== tIn
  }).length

  const distinctRelationTypesCovered = RELATION_TYPES.filter((t) => byRelationType[t] > 0).length
  const distinctPolaritiesCovered = POLARITIES.filter((p) => byPolarity[p] > 0).length

  const h1Verdict: NetworkHypothesisCheck['verdict'] =
    connectedIds.length > 0 && largestComponentShareOfConnectedPct >= 75 && top5BetweennessSharePct >= 40
      ? 'supported'
      : connectedIds.length > 0 && largestComponentShareOfConnectedPct >= 50 && top5BetweennessSharePct >= 20
        ? 'mixed_conditional'
        : 'refuted'
  const h2Verdict: NetworkHypothesisCheck['verdict'] =
    recoupledWithin2HopsPct >= 50 ? 'supported' : recoupledWithin2HopsPct >= 25 ? 'mixed_conditional' : 'refuted'
  const h3Verdict: NetworkHypothesisCheck['verdict'] =
    chinaPresent.length > 0 && edges.length > 0 && crossWestEdgeCount <= 1 && chinaInGiant.length <= 1
      ? 'supported'
      : chinaPresent.length > 0 && edges.length > 0 && crossWestEdgeCount <= 2 && chinaInGiant.length <= 2
        ? 'mixed_conditional'
        : 'refuted'

  const hypothesisTests: NetworkHypothesisCheck[] = [
    {
      id: 'H1',
      title: 'Small-World Lineage Centrality',
      verdict: h1Verdict,
      keyMetrics: [
        `Giant component: ${giantSet.size}/${connectedIds.length} connected nodes (${largestComponentShareOfConnectedPct}%) and ${giantSet.size}/${nodeIds.length} total nodes (${largestComponentShareOfAllPct}%)`,
        `Top-5 Brandes betweenness hubs account for ${top5BetweennessSharePct}% of total undirected shortest-path flow (${topHubs
          .slice(0, 5)
          .map((h) => `${h.id}=${h.betweennessCentrality}`)
          .join(', ')})`,
        `Cross-cohort edges: ${crossCohortEdgeCount}/${edges.length} (${edges.length > 0 ? round((crossCohortEdgeCount / edges.length) * 100, 1) : 0}%); multiplex pairs: ${multiplexPairCount}`
      ],
      steelmannedCounterEvidence:
        'Sample-selection bias inflates apparent small-world cohesion: curating the 59 highest-profile frontier leaders selects specifically for founders, lab heads, and capital brokers who cross paths, omitting tens of thousands of researchers working in independent groups.',
      falsificationTrigger:
        'Refuted if expanding the canonical roster to >= 150 random top-cited AI/robotics authors leaves < 50% in the largest component or lowers top-5 betweenness share below 20%.'
    },
    {
      id: 'H2',
      title: 'Schism-to-CapEx & SPOF Reconsolidation',
      verdict: h2Verdict,
      keyMetrics: [
        `Schism/litigation/lab-successor edges: ${schismEdges.length} covering ${splinterList.length} distinct target/splinter principals`,
        `Re-coupled within 1 hop via capital_investor or supply_chain_dependency to hyperscaler/silicon hubs: ${recoupled1Hop}/${splinterList.length}`,
        `Re-coupled within 2 hops: ${recoupled2Hops}/${splinterList.length} (${recoupledWithin2HopsPct}%)`,
        `Strict non-hub sensitivity (excl. ${selfHubTargetIds.length} self-hub targets & alliance lab_successor handoffs): ${strictNonHubRecoupledWithin1HopCount}/${strictNonHubSplinterIds.length} 1-hop, ${strictNonHubRecoupledWithin2HopsCount}/${strictNonHubSplinterIds.length} 2-hop (${strictNonHubRecoupledWithin2HopsPct}%)`
      ],
      steelmannedCounterEvidence: `Excluding the ${selfHubTargetIds.length} target principals already in CAPITAL_AND_SPOF_HUBS (incl. alliance CEO handoffs) and non-hub alliance lab_successor ties lowers re-coupling from ${recoupledWithin2HopsPct}% (broad ${recoupled2Hops}/${splinterList.length}) to ${strictNonHubRecoupledWithin2HopsPct}% (strict ${strictNonHubRecoupledWithin2HopsCount}/${strictNonHubSplinterIds.length}), leaving H2 mixed_conditional under both definitions. Governance/safety splits still create genuine operational differentiation (e.g., Anthropic LTBT, SSI zero-product mandate, METR external evals). Shared dependence on Microsoft/Amazon/Alphabet/NVIDIA/TSMC reflects extreme fixed-cost GPU/EUV economies of scale rather than collusion.`,
      falsificationTrigger:
        'Refuted if >= 50% of frontier splinter labs achieve competitive frontier training runs independently of hyperscaler cloud/equity agreements and non-TSMC/NVIDIA silicon across 2027-2030.'
    },
    {
      id: 'H3',
      title: 'Non-Western / Open-Weight Parallel Cluster Control',
      verdict: h3Verdict,
      keyMetrics: [
        `China/open-weight control nodes present: ${chinaPresent.length} (${chinaPresent.join(', ')})`,
        `Connected nodes: ${chinaConnected.length}/${chinaPresent.length}; inside Western giant component: ${chinaInGiant.length} (${chinaInGiant.join(', ') || 'none'})`,
        `Primary-cited direct edges crossing China-control <-> Western cluster: ${crossWestEdgeCount}`
      ],
      steelmannedCounterEvidence:
        'Absence of direct mentor/co-founder edges does not prove intellectual isolation: Chinese open-weight and robotics labs read the same public arXiv literature (Transformer, RLVR, VLA), train on globally circulated code/papers, and indirectly face Western export-controlled silicon bottlenecks (ASML/NVIDIA).',
      falsificationTrigger:
        'Refuted as a parallel independent cluster if primary records document extensive direct co-founder/capital/mentoring linkages integrating DeepSeek/Unitree/AgiBot leadership into the Western Hinton-OpenAI-hyperscaler core.'
    }
  ]

  return {
    generatedAt: new Date().toISOString(),
    stepId: 'P6.04',
    methodologyNote:
      'Parallel multiplex edges are collapsed into an unweighted simple undirected graph for Brandes shortest-path betweenness centrality (CB[v]/2 raw, normalized by ((n-1)*(n-2))/2). In/out/total degree counts retain full directed multiplex edges. Primary cohort matrix counts each node under cohorts[0] (sums to edgeCount); all-pairs matrix counts every distinct cohort tag pair per edge.',
    nodeCount: nodeIds.length,
    connectedNodeCount: connectedIds.length,
    connectedNodeSharePct: nodeIds.length > 0 ? round((connectedIds.length / nodeIds.length) * 100, 1) : 0,
    isolatedFigureIds,
    edgeCount: edges.length,
    uniqueUndirectedPairCount: pairEdgeCounts.size,
    multiplexPairCount,
    crossCohortEdgeCount,
    crossCohortSharePct: edges.length > 0 ? round((crossCohortEdgeCount / edges.length) * 100, 1) : 0,
    distinctRelationTypesCovered,
    distinctPolaritiesCovered,
    byRelationType,
    byPolarity,
    relationByPolarityMatrix,
    cohortAdjacencyPrimary,
    cohortAdjacencyAllPairs,
    topHubs,
    allNodeMetrics: allHubs,
    top5BetweennessSharePct,
    totalBetweennessSum: round(totalBetweennessSum, 2),
    weaklyConnectedComponents,
    largestComponentShareOfAllPct,
    largestComponentShareOfConnectedPct,
    namedLineageClusters,
    reconsolidationMetrics: {
      schismOrDiasporaEdgeCount: schismEdges.length,
      distinctSplinterOrChallengedIds: splinterList,
      recoupledWithin1HopCount: recoupled1Hop,
      recoupledWithin2HopsCount: recoupled2Hops,
      recoupledWithin2HopsPct,
      selfHubTargetIds,
      strictNonHubSplinterIds,
      strictNonHubRecoupledWithin1HopCount,
      strictNonHubRecoupledWithin2HopsCount,
      strictNonHubRecoupledWithin2HopsPct
    },
    chinaControlMetrics: {
      memberIds: chinaPresent,
      connectedCount: chinaConnected.length,
      inGiantComponentIds: chinaInGiant,
      crossWestEdgeCount
    },
    hypothesisTests
  }
}

export const formatPeopleNetworkReport = (report: PeopleNetworkReport): string => {
  const lines: string[] = [
    '=== Ring 3B P6.04 Interpersonal Lineage, Diaspora & Capital Network Graph ===',
    `Nodes: ${report.connectedNodeCount}/${report.nodeCount} connected (${report.connectedNodeSharePct}%) | Isolated: ${report.isolatedFigureIds.length} (${report.isolatedFigureIds.join(', ') || 'none'})`,
    `Edges: ${report.edgeCount} directed multiplex | Unique pairs: ${report.uniqueUndirectedPairCount} (${report.multiplexPairCount} multiplex) | Cross-cohort: ${report.crossCohortEdgeCount} (${report.crossCohortSharePct}%)`,
    `Coverage: ${report.distinctRelationTypesCovered}/8 relation types | ${report.distinctPolaritiesCovered}/3 polarities`,
    `Giant Component: ${report.weaklyConnectedComponents[0]?.size ?? 0} nodes (${report.largestComponentShareOfConnectedPct}% of connected, ${report.largestComponentShareOfAllPct}% of all) | Components: ${report.weaklyConnectedComponents.length}`,
    `Top-5 Brandes Betweenness Share: ${report.top5BetweennessSharePct}% | Reconsolidation (2-hop): ${report.reconsolidationMetrics.recoupledWithin2HopsCount}/${report.reconsolidationMetrics.distinctSplinterOrChallengedIds.length} (${report.reconsolidationMetrics.recoupledWithin2HopsPct}%)`,
    `China/Open-Weight Control: ${report.chinaControlMetrics.connectedCount}/${report.chinaControlMetrics.memberIds.length} connected, ${report.chinaControlMetrics.inGiantComponentIds.length} in giant component, ${report.chinaControlMetrics.crossWestEdgeCount} cross-West edges`
  ]
  return lines.join('\n')
}
