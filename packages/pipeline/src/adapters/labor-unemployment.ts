import type { MacroEconomicSeriesInput, PrimarySource, RoboticsDeploymentSeriesInput } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { BLS_API_V1_URL, FRED_GRAPH_BASE_URL, parseBlsApiV1Response } from './fred-bls.ts'
import { buildRoboticsRecordId, stripHtmlToText } from './robotics-deployments.ts'

export const ADAPTER_ID_LABOR_UNEMPLOYMENT = 'labor-unemployment'
export const PROVIDER_COMPARATIVE = 'labor-unemployment-comparative'
export const PROVIDER_EUROSTAT = 'eurostat-labor'
export const PROVIDER_ILOSTAT = 'ilostat'

const START_YEAR = 2015
const END_YEAR = 2026
const START_DATE = '2015-01-01'

const EUROSTAT_BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data'
const OECD_BASE = 'https://sdmx.oecd.org/public/rest/data'
const ILOSTAT_BASE = 'https://rplumber.ilo.org/data/indicator/'
const WB_BASE = 'https://api.worldbank.org/v2/country'

const ISO3_TO_ISO2: Readonly<Record<string, string>> = {
  CHN: 'CN',
  DEU: 'DE',
  EU27_2020: 'EU',
  EUU: 'EU',
  JPN: 'JP',
  KOR: 'KR',
  USA: 'US'
}

const normalizeCountryIso2 = (raw: string): string | null => {
  const code = raw.trim().toUpperCase()
  if (ISO3_TO_ISO2[code]) return ISO3_TO_ISO2[code]
  if (/^[A-Z]{2}$/.test(code)) return code
  return null
}

const parseFiniteNumber = (raw: string | number | null | undefined): number | null => {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (trimmed === '' || trimmed === '.' || trimmed === 'NA' || trimmed === 'null') return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

/** Deterministic SlugId builder (<= 118 chars) matching Pass 4aa conventions. */
export const buildLaborObsId = (
  providerTag: string,
  seriesTag: string,
  countryIso2: string,
  segment: string,
  metricName: string,
  period: string,
  obsKind: string
): string => {
  const raw = [providerTag, seriesTag, countryIso2.toLowerCase(), segment, metricName, period, obsKind].join('-')
  return sanitizeSlug(raw, 118)
}

export interface EurostatPoint {
  readonly geo: string
  readonly time: string
  readonly dims: Readonly<Record<string, string>>
  readonly value: number
}

interface RawJsonStatDimension {
  readonly category?: {
    readonly index?: Readonly<Record<string, number>> | readonly string[]
  }
}

interface RawJsonStatPayload {
  readonly id?: readonly string[]
  readonly size?: readonly number[]
  readonly dimension?: Readonly<Record<string, RawJsonStatDimension>>
  readonly value?: Readonly<Record<string, number | null>> | readonly (number | null)[]
}

/** Decode Eurostat JSON-stat 2.0 flat-index values across dimension strides, normalizing `EU27_2020 -> EU`. */
export const parseEurostatJsonStat = (jsonBytes: Uint8Array): EurostatPoint[] => {
  const parsed = JSON.parse(new TextDecoder('utf-8').decode(jsonBytes)) as RawJsonStatPayload
  const dimIds = parsed.id ?? []
  const sizes = parsed.size ?? []
  const dimensions = parsed.dimension ?? {}
  if (dimIds.length === 0 || dimIds.length !== sizes.length) {
    throw new Error('Invalid Eurostat JSON-stat payload: missing or mismatched id/size arrays')
  }

  const labelsByDim: string[][] = dimIds.map((dimId, idx) => {
    const expectedSize = sizes[idx] ?? 0
    const rawIdx = dimensions[dimId]?.category?.index
    const labels: string[] = new Array(expectedSize).fill('')
    if (Array.isArray(rawIdx)) {
      for (let i = 0; i < rawIdx.length; i += 1) {
        const label = rawIdx[i]
        if (typeof label === 'string') labels[i] = label
      }
    } else if (rawIdx && typeof rawIdx === 'object') {
      for (const [label, pos] of Object.entries(rawIdx)) {
        if (typeof pos === 'number' && pos >= 0 && pos < expectedSize) labels[pos] = label
      }
    }
    return labels
  })

  const strides: number[] = new Array(sizes.length).fill(1)
  for (let i = sizes.length - 2; i >= 0; i -= 1) {
    strides[i] = (strides[i + 1] ?? 1) * (sizes[i + 1] ?? 1)
  }

  const valueObj = parsed.value
  const entries: [number, number][] = []
  if (Array.isArray(valueObj)) {
    for (let i = 0; i < valueObj.length; i += 1) {
      const v = valueObj[i]
      if (typeof v === 'number' && Number.isFinite(v)) entries.push([i, v])
    }
  } else if (valueObj && typeof valueObj === 'object') {
    for (const [k, v] of Object.entries(valueObj)) {
      const idx = Number.parseInt(k, 10)
      if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && Number.isFinite(v)) {
        entries.push([idx, v])
      }
    }
  }

  const out: EurostatPoint[] = []
  for (const [flatIdx, value] of entries) {
    let rem = flatIdx
    const dims: Record<string, string> = {}
    for (let i = 0; i < dimIds.length; i += 1) {
      const stride = strides[i] ?? 1
      const pos = Math.floor(rem / stride)
      rem %= stride
      const dimId = dimIds[i] ?? ''
      dims[dimId] = labelsByDim[i]?.[pos] ?? ''
    }
    const geoRaw = dims.geo ?? ''
    const geo = normalizeCountryIso2(geoRaw)
    const time = (dims.time ?? '').trim()
    if (!geo || !time) continue
    out.push({ geo, time, dims, value })
  }
  return out.sort((a, b) => (a.geo === b.geo ? a.time.localeCompare(b.time) : a.geo.localeCompare(b.geo)))
}

export interface OecdSdmxRow {
  readonly refArea: string
  readonly measure: string
  readonly unitMeasure: string
  readonly priceBase: string
  readonly adjustment: string
  readonly sex: string
  readonly age: string
  readonly freq: string
  readonly timePeriod: string
  readonly obsValue: number
}

/** Parse RFC-4180 OECD SDMX CSV (`csvfilewithlabels`), normalizing `EU27_2020 -> EU`. */
export const parseOecdSdmxCsv = (csvText: string): OecdSdmxRow[] => {
  const rows = parseCsvObjects(csvText)
  const out: OecdSdmxRow[] = []
  for (const r of rows) {
    const obsValue = parseFiniteNumber(r.OBS_VALUE)
    if (obsValue === null) continue
    const refArea = normalizeCountryIso2(r.REF_AREA ?? '')
    const timePeriod = (r.TIME_PERIOD ?? '').trim()
    if (!refArea || !timePeriod) continue
    out.push({
      refArea,
      measure: (r.MEASURE ?? '').trim(),
      unitMeasure: (r.UNIT_MEASURE ?? '').trim(),
      priceBase: (r.PRICE_BASE ?? '').trim(),
      adjustment: (r.ADJUSTMENT ?? '').trim(),
      sex: (r.SEX ?? '').trim(),
      age: (r.AGE ?? '').trim(),
      freq: (r.FREQ ?? '').trim(),
      timePeriod,
      obsValue
    })
  }
  return out
}

export interface IlostatCsvRow {
  readonly refArea: string
  readonly source: string
  readonly indicator: string
  readonly sex: string
  readonly classif1: string
  readonly classif2: string
  readonly time: string
  readonly obsValue: number
  readonly obsStatus: string
}

/** Parse ILOSTAT RPlumber CSV, skipping blank/non-finite observations and converting ISO3 -> ISO2. */
export const parseIlostatCsv = (csvText: string): IlostatCsvRow[] => {
  const rows = parseCsvObjects(csvText)
  const out: IlostatCsvRow[] = []
  for (const r of rows) {
    const obsValue = parseFiniteNumber(r.obs_value)
    if (obsValue === null) continue
    const refArea = normalizeCountryIso2(r.ref_area ?? '')
    const time = (r.time ?? '').trim()
    if (!refArea || !time) continue
    out.push({
      refArea,
      source: (r.source ?? '').trim(),
      indicator: (r.indicator ?? '').trim(),
      sex: (r.sex ?? '').trim(),
      classif1: (r.classif1 ?? '').trim(),
      classif2: (r.classif2 ?? '').trim(),
      time,
      obsValue,
      obsStatus: (r.obs_status ?? '').trim()
    })
  }
  return out
}

export interface WorldBankPoint {
  readonly countryIso2: string
  readonly indicatorId: string
  readonly period: string
  readonly value: number
}

interface RawWorldBankRow {
  readonly indicator?: { readonly id?: string }
  readonly countryiso3code?: string
  readonly date?: string
  readonly value?: number | null
}

/** Parse World Bank API v2 `[meta, rows]` JSON, dropping nulls and normalizing ISO3 -> ISO2. */
export const parseWorldBankJson = (jsonBytes: Uint8Array): WorldBankPoint[] => {
  const parsed = JSON.parse(new TextDecoder('utf-8').decode(jsonBytes)) as unknown
  if (!Array.isArray(parsed) || parsed.length < 2 || !Array.isArray(parsed[1])) {
    throw new Error('Invalid World Bank API v2 response: expected [meta, rows] array')
  }
  const rows = parsed[1] as RawWorldBankRow[]
  const out: WorldBankPoint[] = []
  for (const r of rows) {
    if (typeof r.value !== 'number' || !Number.isFinite(r.value)) continue
    const countryIso2 = normalizeCountryIso2(r.countryiso3code ?? '')
    const indicatorId = (r.indicator?.id ?? '').trim()
    const period = (r.date ?? '').trim()
    if (!countryIso2 || !indicatorId || !/^\d{4}$/.test(period)) continue
    out.push({ countryIso2, indicatorId, period, value: r.value })
  }
  return out.sort((a, b) =>
    a.countryIso2 === b.countryIso2 ? a.period.localeCompare(b.period) : a.countryIso2.localeCompare(b.countryIso2)
  )
}

