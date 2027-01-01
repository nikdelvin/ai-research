import type {
  BandwidthTuple,
  BitsPerJouleRow,
  CognitionDicts,
  EcologicalCrossTuple,
  FindingTuple,
  ForecastTuple,
  GenomicBottleneckEntry,
  MilestoneTuple,
  SubsystemTuple
} from '@data/builders/cognition'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'
import type { DnaDenomKey, EvolutionaryClassFilter, OnsetBound } from './url-state'

export type EvolutionaryClass = 'embodied_closed_loop' | 'sensory_feedforward' | 'symbolic_cultural'
export type MoravecPolarity = 'human_dominant' | 'mixed_transitional' | 'silicon_dominant'

export interface UnpackedSubsystem {
  readonly id: string
  readonly name: string
  readonly neuroanatomicalRegion: string
  readonly modalityDomain: string
  readonly evolutionaryOriginBucket: string
  readonly bucketOrder: number
  readonly onsetLow: number
  readonly onsetMid: number
  readonly onsetHigh: number
  readonly log10Low: number
  readonly log10Mid: number
  readonly log10High: number
  readonly onsetUncertaintyRatio: number
  readonly genomicPriorSplit: string
  readonly genomicPriorOrdinal: number
  readonly evolutionaryClass: EvolutionaryClass
  readonly physicalActuationFlag: number
  readonly latencyLowMs: number | null
  readonly latencyHighMs: number | null
  readonly latencyMidMs: number | null
  readonly effectiveBitsPerSec: number | null
  readonly metabolicPowerSharePct: number | null
  readonly closestAiAnalog: string
  readonly moravecPolarity: MoravecPolarity
  readonly moravecPolarityScore: number
  readonly plasticityNotes: string
  readonly sourceIds: readonly string[]
  readonly pairedBwCount: number
  readonly humanOnlyBwCount: number
  readonly maxThroughputRatio: number | null
  readonly minLatencyRatioMs: number | null
  readonly powerPenaltyRatioWatts: number | null
  readonly accuracyRatioPct: number | null
  readonly rctPosCount: number
  readonly rctNegCount: number
}

export interface UnpackedBandwidthRow {
  readonly obsId: string
  readonly subsystemId: string | null
  readonly taskOrChannelName: string
  readonly channelCategory: string
  readonly humanValue: number
  readonly humanUnit: string
  readonly humanCiLow: number | null
  readonly humanCiHigh: number | null
  readonly aiModelId: string | null
  readonly aiValue: number | null
  readonly aiUnit: string | null
  readonly siliconToHumanRatio: number | null
  readonly ratioDirection: string
  readonly readingHourUsd: number | null
  readonly evidenceTier: string
  readonly populationNotes: string
  readonly counterEvidence: string
  readonly sourceId: string
  readonly independentSourceId: string | null
}

export interface UnpackedForecast {
  readonly forecastId: string
  readonly questionClusterId: string
  readonly forecasterType: string
  readonly horizonBucket: string
  readonly resolutionDate: string
  readonly questionText: string
  readonly resolutionThreshold: string
  readonly probability: number
  readonly probabilityLow: number | null
  readonly probabilityHigh: number | null
  readonly outcomeResolved: number | null
  readonly isPreregistered: boolean
  readonly isResolved: boolean
  readonly brierScore: number | null
  readonly logLoss: number | null
  readonly evidenceTier: string
  readonly issuerOrgName: string | null
  readonly sourceId: string
  readonly hasSha: boolean
  readonly linkedRegimeIds: readonly string[]
  readonly linkedBlockerIds: readonly string[]
  readonly rationaleSummary: string
  readonly counterEvidenceSummary: string
}

export interface UnpackedFinding {
  readonly findingId: string
  readonly stepId: string
  readonly findingKind: string
  readonly evidenceTier: string
  readonly confidenceLevel: string
  readonly title: string
  readonly headlineClaim: string
  readonly quantitativeEffectSummary: string
  readonly baselineRefuted: string | null
  readonly counterEvidence: string
  readonly falsificationTrigger: string
  readonly sourceIds: readonly string[]
}

