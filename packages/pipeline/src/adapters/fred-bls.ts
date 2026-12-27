import type { MacroEconomicSeriesInput, PrimarySource, SociologyIndicator } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { parseXlsxWorkbook } from '../xlsx.ts'

export const PROVIDER_FRED_BLS = 'fred-bls'
export const DEFAULT_BLS_WEB_USER_AGENT = 'ai-research/0.1 (nikdelvin.dev@gmail.com)'
export const FRED_GRAPH_BASE_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv'
export const BLS_API_V1_URL = 'https://api.bls.gov/publicAPI/v1/timeseries/data/'
export const CENSUS_C30_PRIVSA_URL = 'https://www.census.gov/construction/c30/xlsx/privsatime.xlsx'
export const NYFED_BASE_URL = 'https://www.newyorkfed.org/medialibrary/research/interactives/data/college-labor-market'

export const NYFED_CSV_URLS = {
  unemployment: `${NYFED_BASE_URL}/college-labor-unemployment-data.csv`,
  underemployment: `${NYFED_BASE_URL}/college-labor-underemployment-data.csv`,
  wages: `${NYFED_BASE_URL}/college-labor-wages-data.csv`,
  outcomesByMajor: `${NYFED_BASE_URL}/college-labor-outcomes-by-major-data.csv`
} as const

export const NYFED_MAJORS_REFERENCE_YEAR = '2024'

export const BLS_CPS_11B_URLS: readonly { readonly year: number; readonly url: string }[] = [
  { year: 2019, url: 'https://www.bls.gov/cps/aa2019/cpsaat11b.htm' },
  { year: 2020, url: 'https://www.bls.gov/cps/aa2020/cpsaat11b.htm' },
  { year: 2021, url: 'https://www.bls.gov/cps/aa2021/cpsaat11b.htm' },
  { year: 2022, url: 'https://www.bls.gov/cps/aa2022/cpsaat11b.htm' },
  { year: 2023, url: 'https://www.bls.gov/cps/data/aa2023/cpsaat11b.htm' },
  { year: 2024, url: 'https://www.bls.gov/cps/data/aa2024/cpsaat11b.htm' },
  { year: 2025, url: 'https://www.bls.gov/cps/cpsaat11b.htm' }
]

export const INDEED_FRED_SERIES = [
  { id: 'IHLIDXUS', segment: 'indeed_all_postings', label: 'Indeed U.S. Total Job Postings' },
  { id: 'IHLIDXUSTPSOFTDEVE', segment: 'indeed_software_development', label: 'Indeed U.S. Software Development' },
  { id: 'IHLIDXUSTPMARK', segment: 'indeed_marketing', label: 'Indeed U.S. Marketing' },
  { id: 'IHLIDXUSTPMATH', segment: 'indeed_mathematics', label: 'Indeed U.S. Mathematics' }
] as const

export const BLS_API_BATCH_SERIES = [
  { id: 'CES5051320001', kind: 'emp', segment: 'naics_5132_software_publishers', label: 'Software Publishers' },
  { id: 'CES5051320003', kind: 'wage', segment: 'naics_5132_software_publishers', label: 'Software Publishers' },
  {
    id: 'CES5051800001',
    kind: 'emp',
    segment: 'naics_518_computing_infra_data_processing',
    label: 'Computing Infrastructure, Data Processing & Web Hosting'
  },
  {
    id: 'CES5051800003',
    kind: 'wage',
    segment: 'naics_518_computing_infra_data_processing',
    label: 'Computing Infrastructure, Data Processing & Web Hosting'
  },
  {
    id: 'CES6054000001',
    kind: 'emp',
    segment: 'naics_54_prof_sci_tech_services',
    label: 'Professional, Scientific & Technical Services'
  },
  {
    id: 'CES6054000003',
    kind: 'wage',
    segment: 'naics_54_prof_sci_tech_services',
    label: 'Professional, Scientific & Technical Services'
  },
  { id: 'CES6054110001', kind: 'emp', segment: 'naics_5411_legal_services', label: 'Legal Services' },
  { id: 'CES6054110003', kind: 'wage', segment: 'naics_5411_legal_services', label: 'Legal Services' },
  {
    id: 'CES6054120001',
    kind: 'emp',
    segment: 'naics_5412_accounting_tax_payroll',
    label: 'Accounting, Tax Preparation, Bookkeeping & Payroll'
  },
  {
    id: 'CES6054120003',
    kind: 'wage',
    segment: 'naics_5412_accounting_tax_payroll',
    label: 'Accounting, Tax Preparation, Bookkeeping & Payroll'
  },
  {
    id: 'CES6054150001',
    kind: 'emp',
    segment: 'naics_5415_computer_systems_design',
    label: 'Computer Systems Design & Related Services'
  },
  {
    id: 'CES6054150003',
    kind: 'wage',
    segment: 'naics_5415_computer_systems_design',
    label: 'Computer Systems Design & Related Services'
  },
  {
    id: 'CES6054160001',
    kind: 'emp',
    segment: 'naics_5416_management_consulting',
    label: 'Management, Scientific & Technical Consulting'
  },
  {
    id: 'CES6054160003',
    kind: 'wage',
    segment: 'naics_5416_management_consulting',
    label: 'Management, Scientific & Technical Consulting'
  },
  {
    id: 'CES6054170001',
    kind: 'emp',
    segment: 'naics_5417_scientific_rd',
    label: 'Scientific R&D Services'
  },
  {
    id: 'CES6054170003',
    kind: 'wage',
    segment: 'naics_5417_scientific_rd',
    label: 'Scientific R&D Services'
  },
  {
    id: 'JTS510000000000000HIR',
    kind: 'jolts',
    segment: 'naics_51_information',
    label: 'Information Sector JOLTS Hires Rate'
  }
] as const

export const TARGET_NYFED_MAJORS = [
  'Computer Engineering',
  'Computer Science',
  'Information Systems & Management',
  'Mathematics',
  'Finance',
  'Accounting',
  'Economics',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Aerospace Engineering',
  'Communications',
  'Liberal Arts',
  'Overall'
] as const

const TARGET_NYFED_MAJOR_SET: ReadonlySet<string> = new Set(TARGET_NYFED_MAJORS)

export const TARGET_CPS_11B_OCCUPATIONS: readonly { readonly exactLabel: string; readonly slug: string }[] = [
  { exactLabel: 'Total employed', slug: 'total_employed' },
  {
    exactLabel: 'Management, professional, and related occupations',
    slug: 'management_professional_related'
  },
  { exactLabel: 'Computer and mathematical occupations', slug: 'computer_and_mathematical' },
  { exactLabel: 'Software developers', slug: 'software_developers' },
  { exactLabel: 'Computer programmers', slug: 'computer_programmers' },
  { exactLabel: 'Web developers', slug: 'web_developers' },
  { exactLabel: 'Accountants and auditors', slug: 'accountants_and_auditors' },
  { exactLabel: 'Paralegals and legal assistants', slug: 'paralegals_and_legal_assistants' },
  { exactLabel: 'Customer service representatives', slug: 'customer_service_representatives' }
]

const TARGET_CPS_OCC_BY_LABEL = new Map<string, string>(TARGET_CPS_11B_OCCUPATIONS.map((o) => [o.exactLabel, o.slug]))

const SRC_FRED_BEA_NIPA = 'src-fred-bea-nipa-capex-labor-2026'
const SRC_FRED_BLS_MACRO = 'src-fred-bls-labor-productivity-2026'
const SRC_FRED_CPI = 'src-fred-cpiaucsl-deflator-2026'
const SRC_FRED_INDEED = 'src-fred-indeed-job-postings-2026'
const SRC_BLS_API_V1 = 'src-bls-api-v1-naics51-54-2026'
const SRC_CENSUS_C30 = 'src-census-c30-privsatime-2026'
const SRC_NYFED_UNEMP = 'src-nyfed-college-unemployment-2026'
const SRC_NYFED_UNDEREMP = 'src-nyfed-college-underemployment-2026'
const SRC_NYFED_WAGES = 'src-nyfed-college-wages-2026'
const SRC_NYFED_MAJORS = 'src-nyfed-college-outcomes-by-major-2024'
const SRC_BLS_CPS_11B = 'src-bls-cps-table11b-2019-2025'

const REAL_WAGE_BASE_MONTH = '2022-11'
const TRANSFORMER_ERA_START = '2017-01'
const CENSUS_MONTHLY_START = '2017-01'

interface FredSeriesSpec {
  readonly id: string
  readonly cosd: string
  readonly source: 'bea' | 'bls' | 'cpi'
}