/** Reject soft-200 IFR redirect pages ("President's Report by Jane Heffner") and verify expected title + tokens. */
export const parseIfrHistoricalDensityHtml = (
  html: string,
  expectedTitleFragment: string,
  expectedTokens: readonly string[]
): { readonly h1: string; readonly matched: true } => {
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  const h1 = h1Match?.[1] ? stripHtmlToText(h1Match[1]) : ''
  const text = stripHtmlToText(html)
  const lowerH1 = h1.toLowerCase()
  const lowerText = text.toLowerCase()

  if (lowerH1.includes('jane heffner') || lowerH1.includes("president's report")) {
    throw new Error(`IFR soft-200 redirect detected instead of "${expectedTitleFragment}": h1="${h1}"`)
  }
  if (!lowerH1.includes(expectedTitleFragment.toLowerCase())) {
    throw new Error(`IFR title mismatch: expected "${expectedTitleFragment}", got h1="${h1}"`)
  }
  const missing = expectedTokens.filter((token) => !lowerText.includes(token.toLowerCase()))
  if (missing.length > 0) {
    throw new Error(`IFR release "${expectedTitleFragment}" missing expected anchor token(s): ${missing.join(', ')}`)
  }
  return { h1, matched: true }
}

interface FredPoint {
  readonly date: string
  readonly value: number
}

const parseFredCsvPoints = (csvText: string): FredPoint[] => {
  const rows = parseCsvObjects(csvText)
  const out: FredPoint[] = []
  for (const r of rows) {
    const keys = Object.keys(r)
    const dateKey = keys[0]
    const valKey = keys[1]
    if (!dateKey || !valKey) continue
    const date = (r[dateKey] ?? '').trim()
    const value = parseFiniteNumber(r[valKey])
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || value === null) continue
    out.push({ date, value })
  }
  return out
}

const computeAnnualFxMeans = (points: readonly FredPoint[]): Map<string, number> => {
  const buckets = new Map<string, { sum: number; count: number }>()
  for (const pt of points) {
    const year = pt.date.slice(0, 4)
    const yrNum = Number.parseInt(year, 10)
    if (yrNum < START_YEAR || yrNum > END_YEAR) continue
    const cur = buckets.get(year) ?? { sum: 0, count: 0 }
    cur.sum += pt.value
    cur.count += 1
    buckets.set(year, cur)
  }
  const means = new Map<string, number>()
  for (const [year, agg] of buckets.entries()) {
    if (agg.count > 0) means.set(year, agg.sum / agg.count)
  }
  return means
}

const toYearNum = (period: string): number => Number.parseInt(period.slice(0, 4), 10)

const isWithinWindow = (period: string): boolean => {
  const y = toYearNum(period)
  return Number.isFinite(y) && y >= START_YEAR && y <= END_YEAR
}

const buildMetadataSource = (params: {
  readonly source_id: string
  readonly source_kind: PrimarySource['source_kind']
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
  readonly captured_at: string
  readonly canonical_url: string
  readonly license_spdx: string
  readonly content_sha256: string
}): PrimarySource => {
  const capturedDate = params.captured_at.slice(0, 10)
  const pubDate = params.published_at.localeCompare(capturedDate) <= 0 ? params.published_at : capturedDate
  return {
    source_id: params.source_id,
    source_kind: params.source_kind,
    title: params.title,
    authors_or_org: params.authors_or_org,
    published_at: pubDate,
    captured_at: params.captured_at,
    canonical_url: params.canonical_url,
    wayback_url: null,
    license_spdx: params.license_spdx,
    storage_mode: 'metadata_only',
    content_sha256: params.content_sha256,
    local_path: null,
    citation_count: null,
    citation_velocity_per_yr: null
  }
}

interface IfrHistoricalSpec {
  readonly source_id: string
  readonly slug: string
  readonly title: string
  readonly published_at: string
  readonly url: string
  readonly expectedTitleFragment: string
  readonly expectedTokens: readonly string[]
  readonly rows: readonly {
    readonly country_iso2: string
    readonly period: string
    readonly density: number
    readonly notes: string
  }[]
}

const IFR_HISTORICAL_SPECS: readonly IfrHistoricalSpec[] = [
  {
    source_id: 'src-labor-ifr-density-2016',
    slug: 'ifr-density-2016',
    title: 'IFR World Robotics 2017 Press Release: Robot Density Rises Globally (2016 Data)',
    published_at: '2018-02-07',
    url: 'https://ifr.org/ifr-press-releases/news/robot-density-rises-globally',
    expectedTitleFragment: 'Robot density rises globally',
    expectedTokens: ['68 units in 2016', '631 units', '303 robots', '309 units', '189 robots'],
    rows: [
      {
        country_iso2: 'CN',
        period: '2016',
        density: 68,
        notes:
          'IFR WR2017 release (Feb 7, 2018): CN rose from 25 (2013) to 68 units in 2016; pre-NBS 5th Census series.'
      },
      {
        country_iso2: 'KR',
        period: '2016',
        density: 631,
        notes:
          'IFR WR2017 release (Feb 7, 2018): Republic of Korea #1 globally at 631 robots per 10,000 manufacturing employees.'
      },
      {
        country_iso2: 'DE',
        period: '2016',
        density: 309,
        notes: 'IFR WR2017 release (Feb 7, 2018): Germany #3 globally at 309 units per 10,000 manufacturing employees.'
      },
      {
        country_iso2: 'JP',
        period: '2016',
        density: 303,
        notes: 'IFR WR2017 release (Feb 7, 2018): Japan #4 globally at 303 robots per 10,000 manufacturing employees.'
      },
      {
        country_iso2: 'US',
        period: '2016',
        density: 189,
        notes:
          'IFR WR2017 release (Feb 7, 2018): United States #7 globally at 189 robots per 10,000 manufacturing employees.'
      }
    ]
  },
  {
    source_id: 'src-labor-ifr-density-2019',
    slug: 'ifr-density-2019',
    title: "IFR World Robotics 2020 Press Release: Robot Race — The World's Top 10 Automated Countries (2019 Data)",
    published_at: '2021-01-27',
    url: 'https://ifr.org/ifr-press-releases/news/robot-race-the-worlds-top-10-automated-countries',
    expectedTitleFragment: 'Robot Race',
    expectedTokens: ['868 units', '364 robots', '346 units', '228 robots'],
    rows: [
      {
        country_iso2: 'KR',
        period: '2019',
        density: 868,
        notes: 'IFR WR2020 release (Jan 27, 2021): South Korea #2 globally at 868 units per 10,000 employees in 2019.'
      },
      {
        country_iso2: 'JP',
        period: '2019',
        density: 364,
        notes: 'IFR WR2020 release (Jan 27, 2021): Japan #3 globally at 364 robots per 10,000 employees in 2019.'
      },
      {
        country_iso2: 'DE',
        period: '2019',
        density: 346,
        notes: 'IFR WR2020 release (Jan 27, 2021): Germany #4 globally at 346 units per 10,000 employees in 2019.'
      },
      {
        country_iso2: 'US',
        period: '2019',
        density: 228,
        notes:
          'IFR WR2020 release (Jan 27, 2021): United States #9 globally at 228 robots per 10,000 employees in 2019.'
      }
    ]
  },
  {
    source_id: 'src-labor-ifr-density-2020',
    slug: 'ifr-density-2020',
    title: 'IFR World Robotics 2021 Press Release: Robot Density Nearly Doubled Globally (2015 & 2020 Data)',
    published_at: '2021-12-14',
    url: 'https://ifr.org/ifr-press-releases/news/robot-density-nearly-doubled-globally',
    expectedTitleFragment: 'Robot Density nearly Doubled globally',
    expectedTokens: [
      '49 units in 2015',
      '246 units in 2020',
      '932 units',
      '390 robots',
      '371 units',
      '176 units in 2015',
      '255 units in 2020'
    ],
    rows: [
      {
        country_iso2: 'CN',
        period: '2015',
        density: 49,
        notes: 'IFR WR2021 release (Dec 14, 2021): China 49 units in 2015; pre-NBS 5th Census series.'
      },
      {
        country_iso2: 'US',
        period: '2015',
        density: 176,
        notes: 'IFR WR2021 release (Dec 14, 2021): United States 176 units in 2015.'
      },
      {
        country_iso2: 'CN',
        period: '2020',
        density: 246,
        notes: 'IFR WR2021 release (Dec 14, 2021): China #9 globally at 246 units in 2020; pre-NBS 5th Census series.'
      },
      {
        country_iso2: 'KR',
        period: '2020',
        density: 932,
        notes: 'IFR WR2021 release (Dec 14, 2021): South Korea #1 globally at 932 units per 10,000 workers in 2020.'
      },
      {
        country_iso2: 'JP',
        period: '2020',
        density: 390,
        notes: 'IFR WR2021 release (Dec 14, 2021): Japan #3 globally at 390 robots per 10,000 employees in 2020.'
      },
      {
        country_iso2: 'DE',
        period: '2020',
        density: 371,
        notes: 'IFR WR2021 release (Dec 14, 2021): Germany #4 globally at 371 units per 10,000 employees in 2020.'
      },
      {
        country_iso2: 'US',
        period: '2020',
        density: 255,
        notes: 'IFR WR2021 release (Dec 14, 2021): United States #7 globally at 255 units in 2020.'
      }
    ]
  },
  {
    source_id: 'src-labor-ifr-density-2021',
    slug: 'ifr-density-2021',
    title: 'IFR World Robotics 2022 Press Release: China Overtakes USA in Robot Density (2021 Data)',
    published_at: '2022-12-05',
    url: 'https://ifr.org/ifr-press-releases/news/china-overtakes-usa-in-robot-density',
    expectedTitleFragment: 'China overtakes USA in robot density',
    expectedTokens: ['322 units', '1,000 industrial robots', '399 robots', '397 units', '274 units in 2021'],
    rows: [
      {
        country_iso2: 'CN',
        period: '2021',
        density: 322,
        notes: 'IFR WR2022 release (Dec 5, 2022): China #5 globally at 322 units in 2021; pre-NBS 5th Census series.'
      },
      {
        country_iso2: 'KR',
        period: '2021',
        density: 1000,
        notes: 'IFR WR2022 release (Dec 5, 2022): South Korea #1 globally at 1,000 robots per 10,000 employees in 2021.'
      },
      {
        country_iso2: 'JP',
        period: '2021',
        density: 399,
        notes: 'IFR WR2022 release (Dec 5, 2022): Japan #3 globally at 399 robots per 10,000 employees in 2021.'
      },
      {
        country_iso2: 'DE',
        period: '2021',
        density: 397,
        notes: 'IFR WR2022 release (Dec 5, 2022): Germany #4 globally at 397 units per 10,000 employees in 2021.'
      },
      {
        country_iso2: 'US',
        period: '2021',
        density: 274,
        notes: 'IFR WR2022 release (Dec 5, 2022): United States #9 globally at 274 units in 2021.'
      }
    ]
  },
  {
    source_id: 'src-labor-ifr-density-2022',
    slug: 'ifr-density-2022',
    title: 'IFR World Robotics 2023 Density Release: Korea, Singapore and Germany in the Lead (2022 Data)',
    published_at: '2024-01-10',
    url: 'https://ifr.org/ifr-press-releases/news/global-robotics-race-korea-singapore-and-germany-in-the-lead',
    expectedTitleFragment: 'Global Robotics Race',
    expectedTokens: ['208 units', '1,012 robots', '415 units', '397 units', '392 robots', '38 million', '285 in 2022'],
    rows: [
      {
        country_iso2: 'EU',
        period: '2022',
        density: 208,
        notes:
          'IFR WR2023 density release (Jan 10, 2024): European Union 208 robots per 10,000 manufacturing employees in 2022.'
      },
      {
        country_iso2: 'KR',
        period: '2022',
        density: 1012,
        notes:
          'IFR WR2023 density release (Jan 10, 2024): South Korea #1 globally at 1,012 robots per 10,000 employees in 2022.'
      },
      {
        country_iso2: 'DE',
        period: '2022',
        density: 415,
        notes:
          'IFR WR2023 density release (Jan 10, 2024): Germany #3 globally at 415 robots per 10,000 employees in 2022.'
      },
      {
        country_iso2: 'US',
        period: '2022',
        density: 285,
        notes:
          'IFR WR2023 density release (Jan 10, 2024): United States #10 globally at 285 units in 2022 (up from 274 in 2021).'
      }
    ]
  }
]