export interface UnpackedMilestone {
  readonly eventId: string
  readonly date: string
  readonly epochId: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linkedEntityIds: readonly string[]
  readonly sourceId: string
}

export interface UnpackedEcologicalRow {
  readonly studyId: string
  readonly title: string
  readonly domainPillar: string
  readonly studyDesign: string
  readonly controlBaseline: string
  readonly sampleSizeN: number | null
  readonly measuredEffectPct: number | null
  readonly perceivedEffectPct: number | null
  readonly perceptionRealityGapPp: number | null
  readonly ciCrossesZero: number | null
  readonly publishedAt: string
  readonly evidenceTier: string
  readonly outcomeMetric: string
  readonly sourceId: string
}

export const EVOLUTIONARY_CLASS_META: Readonly<
  Record<EvolutionaryClass, { readonly label: string; readonly shortLabel: string; readonly color: string }>
> = {
  embodied_closed_loop: { label: 'Embodied Closed-Loop', shortLabel: 'Embodied (6)', color: '#34d399' },
  sensory_feedforward: { label: 'Sensory Feedforward', shortLabel: 'Sensory (2)', color: '#fbbf24' },
  symbolic_cultural: { label: 'Symbolic / Cultural', shortLabel: 'Symbolic (4)', color: '#22d3ee' }
}

export const POLARITY_META: Readonly<
  Record<MoravecPolarity, { readonly label: string; readonly shortLabel: string; readonly color: string }>
> = {
  human_dominant: { label: 'Human Dominant (+1)', shortLabel: 'Human (+1)', color: '#34d399' },
  mixed_transitional: { label: 'Mixed / Transitional (0)', shortLabel: 'Mixed (0)', color: '#fbbf24' },
  silicon_dominant: { label: 'Silicon Dominant (-1)', shortLabel: 'Silicon (-1)', color: '#fb7185' }
}

export const DIRECTION_LABELS: Readonly<Record<string, { readonly label: string; readonly badgeClass: string }>> = {
  higher_is_better_ai_over_human: { label: 'AI / Human', badgeClass: 'badge-primary' },
  lower_is_better_human_over_ai: { label: 'Human / AI (<1 = human faster)', badgeClass: 'badge-success' },
  lower_is_better_ai_over_human_cost_penalty: { label: 'Power Penalty (NOT speedup)', badgeClass: 'badge-error' },
  human_only_baseline: { label: 'Human Baseline', badgeClass: 'badge-ghost' },
  signed_rct_effect_pct: { label: 'Signed RCT Δ', badgeClass: 'badge-warning' }
}

export const HORIZON_LABELS: Readonly<Record<string, string>> = {
  retrospective_scored: 'Retro Scored',
  '2027_2028': '2027–2028',
  '2029_2030': '2029–2030',
  '2031_2035': '2031–2035',
  '2036_2040_plus': '2036–2040+'
}

export const ECO_PILLAR_META: Readonly<Record<string, { readonly label: string; readonly color: string }>> = {
  developer_software: { label: 'Developer Software', color: '#22d3ee' },
  enterprise_knowledge_work: { label: 'Enterprise Knowledge Work', color: '#fbbf24' },
  clinical_medicine: { label: 'Clinical Medicine', color: '#34d399' }
}

export const DNA_DENOMINATORS: Readonly<
  Record<
    DnaDenomKey,
    {
      readonly key: DnaDenomKey
      readonly label: string
      readonly shortLabel: string
      readonly sizeBytes: number
      readonly sizeLabel: string
    }
  >
