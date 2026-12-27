import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export type SpofSubsystem =
  'silicon_euv_stack' | 'power_grid_cooling' | 'cross_bridge_water' | 'cross_bridge_minerals' | 'robotics'

export type BlastAxisClass = 'flow_stop' | 'expansion_freeze' | 'campus_and_gate' | 'robotics_chain'

export type BufferTierClass =
  'tier1_fast_bypass_or_days_buffer' | 'tier2_months_stockpile_then_cliff' | 'tier3_structural_years_capex_freeze'

export type ShockEnvelope = 'low' | 'mid' | 'high'

export type RegimePolarity =
  | 'strongly_opposes'
  | 'mixed_efficiency_spur'
  | 'mixed_scarcity_and_capex_stress'
  | 'strongly_favors'
  | 'asymmetric_defense_floor'

export interface RawChokepointRow {
  readonly id: string
  readonly name: string
  readonly category: string
  readonly dominant_geography: string
  readonly country_iso2s: readonly string[]
  readonly top_country_concentration_pct: number
  readonly upstream_dependency_ids: readonly string[]
  readonly lead_time_years_low: number | null
  readonly lead_time_to_diversify_years: number
  readonly lead_time_years_high: number | null
  readonly halt_months_low: number | null
  readonly estimated_global_halt_months_if_failed: number
  readonly halt_months_high: number | null
  readonly kinetic_or_embargo_risk_level: string
  readonly natural_hazard_risk_level: string | null
  readonly primary_transport_mode: string | null
  readonly maritime_corridors: readonly string[]
  readonly audited_flag: boolean
}

export interface NodeBlastMetrics {
  readonly id: string
  readonly name: string
  readonly category: string
  readonly subsystem: SpofSubsystem
  readonly blastAxisClass: BlastAxisClass
  readonly bufferTierClass: BufferTierClass
  readonly dominantGeography: string
  readonly countryIso2s: readonly string[]
  readonly topCountryConcentrationPct: number
  readonly dagDepth: number
  readonly directUpstreamCount: number
  readonly transitiveAncestorCount: number
  readonly directDownstreamCount: number
  readonly transitiveDescendantCount: number
  readonly directUpstream: readonly string[]
  readonly directDownstream: readonly string[]
  readonly transitiveAncestors: readonly string[]
  readonly transitiveDescendants: readonly string[]
  readonly leadTimeYearsLow: number | null
  readonly leadTimeYearsMid: number
  readonly leadTimeYearsHigh: number | null
  readonly haltMonthsLow: number | null
  readonly haltMonthsMid: number
  readonly haltMonthsHigh: number | null
  readonly kineticRiskLevel: string
  readonly naturalHazardRiskLevel: string | null
  readonly primaryTransportMode: string | null
  readonly maritimeCorridors: readonly string[]
  readonly auditedFlag: boolean
  readonly geopoliticalEventsCount: number
  readonly disasterEventsCount: number
  readonly totalLinkedEventsCount: number
  readonly flowStockExposureNote: string
}

export interface GraphTopologyMetrics {
  readonly nodeCount: number
  readonly edgeCount: number
  readonly cycleDetected: boolean
  readonly weaklyConnectedComponents: number
  readonly maxDagDepth: number
  readonly roots: readonly string[]
  readonly sinks: readonly string[]
  readonly longestCriticalPath: readonly string[]
  readonly subsystemCounts: Readonly<Record<SpofSubsystem, number>>
  readonly countryNodeCounts: Readonly<Record<string, number>>
  readonly corridorNodeCounts: Readonly<Record<string, number>>
  readonly topologicalOrder: readonly string[]
  readonly nodes: readonly NodeBlastMetrics[]
}

export interface Hbm4CouplingSensitivity {
  readonly addedEdge: { readonly from: string; readonly to: string; readonly rationale: string }
  readonly baselineEdges: number
  readonly sensitivityEdges: number
  readonly baselineMaxDepth: number
  readonly sensitivityMaxDepth: number
  readonly baselineCriticalPath: readonly string[]
  readonly sensitivityCriticalPath: readonly string[]
  readonly tsmcTransitiveDescendantBefore: number
  readonly tsmcTransitiveDescendantAfter: number
  readonly hbmDepthBefore: number
  readonly hbmDepthAfter: number
  readonly hbmTransitiveAncestorsBefore: number
  readonly hbmTransitiveAncestorsAfter: number
  readonly nvidiaDepthBefore: number
  readonly nvidiaDepthAfter: number
}

export interface ShockClusterParams {
  readonly id: string
  readonly name: string
  readonly impactClass: 'severe_silicon_halt' | 'growth_throttle'
  readonly annualLambdaLow: number
  readonly annualLambdaMid: number
  readonly annualLambdaHigh: number
  readonly affectedNodeIds: readonly string[]
  readonly anchorBasis: string
}

export interface ShockHorizonEnvelopeRow {
  readonly horizonLabel: string
  readonly horizonYears: number
  readonly envelope: ShockEnvelope
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly clusterCumulativeProbs: Readonly<Record<string, number>>
  readonly atLeastOneSevereSiliconHaltProb: number
  readonly atLeastOneGrowthThrottleProb: number
  readonly atLeastOneAnyClusterProb: number
  readonly simultaneousDualShockProb: number
  readonly naiveIndependentAll19Prob: number
  readonly naiveIndependentSilicon12Prob: number
  readonly correlationInflationNote: string
}

export interface HerpNankaiConversions {
  readonly modelB30YrLowProb: number
  readonly modelB30YrHighProb: number
  readonly modelA30YrLowProb: number
  readonly modelA30YrHighProb: number
  readonly modelBLambdaLowPerYr: number
  readonly modelBLambdaHighPerYr: number
  readonly modelALambdaLowPerYr: number
  readonly modelALambdaHighPerYr: number
  readonly conditionalSevereFabWeights: Readonly<Record<ShockEnvelope, number>>
  readonly effectiveAnnualLambdaByEnvelope: Readonly<Record<ShockEnvelope, number>>
}

export interface CompoundShockModelReport {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly forecastLedgerNote: string
  readonly herpNankai: HerpNankaiConversions
  readonly clusters: readonly ShockClusterParams[]
  readonly naiveBaselinePerNodeAnnualRates: Readonly<Record<ShockEnvelope, number>>
  readonly matrix: readonly ShockHorizonEnvelopeRow[]
}