export const FRED_SERIES_CONFIG: readonly FredSeriesSpec[] = [
  // Quarterly BEA NIPA (1990-Q1..2026-Q3; note COE replaces discontinued W209RC1Q027SBEA)
  { id: 'GDP', cosd: '1990-01-01', source: 'bea' },
  { id: 'GDI', cosd: '1990-01-01', source: 'bea' },
  { id: 'COE', cosd: '1990-01-01', source: 'bea' },
  { id: 'A679RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'Y034RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'B935RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'B985RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'Y001RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'Y006RC1Q027SBEA', cosd: '1990-01-01', source: 'bea' },
  { id: 'PNFI', cosd: '1990-01-01', source: 'bea' },
  // Annual BEA labor share
  { id: 'W270RE1A156NBEA', cosd: '1990-01-01', source: 'bea' },
  // Quarterly BLS labor share (index 2017=100)
  { id: 'PRS85006173', cosd: '1990-01-01', source: 'bls' },
  { id: 'PRS84006173', cosd: '1990-01-01', source: 'bls' },
  // Monthly macro & sector labor series
  { id: 'UNRATE', cosd: '1990-01-01', source: 'bls' },
  { id: 'U6RATE', cosd: '1994-01-01', source: 'bls' },
  { id: 'LNS12300060', cosd: '1990-01-01', source: 'bls' },
  { id: 'LNS14000036', cosd: '1990-01-01', source: 'bls' },
  { id: 'LNS14027662', cosd: '1992-01-01', source: 'bls' },
  { id: 'PAYEMS', cosd: '1990-01-01', source: 'bls' },
  { id: 'USINFO', cosd: '1990-01-01', source: 'bls' },
  { id: 'USPBS', cosd: '1990-01-01', source: 'bls' },
  { id: 'USFIRE', cosd: '1990-01-01', source: 'bls' },
  { id: 'MANEMP', cosd: '1990-01-01', source: 'bls' },
  { id: 'CES0500000003', cosd: '2006-03-01', source: 'bls' },
  { id: 'CES5000000003', cosd: '2006-03-01', source: 'bls' },
  { id: 'CES6000000003', cosd: '2006-03-01', source: 'bls' },
  { id: 'CES5500000003', cosd: '2006-03-01', source: 'bls' },
  { id: 'JTSHIR', cosd: '2000-12-01', source: 'bls' },
  { id: 'JTS540099HIR', cosd: '2000-12-01', source: 'bls' },
  // CPI-U deflator (2022-11 base for real hourly wages)
  { id: 'CPIAUCSL', cosd: '1990-01-01', source: 'cpi' }
]

const MONTH_ABBR_MAP: Readonly<Record<string, string>> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12'
}

const roundTo = (val: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(val * factor) / factor
}

const fredCsvUrl = (seriesId: string, cosd: string): string =>
  `${FRED_GRAPH_BASE_URL}?id=${encodeURIComponent(seriesId)}&cosd=${cosd}`

const isoDateToQuarter = (isoDate: string): string => {
  const year = isoDate.slice(0, 4)
  const month = Number.parseInt(isoDate.slice(5, 7), 10)
  const q = Math.floor((month - 1) / 3) + 1
  return `${year}-Q${q}`
}

const yearMonthToQuarter = (ym: string): string => {
  const year = ym.slice(0, 4)
  const month = Number.parseInt(ym.slice(5, 7), 10)
  const q = Math.floor((month - 1) / 3) + 1
  return `${year}-Q${q}`
}

const parseMDYToYearMonth = (raw: string): { readonly ym: string; readonly year: string } | null => {
  const m = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!m) return null
  const month = Number.parseInt(m[1] ?? '', 10)
  const year = m[3] ?? ''
  if (!Number.isFinite(month) || month < 1 || month > 12 || year.length !== 4) return null
  return { ym: `${year}-${String(month).padStart(2, '0')}`, year }
}

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (raw === undefined) return null
  const cleaned = raw.trim().replace(/,/g, '').replace(/\$/g, '')
  if (
    cleaned.length === 0 ||
    cleaned === '.' ||
    cleaned === '-' ||
    cleaned === '–' ||
    cleaned.toUpperCase() === 'NA' ||
    cleaned.toUpperCase() === 'N/A'
  ) {
    return null
  }
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

const decodeHtmlEntities = (raw: string): string =>
  raw
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&ndash;/gi, '-')
    .replace(/&mdash;/gi, '-')

const stripHtmlText = (raw: string): string =>
  decodeHtmlEntities(raw.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Deterministic primary-key slug builder for `fred-bls` rows in `macro_labor_series`.
 */
export const buildFredBlsObsId = (
  seriesTag: string,
  segment: string,
  metricName: string,
  period: string,
  observationKind: string
): string => sanitizeSlug(['fb', seriesTag, segment, metricName, period, observationKind].join('-'), 118)

/**
 * Deterministic primary-key slug builder for BLS CPS Table 11b rows in `sociology_indicators`.
 */
export const buildSociologyRecordId = (segment: string, period: string, metricName: string): string =>
  sanitizeSlug(['soc', segment, period, metricName].join('-'), 118)

export interface FredObservation {
  readonly date: string
  readonly value: number
}

/**
 * Parse St. Louis FRED `fredgraph.csv`, dropping `.` missing sentinels and non-finite entries.
 */
export const parseFredCsv = (csvText: string): FredObservation[] => {
  const rows = parseCsvObjects(csvText)
  const out: FredObservation[] = []
  for (const row of rows) {
    const keys = Object.keys(row)
    const dateKey = keys.find((k) => k === 'observation_date' || k === 'DATE') ?? keys[0]
    const valKey = keys.find((k) => k !== dateKey)
    if (!dateKey || !valKey) continue
    const date = (row[dateKey] ?? '').trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    const val = parseFiniteNumber(row[valKey])
    if (val === null) continue
    out.push({ date, value: val })
  }
  return out
}

export interface MonthlyAggregatePoint {
  readonly ym: string
  readonly mean: number
  readonly count: number
}

/**
 * Aggregate daily FRED series (e.g., Indeed Hiring Lab) deterministically to monthly arithmetic means.
 */
export const aggregateDailyFredToMonthly = (rows: readonly FredObservation[]): MonthlyAggregatePoint[] => {
  const buckets = new Map<string, { sum: number; count: number }>()
  for (const r of rows) {
    const ym = r.date.slice(0, 7)
    const cur = buckets.get(ym) ?? { sum: 0, count: 0 }
    cur.sum += r.value
    cur.count += 1
    buckets.set(ym, cur)
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([ym, b]) => ({
      ym,
      mean: roundTo(b.sum / b.count, 3),
      count: b.count
    }))
}

const aggregateMonthlyToAnnualMeans = (
  points: readonly { readonly ym: string; readonly value: number }[],
  maxYearExclusive: number
): readonly { readonly year: string; readonly mean: number; readonly count: number }[] => {
  const buckets = new Map<string, { sum: number; count: number }>()
  for (const pt of points) {
    const yearNum = Number.parseInt(pt.ym.slice(0, 4), 10)
    if (!Number.isFinite(yearNum) || yearNum >= maxYearExclusive) continue
    const year = pt.ym.slice(0, 4)
    const cur = buckets.get(year) ?? { sum: 0, count: 0 }
    cur.sum += pt.value
    cur.count += 1
    buckets.set(year, cur)
  }
  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, b]) => ({ year, mean: b.sum / b.count, count: b.count }))
}

export interface BlsApiPoint {
  readonly seriesId: string
  readonly period: string
  readonly value: number
  readonly observationKind: 'actual_final' | 'actual_preliminary'
}

interface RawBlsApiResponse {
  readonly status?: string
  readonly message?: readonly string[]
  readonly Results?: {
    readonly series?: readonly {
      readonly seriesID?: string
      readonly data?: readonly {
        readonly year?: string
        readonly period?: string
        readonly value?: string
        readonly footnotes?: readonly { readonly code?: string }[]
      }[]
    }[]
  }
}

/**
 * Parse U.S. BLS Public Data API v1 JSON response.
 * Validates `status === 'REQUEST_SUCCEEDED'`, skips `M13` annual average rows, and marks `'P'` footnotes preliminary.
 */
export const parseBlsApiV1Response = (jsonBytes: Uint8Array): BlsApiPoint[] => {
  const parsed = JSON.parse(new TextDecoder('utf-8').decode(jsonBytes)) as RawBlsApiResponse
  if (parsed.status !== 'REQUEST_SUCCEEDED') {
    throw new Error(`BLS API v1 returned status "${parsed.status ?? 'unknown'}": ${(parsed.message ?? []).join('; ')}`)
  }
  const out: BlsApiPoint[] = []
  for (const series of parsed.Results?.series ?? []) {
    const seriesId = (series.seriesID ?? '').trim()
    if (seriesId.length === 0) continue
    for (const pt of series.data ?? []) {
      const year = (pt.year ?? '').trim()
      const periodCode = (pt.period ?? '').trim()
      if (!/^\d{4}$/.test(year) || !/^M(0[1-9]|1[0-2])$/.test(periodCode)) continue
      const val = parseFiniteNumber(pt.value)
      if (val === null) continue
      const isPreliminary = (pt.footnotes ?? []).some((fn) => fn.code?.trim().toUpperCase() === 'P')
      out.push({
        seriesId,
        period: `${year}-${periodCode.slice(1)}`,
        value: val,
        observationKind: isPreliminary ? 'actual_preliminary' : 'actual_final'
      })
    }
  }
  return out.sort((a, b) =>
    a.seriesId === b.seriesId ? a.period.localeCompare(b.period) : a.seriesId.localeCompare(b.seriesId)
  )
}

export interface CensusC30Row {
  readonly ym: string
  readonly observationKind: 'actual_final' | 'actual_preliminary'
  readonly officeUsdB: number | null
  readonly generalOfficeUsdB: number | null
  readonly dataCenterUsdB: number | null
  readonly compElecMfgUsdB: number | null
}

export interface CensusC30ParseResult {
  readonly rows: readonly CensusC30Row[]
  readonly excludedNaMonths: number
  readonly excludedNonDataRows: number
}

const parseCensusMonthLabel = (
  raw: string
): { readonly ym: string; readonly observationKind: 'actual_final' | 'actual_preliminary' } | null => {
  const m = raw.trim().match(/^([A-Za-z]{3})-(\d{2})([pr])?$/)
  if (!m) return null
  const mon = MONTH_ABBR_MAP[(m[1] ?? '').toLowerCase()]
  const yy = Number.parseInt(m[2] ?? '', 10)
  if (!mon || !Number.isFinite(yy)) return null
  const year = yy >= 80 ? 1900 + yy : 2000 + yy
  const suffix = (m[3] ?? '').toLowerCase()
  return {
    ym: `${year}-${mon}`,
    observationKind: suffix === 'p' ? 'actual_preliminary' : 'actual_final'
  }
}