> = {
  raw_t2t: {
    key: 'raw_t2t',
    label: 'Raw T2T-CHM13 haploid DNA (Nurk 2022)',
    shortLabel: 'T2T Raw (763.8 MB)',
    sizeBytes: 763_800_000,
    sizeLabel: '763.8 MB'
  },
  zoonomia_high: {
    key: 'zoonomia_high',
    label: 'Zoonomia constrained DNA high (Christmas 2023)',
    shortLabel: 'Zoonomia Hi (81.7 MB)',
    sizeBytes: 81_700_000,
    sizeLabel: '81.7 MB'
  },
  zoonomia_low: {
    key: 'zoonomia_low',
    label: 'Zoonomia constrained DNA low (Christmas 2023)',
    shortLabel: 'Zoonomia Lo (25.2 MB)',
    sizeBytes: 25_200_000,
    sizeLabel: '25.2 MB'
  },
  exons: {
    key: 'exons',
    label: 'Protein-coding exons (~1.5% genome)',
    shortLabel: 'Exons (11.5 MB)',
    sizeBytes: 11_500_000,
    sizeLabel: '11.5 MB'
  }
}

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const formatCompactYears = (years: number): string => {
  if (years >= 1_000_000) return `${(years / 1_000_000).toFixed(years >= 100_000_000 ? 0 : 1)} Myr`
  if (years >= 1_000) return `${(years / 1_000).toFixed(years >= 10_000 ? 0 : 1)} kyr`
  return `${years} yr`
}

export const formatCompactMultiplier = (ratio: number): string => {
  if (!Number.isFinite(ratio)) return 'n/a'
  if (ratio >= 1e6) return `${(ratio / 1e6).toFixed(2)}e6×`
  if (ratio >= 1e5) return `${(ratio / 1e5).toFixed(2)}e5×`
  if (ratio >= 1000) return `${Math.round(ratio).toLocaleString('en-US')}×`
  if (ratio >= 10) return `${ratio.toFixed(1)}×`
  return `${ratio.toFixed(2)}×`
}

export const unpackSubsystems = (rows: readonly SubsystemTuple[], dicts: CognitionDicts): UnpackedSubsystem[] =>
  rows.map((r) => ({
    id: dicts.subIds[r[0]] ?? '',
    name: r[1],
    neuroanatomicalRegion: r[2],
    modalityDomain: r[3],
    evolutionaryOriginBucket: r[4],
    bucketOrder: r[5],
    onsetLow: r[6],
    onsetMid: r[7],
    onsetHigh: r[8],
    log10Low: r[9],
    log10Mid: r[10],
    log10High: r[11],
    onsetUncertaintyRatio: r[12],
    genomicPriorSplit: r[13],
    genomicPriorOrdinal: r[14],
    evolutionaryClass: r[15],
    physicalActuationFlag: r[16],
    latencyLowMs: r[17],
    latencyHighMs: r[18],
    latencyMidMs: r[19],
    effectiveBitsPerSec: r[20],
    metabolicPowerSharePct: r[21],
    closestAiAnalog: r[22],
    moravecPolarity: r[23],
    moravecPolarityScore: r[24],
    plasticityNotes: r[25],
    sourceIds: r[26].map((idx) => dicts.srcs[idx] ?? '').filter((s) => s.length > 0),
    pairedBwCount: r[27],
    humanOnlyBwCount: r[28],
    maxThroughputRatio: r[29],
    minLatencyRatioMs: r[30],
    powerPenaltyRatioWatts: r[31],
    accuracyRatioPct: r[32],
    rctPosCount: r[33],
    rctNegCount: r[34]
  }))

export const unpackBandwidth = (rows: readonly BandwidthTuple[], dicts: CognitionDicts): UnpackedBandwidthRow[] =>
  rows.map((r) => ({
    obsId: r[0],
    subsystemId: r[1] >= 0 ? (dicts.subIds[r[1]] ?? null) : null,
    taskOrChannelName: r[2],
    channelCategory: dicts.categories[r[3]] ?? '',
    humanValue: r[4],
    humanUnit: dicts.units[r[5]] ?? '',
    humanCiLow: r[6],
    humanCiHigh: r[7],
    aiModelId: r[8] >= 0 ? (dicts.models[r[8]] ?? null) : null,
    aiValue: r[9],
    aiUnit: r[10] >= 0 ? (dicts.units[r[10]] ?? null) : null,
    siliconToHumanRatio: r[11],
    ratioDirection: dicts.directions[r[12]] ?? '',
    readingHourUsd: r[13],
    evidenceTier: dicts.tiers[r[14]] ?? '',
    populationNotes: r[15],
    counterEvidence: r[16],
    sourceId: dicts.srcs[r[17]] ?? '',
    independentSourceId: r[18] >= 0 ? (dicts.srcs[r[18]] ?? null) : null
  }))

