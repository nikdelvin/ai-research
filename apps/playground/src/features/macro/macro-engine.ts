import type {
  AntitrustTuple,
  ChinaSpofTuple,
  ChipQuarterTuple,
  DcLoadTuple,
  DcTuple,
  DealTuple,
  DefHistoryTuple,
  DemandScorecardTuple,
  DemoProjTuple,
  EiaPriceTuple,
  GeoDisasterTuple,
  GpuSpotTuple,
  GridQueueTuple,
  LongDureeEntityTuple,
  MacroDicts,
  MacroPayload,
  MacroSeriesTuple,
  MetaSeriesTuple,
  PatienceEventTuple,
  SbcAnnualTuple,
  ShillerTuple,
  SovHistoryTuple,
  SpofNodeTuple,
  ZoningTuple
} from '@data/builders/macro'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

export interface DcRow {
  readonly facilityId: string
  readonly name: string
  readonly owner: string
  readonly country: string
  readonly region: string
  readonly status: string
  readonly currentItMw: number | null
  readonly currentFacilityMw: number | null
  readonly plannedFacilityMw: number | null
  readonly capexUsdB: number | null
  readonly zoningFriction: boolean
  readonly sourceId: string
}

export interface GridQueueRow {
  readonly region: string
  readonly country: string
  readonly metric: string
  readonly period: string
  readonly value: number
  readonly unit: string
  readonly ratio: number | null
  readonly sourceId: string
}

export interface DcLoadRow {
  readonly seriesGroup: string
  readonly period: string
  readonly twh: number | null
  readonly sharePct: number | null
}

export interface EiaPriceRow {
  readonly region: string
  readonly period: string
  readonly indCkwh: number | null
  readonly comCkwh: number | null
  readonly resCkwh: number | null
}

export interface ZoningRow {
  readonly eventId: string
  readonly date: string
  readonly country: string
  readonly jurisdiction: string
  readonly domain: string
  readonly direction: string
  readonly capacityMw: number | null
  readonly usdM: number | null
  readonly summary: string
  readonly sourceId: string
}

export interface ChipQuarterRow {
  readonly quarter: string
  readonly vendors: number
  readonly complete: boolean
  readonly cumH100eM: number | null
  readonly qH100eM: number | null
  readonly cumPowerGw: number | null
  readonly cumCapexUsdB: number | null
  readonly nvidiaSharePct: number | null
  readonly chinaCumH100eM: number | null
}

export interface SpofNodeRow {
  readonly id: string
  readonly name: string
  readonly category: string
  readonly subsystem: string
  readonly dominantGeo: string
  readonly concPct: number | null
  readonly dagDepth: number
  readonly directUp: number
  readonly transAnc: number
  readonly directDown: number
  readonly transDesc: number
  readonly ltLow: number | null
  readonly ltMid: number | null
  readonly ltHigh: number | null
  readonly haltLow: number | null
  readonly haltMid: number | null
  readonly haltHigh: number | null
  readonly kineticRisk: string
  readonly naturalRisk: string
  readonly geoEvents: number
  readonly disasterEvents: number
}

export interface GeoDisasterRow {
  readonly eventId: string
  readonly kind: 'export_control' | 'disaster'
  readonly date: string
  readonly country: string
  readonly jurisdiction: string
  readonly category: string
  readonly direction: string
  readonly chokepointCount: number
  readonly usdM: number | null
  readonly summary: string
  readonly sourceId: string
}

export interface DealRow {
  readonly dealId: string
  readonly name: string
  readonly dealType: string
  readonly status: string
  readonly sponsor: string
  readonly counterparties: string
  readonly announcedDate: string
  readonly tier: string
  readonly principalUsdB: number | null
  readonly onBsUsdB: number | null
  readonly offBsUsdB: number | null
  readonly includeInNetPool: boolean
  readonly netOffBsUsdB: number | null
  readonly govWorkaround: string
  readonly hsrNotified: boolean | null
  readonly insiderRetentionPct: number | null
  readonly sourceId: string
}

