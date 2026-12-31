export type CostUnit = 'usd_per_task' | 'usd_total_suite'
export type ArchKind = 'moe' | 'dense' | null
export type ArchCode = 0 | 1 | 2
export type OpennessCode = 'L0' | 'L1' | 'L2' | 'L3' | 'L4'
export type OpennessFilter = 'all' | 'L0' | 'L1' | 'L2' | 'L4'
export type ScaffoldFilter = 'all' | 'standard' | 'adapter'

export type ParetoPointTuple = readonly [
  modelIdx: number,
  score: number,
  cost: number,
  tokens: number | null,
  harnessIdx: number,
  modeIdx: number,
  effortIdx: number,
  activeParamsB: number | null,
  totalParamsB: number | null,
  archCode: ArchCode
]

export interface ParetoModelLite {
  readonly id: string
  readonly name: string
  readonly orgIdx: number
  readonly openness: OpennessCode
}

export interface DecodedParetoPoint {
  readonly modelIdx: number
  readonly score: number
  readonly cost: number
  readonly tokens: number | null
  readonly harnessIdx: number
  readonly modeIdx: number
  readonly effortIdx: number
  readonly activeParamsB: number | null
  readonly totalParamsB: number | null
  readonly archKind: ArchKind
  readonly exactFlops: number | null
  readonly openness: OpennessCode
  readonly harnessName: string
  readonly isRefinementScaffold: boolean
}

export interface FrontierCandidate {
  readonly x: number
  readonly y: number
}

export interface FilteredSuiteResult {
  readonly costUnit: CostUnit
  readonly plotted: readonly DecodedParetoPoint[]
  readonly zeroCostExcluded: number
  readonly frontier: readonly DecodedParetoPoint[]
}

export interface Arc3AdapterPairSummary {
  readonly pairedCount: number
  readonly adapterWins: number
  readonly standardWins: number
  readonly ties: number
  readonly medianDeltaPp: number | null
  readonly maxDeltaPp: number | null
  readonly medianCostRatio: number | null
}

export const archCodeToKind = (code: ArchCode): ArchKind => {
  if (code === 1) return 'moe'
  if (code === 2) return 'dense'
  return null
}

export const archKindFromDb = (raw: string | null): { readonly kind: ArchKind; readonly code: ArchCode } => {
  if (raw === 'moe') return { kind: 'moe', code: 1 }
  if (raw === 'dense') return { kind: 'dense', code: 2 }
  return { kind: null, code: 0 }
}

/**
 * Strict first-principles inference FLOPs per task (`2 * N_active * T_tokens`).
 * Never falls back to `params_total_b` unless `archKind === 'dense'`, quarantining
 * undisclosed sparse MoE models (e.g. `xai/grok-4.7`, 2,100B total, null active/arch).
 */
export const computeExactFlopsPerTask = (
  tokens: number | null,
  activeParamsB: number | null,
  totalParamsB: number | null,
  archKind: ArchKind
): number | null => {
  if (tokens === null || !Number.isFinite(tokens) || tokens <= 0) return null
  if (activeParamsB !== null && Number.isFinite(activeParamsB) && activeParamsB > 0) {
    return 2 * activeParamsB * 1e9 * tokens
  }
  if (archKind === 'dense' && totalParamsB !== null && Number.isFinite(totalParamsB) && totalParamsB > 0) {
    return 2 * totalParamsB * 1e9 * tokens
  }
  return null
}

export const computeParetoFrontier = <T extends FrontierCandidate>(points: readonly T[]): T[] => {
  const valid = points.filter((p) => Number.isFinite(p.x) && p.x > 0 && Number.isFinite(p.y))
  const sorted = [...valid].sort((a, b) => a.x - b.x || b.y - a.y)
  const frontier: T[] = []
  let bestY = Number.NEGATIVE_INFINITY
  for (const pt of sorted) {
    if (pt.y > bestY) {
      bestY = pt.y
      frontier.push(pt)
    }
  }
  return frontier
}

export const matchesOpennessFilter = (code: OpennessCode, filter: OpennessFilter): boolean => {
  if (filter === 'all') return true
  if (filter === 'L2') return code === 'L2' || code === 'L3'
  return code === filter
}

export const decodeParetoPoint = (
  tuple: ParetoPointTuple,
  models: readonly (readonly [string, string, number, OpennessCode])[],
  harnesses: readonly string[]
): DecodedParetoPoint => {
  const [modelIdx, score, cost, tokens, harnessIdx, modeIdx, effortIdx, activeParamsB, totalParamsB, archCode] = tuple
  const model = models[modelIdx]
  const openness: OpennessCode = model ? model[3] : 'L0'
  const harnessName = harnesses[harnessIdx] ?? 'unknown'
  const archKind = archCodeToKind(archCode)
  const exactFlops = computeExactFlopsPerTask(tokens, activeParamsB, totalParamsB, archKind)
  return {
    modelIdx,
    score,
    cost,
    tokens,
    harnessIdx,
    modeIdx,
    effortIdx,
    activeParamsB,
    totalParamsB,
    archKind,
    exactFlops,
    openness,
    harnessName,
    isRefinementScaffold: harnessName.includes('refinement')
  }
}