export const unpackForecasts = (rows: readonly ForecastTuple[], dicts: CognitionDicts): UnpackedForecast[] =>
  rows.map((r) => ({
    forecastId: r[0],
    questionClusterId: r[1],
    forecasterType: r[2],
    horizonBucket: r[3],
    resolutionDate: r[4],
    questionText: r[5],
    resolutionThreshold: r[6],
    probability: r[7],
    probabilityLow: r[8],
    probabilityHigh: r[9],
    outcomeResolved: r[10],
    isPreregistered: r[11] === 1,
    isResolved: r[12] === 1,
    brierScore: r[13],
    logLoss: r[14],
    evidenceTier: dicts.tiers[r[15]] ?? '',
    issuerOrgName: r[16],
    sourceId: dicts.srcs[r[17]] ?? '',
    hasSha: r[18] === 1,
    linkedRegimeIds: r[19],
    linkedBlockerIds: r[20],
    rationaleSummary: r[21],
    counterEvidenceSummary: r[22]
  }))

export const unpackFindings = (rows: readonly FindingTuple[], dicts: CognitionDicts): UnpackedFinding[] =>
  rows.map((r) => ({
    findingId: r[0],
    stepId: r[1],
    findingKind: r[2],
    evidenceTier: dicts.tiers[r[3]] ?? '',
    confidenceLevel: r[4],
    title: r[5],
    headlineClaim: r[6],
    quantitativeEffectSummary: r[7],
    baselineRefuted: r[8],
    counterEvidence: r[9],
    falsificationTrigger: r[10],
    sourceIds: r[11].map((idx) => dicts.srcs[idx] ?? '').filter((s) => s.length > 0)
  }))

export const unpackMilestones = (rows: readonly MilestoneTuple[], dicts: CognitionDicts): UnpackedMilestone[] =>
  rows.map((r) => ({
    eventId: r[0],
    date: r[1],
    epochId: r[2],
    category: r[3],
    title: r[4],
    summary: r[5],
    linkedEntityIds: r[6],
    sourceId: dicts.srcs[r[7]] ?? ''
  }))

export const unpackEcologicalCrossRef = (
  rows: readonly EcologicalCrossTuple[],
  dicts: CognitionDicts
): UnpackedEcologicalRow[] =>
  rows.map((r) => ({
    studyId: r[0],
    title: r[1],
    domainPillar: r[2],
    studyDesign: r[3],
    controlBaseline: r[4],
    sampleSizeN: r[5],
    measuredEffectPct: r[6],
    perceivedEffectPct: r[7],
    perceptionRealityGapPp: r[8],
    ciCrossesZero: r[9],
    publishedAt: r[10],
    evidenceTier: dicts.tiers[r[11]] ?? '',
    outcomeMetric: r[12],
    sourceId: dicts.srcs[r[13]] ?? ''
  }))

// --- Exact parity statistical helpers (matches packages/cli/src/cognition-analysis.ts & ring1a-analysis.ts <= 1e-6) ---

const round = (val: number, digits = 4): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

export const computeMidranks = (values: readonly number[]): number[] => {
  const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v)
  const ranks = new Array<number>(values.length).fill(0)
  let i = 0
  while (i < indexed.length) {
    let j = i
    const valI = indexed[i]?.v ?? 0
    while (j + 1 < indexed.length && (indexed[j + 1]?.v ?? 0) === valI) {
      j += 1
    }
    const avgRank = (i + j) / 2 + 1
    for (let k = i; k <= j; k += 1) {
      const targetIdx = indexed[k]?.i ?? 0
      ranks[targetIdx] = avgRank
    }
    i = j + 1
  }
  return ranks
}