export interface GpuSpotRow {
  readonly kind: 'cloud_rental' | 'secondary_hardware'
  readonly host: string
  readonly observedAt: string
  readonly generation: string
  readonly tier: string
  readonly hourlyUsd: number | null
  readonly secondaryUsd: number | null
  readonly usdPerH100eHr: number | null
  readonly sourceId: string
}

export interface SbcAnnualRow {
  readonly org: string
  readonly fiscalPeriod: string
  readonly revUsdB: number | null
  readonly ocfUsdB: number | null
  readonly capexUsdB: number | null
  readonly fcfUsdB: number | null
  readonly sbcUsdB: number | null
  readonly buybacksUsdB: number | null
  readonly sbcAdjFcfUsdB: number | null
  readonly sourceId: string
}

export interface AntitrustRow {
  readonly eventId: string
  readonly date: string
  readonly country: string
  readonly jurisdiction: string
  readonly direction: string
  readonly posture: string
  readonly usdM: number | null
  readonly summary: string
  readonly sourceId: string
}

export interface PatienceEventRow {
  readonly org: string
  readonly period: string
  readonly fiscalPeriod: string
  readonly direction: string
  readonly r1dPct: number | null
  readonly r5dPct: number | null
  readonly trailingPe: number | null
  readonly sourceId: string
}

export interface ShillerRow {
  readonly period: string
  readonly cape: number | null
  readonly trCape: number | null
  readonly ecyPct: number | null
  readonly hyOasBps: number | null
  readonly igOasBps: number | null
  readonly real10yPct: number | null
}

export interface MacroSeriesRow {
  readonly period: string
  readonly ictPctGdp: number | null
  readonly compPlusDcPctGdp: number | null
  readonly coePctGdp: number | null
  readonly coePctGdi: number | null
  readonly blsLaborIdx: number | null
}

export interface DemandScorecardRow {
  readonly id: string
  readonly dimension: string
  readonly name: string
  readonly basePeriod: string
  readonly baseValue: number | null
  readonly latestPeriod: string
  readonly latestValue: number | null
  readonly deltaValue: number | null
  readonly unit: string
  readonly alignment: string
  readonly sourceId: string
}

export interface LongDureeEntityRow {
  readonly country: string
  readonly bloc: string
  readonly debt1999: number | null
  readonly debt2026: number | null
  readonly rMinusG2026: number | null
  readonly headroom2026: number | null
  readonly jstCrises: number | null
  readonly wa2040: number | null
  readonly wa2050: number | null
  readonly oadr2025: number | null
  readonly oadr2040: number | null
  readonly oadr2050: number | null
  readonly oecdNarrow2024: number | null
  readonly oecdPlusVat2024: number | null
  readonly mil2025UsdB: number | null
  readonly mil2025PctGdp: number | null
  readonly defToCapex2025: number | null
  readonly sovAiYear: number | null
  readonly sovAiUsdB: number | null
  readonly sovAiPctCapex: number | null
  readonly pwt2019: number | null
  readonly pwt2023: number | null
  readonly rdPctGdp: number | null
}

export interface SovHistoryRow {
  readonly country: string
  readonly year: number
  readonly debtPctGdp: number | null
  readonly rMinusGPct: number | null
  readonly crisis: boolean
}

export interface DemoProjRow {
  readonly country: string
  readonly year: number
  readonly waPopIdx: number | null
  readonly oadr: number | null
  readonly narrowPlusVatPct: number | null
}

export interface DefHistoryRow {
  readonly country: string
  readonly year: number
  readonly milUsdB: number | null
  readonly milPctGdp: number | null
  readonly sovAiUsdB: number | null
}

export interface MetaSeriesRow {
  readonly country: string
  readonly year: number
  readonly tfpIdx: number | null
  readonly blsTfpIdx: number | null
  readonly fdaNme: number | null
  readonly acadAiPct: number | null
}

export interface ChinaSpofRow {
  readonly id: string
  readonly name: string
  readonly category: string
  readonly status: string
  readonly concPct: number | null
  readonly gapLow: number | null
  readonly gapHigh: number | null
  readonly champions: string
  readonly riskLevel: string
}