const ILO_SOURCE_PRIORITY = (sourceCode: string): number => {
  if (sourceCode.startsWith('BA:')) return 0
  if (sourceCode.startsWith('EA:')) return 1
  if (sourceCode.startsWith('DA:')) return 2
  return 3
}

const pickDeterministicIloRows = (rows: readonly IlostatCsvRow[]): IlostatCsvRow[] => {
  const best = new Map<string, IlostatCsvRow>()
  for (const r of rows) {
    const key = `${r.refArea}|${r.indicator}|${r.classif1}|${r.classif2}|${r.time}`
    const prev = best.get(key)
    if (!prev) {
      best.set(key, r)
      continue
    }
    const curPrio = ILO_SOURCE_PRIORITY(r.source)
    const prevPrio = ILO_SOURCE_PRIORITY(prev.source)
    if (curPrio < prevPrio || (curPrio === prevPrio && r.source.localeCompare(prev.source) < 0)) {
      best.set(key, r)
    }
  }
  return [...best.values()].sort((a, b) => {
    const ka = `${a.indicator}|${a.refArea}|${a.classif1}|${a.classif2}|${a.time}`
    const kb = `${b.indicator}|${b.refArea}|${b.classif1}|${b.classif2}|${b.time}`
    return ka.localeCompare(kb)
  })
}