export const pearsonCorrelation = (xs: readonly number[], ys: readonly number[]): number => {
  const n = Math.min(xs.length, ys.length)
  if (n < 2) return 0
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < n; i += 1) {
    sumX += xs[i] ?? 0
    sumY += ys[i] ?? 0
  }
  const meanX = sumX / n
  const meanY = sumY / n
  let num = 0
  let denX = 0
  let denY = 0
  for (let i = 0; i < n; i += 1) {
    const dx = (xs[i] ?? 0) - meanX
    const dy = (ys[i] ?? 0) - meanY
    num += dx * dy
    denX += dx * dx
    denY += dy * dy
  }
  const den = Math.sqrt(denX * denY)
  return den <= 1e-15 ? 0 : num / den
}

export const spearmanRho = (xs: readonly number[], ys: readonly number[]): number =>
  pearsonCorrelation(computeMidranks(xs), computeMidranks(ys))

export const kendallTauB = (xs: readonly number[], ys: readonly number[]): number => {
  const n = Math.min(xs.length, ys.length)
  if (n < 2) return 0
  let concordant = 0
  let discordant = 0
  let tiedX = 0
  let tiedY = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const sx = Math.sign((xs[i] ?? 0) - (xs[j] ?? 0))
      const sy = Math.sign((ys[i] ?? 0) - (ys[j] ?? 0))
      if (sx === 0 && sy === 0) continue
      if (sx === 0) {
        tiedX += 1
        continue
      }
      if (sy === 0) {
        tiedY += 1
        continue
      }
      if (sx === sy) concordant += 1
      else discordant += 1
    }
  }
  const den = Math.sqrt((concordant + discordant + tiedX) * (concordant + discordant + tiedY))
  return den <= 1e-15 ? 0 : (concordant - discordant) / den
}

const LANCZOS_COEFFS = [
  0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905,
  -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7
] as const

const logGamma = (zInput: number): number => {
  let z = zInput
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z)
  }
  z -= 1
  let x = LANCZOS_COEFFS[0]
  for (let i = 1; i < LANCZOS_COEFFS.length; i += 1) {
    x += (LANCZOS_COEFFS[i] ?? 0) / (z + i)
  }
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

const betacf = (a: number, b: number, x: number): number => {
  const fpMin = 1e-30
  const eps = 3e-12
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < fpMin) d = fpMin
  d = 1 / d
  let h = d
  for (let m = 1; m <= 200; m += 1) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < eps) break
  }
  return h
}

const regularizedIncompleteBeta = (x: number, a: number, b: number): number => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b
}

const tDistributionTwoSidedPValue = (tStat: number, df: number): number => {
  if (Number.isNaN(tStat) || df <= 0) return 1
  if (!Number.isFinite(tStat)) return 0
  const x = df / (df + tStat * tStat)
  return Math.max(0, Math.min(1, regularizedIncompleteBeta(x, df / 2, 0.5)))
}

export interface SimpleOlsStats {
  readonly n: number
  readonly slope: number
  readonly intercept: number
  readonly r2: number
  readonly rss: number
  readonly seSlope: number
  readonly tSlope: number
  readonly pSlope: number
}

export const fitSimpleOls = (xs: readonly number[], ys: readonly number[]): SimpleOlsStats | null => {
  const n = Math.min(xs.length, ys.length)
  if (n < 3) return null
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < n; i += 1) {
    sumX += xs[i] ?? 0
    sumY += ys[i] ?? 0
  }
  const meanX = sumX / n
  const meanY = sumY / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i += 1) {
    const dx = (xs[i] ?? 0) - meanX
    const dy = (ys[i] ?? 0) - meanY
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  if (sxx <= 1e-15) return null
  const slope = sxy / sxx
  const intercept = meanY - slope * meanX
  let rss = 0
  for (let i = 0; i < n; i += 1) {
    const resid = (ys[i] ?? 0) - (intercept + slope * (xs[i] ?? 0))
    rss += resid * resid
  }
  const r2 = syy > 1e-15 ? Math.max(0, 1 - rss / syy) : 1
  const seSlope = Math.sqrt(Math.max(0, rss / (n - 2)) / sxx)
  const tSlope = seSlope > 1e-15 ? slope / seSlope : Number.POSITIVE_INFINITY
  const pSlope = Number.isFinite(tSlope) ? tDistributionTwoSidedPValue(tSlope, n - 2) : 0
  return { n, slope, intercept, r2, rss, seSlope, tSlope, pSlope }
}