export interface GpuBreakevenInput {
  readonly capitalBaseUsdB: number
  readonly siliconSharePct: number
  readonly siliconLifeYears: number
  readonly shellLifeYears?: number
  readonly waccPct: number
  readonly grossMarginPct: number
  readonly ttmGaapDaUsdB: number
  readonly usGdpUsdB: number
  readonly usCoeUsdB: number
}

export interface GpuBreakevenResult {
  readonly evidenceTier: 'E5_STRUCTURAL_ESTIMATE'
  readonly siliconCapexUsdB: number
  readonly shellCapexUsdB: number
  readonly siliconCrf: number
  readonly shellCrf: number
  readonly annualDepreciationUsdB: number
  readonly annualCrfChargeUsdB: number
  readonly requiredRevDepUsdB: number
  readonly requiredRevCrfUsdB: number
  readonly requiredRevCrfPctGdp: number
  readonly requiredRevCrfPctCoe: number
  readonly depRatioVsTtmDa: number
  readonly crfRatioVsTtmDa: number
}

export interface SpofGraphNode {
  readonly id: string
  readonly name: string
  readonly subsystem: string
  readonly category: string
  readonly dominantGeo: string
  readonly concPct: number | null
  readonly depth: number
  readonly transAnc: number
  readonly transDesc: number
  readonly haltMid: number | null
  readonly kineticRisk: string
}

export interface SpofGraphState {
  readonly nodes: readonly SpofGraphNode[]
  readonly edges: readonly (readonly [string, string])[]
  readonly edgeCount: number
  readonly maxDepth: number
}

export interface CircularGraphNode {
  readonly id: string
  readonly label: string
  readonly group: 'hyperscaler' | 'lab_neocloud' | 'fraud_control_2000'
  readonly valueUsdB: number
}

export interface CircularGraphLink {
  readonly source: string
  readonly target: string
  readonly dealId: string
  readonly principalUsdB: number
  readonly isFraudControl2000: boolean
  readonly note: string
}

const pick = (arr: readonly string[], idx: number): string => arr[idx] ?? 'unknown'

const round2 = (v: number): number => Math.round(v * 100) / 100

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const humanizeToken = (raw: string): string => raw.replaceAll('_', ' ').replaceAll('-', ' ').trim()

export const unpackDcs = (rows: readonly DcTuple[], d: MacroDicts): DcRow[] =>
  rows.map((t) => ({
    facilityId: t[0],
    name: t[1],
    owner: pick(d.orgs, t[2]),
    country: pick(d.ctrys, t[3]),
    region: t[4],
    status: pick(d.statuses, t[5]),
    currentItMw: t[6],
    currentFacilityMw: t[7],
    plannedFacilityMw: t[8],
    capexUsdB: t[9],
    zoningFriction: t[10] === 1,
    sourceId: pick(d.srcs, t[11])
  }))

export const unpackGridQueues = (rows: readonly GridQueueTuple[], d: MacroDicts): GridQueueRow[] =>
  rows.map((t) => ({
    region: t[0],
    country: pick(d.ctrys, t[1]),
    metric: t[2],
    period: t[3],
    value: t[4],
    unit: t[5],
    ratio: t[6],
    sourceId: pick(d.srcs, t[7])
  }))

export const unpackDcLoad = (rows: readonly DcLoadTuple[]): DcLoadRow[] =>
  rows.map((t) => ({
    seriesGroup: t[0],
    period: t[1],
    twh: t[2],
    sharePct: t[3]
  }))

export const unpackEiaPrices = (rows: readonly EiaPriceTuple[]): EiaPriceRow[] =>
  rows.map((t) => ({
    region: t[0],
    period: t[1],
    indCkwh: t[2],
    comCkwh: t[3],
    resCkwh: t[4]
  }))

export const unpackZoning = (rows: readonly ZoningTuple[], d: MacroDicts): ZoningRow[] =>
  rows.map((t) => ({
    eventId: t[0],
    date: t[1],
    country: pick(d.ctrys, t[2]),
    jurisdiction: t[3],
    domain: t[4],
    direction: t[5],
    capacityMw: t[6],
    usdM: t[7],
    summary: t[8],
    sourceId: pick(d.srcs, t[9])
  }))