export interface LiveStockFlowExposure {
  readonly chipQuarter: string
  readonly complete6VendorPanel: boolean
  readonly totalH100eMillions: number
  readonly totalTdpGw: number
  readonly totalPricedCapexUsdB: number
  readonly tsmcH100eMillions: number
  readonly tsmcSharePct: number
  readonly smicH100eMillions: number
  readonly smicSharePct: number
  readonly nonChinaEuvH100eMillions: number
  readonly nonChinaEuvSharePct: number
  readonly chinaMarketH100eMillions: number
  readonly chinaMarketSharePct: number
  readonly nvidiaH100eMillions: number
  readonly nvidiaSharePct: number
  readonly nvidiaPricedCapexSharePct: number
  readonly customAsicsH100eMillions: number
  readonly customAsicsSharePct: number
  readonly customAsicsPricedCapexSharePct: number
  readonly dcSitesCount: number
  readonly dcActiveGw: number
  readonly dcPlannedGw: number
  readonly dcUnbuiltExpansionGw: number
  readonly dcActiveCapexUsdB: number
  readonly dcPlannedCapexUsdB: number
  readonly dcUnbuiltCapexUsdB: number
  readonly txSitesCount: number
  readonly txPlannedGw: number
  readonly usSwSitesCount: number
  readonly usSwPlannedGw: number
  readonly txPlusUsSwSitesCount: number
  readonly txPlusUsSwPlannedGw: number
  readonly txPlusUsSwSharePct: number
}

export interface RegimeTransmissionEntry {
  readonly regimeId: string
  readonly code: string
  readonly name: string
  readonly horizonWindow: string
  readonly polarity: RegimePolarity
  readonly primaryChannels: readonly string[]
  readonly keyGatingNodes: readonly string[]
  readonly sovereignFloorInteraction: string
  readonly falsificationSignal: string
}

export interface BlockerSummaryRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly currentSeverity1To5: number
  readonly linkedChokepointCount: number
  readonly sourceIdCount: number
}

export interface SpofDagAnalysisReport {
  readonly generatedFromDb: string
  readonly viewParityVerified: boolean
  readonly viewParityMismatches: readonly string[]
  readonly auditedNodesCount: number
  readonly deferredRoboticsNodes: readonly string[]
  readonly eventCounts: {
    readonly copyrightLitigation: number
    readonly geopoliticalExportControls: number
    readonly supplyChainDisasters: number
  }
  readonly topology: GraphTopologyMetrics
  readonly hbm4Sensitivity: Hbm4CouplingSensitivity
  readonly liveExposure: LiveStockFlowExposure
  readonly compoundShocks: CompoundShockModelReport
  readonly regimeTransmission: readonly RegimeTransmissionEntry[]
  readonly linkedBlockers: readonly BlockerSummaryRow[]
}

const ROBOTICS_NODE_IDS = new Set(['ndfeb-rare-earth-magnets', 'precision-robot-actuators', 'dexterous-tactile-hands'])
const POWER_NODE_IDS = new Set([
  'copper-supply',
  'heavy-duty-gas-turbines',
  'grid-transformers',
  'liquid-cooling-power-gear'
])
const US_SW_STATES = new Set(['AZ', 'NM', 'NV', 'UT', 'CO', 'CA'])

const round4 = (x: number): number => Math.round(x * 10_000) / 10_000
const round6 = (x: number): number => Math.round(x * 1_000_000) / 1_000_000
const round2 = (x: number): number => Math.round(x * 100) / 100

/**
 * Convert cumulative period probability P(T0) into constant continuous-time annual hazard lambda.
 * Uses exact survival inversion: lambda = -ln(1 - P_T0) / T0.
 */
export const rateFromPeriodProb = (periodProb: number, periodYears: number): number => {
  if (!Number.isFinite(periodProb) || periodProb < 0 || periodProb >= 1) {
    throw new Error(`periodProb must satisfy 0 <= p < 1, got ${periodProb}`)
  }
  if (!Number.isFinite(periodYears) || periodYears <= 0) {
    throw new Error(`periodYears must be > 0, got ${periodYears}`)
  }
  return -Math.log(1 - periodProb) / periodYears
}

/**
 * Evaluate Poisson / exponential cumulative probability of at least one arrival over horizon T.
 */
export const poissonCumulativeProb = (annualLambda: number, years: number): number => {
  if (!Number.isFinite(annualLambda) || annualLambda < 0) {
    throw new Error(`annualLambda must be >= 0, got ${annualLambda}`)
  }
  if (!Number.isFinite(years) || years < 0) {
    throw new Error(`years must be >= 0, got ${years}`)
  }
  return 1 - Math.exp(-annualLambda * years)
}

export const classifySubsystem = (id: string): SpofSubsystem => {
  if (ROBOTICS_NODE_IDS.has(id)) return 'robotics'
  if (POWER_NODE_IDS.has(id)) return 'power_grid_cooling'
  if (id === 'freshwater-arid-hubs') return 'cross_bridge_water'
  if (id === 'gallium-germanium') return 'cross_bridge_minerals'
  return 'silicon_euv_stack'
}

const classifyBlastAxis = (id: string): BlastAxisClass => {
  if (ROBOTICS_NODE_IDS.has(id)) return 'robotics_chain'
  if (POWER_NODE_IDS.has(id) || id === 'freshwater-arid-hubs') return 'campus_and_gate'
  if (
    id === 'asml-euv' ||
    id === 'zeiss-euv-mirrors' ||
    id === 'trumpf-lasertec-euv-subsystems' ||
    id === 'us-eda-software'
  ) {
    return 'expansion_freeze'
  }
  return 'flow_stop'
}

const classifyBufferTier = (node: RawChokepointRow): BufferTierClass => {
  if (node.id === 'freshwater-arid-hubs' || node.id === 'spruce-pine-quartz') {
    return 'tier1_fast_bypass_or_days_buffer'
  }
  if (
    node.id === 'asml-euv' ||
    node.id === 'zeiss-euv-mirrors' ||
    node.id === 'trumpf-lasertec-euv-subsystems' ||
    node.id === 'heavy-duty-gas-turbines' ||
    node.id === 'grid-transformers' ||
    node.id === 'copper-supply' ||
    node.id === 'us-eda-software'
  ) {
    return 'tier3_structural_years_capex_freeze'
  }
  return 'tier2_months_stockpile_then_cliff'
}