export interface LeaveOneOutResult {
  readonly entries: readonly { readonly droppedId: string; readonly rho: number }[]
  readonly minRho: number
  readonly maxRho: number
  readonly minDroppedId: string
  readonly maxDroppedId: string
}

export const computeLeaveOneOutSpearman = (
  ids: readonly string[],
  xs: readonly number[],
  ys: readonly number[]
): LeaveOneOutResult => {
  const n = Math.min(ids.length, xs.length, ys.length)
  const entries: { readonly droppedId: string; readonly rho: number }[] = []
  let minRho = Number.POSITIVE_INFINITY
  let maxRho = Number.NEGATIVE_INFINITY
  let minDroppedId = ''
  let maxDroppedId = ''
  for (let drop = 0; drop < n; drop += 1) {
    const subX: number[] = []
    const subY: number[] = []
    for (let i = 0; i < n; i += 1) {
      if (i === drop) continue
      subX.push(xs[i] ?? 0)
      subY.push(ys[i] ?? 0)
    }
    const rho = round(spearmanRho(subX, subY), 4)
    const droppedId = ids[drop] ?? String(drop)
    entries.push({ droppedId, rho })
    if (rho < minRho) {
      minRho = rho
      minDroppedId = droppedId
    }
    if (rho > maxRho) {
      maxRho = rho
      maxDroppedId = droppedId
    }
  }
  return {
    entries,
    minRho: Number.isFinite(minRho) ? minRho : 0,
    maxRho: Number.isFinite(maxRho) ? maxRho : 0,
    minDroppedId,
    maxDroppedId
  }
}

export interface SubsystemSubsetAnalysis {
  readonly activeSubsystems: readonly UnpackedSubsystem[]
  readonly n: number
  readonly onsetSpanOom: number
  readonly spearman: number
  readonly kendallTauB: number
  readonly pearson: number
  readonly ols1Factor: SimpleOlsStats | null
  readonly leaveOneOut: LeaveOneOutResult
  readonly polarityCounts: {
    readonly humanDominant: number
    readonly mixedTransitional: number
    readonly siliconDominant: number
  }
}

export const getOnsetLog10 = (sub: UnpackedSubsystem, bound: OnsetBound): number =>
  Math.log10(bound === 'low' ? sub.onsetLow : bound === 'high' ? sub.onsetHigh : sub.onsetMid)

export const analyzeSubsystemSubset = (
  subsystems: readonly UnpackedSubsystem[],
  bound: OnsetBound,
  droppedIds: ReadonlySet<string> = new Set(),
  classFilter: EvolutionaryClassFilter = 'all'
): SubsystemSubsetAnalysis => {
  const active = subsystems.filter(
    (s) => !droppedIds.has(s.id) && (classFilter === 'all' || s.evolutionaryClass === classFilter)
  )
  const ids = active.map((s) => s.id)
  const xs = active.map((s) => getOnsetLog10(s, bound))
  const ys = active.map((s) => s.moravecPolarityScore)
  const onsetSpanOom = xs.length >= 2 ? round(Math.max(...xs) - Math.min(...xs), 4) : 0
  return {
    activeSubsystems: active,
    n: active.length,
    onsetSpanOom,
    spearman: active.length >= 2 ? round(spearmanRho(xs, ys), 4) : 0,
    kendallTauB: active.length >= 2 ? round(kendallTauB(xs, ys), 4) : 0,
    pearson: active.length >= 2 ? round(pearsonCorrelation(xs, ys), 4) : 0,
    ols1Factor: fitSimpleOls(xs, ys),
    leaveOneOut:
      active.length >= 3
        ? computeLeaveOneOutSpearman(ids, xs, ys)
        : { entries: [], minRho: 0, maxRho: 0, minDroppedId: '', maxDroppedId: '' },
    polarityCounts: {
      humanDominant: active.filter((s) => s.moravecPolarity === 'human_dominant').length,
      mixedTransitional: active.filter((s) => s.moravecPolarity === 'mixed_transitional').length,
      siliconDominant: active.filter((s) => s.moravecPolarity === 'silicon_dominant').length
    }
  }
}