export const unpackChips = (rows: readonly ChipQuarterTuple[]): ChipQuarterRow[] =>
  rows.map((t) => ({
    quarter: t[0],
    vendors: t[1],
    complete: t[2] === 1,
    cumH100eM: t[3],
    qH100eM: t[4],
    cumPowerGw: t[5],
    cumCapexUsdB: t[6],
    nvidiaSharePct: t[7],
    chinaCumH100eM: t[8]
  }))

export const unpackSpofNodes = (rows: readonly SpofNodeTuple[], d: MacroDicts): SpofNodeRow[] =>
  rows.map((t) => ({
    id: t[0],
    name: t[1],
    category: pick(d.cats, t[2]),
    subsystem: t[3],
    dominantGeo: t[4],
    concPct: t[5],
    dagDepth: t[6],
    directUp: t[7],
    transAnc: t[8],
    directDown: t[9],
    transDesc: t[10],
    ltLow: t[11],
    ltMid: t[12],
    ltHigh: t[13],
    haltLow: t[14],
    haltMid: t[15],
    haltHigh: t[16],
    kineticRisk: t[17],
    naturalRisk: t[18],
    geoEvents: t[19],
    disasterEvents: t[20]
  }))

export const unpackGeoDisasters = (rows: readonly GeoDisasterTuple[], d: MacroDicts): GeoDisasterRow[] =>
  rows.map((t) => ({
    eventId: t[0],
    kind: t[1],
    date: t[2],
    country: pick(d.ctrys, t[3]),
    jurisdiction: t[4],
    category: t[5],
    direction: t[6],
    chokepointCount: t[7],
    usdM: t[8],
    summary: t[9],
    sourceId: pick(d.srcs, t[10])
  }))

export const unpackDeals = (rows: readonly DealTuple[], d: MacroDicts): DealRow[] =>
  rows.map((t) => ({
    dealId: t[0],
    name: t[1],
    dealType: t[2],
    status: pick(d.statuses, t[3]),
    sponsor: pick(d.orgs, t[4]),
    counterparties: t[5],
    announcedDate: t[6],
    tier: t[7],
    principalUsdB: t[8],
    onBsUsdB: t[9],
    offBsUsdB: t[10],
    includeInNetPool: t[11] === 1,
    netOffBsUsdB: t[12],
    govWorkaround: t[13],
    hsrNotified: t[14] === null ? null : t[14] === 1,
    insiderRetentionPct: t[15],
    sourceId: pick(d.srcs, t[16])
  }))

export const unpackGpuSpot = (rows: readonly GpuSpotTuple[], d: MacroDicts): GpuSpotRow[] =>
  rows.map((t) => ({
    kind: t[0] === 0 ? 'cloud_rental' : 'secondary_hardware',
    host: t[1],
    observedAt: t[2],
    generation: t[3],
    tier: t[4],
    hourlyUsd: t[5],
    secondaryUsd: t[6],
    usdPerH100eHr: t[7],
    sourceId: pick(d.srcs, t[8])
  }))

export const unpackSbcAnnual = (rows: readonly SbcAnnualTuple[], d: MacroDicts): SbcAnnualRow[] =>
  rows.map((t) => ({
    org: pick(d.orgs, t[0]),
    fiscalPeriod: t[1],
    revUsdB: t[2],
    ocfUsdB: t[3],
    capexUsdB: t[4],
    fcfUsdB: t[5],
    sbcUsdB: t[6],
    buybacksUsdB: t[7],
    sbcAdjFcfUsdB: t[8],
    sourceId: pick(d.srcs, t[9])
  }))

export const unpackAntitrust = (rows: readonly AntitrustTuple[], d: MacroDicts): AntitrustRow[] =>
  rows.map((t) => ({
    eventId: t[0],
    date: t[1],
    country: pick(d.ctrys, t[2]),
    jurisdiction: t[3],
    direction: t[4],
    posture: t[5],
    usdM: t[6],
    summary: t[7],
    sourceId: pick(d.srcs, t[8])
  }))

export const unpackPatienceEvents = (rows: readonly PatienceEventTuple[], d: MacroDicts): PatienceEventRow[] =>
  rows.map((t) => ({
    org: pick(d.orgs, t[0]),
    period: t[1],
    fiscalPeriod: t[2],
    direction: t[3],
    r1dPct: t[4],
    r5dPct: t[5],
    trailingPe: t[6],
    sourceId: pick(d.srcs, t[7])
  }))