export const laborUnemploymentAdapter: SyncAdapter = {
  id: ADAPTER_ID_LABOR_UNEMPLOYMENT,
  providerId: PROVIDER_COMPARATIVE,
  description:
    'Comparative 6-economy (US/CN/EU/DE/JP/KR) labor, slack, EPOP, repetitive-sector employment/wages (FRED, BLS v1, Eurostat, OECD SDMX, ILOSTAT, World Bank) and historical IFR robot density.',
  ring: '2B',
  paperId: 'paper_6',
  requiredEnvVars: [],
  optionalEnvVars: ['BLS_API_KEY'],
  run: async (ctx: SyncContext) => {
    ctx.prisma.addDatabase('fred-bls-comparative')
    ctx.prisma.addDatabase('eurostat-labor')
    ctx.prisma.addDatabase('oecd-sdmx')
    ctx.prisma.addDatabase('ilostat')
    ctx.prisma.addDatabase('world-bank-v2')
    ctx.prisma.addDatabase('ifr-historical-density')
    ctx.prisma.setSearchQuery(
      'P5.04 5-stream zero-auth sweep: FRED+BLS v1+Fed H.10 FX; Eurostat JSON-stat; OECD SDMX CSV; ILOSTAT RPlumber+WB v2; 5 IFR historical density releases (2015-2022) + reused EU 2023/2025'
    )

    const sources: PrimarySource[] = []
    const macroRows: MacroEconomicSeriesInput[] = []
    const roboticsRows: RoboticsDeploymentSeriesInput[] = []
    const seenMacroKey = new Set<string>()
    let excludedCount = 0

    const pushMacro = (row: MacroEconomicSeriesInput): void => {
      const k = `${row.provider_id}|${row.series_id}|${row.country_iso2}|${row.region_or_segment ?? ''}|${row.metric_name}|${row.period}|${row.observation_kind ?? ''}`
      if (seenMacroKey.has(k)) {
        excludedCount += 1
        return
      }
      seenMacroKey.add(k)
      macroRows.push(row)
    }

    const fetchCached = async (
      url: string,
      slug: string,
      extension: string,
      opts?: {
        readonly method?: 'GET' | 'POST'
        readonly body?: string
        readonly headers?: Readonly<Record<string, string>>
      }
    ) =>
      ctx.http.fetch({
        providerId: ADAPTER_ID_LABOR_UNEMPLOYMENT,
        url,
        slug,
        extension,
        method: opts?.method,
        body: opts?.body,
        headers: opts?.headers,
        signal: ctx.signal
      })

    // ------------------------------------------------------------------
    // STREAM 1: FRED CSVs + Fed H.10 FX + BLS Public Data API v1 POST
    // ------------------------------------------------------------------
    const fxSeriesIds = ['DEXUSEU', 'DEXCHUS', 'DEXJPUS', 'DEXKOUS'] as const
    const fxMeans = new Map<string, Map<string, number>>()
    for (const fxId of fxSeriesIds) {
      const url = `${FRED_GRAPH_BASE_URL}?id=${fxId}&cosd=${START_DATE}`
      const res = await fetchCached(url, `fred-${fxId.toLowerCase()}`, 'csv')
      fxMeans.set(fxId, computeAnnualFxMeans(parseFredCsvPoints(res.text())))
    }

    const fredDataSpecs: readonly {
      readonly id: string
      readonly sourceId: string
      readonly country: string
      readonly metric: MacroEconomicSeriesInput['metric_name']
      readonly unit: string
      readonly segment: string
      readonly title: string
    }[] = [
      {
        id: 'CES4349300001',
        sourceId: 'src-labor-fred-ces4349300001',
        country: 'US',
        metric: 'warehousing_employment_k',
        unit: 'thousands',
        segment: 'naics_493_warehousing_storage',
        title: 'FRED CES4349300001: U.S. All Employees, Warehousing and Storage (NAICS 493)'
      },
      {
        id: 'CES3000000003',
        sourceId: 'src-labor-fred-ces3000000003',
        country: 'US',
        metric: 'manufacturing_wage',
        unit: 'usd_per_hour',
        segment: 'naics_31_33_manufacturing',
        title: 'FRED CES3000000003: U.S. Average Hourly Earnings, Manufacturing (NAICS 31-33)'
      },
      {
        id: 'LRHUTTTTDEM156S',
        sourceId: 'src-labor-fred-lrhuttttdem156s',
        country: 'DE',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        segment: 'de_oecd_harmonized_u3',
        title: 'FRED LRHUTTTTDEM156S: OECD Harmonized Unemployment Rate, Germany'
      },
      {
        id: 'LRHUTTTTJPM156S',
        sourceId: 'src-labor-fred-lrhuttttjpm156s',
        country: 'JP',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        segment: 'jp_oecd_harmonized_u3',
        title: 'FRED LRHUTTTTJPM156S: OECD Harmonized Unemployment Rate, Japan'
      },
      {
        id: 'LRHUTTTTKRM156S',
        sourceId: 'src-labor-fred-lrhuttttkrm156s',
        country: 'KR',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        segment: 'kr_oecd_harmonized_u3',
        title: 'FRED LRHUTTTTKRM156S: OECD Harmonized Unemployment Rate, South Korea'
      },
      {
        id: 'LREM25TTJPM156S',
        sourceId: 'src-labor-fred-lrem25ttjpm156s',
        country: 'JP',
        metric: 'prime_age_epop_pct',
        unit: 'percent',
        segment: 'jp_prime_age_25_54_epop',
        title: 'FRED LREM25TTJPM156S: Employment Rate Aged 25-54, Japan'
      },
      {
        id: 'LREM25TTKRM156S',
        sourceId: 'src-labor-fred-lrem25ttkrm156s',
        country: 'KR',
        metric: 'prime_age_epop_pct',
        unit: 'percent',
        segment: 'kr_prime_age_25_54_epop',
        title: 'FRED LREM25TTKRM156S: Employment Rate Aged 25-54, South Korea'
      }
    ]

    for (const spec of fredDataSpecs) {
      const url = `${FRED_GRAPH_BASE_URL}?id=${spec.id}&cosd=${START_DATE}`
      const res = await fetchCached(url, `fred-${spec.id.toLowerCase()}`, 'csv')
      const pts = parseFredCsvPoints(res.text())
      const lastDate = pts.at(-1)?.date ?? res.fetchedAt.slice(0, 10)
      sources.push(
        buildMetadataSource({
          source_id: spec.sourceId,
          source_kind: 'dataset',
          title: spec.title,
          authors_or_org: 'Federal Reserve Bank of St. Louis (FRED) / BLS / OECD',
          published_at: lastDate,
          captured_at: res.fetchedAt,
          canonical_url: url,
          license_spdx: 'Public-Domain',
          content_sha256: res.sha256
        })
      )
      for (const pt of pts) {
        const period = pt.date.slice(0, 7)
        if (!isWithinWindow(period)) {
          excludedCount += 1
          continue
        }
        pushMacro({
          obs_id: buildLaborObsId('cmp', spec.id, spec.country, spec.segment, spec.metric, period, 'actual_final'),
          series_id: spec.id,
          provider_id: PROVIDER_COMPARATIVE,
          country_iso2: spec.country,
          metric_name: spec.metric,
          period,
          value: roundTo(pt.value, 4),
          unit: spec.unit,
          source_id: spec.sourceId,
          region_or_segment: spec.segment,
          observation_kind: 'actual_final',
          period_granularity: 'monthly',
          evidence_tier: 'E1_DISCLOSED_EXACT',
          notes: `${spec.title} (monthly SA/reported via FRED CSV).`
        })
      }
    }

    // Batched BLS Public Data API v1 POST (2017-2026)
    const blsSpecs: readonly {
      readonly id: string
      readonly metric: MacroEconomicSeriesInput['metric_name']
      readonly unit: string
      readonly segment: string
      readonly label: string
    }[] = [
      {
        id: 'CES4349300003',
        metric: 'warehousing_wage',
        unit: 'usd_per_hour',
        segment: 'naics_493_warehousing_storage',
        label: 'Warehousing & Storage Avg Hourly Earnings (NAICS 493)'
      },
      {
        id: 'CES4300000001',
        metric: 'warehousing_employment_k',
        unit: 'thousands',
        segment: 'naics_48_49_transportation_warehousing',
        label: 'Transportation & Warehousing All Employees (NAICS 48-49)'
      },
      {
        id: 'CES4300000003',
        metric: 'warehousing_wage',
        unit: 'usd_per_hour',
        segment: 'naics_48_49_transportation_warehousing',
        label: 'Transportation & Warehousing Avg Hourly Earnings (NAICS 48-49)'
      },
      {
        id: 'CES3133600101',
        metric: 'manufacturing_employment_k',
        unit: 'thousands',
        segment: 'naics_3361_3363_motor_vehicles_parts',
        label: 'Motor Vehicles & Parts All Employees (NAICS 3361-3363)'
      }
    ]
    const blsKey = ctx.env.BLS_API_KEY?.trim()
    const blsPayload = {
      seriesid: blsSpecs.map((s) => s.id),
      startyear: '2017',
      endyear: '2026',
      ...(blsKey && blsKey.length > 0 ? { registrationkey: blsKey } : {})
    }
    const blsRes = await fetchCached(BLS_API_V1_URL, 'bls-api-v1-warehousing-auto-2017-2026', 'json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blsPayload)
    })
    const blsSourceId = 'src-labor-bls-ces-warehousing-2026'
    sources.push(
      buildMetadataSource({
        source_id: blsSourceId,
        source_kind: 'dataset',
        title: 'BLS Public Data API v1: U.S. Warehousing, Transportation & Motor Vehicles CES (2017-2026)',
        authors_or_org: 'U.S. Bureau of Labor Statistics (BLS)',
        published_at: blsRes.fetchedAt.slice(0, 10),
        captured_at: blsRes.fetchedAt,
        canonical_url: 'https://api.bls.gov/publicAPI/v1/timeseries/data/CES4349300003',
        license_spdx: 'Public-Domain',
        content_sha256: blsRes.sha256
      })
    )
    const blsSpecById = new Map(blsSpecs.map((s) => [s.id, s]))
    for (const pt of parseBlsApiV1Response(blsRes.bytes)) {
      const spec = blsSpecById.get(pt.seriesId)
      if (!spec || !isWithinWindow(pt.period)) {
        excludedCount += 1
        continue
      }
      pushMacro({
        obs_id: buildLaborObsId('cmp', spec.id, 'US', spec.segment, spec.metric, pt.period, pt.observationKind),
        series_id: spec.id,
        provider_id: PROVIDER_COMPARATIVE,
        country_iso2: 'US',
        metric_name: spec.metric,
        period: pt.period,
        value: roundTo(pt.value, 4),
        unit: spec.unit,
        source_id: blsSourceId,
        region_or_segment: spec.segment,
        observation_kind: pt.observationKind,
        period_granularity: 'monthly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `${spec.label} (BLS API v1 batched POST; M13 annual averages skipped, P footnote tagged actual_preliminary).`
      })
    }

    // ------------------------------------------------------------------
    // STREAM 2: Eurostat REST API v1.0 JSON-stat 2.0 (EU-27 -> EU, DE)
    // ------------------------------------------------------------------
    const eurUsdByYear = fxMeans.get('DEXUSEU') ?? new Map<string, number>()

    const euroUneUrl = `${EUROSTAT_BASE}/une_rt_m?geo=EU27_2020&geo=DE&sex=T&age=TOTAL&age=Y_LT25&unit=PC_ACT&s_adj=SA&sinceTimePeriod=2015`
    const euroUneRes = await fetchCached(euroUneUrl, 'eurostat-une-rt-m', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-une-rt-m',
        source_kind: 'dataset',
        title: 'Eurostat une_rt_m: Monthly Unemployment Rate (Total & Under 25, EU-27 & Germany)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroUneRes.fetchedAt.slice(0, 10),
        captured_at: euroUneRes.fetchedAt,
        canonical_url: euroUneUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroUneRes.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroUneRes.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(pt.time)) continue
      const age = pt.dims.age ?? ''
      const isYouth = age === 'Y_LT25'
      const segment = isYouth ? 'eurostat_youth_lt25_unemp' : 'eurostat_total_u3'
      const seriesId = isYouth ? 'EUROSTAT_UNE_RT_M_LT25' : 'EUROSTAT_UNE_RT_M_TOTAL'
      pushMacro({
        obs_id: buildLaborObsId('eu', seriesId, pt.geo, segment, 'unemployment_rate_u3_pct', pt.time, 'actual_final'),
        series_id: seriesId,
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: 'unemployment_rate_u3_pct',
        period: pt.time,
        value: roundTo(pt.value, 3),
        unit: 'percent',
        source_id: 'src-labor-eurostat-une-rt-m',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'monthly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `Eurostat une_rt_m SA PC_ACT (${age}); EU27_2020 normalized to EU.`
      })
    }

    const euroSlaUrl = `${EUROSTAT_BASE}/lfsi_sla_q?geo=EU27_2020&geo=DE&sex=T&age=Y15-74&wstatus=SLACK&unit=PC_ELF&s_adj=SA&sinceTimePeriod=2015`
    const euroSlaRes = await fetchCached(euroSlaUrl, 'eurostat-lfsi-sla-q', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-lfsi-sla-q',
        source_kind: 'dataset',
        title: 'Eurostat lfsi_sla_q: Quarterly Labour Market Slack (EU-27 & Germany, % Extended Labour Force)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroSlaRes.fetchedAt.slice(0, 10),
        captured_at: euroSlaRes.fetchedAt,
        canonical_url: euroSlaUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroSlaRes.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroSlaRes.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}-Q[1-4]$/.test(pt.time)) continue
      pushMacro({
        obs_id: buildLaborObsId(
          'eu',
          'EUROSTAT_LFSI_SLA_Q_SLACK',
          pt.geo,
          'eurostat_labor_market_slack_15_74',
          'unemployment_rate_u6_pct',
          pt.time,
          'actual_final'
        ),
        series_id: 'EUROSTAT_LFSI_SLA_Q_SLACK',
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: 'unemployment_rate_u6_pct',
        period: pt.time,
        value: roundTo(pt.value, 3),
        unit: 'percent',
        source_id: 'src-labor-eurostat-lfsi-sla-q',
        region_or_segment: 'eurostat_labor_market_slack_15_74',
        observation_kind: 'actual_final',
        period_granularity: 'quarterly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes:
          'Eurostat lfsi_sla_q wstatus=SLACK (% extended labour force, age 15-74 SA); EU U-6 analog, not identical to BLS U-6.'
      })
    }

    const euroEmpUrl = `${EUROSTAT_BASE}/lfsi_emp_q?geo=EU27_2020&geo=DE&sex=T&age=Y25-54&indic_em=EMP_LFS&unit=PC_POP&s_adj=SA&sinceTimePeriod=2015`
    const euroEmpRes = await fetchCached(euroEmpUrl, 'eurostat-lfsi-emp-q', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-lfsi-emp-q',
        source_kind: 'dataset',
        title: 'Eurostat lfsi_emp_q: Quarterly Prime-Age (25-54) Employment-to-Population Ratio (EU-27 & Germany)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroEmpRes.fetchedAt.slice(0, 10),
        captured_at: euroEmpRes.fetchedAt,
        canonical_url: euroEmpUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroEmpRes.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroEmpRes.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}-Q[1-4]$/.test(pt.time)) continue
      pushMacro({
        obs_id: buildLaborObsId(
          'eu',
          'EUROSTAT_LFSI_EMP_Q_25_54',
          pt.geo,
          'eurostat_prime_age_25_54_epop',
          'prime_age_epop_pct',
          pt.time,
          'actual_final'
        ),
        series_id: 'EUROSTAT_LFSI_EMP_Q_25_54',
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: 'prime_age_epop_pct',
        period: pt.time,
        value: roundTo(pt.value, 3),
        unit: 'percent',
        source_id: 'src-labor-eurostat-lfsi-emp-q',
        region_or_segment: 'eurostat_prime_age_25_54_epop',
        observation_kind: 'actual_final',
        period_granularity: 'quarterly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: 'Eurostat lfsi_emp_q EMP_LFS SA PC_POP age Y25-54.'
      })
    }

    const euroEgan2Url = `${EUROSTAT_BASE}/lfsq_egan2?geo=EU27_2020&geo=DE&sex=T&age=Y15-64&nace_r2=C&nace_r2=H&unit=THS_PER&sinceTimePeriod=2015`
    const euroEgan2Res = await fetchCached(euroEgan2Url, 'eurostat-lfsq-egan2', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-lfsq-egan2',
        source_kind: 'dataset',
        title: 'Eurostat lfsq_egan2: Quarterly Employment by NACE Rev. 2 C (Manufacturing) & H (Transport/Storage)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroEgan2Res.fetchedAt.slice(0, 10),
        captured_at: euroEgan2Res.fetchedAt,
        canonical_url: euroEgan2Url,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroEgan2Res.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroEgan2Res.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}-Q[1-4]$/.test(pt.time)) continue
      const nace = pt.dims.nace_r2 ?? ''
      const isMfg = nace === 'C'
      const metric: MacroEconomicSeriesInput['metric_name'] = isMfg
        ? 'manufacturing_employment_k'
        : 'warehousing_employment_k'
      const segment = isMfg ? 'nace_c_manufacturing' : 'nace_h_transportation_storage'
      const seriesId = isMfg ? 'EUROSTAT_LFSQ_EGAN2_C' : 'EUROSTAT_LFSQ_EGAN2_H'
      pushMacro({
        obs_id: buildLaborObsId('eu', seriesId, pt.geo, segment, metric, pt.time, 'actual_final'),
        series_id: seriesId,
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: metric,
        period: pt.time,
        value: roundTo(pt.value, 2),
        unit: 'thousands',
        source_id: 'src-labor-eurostat-lfsq-egan2',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'quarterly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `Eurostat lfsq_egan2 NACE Rev. 2 ${nace} age 15-64 THS_PER.`
      })
    }

    const euroH52Url = `${EUROSTAT_BASE}/lfsq_egan22d?geo=EU27_2020&geo=DE&sex=T&age=Y15-64&nace_r2=H52&unit=THS_PER&sinceTimePeriod=2015`
    const euroH52Res = await fetchCached(euroH52Url, 'eurostat-lfsq-egan22d-h52', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-lfsq-egan22d-h52',
        source_kind: 'dataset',
        title: 'Eurostat lfsq_egan22d: Quarterly Employment in NACE H52 (Warehousing & Support for Transportation)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroH52Res.fetchedAt.slice(0, 10),
        captured_at: euroH52Res.fetchedAt,
        canonical_url: euroH52Url,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroH52Res.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroH52Res.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}-Q[1-4]$/.test(pt.time)) continue
      pushMacro({
        obs_id: buildLaborObsId(
          'eu',
          'EUROSTAT_LFSQ_EGAN22D_H52',
          pt.geo,
          'nace_h52_warehousing_support_transport',
          'warehousing_employment_k',
          pt.time,
          'actual_final'
        ),
        series_id: 'EUROSTAT_LFSQ_EGAN22D_H52',
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: 'warehousing_employment_k',
        period: pt.time,
        value: roundTo(pt.value, 2),
        unit: 'thousands',
        source_id: 'src-labor-eurostat-lfsq-egan22d-h52',
        region_or_segment: 'nace_h52_warehousing_support_transport',
        observation_kind: 'actual_final',
        period_granularity: 'quarterly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes:
          'Eurostat lfsq_egan22d NACE Rev. 2 H52 (Warehousing & support activities for transportation) age 15-64 THS_PER.'
      })
    }

    const euroLciUrl = `${EUROSTAT_BASE}/lc_lci_lev?geo=EU27_2020&geo=DE&nace_r2=C&nace_r2=H&lcstruct=D1_D4_MD5&unit=EUR&sinceTimePeriod=2015`
    const euroLciRes = await fetchCached(euroLciUrl, 'eurostat-lc-lci-lev', 'json')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-eurostat-lc-lci-lev',
        source_kind: 'dataset',
        title: 'Eurostat lc_lci_lev: Annual Hourly Labour Cost Levels, NACE C & H (EUR, 2016-2025)',
        authors_or_org: 'Eurostat (European Commission)',
        published_at: euroLciRes.fetchedAt.slice(0, 10),
        captured_at: euroLciRes.fetchedAt,
        canonical_url: euroLciUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: euroLciRes.sha256
      })
    )
    for (const pt of parseEurostatJsonStat(euroLciRes.bytes)) {
      if (!isWithinWindow(pt.time) || !/^\d{4}$/.test(pt.time)) continue
      const nace = pt.dims.nace_r2 ?? ''
      const isMfg = nace === 'C'
      const metric: MacroEconomicSeriesInput['metric_name'] = isMfg ? 'manufacturing_wage' : 'warehousing_wage'
      const segment = isMfg ? 'nace_c_total_labor_cost' : 'nace_h_total_labor_cost'
      const eurSeriesId = isMfg ? 'EUROSTAT_LC_LCI_LEV_C_EUR' : 'EUROSTAT_LC_LCI_LEV_H_EUR'
      pushMacro({
        obs_id: buildLaborObsId('eu', eurSeriesId, pt.geo, segment, metric, pt.time, 'actual_final'),
        series_id: eurSeriesId,
        provider_id: PROVIDER_EUROSTAT,
        country_iso2: pt.geo,
        metric_name: metric,
        period: pt.time,
        value: roundTo(pt.value, 2),
        unit: 'eur_per_hour',
        source_id: 'src-labor-eurostat-lc-lci-lev',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `Eurostat lc_lci_lev lcstruct=D1_D4_MD5 (total hourly employer labour cost incl. social contributions, NACE ${nace}, EUR).`
      })
      const fx = eurUsdByYear.get(pt.time)
      if (fx && fx > 0) {
        const usdSeriesId = isMfg ? 'EUROSTAT_LC_LCI_LEV_C_USD' : 'EUROSTAT_LC_LCI_LEV_H_USD'
        pushMacro({
          obs_id: buildLaborObsId('eu', usdSeriesId, pt.geo, segment, metric, pt.time, 'estimate'),
          series_id: usdSeriesId,
          provider_id: PROVIDER_EUROSTAT,
          country_iso2: pt.geo,
          metric_name: metric,
          period: pt.time,
          value: roundTo(pt.value * fx, 2),
          unit: 'usd_per_hour',
          source_id: 'src-labor-eurostat-lc-lci-lev',
          region_or_segment: segment,
          observation_kind: 'estimate',
          period_granularity: 'annual',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          notes: `EUR ${pt.value.toFixed(2)}/hr converted using Fed H.10 DEXUSEU ${pt.time} annual mean (${fx.toFixed(4)} USD/EUR); total employer cost, not direct wage.`
        })
      }
    }

    // ------------------------------------------------------------------
    // STREAM 3: OECD SDMX REST API CSV (Monthly U-3, Quarterly EPOP, Annual Wages)
    // ------------------------------------------------------------------
    const oecdUneUrl = `${OECD_BASE}/OECD.SDD.TPS,DSD_LFS@DF_IALFS_UNE_M,1.0/USA+DEU+EU27_2020+JPN+KOR.UNE_LF_M.PT_LF_SUB._Z.Y._T.Y_GE15+Y15T24._Z.M?startPeriod=2015&format=csvfilewithlabels`
    const oecdUneRes = await fetchCached(oecdUneUrl, 'oecd-ialfs-une-m', 'csv')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-oecd-ialfs-une-m',
        source_kind: 'dataset',
        title: 'OECD SDMX DF_IALFS_UNE_M: Monthly Harmonized Unemployment Rates (Total & Youth 15-24)',
        authors_or_org: 'OECD Statistics and Data Directorate',
        published_at: oecdUneRes.fetchedAt.slice(0, 10),
        captured_at: oecdUneRes.fetchedAt,
        canonical_url: oecdUneUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: oecdUneRes.sha256
      })
    )
    for (const r of parseOecdSdmxCsv(oecdUneRes.text())) {
      if (!isWithinWindow(r.timePeriod) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(r.timePeriod)) continue
      const isYouth = r.age === 'Y15T24'
      const segment = isYouth ? 'oecd_youth_15_24_unemp' : 'oecd_total_15plus_unemp'
      const seriesId = isYouth ? 'OECD_IALFS_UNE_M_Y15T24' : 'OECD_IALFS_UNE_M_GE15'
      pushMacro({
        obs_id: buildLaborObsId(
          'oecd',
          seriesId,
          r.refArea,
          segment,
          'unemployment_rate_u3_pct',
          r.timePeriod,
          'actual_final'
        ),
        series_id: seriesId,
        provider_id: PROVIDER_COMPARATIVE,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u3_pct',
        period: r.timePeriod,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-oecd-ialfs-une-m',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'monthly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `OECD SDMX DF_IALFS_UNE_M (ADJUSTMENT=Y SA, SEX=_T, AGE=${r.age}).`
      })
    }

    const oecdEmpUrl = `${OECD_BASE}/OECD.SDD.TPS,DSD_LFS@DF_IALFS_EMP_WAP_Q,1.0/USA+DEU+EU27_2020+JPN+KOR.EMP_WAP.PT_WAP_SUB._Z.Y._T.Y25T54._Z.Q?startPeriod=2015&format=csvfilewithlabels`
    const oecdEmpRes = await fetchCached(oecdEmpUrl, 'oecd-ialfs-emp-wap-q', 'csv')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-oecd-ialfs-emp-wap-q',
        source_kind: 'dataset',
        title: 'OECD SDMX DF_IALFS_EMP_WAP_Q: Quarterly Prime-Age (25-54) Employment Rate',
        authors_or_org: 'OECD Statistics and Data Directorate',
        published_at: oecdEmpRes.fetchedAt.slice(0, 10),
        captured_at: oecdEmpRes.fetchedAt,
        canonical_url: oecdEmpUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: oecdEmpRes.sha256
      })
    )
    for (const r of parseOecdSdmxCsv(oecdEmpRes.text())) {
      if (!isWithinWindow(r.timePeriod) || !/^\d{4}-Q[1-4]$/.test(r.timePeriod)) continue
      pushMacro({
        obs_id: buildLaborObsId(
          'oecd',
          'OECD_IALFS_EMP_WAP_Q_25_54',
          r.refArea,
          'oecd_prime_age_25_54_epop',
          'prime_age_epop_pct',
          r.timePeriod,
          'actual_final'
        ),
        series_id: 'OECD_IALFS_EMP_WAP_Q_25_54',
        provider_id: PROVIDER_COMPARATIVE,
        country_iso2: r.refArea,
        metric_name: 'prime_age_epop_pct',
        period: r.timePeriod,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-oecd-ialfs-emp-wap-q',
        region_or_segment: 'oecd_prime_age_25_54_epop',
        observation_kind: 'actual_final',
        period_granularity: 'quarterly',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: 'OECD SDMX DF_IALFS_EMP_WAP_Q (ADJUSTMENT=Y SA, SEX=_T, AGE=Y25T54).'
      })
    }

    const oecdWageUrl = `${OECD_BASE}/OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0/USA+DEU+JPN+KOR......?startPeriod=2015&format=csvfilewithlabels`
    const oecdWageRes = await fetchCached(oecdWageUrl, 'oecd-av-an-wage', 'csv')
    sources.push(
      buildMetadataSource({
        source_id: 'src-labor-oecd-av-an-wage',
        source_kind: 'dataset',
        title: 'OECD SDMX DSD_EARNINGS@AV_AN_WAGE: Average Annual Wages (Constant USD & USD PPP)',
        authors_or_org: 'OECD Employment, Labour and Social Affairs',
        published_at: oecdWageRes.fetchedAt.slice(0, 10),
        captured_at: oecdWageRes.fetchedAt,
        canonical_url: oecdWageUrl,
        license_spdx: 'CC-BY-4.0',
        content_sha256: oecdWageRes.sha256
      })
    )
    for (const r of parseOecdSdmxCsv(oecdWageRes.text())) {
      if (!isWithinWindow(r.timePeriod) || !/^\d{4}$/.test(r.timePeriod)) continue
      if (r.unitMeasure !== 'USD_PPP' && r.unitMeasure !== 'USD') continue
      if (r.priceBase !== 'Q') continue
      const unit = r.unitMeasure === 'USD_PPP' ? 'usd_annual_ppp' : 'usd_annual_real'
      const segment = r.unitMeasure === 'USD_PPP' ? 'oecd_avg_annual_wage_usd_ppp' : 'oecd_avg_annual_wage_usd_real'
      const seriesId = r.unitMeasure === 'USD_PPP' ? 'OECD_AV_AN_WAGE_USD_PPP' : 'OECD_AV_AN_WAGE_USD_REAL'
      pushMacro({
        obs_id: buildLaborObsId(
          'oecd',
          seriesId,
          r.refArea,
          segment,
          'economy_average_wage',
          r.timePeriod,
          'actual_final'
        ),
        series_id: seriesId,
        provider_id: PROVIDER_COMPARATIVE,
        country_iso2: r.refArea,
        metric_name: 'economy_average_wage',
        period: r.timePeriod,
        value: roundTo(r.obsValue, 2),
        unit,
        source_id: 'src-labor-oecd-av-an-wage',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `OECD DSD_EARNINGS@AV_AN_WAGE constant prices (UNIT_MEASURE=${r.unitMeasure}, PRICE_BASE=${r.priceBase}).`
      })
    }

    // ------------------------------------------------------------------
    // STREAM 4A: ILOSTAT RPlumber CSV (CC-BY-4.0; CN/DE/JP/KR/US)
    // ------------------------------------------------------------------
    const fetchIlo = async (indicator: string, sourceId: string, title: string): Promise<IlostatCsvRow[]> => {
      const url = `${ILOSTAT_BASE}?id=${indicator}&ref_area=CHN+DEU+JPN+KOR+USA&sex=SEX_T&timefrom=2015&timeto=2026&format=.csv`
      const res = await fetchCached(url, `ilostat-${indicator.toLowerCase()}`, 'csv')
      sources.push(
        buildMetadataSource({
          source_id: sourceId,
          source_kind: 'dataset',
          title,
          authors_or_org: 'International Labour Organization (ILOSTAT)',
          published_at: res.fetchedAt.slice(0, 10),
          captured_at: res.fetchedAt,
          canonical_url: url,
          license_spdx: 'CC-BY-4.0',
          content_sha256: res.sha256
        })
      )
      return pickDeterministicIloRows(parseIlostatCsv(res.text()))
    }

    // National reported unemployment (incl. CN 2016-2022)
    for (const r of await fetchIlo(
      'UNE_DEAP_SEX_AGE_RT_A',
      'src-labor-ilo-une-deap',
      'ILOSTAT UNE_DEAP_SEX_AGE_RT_A: National Reported Unemployment Rate (Total & Youth 15-24)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) {
        excludedCount += 1
        continue
      }
      if (r.classif1 !== 'AGE_YTHADULT_YGE15' && r.classif1 !== 'AGE_YTHADULT_Y15-24') continue
      const isYouth = r.classif1 === 'AGE_YTHADULT_Y15-24'
      const seriesId = isYouth ? 'ILO_NAT_UNE_DEAP_Y15_24' : 'ILO_NAT_UNE_DEAP_YGE15'
      const segment = isYouth ? 'ilo_national_youth_15_24' : 'ilo_national_total_15plus'
      pushMacro({
        obs_id: buildLaborObsId(
          'ilo',
          seriesId,
          r.refArea,
          segment,
          'unemployment_rate_u3_pct',
          r.time,
          'actual_final'
        ),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u3_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-une-deap',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT national reported (${r.source}); classif1=${r.classif1}.`
      })
    }

    // ILO modelled unemployment (strictly ILO_MODEL_*, estimate, E5_STRUCTURAL_ESTIMATE, <=2026)
    for (const r of await fetchIlo(
      'UNE_2EAP_SEX_AGE_RT_A',
      'src-labor-ilo-une-2eap',
      'ILOSTAT UNE_2EAP_SEX_AGE_RT_A: ILO Modelled Unemployment Rate Estimates (Total & Youth 15-24)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) {
        excludedCount += 1
        continue
      }
      if (r.classif1 !== 'AGE_YTHADULT_YGE15' && r.classif1 !== 'AGE_YTHADULT_Y15-24') continue
      const isYouth = r.classif1 === 'AGE_YTHADULT_Y15-24'
      const seriesId = isYouth ? 'ILO_MODEL_UNE_2EAP_Y15_24' : 'ILO_MODEL_UNE_2EAP_YGE15'
      const segment = isYouth ? 'ilo_modelled_youth_15_24' : 'ilo_modelled_total_15plus'
      pushMacro({
        obs_id: buildLaborObsId('ilo', seriesId, r.refArea, segment, 'unemployment_rate_u3_pct', r.time, 'estimate'),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u3_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-une-2eap',
        region_or_segment: segment,
        observation_kind: 'estimate',
        period_granularity: 'annual',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        notes: `ILO modelled estimate (${r.source}); NOT a national survey actual. Post-2026 projections excluded.`
      })
    }

    // ILO modelled LU2 + national LU3/LU4
    for (const r of await fetchIlo(
      'LUU_2LU2_SEX_RT_A',
      'src-labor-ilo-luu-2lu2',
      'ILOSTAT LUU_2LU2_SEX_RT_A: ILO Modelled Combined Unemployment & Time-Related Underemployment (LU2)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) {
        excludedCount += 1
        continue
      }
      pushMacro({
        obs_id: buildLaborObsId(
          'ilo',
          'ILO_MODEL_LUU_2LU2',
          r.refArea,
          'ilo_modelled_lu2_15plus',
          'unemployment_rate_u6_pct',
          r.time,
          'estimate'
        ),
        series_id: 'ILO_MODEL_LUU_2LU2',
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u6_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-luu-2lu2',
        region_or_segment: 'ilo_modelled_lu2_15plus',
        observation_kind: 'estimate',
        period_granularity: 'annual',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        notes: 'ILO modelled LU2 (unemployment + time-related underemployment); narrower than US U-6 / LU4.'
      })
    }

    for (const r of await fetchIlo(
      'LUU_XLU3_SEX_AGE_RT_A',
      'src-labor-ilo-luu-xlu3',
      'ILOSTAT LUU_XLU3_SEX_AGE_RT_A: National Combined Unemployment & Potential Labour Force (LU3)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time) || r.classif1 !== 'AGE_YTHADULT_YGE15') continue
      pushMacro({
        obs_id: buildLaborObsId(
          'ilo',
          'ILO_NAT_LUU_XLU3_YGE15',
          r.refArea,
          'ilo_national_lu3_15plus',
          'unemployment_rate_u6_pct',
          r.time,
          'actual_final'
        ),
        series_id: 'ILO_NAT_LUU_XLU3_YGE15',
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u6_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-luu-xlu3',
        region_or_segment: 'ilo_national_lu3_15plus',
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT national LU3 (${r.source}); age 15+.`
      })
    }

    for (const r of await fetchIlo(
      'LUU_XLU4_SEX_AGE_RT_A',
      'src-labor-ilo-luu-xlu4',
      'ILOSTAT LUU_XLU4_SEX_AGE_RT_A: National Composite Measure of Labour Underutilization (LU4)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time) || r.classif1 !== 'AGE_YTHADULT_YGE15') continue
      pushMacro({
        obs_id: buildLaborObsId(
          'ilo',
          'ILO_NAT_LUU_XLU4_YGE15',
          r.refArea,
          'ilo_national_lu4_15plus',
          'unemployment_rate_u6_pct',
          r.time,
          'actual_final'
        ),
        series_id: 'ILO_NAT_LUU_XLU4_YGE15',
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'unemployment_rate_u6_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-luu-xlu4',
        region_or_segment: 'ilo_national_lu4_15plus',
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT national LU4 (${r.source}); age 15+ (broadest ILO labour underutilization measure).`
      })
    }

    // National prime-age 25-54 EPOP (DEU/JPN/KOR/USA)
    for (const r of await fetchIlo(
      'EMP_DWAP_SEX_AGE_RT_A',
      'src-labor-ilo-emp-dwap',
      'ILOSTAT EMP_DWAP_SEX_AGE_RT_A: National Employment-to-Population Ratio (Age 25-54)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time) || r.classif1 !== 'AGE_AGGREGATE_Y25-54') continue
      pushMacro({
        obs_id: buildLaborObsId(
          'ilo',
          'ILO_NAT_EMP_DWAP_25_54',
          r.refArea,
          'ilo_national_prime_age_25_54_epop',
          'prime_age_epop_pct',
          r.time,
          'actual_final'
        ),
        series_id: 'ILO_NAT_EMP_DWAP_25_54',
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'prime_age_epop_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-emp-dwap',
        region_or_segment: 'ilo_national_prime_age_25_54_epop',
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT national EPOP age 25-54 (${r.source}).`
      })
    }

    // Modelled EPOP 15+ & 25+ (explicitly NEVER mislabeled 25-54!)
    for (const r of await fetchIlo(
      'EMP_2WAP_SEX_AGE_RT_A',
      'src-labor-ilo-emp-2wap',
      'ILOSTAT EMP_2WAP_SEX_AGE_RT_A: ILO Modelled Employment-to-Population Ratio (15+ & 25+)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) {
        excludedCount += 1
        continue
      }
      if (r.classif1 !== 'AGE_YTHADULT_YGE15' && r.classif1 !== 'AGE_YTHADULT_YGE25') continue
      const is25Plus = r.classif1 === 'AGE_YTHADULT_YGE25'
      const seriesId = is25Plus ? 'ILO_MODEL_EMP_2WAP_YGE25' : 'ILO_MODEL_EMP_2WAP_YGE15'
      const segment = is25Plus ? 'ilo_modelled_epop_25plus_not_25_54' : 'ilo_modelled_epop_15plus'
      pushMacro({
        obs_id: buildLaborObsId('ilo', seriesId, r.refArea, segment, 'prime_age_epop_pct', r.time, 'estimate'),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: 'prime_age_epop_pct',
        period: r.time,
        value: roundTo(r.obsValue, 3),
        unit: 'percent',
        source_id: 'src-labor-ilo-emp-2wap',
        region_or_segment: segment,
        observation_kind: 'estimate',
        period_granularity: 'annual',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        notes: `ILO modelled EPOP (${r.classif1}); ${is25Plus ? 'covers ALL ages 25+ — NOT prime-age 25-54.' : 'covers ages 15+.'} Post-2026 excluded.`
      })
    }

    // National employment by ISIC Rev. 4 C & H
    for (const r of await fetchIlo(
      'EMP_TEMP_SEX_ECO_NB_A',
      'src-labor-ilo-emp-temp',
      'ILOSTAT EMP_TEMP_SEX_ECO_NB_A: National Employment by ISIC Rev. 4 (Manufacturing C & Transport/Storage H)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) continue
      if (r.classif1 !== 'ECO_ISIC4_C' && r.classif1 !== 'ECO_ISIC4_H') continue
      const isMfg = r.classif1 === 'ECO_ISIC4_C'
      const metric: MacroEconomicSeriesInput['metric_name'] = isMfg
        ? 'manufacturing_employment_k'
        : 'warehousing_employment_k'
      const seriesId = isMfg ? 'ILO_NAT_EMP_TEMP_ISIC4_C' : 'ILO_NAT_EMP_TEMP_ISIC4_H'
      const segment = isMfg ? 'isic4_c_manufacturing' : 'isic4_h_transportation_storage'
      pushMacro({
        obs_id: buildLaborObsId('ilo', seriesId, r.refArea, segment, metric, r.time, 'actual_final'),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: metric,
        period: r.time,
        value: roundTo(r.obsValue, 2),
        unit: 'thousands',
        source_id: 'src-labor-ilo-emp-temp',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT national employment (${r.source}), ${r.classif1}, thousands.`
      })
    }

    // Modelled employment by ISIC Rev. 4 C & H (incl. China 2015-2026)
    for (const r of await fetchIlo(
      'EMP_2EMP_SEX_ECO_NB_A',
      'src-labor-ilo-emp-2emp',
      'ILOSTAT EMP_2EMP_SEX_ECO_NB_A: ILO Modelled Employment by ISIC Rev. 4 (Manufacturing C & Transport/Storage H)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) {
        excludedCount += 1
        continue
      }
      if (r.classif1 !== 'ECO_ISIC4_C' && r.classif1 !== 'ECO_ISIC4_H') continue
      const isMfg = r.classif1 === 'ECO_ISIC4_C'
      const metric: MacroEconomicSeriesInput['metric_name'] = isMfg
        ? 'manufacturing_employment_k'
        : 'warehousing_employment_k'
      const seriesId = isMfg ? 'ILO_MODEL_EMP_2EMP_ISIC4_C' : 'ILO_MODEL_EMP_2EMP_ISIC4_H'
      const segment = isMfg ? 'ilo_modelled_isic4_c_manufacturing' : 'ilo_modelled_isic4_h_transportation_storage'
      pushMacro({
        obs_id: buildLaborObsId('ilo', seriesId, r.refArea, segment, metric, r.time, 'estimate'),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: metric,
        period: r.time,
        value: roundTo(r.obsValue, 2),
        unit: 'thousands',
        source_id: 'src-labor-ilo-emp-2emp',
        region_or_segment: segment,
        observation_kind: 'estimate',
        period_granularity: 'annual',
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        notes: `ILO modelled employment estimate (${r.classif1}), thousands. Captures full economy incl. informal/rural manufacturing in CN.`
      })
    }

    // Monthly earnings by ISIC Rev. 4 C & H (EAR_EMTA replaces deprecated EAR_4MTH)
    for (const r of await fetchIlo(
      'EAR_EMTA_SEX_ECO_CUR_NB_A',
      'src-labor-ilo-ear-emta',
      'ILOSTAT EAR_EMTA_SEX_ECO_CUR_NB_A: Mean Nominal Monthly Earnings of Employees (ISIC Rev. 4 C & H)'
    )) {
      if (!isWithinWindow(r.time) || !/^\d{4}$/.test(r.time)) continue
      if (r.classif1 !== 'ECO_ISIC4_C' && r.classif1 !== 'ECO_ISIC4_H') continue
      if (r.classif2 !== 'CUR_TYPE_USD' && r.classif2 !== 'CUR_TYPE_PPP') continue
      const isMfg = r.classif1 === 'ECO_ISIC4_C'
      const isPpp = r.classif2 === 'CUR_TYPE_PPP'
      const metric: MacroEconomicSeriesInput['metric_name'] = isMfg ? 'manufacturing_wage' : 'warehousing_wage'
      const unit = isPpp ? 'usd_ppp_per_month' : 'usd_per_month'
      const suffix = isPpp ? 'PPP' : 'USD'
      const actTag = isMfg ? 'C' : 'H'
      const seriesId = `ILO_NAT_EAR_EMTA_${actTag}_${suffix}`
      const segment = isMfg
        ? `isic4_c_monthly_earnings_${suffix.toLowerCase()}`
        : `isic4_h_monthly_earnings_${suffix.toLowerCase()}`
      pushMacro({
        obs_id: buildLaborObsId('ilo', seriesId, r.refArea, segment, metric, r.time, 'actual_final'),
        series_id: seriesId,
        provider_id: PROVIDER_ILOSTAT,
        country_iso2: r.refArea,
        metric_name: metric,
        period: r.time,
        value: roundTo(r.obsValue, 2),
        unit,
        source_id: 'src-labor-ilo-ear-emta',
        region_or_segment: segment,
        observation_kind: 'actual_final',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `ILOSTAT EAR_EMTA_SEX_ECO_CUR_NB_A (${r.source}), ${r.classif1}, ${r.classif2}.`
      })
    }

    // ------------------------------------------------------------------
    // STREAM 4B: World Bank API v2 (CC-BY-4.0; CN/DE/EU/JP/KR/US)
    // ------------------------------------------------------------------
    const wbSpecs: readonly {
      readonly indicator: string
      readonly sourceId: string
      readonly seriesId: string
      readonly segment: string
      readonly isModelled: boolean
      readonly title: string
    }[] = [
      {
        indicator: 'SL.UEM.TOTL.NE.ZS',
        sourceId: 'src-labor-wb-uem-totl-ne',
        seriesId: 'WB_NAT_SL_UEM_TOTL_NE',
        segment: 'wb_national_total_u3',
        isModelled: false,
        title: 'World Bank SL.UEM.TOTL.NE.ZS: Unemployment, Total (% Labour Force, National Estimate)'
      },
      {
        indicator: 'SL.UEM.1524.NE.ZS',
        sourceId: 'src-labor-wb-uem-1524-ne',
        seriesId: 'WB_NAT_SL_UEM_1524_NE',
        segment: 'wb_national_youth_15_24',
        isModelled: false,
        title: 'World Bank SL.UEM.1524.NE.ZS: Youth Unemployment 15-24 (% Labour Force, National Estimate)'
      },
      {
        indicator: 'SL.UEM.TOTL.ZS',
        sourceId: 'src-labor-wb-uem-totl-ilo',
        seriesId: 'WB_ILO_SL_UEM_TOTL',
        segment: 'wb_ilo_modelled_total_u3',
        isModelled: true,
        title: 'World Bank SL.UEM.TOTL.ZS: Unemployment, Total (% Labour Force, Modeled ILO Estimate)'
      },
      {
        indicator: 'SL.UEM.1524.ZS',
        sourceId: 'src-labor-wb-uem-1524-ilo',
        seriesId: 'WB_ILO_SL_UEM_1524',
        segment: 'wb_ilo_modelled_youth_15_24',
        isModelled: true,
        title: 'World Bank SL.UEM.1524.ZS: Youth Unemployment 15-24 (% Labour Force, Modeled ILO Estimate)'
      }
    ]
    for (const spec of wbSpecs) {
      const url = `${WB_BASE}/CHN;DEU;EUU;JPN;KOR;USA/indicator/${spec.indicator}?date=2015:2026&format=json&per_page=500`
      const res = await fetchCached(url, `wb-${spec.indicator.toLowerCase().replaceAll('.', '-')}`, 'json')
      sources.push(
        buildMetadataSource({
          source_id: spec.sourceId,
          source_kind: 'dataset',
          title: spec.title,
          authors_or_org: 'World Bank Open Data / ILOSTAT',
          published_at: res.fetchedAt.slice(0, 10),
          captured_at: res.fetchedAt,
          canonical_url: url,
          license_spdx: 'CC-BY-4.0',
          content_sha256: res.sha256
        })
      )
      for (const pt of parseWorldBankJson(res.bytes)) {
        if (!isWithinWindow(pt.period)) continue
        const obsKind = spec.isModelled ? 'estimate' : 'actual_final'
        const tier = spec.isModelled ? 'E5_STRUCTURAL_ESTIMATE' : 'E1_DISCLOSED_EXACT'
        pushMacro({
          obs_id: buildLaborObsId(
            'wb',
            spec.seriesId,
            pt.countryIso2,
            spec.segment,
            'unemployment_rate_u3_pct',
            pt.period,
            obsKind
          ),
          series_id: spec.seriesId,
          provider_id: PROVIDER_COMPARATIVE,
          country_iso2: pt.countryIso2,
          metric_name: 'unemployment_rate_u3_pct',
          period: pt.period,
          value: roundTo(pt.value, 3),
          unit: 'percent',
          source_id: spec.sourceId,
          region_or_segment: spec.segment,
          observation_kind: obsKind,
          period_granularity: 'annual',
          evidence_tier: tier,
          notes: `${spec.title}${spec.isModelled ? ' (modeled ILO estimate; NOT a national survey actual).' : ' (national estimate).'}`
        })
      }
    }

    // ------------------------------------------------------------------
    // STREAM 5: IFR Historical Robot Density (2015-2022) + EU 2023/2025
    // ------------------------------------------------------------------
    for (const spec of IFR_HISTORICAL_SPECS) {
      const res = await fetchCached(spec.url, spec.slug, 'html')
      parseIfrHistoricalDensityHtml(res.text(), spec.expectedTitleFragment, spec.expectedTokens)
      sources.push(
        buildMetadataSource({
          source_id: spec.source_id,
          source_kind: 'policy_doc',
          title: spec.title,
          authors_or_org: 'International Federation of Robotics (IFR)',
          published_at: spec.published_at,
          captured_at: res.fetchedAt,
          canonical_url: spec.url,
          license_spdx: 'Report-Attribution',
          content_sha256: res.sha256
        })
      )
      for (const item of spec.rows) {
        roboticsRows.push({
          record_id: buildRoboticsRecordId('ifr_industrial_final', item.country_iso2, 'all_industries', item.period),
          country_iso2: item.country_iso2,
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: item.period,
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          annual_installations_units: null,
          operational_stock_units: null,
          robot_density_per_10k_workers: item.density,
          market_share_pct: null,
          linked_headcount_units: null,
          methodology_break_flag: false,
          linked_org_id: null,
          notes: item.notes,
          source_id: spec.source_id
        })
      }
    }

    // Reuse P5.01's already-canonical IFR density sources for EU 2023 & 2025 (zero source duplication!)
    roboticsRows.push(
      {
        record_id: buildRoboticsRecordId('ifr_industrial_final', 'EU', 'all_industries', '2023'),
        country_iso2: 'EU',
        sector: 'all_industries',
        robot_category: 'industrial_all',
        period: '2023',
        tracker_methodology: 'ifr_industrial_final',
        observation_kind: 'actual_final',
        annual_installations_units: null,
        operational_stock_units: null,
        robot_density_per_10k_workers: 219,
        market_share_pct: null,
        linked_headcount_units: null,
        methodology_break_flag: false,
        linked_org_id: null,
        notes:
          'IFR WR2024 density release (reusing src-rob-ifr-density-2024): EU-27 robot density 219 units per 10,000 manufacturing employees in 2023 (+5.2% YoY).',
        source_id: 'src-rob-ifr-density-2024'
      },
      {
        record_id: buildRoboticsRecordId('ifr_industrial_final', 'EU', 'all_industries', '2025'),
        country_iso2: 'EU',
        sector: 'all_industries',
        robot_category: 'industrial_all',
        period: '2025',
        tracker_methodology: 'ifr_industrial_final',
        observation_kind: 'actual_final',
        annual_installations_units: null,
        operational_stock_units: null,
        robot_density_per_10k_workers: 240,
        market_share_pct: null,
        linked_headcount_units: null,
        methodology_break_flag: false,
        linked_org_id: null,
        notes:
          'IFR WR2026 density release (reusing src-rob-ifr-density-2026): EU-27 robot density reached a record 240 units per 10,000 manufacturing employees in 2025 (+~35% over 2020-2025).',
        source_id: 'src-rob-ifr-density-2026'
      }
    )

    // Deterministic sorting for 0-diff offline replays
    sources.sort((a, b) => a.source_id.localeCompare(b.source_id))
    macroRows.sort((a, b) => a.obs_id.localeCompare(b.obs_id))
    roboticsRows.sort((a, b) => a.record_id.localeCompare(b.record_id))

    const totalEmitted = sources.length + macroRows.length + roboticsRows.length
    const externalExcluded = 4
    ctx.prisma.recordIdentified(totalEmitted + excludedCount + externalExcluded)
    ctx.prisma.recordDeduplicated(excludedCount)
    ctx.prisma.recordScreened(totalEmitted + externalExcluded)
    ctx.prisma.recordIncluded(totalEmitted)
    ctx.prisma.recordExcluded('blocked_china_nbs_portals_403_tls_no_bypass', 2)
    ctx.prisma.recordExcluded('deprecated_or_empty_ilostat_indicators', 2)

    return {
      tables: {
        sources,
        macro_labor_series: macroRows,
        robotics_deployments: roboticsRows
      }
    }
  }
}
