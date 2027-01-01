import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export interface SimpleOlsResult {
  readonly n: number
  readonly slope: number
  readonly intercept: number
  readonly r2: number
  readonly rss: number
  readonly seSlope: number
  readonly tSlope: number
  readonly pSlope: number
}

export interface MultipleOlsResult {
  readonly n: number
  readonly k: number
  readonly beta: readonly number[]
  readonly se: readonly number[]
  readonly tStats: readonly number[]
  readonly pValues: readonly number[]
  readonly r2: number
  readonly adjR2: number
  readonly rss: number
}

export interface ChowBreakResult {
  readonly splitX: number
  readonly nTotal: number
  readonly nPre: number
  readonly nPost: number
  readonly pooled: SimpleOlsResult
  readonly pre: SimpleOlsResult
  readonly post: SimpleOlsResult
  readonly slopeRatio: number
  readonly fStat: number
  readonly df1: number
  readonly df2: number
  readonly pValue: number
}

export interface QuandtAndrewsCandidate {
  readonly index: number
  readonly splitX: number
  readonly label: string
  readonly fStat: number
  readonly pValue: number
  readonly bonferroniPValue: number
  readonly slopeRatio: number
  readonly preSlope: number
  readonly postSlope: number
}

export interface QuandtAndrewsResult {
  readonly nTested: number
  readonly supF: number
  readonly bonferroniUpperBoundP: number
  readonly peakBreak: QuandtAndrewsCandidate
  readonly topCandidates: readonly QuandtAndrewsCandidate[]
}

export interface CostForCapabilityRow {
  readonly eciThreshold: number
  readonly firstDate: string
  readonly firstModelId: string
  readonly firstBlendedUsdPerM: number
  readonly latestDate: string
  readonly latestModelId: string
  readonly latestBlendedUsdPerM: number
  readonly dropFactorX: number
  readonly annualizedDropFactorX: number | null
}

export interface ProliferationInputRow {
  readonly modelId: string
  readonly releaseDate: string
  readonly opennessLevel: string
  readonly licenseSpdx: string
  readonly paramsTotalB: number | null
  readonly paramsActiveB: number | null
  readonly eci: number
}

export interface ProliferationThresholdRow {
  readonly thresholdEci: number
  readonly closedDate: string | null
  readonly closedModelId: string | null
  readonly closedEci: number | null
  readonly openAnyDate: string | null
  readonly openAnyModelId: string | null
  readonly openAnyParamsTotalB: number | null
  readonly openAnyLicense: string | null
  readonly openPermissiveDate: string | null
  readonly openPermissiveModelId: string | null
  readonly consumer24GbDate: string | null
  readonly consumer24GbModelId: string | null
  readonly consumer24GbParamsTotalB: number | null
  readonly prosumer128GbDate: string | null
  readonly prosumer128GbModelId: string | null
  readonly prosumer128GbParamsTotalB: number | null
  readonly lag1AnyMonths: number | null
  readonly lag1PermissiveMonths: number | null
  readonly lag2Consumer24GbMonths: number | null
  readonly lag2Prosumer128GbMonths: number | null
  readonly totalClosedToConsumer24GbMonths: number | null
  readonly totalClosedToProsumer128GbMonths: number | null
}

const MS_PER_DAY = 86_400_000
const DAYS_PER_MONTH = 30.4375
const DAYS_PER_YEAR = 365.25

const round = (val: number, digits = 4): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

export const isoDateToDecimalYear = (iso: string): number => {
  const ms = Date.parse(`${iso}T00:00:00Z`)
  const y = Number(iso.slice(0, 4))
  const start = Date.UTC(y, 0, 1)
  const end = Date.UTC(y + 1, 0, 1)
  return y + (ms - start) / (end - start)
}

export const monthsBetween = (startIso: string, endIso: string): number =>
  (Date.parse(`${endIso}T00:00:00Z`) - Date.parse(`${startIso}T00:00:00Z`)) / (MS_PER_DAY * DAYS_PER_MONTH)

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

export const regularizedIncompleteBeta = (x: number, a: number, b: number): number => {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b
}

export const fDistributionSurvivalPValue = (fStat: number, df1: number, df2: number): number => {
  if (Number.isNaN(fStat) || df1 <= 0 || df2 <= 0) return 1
  if (fStat === Number.POSITIVE_INFINITY) return 0
  if (fStat <= 0) return 1
  const x = df2 / (df2 + df1 * fStat)
  return Math.max(0, Math.min(1, regularizedIncompleteBeta(x, df2 / 2, df1 / 2)))
}

export const tDistributionTwoSidedPValue = (tStat: number, df: number): number => {
  if (Number.isNaN(tStat) || df <= 0) return 1
  if (!Number.isFinite(tStat)) return 0
  const x = df / (df + tStat * tStat)
  return Math.max(0, Math.min(1, regularizedIncompleteBeta(x, df / 2, 0.5)))
}

export const fitSimpleOls = (xs: readonly number[], ys: readonly number[]): SimpleOlsResult | null => {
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

const invertMatrix = (matrix: readonly (readonly number[])[]): number[][] | null => {
  const k = matrix.length
  if (k === 0) return null
  const aug: number[][] = matrix.map((row, i) => [...row, ...Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))])
  for (let col = 0; col < k; col += 1) {
    let pivotRow = col
    let maxVal = Math.abs(aug[col]?.[col] ?? 0)
    for (let r = col + 1; r < k; r += 1) {
      const v = Math.abs(aug[r]?.[col] ?? 0)
      if (v > maxVal) {
        maxVal = v
        pivotRow = r
      }
    }
    if (maxVal < 1e-12) return null
    if (pivotRow !== col) {
      const tmp = aug[col]
      aug[col] = aug[pivotRow] ?? []
      aug[pivotRow] = tmp ?? []
    }
    const rowCol = aug[col] ?? []
    const pivot = rowCol[col] ?? 1
    for (let j = 0; j < 2 * k; j += 1) {
      rowCol[j] = (rowCol[j] ?? 0) / pivot
    }
    for (let r = 0; r < k; r += 1) {
      if (r === col) continue
      const targetRow = aug[r] ?? []
      const factor = targetRow[col] ?? 0
      if (factor === 0) continue
      for (let j = 0; j < 2 * k; j += 1) {
        targetRow[j] = (targetRow[j] ?? 0) - factor * (rowCol[j] ?? 0)
      }
    }
  }
  return aug.map((row) => row.slice(k))
}

export const fitMultipleOls = (X: readonly (readonly number[])[], y: readonly number[]): MultipleOlsResult | null => {
  const n = Math.min(X.length, y.length)
  const k = X[0]?.length ?? 0
  if (k === 0 || n <= k) return null
  const xtx: number[][] = Array.from({ length: k }, () => Array.from({ length: k }, () => 0))
  const xty: number[] = Array.from({ length: k }, () => 0)
  for (let i = 0; i < n; i += 1) {
    const xi = X[i] ?? []
    const yi = y[i] ?? 0
    for (let a = 0; a < k; a += 1) {
      xty[a] = (xty[a] ?? 0) + (xi[a] ?? 0) * yi
      const rowA = xtx[a] ?? []
      for (let b = 0; b < k; b += 1) {
        rowA[b] = (rowA[b] ?? 0) + (xi[a] ?? 0) * (xi[b] ?? 0)
      }
    }
  }
  const inv = invertMatrix(xtx)
  if (!inv) return null
  const beta = inv.map((row) => row.reduce((acc, v, j) => acc + v * (xty[j] ?? 0), 0))
  let meanY = 0
  for (let i = 0; i < n; i += 1) meanY += y[i] ?? 0
  meanY /= n
  let rss = 0
  let tss = 0
  for (let i = 0; i < n; i += 1) {
    const xi = X[i] ?? []
    const pred = beta.reduce((acc, b, j) => acc + b * (xi[j] ?? 0), 0)
    const resid = (y[i] ?? 0) - pred
    rss += resid * resid
    const dy = (y[i] ?? 0) - meanY
    tss += dy * dy
  }
  const df = n - k
  const sigma2 = rss / df
  const se = inv.map((row, j) => Math.sqrt(Math.max(0, sigma2 * (row[j] ?? 0))))
  const tStats = beta.map((b, j) => ((se[j] ?? 0) > 1e-15 ? b / (se[j] ?? 1) : Number.POSITIVE_INFINITY))
  const pValues = tStats.map((t) => (Number.isFinite(t) ? tDistributionTwoSidedPValue(t, df) : 0))
  const r2 = tss > 1e-15 ? Math.max(0, 1 - rss / tss) : 1
  const adjR2 = tss > 1e-15 && n > 1 ? 1 - rss / df / (tss / (n - 1)) : 1
  return { n, k, beta, se, tStats, pValues, r2, adjR2, rss }
}