export const unpackShiller = (rows: readonly ShillerTuple[]): ShillerRow[] =>
  rows.map((t) => ({
    period: t[0],
    cape: t[1],
    trCape: t[2],
    ecyPct: t[3],
    hyOasBps: t[4],
    igOasBps: t[5],
    real10yPct: t[6]
  }))

export const unpackMacroSeries = (rows: readonly MacroSeriesTuple[]): MacroSeriesRow[] =>
  rows.map((t) => ({
    period: t[0],
    ictPctGdp: t[1],
    compPlusDcPctGdp: t[2],
    coePctGdp: t[3],
    coePctGdi: t[4],
    blsLaborIdx: t[5]
  }))

export const unpackDemandScorecard = (rows: readonly DemandScorecardTuple[], d: MacroDicts): DemandScorecardRow[] =>
  rows.map((t) => ({
    id: t[0],
    dimension: t[1],
    name: t[2],
    basePeriod: t[3],
    baseValue: t[4],
    latestPeriod: t[5],
    latestValue: t[6],
    deltaValue: t[7],
    unit: t[8],
    alignment: t[9],
    sourceId: pick(d.srcs, t[10])
  }))

export const unpackLongDureeEntities = (rows: readonly LongDureeEntityTuple[], d: MacroDicts): LongDureeEntityRow[] =>
  rows.map((t) => ({
    country: pick(d.ctrys, t[0]),
    bloc: t[1],
    debt1999: t[2],
    debt2026: t[3],
    rMinusG2026: t[4],
    headroom2026: t[5],
    jstCrises: t[6],
    wa2040: t[7],
    wa2050: t[8],
    oadr2025: t[9],
    oadr2040: t[10],
    oadr2050: t[11],
    oecdNarrow2024: t[12],
    oecdPlusVat2024: t[13],
    mil2025UsdB: t[14],
    mil2025PctGdp: t[15],
    defToCapex2025: t[16],
    sovAiYear: t[17],
    sovAiUsdB: t[18],
    sovAiPctCapex: t[19],
    pwt2019: t[20],
    pwt2023: t[21],
    rdPctGdp: t[22]
  }))

export const unpackSovHistory = (rows: readonly SovHistoryTuple[], d: MacroDicts): SovHistoryRow[] =>
  rows.map((t) => ({
    country: pick(d.ctrys, t[0]),
    year: t[1],
    debtPctGdp: t[2],
    rMinusGPct: t[3],
    crisis: t[4] === 1
  }))

export const unpackDemoProj = (rows: readonly DemoProjTuple[], d: MacroDicts): DemoProjRow[] =>
  rows.map((t) => ({
    country: pick(d.ctrys, t[0]),
    year: t[1],
    waPopIdx: t[2],
    oadr: t[3],
    narrowPlusVatPct: t[4]
  }))

export const unpackDefHistory = (rows: readonly DefHistoryTuple[], d: MacroDicts): DefHistoryRow[] =>
  rows.map((t) => ({
    country: pick(d.ctrys, t[0]),
    year: t[1],
    milUsdB: t[2],
    milPctGdp: t[3],
    sovAiUsdB: t[4]
  }))

export const unpackMetaSeries = (rows: readonly MetaSeriesTuple[], d: MacroDicts): MetaSeriesRow[] =>
  rows.map((t) => ({
    country: pick(d.ctrys, t[0]),
    year: t[1],
    tfpIdx: t[2],
    blsTfpIdx: t[3],
    fdaNme: t[4],
    acadAiPct: t[5]
  }))

export const unpackChinaSpofs = (rows: readonly ChinaSpofTuple[], d: MacroDicts): ChinaSpofRow[] =>
  rows.map((t) => ({
    id: t[0],
    name: t[1],
    category: pick(d.cats, t[2]),
    status: t[3],
    concPct: t[4],
    gapLow: t[5],
    gapHigh: t[6],
    champions: t[7],
    riskLevel: t[8]
  }))