// --- Shannon Entropy & Wall-Socket PUE Energy Normalizer ---

export const BASE_SHANNON_BITS_PER_TOK = 5.5

export const scaleSiliconBitsPerSec = (baseBitsAt5_5: number, bitsPerTok: number): number =>
  round(baseBitsAt5_5 * (bitsPerTok / BASE_SHANNON_BITS_PER_TOK), 4)

export interface ScaledBitsPerJouleRow {
  readonly label: string
  readonly sourceKind: BitsPerJouleRow['sourceKind']
  readonly obsId: string
  readonly modelId: string | null
  readonly effectiveBitsPerSec: number
  readonly effectiveWatts: number
  readonly bitsPerJoule: number
  readonly caveat: string
}

export const computeWallSocketBitsPerJoule = (
  row: BitsPerJouleRow,
  bitsPerTok: number,
  pueMultiplier: number
): ScaledBitsPerJouleRow => {
  const clampedPue = Math.max(1.0, Math.min(2.5, pueMultiplier))
  if (row.sourceKind === 'human') {
    return {
      label: row.label,
      sourceKind: row.sourceKind,
      obsId: row.obsId,
      modelId: row.modelId,
      effectiveBitsPerSec: round(row.bitsPerSec, 4),
      effectiveWatts: row.watts,
      bitsPerJoule: round(row.bitsPerSec / row.watts, 4),
      caveat: row.caveat
    }
  }
  const scaledBits = scaleSiliconBitsPerSec(row.bitsPerSec, bitsPerTok)
  const effectiveWatts = round(row.watts * clampedPue, 2)
  return {
    label: row.label,
    sourceKind: row.sourceKind,
    obsId: row.obsId,
    modelId: row.modelId,
    effectiveBitsPerSec: scaledBits,
    effectiveWatts,
    bitsPerJoule: round(scaledBits / effectiveWatts, 4),
    caveat: row.caveat
  }
}

// --- Genomic Bottleneck Compression Calculator ---

export interface GenomicRatioResult {
  readonly entry: GenomicBottleneckEntry
  readonly denominatorBytes: number
  readonly denominatorLabel: string
  readonly ratioVsDenominator: number
  readonly log10Ratio: number
}

export const computeGenomicCompressionRatios = (
  entries: readonly GenomicBottleneckEntry[],
  denomKey: DnaDenomKey
): GenomicRatioResult[] => {
  const denom = DNA_DENOMINATORS[denomKey]
  return entries.map((entry) => {
    const ratio = entry.sizeBytes / denom.sizeBytes
    return {
      entry,
      denominatorBytes: denom.sizeBytes,
      denominatorLabel: denom.shortLabel,
      ratioVsDenominator: ratio,
      log10Ratio: Math.log10(Math.max(1e-9, ratio))
    }
  })
}

// --- Filters & RFC-4180 CSV Row Builders ---

export const filterSubsystems = (
  rows: readonly UnpackedSubsystem[],
  query: string,
  cls: EvolutionaryClassFilter = 'all',
  polarity = 'all'
): UnpackedSubsystem[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (cls !== 'all' && r.evolutionaryClass !== cls) return false
    if (polarity !== 'all' && r.moravecPolarity !== polarity) return false
    if (q.length === 0) return true
    return `${r.id} ${r.name} ${r.neuroanatomicalRegion} ${r.modalityDomain} ${r.closestAiAnalog}`
      .toLowerCase()
      .includes(q)
  })
}