export const filterSuitePoints = (
  costUnit: CostUnit,
  points: readonly ParetoPointTuple[],
  models: readonly (readonly [string, string, number, OpennessCode])[],
  harnesses: readonly string[],
  options: {
    readonly axis: 'cost' | 'tokens' | 'flops'
    readonly openness: OpennessFilter
    readonly scaffold: ScaffoldFilter
    readonly isArc3: boolean
  }
): FilteredSuiteResult => {
  let zeroCostExcluded = 0
  const plotted: DecodedParetoPoint[] = []

  for (const tuple of points) {
    const decoded = decodeParetoPoint(tuple, models, harnesses)
    if (!matchesOpennessFilter(decoded.openness, options.openness)) continue
    if (options.isArc3 && options.scaffold === 'standard' && decoded.harnessName !== 'arc-agi-3-standard') {
      continue
    }
    if (options.isArc3 && options.scaffold === 'adapter' && decoded.harnessName !== 'arc-agi-3-provider-adapter') {
      continue
    }

    if (options.axis === 'cost') {
      if (decoded.cost <= 0 || !Number.isFinite(decoded.cost)) {
        zeroCostExcluded += 1
        continue
      }
      plotted.push(decoded)
    } else if (options.axis === 'tokens') {
      if (decoded.tokens === null || decoded.tokens <= 0) continue
      plotted.push(decoded)
    } else {
      if (decoded.exactFlops === null || decoded.exactFlops <= 0) continue
      plotted.push(decoded)
    }
  }

  const xOf = (pt: DecodedParetoPoint): number => {
    if (options.axis === 'cost') return pt.cost
    if (options.axis === 'tokens') return pt.tokens ?? 0
    return pt.exactFlops ?? 0
  }

  const frontier = computeParetoFrontier(plotted.map((pt) => ({ ...pt, x: xOf(pt), y: pt.score })))

  return {
    costUnit,
    plotted,
    zeroCostExcluded,
    frontier
  }
}

const median = (sorted: readonly number[]): number | null => {
  if (sorted.length === 0) return null
  const mid = (sorted.length - 1) / 2
  const lo = Math.floor(mid)
  const hi = Math.ceil(mid)
  const a = sorted[lo] ?? 0
  const b = sorted[hi] ?? a
  return a + (b - a) * (mid - lo)
}

export const summarizeArc3AdapterPairs = (
  points: readonly ParetoPointTuple[],
  harnesses: readonly string[],
  efforts: readonly string[]
): Arc3AdapterPairSummary => {
  const stdMap = new Map<string, { score: number; cost: number }>()
  const adpMap = new Map<string, { score: number; cost: number }>()

  for (const pt of points) {
    const [modelIdx, score, cost, , harnessIdx, , effortIdx] = pt
    const harness = harnesses[harnessIdx] ?? ''
    const effort = efforts[effortIdx] ?? 'default'
    const key = `${modelIdx}::${effort}`
    if (harness === 'arc-agi-3-standard') {
      stdMap.set(key, { score, cost })
    } else if (harness === 'arc-agi-3-provider-adapter') {
      adpMap.set(key, { score, cost })
    }
  }

  const deltas: number[] = []
  const costRatios: number[] = []
  let adapterWins = 0
  let standardWins = 0
  let ties = 0

  for (const [key, std] of stdMap) {
    const adp = adpMap.get(key)
    if (!adp) continue
    const delta = adp.score - std.score
    deltas.push(delta)
    if (std.cost > 0 && adp.cost > 0) costRatios.push(adp.cost / std.cost)
    if (delta > 0) adapterWins += 1
    else if (delta < 0) standardWins += 1
    else ties += 1
  }

  deltas.sort((a, b) => a - b)
  costRatios.sort((a, b) => a - b)
  const medDelta = median(deltas)
  const maxDelta = deltas.length > 0 ? (deltas[deltas.length - 1] ?? null) : null
  const medRatio = median(costRatios)

  return {
    pairedCount: deltas.length,
    adapterWins,
    standardWins,
    ties,
    medianDeltaPp: medDelta !== null ? Number(medDelta.toFixed(2)) : null,
    maxDeltaPp: maxDelta !== null ? Number(maxDelta.toFixed(2)) : null,
    medianCostRatio: medRatio !== null ? Number(medRatio.toFixed(2)) : null
  }
}

export const formatUsd = (v: number): string => {
  if (!Number.isFinite(v)) return '—'
  if (v === 0) return '$0'
  if (v >= 1000) return `$${Math.round(v).toLocaleString('en-US')}`
  if (v >= 100) return `$${v.toFixed(0)}`
  if (v >= 10) return `$${v.toFixed(1)}`
  if (v >= 1) return `$${v.toFixed(2)}`
  if (v >= 0.01) return `$${v.toFixed(3)}`
  return `$${v.toFixed(4)}`
}

export const formatTokens = (v: number): string => {
  if (!Number.isFinite(v) || v <= 0) return '—'
  if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`
  if (v >= 1e3) return `${(v / 1e3).toFixed(0)}k`
  return `${Math.round(v)}`
}

export const formatFlops = (v: number): string => {
  if (!Number.isFinite(v) || v <= 0) return '—'
  const exp = Math.floor(Math.log10(v))
  const mant = v / 10 ** exp
  return `${mant.toFixed(2)}e${exp}`
}