/** Exact parity with packages/cli/src/macro-debt-analysis.ts computeCapitalRecoveryFactor. */
export const computeCapitalRecoveryFactor = (wacc: number, lifeYears: number): number => {
  if (lifeYears <= 0) {
    throw new Error(`Invalid useful life: ${lifeYears}`)
  }
  if (wacc === 0) return 1 / lifeYears
  const factor = (1 + wacc) ** lifeYears
  return (wacc * factor) / (factor - 1)
}

export const computeGpuBreakevenSimulation = (input: GpuBreakevenInput): GpuBreakevenResult => {
  const shellLifeYears = input.shellLifeYears ?? 25
  const siliconFrac = Math.min(1, Math.max(0, input.siliconSharePct / 100))
  const siliconCapexUsdB = input.capitalBaseUsdB * siliconFrac
  const shellCapexUsdB = input.capitalBaseUsdB * (1 - siliconFrac)
  const wacc = input.waccPct / 100
  const margin = Math.max(0.01, input.grossMarginPct / 100)

  const siliconCrf = computeCapitalRecoveryFactor(wacc, input.siliconLifeYears)
  const shellCrf = computeCapitalRecoveryFactor(wacc, shellLifeYears)

  const annualDepreciationUsdB = siliconCapexUsdB / input.siliconLifeYears + shellCapexUsdB / shellLifeYears
  const annualCrfChargeUsdB = siliconCapexUsdB * siliconCrf + shellCapexUsdB * shellCrf
  const requiredRevDepUsdB = annualDepreciationUsdB / margin
  const requiredRevCrfUsdB = annualCrfChargeUsdB / margin

  return {
    evidenceTier: 'E5_STRUCTURAL_ESTIMATE',
    siliconCapexUsdB: round2(siliconCapexUsdB),
    shellCapexUsdB: round2(shellCapexUsdB),
    siliconCrf,
    shellCrf,
    annualDepreciationUsdB: round2(annualDepreciationUsdB),
    annualCrfChargeUsdB: round2(annualCrfChargeUsdB),
    requiredRevDepUsdB: round2(requiredRevDepUsdB),
    requiredRevCrfUsdB: round2(requiredRevCrfUsdB),
    requiredRevCrfPctGdp: round2((requiredRevCrfUsdB / input.usGdpUsdB) * 100),
    requiredRevCrfPctCoe: round2((requiredRevCrfUsdB / input.usCoeUsdB) * 100),
    depRatioVsTtmDa: round2(annualDepreciationUsdB / input.ttmGaapDaUsdB),
    crfRatioVsTtmDa: round2(annualCrfChargeUsdB / input.ttmGaapDaUsdB)
  }
}

export const buildSpofDagGraph = (
  rows: readonly SpofNodeRow[],
  baselineEdges: readonly (readonly [string, string])[],
  hbm4Enabled: boolean
): SpofGraphState => {
  const edges: [string, string][] = baselineEdges.map(([from, to]) => [from, to])
  if (hbm4Enabled) {
    const exists = edges.some(([from, to]) => from === 'tsmc-advanced-node' && to === 'hbm-memory')
    if (!exists) edges.push(['tsmc-advanced-node', 'hbm-memory'])
  }

  const ids = rows.map((r) => r.id)
  const upMap = new Map<string, string[]>()
  const downMap = new Map<string, string[]>()
  for (const id of ids) {
    upMap.set(id, [])
    downMap.set(id, [])
  }
  for (const [from, to] of edges) {
    upMap.get(to)?.push(from)
    downMap.get(from)?.push(to)
  }

  const depthMemo = new Map<string, number>()
  const computeDepth = (id: string, visiting: Set<string>): number => {
    const cached = depthMemo.get(id)
    if (cached !== undefined) return cached
    if (visiting.has(id)) return 0
    visiting.add(id)
    const parents = upMap.get(id) ?? []
    let depth = 0
    for (const p of parents) {
      depth = Math.max(depth, computeDepth(p, visiting) + 1)
    }
    visiting.delete(id)
    depthMemo.set(id, depth)
    return depth
  }

  const collectReach = (start: string, adj: ReadonlyMap<string, readonly string[]>): number => {
    const seen = new Set<string>()
    const stack = [...(adj.get(start) ?? [])]
    while (stack.length > 0) {
      const cur = stack.pop()
      if (!cur || seen.has(cur)) continue
      seen.add(cur)
      for (const nxt of adj.get(cur) ?? []) {
        if (!seen.has(nxt)) stack.push(nxt)
      }
    }
    return seen.size
  }

  let maxDepth = 0
  const nodes: SpofGraphNode[] = rows.map((row) => {
    const depth = computeDepth(row.id, new Set())
    if (depth > maxDepth) maxDepth = depth
    return {
      id: row.id,
      name: row.name,
      subsystem: row.subsystem,
      category: row.category,
      dominantGeo: row.dominantGeo,
      concPct: row.concPct,
      depth,
      transAnc: collectReach(row.id, upMap),
      transDesc: collectReach(row.id, downMap),
      haltMid: row.haltMid,
      kineticRisk: row.kineticRisk
    }
  })

  return { nodes, edges, edgeCount: edges.length, maxDepth }
}