export const filterBandwidthRows = (
  rows: readonly UnpackedBandwidthRow[],
  query: string,
  category = 'all',
  unit = 'all',
  direction = 'all'
): UnpackedBandwidthRow[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (category !== 'all' && r.channelCategory !== category) return false
    if (unit !== 'all' && r.humanUnit !== unit) return false
    if (direction !== 'all' && r.ratioDirection !== direction) return false
    if (q.length === 0) return true
    return `${r.obsId} ${r.taskOrChannelName} ${r.subsystemId ?? ''} ${r.aiModelId ?? ''} ${r.populationNotes}`
      .toLowerCase()
      .includes(q)
  })
}

export const filterForecasts = (
  rows: readonly UnpackedForecast[],
  query: string,
  horizon = 'all',
  forecaster = 'all'
): UnpackedForecast[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (horizon !== 'all' && r.horizonBucket !== horizon) return false
    if (forecaster !== 'all' && r.forecasterType !== forecaster) return false
    if (q.length === 0) return true
    return `${r.forecastId} ${r.questionText} ${r.resolutionThreshold} ${r.issuerOrgName ?? ''}`
      .toLowerCase()
      .includes(q)
  })
}

export const filterEcologicalRows = (
  rows: readonly UnpackedEcologicalRow[],
  query: string,
  pillar = 'all'
): UnpackedEcologicalRow[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (pillar !== 'all' && r.domainPillar !== pillar) return false
    if (q.length === 0) return true
    return `${r.studyId} ${r.title} ${r.domainPillar} ${r.studyDesign} ${r.outcomeMetric}`.toLowerCase().includes(q)
  })
}

export const buildSubsystemsCsvRows = (rows: readonly UnpackedSubsystem[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    id: r.id,
    name: r.name,
    evolutionary_class: r.evolutionaryClass,
    bucket: r.evolutionaryOriginBucket,
    onset_low_yr: r.onsetLow,
    onset_mid_yr: r.onsetMid,
    onset_high_yr: r.onsetHigh,
    moravec_polarity: r.moravecPolarity,
    polarity_score: r.moravecPolarityScore,
    genomic_prior: r.genomicPriorSplit,
    latency_mid_ms: r.latencyMidMs,
    effective_bits_per_sec: r.effectiveBitsPerSec,
    metabolic_power_share_pct: r.metabolicPowerSharePct,
    paired_bw_count: r.pairedBwCount,
    rct_pos: r.rctPosCount,
    rct_neg: r.rctNegCount
  }))

export const buildBandwidthCsvRows = (rows: readonly UnpackedBandwidthRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    obs_id: r.obsId,
    subsystem_id: r.subsystemId,
    channel_category: r.channelCategory,
    task_or_channel: r.taskOrChannelName,
    human_value: r.humanValue,
    unit: r.humanUnit,
    ai_model_id: r.aiModelId,
    ai_value: r.aiValue,
    silicon_to_human_ratio: r.siliconToHumanRatio,
    ratio_direction: r.ratioDirection,
    reading_hour_usd: r.readingHourUsd,
    evidence_tier: r.evidenceTier,
    source_id: r.sourceId
  }))

export const buildForecastsCsvRows = (rows: readonly UnpackedForecast[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    forecast_id: r.forecastId,
    forecaster_type: r.forecasterType,
    horizon_bucket: r.horizonBucket,
    resolution_date: r.resolutionDate,
    probability: r.probability,
    prob_low: r.probabilityLow,
    prob_high: r.probabilityHigh,
    outcome_resolved: r.outcomeResolved,
    brier_score: r.brierScore,
    log_loss: r.logLoss,
    evidence_tier: r.evidenceTier,
    source_id: r.sourceId
  }))

export const buildEcologicalCsvRows = (rows: readonly UnpackedEcologicalRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    study_id: r.studyId,
    domain_pillar: r.domainPillar,
    study_design: r.studyDesign,
    sample_size_n: r.sampleSizeN,
    measured_effect_pct: r.measuredEffectPct,
    perceived_effect_pct: r.perceivedEffectPct,
    perception_reality_gap_pp: r.perceptionRealityGapPp,
    published_at: r.publishedAt,
    evidence_tier: r.evidenceTier,
    source_id: r.sourceId
  }))