export const chowStructuralBreakTest = (
  xs: readonly number[],
  ys: readonly number[],
  splitX: number
): ChowBreakResult | null => {
  const preX: number[] = []
  const preY: number[] = []
  const postX: number[] = []
  const postY: number[] = []
  for (let i = 0; i < Math.min(xs.length, ys.length); i += 1) {
    const x = xs[i] ?? 0
    const y = ys[i] ?? 0
    if (x < splitX) {
      preX.push(x)
      preY.push(y)
    } else {
      postX.push(x)
      postY.push(y)
    }
  }
  if (preX.length < 3 || postX.length < 3) return null
  const pooled = fitSimpleOls(xs, ys)
  const pre = fitSimpleOls(preX, preY)
  const post = fitSimpleOls(postX, postY)
  if (!pooled || !pre || !post) return null
  const nTotal = preX.length + postX.length
  const df1 = 2
  const df2 = nTotal - 4
  const rssCombined = pre.rss + post.rss
  const fStat = rssCombined > 1e-15 ? (pooled.rss - rssCombined) / df1 / (rssCombined / df2) : Number.POSITIVE_INFINITY
  const pValue = fDistributionSurvivalPValue(fStat, df1, df2)
  const slopeRatio = Math.abs(pre.slope) > 1e-12 ? post.slope / pre.slope : Number.POSITIVE_INFINITY
  return {
    splitX,
    nTotal,
    nPre: preX.length,
    nPost: postX.length,
    pooled,
    pre,
    post,
    slopeRatio,
    fStat,
    df1,
    df2,
    pValue
  }
}

export const quandtAndrewsSweep = (
  xs: readonly number[],
  ys: readonly number[],
  labels: readonly string[]
): QuandtAndrewsResult | null => {
  const n = Math.min(xs.length, ys.length, labels.length)
  if (n < 6) return null
  const raw: Array<{
    readonly index: number
    readonly splitX: number
    readonly label: string
    readonly brk: ChowBreakResult
  }> = []
  for (let i = 3; i <= n - 3; i += 1) {
    const splitX = xs[i]
    const label = labels[i]
    if (splitX === undefined || label === undefined) continue
    const brk = chowStructuralBreakTest(xs, ys, splitX)
    if (!brk) continue
    raw.push({ index: i, splitX, label, brk })
  }
  if (raw.length === 0) return null
  const nTested = raw.length
  const candidates: QuandtAndrewsCandidate[] = raw
    .map(({ index, splitX, label, brk }) => ({
      index,
      splitX: round(splitX, 4),
      label,
      fStat: round(brk.fStat, 2),
      pValue: brk.pValue,
      bonferroniPValue: Math.min(1, brk.pValue * nTested),
      slopeRatio: round(brk.slopeRatio, 2),
      preSlope: round(brk.pre.slope, 2),
      postSlope: round(brk.post.slope, 2)
    }))
    .sort((a, b) => b.fStat - a.fStat)
  const peak = candidates[0]
  if (!peak) return null
  return {
    nTested,
    supF: peak.fStat,
    bonferroniUpperBoundP: peak.bonferroniPValue,
    peakBreak: peak,
    topCandidates: candidates.slice(0, 5)
  }
}

const isPermissiveOpenness = (openness: string): boolean =>
  openness === 'L2_open_weights_permissive' ||
  openness === 'L3_open_weights_and_recipe' ||
  openness === 'L4_fully_open_science'

/**
 * Dual total-parameter 4-bit hardware envelopes:
 * - Consumer 24-32GB GPU: params_total_b <= 36B (Q4_K_M + KV cache headroom)
 * - Prosumer 128GB unified-memory workstation: params_total_b <= 125B
 * Sparse MoEs >= 400B total parameters are mechanically excluded even when active params are small.
 */
export const computeProliferationLags = (
  rows: readonly ProliferationInputRow[],
  thresholds: readonly number[] = [115, 120, 125, 130, 135, 140, 145, 150, 155, 160]
): readonly ProliferationThresholdRow[] => {
  const sorted = [...rows].sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || b.eci - a.eci)
  return thresholds.map((thr) => {
    const closed = sorted.find((r) => r.eci >= thr && r.opennessLevel === 'L0_closed_api') ?? null
    const openAny = sorted.find((r) => r.eci >= thr && r.opennessLevel !== 'L0_closed_api') ?? null
    const openPerm = sorted.find((r) => r.eci >= thr && isPermissiveOpenness(r.opennessLevel)) ?? null
    const consumer24 =
      sorted.find(
        (r) => r.eci >= thr && r.opennessLevel !== 'L0_closed_api' && r.paramsTotalB !== null && r.paramsTotalB <= 36
      ) ?? null
    const prosumer128 =
      sorted.find(
        (r) => r.eci >= thr && r.opennessLevel !== 'L0_closed_api' && r.paramsTotalB !== null && r.paramsTotalB <= 125
      ) ?? null

    return {
      thresholdEci: thr,
      closedDate: closed?.releaseDate ?? null,
      closedModelId: closed?.modelId ?? null,
      closedEci: closed ? round(closed.eci, 2) : null,
      openAnyDate: openAny?.releaseDate ?? null,
      openAnyModelId: openAny?.modelId ?? null,
      openAnyParamsTotalB: openAny?.paramsTotalB ?? null,
      openAnyLicense: openAny?.licenseSpdx ?? null,
      openPermissiveDate: openPerm?.releaseDate ?? null,
      openPermissiveModelId: openPerm?.modelId ?? null,
      consumer24GbDate: consumer24?.releaseDate ?? null,
      consumer24GbModelId: consumer24?.modelId ?? null,
      consumer24GbParamsTotalB: consumer24?.paramsTotalB ?? null,
      prosumer128GbDate: prosumer128?.releaseDate ?? null,
      prosumer128GbModelId: prosumer128?.modelId ?? null,
      prosumer128GbParamsTotalB: prosumer128?.paramsTotalB ?? null,
      lag1AnyMonths: closed && openAny ? round(monthsBetween(closed.releaseDate, openAny.releaseDate), 1) : null,
      lag1PermissiveMonths:
        closed && openPerm ? round(monthsBetween(closed.releaseDate, openPerm.releaseDate), 1) : null,
      lag2Consumer24GbMonths:
        openAny && consumer24 ? round(monthsBetween(openAny.releaseDate, consumer24.releaseDate), 1) : null,
      lag2Prosumer128GbMonths:
        openAny && prosumer128 ? round(monthsBetween(openAny.releaseDate, prosumer128.releaseDate), 1) : null,
      totalClosedToConsumer24GbMonths:
        closed && consumer24 ? round(monthsBetween(closed.releaseDate, consumer24.releaseDate), 1) : null,
      totalClosedToProsumer128GbMonths:
        closed && prosumer128 ? round(monthsBetween(closed.releaseDate, prosumer128.releaseDate), 1) : null
    }
  })
}