const inferPoolCounterparty = (dealId: string): string => {
  if (dealId.includes('openai')) return 'openai'
  if (dealId.includes('anthropic')) return 'anthropic'
  if (dealId.includes('crux')) return 'crux-ai-jv'
  if (dealId.includes('coreweave')) return 'coreweave'
  if (dealId.includes('sb-energy')) return 'sb-energy'
  if (dealId.includes('neocloud')) return 'neoclouds'
  if (dealId.includes('nortel')) return 'clec-buyers-2000'
  if (dealId.includes('lucent')) return 'clec-buyers-2000'
  return 'counterparty'
}

export const buildCircularFinancingGraph = (
  circular: MacroPayload['capital']['circular']
): { readonly nodes: readonly CircularGraphNode[]; readonly links: readonly CircularGraphLink[] } => {
  const nodeMap = new Map<string, CircularGraphNode>()
  const bumpNode = (id: string, group: CircularGraphNode['group'], addUsdB: number): void => {
    const existing = nodeMap.get(id)
    if (existing) {
      nodeMap.set(id, { ...existing, valueUsdB: round2(existing.valueUsdB + addUsdB) })
    } else {
      nodeMap.set(id, { id, label: humanizeToken(id).toUpperCase(), group, valueUsdB: round2(addUsdB) })
    }
  }

  const links: CircularGraphLink[] = []
  for (const pool of circular.e1Pools) {
    const target = inferPoolCounterparty(pool.dealId)
    bumpNode(pool.sponsorOrgId, 'hyperscaler', pool.principalUsdB)
    bumpNode(target, 'lab_neocloud', pool.principalUsdB)
    links.push({
      source: pool.sponsorOrgId,
      target,
      dealId: pool.dealId,
      principalUsdB: pool.principalUsdB,
      isFraudControl2000: false,
      note: pool.note
    })
  }
  for (const ctrl of circular.fraud2000Controls) {
    const target = inferPoolCounterparty(ctrl.dealId)
    bumpNode(ctrl.sponsorOrgId, 'fraud_control_2000', ctrl.principalUsdB)
    bumpNode(target, 'fraud_control_2000', ctrl.principalUsdB)
    links.push({
      source: ctrl.sponsorOrgId,
      target,
      dealId: ctrl.dealId,
      principalUsdB: ctrl.principalUsdB,
      isFraudControl2000: true,
      note: ctrl.contrast
    })
  }

  return { nodes: [...nodeMap.values()], links }
}

const matchesQuery = (fields: readonly (string | number | null | undefined)[], q: string): boolean => {
  const needle = q.trim().toLowerCase()
  if (needle.length === 0) return true
  return fields.some((f) =>
    String(f ?? '')
      .toLowerCase()
      .includes(needle)
  )
}

export const filterDcs = (rows: readonly DcRow[], q: string, countryFilter: string): DcRow[] =>
  rows.filter(
    (r) =>
      (countryFilter === 'all' || r.country === countryFilter) &&
      matchesQuery([r.facilityId, r.name, r.owner, r.country, r.region, r.status], q)
  )