/**
 * Parse U.S. Census Bureau C30 `privsatime.xlsx` (`Private SA` sheet).
 * Dynamically locates date & target column keys (`Office`, `General`, `Data center`, `Computer/ electronic/ electrical`),
 * handles reverse-chronological rows, flags `p` as `actual_preliminary`, skips `NA`, and converts USD millions to billions SAAR.
 */
export const parseCensusC30PrivSaWorkbook = (bytes: Uint8Array): CensusC30ParseResult => {
  const wb = parseXlsxWorkbook(bytes)
  const sheet = wb.get('Private SA')
  if (!sheet || sheet.length < 5) {
    throw new Error('Census C30 privsatime.xlsx missing expected "Private SA" worksheet')
  }

  let headerIdx = -1
  let dateKey = ''
  let officeKey = ''
  let generalKey = ''
  let dcKey = ''
  let compElecKey = ''

  for (let i = 0; i < Math.min(10, sheet.length); i += 1) {
    const r = sheet[i]
    if (!r) continue
    const entries = Object.entries(r)
    const foundDate = entries.find(([, v]) => v.trim().toLowerCase() === 'date')
    if (!foundDate) continue
    headerIdx = i
    dateKey = foundDate[0]
    for (const [k, rawVal] of entries) {
      const norm = rawVal.replace(/\s+/g, ' ').trim().toLowerCase()
      if (norm === 'office' && !officeKey) officeKey = k
      else if (norm === 'general' && !generalKey) generalKey = k
      else if (norm === 'data center' && !dcKey) dcKey = k
      else if (norm.includes('computer') && norm.includes('electronic') && !compElecKey) compElecKey = k
    }
    break
  }

  if (headerIdx < 0 || !dateKey || !officeKey || !generalKey || !dcKey || !compElecKey) {
    throw new Error(
      `Census C30 "Private SA" header columns incomplete: date=${dateKey} office=${officeKey} general=${generalKey} dc=${dcKey} compElec=${compElecKey}`
    )
  }

  const rows: CensusC30Row[] = []
  let excludedNaMonths = 0
  let excludedNonDataRows = 0

  for (let i = headerIdx + 1; i < sheet.length; i += 1) {
    const r = sheet[i]
    if (!r) continue
    const parsedLabel = parseCensusMonthLabel(r[dateKey] ?? '')
    if (!parsedLabel) {
      excludedNonDataRows += 1
      continue
    }
    const officeM = parseFiniteNumber(r[officeKey])
    const generalM = parseFiniteNumber(r[generalKey])
    const dcM = parseFiniteNumber(r[dcKey])
    const compElecM = parseFiniteNumber(r[compElecKey])
    if (officeM === null && generalM === null && dcM === null && compElecM === null) {
      excludedNaMonths += 1
      continue
    }
    rows.push({
      ym: parsedLabel.ym,
      observationKind: parsedLabel.observationKind,
      officeUsdB: officeM !== null ? roundTo(officeM / 1000, 3) : null,
      generalOfficeUsdB: generalM !== null ? roundTo(generalM / 1000, 3) : null,
      dataCenterUsdB: dcM !== null ? roundTo(dcM / 1000, 3) : null,
      compElecMfgUsdB: compElecM !== null ? roundTo(compElecM / 1000, 3) : null
    })
  }

  rows.sort((a, b) => a.ym.localeCompare(b.ym))
  return { rows, excludedNaMonths, excludedNonDataRows }
}

export interface NyFedTimePoint {
  readonly ym: string
  readonly year: string
  readonly values: Readonly<Record<string, number>>
}

/**
 * Parse NY Fed College Labor Market time-series CSVs (`unemployment`, `underemployment`, `wages`) with `M/D/YYYY` dates.
 */
export const parseNyFedCollegeCsv = (csvText: string): NyFedTimePoint[] => {
  const rows = parseCsvObjects(csvText)
  const out: NyFedTimePoint[] = []
  for (const row of rows) {
    const dateRaw = row.Date ?? ''
    const parsedDate = parseMDYToYearMonth(dateRaw)
    if (!parsedDate) continue
    const values: Record<string, number> = {}
    for (const [k, raw] of Object.entries(row)) {
      if (k === 'Date' || k === 'NBER') continue
      const num = parseFiniteNumber(raw)
      if (num !== null) values[k.trim()] = num
    }
    out.push({ ym: parsedDate.ym, year: parsedDate.year, values })
  }
  return out.sort((a, b) => a.ym.localeCompare(b.ym))
}

export interface NyFedMajorRow {
  readonly major: string
  readonly slug: string
  readonly unemploymentRatePct: number
  readonly underemploymentRatePct: number
  readonly earlyCareerMedianUsd: number
  readonly midCareerMedianUsd: number
}

/**
 * Parse NY Fed `outcomes-by-major` CSV and retain the 14 target AI-exposed and comparator majors.
 */
export const parseNyFedMajorsCsv = (
  csvText: string
): { readonly rows: readonly NyFedMajorRow[]; readonly excludedMajorsCount: number } => {
  const rawRows = parseCsvObjects(csvText)
  const rows: NyFedMajorRow[] = []
  let excludedMajorsCount = 0

  for (const r of rawRows) {
    const major = (r.Major ?? '').trim()
    if (!TARGET_NYFED_MAJOR_SET.has(major)) {
      if (major.length > 0) excludedMajorsCount += 1
      continue
    }
    const unemp = parseFiniteNumber(r['Unemployment Rate'])
    const under = parseFiniteNumber(r['Underemployment Rate'])
    const early = parseFiniteNumber(r['Median Wage Early Career'])
    const mid = parseFiniteNumber(r['Median Wage Mid-Career'])
    if (unemp === null || under === null || early === null || mid === null) continue
    rows.push({
      major,
      slug: sanitizeSlug(major.replace(/&/g, 'and'), 42).replace(/-/g, '_'),
      unemploymentRatePct: roundTo(unemp, 3),
      underemploymentRatePct: roundTo(under, 3),
      earlyCareerMedianUsd: roundTo(early, 0),
      midCareerMedianUsd: roundTo(mid, 0)
    })
  }

  return {
    rows: rows.sort((a, b) => a.slug.localeCompare(b.slug)),
    excludedMajorsCount
  }
}

export interface BlsCps11bOccupationShare {
  readonly year: number
  readonly occupationLabel: string
  readonly slug: string
  readonly total16PlusK: number
  readonly age16To19K: number
  readonly age20To24K: number
  readonly age20To24Pct: number
  readonly age16To24Pct: number
}

/**
 * Parse U.S. BLS CPS Table 11b HTML for a given year, extracting the 9 target white-collar and baseline occupations.
 * Strictly matches exact occupation label so pre-2020 `"Software developers, applications and systems software"`
 * is NOT silently merged across the Census 2018-SOC transition.
 */