const quantile = (sorted: readonly number[], q: number): number | null => {
  if (sorted.length === 0) return null
  const pos = (sorted.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  const lo = sorted[base] ?? 0
  const hi = sorted[base + 1] ?? lo
  return lo + rest * (hi - lo)
}

export interface Ring1aAnalysisReport {
  readonly generatedAt: string
  readonly datasetTotals: {
    readonly modelsTotal: number
    readonly evalsTotal: number
    readonly compositesTotal: number
    readonly pricingPointsTotal: number
    readonly computeRecordsTotal: number
    readonly sourcesTotal: number
    readonly realWorldRctsTotal: number
  }
  readonly epochDiscontinuities: {
    readonly eciFrontierCount: number
    readonly eciFrontierFirst: { readonly date: string; readonly modelId: string; readonly eci: number } | null
    readonly eciFrontierLatest: { readonly date: string; readonly modelId: string; readonly eci: number } | null
    readonly eciFrontierBreakAtO1: ChowBreakResult | null
    readonly eciFrontierDurbinWatson: number | null
    readonly eciFrontierQuandtAndrews: QuandtAndrewsResult | null
    readonly eciQuarterlyClosedBreakAtO1: ChowBreakResult | null
    readonly eciQuarterlyClosedQuandtAndrews: QuandtAndrewsResult | null
    readonly eciLate2025To2026SlopePerYr: number | null
    readonly metrHorizons: readonly {
      readonly indexId: string
      readonly version: string
      readonly nFitted: number
      readonly doublingDays: number | null
      readonly doublingMonths: number | null
      readonly r2: number | null
      readonly preO1DoublingDays: number | null
      readonly postO1DoublingDays: number | null
      readonly chowBreak: ChowBreakResult | null
    }[]
    readonly metrHorizonsPost2022: readonly {
      readonly indexId: string
      readonly version: string
      readonly nFitted: number
      readonly doublingDays: number | null
      readonly doublingMonths: number | null
      readonly r2: number | null
      readonly preO1DoublingDays: number | null
      readonly postO1DoublingDays: number | null
      readonly chowBreak: ChowBreakResult | null
    }[]
    readonly computeFrontierByYear: readonly {
      readonly year: number
      readonly nModels: number
      readonly nWithFlops: number
      readonly flopDisclosureRatePct: number
      readonly maxFlops: number | null
      readonly maxTokensT: number | null
      readonly maxPowerMw: number | null
    }[]
    readonly frontierFlopsOomPerYear: SimpleOlsResult | null
  }
  readonly fourFactorGrowth: {
    readonly matchedEciComputeN: number
    readonly eciFlopDisclosureByYear: readonly {
      readonly year: number
      readonly nEci: number
      readonly nWithFlops: number
      readonly disclosurePct: number
    }[]
    readonly eciFlopDisclosureByOpenness: {
      readonly closedPct: number
      readonly openPct: number
    }
    readonly olsFlopsYearTtc: {
      readonly predictors: readonly string[]
      readonly fit: MultipleOlsResult | null
    }
    readonly olsFlopsTokensYear: {
      readonly predictors: readonly string[]
      readonly fit: MultipleOlsResult | null
    }
    readonly ttcEffortDeltaSummary: {
      readonly frontierMathHighVsLowPairs: number
      readonly frontierMathMedianDeltaPp: number | null
      readonly frontierMathMaxDeltaPp: number | null
      readonly gpqaHighVsLowPairs: number
      readonly gpqaMedianDeltaPp: number | null
      readonly gpqaMaxDeltaPp: number | null
      readonly terminalBench41HighToMaxDeltas: readonly {
        readonly modelId: string
        readonly bestPreMaxScore: number
        readonly bestPreMaxEffort: string
        readonly bestPreMaxCostUsd: number | null
        readonly maxScore: number
        readonly maxCostUsd: number | null
        readonly deltaPp: number
        readonly costRatio: number | null
      }[]
    }
    readonly costForConstantCapability: readonly CostForCapabilityRow[]
    readonly costForConstantCapabilityMajorCloud: readonly CostForCapabilityRow[]
  }
  readonly proliferationLag: {
    readonly thresholds: readonly ProliferationThresholdRow[]
    readonly quarterlyGapSeries: readonly {
      readonly quarter: string
      readonly closedMaxEci: number | null
      readonly openAnyMaxEci: number | null
      readonly openPermissiveMaxEci: number | null
      readonly gapAnyEci: number | null
      readonly gapPermissiveEci: number | null
    }[]
    readonly hfLicenseAudit: {
      readonly totalFlagship: number
      readonly osiPermissiveCount: number
      readonly osiPermissivePct: number
      readonly restrictedCustomCount: number
    }
  }
  readonly academicVsIndustry: {
    readonly annualShares: readonly {
      readonly year: number
      readonly pureAcademicPct: number
      readonly collabPct: number
      readonly anyAcademicPct: number
    }[]
    readonly citationAsymmetry: {
      readonly industrialFrontierMedianVelocity: number | null
      readonly openScienceL4MedianVelocity: number | null
      readonly ratioX: number | null
      readonly topCitedPapers: readonly {
        readonly sourceId: string
        readonly title: string
        readonly citationCount: number
        readonly velocityPerYr: number
      }[]
      readonly openScienceL4Papers: readonly {
        readonly sourceId: string
        readonly title: string
        readonly citationCount: number
        readonly velocityPerYr: number
      }[]
    }
  }
  readonly biologicalBaseline: {
    readonly humanReference: {
      readonly brainPowerWatts: number
      readonly childhoodLinguisticTokensLow: number
      readonly childhoodLinguisticTokensHigh: number
      readonly taskEnergy15MinKj: number
      readonly taskEnergy60MinKj: number
    }
    readonly sampleEfficiencyByYear: readonly {
      readonly year: number
      readonly maxTokensT: number
      readonly ratioVs100MTokensX: number
      readonly ratioVs1BTokensX: number
    }[]
    readonly peakTrainingPowerByYear: readonly {
      readonly year: number
      readonly maxPowerMw: number
      readonly ratioVs20WBrainX: number
    }[]
    readonly inferenceEnergyProxy: {
      readonly sourceBenchmark: string
      readonly nRuns: number
      readonly tokensMin: number | null
      readonly tokensMedian: number | null
      readonly tokensP75: number | null
      readonly tokensMax: number | null
      readonly costMedianUsd: number | null
      readonly costMaxUsd: number | null
      readonly medianRunEnergyKj: {
        readonly low01J: number | null
        readonly mid05J: number | null
        readonly high20J: number | null
      }
      readonly maxRunEnergyKj: {
        readonly low01J: number | null
        readonly mid05J: number | null
        readonly high20J: number | null
      }
      readonly medianRatioVs30MinHumanBrainX: {
        readonly low01J: number | null
        readonly mid05J: number | null
        readonly high20J: number | null
      }
      readonly maxRatioVs30MinHumanBrainX: {
        readonly low01J: number | null
        readonly mid05J: number | null
        readonly high20J: number | null
      }
    }
  }
  readonly benchmarkSaturation: {
    readonly nPopulatedBenchmarks: number
    readonly saturatedReached90: readonly {
      readonly benchmarkId: string
      readonly name: string
      readonly domain: string
      readonly introducedDate: string
      readonly targetScore: number
      readonly threshold90: number
      readonly firstCrossDate: string
      readonly firstCrossModelId: string
      readonly firstCrossScore: number
      readonly halfLifeMonths: number
    }[]
    readonly alreadySaturatedAtLaunchCount: number
    readonly medianHalfLifeMonths: number | null
    readonly medianHalfLifeMonthsExcludingLaunchSaturated: number | null
    readonly eraStratifiedMedians: readonly {
      readonly eraWindow: string
      readonly nAll: number
      readonly nPostLaunch: number
      readonly medianPostLaunchMonths: number | null
    }[]
    readonly hardestActiveHoldouts: readonly {
      readonly benchmarkId: string
      readonly name: string
      readonly domain: string
      readonly maxScore: number
      readonly maxModelId: string
      readonly humanBaseline: number | null
    }[]
  }
  readonly ecologicalValidity: {
    readonly rctCount: number
    readonly rctSummaries: readonly {
      readonly studyId: string
      readonly title: string
      readonly sampleSizeN: number | null
      readonly measuredEffectPct: number | null
      readonly perceivedEffectPct: number | null
      readonly publishedAt: string
    }[]
    readonly findingsTotal: number
  }
}

const ALL_MODELS_CTE = `
  WITH all_m AS (
    SELECT id, name, org_id, era_id, release_date, modality_class, openness_level, license_spdx,
           params_total_b, params_active_b, post_training_tags
    FROM models
    UNION ALL
    SELECT id, name, org_id, era_id, release_date, modality_class, openness_level, license_spdx,
           params_total_b, params_active_b, post_training_tags
    FROM models_tier2
  )
`

export const analyzeRing1a = (dbPath: string): Ring1aAnalysisReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const scalar = (sql: string): number => {
      const row = db.query(sql).get() as { n?: number } | null
      return Number(row?.n ?? 0)
    }

    const datasetTotals = {
      modelsTotal: scalar('SELECT COUNT(*) AS n FROM models') + scalar('SELECT COUNT(*) AS n FROM models_tier2'),
      evalsTotal: scalar('SELECT COUNT(*) AS n FROM evals'),
      compositesTotal: scalar('SELECT COUNT(*) AS n FROM composites'),
      pricingPointsTotal: scalar("SELECT COUNT(*) AS n FROM pricing_perf WHERE pricing_kind = 'llm_api_token'"),
      computeRecordsTotal: scalar('SELECT COUNT(*) AS n FROM compute'),
      sourcesTotal: scalar('SELECT COUNT(*) AS n FROM sources'),
      realWorldRctsTotal: scalar('SELECT COUNT(*) AS n FROM real_world_rcts')
    }

    // 1. ECI Frontier & Structural Break at o1 (2024-09-12)
    const eciRows = db
      .query(
        `${ALL_MODELS_CTE}
         SELECT cp.model_id AS modelId, m.release_date AS releaseDate,
                m.openness_level AS opennessLevel, m.license_spdx AS licenseSpdx,
                m.params_total_b AS paramsTotalB, m.params_active_b AS paramsActiveB,
                m.era_id AS eraId, m.post_training_tags AS postTrainingTags,
                cp.value AS eci
         FROM composites cp
         JOIN all_m m ON cp.model_id = m.id
         WHERE cp.index_id = 'epoch_eci'
         ORDER BY m.release_date ASC, cp.value DESC`
      )
      .all() as Array<ProliferationInputRow & { readonly eraId: string; readonly postTrainingTags: string | null }>

    const closedEciRows = eciRows.filter((r) => r.opennessLevel === 'L0_closed_api')
    const frontierClosed: Array<{ date: string; modelId: string; eci: number }> = []
    let runningBest = Number.NEGATIVE_INFINITY
    for (const r of closedEciRows) {
      if (r.eci > runningBest) {
        runningBest = r.eci
        frontierClosed.push({ date: r.releaseDate, modelId: r.modelId, eci: r.eci })
      }
    }

    const o1BreakYear = isoDateToDecimalYear('2024-09-12')
    const frontierXs = frontierClosed.map((f) => isoDateToDecimalYear(f.date))
    const frontierYs = frontierClosed.map((f) => f.eci)
    const eciFrontierBreakAtO1 = chowStructuralBreakTest(frontierXs, frontierYs, o1BreakYear)
    let eciFrontierDurbinWatson: number | null = null
    if (eciFrontierBreakAtO1 && frontierXs.length >= 4) {
      const preResids: number[] = []
      const postResids: number[] = []
      for (let idx = 0; idx < frontierXs.length; idx += 1) {
        const x = frontierXs[idx] ?? 0
        const y = frontierYs[idx] ?? 0
        if (x < o1BreakYear) {
          preResids.push(y - (eciFrontierBreakAtO1.pre.intercept + eciFrontierBreakAtO1.pre.slope * x))
        } else {
          postResids.push(y - (eciFrontierBreakAtO1.post.intercept + eciFrontierBreakAtO1.post.slope * x))
        }
      }
      // Compute piecewise Durbin-Watson strictly within regimes (excluding the cross-break boundary jump)
      let numDw = 0
      let denDw = 0
      for (const regime of [preResids, postResids]) {
        for (let i = 0; i < regime.length; i += 1) {
          const r = regime[i] ?? 0
          denDw += r * r
          if (i > 0) {
            const diff = r - (regime[i - 1] ?? 0)
            numDw += diff * diff
          }
        }
      }
      if (denDw > 1e-12) eciFrontierDurbinWatson = round(numDw / denDw, 3)
    }
    const eciFrontierQuandtAndrews = quandtAndrewsSweep(
      frontierXs,
      frontierYs,
      frontierClosed.map((f) => `${f.date} (${f.modelId})`)
    )

    // Quarterly max closed ECI as a non-running-max sensitivity check
    const qtrMap = new Map<string, { closed: number | null; openAny: number | null; openPerm: number | null }>()
    for (const r of eciRows) {
      const y = Number(r.releaseDate.slice(0, 4))
      const m = Number(r.releaseDate.slice(5, 7))
      const q = Math.floor((m - 1) / 3) + 1
      const key = `${y}-Q${q}`
      const cur = qtrMap.get(key) ?? { closed: null, openAny: null, openPerm: null }
      if (r.opennessLevel === 'L0_closed_api') {
        cur.closed = cur.closed === null ? r.eci : Math.max(cur.closed, r.eci)
      } else {
        cur.openAny = cur.openAny === null ? r.eci : Math.max(cur.openAny, r.eci)
        if (isPermissiveOpenness(r.opennessLevel)) {
          cur.openPerm = cur.openPerm === null ? r.eci : Math.max(cur.openPerm, r.eci)
        }
      }
      qtrMap.set(key, cur)
    }

    const quarterlyGapSeries = [...qtrMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([quarter, v]) => ({
        quarter,
        closedMaxEci: v.closed !== null ? round(v.closed, 2) : null,
        openAnyMaxEci: v.openAny !== null ? round(v.openAny, 2) : null,
        openPermissiveMaxEci: v.openPerm !== null ? round(v.openPerm, 2) : null,
        gapAnyEci: v.closed !== null && v.openAny !== null ? round(v.openAny - v.closed, 2) : null,
        gapPermissiveEci: v.closed !== null && v.openPerm !== null ? round(v.openPerm - v.closed, 2) : null
      }))

    const qtrClosedPoints = quarterlyGapSeries
      .filter((q) => q.closedMaxEci !== null)
      .map((q) => {
        const y = Number(q.quarter.slice(0, 4))
        const qNum = Number(q.quarter.slice(6))
        return { x: y + (qNum - 0.5) / 4, y: q.closedMaxEci ?? 0, label: q.quarter }
      })
    const eciQuarterlyClosedBreakAtO1 = chowStructuralBreakTest(
      qtrClosedPoints.map((p) => p.x),
      qtrClosedPoints.map((p) => p.y),
      o1BreakYear
    )
    const eciQuarterlyClosedQuandtAndrews = quandtAndrewsSweep(
      qtrClosedPoints.map((p) => p.x),
      qtrClosedPoints.map((p) => p.y),
      qtrClosedPoints.map((p) => p.label)
    )

    const lateFrontier = frontierClosed.filter((f) => f.date >= '2025-08-01')
    const lateFit = fitSimpleOls(
      lateFrontier.map((f) => isoDateToDecimalYear(f.date)),
      lateFrontier.map((f) => f.eci)
    )

    // METR Time Horizons (v1.0 & v1.1, p50 & p80)
    // Ordered on METR's official benchmark publication anchor dates (`cp.observed_at`), preserving
    // METR's documented proxy anchors (e.g. 2019-02-14 GPT-2, 2020-05-28 davinci-002, 2022-03-15 text-davinci-002).
    const metrRaw = db
      .query(
        `SELECT cp.index_id AS indexId, cp.index_version AS version, cp.model_id AS modelId,
                cp.observed_at AS anchorDate, cp.value AS minutes
         FROM composites cp
         WHERE cp.index_id IN ('metr_horizon_50', 'metr_horizon_80') AND cp.value > 0
         ORDER BY cp.observed_at ASC, cp.value DESC`
      )
      .all() as Array<{ indexId: string; version: string; modelId: string; anchorDate: string; minutes: number }>

    const fitMetrSeries = (minMinutes: number) =>
      (
        [
          ['metr_horizon_50', 'v1.0'],
          ['metr_horizon_80', 'v1.0'],
          ['metr_horizon_50', 'v1.1'],
          ['metr_horizon_80', 'v1.1']
        ] as const
      ).map(([indexId, version]) => {
        const subset = metrRaw.filter((r) => r.indexId === indexId && r.version === version && r.minutes >= minMinutes)
        // Strict running frontier on METR (matching METR's SOTA frontier regression protocol)
        const sota: Array<{ x: number; yLog2: number }> = []
        let bestMin = Number.NEGATIVE_INFINITY
        for (const r of subset) {
          if (r.minutes > bestMin) {
            bestMin = r.minutes
            sota.push({ x: isoDateToDecimalYear(r.anchorDate), yLog2: Math.log2(r.minutes) })
          }
        }
        const fit = fitSimpleOls(
          sota.map((p) => p.x),
          sota.map((p) => p.yLog2)
        )
        const chow = chowStructuralBreakTest(
          sota.map((p) => p.x),
          sota.map((p) => p.yLog2),
          o1BreakYear
        )
        const toDays = (slopeLog2PerYr: number | undefined): number | null =>
          slopeLog2PerYr && slopeLog2PerYr > 0 ? round(DAYS_PER_YEAR / slopeLog2PerYr, 1) : null
        const doublingDays = toDays(fit?.slope)
        return {
          indexId,
          version,
          nFitted: sota.length,
          doublingDays,
          doublingMonths: doublingDays !== null ? round(doublingDays / DAYS_PER_MONTH, 2) : null,
          r2: fit ? round(fit.r2, 4) : null,
          preO1DoublingDays: toDays(chow?.pre.slope),
          postO1DoublingDays: toDays(chow?.post.slope),
          chowBreak: chow
        }
      })

    // Primary series: full METR 2019-2026 frontier (>0 min, matching METR's official regression protocol)
    const metrHorizons = fitMetrSeries(0)
    // Sensitivity series: 2022-2026 frontier (>=0.5 min, excluding sub-30s extrapolated GPT-2 / davinci-002 anchors)
    const metrHorizonsPost2022 = fitMetrSeries(0.5)

    // Compute frontier by year (2017-2026) + FLOP disclosure rate (linguistic tokens exclude diffusion_media)
    const COMPUTE_AGG_CTE = `compute_agg AS (
      SELECT model_id,
             MAX(training_flops_mid) AS training_flops_mid,
             MAX(training_tokens_trillions) AS training_tokens_trillions,
             MAX(training_power_mw) AS training_power_mw
      FROM compute
      GROUP BY model_id
    )`

    const computeByYear = db
      .query(
        `${ALL_MODELS_CTE},
         ${COMPUTE_AGG_CTE}
         SELECT CAST(substr(m.release_date, 1, 4) AS INT) AS year,
                COUNT(DISTINCT m.id) AS nModels,
                COUNT(DISTINCT CASE WHEN c.training_flops_mid IS NOT NULL THEN m.id END) AS nWithFlops,
                MAX(c.training_flops_mid) AS maxFlops,
                MAX(CASE WHEN m.modality_class != 'diffusion_media' THEN c.training_tokens_trillions END) AS maxTokensT,
                MAX(c.training_power_mw) AS maxPowerMw
         FROM all_m m
         LEFT JOIN compute_agg c ON c.model_id = m.id
         WHERE CAST(substr(m.release_date, 1, 4) AS INT) BETWEEN 2017 AND 2026
         GROUP BY year
         ORDER BY year ASC`
      )
      .all() as Array<{
      year: number
      nModels: number
      nWithFlops: number
      maxFlops: number | null
      maxTokensT: number | null
      maxPowerMw: number | null
    }>

    const computeFrontierByYear = computeByYear.map((r) => ({
      year: r.year,
      nModels: r.nModels,
      nWithFlops: r.nWithFlops,
      flopDisclosureRatePct: r.nModels > 0 ? round((r.nWithFlops / r.nModels) * 100, 1) : 0,
      maxFlops: r.maxFlops,
      maxTokensT: r.maxTokensT !== null ? round(r.maxTokensT, 3) : null,
      maxPowerMw: r.maxPowerMw !== null ? round(r.maxPowerMw, 2) : null
    }))

    const flopYears = computeFrontierByYear.filter((r) => r.maxFlops !== null && r.maxFlops > 0)
    const frontierFlopsOomPerYear = fitSimpleOls(
      flopYears.map((r) => r.year),
      flopYears.map((r) => Math.log10(r.maxFlops ?? 1))
    )

    // 2. 4-Factor Growth Accounting (compute x ECI) — aggregate compute per model_id to prevent fan-out
    const matchedEciCompute = db
      .query(
        `${ALL_MODELS_CTE},
         ${COMPUTE_AGG_CTE}
         SELECT cp.model_id AS modelId, m.release_date AS releaseDate,
                m.openness_level AS opennessLevel, m.era_id AS eraId,
                m.post_training_tags AS postTrainingTags,
                cp.value AS eci,
                c.training_flops_mid AS flops,
                c.training_tokens_trillions AS tokensT
         FROM composites cp
         JOIN all_m m ON cp.model_id = m.id
         LEFT JOIN compute_agg c ON c.model_id = m.id
         WHERE cp.index_id = 'epoch_eci'`
      )
      .all() as Array<{
      modelId: string
      releaseDate: string
      opennessLevel: string
      eraId: string
      postTrainingTags: string | null
      eci: number
      flops: number | null
      tokensT: number | null
    }>

    const eciDiscMap = new Map<number, { nEci: number; nWithFlops: number }>()
    let closedEciN = 0
    let closedEciFlops = 0
    let openEciN = 0
    let openEciFlops = 0
    for (const r of matchedEciCompute) {
      const y = Number(r.releaseDate.slice(0, 4))
      const cur = eciDiscMap.get(y) ?? { nEci: 0, nWithFlops: 0 }
      cur.nEci += 1
      if (r.flops !== null) cur.nWithFlops += 1
      eciDiscMap.set(y, cur)
      if (r.opennessLevel === 'L0_closed_api') {
        closedEciN += 1
        if (r.flops !== null) closedEciFlops += 1
      } else {
        openEciN += 1
        if (r.flops !== null) openEciFlops += 1
      }
    }

    const eciFlopDisclosureByYear = [...eciDiscMap.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, v]) => ({
        year,
        nEci: v.nEci,
        nWithFlops: v.nWithFlops,
        disclosurePct: v.nEci > 0 ? round((v.nWithFlops / v.nEci) * 100, 1) : 0
      }))

    const withFlopsRows = matchedEciCompute.filter((r) => r.flops !== null && r.flops > 0)
    const olsFlopsYearTtc = fitMultipleOls(
      withFlopsRows.map((r) => {
        const decYr = isoDateToDecimalYear(r.releaseDate) - 2023
        const tags = r.postTrainingTags ?? ''
        const isTtc = tags.includes('rlvr_grpo') || tags.includes('ttc') || r.releaseDate >= '2024-09-12' ? 1 : 0
        return [1, Math.log10(r.flops ?? 1) - 25, decYr, isTtc]
      }),
      withFlopsRows.map((r) => r.eci)
    )

    const withFlopsTokensRows = withFlopsRows.filter((r) => r.tokensT !== null && r.tokensT > 0)
    const olsFlopsTokensYear = fitMultipleOls(
      withFlopsTokensRows.map((r) => [
        1,
        Math.log10(r.flops ?? 1) - 25,
        Math.log10(r.tokensT ?? 1),
        isoDateToDecimalYear(r.releaseDate) - 2023
      ]),
      withFlopsTokensRows.map((r) => r.eci)
    )

    // Within-model TTC effort deltas using orthogonal reasoning_effort (low vs max-of-high/xhigh/max)
    const computeHighVsLowDeltas = (benchmarkId: string): number[] => {
      const rows = db
        .query(
          `SELECT model_id AS modelId, benchmark_version AS benchmarkVersion,
                  harness_name AS harnessName, reasoning_effort AS effort,
                  elicitation_mode AS mode, score
           FROM evals
           WHERE benchmark_id = ?`
        )
        .all(benchmarkId) as Array<{
        modelId: string
        benchmarkVersion: string
        harnessName: string
        effort: string | null
        mode: string
        score: number
      }>
      const grouped = new Map<string, { low: number | null; high: number | null }>()
      for (const r of rows) {
        const key = `${r.modelId}::${r.benchmarkVersion}::${r.harnessName}`
        const cur = grouped.get(key) ?? { low: null, high: null }
        const isLow = r.effort === 'low' || r.mode === 'ttc_low'
        const isHigh =
          r.effort === 'high' ||
          r.effort === 'xhigh' ||
          r.effort === 'max' ||
          r.mode === 'ttc_high' ||
          r.mode === 'ttc_max'
        if (isLow) cur.low = cur.low === null ? r.score : Math.min(cur.low, r.score)
        if (isHigh) cur.high = cur.high === null ? r.score : Math.max(cur.high, r.score)
        grouped.set(key, cur)
      }
      const deltas: number[] = []
      for (const { low, high } of grouped.values()) {
        if (low !== null && high !== null) deltas.push(high - low)
      }
      return deltas.sort((a, b) => a - b)
    }

    const fmDeltasSorted = computeHighVsLowDeltas('bench/frontiermath')
    const gpqaDeltasSorted = computeHighVsLowDeltas('bench/gpqa-diamond')

    const tb41Rows = db
      .query(
        `SELECT model_id AS modelId, reasoning_effort AS effort, score,
                inference_cost_usd_per_task AS costUsd
         FROM evals
         WHERE benchmark_id = 'bench/terminal-bench'
           AND benchmark_version = '4.1'
           AND reasoning_effort IS NOT NULL`
      )
      .all() as Array<{ modelId: string; effort: string; score: number; costUsd: number | null }>

    const tb41ByModel = new Map<string, Array<{ effort: string; score: number; costUsd: number | null }>>()
    for (const r of tb41Rows) {
      const list = tb41ByModel.get(r.modelId) ?? []
      list.push({ effort: r.effort, score: r.score, costUsd: r.costUsd })
      tb41ByModel.set(r.modelId, list)
    }

    const terminalBench41HighToMaxDeltas: Ring1aAnalysisReport['fourFactorGrowth']['ttcEffortDeltaSummary']['terminalBench41HighToMaxDeltas'][number][] =
      []
    for (const [modelId, entries] of tb41ByModel.entries()) {
      const maxEntry = entries.find((e) => e.effort === 'max')
      const preMax = entries
        .filter((e) => e.effort === 'high' || e.effort === 'xhigh')
        .sort((a, b) => b.score - a.score)[0]
      if (!maxEntry || !preMax) continue
      terminalBench41HighToMaxDeltas.push({
        modelId,
        bestPreMaxScore: round(preMax.score, 2),
        bestPreMaxEffort: preMax.effort,
        bestPreMaxCostUsd: preMax.costUsd !== null ? round(preMax.costUsd, 2) : null,
        maxScore: round(maxEntry.score, 2),
        maxCostUsd: maxEntry.costUsd !== null ? round(maxEntry.costUsd, 2) : null,
        deltaPp: round(maxEntry.score - preMax.score, 2),
        costRatio: preMax.costUsd && maxEntry.costUsd ? round(maxEntry.costUsd / preMax.costUsd, 2) : null
      })
    }
    terminalBench41HighToMaxDeltas.sort((a, b) => a.modelId.localeCompare(b.modelId))

    // Dual-Scope Cost-for-Constant-Capability Deflation (All-Host Live Floor vs Major-Cloud / First-Party Floor)
    const queryPriceEciRows = (majorCloudOnly: boolean) =>
      db
        .query(
          `SELECT p.observed_at AS observedAt, p.model_id AS modelId,
                  MIN(p.blended_3to1_usd) AS minBlendedUsd,
                  cp.value AS eci
           FROM pricing_perf p
           JOIN composites cp ON cp.model_id = p.model_id AND cp.index_id = 'epoch_eci'
           WHERE p.pricing_kind = 'llm_api_token' AND p.blended_3to1_usd IS NOT NULL AND p.blended_3to1_usd > 0 AND p.is_dynamic_sentinel = 0
             ${majorCloudOnly ? "AND (p.provider_host LIKE 'litellm:%' OR p.provider_host LIKE 'models-dev:%')" : ''}
           GROUP BY p.observed_at, p.model_id, cp.value
           ORDER BY p.observed_at ASC, minBlendedUsd ASC`
        )
        .all() as Array<{ observedAt: string; modelId: string; minBlendedUsd: number; eci: number }>

    const buildCostDeflationSeries = (
      rows: readonly { observedAt: string; modelId: string; minBlendedUsd: number; eci: number }[]
    ): CostForCapabilityRow[] => {
      const out: CostForCapabilityRow[] = []
      for (const thr of [120, 130, 140, 150, 160]) {
        const eligible = rows.filter((r) => r.eci >= thr)
        if (eligible.length === 0) continue
        const dates = [...new Set(eligible.map((r) => r.observedAt))].sort()
        const firstDate = dates[0] ?? ''
        const latestDate = dates[dates.length - 1] ?? ''
        const firstBest = eligible
          .filter((r) => r.observedAt === firstDate)
          .sort((a, b) => a.minBlendedUsd - b.minBlendedUsd)[0]
        const latestBest = eligible
          .filter((r) => r.observedAt === latestDate)
          .sort((a, b) => a.minBlendedUsd - b.minBlendedUsd)[0]
        if (!firstBest || !latestBest) continue
        const drop = firstBest.minBlendedUsd / latestBest.minBlendedUsd
        const yearsElapsed = monthsBetween(firstDate, latestDate) / 12
        out.push({
          eciThreshold: thr,
          firstDate,
          firstModelId: firstBest.modelId,
          firstBlendedUsdPerM: round(firstBest.minBlendedUsd, 4),
          latestDate,
          latestModelId: latestBest.modelId,
          latestBlendedUsdPerM: round(latestBest.minBlendedUsd, 4),
          dropFactorX: round(drop, 1),
          annualizedDropFactorX: yearsElapsed >= 0.9 ? round(drop ** (1 / yearsElapsed), 2) : null
        })
      }
      return out
    }

    const costForConstantCapability = buildCostDeflationSeries(queryPriceEciRows(false))
    const costForConstantCapabilityMajorCloud = buildCostDeflationSeries(queryPriceEciRows(true))

    // 3. 3-Stage Proliferation Lag + HF License Audit
    const thresholds = computeProliferationLags(eciRows)
    const hfCardRows = db
      .query(
        `SELECT storage_mode AS storageMode, COUNT(*) AS n
         FROM sources
         WHERE source_id LIKE 'src-hf-card-%'
         GROUP BY storage_mode`
      )
      .all() as Array<{ storageMode: string; n: number }>
    const osiPermissiveCount = hfCardRows.find((r) => r.storageMode === 'full_markdown_snapshot')?.n ?? 0
    const restrictedCustomCount = hfCardRows.find((r) => r.storageMode === 'structured_digest_only')?.n ?? 0
    const totalFlagship = osiPermissiveCount + restrictedCustomCount

    // 4. Academic vs. Industry & OpenAlex Citation Velocity Asymmetry
    const metascienceRows = db
      .query(
        `SELECT year,
                academic_share_of_frontier_ai_pct AS pureAcademicPct,
                industry_academic_collab_share_pct AS collabPct
         FROM metascience_tfp
         WHERE country_iso2 = 'GLOBAL' AND academic_share_of_frontier_ai_pct IS NOT NULL
         ORDER BY year ASC`
      )
      .all() as Array<{ year: number; pureAcademicPct: number; collabPct: number }>
    const annualShares = metascienceRows.map((r) => ({
      year: r.year,
      pureAcademicPct: round(r.pureAcademicPct, 2),
      collabPct: round(r.collabPct, 2),
      anyAcademicPct: round(r.pureAcademicPct + r.collabPct, 2)
    }))

    const citedSources = db
      .query(
        `SELECT source_id AS sourceId, title, citation_count AS citationCount,
                citation_velocity_per_yr AS velocityPerYr
         FROM sources
         WHERE citation_count IS NOT NULL AND citation_velocity_per_yr IS NOT NULL
         ORDER BY citation_velocity_per_yr DESC`
      )
      .all() as Array<{ sourceId: string; title: string; citationCount: number; velocityPerYr: number }>

    const INDUSTRIAL_MODEL_SOURCE_IDS = new Set([
      'src-arxiv-2005-14165',
      'src-arxiv-2302-13971',
      'src-arxiv-2303-08774',
      'src-arxiv-2407-21783',
      'src-arxiv-2412-15115',
      'src-arxiv-2412-19437',
      'src-arxiv-2501-12948',
      'src-arxiv-2505-09388'
    ])
    const OPEN_SCIENCE_L4_SOURCE_IDS = new Set(['src-arxiv-2304-01373', 'src-arxiv-2402-00838', 'src-arxiv-2501-00656'])
    const indVels = citedSources
      .filter((s) => INDUSTRIAL_MODEL_SOURCE_IDS.has(s.sourceId))
      .map((s) => s.velocityPerYr)
      .sort((a, b) => a - b)
    const l4Vels = citedSources
      .filter((s) => OPEN_SCIENCE_L4_SOURCE_IDS.has(s.sourceId))
      .map((s) => s.velocityPerYr)
      .sort((a, b) => a - b)
    const indMed = quantile(indVels, 0.5)
    const l4Med = quantile(l4Vels, 0.5)

    // 5. Biological Efficiency Baseline (~20W / 100M-1B linguistic words)
    const HUMAN_POWER_MW = 20e-6 // 20 Watts = 2e-5 MW
    const HUMAN_30MIN_KJ = (20 * 1800) / 1000 // 36 kJ
    const sampleEfficiencyByYear = computeFrontierByYear
      .filter((r) => r.maxTokensT !== null && r.maxTokensT > 0)
      .map((r) => ({
        year: r.year,
        maxTokensT: r.maxTokensT ?? 0,
        ratioVs100MTokensX: round((r.maxTokensT ?? 0) / 0.0001, 0),
        ratioVs1BTokensX: round((r.maxTokensT ?? 0) / 0.001, 0)
      }))

    const peakTrainingPowerByYear = computeFrontierByYear
      .filter((r) => r.maxPowerMw !== null && r.maxPowerMw > 0)
      .map((r) => ({
        year: r.year,
        maxPowerMw: r.maxPowerMw ?? 0,
        ratioVs20WBrainX: round((r.maxPowerMw ?? 0) / HUMAN_POWER_MW, 0)
      }))

    const tbTokenRows = db
      .query(
        `SELECT inference_tokens_per_task AS tokens, inference_cost_usd_per_task AS costUsd
         FROM evals
         WHERE benchmark_id = 'bench/terminal-bench' AND inference_tokens_per_task IS NOT NULL`
      )
      .all() as Array<{ tokens: number; costUsd: number | null }>
    const tbTokensSorted = tbTokenRows.map((r) => r.tokens).sort((a, b) => a - b)
    const tbCostsSorted = tbTokenRows
      .map((r) => r.costUsd)
      .filter((v): v is number => v !== null)
      .sort((a, b) => a - b)
    const medTok = quantile(tbTokensSorted, 0.5)
    const p75Tok = quantile(tbTokensSorted, 0.75)
    const minTok = tbTokensSorted[0] ?? null
    const maxTok = tbTokensSorted[tbTokensSorted.length - 1] ?? null

    const tokToKj = (tok: number | null, jPerTok: number): number | null =>
      tok !== null ? round((tok * jPerTok) / 1000, 1) : null
    const ratioHuman = (kj: number | null): number | null => (kj !== null ? round(kj / HUMAN_30MIN_KJ, 1) : null)

    const medLowKj = tokToKj(medTok, 0.1)
    const medMidKj = tokToKj(medTok, 0.5)
    const medHighKj = tokToKj(medTok, 2.0)
    const maxLowKj = tokToKj(maxTok, 0.1)
    const maxMidKj = tokToKj(maxTok, 0.5)
    const maxHighKj = tokToKj(maxTok, 2.0)

    // 6. Benchmark Saturation Half-Life
    const benchRows = db
      .query(
        `SELECT id, name, domain, introduced_date AS introducedDate,
                scale_max AS scaleMax, human_baseline AS humanBaseline,
                saturation_status AS saturationStatus
         FROM benchmarks`
      )
      .all() as Array<{
      id: string
      name: string
      domain: string
      introducedDate: string
      scaleMax: number | null
      humanBaseline: number | null
      saturationStatus: string
    }>

    const evalsByBench = db
      .query(
        `${ALL_MODELS_CTE}
         SELECT e.benchmark_id AS benchmarkId, e.benchmark_version AS benchmarkVersion,
                e.harness_version AS harnessVersion, e.source_type AS sourceType,
                e.model_id AS modelId, e.observed_at AS observedAt,
                m.release_date AS modelReleaseDate, e.score
         FROM evals e
         JOIN all_m m ON m.id = e.model_id
         ORDER BY e.benchmark_id ASC, m.release_date ASC, e.observed_at ASC, e.score DESC`
      )
      .all() as Array<{
      benchmarkId: string
      benchmarkVersion: string
      harnessVersion: string | null
      sourceType: string
      modelId: string
      observedAt: string
      modelReleaseDate: string
      score: number
    }>

    const groupedEvals = new Map<
      string,
      Array<{ modelId: string; observedAt: string; modelReleaseDate: string; score: number }>
    >()
    for (const e of evalsByBench) {
      // Guard multi-split benchmarks so easier sub-splits never trigger false saturation
      if (e.benchmarkId === 'bench/paperbench' && e.benchmarkVersion !== 'full') continue
      if (e.benchmarkId === 'bench/rsi-bench' && e.benchmarkVersion !== 'frontierrsi-overall') continue
      if (e.benchmarkId === 'bench/workarena' && e.benchmarkVersion !== 'l3') continue
      if (
        e.benchmarkId === 'bench/tau-bench' &&
        (e.benchmarkVersion !== 'pass4' || !(e.harnessVersion ?? '').includes('|1.0.1'))
      ) {
        continue
      }
      if (
        e.benchmarkId === 'bench/osworld-verified' &&
        (e.sourceType === 'self_reported' || (e.harnessVersion ?? '').includes('multi-rollout'))
      ) {
        continue
      }
      const arr = groupedEvals.get(e.benchmarkId) ?? []
      arr.push({
        modelId: e.modelId,
        observedAt: e.observedAt,
        modelReleaseDate: e.modelReleaseDate,
        score: e.score
      })
      groupedEvals.set(e.benchmarkId, arr)
    }

    const saturatedReached90: Ring1aAnalysisReport['benchmarkSaturation']['saturatedReached90'][number][] = []
    const activePeaks: Ring1aAnalysisReport['benchmarkSaturation']['hardestActiveHoldouts'][number][] = []

    for (const b of benchRows) {
      const evs = groupedEvals.get(b.id)
      const firstEv = evs?.[0]
      if (!evs || !firstEv) continue
      const target = b.humanBaseline !== null && b.humanBaseline > 0 ? b.humanBaseline : b.scaleMax === 100 ? 100 : null
      const peak = evs.reduce((best, cur) => (cur.score > best.score ? cur : best), firstEv)
      if (target !== null) {
        const threshold90 = target * 0.9
        // Use capability arrival date = max(benchmark.introducedDate, min(modelReleaseDate, observedAt))
        // so retroactive 2025-2026 harness runs on older models never inflate pre-2024 saturation half-lives.
        const datedEvs = evs
          .map((e) => {
            const capDate = e.modelReleaseDate.localeCompare(e.observedAt) <= 0 ? e.modelReleaseDate : e.observedAt
            const crossDate = capDate.localeCompare(b.introducedDate) >= 0 ? capDate : b.introducedDate
            return { ...e, crossDate }
          })
          .sort((a, c) => a.crossDate.localeCompare(c.crossDate) || c.score - a.score)
        const cross = datedEvs.find((e) => e.score >= threshold90)
        if (cross) {
          saturatedReached90.push({
            benchmarkId: b.id,
            name: b.name,
            domain: b.domain,
            introducedDate: b.introducedDate,
            targetScore: round(target, 2),
            threshold90: round(threshold90, 2),
            firstCrossDate: cross.crossDate,
            firstCrossModelId: cross.modelId,
            firstCrossScore: round(cross.score, 2),
            halfLifeMonths: round(monthsBetween(b.introducedDate, cross.crossDate), 1)
          })
        } else if (b.saturationStatus === 'active' && peak.score < 65) {
          activePeaks.push({
            benchmarkId: b.id,
            name: b.name,
            domain: b.domain,
            maxScore: round(peak.score, 2),
            maxModelId: peak.modelId,
            humanBaseline: b.humanBaseline
          })
        }
      }
    }
    saturatedReached90.sort((a, b) => a.halfLifeMonths - b.halfLifeMonths)
    activePeaks.sort((a, b) => a.maxScore - b.maxScore)
    const halfLivesSorted = saturatedReached90.map((s) => s.halfLifeMonths).sort((a, b) => a - b)
    const postLaunchHalfLives = saturatedReached90
      .filter((s) => s.halfLifeMonths > 1.0)
      .map((s) => s.halfLifeMonths)
      .sort((a, b) => a - b)
    const alreadySaturatedAtLaunchCount = saturatedReached90.length - postLaunchHalfLives.length
    const eraWindows = [
      { label: '2018-2022', minYear: 2018, maxYear: 2022 },
      { label: '2023-2024', minYear: 2023, maxYear: 2024 },
      { label: '2025-2026', minYear: 2025, maxYear: 2026 }
    ] as const
    const eraStratifiedMedians = eraWindows.map((w) => {
      const inEra = saturatedReached90.filter((s) => {
        const y = Number(s.introducedDate.slice(0, 4))
        return y >= w.minYear && y <= w.maxYear
      })
      const post = inEra
        .filter((s) => s.halfLifeMonths > 1.0)
        .map((s) => s.halfLifeMonths)
        .sort((a, b) => a - b)
      return {
        eraWindow: w.label,
        nAll: inEra.length,
        nPostLaunch: post.length,
        medianPostLaunchMonths: post.length > 0 ? round(quantile(post, 0.5) ?? 0, 1) : null
      }
    })

    // 7. Ecological Validity & Synthesis Summary
    const rctSummaries = db
      .query(
        `SELECT study_id AS studyId, title, sample_size_n AS sampleSizeN,
                measured_effect_pct AS measuredEffectPct, perceived_effect_pct AS perceivedEffectPct,
                published_at AS publishedAt
         FROM real_world_rcts
         ORDER BY published_at ASC`
      )
      .all() as Array<{
      studyId: string
      title: string
      sampleSizeN: number | null
      measuredEffectPct: number | null
      perceivedEffectPct: number | null
      publishedAt: string
    }>

    return {
      generatedAt: new Date().toISOString(),
      datasetTotals,
      epochDiscontinuities: {
        eciFrontierCount: frontierClosed.length,
        eciFrontierFirst: frontierClosed[0] ?? null,
        eciFrontierLatest: frontierClosed[frontierClosed.length - 1] ?? null,
        eciFrontierBreakAtO1,
        eciFrontierDurbinWatson,
        eciFrontierQuandtAndrews,
        eciQuarterlyClosedBreakAtO1,
        eciQuarterlyClosedQuandtAndrews,
        eciLate2025To2026SlopePerYr: lateFit ? round(lateFit.slope, 2) : null,
        metrHorizons,
        metrHorizonsPost2022,
        computeFrontierByYear,
        frontierFlopsOomPerYear
      },
      fourFactorGrowth: {
        matchedEciComputeN: withFlopsRows.length,
        eciFlopDisclosureByYear,
        eciFlopDisclosureByOpenness: {
          closedPct: closedEciN > 0 ? round((closedEciFlops / closedEciN) * 100, 1) : 0,
          openPct: openEciN > 0 ? round((openEciFlops / openEciN) * 100, 1) : 0
        },
        olsFlopsYearTtc: {
          predictors: ['intercept', 'log10_flops_centered25', 'release_year_minus2023', 'is_epoch4_ttc'],
          fit: olsFlopsYearTtc
        },
        olsFlopsTokensYear: {
          predictors: ['intercept', 'log10_flops_centered25', 'log10_tokens_trillions', 'release_year_minus2023'],
          fit: olsFlopsTokensYear
        },
        ttcEffortDeltaSummary: {
          frontierMathHighVsLowPairs: fmDeltasSorted.length,
          frontierMathMedianDeltaPp: fmDeltasSorted.length > 0 ? round(quantile(fmDeltasSorted, 0.5) ?? 0, 2) : null,
          frontierMathMaxDeltaPp:
            fmDeltasSorted.length > 0 ? round(fmDeltasSorted[fmDeltasSorted.length - 1] ?? 0, 2) : null,
          gpqaHighVsLowPairs: gpqaDeltasSorted.length,
          gpqaMedianDeltaPp: gpqaDeltasSorted.length > 0 ? round(quantile(gpqaDeltasSorted, 0.5) ?? 0, 2) : null,
          gpqaMaxDeltaPp:
            gpqaDeltasSorted.length > 0 ? round(gpqaDeltasSorted[gpqaDeltasSorted.length - 1] ?? 0, 2) : null,
          terminalBench41HighToMaxDeltas
        },
        costForConstantCapability,
        costForConstantCapabilityMajorCloud
      },
      proliferationLag: {
        thresholds,
        quarterlyGapSeries,
        hfLicenseAudit: {
          totalFlagship,
          osiPermissiveCount,
          osiPermissivePct: totalFlagship > 0 ? round((osiPermissiveCount / totalFlagship) * 100, 1) : 0,
          restrictedCustomCount
        }
      },
      academicVsIndustry: {
        annualShares,
        citationAsymmetry: {
          industrialFrontierMedianVelocity: indMed !== null ? round(indMed, 1) : null,
          openScienceL4MedianVelocity: l4Med !== null ? round(l4Med, 1) : null,
          ratioX: indMed !== null && l4Med !== null && l4Med > 0 ? round(indMed / l4Med, 1) : null,
          topCitedPapers: citedSources.slice(0, 8),
          openScienceL4Papers: citedSources.filter((s) => OPEN_SCIENCE_L4_SOURCE_IDS.has(s.sourceId))
        }
      },
      biologicalBaseline: {
        humanReference: {
          brainPowerWatts: 20,
          childhoodLinguisticTokensLow: 100_000_000,
          childhoodLinguisticTokensHigh: 1_000_000_000,
          taskEnergy15MinKj: 18,
          taskEnergy60MinKj: 72
        },
        sampleEfficiencyByYear,
        peakTrainingPowerByYear,
        inferenceEnergyProxy: {
          sourceBenchmark: 'bench/terminal-bench',
          nRuns: tbTokenRows.length,
          tokensMin: minTok,
          tokensMedian: medTok !== null ? Math.round(medTok) : null,
          tokensP75: p75Tok !== null ? Math.round(p75Tok) : null,
          tokensMax: maxTok,
          costMedianUsd: tbCostsSorted.length > 0 ? round(quantile(tbCostsSorted, 0.5) ?? 0, 2) : null,
          costMaxUsd: tbCostsSorted.length > 0 ? round(tbCostsSorted[tbCostsSorted.length - 1] ?? 0, 2) : null,
          medianRunEnergyKj: { low01J: medLowKj, mid05J: medMidKj, high20J: medHighKj },
          maxRunEnergyKj: { low01J: maxLowKj, mid05J: maxMidKj, high20J: maxHighKj },
          medianRatioVs30MinHumanBrainX: {
            low01J: ratioHuman(medLowKj),
            mid05J: ratioHuman(medMidKj),
            high20J: ratioHuman(medHighKj)
          },
          maxRatioVs30MinHumanBrainX: {
            low01J: ratioHuman(maxLowKj),
            mid05J: ratioHuman(maxMidKj),
            high20J: ratioHuman(maxHighKj)
          }
        }
      },
      benchmarkSaturation: {
        nPopulatedBenchmarks: groupedEvals.size,
        saturatedReached90,
        alreadySaturatedAtLaunchCount,
        medianHalfLifeMonths: halfLivesSorted.length > 0 ? round(quantile(halfLivesSorted, 0.5) ?? 0, 1) : null,
        medianHalfLifeMonthsExcludingLaunchSaturated:
          postLaunchHalfLives.length > 0 ? round(quantile(postLaunchHalfLives, 0.5) ?? 0, 1) : null,
        eraStratifiedMedians,
        hardestActiveHoldouts: activePeaks.slice(0, 15)
      },
      ecologicalValidity: {
        rctCount: rctSummaries.length,
        rctSummaries,
        findingsTotal: scalar('SELECT COUNT(*) AS n FROM synthesis_findings')
      }
    }
  } finally {
    db.close()
  }
}