const buildExposureNote = (id: string): string => {
  switch (id) {
    case 'tsmc-advanced-node':
      return 'Flow-Stop #1: fabricates 96.29% of 2026-Q2 global H100e; TW holds 10-11d LNG stock'
    case 'asml-euv':
    case 'zeiss-euv-mirrors':
    case 'trumpf-lasertec-euv-subsystems':
      return 'Expansion-Freeze: gates 95.05% non-China H100e new tools (24-60 mo) vs. 3-12 mo installed-base spares'
    case 'hbm-memory':
      return 'Flow-Stop: gates 100% of frontier HBM3E/HBM4 stacks; emerging HBM4 base-die link to TSMC'
    case 'nvidia-broadcom-optical':
      return 'Flow-Stop sink: NVIDIA 66.26% + Broadcom-TPU 19.72% of 2026-Q2 H100e (all share EDA+TSMC+HBM)'
    case 'us-eda-software':
      return 'Expansion-Freeze digital IP: gates new tape-outs/PDKs for both GPUs and 24.55% custom ASICs'
    case 'gallium-germanium':
      return 'Top cross-bridge root: 9 transitive descendants (52.6% of DAG incl. self), CN 99% primary Ga'
    case 'freshwater-arid-hubs':
      return 'Cross-bridge local utility: jointly gates Taiwan fabs and arid US/TX/AE/IE cooling'
    case 'copper-supply':
    case 'heavy-duty-gas-turbines':
    case 'grid-transformers':
    case 'liquid-cooling-power-gear':
      return 'Campus-Expansion AND-Gate: jointly throttles P4.03 +33.217 GW / +$949.62B unbuilt buildout'
    case 'ndfeb-rare-earth-magnets':
      return 'Ring 2B audited (P5.03): CN ~90% sintered NdFeB / MOFCOM Ann. 61; 1.04M/yr humanoids = 2,080-4,160 t/yr (2-4 kg/unit)'
    case 'precision-robot-actuators':
      return 'Ring 2B audited (P5.03): JP/DE/CN reducers & roller screws; 1.04M/yr = 29.1M-52.0M actuators/yr (8.04x-14.37x IFR global)'
    case 'dexterous-tactile-hands':
      return 'Ring 2B audited (P5.03): #1 reliability/assembly bottleneck; Optimus 44 hand DoFs/unit = 45.76M DoFs/yr at 20k/wk'
    default:
      return 'Upstream silicon material/substrate funnel into TSMC & HBM'
  }
}