export const parseBlsCpsTable11bHtml = (html: string, year: number): BlsCps11bOccupationShare[] => {
  const trMatches = html.match(/<tr\b[\s\S]*?<\/tr>/gi) ?? []
  const out: BlsCps11bOccupationShare[] = []
  const seen = new Set<string>()

  for (const tr of trMatches) {
    const cellMatches = [...tr.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    if (cellMatches.length < 4) continue
    const cells = cellMatches.map((m) => stripHtmlText(m[2] ?? ''))
    const label = cells[0] ?? ''
    const slug = TARGET_CPS_OCC_BY_LABEL.get(label)
    if (!slug || seen.has(slug)) continue
    const total16PlusK = parseFiniteNumber(cells[1])
    if (total16PlusK === null || total16PlusK <= 0) continue
    const age16To19K = parseFiniteNumber(cells[2]) ?? 0
    const age20To24K = parseFiniteNumber(cells[3]) ?? 0
    seen.add(slug)
    out.push({
      year,
      occupationLabel: label,
      slug,
      total16PlusK,
      age16To19K,
      age20To24K,
      age20To24Pct: roundTo((age20To24K * 100) / total16PlusK, 2),
      age16To24Pct: roundTo(((age16To19K + age20To24K) * 100) / total16PlusK, 2)
    })
  }

  return out.sort((a, b) => a.slug.localeCompare(b.slug))
}

const pushMacroRow = (
  target: MacroEconomicSeriesInput[],
  params: {
    readonly seriesId: string
    readonly seriesTag: string
    readonly segment: string
    readonly metricName: MacroEconomicSeriesInput['metric_name']
    readonly period: string
    readonly granularity: 'annual' | 'quarterly' | 'monthly'
    readonly observationKind: 'actual_final' | 'actual_preliminary'
    readonly value: number
    readonly unit: string
    readonly sourceId: string
    readonly notes: string | null
  }
): void => {
  target.push({
    obs_id: buildFredBlsObsId(
      params.seriesTag,
      params.segment,
      params.metricName,
      params.period,
      params.observationKind
    ),
    series_id: params.seriesId,
    provider_id: PROVIDER_FRED_BLS,
    country_iso2: 'US',
    region_or_segment: params.segment,
    metric_name: params.metricName,
    period: params.period,
    period_granularity: params.granularity,
    observation_kind: params.observationKind,
    value: params.value,
    unit: params.unit,
    evidence_tier: 'E1_DISCLOSED_EXACT',
    notes: params.notes,
    source_id: params.sourceId
  })
}

export const fredBlsAdapter: SyncAdapter = {
  id: 'fred-bls',
  providerId: PROVIDER_FRED_BLS,
  description:
    'Zero-auth 5-stream macro-labor & AI CapEx ingestion: St. Louis FRED (BEA NIPA, BLS labor share/CES/JOLTS, monthly-averaged Indeed Hiring Lab), BLS Public Data API v1 (NAICS 51/54), Census C30 privsatime.xlsx (Data center construction), NY Fed College Labor Market CSVs, and BLS CPS Table 11b (2019-2025).',
  ring: '2',
  paperId: 'paper_3',
  requiredEnvVars: [],
  optionalEnvVars: ['FRED_API_KEY', 'BLS_API_KEY'],
  async run(ctx: SyncContext) {
    const macroRows: MacroEconomicSeriesInput[] = []
    const sociologyRows: SociologyIndicator[] = []
    let excludedCount = 0
    const exclusionReasons: Record<string, number> = {}
    const addExclusion = (reason: string, n: number): void => {
      if (n <= 0) return
      excludedCount += n
      exclusionReasons[reason] = (exclusionReasons[reason] ?? 0) + n
    }

    // 1. Fetch all FRED CSV series (BEA NIPA, BLS macro/supersectors, CPIAUCSL, Indeed Hiring Lab)
    const fredPayloads = new Map<
      string,
      { readonly text: string; readonly sha256: string; readonly fetchedAt: string }
    >()
    for (const spec of FRED_SERIES_CONFIG) {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_FRED_BLS,
        url: fredCsvUrl(spec.id, spec.cosd),
        slug: `fred-${spec.id.toLowerCase()}`,
        extension: 'csv',
        signal: ctx.signal
      })
      fredPayloads.set(spec.id, { text: res.text(), sha256: res.sha256, fetchedAt: res.fetchedAt })
    }

    const indeedPayloads = new Map<
      string,
      { readonly text: string; readonly sha256: string; readonly fetchedAt: string }
    >()
    for (const spec of INDEED_FRED_SERIES) {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_FRED_BLS,
        url: fredCsvUrl(spec.id, '2020-02-01'),
        slug: `fred-${spec.id.toLowerCase()}`,
        extension: 'csv',
        signal: ctx.signal
      })
      indeedPayloads.set(spec.id, { text: res.text(), sha256: res.sha256, fetchedAt: res.fetchedAt })
    }

    // 2. Fetch BLS Public Data API v1 (single batched POST for all 17 NAICS 51/54 & JOLTS series, 2017-2026)
    const blsKey = ctx.env.BLS_API_KEY?.trim()
    const blsReqPayload: Record<string, unknown> = {
      seriesid: BLS_API_BATCH_SERIES.map((s) => s.id),
      startyear: '2017',
      endyear: '2026',
      ...(blsKey && blsKey.length > 0 ? { registrationkey: blsKey } : {})
    }
    const blsBatchRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: BLS_API_V1_URL,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blsReqPayload),
      slug: 'bls-api-v1-naics51-54-2017-2026',
      extension: 'json',
      signal: ctx.signal
    })

    // 3. Fetch Census C30 privsatime.xlsx
    const censusRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: CENSUS_C30_PRIVSA_URL,
      slug: 'census-c30-privsatime',
      extension: 'xlsx',
      signal: ctx.signal
    })

    // 4. Fetch NY Fed College Labor Market CSVs
    const nyUnempRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: NYFED_CSV_URLS.unemployment,
      slug: 'nyfed-college-unemployment',
      extension: 'csv',
      signal: ctx.signal
    })
    const nyUnderRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: NYFED_CSV_URLS.underemployment,
      slug: 'nyfed-college-underemployment',
      extension: 'csv',
      signal: ctx.signal
    })
    const nyWagesRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: NYFED_CSV_URLS.wages,
      slug: 'nyfed-college-wages',
      extension: 'csv',
      signal: ctx.signal
    })
    const nyMajorsRes = await ctx.http.fetch({
      providerId: PROVIDER_FRED_BLS,
      url: NYFED_CSV_URLS.outcomesByMajor,
      slug: 'nyfed-college-outcomes-by-major',
      extension: 'csv',
      signal: ctx.signal
    })

    // 5. Fetch BLS CPS Table 11b HTML tables sequentially with Akamai-compliant email User-Agent
    const cpsHtmlByYear = new Map<
      number,
      { readonly html: string; readonly sha256: string; readonly fetchedAt: string }
    >()
    for (const entry of BLS_CPS_11B_URLS) {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_FRED_BLS,
        url: entry.url,
        headers: { 'User-Agent': DEFAULT_BLS_WEB_USER_AGENT },
        slug: `bls-cpsaat11b-${entry.year}`,
        extension: 'htm',
        signal: ctx.signal
      })
      cpsHtmlByYear.set(entry.year, { html: res.text(), sha256: res.sha256, fetchedAt: res.fetchedAt })
    }

    // Build CPIAUCSL monthly lookup (base = 2022-11)
    const cpiMap = new Map<string, number>()
    for (const pt of parseFredCsv(fredPayloads.get('CPIAUCSL')?.text ?? '')) {
      cpiMap.set(pt.date.slice(0, 7), pt.value)
    }
    const cpiBase = cpiMap.get(REAL_WAGE_BASE_MONTH)
    if (!cpiBase || !Number.isFinite(cpiBase)) {
      throw new Error(`CPIAUCSL missing required real-wage base month ${REAL_WAGE_BASE_MONTH}`)
    }
    const latestCpiYm = [...cpiMap.keys()].sort().at(-1) ?? REAL_WAGE_BASE_MONTH
    const deflateTo2022Nov = (nominal: number, ym: string): number | null => {
      const cpi = cpiMap.get(ym) ?? (ym > latestCpiYm ? cpiMap.get(latestCpiYm) : undefined)
      if (!cpi || cpi <= 0) return null
      return roundTo(nominal * (cpiBase / cpi), 2)
    }

    // Stream 1A: Quarterly BEA NIPA levels + derived % of nominal GDP / GDI
    const gdpByQ = new Map<string, number>()
    const gdiByQ = new Map<string, number>()
    for (const pt of parseFredCsv(fredPayloads.get('GDP')?.text ?? '')) {
      const q = isoDateToQuarter(pt.date)
      gdpByQ.set(q, pt.value)
      pushMacroRow(macroRows, {
        seriesId: 'GDP',
        seriesTag: 'gdp',
        segment: 'us_nominal_gdp',
        metricName: 'ict_capex_usd_b',
        period: q,
        granularity: 'quarterly',
        observationKind: 'actual_final',
        value: roundTo(pt.value, 3),
        unit: 'usd_billions_saar',
        sourceId: SRC_FRED_BEA_NIPA,
        notes: 'BEA NIPA Nominal Gross Domestic Product denominator (SAAR USD billions).'
      })
    }
    for (const pt of parseFredCsv(fredPayloads.get('GDI')?.text ?? '')) {
      const q = isoDateToQuarter(pt.date)
      gdiByQ.set(q, pt.value)
      pushMacroRow(macroRows, {
        seriesId: 'GDI',
        seriesTag: 'gdi',
        segment: 'us_nominal_gdi',
        metricName: 'ict_capex_usd_b',
        period: q,
        granularity: 'quarterly',
        observationKind: 'actual_final',
        value: roundTo(pt.value, 3),
        unit: 'usd_billions_saar',
        sourceId: SRC_FRED_BEA_NIPA,
        notes: 'BEA NIPA Nominal Gross Domestic Income denominator (SAAR USD billions).'
      })
    }

    for (const pt of parseFredCsv(fredPayloads.get('COE')?.text ?? '')) {
      const q = isoDateToQuarter(pt.date)
      pushMacroRow(macroRows, {
        seriesId: 'COE',
        seriesTag: 'coe',
        segment: 'compensation_of_employees',
        metricName: 'ict_capex_usd_b',
        period: q,
        granularity: 'quarterly',
        observationKind: 'actual_final',
        value: roundTo(pt.value, 3),
        unit: 'usd_billions_saar',
        sourceId: SRC_FRED_BEA_NIPA,
        notes: 'BEA NIPA Compensation of Employees (active COE; replaces discontinued W209RC1Q027SBEA).'
      })
      const gdp = gdpByQ.get(q)
      if (gdp && gdp > 0) {
        pushMacroRow(macroRows, {
          seriesId: 'COE_PCT_GDP',
          seriesTag: 'coe-pct-gdp',
          segment: 'coe_share_of_gdp',
          metricName: 'labor_share_gdp',
          period: q,
          granularity: 'quarterly',
          observationKind: 'actual_final',
          value: roundTo((pt.value * 100) / gdp, 3),
          unit: 'percent',
          sourceId: SRC_FRED_BEA_NIPA,
          notes: 'Derived BEA NIPA Compensation of Employees / Nominal GDP × 100.'
        })
      }
      const gdi = gdiByQ.get(q)
      if (gdi && gdi > 0) {
        pushMacroRow(macroRows, {
          seriesId: 'COE_PCT_GDI',
          seriesTag: 'coe-pct-gdi',
          segment: 'coe_share_of_gdi',
          metricName: 'labor_share_gdp',
          period: q,
          granularity: 'quarterly',
          observationKind: 'actual_final',
          value: roundTo((pt.value * 100) / gdi, 3),
          unit: 'percent',
          sourceId: SRC_FRED_BEA_NIPA,
          notes: 'Derived BEA NIPA Compensation of Employees / Nominal GDI × 100.'
        })
      }
    }

    const beaCapexSpecs = [
      { id: 'A679RC1Q027SBEA', tag: 'a679', seg: 'bea_ict_broad', label: 'Broad Private ICT Equipment & Software' },
      {
        id: 'Y034RC1Q027SBEA',
        tag: 'y034',
        seg: 'bea_info_processing_equipment',
        label: 'Information Processing Equipment'
      },
      {
        id: 'B935RC1Q027SBEA',
        tag: 'b935',
        seg: 'bea_computers_peripherals',
        label: 'Computers & Peripheral Equipment'
      },
      {
        id: 'B985RC1Q027SBEA',
        tag: 'b985',
        seg: 'bea_software_ipp',
        label: 'Private Fixed Investment: Software'
      },
      {
        id: 'Y001RC1Q027SBEA',
        tag: 'y001',
        seg: 'bea_intellectual_property_products',
        label: 'Intellectual Property Products (IPP)'
      },
      {
        id: 'Y006RC1Q027SBEA',
        tag: 'y006',
        seg: 'bea_rd_ipp',
        label: 'Research & Development (IPP)'
      },
      {
        id: 'PNFI',
        tag: 'pnfi',
        seg: 'bea_private_nonres_fixed_inv',
        label: 'Total Private Nonresidential Fixed Investment'
      }
    ] as const

    const b935ByQ = new Map<string, number>()
    for (const spec of beaCapexSpecs) {
      for (const pt of parseFredCsv(fredPayloads.get(spec.id)?.text ?? '')) {
        const q = isoDateToQuarter(pt.date)
        if (spec.id === 'B935RC1Q027SBEA') b935ByQ.set(q, pt.value)
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'ict_capex_usd_b',
          period: q,
          granularity: 'quarterly',
          observationKind: 'actual_final',
          value: roundTo(pt.value, 3),
          unit: 'usd_billions_saar',
          sourceId: SRC_FRED_BEA_NIPA,
          notes: `BEA NIPA ${spec.label} (SAAR USD billions).`
        })
        const gdp = gdpByQ.get(q)
        if (gdp && gdp > 0) {
          pushMacroRow(macroRows, {
            seriesId: `${spec.id}_PCT_GDP`,
            seriesTag: `${spec.tag}-pct-gdp`,
            segment: spec.seg,
            metricName: 'ict_capex_pct_gdp',
            period: q,
            granularity: 'quarterly',
            observationKind: 'actual_final',
            value: roundTo((pt.value * 100) / gdp, 3),
            unit: 'percent',
            sourceId: SRC_FRED_BEA_NIPA,
            notes: `Derived ${spec.label} / Nominal GDP × 100.`
          })
        }
      }
    }

    // Annual BEA labor share (W270RE1A156NBEA)
    for (const pt of parseFredCsv(fredPayloads.get('W270RE1A156NBEA')?.text ?? '')) {
      pushMacroRow(macroRows, {
        seriesId: 'W270RE1A156NBEA',
        seriesTag: 'w270',
        segment: 'bea_annual_labor_share_gdi',
        metricName: 'labor_share_gdp',
        period: pt.date.slice(0, 4),
        granularity: 'annual',
        observationKind: 'actual_final',
        value: roundTo(pt.value, 3),
        unit: 'percent',
        sourceId: SRC_FRED_BEA_NIPA,
        notes: 'BEA annual compensation share of Gross Domestic Income (%).'
      })
    }

    // Stream 1B: Quarterly BLS Labor Share (index 2017=100; unit-isolated from BEA %)
    for (const spec of [
      { id: 'PRS85006173', tag: 'prs8500', seg: 'bls_nonfarm_business_labor_share' },
      { id: 'PRS84006173', tag: 'prs8400', seg: 'bls_business_labor_share' }
    ] as const) {
      for (const pt of parseFredCsv(fredPayloads.get(spec.id)?.text ?? '')) {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'labor_share_gdp',
          period: isoDateToQuarter(pt.date),
          granularity: 'quarterly',
          observationKind: 'actual_final',
          value: roundTo(pt.value, 3),
          unit: 'index_2017_100',
          sourceId: SRC_FRED_BLS_MACRO,
          notes: 'BLS Major Sector Productivity labor share index (2017=100, unit-isolated from BEA COE/GDP %).'
        })
      }
    }

    // Stream 1C: Macro & supersector monthly series (annual means 1990-2016 + monthly 2017-01+)
    const fredMonthlySpecs: readonly {
      readonly id: string
      readonly tag: string
      readonly segment: string
      readonly metric: MacroEconomicSeriesInput['metric_name']
      readonly unit: string
      readonly emitRealWage?: boolean
      readonly note: string
    }[] = [
      {
        id: 'UNRATE',
        tag: 'unrate',
        segment: 'us_aggregate_u3',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        note: 'U.S. headline unemployment rate (U-3, SA).'
      },
      {
        id: 'U6RATE',
        tag: 'u6rate',
        segment: 'us_aggregate_u6',
        metric: 'unemployment_rate_u6_pct',
        unit: 'percent',
        note: 'U.S. broad labor underutilization rate (U-6, SA).'
      },
      {
        id: 'LNS12300060',
        tag: 'lns12300060',
        segment: 'us_prime_age_25_54_epop',
        metric: 'prime_age_epop_pct',
        unit: 'percent',
        note: 'U.S. prime-age (25-54) employment-population ratio (SA).'
      },
      {
        id: 'LNS14000036',
        tag: 'lns14000036',
        segment: 'us_age_20_24_unemp',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        note: 'U.S. unemployment rate for ages 20-24 (SA).'
      },
      {
        id: 'LNS14027662',
        tag: 'lns14027662',
        segment: 'us_bachelors_25plus_unemp',
        metric: 'unemployment_rate_u3_pct',
        unit: 'percent',
        note: "U.S. unemployment rate for Bachelor's degree and higher, ages 25+ (SA)."
      },
      {
        id: 'PAYEMS',
        tag: 'payems',
        segment: 'us_total_nonfarm',
        metric: 'white_collar_employment_k',
        unit: 'thousands',
        note: 'Total U.S. nonfarm payroll employment (thousands, SA).'
      },
      {
        id: 'USINFO',
        tag: 'usinfo',
        segment: 'naics_51_information',
        metric: 'white_collar_employment_k',
        unit: 'thousands',
        note: 'NAICS 51 Information supersector employment (thousands, SA).'
      },
      {
        id: 'USPBS',
        tag: 'uspbs',
        segment: 'naics_54_56_prof_biz_services',
        metric: 'white_collar_employment_k',
        unit: 'thousands',
        note: 'Professional & Business Services supersector employment (thousands, SA).'
      },
      {
        id: 'USFIRE',
        tag: 'usfire',
        segment: 'naics_52_53_financial_activities',
        metric: 'white_collar_employment_k',
        unit: 'thousands',
        note: 'Financial Activities supersector employment (thousands, SA).'
      },
      {
        id: 'MANEMP',
        tag: 'manemp',
        segment: 'naics_31_33_manufacturing',
        metric: 'manufacturing_employment_k',
        unit: 'thousands',
        note: 'Manufacturing supersector employment comparator (thousands, SA).'
      },
      {
        id: 'CES0500000003',
        tag: 'ces05',
        segment: 'us_total_private',
        metric: 'white_collar_wage_index',
        unit: 'usd_per_hour',
        emitRealWage: true,
        note: 'Total Private average hourly earnings (nominal USD/hr, SA).'
      },
      {
        id: 'CES5000000003',
        tag: 'ces50',
        segment: 'naics_51_information',
        metric: 'white_collar_wage_index',
        unit: 'usd_per_hour',
        emitRealWage: true,
        note: 'Information supersector average hourly earnings (nominal USD/hr, SA).'
      },
      {
        id: 'CES6000000003',
        tag: 'ces60',
        segment: 'naics_54_56_prof_biz_services',
        metric: 'white_collar_wage_index',
        unit: 'usd_per_hour',
        emitRealWage: true,
        note: 'Professional & Business Services average hourly earnings (nominal USD/hr, SA).'
      },
      {
        id: 'CES5500000003',
        tag: 'ces55',
        segment: 'naics_52_53_financial_activities',
        metric: 'white_collar_wage_index',
        unit: 'usd_per_hour',
        emitRealWage: true,
        note: 'Financial Activities average hourly earnings (nominal USD/hr, SA).'
      },
      {
        id: 'JTSHIR',
        tag: 'jtshir',
        segment: 'us_total_nonfarm',
        metric: 'jolts_hires_rate_pct',
        unit: 'percent',
        note: 'JOLTS Total Nonfarm hires rate (%, SA).'
      },
      {
        id: 'JTS540099HIR',
        tag: 'jts54hir',
        segment: 'naics_54_56_prof_biz_services',
        metric: 'jolts_hires_rate_pct',
        unit: 'percent',
        note: 'JOLTS Professional & Business Services hires rate (%, SA).'
      }
    ]

    for (const spec of fredMonthlySpecs) {
      const pts = parseFredCsv(fredPayloads.get(spec.id)?.text ?? '').map((p) => ({
        ym: p.date.slice(0, 7),
        value: p.value
      }))
      for (const ann of aggregateMonthlyToAnnualMeans(pts, 2017)) {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.tag,
          segment: spec.segment,
          metricName: spec.metric,
          period: ann.year,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: roundTo(ann.mean, 3),
          unit: spec.unit,
          sourceId: SRC_FRED_BLS_MACRO,
          notes: `${spec.note} Annual mean of ${ann.count} monthly observations (pre-2017 baseline).`
        })
      }
      for (const pt of pts) {
        if (pt.ym < TRANSFORMER_ERA_START) continue
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.tag,
          segment: spec.segment,
          metricName: spec.metric,
          period: pt.ym,
          granularity: 'monthly',
          observationKind: 'actual_final',
          value: roundTo(pt.value, 3),
          unit: spec.unit,
          sourceId: SRC_FRED_BLS_MACRO,
          notes: spec.note
        })
        if (spec.emitRealWage) {
          const realVal = deflateTo2022Nov(pt.value, pt.ym)
          if (realVal !== null) {
            pushMacroRow(macroRows, {
              seriesId: `${spec.id}_REAL_2022`,
              seriesTag: `${spec.tag}-r22`,
              segment: spec.segment,
              metricName: 'white_collar_wage_index',
              period: pt.ym,
              granularity: 'monthly',
              observationKind: 'actual_final',
              value: realVal,
              unit: 'real_usd_per_hour_2022',
              sourceId: SRC_FRED_BLS_MACRO,
              notes: `${spec.note} Deflated via CPIAUCSL to ${REAL_WAGE_BASE_MONTH} base (${cpiBase.toFixed(3)}).`
            })
          }
        }
      }
    }

    // Stream 1D: Indeed Hiring Lab daily FRED series -> monthly arithmetic means
    for (const spec of INDEED_FRED_SERIES) {
      const daily = parseFredCsv(indeedPayloads.get(spec.id)?.text ?? '')
      const monthly = aggregateDailyFredToMonthly(daily)
      addExclusion('indeed_daily_rows_aggregated_to_monthly_mean', Math.max(0, daily.length - monthly.length))
      for (const pt of monthly) {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.id.toLowerCase(),
          segment: spec.segment,
          metricName: 'job_postings_index',
          period: pt.ym,
          granularity: 'monthly',
          observationKind: 'actual_final',
          value: pt.mean,
          unit: 'index_feb2020_100',
          sourceId: SRC_FRED_INDEED,
          notes: `${spec.label} (Feb 1, 2020 = 100; arithmetic mean of ${pt.count} daily observations).`
        })
      }
    }

    // Stream 2: BLS Public Data API v1 NAICS 51/54 & JOLTS Information
    const blsMetaById = new Map<string, (typeof BLS_API_BATCH_SERIES)[number]>(
      BLS_API_BATCH_SERIES.map((s) => [s.id, s])
    )
    const blsPoints = parseBlsApiV1Response(blsBatchRes.bytes)
    for (const pt of blsPoints) {
      const spec = blsMetaById.get(pt.seriesId)
      if (!spec) continue
      if (spec.kind === 'emp') {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.id.toLowerCase(),
          segment: spec.segment,
          metricName: 'white_collar_employment_k',
          period: pt.period,
          granularity: 'monthly',
          observationKind: pt.observationKind,
          value: roundTo(pt.value, 3),
          unit: 'thousands',
          sourceId: SRC_BLS_API_V1,
          notes: `BLS API v1 ${spec.label} employment (thousands, SA).`
        })
      } else if (spec.kind === 'wage') {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: spec.id.toLowerCase(),
          segment: spec.segment,
          metricName: 'white_collar_wage_index',
          period: pt.period,
          granularity: 'monthly',
          observationKind: pt.observationKind,
          value: roundTo(pt.value, 2),
          unit: 'usd_per_hour',
          sourceId: SRC_BLS_API_V1,
          notes: `BLS API v1 ${spec.label} average hourly earnings (nominal USD/hr, SA).`
        })
        const realVal = deflateTo2022Nov(pt.value, pt.period)
        if (realVal !== null) {
          pushMacroRow(macroRows, {
            seriesId: `${spec.id}_REAL_2022`,
            seriesTag: `${spec.id.toLowerCase()}-r22`,
            segment: spec.segment,
            metricName: 'white_collar_wage_index',
            period: pt.period,
            granularity: 'monthly',
            observationKind: pt.observationKind,
            value: realVal,
            unit: 'real_usd_per_hour_2022',
            sourceId: SRC_BLS_API_V1,
            notes: `BLS API v1 ${spec.label} real hourly earnings deflated via CPIAUCSL to ${REAL_WAGE_BASE_MONTH} base (${cpiBase.toFixed(3)}).`
          })
        }
      } else {
        pushMacroRow(macroRows, {
          seriesId: spec.id,
          seriesTag: 'jts51hir',
          segment: spec.segment,
          metricName: 'jolts_hires_rate_pct',
          period: pt.period,
          granularity: 'monthly',
          observationKind: pt.observationKind,
          value: roundTo(pt.value, 2),
          unit: 'percent',
          sourceId: SRC_BLS_API_V1,
          notes: `BLS API v1 ${spec.label} (%, SA).`
        })
      }
    }

    // Stream 3: Census C30 privsatime.xlsx (Private SA construction spending)
    const c30 = parseCensusC30PrivSaWorkbook(censusRes.bytes)
    addExclusion('census_c30_pre_2014_na_rows', c30.excludedNaMonths)
    addExclusion('census_c30_footnote_and_blank_rows', c30.excludedNonDataRows)

    const c30Specs = [
      {
        key: 'dataCenterUsdB' as const,
        seriesId: 'CENSUS_C30_DATA_CENTER',
        tag: 'c30-dc',
        seg: 'census_c30_data_center',
        label: 'Private Data Center Construction (SAAR)'
      },
      {
        key: 'officeUsdB' as const,
        seriesId: 'CENSUS_C30_OFFICE_TOTAL',
        tag: 'c30-off',
        seg: 'census_c30_office_total',
        label: 'Private Total Office Construction (SAAR)'
      },
      {
        key: 'generalOfficeUsdB' as const,
        seriesId: 'CENSUS_C30_GENERAL_OFFICE',
        tag: 'c30-gen',
        seg: 'census_c30_general_office',
        label: 'Private General Office Construction (SAAR)'
      },
      {
        key: 'compElecMfgUsdB' as const,
        seriesId: 'CENSUS_C30_COMP_ELEC_MFG',
        tag: 'c30-cemfg',
        seg: 'census_c30_computer_elec_mfg',
        label: 'Private Computer/Electronic/Electrical Mfg Construction (SAAR)'
      }
    ]
    for (const spec of c30Specs) {
      const seriesPts = c30.rows
        .filter((r) => r[spec.key] !== null)
        .map((r) => ({ ym: r.ym, value: r[spec.key] as number, observationKind: r.observationKind }))
      for (const ann of aggregateMonthlyToAnnualMeans(seriesPts, 2017)) {
        pushMacroRow(macroRows, {
          seriesId: spec.seriesId,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'ict_capex_usd_b',
          period: ann.year,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: roundTo(ann.mean, 3),
          unit: 'usd_billions_saar',
          sourceId: SRC_CENSUS_C30,
          notes: `U.S. Census C30 ${spec.label}. Annual mean of ${ann.count} months.`
        })
      }
      for (const pt of seriesPts) {
        if (pt.ym < CENSUS_MONTHLY_START) continue
        pushMacroRow(macroRows, {
          seriesId: spec.seriesId,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'ict_capex_usd_b',
          period: pt.ym,
          granularity: 'monthly',
          observationKind: pt.observationKind,
          value: pt.value,
          unit: 'usd_billions_saar',
          sourceId: SRC_CENSUS_C30,
          notes: `U.S. Census C30 ${spec.label} (${pt.observationKind === 'actual_preliminary' ? 'preliminary "p"' : 'final/revised'}).`
        })
      }
    }

    // Derived quarterly Census C30 Data Center construction % GDP and B935 + C30 Data Center
    const dcQuarterBuckets = new Map<string, { sum: number; count: number; prelim: boolean }>()
    for (const r of c30.rows) {
      if (r.dataCenterUsdB === null) continue
      const q = yearMonthToQuarter(r.ym)
      const cur = dcQuarterBuckets.get(q) ?? { sum: 0, count: 0, prelim: false }
      cur.sum += r.dataCenterUsdB
      cur.count += 1
      if (r.observationKind === 'actual_preliminary') cur.prelim = true
      dcQuarterBuckets.set(q, cur)
    }
    for (const [q, bucket] of [...dcQuarterBuckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const gdp = gdpByQ.get(q)
      if (!gdp || gdp <= 0) continue
      const dcMean = roundTo(bucket.sum / bucket.count, 3)
      const obsKind = bucket.count < 3 || bucket.prelim ? 'actual_preliminary' : 'actual_final'
      pushMacroRow(macroRows, {
        seriesId: 'CENSUS_C30_DATA_CENTER',
        seriesTag: 'c30-dc-q',
        segment: 'census_c30_data_center',
        metricName: 'ict_capex_usd_b',
        period: q,
        granularity: 'quarterly',
        observationKind: obsKind,
        value: dcMean,
        unit: 'usd_billions_saar',
        sourceId: SRC_CENSUS_C30,
        notes: `Quarterly mean of ${bucket.count} month(s) Census C30 Private Data Center Construction (SAAR).`
      })
      pushMacroRow(macroRows, {
        seriesId: 'CENSUS_C30_DC_PCT_GDP',
        seriesTag: 'c30-dc-pct',
        segment: 'census_c30_data_center',
        metricName: 'ict_capex_pct_gdp',
        period: q,
        granularity: 'quarterly',
        observationKind: obsKind,
        value: roundTo((dcMean * 100) / gdp, 3),
        unit: 'percent',
        sourceId: SRC_CENSUS_C30,
        notes: 'Derived quarterly Census C30 Data Center Construction / BEA Nominal GDP × 100.'
      })
      const b935 = b935ByQ.get(q)
      if (b935 !== undefined) {
        const combined = roundTo(b935 + dcMean, 3)
        pushMacroRow(macroRows, {
          seriesId: 'B935_PLUS_C30_DC',
          seriesTag: 'b935-c30-dc',
          segment: 'ai_core_computers_plus_dc',
          metricName: 'ict_capex_usd_b',
          period: q,
          granularity: 'quarterly',
          observationKind: obsKind,
          value: combined,
          unit: 'usd_billions_saar',
          sourceId: SRC_CENSUS_C30,
          notes: 'Combined BEA B935RC1Q027SBEA Computers & Peripherals + Census C30 Data Center Construction (SAAR).'
        })
        pushMacroRow(macroRows, {
          seriesId: 'B935_PLUS_C30_DC_PCT_GDP',
          seriesTag: 'b935-c30-pct',
          segment: 'ai_core_computers_plus_dc',
          metricName: 'ict_capex_pct_gdp',
          period: q,
          granularity: 'quarterly',
          observationKind: obsKind,
          value: roundTo((combined * 100) / gdp, 3),
          unit: 'percent',
          sourceId: SRC_CENSUS_C30,
          notes: 'Derived Tier-2 AI CapEx proxy: (B935 + Census C30 Data Center) / Nominal GDP × 100.'
        })
      }
    }

    // Stream 4: NY Fed College Labor Market CSVs
    const nyUnempPts = parseNyFedCollegeCsv(nyUnempRes.text())
    const nyUnempCols = [
      {
        col: 'Recent graduates',
        tag: 'nyu-rg',
        seg: 'nyfed_recent_graduates_22_27',
        label: 'Recent Graduates (22-27)'
      },
      {
        col: 'College graduates',
        tag: 'nyu-cg',
        seg: 'nyfed_college_graduates_22_65',
        label: 'All College Graduates (22-65)'
      },
      { col: 'Young workers', tag: 'nyu-yw', seg: 'nyfed_young_workers_22_27', label: 'Young Workers (22-27)' },
      { col: 'All workers', tag: 'nyu-aw', seg: 'nyfed_all_workers_22_65', label: 'All Workers (22-65)' }
    ] as const
    for (const spec of nyUnempCols) {
      const seriesPts = nyUnempPts
        .filter((p) => p.values[spec.col] !== undefined)
        .map((p) => ({ ym: p.ym, value: p.values[spec.col] as number }))
      for (const ann of aggregateMonthlyToAnnualMeans(seriesPts, 2017)) {
        pushMacroRow(macroRows, {
          seriesId: `NYFED_UNEMP_${spec.tag.toUpperCase()}`,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'unemployment_rate_u3_pct',
          period: ann.year,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: roundTo(ann.mean, 3),
          unit: 'percent',
          sourceId: SRC_NYFED_UNEMP,
          notes: `NY Fed College Labor Market ${spec.label} unemployment rate (annual mean of ${ann.count} months).`
        })
      }
      for (const pt of seriesPts) {
        if (pt.ym < TRANSFORMER_ERA_START) continue
        pushMacroRow(macroRows, {
          seriesId: `NYFED_UNEMP_${spec.tag.toUpperCase()}`,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'unemployment_rate_u3_pct',
          period: pt.ym,
          granularity: 'monthly',
          observationKind: 'actual_final',
          value: roundTo(pt.value, 3),
          unit: 'percent',
          sourceId: SRC_NYFED_UNEMP,
          notes: `NY Fed College Labor Market ${spec.label} unemployment rate (%).`
        })
      }
    }

    const nyUnderPts = parseNyFedCollegeCsv(nyUnderRes.text())
    const nyUnderCols = [
      {
        col: 'Recent graduates',
        tag: 'nyud-rg',
        seg: 'nyfed_recent_graduates_22_27',
        label: 'Recent Graduates (22-27)'
      },
      {
        col: 'College graduates',
        tag: 'nyud-cg',
        seg: 'nyfed_college_graduates_22_65',
        label: 'All College Graduates (22-65)'
      }
    ] as const
    for (const spec of nyUnderCols) {
      const seriesPts = nyUnderPts
        .filter((p) => p.values[spec.col] !== undefined)
        .map((p) => ({ ym: p.ym, value: p.values[spec.col] as number }))
      for (const ann of aggregateMonthlyToAnnualMeans(seriesPts, 2017)) {
        pushMacroRow(macroRows, {
          seriesId: `NYFED_UNDER_${spec.tag.toUpperCase()}`,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'recent_grad_underemployment_pct',
          period: ann.year,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: roundTo(ann.mean, 3),
          unit: 'percent',
          sourceId: SRC_NYFED_UNDEREMP,
          notes: `NY Fed College Labor Market ${spec.label} underemployment rate (annual mean of ${ann.count} months).`
        })
      }
      for (const pt of seriesPts) {
        if (pt.ym < TRANSFORMER_ERA_START) continue
        pushMacroRow(macroRows, {
          seriesId: `NYFED_UNDER_${spec.tag.toUpperCase()}`,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'recent_grad_underemployment_pct',
          period: pt.ym,
          granularity: 'monthly',
          observationKind: 'actual_final',
          value: roundTo(pt.value, 3),
          unit: 'percent',
          sourceId: SRC_NYFED_UNDEREMP,
          notes: `NY Fed College Labor Market ${spec.label} underemployment rate (%).`
        })
      }
    }

    const nyWagePts = parseNyFedCollegeCsv(nyWagesRes.text())
    const nyWageCols = [
      {
        col: "Bachelor's degree 25th percentile",
        tag: 'nyw-ba25',
        seg: 'nyfed_bachelor_early_p25',
        label: "Bachelor's 25th pctile"
      },
      {
        col: "Bachelor's degree median",
        tag: 'nyw-bam',
        seg: 'nyfed_bachelor_early_median',
        label: "Bachelor's median"
      },
      {
        col: "Bachelor's degree 75th percentile",
        tag: 'nyw-ba75',
        seg: 'nyfed_bachelor_early_p75',
        label: "Bachelor's 75th pctile"
      },
      {
        col: 'High school diploma: median',
        tag: 'nyw-hsm',
        seg: 'nyfed_high_school_early_median',
        label: 'High School median'
      }
    ] as const
    for (const pt of nyWagePts) {
      for (const spec of nyWageCols) {
        const val = pt.values[spec.col]
        if (val === undefined) continue
        pushMacroRow(macroRows, {
          seriesId: `NYFED_WAGE_${spec.tag.toUpperCase()}`,
          seriesTag: spec.tag,
          segment: spec.seg,
          metricName: 'white_collar_wage_index',
          period: pt.year,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: roundTo(val, 0),
          unit: 'usd_annual_real',
          sourceId: SRC_NYFED_WAGES,
          notes: `NY Fed early-career (22-27) real annual wage, ${spec.label} (constant 2025 USD).`
        })
      }
    }

    const nyMajors = parseNyFedMajorsCsv(nyMajorsRes.text())
    addExclusion('nyfed_non_target_majors_outside_14_panel', nyMajors.excludedMajorsCount)
    for (const m of nyMajors.rows) {
      const seg = `nyfed_major_${m.slug}`
      pushMacroRow(macroRows, {
        seriesId: 'NYFED_MAJOR_UNEMP',
        seriesTag: `nym-u-${m.slug.slice(0, 18)}`,
        segment: seg,
        metricName: 'unemployment_rate_u3_pct',
        period: NYFED_MAJORS_REFERENCE_YEAR,
        granularity: 'annual',
        observationKind: 'actual_final',
        value: m.unemploymentRatePct,
        unit: 'percent',
        sourceId: SRC_NYFED_MAJORS,
        notes: `NY Fed Outcomes by Major (${NYFED_MAJORS_REFERENCE_YEAR} ACS): ${m.major} recent-grad unemployment rate.`
      })
      pushMacroRow(macroRows, {
        seriesId: 'NYFED_MAJOR_UNDEREMP',
        seriesTag: `nym-d-${m.slug.slice(0, 18)}`,
        segment: seg,
        metricName: 'recent_grad_underemployment_pct',
        period: NYFED_MAJORS_REFERENCE_YEAR,
        granularity: 'annual',
        observationKind: 'actual_final',
        value: m.underemploymentRatePct,
        unit: 'percent',
        sourceId: SRC_NYFED_MAJORS,
        notes: `NY Fed Outcomes by Major (${NYFED_MAJORS_REFERENCE_YEAR} ACS): ${m.major} recent-grad underemployment rate.`
      })
      pushMacroRow(macroRows, {
        seriesId: 'NYFED_MAJOR_WAGE_EARLY',
        seriesTag: `nym-we-${m.slug.slice(0, 18)}`,
        segment: seg,
        metricName: 'white_collar_wage_index',
        period: NYFED_MAJORS_REFERENCE_YEAR,
        granularity: 'annual',
        observationKind: 'actual_final',
        value: m.earlyCareerMedianUsd,
        unit: 'usd_annual_real',
        sourceId: SRC_NYFED_MAJORS,
        notes: `NY Fed Outcomes by Major (${NYFED_MAJORS_REFERENCE_YEAR} ACS): ${m.major} early-career (22-27) median wage.`
      })
      pushMacroRow(macroRows, {
        seriesId: 'NYFED_MAJOR_WAGE_MID',
        seriesTag: `nym-wm-${m.slug.slice(0, 18)}`,
        segment: seg,
        metricName: 'white_collar_wage_index',
        period: NYFED_MAJORS_REFERENCE_YEAR,
        granularity: 'annual',
        observationKind: 'actual_final',
        value: m.midCareerMedianUsd,
        unit: 'usd_annual_real',
        sourceId: SRC_NYFED_MAJORS,
        notes: `NY Fed Outcomes by Major (${NYFED_MAJORS_REFERENCE_YEAR} ACS): ${m.major} mid-career (35-45) median wage.`
      })
    }

    // Stream 5: BLS CPS Table 11b (2019-2025) -> BOTH sociology_indicators and macro_labor_series
    for (const entry of BLS_CPS_11B_URLS) {
      const htmlEntry = cpsHtmlByYear.get(entry.year)
      if (!htmlEntry) continue
      const occs = parseBlsCpsTable11bHtml(htmlEntry.html, entry.year)
      const period = String(entry.year)
      for (const occ of occs) {
        const seg20 = `bls_cps11b_age20_24_${occ.slug}`
        const seg16 = `bls_cps11b_age16_24_${occ.slug}`
        sociologyRows.push({
          record_id: buildSociologyRecordId(seg20, period, 'entry_level_white_collar_hiring_share_pct'),
          country_iso2: 'US',
          period,
          segment: seg20,
          metric_name: 'entry_level_white_collar_hiring_share_pct',
          value: occ.age20To24Pct,
          unit: 'percent',
          source_id: SRC_BLS_CPS_11B
        })
        sociologyRows.push({
          record_id: buildSociologyRecordId(seg16, period, 'entry_level_white_collar_hiring_share_pct'),
          country_iso2: 'US',
          period,
          segment: seg16,
          metric_name: 'entry_level_white_collar_hiring_share_pct',
          value: occ.age16To24Pct,
          unit: 'percent',
          source_id: SRC_BLS_CPS_11B
        })
        pushMacroRow(macroRows, {
          seriesId: 'BLS_CPS11B_AGE20_24',
          seriesTag: 'cps20',
          segment: occ.slug,
          metricName: 'entry_level_hiring_share',
          period,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: occ.age20To24Pct,
          unit: 'percent',
          sourceId: SRC_BLS_CPS_11B,
          notes: `BLS CPS Table 11b (${period}) ${occ.occupationLabel}: Age 20-24 share (${occ.age20To24K}k / ${occ.total16PlusK}k).`
        })
        pushMacroRow(macroRows, {
          seriesId: 'BLS_CPS11B_AGE16_24',
          seriesTag: 'cps16',
          segment: occ.slug,
          metricName: 'entry_level_hiring_share',
          period,
          granularity: 'annual',
          observationKind: 'actual_final',
          value: occ.age16To24Pct,
          unit: 'percent',
          sourceId: SRC_BLS_CPS_11B,
          notes: `BLS CPS Table 11b (${period}) ${occ.occupationLabel}: Age 16-24 share (${occ.age16To19K + occ.age20To24K}k / ${occ.total16PlusK}k).`
        })
      }
    }

    // Build byte-accurate SHA-256 PrimarySource records (never touching existing P4.13 FRED credit sources)
    const a679Meta = fredPayloads.get('A679RC1Q027SBEA')
    const prsMeta = fredPayloads.get('PRS85006173')
    const cpiMeta = fredPayloads.get('CPIAUCSL')
    const indeedSwMeta = indeedPayloads.get('IHLIDXUSTPSOFTDEVE')
    const cps25Meta = cpsHtmlByYear.get(2025)

    const sources: PrimarySource[] = [
      {
        source_id: SRC_FRED_BEA_NIPA,
        source_kind: 'dataset',
        title: 'St. Louis FRED / BEA NIPA Quarterly GDP, GDI, COE, ICT & IPP Investment Bundle (1990–2026)',
        authors_or_org: 'U.S. Bureau of Economic Analysis via Federal Reserve Bank of St. Louis (FRED)',
        published_at: '2026-12-26',
        captured_at: a679Meta?.fetchedAt ?? new Date().toISOString(),
        canonical_url: fredCsvUrl('A679RC1Q027SBEA', '1990-01-01'),
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: a679Meta?.sha256 ?? null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_FRED_BLS_MACRO,
        source_kind: 'dataset',
        title: 'St. Louis FRED / U.S. BLS Labor Share, U-3/U-6, EPOP, CES Supersector & JOLTS Bundle (1990–2026)',
        authors_or_org: 'U.S. Bureau of Labor Statistics via Federal Reserve Bank of St. Louis (FRED)',
        published_at: '2026-12-26',
        captured_at: prsMeta?.fetchedAt ?? new Date().toISOString(),
        canonical_url: fredCsvUrl('PRS85006173', '1990-01-01'),
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: prsMeta?.sha256 ?? null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_FRED_CPI,
        source_kind: 'dataset',
        title: 'St. Louis FRED / U.S. BLS CPI-U All Urban Consumers Deflator (CPIAUCSL, 1990–2026)',
        authors_or_org: 'U.S. Bureau of Labor Statistics via Federal Reserve Bank of St. Louis (FRED)',
        published_at: '2026-12-26',
        captured_at: cpiMeta?.fetchedAt ?? new Date().toISOString(),
        canonical_url: fredCsvUrl('CPIAUCSL', '1990-01-01'),
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: cpiMeta?.sha256 ?? null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_FRED_INDEED,
        source_kind: 'dataset',
        title: 'Indeed Hiring Lab Job Postings Indices via FRED (Total, Software Dev, Marketing, Math, 2020–2026)',
        authors_or_org: 'Indeed Hiring Lab via Federal Reserve Bank of St. Louis (FRED)',
        published_at: '2026-12-26',
        captured_at: indeedSwMeta?.fetchedAt ?? new Date().toISOString(),
        canonical_url: fredCsvUrl('IHLIDXUSTPSOFTDEVE', '2020-02-01'),
        wayback_url: null,
        license_spdx: 'CC-BY-4.0',
        storage_mode: 'metadata_only',
        content_sha256: indeedSwMeta?.sha256 ?? null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_BLS_API_V1,
        source_kind: 'dataset',
        title: 'U.S. BLS Public Data API v1 — NAICS 51/54 Employment, Hourly Wages & Information JOLTS (2017–2026)',
        authors_or_org: 'U.S. Bureau of Labor Statistics (BLS)',
        published_at: '2026-12-26',
        captured_at: blsBatchRes.fetchedAt,
        canonical_url: BLS_API_V1_URL,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: blsBatchRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_CENSUS_C30,
        source_kind: 'dataset',
        title: 'U.S. Census Bureau C30 Private Construction Spending Put in Place (privsatime.xlsx, SAAR)',
        authors_or_org: 'U.S. Census Bureau',
        published_at: '2026-12-01',
        captured_at: censusRes.fetchedAt,
        canonical_url: CENSUS_C30_PRIVSA_URL,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: censusRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_NYFED_UNEMP,
        source_kind: 'dataset',
        title: 'NY Fed College Labor Market — Unemployment Rate Time Series (1990–2026)',
        authors_or_org: 'Federal Reserve Bank of New York',
        published_at: '2026-11-01',
        captured_at: nyUnempRes.fetchedAt,
        canonical_url: NYFED_CSV_URLS.unemployment,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: nyUnempRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_NYFED_UNDEREMP,
        source_kind: 'dataset',
        title: 'NY Fed College Labor Market — Underemployment Rate Time Series (1990–2026)',
        authors_or_org: 'Federal Reserve Bank of New York',
        published_at: '2026-11-01',
        captured_at: nyUnderRes.fetchedAt,
        canonical_url: NYFED_CSV_URLS.underemployment,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: nyUnderRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_NYFED_WAGES,
        source_kind: 'dataset',
        title: 'NY Fed College Labor Market — Early-Career Real Annual Wages (1990–2025)',
        authors_or_org: 'Federal Reserve Bank of New York',
        published_at: '2026-02-01',
        captured_at: nyWagesRes.fetchedAt,
        canonical_url: NYFED_CSV_URLS.wages,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: nyWagesRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_NYFED_MAJORS,
        source_kind: 'dataset',
        title: 'NY Fed College Labor Market — Labor Market Outcomes of College Graduates by Major in 2024',
        authors_or_org: 'Federal Reserve Bank of New York',
        published_at: '2026-02-01',
        captured_at: nyMajorsRes.fetchedAt,
        canonical_url: NYFED_CSV_URLS.outcomesByMajor,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: nyMajorsRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_BLS_CPS_11B,
        source_kind: 'dataset',
        title: 'U.S. BLS CPS Table 11b — Employed Persons by Detailed Occupation and Age (2019–2025)',
        authors_or_org: 'U.S. Bureau of Labor Statistics (BLS)',
        published_at: '2026-01-29',
        captured_at: cps25Meta?.fetchedAt ?? new Date().toISOString(),
        canonical_url: 'https://www.bls.gov/cps/cpsaat11b.htm',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: cps25Meta?.sha256 ?? null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    ]

    const includedTotal = macroRows.length + sociologyRows.length
    ctx.prisma.recordIdentified(includedTotal + excludedCount)
    ctx.prisma.recordScreened(includedTotal + excludedCount)
    ctx.prisma.recordIncluded(includedTotal)
    for (const [reason, count] of Object.entries(exclusionReasons)) {
      ctx.prisma.recordExcluded(reason, count)
    }

    return {
      databasesQueried: [PROVIDER_FRED_BLS, 'us-census-c30', 'nyfed-college-labor-market'],
      searchQueryExact:
        'fred:{BEA-NIPA(10),W270,PRS8500/8400,UNRATE,U6,EPOP,CES,JOLTS,CPI,Indeed(4)} + bls-api-v1:17-series(2017-2026) + census-c30:privsatime.xlsx + nyfed:4-csvs + bls-cps11b:2019-2025',
      tables: {
        sources,
        macro_labor_series: macroRows,
        sociology_indicators: sociologyRows
      }
    }
  }
}