export const filterSpofs = (rows: readonly SpofNodeRow[], q: string, riskFilter: string): SpofNodeRow[] =>
  rows.filter(
    (r) =>
      (riskFilter === 'all' || r.kineticRisk === riskFilter) &&
      matchesQuery([r.id, r.name, r.subsystem, r.category, r.dominantGeo], q)
  )

export const filterZoning = (rows: readonly ZoningRow[], q: string, dirFilter: string): ZoningRow[] =>
  rows.filter(
    (r) =>
      (dirFilter === 'all' || r.direction === dirFilter) &&
      matchesQuery([r.eventId, r.country, r.jurisdiction, r.domain, r.summary], q)
  )

export const filterGeoDisasters = (rows: readonly GeoDisasterRow[], q: string, kindFilter: string): GeoDisasterRow[] =>
  rows.filter(
    (r) =>
      (kindFilter === 'all' || r.kind === kindFilter) &&
      matchesQuery([r.eventId, r.country, r.jurisdiction, r.category, r.summary], q)
  )

export const filterDeals = (rows: readonly DealRow[], q: string, typeFilter: string): DealRow[] =>
  rows.filter(
    (r) =>
      (typeFilter === 'all' || (typeFilter === 'net_pool' ? r.includeInNetPool : r.dealType === typeFilter)) &&
      matchesQuery([r.dealId, r.name, r.sponsor, r.counterparties, r.dealType, r.govWorkaround], q)
  )

export const filterSbcAnnual = (rows: readonly SbcAnnualRow[], q: string): SbcAnnualRow[] =>
  rows.filter((r) => matchesQuery([r.org, r.fiscalPeriod], q))

export const filterDemand = (
  rows: readonly DemandScorecardRow[],
  q: string,
  alignFilter: string
): DemandScorecardRow[] =>
  rows.filter(
    (r) =>
      (alignFilter === 'all' || r.alignment === alignFilter) &&
      matchesQuery([r.id, r.dimension, r.name, r.alignment], q)
  )

export const filterSovereigns = (
  rows: readonly LongDureeEntityRow[],
  q: string,
  blocFilter: string
): LongDureeEntityRow[] =>
  rows.filter((r) => (blocFilter === 'all' || r.bloc === blocFilter) && matchesQuery([r.country, r.bloc], q))

export const filterChinaSpofs = (rows: readonly ChinaSpofRow[], q: string, statusFilter: string): ChinaSpofRow[] =>
  rows.filter(
    (r) =>
      (statusFilter === 'all' || r.status === statusFilter) &&
      matchesQuery([r.id, r.name, r.category, r.status, r.champions], q)
  )

export const buildDcCsvRows = (rows: readonly DcRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    facility_id: r.facilityId,
    name: r.name,
    owner: r.owner,
    country: r.country,
    region: r.region,
    status: r.status,
    active_mw: r.currentFacilityMw,
    planned_mw: r.plannedFacilityMw,
    capex_usd_b: r.capexUsdB,
    zoning_friction: r.zoningFriction,
    source_id: r.sourceId
  }))

export const buildDealCsvRows = (rows: readonly DealRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    deal_id: r.dealId,
    name: r.name,
    deal_type: r.dealType,
    sponsor: r.sponsor,
    announced_date: r.announcedDate,
    tier: r.tier,
    principal_usd_b: r.principalUsdB,
    on_bs_usd_b: r.onBsUsdB,
    off_bs_usd_b: r.offBsUsdB,
    include_net_pool: r.includeInNetPool,
    net_off_bs_usd_b: r.netOffBsUsdB,
    source_id: r.sourceId
  }))

export const buildSovereignCsvRows = (rows: readonly LongDureeEntityRow[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    country: r.country,
    bloc: r.bloc,
    debt_1999_pct: r.debt1999,
    debt_2026_pct: r.debt2026,
    headroom_2026_pct: r.headroom2026,
    wa_pop_idx_2050: r.wa2050,
    oadr_2050: r.oadr2050,
    oecd_plus_vat_2024_pct: r.oecdPlusVat2024,
    mil_2025_usd_b: r.mil2025UsdB,
    sov_ai_usd_b: r.sovAiUsdB,
    sov_ai_pct_capex: r.sovAiPctCapex
  }))