const parseJsonStringArray = (raw: unknown): string[] => {
  if (typeof raw !== 'string') return []
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

export const computeGraphMetrics = (
  nodes: readonly RawChokepointRow[],
  eventCountsByNode?: ReadonlyMap<string, { geo: number; dis: number }>
): GraphTopologyMetrics => {
  const byId = new Map<string, RawChokepointRow>()
  for (const n of nodes) byId.set(n.id, n)

  const directUp = new Map<string, string[]>()
  const directDown = new Map<string, string[]>()
  const undirected = new Map<string, Set<string>>()

  for (const n of nodes) {
    directUp.set(n.id, [])
    directDown.set(n.id, [])
    undirected.set(n.id, new Set())
  }

  let edgeCount = 0
  for (const n of nodes) {
    for (const up of n.upstream_dependency_ids) {
      if (!byId.has(up)) continue
      directUp.get(n.id)?.push(up)
      directDown.get(up)?.push(n.id)
      undirected.get(n.id)?.add(up)
      undirected.get(up)?.add(n.id)
      edgeCount += 1
    }
  }

  for (const list of directUp.values()) list.sort()
  for (const list of directDown.values()) list.sort()

  // Kahn topological sort + cycle check
  const inDegree = new Map<string, number>()
  const queue: string[] = []
  for (const n of nodes) {
    const deg = directUp.get(n.id)?.length ?? 0
    inDegree.set(n.id, deg)
    if (deg === 0) queue.push(n.id)
  }
  queue.sort()

  const topoOrder: string[] = []
  while (queue.length > 0) {
    const cur = queue.shift()
    if (!cur) continue
    topoOrder.push(cur)
    for (const nxt of directDown.get(cur) ?? []) {
      const nextDeg = (inDegree.get(nxt) ?? 0) - 1
      inDegree.set(nxt, nextDeg)
      if (nextDeg === 0) {
        queue.push(nxt)
        queue.sort()
      }
    }
  }
  const cycleDetected = topoOrder.length !== nodes.length

  // Undirected weakly connected components
  const visitedUndir = new Set<string>()
  let weaklyConnectedComponents = 0
  for (const n of nodes) {
    if (visitedUndir.has(n.id)) continue
    weaklyConnectedComponents += 1
    const bfs: string[] = [n.id]
    visitedUndir.add(n.id)
    while (bfs.length > 0) {
      const cur = bfs.shift()
      if (!cur) continue
      for (const nb of undirected.get(cur) ?? []) {
        if (!visitedUndir.has(nb)) {
          visitedUndir.add(nb)
          bfs.push(nb)
        }
      }
    }
  }

  // Exact longest depth and parent pointer in topological order
  const depthMap = new Map<string, number>()
  const bestPrev = new Map<string, string | null>()
  for (const id of topoOrder) {
    const ups = directUp.get(id) ?? []
    if (ups.length === 0) {
      depthMap.set(id, 0)
      bestPrev.set(id, null)
    } else {
      let maxD = -1
      let parent: string | null = null
      for (const up of ups) {
        const d = (depthMap.get(up) ?? 0) + 1
        if (d > maxD || (d === maxD && (parent === null || up < parent))) {
          maxD = d
          parent = up
        }
      }
      depthMap.set(id, maxD)
      bestPrev.set(id, parent)
    }
  }

  let maxDagDepth = 0
  let deepSink = ''
  for (const id of topoOrder) {
    const d = depthMap.get(id) ?? 0
    if (d > maxDagDepth || (d === maxDagDepth && (deepSink === '' || id < deepSink))) {
      maxDagDepth = d
      deepSink = id
    }
  }
  const longestCriticalPath: string[] = []
  let ptr: string | null = deepSink || null
  while (ptr !== null) {
    longestCriticalPath.unshift(ptr)
    ptr = bestPrev.get(ptr) ?? null
  }

  const getTransitive = (startId: string, adj: Map<string, string[]>): string[] => {
    const seen = new Set<string>()
    const stack = [...(adj.get(startId) ?? [])]
    while (stack.length > 0) {
      const cur = stack.pop()
      if (!cur || seen.has(cur)) continue
      seen.add(cur)
      for (const nxt of adj.get(cur) ?? []) {
        if (!seen.has(nxt)) stack.push(nxt)
      }
    }
    return [...seen].sort()
  }

  const subsystemCounts: Record<SpofSubsystem, number> = {
    silicon_euv_stack: 0,
    power_grid_cooling: 0,
    cross_bridge_water: 0,
    cross_bridge_minerals: 0,
    robotics: 0
  }
  const countryNodeCounts: Record<string, number> = {}
  const corridorNodeCounts: Record<string, number> = {}
  const roots: string[] = []
  const sinks: string[] = []

  const nodeMetrics: NodeBlastMetrics[] = nodes.map((n) => {
    const subsystem = classifySubsystem(n.id)
    subsystemCounts[subsystem] += 1
    for (const iso of new Set(n.country_iso2s)) {
      countryNodeCounts[iso] = (countryNodeCounts[iso] ?? 0) + 1
    }
    for (const cor of new Set(n.maritime_corridors)) {
      corridorNodeCounts[cor] = (corridorNodeCounts[cor] ?? 0) + 1
    }
    const ups = directUp.get(n.id) ?? []
    const downs = directDown.get(n.id) ?? []
    if (ups.length === 0) roots.push(n.id)
    if (downs.length === 0) sinks.push(n.id)
    const transAnc = getTransitive(n.id, directUp)
    const transDesc = getTransitive(n.id, directDown)
    const counts = eventCountsByNode?.get(n.id) ?? { geo: 0, dis: 0 }

    return {
      id: n.id,
      name: n.name,
      category: n.category,
      subsystem,
      blastAxisClass: classifyBlastAxis(n.id),
      bufferTierClass: classifyBufferTier(n),
      dominantGeography: n.dominant_geography,
      countryIso2s: [...n.country_iso2s],
      topCountryConcentrationPct: n.top_country_concentration_pct,
      dagDepth: depthMap.get(n.id) ?? 0,
      directUpstreamCount: ups.length,
      transitiveAncestorCount: transAnc.length,
      directDownstreamCount: downs.length,
      transitiveDescendantCount: transDesc.length,
      directUpstream: ups,
      directDownstream: downs,
      transitiveAncestors: transAnc,
      transitiveDescendants: transDesc,
      leadTimeYearsLow: n.lead_time_years_low,
      leadTimeYearsMid: n.lead_time_to_diversify_years,
      leadTimeYearsHigh: n.lead_time_years_high,
      haltMonthsLow: n.halt_months_low,
      haltMonthsMid: n.estimated_global_halt_months_if_failed,
      haltMonthsHigh: n.halt_months_high,
      kineticRiskLevel: n.kinetic_or_embargo_risk_level,
      naturalHazardRiskLevel: n.natural_hazard_risk_level,
      primaryTransportMode: n.primary_transport_mode,
      maritimeCorridors: [...n.maritime_corridors],
      auditedFlag: n.audited_flag,
      geopoliticalEventsCount: counts.geo,
      disasterEventsCount: counts.dis,
      totalLinkedEventsCount: counts.geo + counts.dis,
      flowStockExposureNote: buildExposureNote(n.id)
    }
  })

  nodeMetrics.sort((a, b) => {
    if (b.transitiveDescendantCount !== a.transitiveDescendantCount) {
      return b.transitiveDescendantCount - a.transitiveDescendantCount
    }
    if (b.haltMonthsMid !== a.haltMonthsMid) return b.haltMonthsMid - a.haltMonthsMid
    return a.id.localeCompare(b.id)
  })

  const sortedCountries = Object.fromEntries(
    Object.entries(countryNodeCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  )
  const sortedCorridors = Object.fromEntries(
    Object.entries(corridorNodeCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  )

  return {
    nodeCount: nodes.length,
    edgeCount,
    cycleDetected,
    weaklyConnectedComponents,
    maxDagDepth,
    roots: roots.sort(),
    sinks: sinks.sort(),
    longestCriticalPath,
    subsystemCounts,
    countryNodeCounts: sortedCountries,
    corridorNodeCounts: sortedCorridors,
    topologicalOrder: topoOrder,
    nodes: nodeMetrics
  }
}

export const computeHbm4CouplingSensitivity = (nodes: readonly RawChokepointRow[]): Hbm4CouplingSensitivity => {
  const baseline = computeGraphMetrics(nodes)
  const cloned = nodes.map((n) =>
    n.id === 'hbm-memory' && !n.upstream_dependency_ids.includes('tsmc-advanced-node')
      ? { ...n, upstream_dependency_ids: [...n.upstream_dependency_ids, 'tsmc-advanced-node'] }
      : n
  )
  const sensitivity = computeGraphMetrics(cloned)

  const findNode = (m: GraphTopologyMetrics, id: string): NodeBlastMetrics => {
    const found = m.nodes.find((x) => x.id === id)
    if (!found) throw new Error(`Missing chokepoint "${id}" in HBM4 sensitivity computation`)
    return found
  }

  const tsmcBefore = findNode(baseline, 'tsmc-advanced-node')
  const tsmcAfter = findNode(sensitivity, 'tsmc-advanced-node')
  const hbmBefore = findNode(baseline, 'hbm-memory')
  const hbmAfter = findNode(sensitivity, 'hbm-memory')
  const nvBefore = findNode(baseline, 'nvidia-broadcom-optical')
  const nvAfter = findNode(sensitivity, 'nvidia-broadcom-optical')

  return {
    addedEdge: {
      from: 'tsmc-advanced-node',
      to: 'hbm-memory',
      rationale: 'SK hynix–TSMC HBM4 MOU outsourcing 2,048-bit logic base die fabrication to TSMC Taiwan'
    },
    baselineEdges: baseline.edgeCount,
    sensitivityEdges: sensitivity.edgeCount,
    baselineMaxDepth: baseline.maxDagDepth,
    sensitivityMaxDepth: sensitivity.maxDagDepth,
    baselineCriticalPath: baseline.longestCriticalPath,
    sensitivityCriticalPath: sensitivity.longestCriticalPath,
    tsmcTransitiveDescendantBefore: tsmcBefore.transitiveDescendantCount,
    tsmcTransitiveDescendantAfter: tsmcAfter.transitiveDescendantCount,
    hbmDepthBefore: hbmBefore.dagDepth,
    hbmDepthAfter: hbmAfter.dagDepth,
    hbmTransitiveAncestorsBefore: hbmBefore.transitiveAncestorCount,
    hbmTransitiveAncestorsAfter: hbmAfter.transitiveAncestorCount,
    nvidiaDepthBefore: nvBefore.dagDepth,
    nvidiaDepthAfter: nvAfter.dagDepth
  }
}

export interface CompoundShockParamOverrides {
  readonly taiwanBlockadeAnnual?: Readonly<Record<ShockEnvelope, number>>
  readonly taiwanShallowQuakeAnnual?: Readonly<Record<ShockEnvelope, number>>
  readonly exportMineralRetaliationAnnual?: Readonly<Record<ShockEnvelope, number>>
  readonly multiHubWeatherGridAnnual?: Readonly<Record<ShockEnvelope, number>>
  readonly nankaiFabWeights?: Readonly<Record<ShockEnvelope, number>>
  readonly naiveIndependentPerNodeAnnual?: Readonly<Record<ShockEnvelope, number>>
}

export const computeCommonModeCompoundShocks = (
  nodes: readonly RawChokepointRow[],
  overrides?: CompoundShockParamOverrides
): CompoundShockModelReport => {
  const twBlockade = overrides?.taiwanBlockadeAnnual ?? { low: 0.01, mid: 0.03, high: 0.06 }
  const twQuake = overrides?.taiwanShallowQuakeAnnual ?? { low: 0.005, mid: 0.015, high: 0.03 }
  const exportRetal = overrides?.exportMineralRetaliationAnnual ?? { low: 0.03, mid: 0.08, high: 0.15 }
  const weatherGrid = overrides?.multiHubWeatherGridAnnual ?? { low: 0.04, mid: 0.1, high: 0.2 }
  const nankaiWeights = overrides?.nankaiFabWeights ?? { low: 0.15, mid: 0.35, high: 0.6 }
  const naivePerNode = overrides?.naiveIndependentPerNodeAnnual ?? { low: 0.005, mid: 0.015, high: 0.03 }

  // Exact HERP Nankai Trough 30-year dual-model conversions
  const modelBLambdaLow = rateFromPeriodProb(0.2, 30)
  const modelBLambdaHigh = rateFromPeriodProb(0.5, 30)
  const modelALambdaLow = rateFromPeriodProb(0.6, 30)
  const modelALambdaHigh = rateFromPeriodProb(0.9, 30)

  const nankaiEffective: Record<ShockEnvelope, number> = {
    low: modelBLambdaLow * nankaiWeights.low,
    mid: ((modelBLambdaHigh + modelALambdaLow) / 2) * nankaiWeights.mid,
    high: modelALambdaHigh * nankaiWeights.high
  }

  const herpNankai: HerpNankaiConversions = {
    modelB30YrLowProb: 0.2,
    modelB30YrHighProb: 0.5,
    modelA30YrLowProb: 0.6,
    modelA30YrHighProb: 0.9,
    modelBLambdaLowPerYr: round6(modelBLambdaLow),
    modelBLambdaHighPerYr: round6(modelBLambdaHigh),
    modelALambdaLowPerYr: round6(modelALambdaLow),
    modelALambdaHighPerYr: round6(modelALambdaHigh),
    conditionalSevereFabWeights: { ...nankaiWeights },
    effectiveAnnualLambdaByEnvelope: {
      low: round6(nankaiEffective.low),
      mid: round6(nankaiEffective.mid),
      high: round6(nankaiEffective.high)
    }
  }

  const metrics = computeGraphMetrics(nodes)
  const gaDesc = metrics.nodes.find((n) => n.id === 'gallium-germanium')?.transitiveDescendants ?? []

  const twNodes = [
    ...new Set(
      nodes
        .filter((n) => n.country_iso2s.includes('TW') || n.maritime_corridors.includes('taiwan_strait'))
        .map((n) => n.id)
    )
  ].sort()
  const jpNodes = nodes
    .filter((n) => n.country_iso2s.includes('JP'))
    .map((n) => n.id)
    .sort()
  const cnAndGaNodes = [
    ...new Set([...nodes.filter((n) => n.country_iso2s.includes('CN')).map((n) => n.id), ...gaDesc])
  ]
    .filter((id) => id !== '')
    .sort()
  const weatherNodes = [
    'copper-supply',
    'freshwater-arid-hubs',
    'heavy-duty-gas-turbines',
    'grid-transformers',
    'liquid-cooling-power-gear',
    'spruce-pine-quartz',
    'asml-euv'
  ].filter((id) => nodes.some((n) => n.id === id))

  const clusters: ShockClusterParams[] = [
    {
      id: 'taiwan_strait_blockade_kinetic',
      name: 'Taiwan Strait Blockade / Kinetic Interdiction',
      impactClass: 'severe_silicon_halt',
      annualLambdaLow: twBlockade.low,
      annualLambdaMid: twBlockade.mid,
      annualLambdaHigh: twBlockade.high,
      affectedNodeIds: twNodes,
      anchorBasis: 'TW 6 nodes + taiwan_strait 7 nodes + 10-11d LNG buffer (EIA) + 8 post-2022 PLA drills'
    },
    {
      id: 'japan_nankai_multicorridor_quake',
      name: 'Japan Nankai Trough & Multi-Corridor Megathrust',
      impactClass: 'severe_silicon_halt',
      annualLambdaLow: round6(nankaiEffective.low),
      annualLambdaMid: round6(nankaiEffective.mid),
      annualLambdaHigh: round6(nankaiEffective.high),
      affectedNodeIds: jpNodes,
      anchorBasis: 'HERP 30-yr 20-50% Model B vs 60-90% Model A x conditional multi-month fab disruption weight'
    },
    {
      id: 'taiwan_shallow_fab_quake',
      name: 'Direct Shallow Taiwan Fab-Corridor Rupture (Mw >= 7.5)',
      impactClass: 'severe_silicon_halt',
      annualLambdaLow: twQuake.low,
      annualLambdaMid: twQuake.mid,
      annualLambdaHigh: twQuake.high,
      affectedNodeIds: ['tsmc-advanced-node', 'hbm-memory', 'ajinomoto-abf-substrate'],
      anchorBasis: 'P4.10 Yujing Mw 6.0 proximity inversion (16 km = 1.77x Hualien Mw 7.4 loss)'
    },
    {
      id: 'export_control_mineral_retaliation',
      name: 'Sovereign Export-Control & Critical-Mineral Retaliation',
      impactClass: 'growth_throttle',
      annualLambdaLow: exportRetal.low,
      annualLambdaMid: exportRetal.mid,
      annualLambdaHigh: exportRetal.high,
      affectedNodeIds: cnAndGaNodes,
      anchorBasis: 'P4.09 33 4-theater events, S. 6088 MATCH Act, CN 99% Ga / Ann. 18 & Ann. 70 truce'
    },
    {
      id: 'multi_hub_weather_grid_water_stress',
      name: 'Multi-Hub Extreme-Weather, Grid & Water Compound Stress',
      impactClass: 'growth_throttle',
      annualLambdaLow: weatherGrid.low,
      annualLambdaMid: weatherGrid.mid,
      annualLambdaHigh: weatherGrid.high,
      affectedNodeIds: weatherNodes,
      anchorBasis: 'TX 9.174 GW + US SW 4.469 GW (25.05% planned GW), Spruce Pine, IE 23%, NL AMS €12B Delta gap'
    }
  ]

  const horizons: readonly { label: string; years: number }[] = [
    { label: '2027-2030', years: 4 },
    { label: '2027-2035', years: 9 },
    { label: '2027-2040', years: 14 }
  ]
  const envelopes: readonly ShockEnvelope[] = ['low', 'mid', 'high']
  const silicon12Count = metrics.subsystemCounts.silicon_euv_stack + metrics.subsystemCounts.cross_bridge_minerals

  const matrix: ShockHorizonEnvelopeRow[] = []
  for (const h of horizons) {
    for (const env of envelopes) {
      let severeLambdaSum = 0
      let throttleLambdaSum = 0
      const clusterProbs: Record<string, number> = {}

      for (const c of clusters) {
        const lam = env === 'low' ? c.annualLambdaLow : env === 'mid' ? c.annualLambdaMid : c.annualLambdaHigh
        clusterProbs[c.id] = round4(poissonCumulativeProb(lam, h.years))
        if (c.impactClass === 'severe_silicon_halt') severeLambdaSum += lam
        else throttleLambdaSum += lam
      }

      const severeProb = poissonCumulativeProb(severeLambdaSum, h.years)
      const throttleProb = poissonCumulativeProb(throttleLambdaSum, h.years)
      const anyProb = poissonCumulativeProb(severeLambdaSum + throttleLambdaSum, h.years)
      const dualProb = severeProb * throttleProb
      const naiveAll19 = poissonCumulativeProb(naivePerNode[env] * nodes.length, h.years)
      const naiveSi12 = poissonCumulativeProb(naivePerNode[env] * silicon12Count, h.years)

      matrix.push({
        horizonLabel: h.label,
        horizonYears: h.years,
        envelope: env,
        evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
        clusterCumulativeProbs: clusterProbs,
        atLeastOneSevereSiliconHaltProb: round4(severeProb),
        atLeastOneGrowthThrottleProb: round4(throttleProb),
        atLeastOneAnyClusterProb: round4(anyProb),
        simultaneousDualShockProb: round4(dualProb),
        naiveIndependentAll19Prob: round4(naiveAll19),
        naiveIndependentSilicon12Prob: round4(naiveSi12),
        correlationInflationNote:
          'Naive series treats nodes independently (single-node failure overstates fragmented risk while underestimating simultaneous 6-8 node Taiwan/Japan/China common-mode hits)'
      })
    }
  }

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    forecastLedgerNote:
      'Structural parametric sensitivity envelopes only; formal Brier-scored probability registration is strictly deferred to P4.32 (data/audits/forecasts.jsonl remains untouched).',
    herpNankai,
    clusters,
    naiveBaselinePerNodeAnnualRates: { ...naivePerNode },
    matrix
  }
}

export const buildRegimeTransmissionMatrix = (
  regimes: readonly {
    id: string
    code: string
    name: string
    horizon_window: string
    sovereign_floor_interaction: string
  }[],
  metrics: GraphTopologyMetrics,
  shocks: CompoundShockModelReport
): RegimeTransmissionEntry[] => {
  const mid2035 = shocks.matrix.find((m) => m.horizonLabel === '2027-2035' && m.envelope === 'mid')
  const mid2030 = shocks.matrix.find((m) => m.horizonLabel === '2027-2030' && m.envelope === 'mid')
  const severe2035Pct = mid2035 ? (mid2035.atLeastOneSevereSiliconHaltProb * 100).toFixed(1) : 'n/a'
  const throttle2030Pct = mid2030 ? (mid2030.atLeastOneGrowthThrottleProb * 100).toFixed(1) : 'n/a'
  const gaDesc = metrics.nodes.find((n) => n.id === 'gallium-germanium')?.transitiveDescendantCount ?? 9

  const specByCode: Record<
    string,
    { polarity: RegimePolarity; channels: string[]; nodes: string[]; falsification: string }
  > = {
    A: {
      polarity: 'strongly_opposes',
      channels: [
        `Requires uninterrupted exponential cluster scaling across 2027-2033, yet ASML warns 2027-2028 EUV supply < demand and mid 2027-2035 severe silicon halt probability reaches ${severe2035Pct}%`,
        'Compound campus AND-gate (turbines, LPTs, GOES steel, Cu, cooling, arid water) throttles +33.217 GW unbuilt capacity needed for runaway RSI compute doubling'
      ],
      nodes: ['tsmc-advanced-node', 'asml-euv', 'zeiss-euv-mirrors', 'hbm-memory', 'heavy-duty-gas-turbines'],
      falsification:
        'Uninterrupted multi-GW buildout through 2030 plus >=10x algorithmic efficiency gains enabling fast RSI without doubling physical wafer/grid demand'
    },
    B: {
      polarity: 'mixed_efficiency_spur',
      channels: [
        'Moderate EUV/power scarcity pushes frontier labs toward smaller FP8 MoEs, custom ASICs (24.55% H100e), and RLVR post-training focused on high-ROI verifiable tasks (code/math/cyber)',
        'Remains vulnerable to Tier-2/3 Taiwan or Nankai shocks halting frontier refresh cycles, though installed-base hardware sustains commercial software margins for 3-12+ mo'
      ],
      nodes: ['nvidia-broadcom-optical', 'tsmc-advanced-node', 'us-eda-software', 'liquid-cooling-power-gear'],
      falsification:
        'Extended multi-year hardware freeze erodes enterprise refresh cycles before profitable verifiable-domain ROI covers 5-yr GPU depreciation'
    },
    C: {
      polarity: 'mixed_scarcity_and_capex_stress',
      channels: [
        `Chronic export/mineral friction (${throttle2030Pct}% mid 2027-2030 growth-throttle probability; gallium-germanium reaches ${gaDesc} downstream nodes) forces multi-year hardware-efficiency plateaus between architectural waves`,
        'China 2.94x compute-density penalty incentivizes algorithmic efficiency breakthroughs (DeepSeek-V3/R1 MoE precedent) and non-EUV/post-Transformer R&D'
      ],
      nodes: ['gallium-germanium', 'asml-euv', 'japan-wafers-photoresists', 'ndfeb-rare-earth-magnets'],
      falsification:
        'Smooth frictionless Transformer scaling continues uninterrupted with zero physical-scarcity deceleration through 2030'
    },
    D: {
      polarity: 'strongly_favors',
      channels: [
        'Turns physical lead times (6-18 yr EU EUV, 8-18 yr Cu, 5-12 yr TSMC, sold-out 2029-2031+ turbines/LPTs) into hard deployment ceilings decoupling benchmark IQ from macroeconomic TFP',
        'Compound regional hazards (TX 9.174 GW heatwaves, US SW drought, NL €12B Delta gap, Taiwan proximity quakes) add recurring permitting and insurance drag'
      ],
      nodes: [
        'tsmc-advanced-node',
        'heavy-duty-gas-turbines',
        'grid-transformers',
        'copper-supply',
        'freshwater-arid-hubs'
      ],
      falsification:
        'Non-Taiwan <5nm+CoWoS exceeds 25% of H100e and turbine/LPT lead times compress below 18 mo while multi-GW builds finish on schedule'
    },
    E: {
      polarity: 'asymmetric_defense_floor',
      channels: [
        'Over-ordered turbine/LPT/HBM bottlenecks inflate AI CapEx costs while abrupt export-control shocks (e.g., S. 6088 MATCH Act / remote-access bans) strand regional revenue and compress hyperscaler ROIC',
        'Bidirectional Sovereign Defense Floor cushions downside: US/EU/JP/CN subsidies and defense compute budgets prevent total post-reset collapse even if private neocloud/SPV CapEx contracts'
      ],
      nodes: ['asml-euv', 'tsmc-advanced-node', 'hbm-memory', 'nvidia-broadcom-optical', 'heavy-duty-gas-turbines'],
      falsification:
        'No multi-year CapEx contraction or sovereign-backed distress occurs despite physical cost inflation and cyclical depreciation pressure'
    }
  }

  return regimes.map((r) => {
    const spec = specByCode[r.code]
    if (!spec) throw new Error(`Unsupported regime code "${r.code}"`)
    return {
      regimeId: r.id,
      code: r.code,
      name: r.name,
      horizonWindow: r.horizon_window,
      polarity: spec.polarity,
      primaryChannels: spec.channels,
      keyGatingNodes: spec.nodes,
      sovereignFloorInteraction: r.sovereign_floor_interaction,
      falsificationSignal: spec.falsification
    }
  })
}

export const analyzeSpofDag = (dbPath: string): SpofDagAnalysisReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const rawRows = db
      .query(
        `SELECT
          id, name, category, dominant_geography, country_iso2s, top_country_concentration_pct,
          upstream_dependency_ids, lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high,
          halt_months_low, estimated_global_halt_months_if_failed, halt_months_high,
          kinetic_or_embargo_risk_level, natural_hazard_risk_level, primary_transport_mode,
          maritime_corridors, CASE WHEN last_audited_at IS NOT NULL THEN 1 ELSE 0 END AS audited_flag
        FROM supply_chokepoints
        ORDER BY id ASC`
      )
      .all() as Record<string, unknown>[]

    const nodes: RawChokepointRow[] = rawRows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: String(r.category),
      dominant_geography: String(r.dominant_geography),
      country_iso2s: parseJsonStringArray(r.country_iso2s),
      top_country_concentration_pct: Number(r.top_country_concentration_pct),
      upstream_dependency_ids: parseJsonStringArray(r.upstream_dependency_ids),
      lead_time_years_low: r.lead_time_years_low === null ? null : Number(r.lead_time_years_low),
      lead_time_to_diversify_years: Number(r.lead_time_to_diversify_years),
      lead_time_years_high: r.lead_time_years_high === null ? null : Number(r.lead_time_years_high),
      halt_months_low: r.halt_months_low === null ? null : Number(r.halt_months_low),
      estimated_global_halt_months_if_failed: Number(r.estimated_global_halt_months_if_failed),
      halt_months_high: r.halt_months_high === null ? null : Number(r.halt_months_high),
      kinetic_or_embargo_risk_level: String(r.kinetic_or_embargo_risk_level),
      natural_hazard_risk_level: r.natural_hazard_risk_level === null ? null : String(r.natural_hazard_risk_level),
      primary_transport_mode: r.primary_transport_mode === null ? null : String(r.primary_transport_mode),
      maritime_corridors: parseJsonStringArray(r.maritime_corridors),
      audited_flag: Number(r.audited_flag) === 1
    }))

    const geoRows = db.query('SELECT linked_chokepoint_ids FROM v_geopolitical_export_controls').all() as {
      linked_chokepoint_ids: string
    }[]
    const disRows = db.query('SELECT linked_chokepoint_ids FROM v_supply_chain_disasters').all() as {
      linked_chokepoint_ids: string
    }[]
    const copyrightCount = (
      db.query('SELECT COUNT(*) AS n FROM v_copyright_litigation_timeline').get() as { n: number }
    ).n

    const eventCountsByNode = new Map<string, { geo: number; dis: number }>()
    for (const r of geoRows) {
      for (const cp of parseJsonStringArray(r.linked_chokepoint_ids)) {
        const cur = eventCountsByNode.get(cp) ?? { geo: 0, dis: 0 }
        cur.geo += 1
        eventCountsByNode.set(cp, cur)
      }
    }
    for (const r of disRows) {
      for (const cp of parseJsonStringArray(r.linked_chokepoint_ids)) {
        const cur = eventCountsByNode.get(cp) ?? { geo: 0, dis: 0 }
        cur.dis += 1
        eventCountsByNode.set(cp, cur)
      }
    }

    const topology = computeGraphMetrics(nodes, eventCountsByNode)

    // Cross-check recursive SQLite view v_spof_blast_radius row-by-row against TS DAG engine
    const viewRows = db
      .query(
        `SELECT id, subsystem, dag_depth, direct_upstream_count, transitive_ancestor_count,
                direct_downstream_count, transitive_descendant_count,
                geopolitical_events_count, disaster_events_count, total_linked_events_count
         FROM v_spof_blast_radius`
      )
      .all() as Record<string, unknown>[]
    const mismatches: string[] = []
    if (viewRows.length !== topology.nodes.length) {
      mismatches.push(`row count mismatch: view=${viewRows.length} vs ts=${topology.nodes.length}`)
    }
    const viewById = new Map<string, Record<string, unknown>>()
    for (const vr of viewRows) viewById.set(String(vr.id), vr)
    for (const nm of topology.nodes) {
      const vr = viewById.get(nm.id)
      if (!vr) {
        mismatches.push(`missing node in v_spof_blast_radius: ${nm.id}`)
        continue
      }
      const checks: readonly [string, number | string, number | string][] = [
        ['subsystem', String(vr.subsystem), nm.subsystem],
        ['dag_depth', Number(vr.dag_depth), nm.dagDepth],
        ['direct_upstream_count', Number(vr.direct_upstream_count), nm.directUpstreamCount],
        ['transitive_ancestor_count', Number(vr.transitive_ancestor_count), nm.transitiveAncestorCount],
        ['direct_downstream_count', Number(vr.direct_downstream_count), nm.directDownstreamCount],
        ['transitive_descendant_count', Number(vr.transitive_descendant_count), nm.transitiveDescendantCount],
        ['geopolitical_events_count', Number(vr.geopolitical_events_count), nm.geopoliticalEventsCount],
        ['disaster_events_count', Number(vr.disaster_events_count), nm.disasterEventsCount],
        ['total_linked_events_count', Number(vr.total_linked_events_count), nm.totalLinkedEventsCount]
      ]
      for (const [col, sqlVal, tsVal] of checks) {
        if (sqlVal !== tsVal) mismatches.push(`${nm.id}.${col}: sql=${sqlVal} vs ts=${tsVal}`)
      }
    }

    const hbm4Sensitivity = computeHbm4CouplingSensitivity(nodes)

    // Live P4.04 complete 6-vendor panel (2026-Q2)
    const chipQ = db
      .query(
        `SELECT period_quarter, complete_6vendor_panel_flag, cumulative_h100_eq_millions,
                cumulative_power_gw, cumulative_priced_capex_usd_b
         FROM v_chip_supply_quarterly
         WHERE period_quarter = '2026-Q2'`
      )
      .get() as Record<string, unknown>
    const chipVendorRows = db
      .query(
        `SELECT vendor_org_id, is_china_market,
                SUM(COALESCE(cumulative_h100_eq_millions, 0)) AS h100e_m,
                SUM(COALESCE(cumulative_hardware_capex_usd_b, 0)) AS capex_b
         FROM chip_supply
         WHERE period_quarter = '2026-Q2'
         GROUP BY vendor_org_id, is_china_market`
      )
      .all() as { vendor_org_id: string; is_china_market: number; h100e_m: number; capex_b: number }[]

    const totalH100e = Number(chipQ.cumulative_h100_eq_millions)
    const totalTdpGw = Number(chipQ.cumulative_power_gw)
    const totalCapexB = Number(chipQ.cumulative_priced_capex_usd_b)
    let smicH100e = 0
    let nonChinaH100e = 0
    let chinaH100e = 0
    let nvidiaH100e = 0
    let nvidiaCapex = 0
    let asicH100e = 0
    let asicCapex = 0

    for (const r of chipVendorRows) {
      if (r.vendor_org_id === 'huawei' || r.vendor_org_id === 'cambricon') smicH100e += r.h100e_m
      if (r.is_china_market === 0) nonChinaH100e += r.h100e_m
      else chinaH100e += r.h100e_m
      if (r.vendor_org_id === 'nvidia') {
        nvidiaH100e += r.h100e_m
        nvidiaCapex += r.capex_b
      }
      if (r.vendor_org_id === 'alphabet' || r.vendor_org_id === 'amazon') {
        asicH100e += r.h100e_m
        asicCapex += r.capex_b
      }
    }
    const tsmcH100e = totalH100e - smicH100e

    // Live P4.03 frontier data centers
    const dcRows = db
      .query(
        `SELECT country_iso2, region_state, current_power_capacity_mw, power_capacity_mw,
                current_capex_usd_b, capex_usd_b
         FROM v_datacenter_pipeline`
      )
      .all() as {
      country_iso2: string
      region_state: string | null
      current_power_capacity_mw: number | null
      power_capacity_mw: number | null
      current_capex_usd_b: number | null
      capex_usd_b: number | null
    }[]

    let dcActiveMw = 0
    let dcPlannedMw = 0
    let dcActiveCapex = 0
    let dcPlannedCapex = 0
    let txSites = 0
    let txMw = 0
    let usSwSites = 0
    let usSwMw = 0
    for (const dc of dcRows) {
      const aMw = dc.current_power_capacity_mw ?? 0
      const pMw = dc.power_capacity_mw ?? 0
      dcActiveMw += aMw
      dcPlannedMw += pMw
      dcActiveCapex += dc.current_capex_usd_b ?? 0
      dcPlannedCapex += dc.capex_usd_b ?? 0
      if (dc.country_iso2 === 'US' && dc.region_state === 'TX') {
        txSites += 1
        txMw += pMw
      } else if (dc.country_iso2 === 'US' && dc.region_state !== null && US_SW_STATES.has(dc.region_state)) {
        usSwSites += 1
        usSwMw += pMw
      }
    }

    const dcActiveGw = dcActiveMw / 1000
    const dcPlannedGw = dcPlannedMw / 1000
    const txGw = txMw / 1000
    const usSwGw = usSwMw / 1000

    const liveExposure: LiveStockFlowExposure = {
      chipQuarter: String(chipQ.period_quarter),
      complete6VendorPanel: Number(chipQ.complete_6vendor_panel_flag) === 1,
      totalH100eMillions: round4(totalH100e),
      totalTdpGw: round4(totalTdpGw),
      totalPricedCapexUsdB: round4(totalCapexB),
      tsmcH100eMillions: round4(tsmcH100e),
      tsmcSharePct: round2((tsmcH100e * 100) / totalH100e),
      smicH100eMillions: round4(smicH100e),
      smicSharePct: round2((smicH100e * 100) / totalH100e),
      nonChinaEuvH100eMillions: round4(nonChinaH100e),
      nonChinaEuvSharePct: round2((nonChinaH100e * 100) / totalH100e),
      chinaMarketH100eMillions: round4(chinaH100e),
      chinaMarketSharePct: round2((chinaH100e * 100) / totalH100e),
      nvidiaH100eMillions: round4(nvidiaH100e),
      nvidiaSharePct: round2((nvidiaH100e * 100) / totalH100e),
      nvidiaPricedCapexSharePct: round2((nvidiaCapex * 100) / totalCapexB),
      customAsicsH100eMillions: round4(asicH100e),
      customAsicsSharePct: round2((asicH100e * 100) / totalH100e),
      customAsicsPricedCapexSharePct: round2((asicCapex * 100) / totalCapexB),
      dcSitesCount: dcRows.length,
      dcActiveGw: round4(dcActiveGw),
      dcPlannedGw: round4(dcPlannedGw),
      dcUnbuiltExpansionGw: round4(dcPlannedGw - dcActiveGw),
      dcActiveCapexUsdB: round2(dcActiveCapex),
      dcPlannedCapexUsdB: round2(dcPlannedCapex),
      dcUnbuiltCapexUsdB: round2(dcPlannedCapex - dcActiveCapex),
      txSitesCount: txSites,
      txPlannedGw: round4(txGw),
      usSwSitesCount: usSwSites,
      usSwPlannedGw: round4(usSwGw),
      txPlusUsSwSitesCount: txSites + usSwSites,
      txPlusUsSwPlannedGw: round4(txGw + usSwGw),
      txPlusUsSwSharePct: round2(((txGw + usSwGw) * 100) / dcPlannedGw)
    }

    const compoundShocks = computeCommonModeCompoundShocks(nodes)

    const regimeRows = db
      .query('SELECT id, code, name, horizon_window, sovereign_floor_interaction FROM regimes ORDER BY code ASC')
      .all() as {
      id: string
      code: string
      name: string
      horizon_window: string
      sovereign_floor_interaction: string
    }[]
    const regimeTransmission = buildRegimeTransmissionMatrix(regimeRows, topology, compoundShocks)

    const blockerRows = db
      .query(
        `SELECT id, "order", name, current_severity_1_5,
                json_array_length(COALESCE(linked_chokepoint_ids, '[]')) AS n_cp,
                json_array_length(COALESCE(source_ids, '[]')) AS n_src
         FROM blockers
         WHERE json_array_length(COALESCE(linked_chokepoint_ids, '[]')) > 0
         ORDER BY "order" ASC`
      )
      .all() as {
      id: string
      order: number
      name: string
      current_severity_1_5: number
      n_cp: number
      n_src: number
    }[]

    return {
      generatedFromDb: dbPath,
      viewParityVerified: mismatches.length === 0,
      viewParityMismatches: mismatches,
      auditedNodesCount: nodes.filter((n) => n.audited_flag).length,
      deferredRoboticsNodes: nodes
        .filter((n) => !n.audited_flag)
        .map((n) => n.id)
        .sort(),
      eventCounts: {
        copyrightLitigation: copyrightCount,
        geopoliticalExportControls: geoRows.length,
        supplyChainDisasters: disRows.length
      },
      topology,
      hbm4Sensitivity,
      liveExposure,
      compoundShocks,
      regimeTransmission,
      linkedBlockers: blockerRows.map((b) => ({
        id: b.id,
        order: b.order,
        name: b.name,
        currentSeverity1To5: b.current_severity_1_5,
        linkedChokepointCount: b.n_cp,
        sourceIdCount: b.n_src
      }))
    }
  } finally {
    db.close()
  }
}
