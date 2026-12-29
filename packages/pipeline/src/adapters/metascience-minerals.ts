import type { MetascienceTfpSeriesInput, PrimarySource, SupplyChainChokepoint } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { parseXlsxWorkbook } from '../xlsx.ts'

export const PROVIDER_METASCIENCE_MINERALS = 'penn-world-table'

export const METASCIENCE_MIN_YEAR = 1950
export const METASCIENCE_MAX_YEAR = 2026
export const PWT_MAX_YEAR = 2023
export const BLS_MAX_YEAR = 2025
export const FDA_XLSX_MIN_YEAR = 1985
export const FDA_XLSX_MAX_YEAR = 2025

const CONTACT_USER_AGENT = 'ai-research/1.0 (academic-research; contact: nikdelvin.dev@gmail.com)'

export const SRC_P705_PWT_XLSX = 'src-p705-pwt-11-0-xlsx'
export const SRC_P705_PWT_META = 'src-p705-pwt-11-0-dataverse-meta'
export const SRC_P705_BLS_TFP_XLSX = 'src-p705-bls-tfp-historical-xlsx'
export const SRC_P705_FRED_RTFPNA = 'src-p705-fred-rtfpna-usa'
export const SRC_P705_FRED_OPHNFB = 'src-p705-fred-ophnfb-usa'
export const SRC_P705_FRED_PATENT = 'src-p705-fred-patentusalltotal'
export const SRC_P705_WB_RD = 'src-p705-wb-rd-pct-gdp'
export const SRC_P705_WB_RES = 'src-p705-wb-researchers-pm'
export const SRC_P705_WB_PAT_RES = 'src-p705-wb-patents-resident'
export const SRC_P705_WB_PAT_NRES = 'src-p705-wb-patents-nonresident'
export const SRC_P705_OECD_MSTI_TWN = 'src-p705-oecd-msti-v1-3-twn'
export const SRC_P705_FDA_XLSX = 'src-p705-fda-cder-1985-2025-xlsx'
export const SRC_P705_FDA_2025_HTML = 'src-p705-fda-novel-2025-html'
export const SRC_P705_FDA_2026_HTML = 'src-p705-fda-novel-2026-html'
export const SRC_P705_ARXIV_PARK_2023 = 'src-p705-arxiv-park-2023-cd5'
export const SRC_P705_ARXIV_MACHER_2024 = 'src-p705-arxiv-macher-2024-truncation'
export const SRC_P705_ARXIV_HOLST_2024 = 'src-p705-arxiv-holst-2024-zeroref'
export const SRC_P705_ARXIV_HOLST_2026 = 'src-p705-arxiv-holst-2026-refcount'
export const SRC_P705_ARXIV_PETERSEN_2024 = 'src-p705-arxiv-petersen-2024-inflation'
export const SRC_P705_ARXIV_MACHER_2026 = 'src-p705-arxiv-macher-2026-crosscountry'
export const SRC_P705_OA_BLOOM_2020 = 'src-p705-oa-bloom-2020-ideas'
export const SRC_P705_OA_SCANNELL_2012 = 'src-p705-oa-scannell-2012-eroom'
export const SRC_P705_USGS_COMMODITIES = 'src-p705-usgs-mcs2026-commodities-csv'
export const SRC_P705_USGS_T7 = 'src-p705-usgs-mcs2026-t7-salient'
export const SRC_P705_USGS_FIG2 = 'src-p705-usgs-mcs2026-fig2-reliance'
export const SRC_P705_USGS_T4 = 'src-p705-usgs-mcs2026-t4-export-ctrl'

export const PWT_110_XLSX_URL = 'https://dataverse.nl/api/access/datafile/554105'
export const PWT_110_META_URL = 'https://dataverse.nl/api/datasets/:persistentId/?persistentId=doi:10.34894/FABVLR'
export const BLS_TFP_XLSX_URL =
  'https://www.bls.gov/productivity/tables/total-factor-productivity-major-sectors-historical.xlsx'
export const FRED_RTFPNA_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=RTFPNAUSA632NRUG'
export const FRED_OPHNFB_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=OPHNFB'
export const FRED_PATENT_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=PATENTUSALLTOTAL'

const WB_COUNTRIES = 'USA;CHN;DEU;JPN;KOR;GBR;FRA;IND;ISR;NLD;CHE;SWE;CAN;AUS;SGP;ITA;ESP;POL;BRA;IDN;MEX;RUS;EUU;WLD'
export const WB_RD_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES}/indicator/GB.XPD.RSDV.GD.ZS?date=1980:2025&format=json&per_page=2000`
export const WB_RES_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES}/indicator/SP.POP.SCIE.RD.P6?date=1980:2025&format=json&per_page=2000`
export const WB_PAT_RES_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES}/indicator/IP.PAT.RESD?date=1980:2025&format=json&per_page=2000`
export const WB_PAT_NRES_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES}/indicator/IP.PAT.NRES?date=1980:2025&format=json&per_page=2000`
export const OECD_MSTI_TWN_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.STI.STP,DSD_MSTI@DF_MSTI,1.3/TWN.A.G+T_RS.PT_B1GQ+FTE..?startPeriod=1996&endPeriod=2025&format=csvfilewithlabels'
export const SRC_P7W1_OECD_MSTI_ISR_NOR_TUR = 'src-p7w1-oecd-msti-v1-3-isr-nor-tur'
export const OECD_MSTI_ISR_NOR_TUR_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.STI.STP,DSD_MSTI@DF_MSTI,1.3/ISR+NOR+TUR.A.G+T_RS.PT_B1GQ+FTE..?startPeriod=1981&endPeriod=2025&format=csvfilewithlabels'

export const WB_COUNTRIES_W1 = 'NOR;SAU;TUR;UKR'
export const WB_W1_METASCIENCE_CODES: ReadonlySet<string> = new Set(['NO', 'SA', 'TR', 'UA'])
export const SRC_P7R2_WB_RD_W1 = 'src-p7r2-wb-rd-pct-gdp-w1'
export const SRC_P7R2_WB_RES_W1 = 'src-p7r2-wb-researchers-pm-w1'
export const SRC_P7R2_WB_PAT_RES_W1 = 'src-p7r2-wb-patents-resident-w1'
export const SRC_P7R2_WB_PAT_NRES_W1 = 'src-p7r2-wb-patents-nonresident-w1'
export const WB_RD_W1_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES_W1}/indicator/GB.XPD.RSDV.GD.ZS?date=1980:2025&format=json&per_page=2000`
export const WB_RES_W1_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES_W1}/indicator/SP.POP.SCIE.RD.P6?date=1980:2025&format=json&per_page=2000`
export const WB_PAT_RES_W1_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES_W1}/indicator/IP.PAT.RESD?date=1980:2025&format=json&per_page=2000`
export const WB_PAT_NRES_W1_URL = `https://api.worldbank.org/v2/country/${WB_COUNTRIES_W1}/indicator/IP.PAT.NRES?date=1980:2025&format=json&per_page=2000`

export const FDA_CDER_XLSX_URL = 'https://www.fda.gov/media/177921/download?attachment'
export const FDA_2025_HTML_URL = 'https://www.fda.gov/drugs/novel-drug-approvals-fda/novel-drug-approvals-2025'
export const FDA_2026_HTML_URL = 'https://www.fda.gov/drugs/novel-drug-approvals-fda/novel-drug-approvals-2026'

export const ARXIV_PARK_2023_URL = 'https://arxiv.org/html/2106.11184'
export const ARXIV_MACHER_2024_URL = 'https://arxiv.org/html/2306.10774'
export const ARXIV_HOLST_2024_URL = 'https://arxiv.org/html/2402.14583'
export const ARXIV_HOLST_2026_URL = 'https://arxiv.org/html/2612.11597'
export const ARXIV_PETERSEN_2024_URL = 'https://arxiv.org/html/2406.15311'
export const ARXIV_MACHER_2026_URL = 'https://arxiv.org/html/2603.17881'
export const OA_BLOOM_2020_URL = 'https://api.openalex.org/works/W2750722266'
export const OA_SCANNELL_2012_URL = 'https://api.openalex.org/works/W2028279608'

export const USGS_COMMODITIES_URL =
  'https://www.sciencebase.gov/catalog/file/get/696a75d5d4be0228872d3bf8?f=__disk__eb%2F4d%2Fd1%2Feb4dd129d4f08cfba010a8b11cbbd2d88bbefdcb'
export const USGS_T7_URL =
  'https://www.sciencebase.gov/catalog/file/get/696a75d5d4be0228872d3bf8?f=__disk__72%2Fec%2F18%2F72ec18177f3ba33eaa6e6cd09ce433456837b1c6'
export const USGS_FIG2_URL =
  'https://www.sciencebase.gov/catalog/file/get/696a75d5d4be0228872d3bf8?f=__disk__90%2F85%2Fd4%2F9085d4823bf86edb0f54dd63eb8023c11d097c61'
export const USGS_T4_URL =
  'https://www.sciencebase.gov/catalog/file/get/696a75d5d4be0228872d3bf8?f=__disk__0f%2F47%2Fac%2F0f47ace47bce88af15f0f8e31d1942715d683f04'

export const P705_ALL_SOURCE_IDS: readonly string[] = [
  SRC_P705_PWT_XLSX,
  SRC_P705_PWT_META,
  SRC_P705_BLS_TFP_XLSX,
  SRC_P705_FRED_RTFPNA,
  SRC_P705_FRED_OPHNFB,
  SRC_P705_FRED_PATENT,
  SRC_P705_WB_RD,
  SRC_P705_WB_RES,
  SRC_P705_WB_PAT_RES,
  SRC_P705_WB_PAT_NRES,
  SRC_P705_OECD_MSTI_TWN,
  SRC_P705_FDA_XLSX,
  SRC_P705_FDA_2025_HTML,
  SRC_P705_FDA_2026_HTML,
  SRC_P705_ARXIV_PARK_2023,
  SRC_P705_ARXIV_MACHER_2024,
  SRC_P705_ARXIV_HOLST_2024,
  SRC_P705_ARXIV_HOLST_2026,
  SRC_P705_ARXIV_PETERSEN_2024,
  SRC_P705_ARXIV_MACHER_2026,
  SRC_P705_OA_BLOOM_2020,
  SRC_P705_OA_SCANNELL_2012,
  SRC_P705_USGS_COMMODITIES,
  SRC_P705_USGS_T7,
  SRC_P705_USGS_FIG2,
  SRC_P705_USGS_T4
]

export const ISO3_TO_METASCIENCE_CODE: Readonly<Record<string, string>> = {
  USA: 'US',
  CHN: 'CN',
  DEU: 'DE',
  JPN: 'JP',
  KOR: 'KR',
  GBR: 'GB',
  FRA: 'FR',
  IND: 'IN',
  ISR: 'IL',
  TWN: 'TW',
  NLD: 'NL',
  CHE: 'CH',
  SWE: 'SE',
  CAN: 'CA',
  AUS: 'AU',
  SGP: 'SG',
  ITA: 'IT',
  ESP: 'ES',
  POL: 'PL',
  BRA: 'BR',
  IDN: 'ID',
  MEX: 'MX',
  RUS: 'RU',
  NOR: 'NO',
  SAU: 'SA',
  TUR: 'TR',
  UKR: 'UA',
  EUU: 'EU',
  WLD: 'GLOBAL'
}

export const REQUIRED_METASCIENCE_CODES_29: readonly string[] = Object.values(ISO3_TO_METASCIENCE_CODE).sort()

export const USGS_AUDITED_SPOF_IDS_5: readonly string[] = [
  'copper-supply',
  'gallium-germanium',
  'japan-wafers-photoresists',
  'ndfeb-rare-earth-magnets',
  'spruce-pine-quartz'
]

const USGS_COUNTRY_TO_ISO2: Readonly<Record<string, string>> = {
  'United States': 'US',
  China: 'CN',
  Chile: 'CL',
  Peru: 'PE',
  'Congo (Kinshasa)': 'CD',
  Australia: 'AU',
  Brazil: 'BR',
  Burma: 'MM',
  Canada: 'CA',
  India: 'IN',
  Indonesia: 'ID',
  Iran: 'IR',
  Japan: 'JP',
  Kazakhstan: 'KZ',
  'Korea, Republic of': 'KR',
  Madagascar: 'MG',
  Malaysia: 'MY',
  Mexico: 'MX',
  Mongolia: 'MN',
  Nigeria: 'NG',
  Norway: 'NO',
  Pakistan: 'PK',
  Poland: 'PL',
  Qatar: 'QA',
  Russia: 'RU',
  'South Africa': 'ZA',
  Spain: 'ES',
  Tajikistan: 'TJ',
  Thailand: 'TH',
  Vietnam: 'VN',
  Zambia: 'ZM',
  Algeria: 'DZ',
  Bhutan: 'BT',
  France: 'FR',
  Germany: 'DE',
  Iceland: 'IS'
}

export interface Pwt110Observation {
  readonly code: string
  readonly year: number
  readonly rtfpna: number | null
  readonly ctfp: number | null
  readonly popMillions: number | null
}

export interface Pwt110Parsed {
  readonly obs: readonly Pwt110Observation[]
  readonly excludedNonTargetRows: number
}

export interface FdaAnnualCount {
  readonly year: number
  readonly total: number
  readonly nda: number
  readonly bla: number
}

export interface ParkTable3Series {
  readonly wosCol1ByYear: ReadonlyMap<number, number>
  readonly usptoCol5ByYear: ReadonlyMap<number, number>
  readonly wosN: number | null
  readonly usptoN: number | null
}

export interface OecdTwnPoint {
  readonly year: number
  readonly gerdPctGdp: number | null
  readonly researchersFte: number | null
}

export interface MineralConcentrationStats {
  readonly commodity: string
  readonly detail: string
  readonly year: number
  readonly unit: string
  readonly worldTotalReported: number | null
  readonly namedCountrySum: number
  readonly otherCountriesResidual: number
  readonly denominatorUsed: number
  readonly namedSumOverWorldFlag: boolean
  readonly topCountryName: string | null
  readonly topCountryIso2: string | null
  readonly topValue: number | null
  readonly topSharePct: number | null
  readonly hhi0To10000: number | null
  readonly otherResidualPct: number | null
  readonly countryShares: readonly {
    readonly country: string
    readonly iso2: string | null
    readonly value: number
    readonly sharePct: number
  }[]
}

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (!raw) return null
  const cleaned = raw.trim()
  if (cleaned.length === 0 || cleaned === '.' || cleaned === 'NA' || cleaned === 'N/A') return null
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

const parseUsgsNumber = (raw: string | undefined): number | null => {
  if (!raw) return null
  const cleaned = raw.replaceAll(',', '').trim()
  if (
    cleaned.length === 0 ||
    cleaned === '—' ||
    cleaned === '–' ||
    cleaned === '-' ||
    cleaned === 'NA' ||
    cleaned === 'W' ||
    cleaned === 's' ||
    cleaned === 'XX' ||
    cleaned === 'Large' ||
    cleaned.startsWith('>') ||
    cleaned.startsWith('<')
  ) {
    return null
  }
  const num = Number(cleaned)
  return Number.isFinite(num) && num >= 0 ? num : null
}

export const parsePwt110TfpSheet = (rows: readonly Readonly<Record<string, string>>[]): Pwt110Parsed => {
  const obs: Pwt110Observation[] = []
  let excludedNonTargetRows = 0
  for (const row of rows) {
    const iso3 = (row.countrycode ?? '').trim().toUpperCase()
    const code = ISO3_TO_METASCIENCE_CODE[iso3]
    if (!code) {
      excludedNonTargetRows += 1
      continue
    }
    const year = Number.parseInt((row.year ?? '').trim(), 10)
    if (!Number.isInteger(year) || year < METASCIENCE_MIN_YEAR || year > PWT_MAX_YEAR) continue
    const rtfpna = parseFiniteNumber(row.rtfpna)
    const ctfp = parseFiniteNumber(row.ctfp)
    const popMillions = parseFiniteNumber(row.pop)
    obs.push({
      code,
      year,
      rtfpna: rtfpna !== null && rtfpna > 0 ? roundTo(rtfpna, 6) : null,
      ctfp: ctfp !== null && ctfp > 0 ? roundTo(ctfp, 6) : null,
      popMillions: popMillions !== null && popMillions > 0 ? popMillions : null
    })
  }
  return { obs, excludedNonTargetRows }
}

export const parseBlsTfpMachineReadable = (rows: readonly Readonly<Record<string, string>>[]): Map<number, number> => {
  const out = new Map<number, number>()
  for (const row of rows) {
    const naics = (row.NAICS ?? '').trim()
    const measure = (row.Measure ?? '').trim()
    const units = (row.Units ?? '').trim()
    if (naics !== 'XG') continue
    if (!/total factor productivity/i.test(measure)) continue
    if (!/2017\s*=\s*100/i.test(units)) continue
    const year = Number.parseInt((row.Year ?? '').trim(), 10)
    if (!Number.isInteger(year) || year < METASCIENCE_MIN_YEAR || year > BLS_MAX_YEAR) continue
    const val = parseFiniteNumber(row.Value)
    if (val !== null && val > 0) out.set(year, roundTo(val, 3))
  }
  return out
}

const parseFdaYear = (rawApprovalYear: string | undefined, rawApprovalDate: string | undefined): number | null => {
  const yrInt = Number.parseInt((rawApprovalYear ?? '').trim(), 10)
  if (Number.isInteger(yrInt) && yrInt >= FDA_XLSX_MIN_YEAR && yrInt <= FDA_XLSX_MAX_YEAR) {
    return yrInt
  }
  const dateStr = (rawApprovalDate ?? '').trim()
  if (dateStr.length === 0) return null
  const mdy = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (mdy?.[3]) {
    const y = Number.parseInt(mdy[3], 10)
    return y >= FDA_XLSX_MIN_YEAR && y <= FDA_XLSX_MAX_YEAR ? y : null
  }
  const serial = Number(dateStr)
  // FDA 1985-2025 Excel 1900-epoch serials start ~31048 (below xlsx.ts excelSerialToIsoDate's 40000 floor)
  if (Number.isFinite(serial) && serial >= 25_000 && serial <= 65_000) {
    const ms = Date.UTC(1899, 11, 30) + Math.floor(serial) * 86_400_000
    const y = new Date(ms).getUTCFullYear()
    return y >= FDA_XLSX_MIN_YEAR && y <= FDA_XLSX_MAX_YEAR ? y : null
  }
  return null
}

export const parseFdaNmeXlsx = (rows: readonly Readonly<Record<string, string>>[]): Map<number, FdaAnnualCount> => {
  const buckets = new Map<number, { total: number; nda: number; bla: number }>()
  for (const row of rows) {
    const propName = (row['Proprietary  Name'] ?? row['Proprietary Name'] ?? '').trim()
    const appType = (row['NDA/BLA'] ?? '').trim().toUpperCase()
    if (propName.length === 0 && appType.length === 0) continue
    const year = parseFdaYear(row['Approval Year'], row['FDA Approval Date'])
    if (year === null) continue
    const cur = buckets.get(year) ?? { total: 0, nda: 0, bla: 0 }
    cur.total += 1
    if (appType.startsWith('NDA')) cur.nda += 1
    else if (appType.startsWith('BLA')) cur.bla += 1
    buckets.set(year, cur)
  }
  const out = new Map<number, FdaAnnualCount>()
  for (const [year, c] of buckets.entries()) {
    out.set(year, { year, total: c.total, nda: c.nda, bla: c.bla })
  }
  return out
}

export const parseFdaNovelHtmlCount = (html: string, year: number): number => {
  const tableMatch = html.match(/<table[\s\S]*?<\/table>/i)
  if (!tableMatch) {
    throw new Error(`FDA ${year} HTML missing summary table`)
  }
  const tbodyMatch = tableMatch[0].match(/<tbody[\s\S]*?<\/tbody>/i)
  if (!tbodyMatch) {
    throw new Error(`FDA ${year} HTML missing tbody`)
  }
  const rowMatches = [...tbodyMatch[0].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
  const nonEmpty = rowMatches.filter((m) => (m[1] ?? '').replace(/<[^>]+>/g, '').trim().length > 0)
  return nonEmpty.length
}

const stripHtmlText = (raw: string): string =>
  raw
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/\s+/g, ' ')
    .trim()

const parseCoefCell = (raw: string | undefined): number | null => {
  if (!raw) return null
  const cleaned = raw.replace(/\*+/g, '').replace(/[−–]/g, '-').trim()
  if (cleaned.length === 0) return null
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

export const parseParkTable3CdSeries = (html: string): ParkTable3Series => {
  const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/gi)]
  const table3 = tables.find((m) => {
    const flat = m[0].replace(/<[^>]+>/g, ' ')
    return flat.includes('22456096') && flat.includes('2926923') && flat.includes('Year=1946')
  })
  if (!table3) {
    throw new Error('Park et al. (arXiv:2106.11184) HTML missing Table 3 (WoS/PatentsView year dummies)')
  }

  const wosBeta = new Map<number, number>()
  const usptoBeta = new Map<number, number>()
  let wosConst: number | null = null
  let usptoConst: number | null = null
  let wosN: number | null = null
  let usptoN: number | null = null

  for (const rm of table3[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
    const cells = [...rm[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => stripHtmlText(c[1] ?? ''))
    const label = cells[0] ?? ''
    if (label === 'Constant') {
      wosConst = parseCoefCell(cells[1])
      usptoConst = parseCoefCell(cells[9])
      continue
    }
    if (label === 'N') {
      const wn = parseCoefCell(cells[1]?.replaceAll(',', ''))
      const un = parseCoefCell(cells[9]?.replaceAll(',', ''))
      wosN = wn !== null ? Math.round(wn) : null
      usptoN = un !== null ? Math.round(un) : null
      continue
    }
    const ym = label.match(/^Year=(\d{4})$/)
    if (!ym?.[1]) continue
    const year = Number.parseInt(ym[1], 10)
    const wb = parseCoefCell(cells[1])
    if (wb !== null) wosBeta.set(year, wb)
    else if (year === 1945) wosBeta.set(year, 0)
    const ub = parseCoefCell(cells[9])
    if (ub !== null) usptoBeta.set(year, ub)
    else if (year === 1980) usptoBeta.set(year, 0)
  }

  if (wosConst === null || usptoConst === null) {
    throw new Error('Park Table 3 missing Constant terms for col (1) WoS or col (5) PatentsView')
  }

  const wosCol1ByYear = new Map<number, number>()
  for (const [year, beta] of wosBeta.entries()) {
    if (year >= METASCIENCE_MIN_YEAR && year <= 2010) {
      wosCol1ByYear.set(year, roundTo(wosConst + beta, 4))
    }
  }
  const usptoCol5ByYear = new Map<number, number>()
  for (const [year, beta] of usptoBeta.entries()) {
    if (year >= 1980 && year <= 2010) {
      usptoCol5ByYear.set(year, roundTo(usptoConst + beta, 4))
    }
  }

  return { wosCol1ByYear, usptoCol5ByYear, wosN, usptoN }
}

interface WorldBankRow {
  readonly countryiso3code?: string
  readonly date?: string
  readonly value?: number | null
}

export const parseWorldBankIndicator = (jsonText: string): Map<string, Map<number, number>> => {
  const payload = JSON.parse(jsonText) as unknown
  const out = new Map<string, Map<number, number>>()
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) return out
  for (const raw of payload[1] as WorldBankRow[]) {
    const iso3 = (raw.countryiso3code ?? '').trim().toUpperCase()
    const code = ISO3_TO_METASCIENCE_CODE[iso3]
    if (!code) continue
    const year = Number.parseInt(String(raw.date ?? '').trim(), 10)
    if (!Number.isInteger(year) || year < METASCIENCE_MIN_YEAR || year > METASCIENCE_MAX_YEAR) continue
    if (typeof raw.value !== 'number' || !Number.isFinite(raw.value) || raw.value < 0) continue
    const bucket = out.get(code) ?? new Map<number, number>()
    bucket.set(year, raw.value)
    out.set(code, bucket)
  }
  return out
}

export const parseOecdMstiMulti = (
  csvText: string,
  refAreaToCode: Readonly<Record<string, string>>
): Map<string, Map<number, OecdTwnPoint>> => {
  const rows = parseCsvObjects(csvText)
  const nested = new Map<string, Map<number, { gerdPctGdp: number | null; researchersFte: number | null }>>()
  for (const row of rows) {
    const refArea = (row.REF_AREA ?? '').trim().toUpperCase()
    const code = refAreaToCode[refArea]
    if (!code) continue
    if ((row.TRANSFORMATION ?? '').trim() !== '_Z') continue
    const year = Number.parseInt((row.TIME_PERIOD ?? '').trim(), 10)
    if (!Number.isInteger(year) || year < METASCIENCE_MIN_YEAR || year > METASCIENCE_MAX_YEAR) continue
    const val = parseFiniteNumber(row.OBS_VALUE)
    if (val === null || val < 0) continue
    const measure = (row.MEASURE ?? '').trim()
    const unit = (row.UNIT_MEASURE ?? '').trim()
    const byYear = nested.get(code) ?? new Map<number, { gerdPctGdp: number | null; researchersFte: number | null }>()
    const cur = byYear.get(year) ?? { gerdPctGdp: null, researchersFte: null }
    if (measure === 'G' && unit === 'PT_B1GQ') {
      cur.gerdPctGdp = roundTo(val, 4)
    } else if (measure === 'T_RS' && unit === 'FTE') {
      cur.researchersFte = val
    }
    byYear.set(year, cur)
    nested.set(code, byYear)
  }
  const out = new Map<string, Map<number, OecdTwnPoint>>()
  for (const [code, byYear] of nested.entries()) {
    const clean = new Map<number, OecdTwnPoint>()
    for (const [year, pt] of byYear.entries()) {
      if (pt.gerdPctGdp !== null || pt.researchersFte !== null) {
        clean.set(year, { year, gerdPctGdp: pt.gerdPctGdp, researchersFte: pt.researchersFte })
      }
    }
    if (clean.size > 0) out.set(code, clean)
  }
  return out
}

export const parseOecdMstiTwn = (csvText: string): Map<number, OecdTwnPoint> =>
  parseOecdMstiMulti(csvText, { TWN: 'TW' }).get('TW') ?? new Map<number, OecdTwnPoint>()

export const parseFredCsvSeries = (csvText: string): Map<string, number> => {
  const out = new Map<string, number>()
  const rows = parseCsvObjects(csvText)
  for (const row of rows) {
    const date = (row.observation_date ?? row.DATE ?? '').trim()
    if (date.length < 4) continue
    const valKey = Object.keys(row).find((k) => k !== 'observation_date' && k !== 'DATE')
    if (!valKey) continue
    const val = parseFiniteNumber(row[valKey])
    if (val !== null) out.set(date, val)
  }
  return out
}

export const parseFredAnnualMap = (csvText: string): Map<number, number> => {
  const raw = parseFredCsvSeries(csvText)
  const out = new Map<number, number>()
  for (const [date, val] of raw.entries()) {
    const y = Number.parseInt(date.slice(0, 4), 10)
    if (Number.isInteger(y) && y >= METASCIENCE_MIN_YEAR && y <= METASCIENCE_MAX_YEAR) {
      out.set(y, val)
    }
  }
  return out
}

export const parseUsgsCommoditiesWindows1252 = (bytes: Uint8Array): readonly Readonly<Record<string, string>>[] => {
  const decoded = new TextDecoder('windows-1252').decode(bytes)
  if (decoded.includes('\uFFFD')) {
    throw new Error('USGS CSV decoding produced unexpected U+FFFD replacement character')
  }
  return parseCsvObjects(decoded)
}

export const computeMineralConcentrationStats = (
  rows: readonly Readonly<Record<string, string>>[],
  commodity: string,
  detailMatch: string,
  year: number
): MineralConcentrationStats => {
  const worldRows = rows.filter(
    (r) =>
      (r.Commodity ?? '').trim() === commodity &&
      (r.Section ?? '').toLowerCase().includes('world') &&
      Number.parseInt((r.Year ?? '').trim(), 10) === year &&
      (r.Statistics_detail ?? '').trim().startsWith(detailMatch)
  )

  let worldTotalReported: number | null = null
  let unit = ''
  let otherCountriesResidual = 0
  const namedEntries: { country: string; iso2: string | null; value: number }[] = []

  for (const r of worldRows) {
    const country = (r.Country ?? '').trim()
    const detail = (r.Statistics_detail ?? '').trim()
    const val = parseUsgsNumber(r.Value)
    if (unit.length === 0 && (r.Unit ?? '').trim().length > 0) unit = (r.Unit ?? '').trim()
    if (val === null) continue

    if (country === 'World total' || detail.toLowerCase().includes('rounded')) {
      if (country === 'World total') worldTotalReported = val
      continue
    }
    if (country.toLowerCase() === 'other countries') {
      otherCountriesResidual += val
      continue
    }
    namedEntries.push({
      country,
      iso2: USGS_COUNTRY_TO_ISO2[country] ?? null,
      value: val
    })
  }

  const namedCountrySum = namedEntries.reduce((acc, e) => acc + e.value, 0)
  const observedSum = namedCountrySum + otherCountriesResidual
  const denominatorUsed = Math.max(worldTotalReported ?? 0, observedSum)
  const namedSumOverWorldFlag = worldTotalReported !== null && observedSum > worldTotalReported

  const shares = namedEntries
    .map((e) => ({
      ...e,
      sharePct: denominatorUsed > 0 ? roundTo((100 * e.value) / denominatorUsed, 2) : 0
    }))
    .sort((a, b) => b.value - a.value)

  const hhiRaw =
    denominatorUsed > 0
      ? namedEntries.reduce((acc, e) => {
          const s = (100 * e.value) / denominatorUsed
          return acc + s * s
        }, 0)
      : null

  const top = shares[0] ?? null
  return {
    commodity,
    detail: detailMatch,
    year,
    unit,
    worldTotalReported,
    namedCountrySum,
    otherCountriesResidual,
    denominatorUsed,
    namedSumOverWorldFlag,
    topCountryName: top?.country ?? null,
    topCountryIso2: top?.iso2 ?? null,
    topValue: top?.value ?? null,
    topSharePct: top?.sharePct ?? null,
    hhi0To10000: hhiRaw !== null ? Math.min(10_000, Math.round(hhiRaw)) : null,
    otherResidualPct: denominatorUsed > 0 ? roundTo((100 * otherCountriesResidual) / denominatorUsed, 2) : null,
    countryShares: shares
  }
}

export interface ComposeInputs {
  readonly pwt: Pwt110Parsed
  readonly blsXgByYear: ReadonlyMap<number, number>
  readonly fdaByYear: ReadonlyMap<number, FdaAnnualCount>
  readonly fda2026Total: number
  readonly parkCd: ParkTable3Series
  readonly wbRd: ReadonlyMap<string, ReadonlyMap<number, number>>
  readonly wbRes: ReadonlyMap<string, ReadonlyMap<number, number>>
  readonly wbPatRes: ReadonlyMap<string, ReadonlyMap<number, number>>
  readonly wbPatNres: ReadonlyMap<string, ReadonlyMap<number, number>>
  readonly oecdTwn: ReadonlyMap<number, OecdTwnPoint>
  readonly oecdExtraByCode?: ReadonlyMap<string, ReadonlyMap<number, OecdTwnPoint>>
  readonly fredPatentByYear: ReadonlyMap<number, number>
  readonly usgsRows: readonly Readonly<Record<string, string>>[]
  readonly existingChokepoints: readonly SupplyChainChokepoint[]
}

export interface ComposeOutput {
  readonly metascienceRows: readonly MetascienceTfpSeriesInput[]
  readonly updatedChokepoints: readonly SupplyChainChokepoint[]
  readonly excludedEmptyEntityYears: number
  readonly mineralStats: Readonly<Record<string, MineralConcentrationStats>>
}

const pickPrimarySource = (secondary: readonly string[]): string => secondary[0] ?? SRC_P705_PWT_XLSX

export const composeMetascienceAndMinerals = (inputs: ComposeInputs): ComposeOutput => {
  const pwtByCodeYear = new Map<string, Pwt110Observation>()
  for (const row of inputs.pwt.obs) {
    pwtByCodeYear.set(`${row.code}:${row.year}`, row)
  }

  const metascienceRows: MetascienceTfpSeriesInput[] = []
  let excludedEmptyEntityYears = 0

  for (const code of REQUIRED_METASCIENCE_CODES_29) {
    for (let year = METASCIENCE_MIN_YEAR; year <= METASCIENCE_MAX_YEAR; year += 1) {
      const pwt = year <= PWT_MAX_YEAR ? pwtByCodeYear.get(`${code}:${year}`) : undefined
      const tfpIndex = pwt?.rtfpna ?? null
      const tfpLevelVsUs = pwt?.ctfp ?? null
      const tfpBasis: MetascienceTfpSeriesInput['tfp_basis'] = tfpIndex !== null ? 'pwt_11_0_rtfpna_2021_1' : null

      const blsTfp = code === 'US' && year <= BLS_MAX_YEAR ? (inputs.blsXgByYear.get(year) ?? null) : null

      const fdaRec =
        code === 'US' && year >= FDA_XLSX_MIN_YEAR && year <= FDA_XLSX_MAX_YEAR ? inputs.fdaByYear.get(year) : undefined
      const fdaTotal = code === 'US' && year === 2026 ? inputs.fda2026Total : (fdaRec?.total ?? null)
      const fdaNda = fdaRec?.nda ?? null
      const fdaBla = fdaRec?.bla ?? null

      const wbRdRaw = inputs.wbRd.get(code)?.get(year) ?? null
      // Quarantine upstream World Bank WDI WLD 2005-2016 GB.XPD.RSDV.GD.ZS corruption (12.7M%-139.7M% of GDP)
      const wbRdQuarantined = wbRdRaw !== null && wbRdRaw > 15
      const wbRdVal = wbRdRaw !== null && wbRdRaw <= 15 ? wbRdRaw : null
      const wbResVal = inputs.wbRes.get(code)?.get(year) ?? null
      const oecdPt =
        code === 'TW'
          ? inputs.oecdTwn.get(year)
          : code === 'NO' || code === 'TR'
            ? inputs.oecdExtraByCode?.get(code)?.get(year)
            : undefined
      const oecdRdVal = oecdPt?.gerdPctGdp ?? null
      // Match WB SP.POP.SCIE.RD.P6 (FTE researchers per million population) strictly via PWT 11.0 pop (millions)
      const oecdResPerM =
        oecdPt?.researchersFte !== null &&
        oecdPt?.researchersFte !== undefined &&
        pwt?.popMillions !== null &&
        pwt?.popMillions !== undefined &&
        pwt.popMillions > 0
          ? roundTo(oecdPt.researchersFte / pwt.popMillions, 2)
          : null

      const preferOecd = code === 'NO' || code === 'TR'
      const useOecdRd = preferOecd ? oecdRdVal !== null : wbRdVal === null && oecdRdVal !== null
      const useWbRd = !useOecdRd && wbRdVal !== null
      const useOecdRes = preferOecd ? oecdResPerM !== null : wbResVal === null && oecdResPerM !== null
      const useWbRes = !useOecdRes && wbResVal !== null
      const rdSpendPctGdp = useOecdRd ? oecdRdVal : useWbRd ? roundTo(wbRdVal, 4) : null
      const researchersPerMillion = useOecdRes ? oecdResPerM : useWbRes ? roundTo(wbResVal, 2) : null

      const usedWbRd = useWbRd || useWbRes
      const usedOecdRd = useOecdRd || useOecdRes
      const isWbW1 = WB_W1_METASCIENCE_CODES.has(code)
      const rdSourceTag: MetascienceTfpSeriesInput['rd_source_tag'] =
        usedWbRd && usedOecdRd
          ? 'wb_wdi_uis_and_oecd_msti'
          : usedWbRd
            ? 'wb_wdi_uis'
            : usedOecdRd
              ? 'oecd_msti_v1_3'
              : null

      const patResRaw = inputs.wbPatRes.get(code)?.get(year) ?? null
      const patNresRaw = inputs.wbPatNres.get(code)?.get(year) ?? null
      const residentPatents = patResRaw !== null ? Math.round(patResRaw) : null
      const nonresidentPatents = patNresRaw !== null ? Math.round(patNresRaw) : null
      const usptoUtility = code === 'US' ? (inputs.fredPatentByYear.get(year) ?? null) : null
      const usptoUtilityInt = usptoUtility !== null ? Math.round(usptoUtility) : null

      const patentCd = code === 'US' ? (inputs.parkCd.usptoCol5ByYear.get(year) ?? null) : null
      const paperCd = code === 'GLOBAL' ? (inputs.parkCd.wosCol1ByYear.get(year) ?? null) : null
      const cdIndexBasis: MetascienceTfpSeriesInput['cd_index_basis'] =
        patentCd !== null
          ? 'park_2023_raw_table3_uspto_col5_uncorrected'
          : paperCd !== null
            ? 'park_2023_raw_table3_wos_col1'
            : null

      const hasAnyMetric =
        tfpIndex !== null ||
        tfpLevelVsUs !== null ||
        blsTfp !== null ||
        rdSpendPctGdp !== null ||
        researchersPerMillion !== null ||
        fdaTotal !== null ||
        residentPatents !== null ||
        nonresidentPatents !== null ||
        usptoUtilityInt !== null ||
        patentCd !== null ||
        paperCd !== null

      if (!hasAnyMetric) {
        excludedEmptyEntityYears += 1
        continue
      }

      const sourcesUsed: string[] = []
      if (tfpIndex !== null || tfpLevelVsUs !== null) sourcesUsed.push(SRC_P705_PWT_XLSX)
      if (blsTfp !== null) sourcesUsed.push(SRC_P705_BLS_TFP_XLSX)
      if (useWbRd) sourcesUsed.push(isWbW1 ? SRC_P7R2_WB_RD_W1 : SRC_P705_WB_RD)
      if (useWbRes) sourcesUsed.push(isWbW1 ? SRC_P7R2_WB_RES_W1 : SRC_P705_WB_RES)
      if (usedOecdRd) {
        sourcesUsed.push(code === 'TW' ? SRC_P705_OECD_MSTI_TWN : SRC_P7W1_OECD_MSTI_ISR_NOR_TUR)
      }
      if (residentPatents !== null) sourcesUsed.push(isWbW1 ? SRC_P7R2_WB_PAT_RES_W1 : SRC_P705_WB_PAT_RES)
      if (nonresidentPatents !== null) sourcesUsed.push(isWbW1 ? SRC_P7R2_WB_PAT_NRES_W1 : SRC_P705_WB_PAT_NRES)
      if (usptoUtilityInt !== null) sourcesUsed.push(SRC_P705_FRED_PATENT)
      if (fdaTotal !== null) {
        sourcesUsed.push(year === 2026 ? SRC_P705_FDA_2026_HTML : SRC_P705_FDA_XLSX)
      }
      if (patentCd !== null || paperCd !== null) {
        sourcesUsed.push(
          SRC_P705_ARXIV_PARK_2023,
          SRC_P705_ARXIV_MACHER_2024,
          SRC_P705_ARXIV_HOLST_2024,
          SRC_P705_ARXIV_HOLST_2026,
          SRC_P705_ARXIV_PETERSEN_2024,
          SRC_P705_ARXIV_MACHER_2026
        )
      }

      const noteParts: string[] = []
      if (tfpIndex !== null) noteParts.push('PWT 11.0 economy-wide rtfpna (2021=1.0, <=2023; unspliced)')
      if (blsTfp !== null) noteParts.push('BLS XG private nonfarm business TFP (2017=100, Nov 2026 rel.)')
      if (fdaTotal !== null && year === 2026) {
        noteParts.push(
          'FDA CDER 2026 novel approvals HTML through 12/18/2026; NDA/BLA split omitted in summary table (honest null)'
        )
      }
      if (wbRdQuarantined) {
        noteParts.push(
          `Upstream WB WDI GB.XPD.RSDV.GD.ZS outlier (${Math.round(wbRdRaw ?? 0).toLocaleString('en-US')}% GDP) quarantined to null`
        )
      }
      if (usedOecdRd) {
        noteParts.push(
          code === 'TW'
            ? 'TW R&D backfilled via OECD MSTI v1.3 (G/PT_B1GQ & T_RS/FTE div. PWT 11.0 pop)'
            : `${code} R&D backfilled via OECD MSTI v1.3 (${SRC_P7W1_OECD_MSTI_ISR_NOR_TUR}; G/PT_B1GQ & T_RS/FTE div. PWT 11.0 pop)`
        )
      }
      if (code === 'IL' && usedOecdRd && researchersPerMillion === null) {
        noteParts.push(
          'IL national total FTE researchers (T_RS/FTE) absent upstream in both WB WDI/UIS and OECD MSTI v1.3 (kept honest null; partial H_RS/B_RS excluded)'
        )
      }
      if (patentCd !== null) {
        noteParts.push(
          'Park et al. (Nature 2023, arXiv:2106.11184) Table 3 col (5) raw Constant+beta_year UNCORRECTED; Macher 2024 attributes ~88% of 1980-2010 USPTO CD5 drop to pre-1976 left-truncation, Holst 2024/2026 flags 78% zero-ref CD5=1 patents & reference-count bias, Petersen 2024 flags citation inflation'
        )
      }
      if (paperCd !== null) {
        noteParts.push(
          'Park et al. (Nature 2023, arXiv:2106.11184) Table 3 col (1) WoS raw Constant+beta_year UNCORRECTED; subject to citation-inflation and reference-count critiques (Holst 2024/2026, Petersen 2024, Macher 2026)'
        )
      }

      const primarySourceId = pickPrimarySource(sourcesUsed)
      const secondarySourceIds = sourcesUsed.slice(1)

      metascienceRows.push({
        record_id: `meta-${code.toLowerCase()}-${year}`,
        country_iso2: code,
        year,
        tfp_index: tfpIndex,
        rd_spend_pct_gdp: rdSpendPctGdp,
        researchers_per_million: researchersPerMillion,
        novel_fda_nme_approvals: fdaTotal,
        patent_cd_disruptiveness_index: patentCd,
        academic_share_of_frontier_ai_pct: null,
        industry_academic_collab_share_pct: null,
        source_id: primarySourceId,
        tfp_level_vs_us: tfpLevelVsUs,
        tfp_basis: tfpBasis,
        bls_us_nonfarm_tfp_index_2017_100: blsTfp,
        fda_cder_nda_approvals: fdaNda,
        fda_cder_bla_approvals: fdaBla,
        resident_patent_applications: residentPatents,
        nonresident_patent_applications: nonresidentPatents,
        uspto_utility_patents_granted: usptoUtilityInt,
        paper_cd_disruptiveness_index: paperCd,
        cd_index_basis: cdIndexBasis,
        rd_source_tag: rdSourceTag,
        series_scope_notes: noteParts.length > 0 ? noteParts.join('; ') : null,
        secondary_source_ids: secondarySourceIds
      })
    }
  }

  // USGS MCS 2026 mineral concentration refresh across the 5 mineral-grounded SPOF nodes
  const reoMine = computeMineralConcentrationStats(inputs.usgsRows, 'Rare Earths', 'Mine production', 2025)
  const galliumPrimary = computeMineralConcentrationStats(inputs.usgsRows, 'Gallium', 'Primary production', 2025)
  const copperMine = computeMineralConcentrationStats(inputs.usgsRows, 'Copper', 'Mine production', 2025)
  const copperRefining = computeMineralConcentrationStats(inputs.usgsRows, 'Copper', 'Refinery production', 2025)
  const heliumProd = computeMineralConcentrationStats(inputs.usgsRows, 'Helium', 'Helium Production', 2025)
  const fluorsparMine = computeMineralConcentrationStats(inputs.usgsRows, 'Fluorspar', 'Mine production', 2025)
  const siliconMetal = computeMineralConcentrationStats(inputs.usgsRows, 'Silicon', 'Silicon metal', 2025)

  const usgsSourceIds = [SRC_P705_USGS_COMMODITIES, SRC_P705_USGS_T7, SRC_P705_USGS_FIG2, SRC_P705_USGS_T4]

  const mineralStats: Record<string, MineralConcentrationStats> = {
    reoMine,
    galliumPrimary,
    copperMine,
    copperRefining,
    heliumProd,
    fluorsparMine,
    siliconMetal
  }

  const byId = new Map<string, SupplyChainChokepoint>()
  for (const cp of inputs.existingChokepoints) byId.set(cp.id, cp)

  const updatedChokepoints: SupplyChainChokepoint[] = []
  const reoUsRow = reoMine.countryShares.find((c) => c.iso2 === 'US')
  const heUsRow = heliumProd.countryShares.find((c) => c.iso2 === 'US')
  const heQaRow = heliumProd.countryShares.find((c) => c.iso2 === 'QA')

  for (const spofId of USGS_AUDITED_SPOF_IDS_5) {
    const existing = byId.get(spofId)
    if (!existing) {
      throw new Error(`Missing canonical supply_chokepoints row "${spofId}" for USGS MCS 2026 refresh`)
    }

    if (spofId === 'ndfeb-rare-earth-magnets') {
      updatedChokepoints.push({
        ...existing,
        usgs_mineral_audit_edition: 'MCS2026',
        usgs_mine_top_country_iso2: reoMine.topCountryIso2,
        usgs_mine_top_share_pct: reoMine.topSharePct,
        usgs_mine_hhi_0_to_10000: reoMine.hhi0To10000,
        usgs_refining_top_country_iso2: null,
        usgs_refining_top_share_pct: null,
        usgs_refining_hhi_0_to_10000: null,
        usgs_us_net_import_reliance_label: '67% (REO compounds & metals); 100% (Heavy REEs)',
        usgs_mineral_audit_summary: `USGS MCS 2026 (2025e) REO mining: ${reoMine.topCountryName} ${reoMine.topValue?.toLocaleString('en-US')} / ${reoMine.denominatorUsed.toLocaleString('en-US')} t (${reoMine.topSharePct}%), US ${reoUsRow?.value.toLocaleString('en-US') ?? 'NA'} t (${reoUsRow?.sharePct ?? 'NA'}%), lower-bound named-country mine HHI ${reoMine.hhi0To10000} (excl. Other countries residual ${reoMine.otherResidualPct}%). Magnet refining/separation is NOT disaggregated in MCS2026_Commodities_Data.csv (kept null rather than conflating mining with ~90% China sintered NdFeB magnet processing).`,
        usgs_mineral_source_ids: usgsSourceIds
      })
    } else if (spofId === 'gallium-germanium') {
      updatedChokepoints.push({
        ...existing,
        usgs_mineral_audit_edition: 'MCS2026',
        usgs_mine_top_country_iso2: null,
        usgs_mine_top_share_pct: null,
        usgs_mine_hhi_0_to_10000: null,
        usgs_refining_top_country_iso2: galliumPrimary.topCountryIso2,
        usgs_refining_top_share_pct: galliumPrimary.topSharePct,
        usgs_refining_hhi_0_to_10000: galliumPrimary.hhi0To10000,
        usgs_us_net_import_reliance_label: '100% (Gallium); >50% (Germanium); 67% (REO)',
        usgs_mineral_audit_summary: `USGS MCS 2026 (2025e) Gallium primary byproduct refining: China ${galliumPrimary.topValue?.toLocaleString('en-US')} kg, Russia 6,000 kg, Japan 3,000 kg; named sum ${galliumPrimary.namedCountrySum.toLocaleString('en-US')} kg exceeds rounded World total ${galliumPrimary.worldTotalReported?.toLocaleString('en-US') ?? 'NA'} kg, so denom=max(world,named)=${galliumPrimary.denominatorUsed.toLocaleString('en-US')} kg yields CN ${galliumPrimary.topSharePct}% / lower-bound HHI ${galliumPrimary.hhi0To10000}. Germanium has no MCS2026 world country table (>50% US net import reliance); Helium 2025e (${heliumProd.denominatorUsed}M m3): US ${heUsRow?.value ?? 'NA'}M m3 (${heUsRow?.sharePct ?? 'NA'}%, net exporter), Qatar ${heQaRow?.value ?? 'NA'}M m3 (${heQaRow?.sharePct ?? 'NA'}%).`,
        usgs_mineral_source_ids: usgsSourceIds
      })
    } else if (spofId === 'copper-supply') {
      updatedChokepoints.push({
        ...existing,
        usgs_mineral_audit_edition: 'MCS2026',
        usgs_mine_top_country_iso2: copperMine.topCountryIso2,
        usgs_mine_top_share_pct: copperMine.topSharePct,
        usgs_mine_hhi_0_to_10000: copperMine.hhi0To10000,
        usgs_refining_top_country_iso2: copperRefining.topCountryIso2,
        usgs_refining_top_share_pct: copperRefining.topSharePct,
        usgs_refining_hhi_0_to_10000: copperRefining.hhi0To10000,
        usgs_us_net_import_reliance_label: '57% (refined copper, 2025e)',
        usgs_mineral_audit_summary: `USGS MCS 2026 (2025e) Copper separates dispersed mining (${copperMine.topCountryName} ${copperMine.topValue?.toLocaleString('en-US')} / ${copperMine.denominatorUsed.toLocaleString('en-US')} kt = ${copperMine.topSharePct}%, lower-bound named HHI ${copperMine.hhi0To10000}, Other countries ${copperMine.otherResidualPct}%) from concentrated smelting/refining (${copperRefining.topCountryName} ${copperRefining.topValue?.toLocaleString('en-US')} / ${copperRefining.denominatorUsed.toLocaleString('en-US')} kt = ${copperRefining.topSharePct}%, lower-bound named HHI ${copperRefining.hhi0To10000}, Other countries ${copperRefining.otherResidualPct}%). Added to US Final 2025 Critical Minerals List.`,
        usgs_mineral_source_ids: usgsSourceIds
      })
    } else if (spofId === 'spruce-pine-quartz') {
      updatedChokepoints.push({
        ...existing,
        usgs_mineral_audit_edition: 'MCS2026',
        usgs_mine_top_country_iso2: null,
        usgs_mine_top_share_pct: null,
        usgs_mine_hhi_0_to_10000: null,
        usgs_refining_top_country_iso2: null,
        usgs_refining_top_share_pct: null,
        usgs_refining_hhi_0_to_10000: null,
        usgs_us_net_import_reliance_label: 'NA (US salient only; no world table)',
        usgs_mineral_audit_summary:
          'USGS MCS 2026 Ground high-purity quartz reports US salient statistics only (Sold or used 100,000 t in 2025e, unit value USD 500-12,000/t, Net import reliance NA) with zero world country production table; mine/refining shares and HHI are kept honest null rather than substituting non-USGS estimates.',
        usgs_mineral_source_ids: usgsSourceIds
      })
    } else if (spofId === 'japan-wafers-photoresists') {
      updatedChokepoints.push({
        ...existing,
        usgs_mineral_audit_edition: 'MCS2026',
        usgs_mine_top_country_iso2: fluorsparMine.topCountryIso2,
        usgs_mine_top_share_pct: fluorsparMine.topSharePct,
        usgs_mine_hhi_0_to_10000: fluorsparMine.hhi0To10000,
        usgs_refining_top_country_iso2: siliconMetal.topCountryIso2,
        usgs_refining_top_share_pct: siliconMetal.topSharePct,
        usgs_refining_hhi_0_to_10000: siliconMetal.hhi0To10000,
        usgs_us_net_import_reliance_label: '100% (Fluorspar); >50% (Silicon metal & FeSi)',
        usgs_mineral_audit_summary: `Upstream mineral feedstocks ONLY (distinct from Japanese 11N prime silicon wafers & EUV photoresists): USGS MCS 2026 (2025e) Fluorspar mine (HF etchant feedstock) CN ${fluorsparMine.topValue?.toLocaleString('en-US')} / ${fluorsparMine.denominatorUsed.toLocaleString('en-US')} kt (${fluorsparMine.topSharePct}%, lower-bound HHI ${fluorsparMine.hhi0To10000}, Other ${fluorsparMine.otherResidualPct}%; denom=max(world ${fluorsparMine.worldTotalReported}, observed ${fluorsparMine.namedCountrySum + fluorsparMine.otherCountriesResidual})). Metallurgical Silicon metal CN ${siliconMetal.topValue?.toLocaleString('en-US')} / ${siliconMetal.denominatorUsed.toLocaleString('en-US')} kt (${siliconMetal.topSharePct}%, lower-bound HHI ${siliconMetal.hhi0To10000}, Other ${siliconMetal.otherResidualPct}%, excludes withheld US production 'W').`,
        usgs_mineral_source_ids: usgsSourceIds
      })
    }
  }

  return { metascienceRows, updatedChokepoints, excludedEmptyEntityYears, mineralStats }
}

const makeMetadataSource = (params: {
  readonly sourceId: string
  readonly sourceKind: PrimarySource['source_kind']
  readonly title: string
  readonly authorsOrOrg: string
  readonly publishedAt: string
  readonly capturedAt: string
  readonly canonicalUrl: string
  readonly licenseSpdx: string
  readonly sha256: string
  readonly storageMode?: PrimarySource['storage_mode']
}): PrimarySource => ({
  source_id: params.sourceId,
  source_kind: params.sourceKind,
  title: params.title,
  authors_or_org: params.authorsOrOrg,
  published_at: params.publishedAt,
  captured_at: params.capturedAt,
  canonical_url: params.canonicalUrl,
  wayback_url: null,
  license_spdx: params.licenseSpdx,
  storage_mode: params.storageMode ?? 'metadata_only',
  content_sha256: params.sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

export const metascienceMineralsAdapter: SyncAdapter = {
  id: 'metascience-minerals',
  providerId: PROVIDER_METASCIENCE_MINERALS,
  description:
    'Zero-auth metascience R&D productivity (PWT 11.0 29 entities, BLS TFP, FDA CDER 1985-2026, WB WDI + W1 NOR/SAU/TUR/UKR, OECD MSTI TWN + W1 ISR/NOR/TUR, FRED USPTO, Park Table 3 CD5 + bias critiques) and USGS MCS 2026 critical-mineral HHI refresh',
  ring: '3',
  paperId: 'paper_4',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const uaHeaders = { 'User-Agent': CONTACT_USER_AGENT }

    const [
      pwtXlsxRes,
      pwtMetaRes,
      blsXlsxRes,
      fredRtfpnaRes,
      fredOphnfbRes,
      fredPatentRes,
      wbRdRes,
      wbResRes,
      wbPatResRes,
      wbPatNresRes,
      wbRdW1Res,
      wbResW1Res,
      wbPatResW1Res,
      wbPatNresW1Res,
      oecdTwnRes,
      oecdIsrNorTurRes,
      fdaXlsxRes,
      fda2025Res,
      fda2026Res,
      parkRes,
      macher2024Res,
      holst2024Res,
      holst2026Res,
      petersen2024Res,
      macher2026Res,
      oaBloomRes,
      oaScannellRes,
      usgsCommRes,
      usgsT7Res,
      usgsFig2Res,
      usgsT4Res
    ] = await Promise.all([
      ctx.http.fetch({
        providerId: 'dataverse-nl',
        url: PWT_110_XLSX_URL,
        slug: 'pwt110',
        extension: '.xlsx',
        headers: uaHeaders,
        timeoutMs: 90_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'dataverse-nl',
        url: PWT_110_META_URL,
        slug: 'pwt110-meta',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'bls-gov',
        url: BLS_TFP_XLSX_URL,
        slug: 'bls-tfp-historical',
        extension: '.xlsx',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_RTFPNA_URL,
        slug: 'fred-rtfpna-usa',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_OPHNFB_URL,
        slug: 'fred-ophnfb-usa',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_PATENT_URL,
        slug: 'fred-patentusalltotal',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_RD_URL,
        slug: 'wb-rd-pct-gdp',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_RES_URL,
        slug: 'wb-researchers-pm',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_PAT_RES_URL,
        slug: 'wb-patents-res',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_PAT_NRES_URL,
        slug: 'wb-patents-nres',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_RD_W1_URL,
        slug: 'wb-rd-pct-gdp-w1',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_RES_W1_URL,
        slug: 'wb-researchers-pm-w1',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_PAT_RES_W1_URL,
        slug: 'wb-patents-res-w1',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_PAT_NRES_W1_URL,
        slug: 'wb-patents-nres-w1',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'oecd-msti',
        url: OECD_MSTI_TWN_URL,
        slug: 'oecd-msti-twn',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'oecd-msti',
        url: OECD_MSTI_ISR_NOR_TUR_URL,
        slug: 'oecd-msti-isr-nor-tur',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fda-gov',
        url: FDA_CDER_XLSX_URL,
        slug: 'fda-cder-1985-2025',
        extension: '.xlsx',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fda-gov',
        url: FDA_2025_HTML_URL,
        slug: 'fda-novel-2025',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fda-gov',
        url: FDA_2026_HTML_URL,
        slug: 'fda-novel-2026',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_PARK_2023_URL,
        slug: 'arxiv-2106-11184',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_MACHER_2024_URL,
        slug: 'arxiv-2306-10774',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_HOLST_2024_URL,
        slug: 'arxiv-2402-14583',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_HOLST_2026_URL,
        slug: 'arxiv-2612-11597',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_PETERSEN_2024_URL,
        slug: 'arxiv-2406-15311',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'arxiv-api',
        url: ARXIV_MACHER_2026_URL,
        slug: 'arxiv-2603-17881',
        extension: '.html',
        headers: uaHeaders,
        timeoutMs: 60_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'openalex',
        url: OA_BLOOM_2020_URL,
        slug: 'oa-bloom-2020',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'openalex',
        url: OA_SCANNELL_2012_URL,
        slug: 'oa-scannell-2012',
        extension: '.json',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'usgs-sciencebase',
        url: USGS_COMMODITIES_URL,
        slug: 'usgs-mcs2026-commodities',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 90_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'usgs-sciencebase',
        url: USGS_T7_URL,
        slug: 'usgs-mcs2026-t7',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'usgs-sciencebase',
        url: USGS_FIG2_URL,
        slug: 'usgs-mcs2026-fig2',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'usgs-sciencebase',
        url: USGS_T4_URL,
        slug: 'usgs-mcs2026-t4',
        extension: '.csv',
        headers: uaHeaders,
        timeoutMs: 30_000,
        signal: ctx.signal
      })
    ])

    const pwtWb = parseXlsxWorkbook(pwtXlsxRes.bytes)
    const pwtSheet = pwtWb.get('Data')
    if (!pwtSheet) throw new Error('PWT 11.0 workbook missing "Data" sheet')
    const pwtParsed = parsePwt110TfpSheet(pwtSheet)

    const blsWb = parseXlsxWorkbook(blsXlsxRes.bytes)
    const blsMr = blsWb.get('MachineReadable')
    if (!blsMr) throw new Error('BLS TFP workbook missing "MachineReadable" sheet')
    const blsXgByYear = parseBlsTfpMachineReadable(blsMr)

    const fdaWb = parseXlsxWorkbook(fdaXlsxRes.bytes)
    const fdaSheet = fdaWb.get('2025 Compilation')
    if (!fdaSheet) throw new Error('FDA CDER workbook missing "2025 Compilation" sheet')
    const fdaByYear = parseFdaNmeXlsx(fdaSheet)
    const fda2025HtmlCount = parseFdaNovelHtmlCount(fda2025Res.text(), 2025)
    const fda2025XlsxCount = fdaByYear.get(2025)?.total ?? -1
    if (fda2025XlsxCount !== fda2025HtmlCount) {
      throw new Error(`FDA 2025 cross-verification mismatch: XLSX=${fda2025XlsxCount} vs HTML=${fda2025HtmlCount}`)
    }
    const fda2026Total = parseFdaNovelHtmlCount(fda2026Res.text(), 2026)

    // Cross-verify PWT 11.0 USA rtfpna against FRED RTFPNAUSA632NRUG
    const fredRtfpna = parseFredAnnualMap(fredRtfpnaRes.text())
    let maxPwtFredDiff = 0
    for (const obs of pwtParsed.obs) {
      if (obs.code !== 'US' || obs.rtfpna === null) continue
      const fredVal = fredRtfpna.get(obs.year)
      if (fredVal !== undefined) {
        const diff = Math.abs(obs.rtfpna - fredVal)
        if (diff > maxPwtFredDiff) maxPwtFredDiff = diff
      }
    }
    if (maxPwtFredDiff > 0.001) {
      throw new Error(`PWT 11.0 USA rtfpna vs FRED RTFPNAUSA632NRUG diverged by ${maxPwtFredDiff}`)
    }

    const fredOphnfb = parseFredCsvSeries(fredOphnfbRes.text())
    const fredPatentByYear = parseFredAnnualMap(fredPatentRes.text())
    const mergeWbMaps = (
      base: Map<string, Map<number, number>>,
      extra: ReadonlyMap<string, ReadonlyMap<number, number>>
    ): Map<string, Map<number, number>> => {
      for (const [code, years] of extra.entries()) {
        if (base.has(code)) continue
        base.set(code, new Map(years))
      }
      return base
    }
    const wbRd = mergeWbMaps(parseWorldBankIndicator(wbRdRes.text()), parseWorldBankIndicator(wbRdW1Res.text()))
    const wbRes = mergeWbMaps(parseWorldBankIndicator(wbResRes.text()), parseWorldBankIndicator(wbResW1Res.text()))
    const wbPatRes = mergeWbMaps(
      parseWorldBankIndicator(wbPatResRes.text()),
      parseWorldBankIndicator(wbPatResW1Res.text())
    )
    const wbPatNres = mergeWbMaps(
      parseWorldBankIndicator(wbPatNresRes.text()),
      parseWorldBankIndicator(wbPatNresW1Res.text())
    )
    const oecdTwn = parseOecdMstiTwn(oecdTwnRes.text())
    const oecdExtraByCode = parseOecdMstiMulti(oecdIsrNorTurRes.text(), { NOR: 'NO', TUR: 'TR' })
    const parkCd = parseParkTable3CdSeries(parkRes.text())
    const usgsRows = parseUsgsCommoditiesWindows1252(usgsCommRes.bytes)
    const existingChokepoints = loadCanonicalTable(
      ctx.rootDir,
      'supply_chokepoints'
    ) as unknown as SupplyChainChokepoint[]

    const composed = composeMetascienceAndMinerals({
      pwt: pwtParsed,
      blsXgByYear,
      fdaByYear,
      fda2026Total,
      parkCd,
      wbRd,
      wbRes,
      wbPatRes,
      wbPatNres,
      oecdTwn,
      oecdExtraByCode,
      fredPatentByYear,
      usgsRows,
      existingChokepoints
    })

    const sources: PrimarySource[] = [
      makeMetadataSource({
        sourceId: SRC_P705_PWT_XLSX,
        sourceKind: 'dataset',
        title: 'Penn World Table Version 11.0 (pwt110.xlsx, 185 economies, 1950-2023, rtfpna 2021=1.0 & ctfp)',
        authorsOrOrg: 'Feenstra, Inklaar & Timmer — Groningen Growth and Development Centre (DataverseNL)',
        publishedAt: '2025-10-07',
        capturedAt: pwtXlsxRes.fetchedAt,
        canonicalUrl: PWT_110_XLSX_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: pwtXlsxRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_PWT_META,
        sourceKind: 'dataset',
        title: 'Penn World Table 11.0 DataverseNL Persistent Metadata (doi:10.34894/FABVLR)',
        authorsOrOrg: 'Groningen Growth and Development Centre (DataverseNL)',
        publishedAt: '2025-10-07',
        capturedAt: pwtMetaRes.fetchedAt,
        canonicalUrl: PWT_110_META_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: pwtMetaRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_BLS_TFP_XLSX,
        sourceKind: 'dataset',
        title: 'U.S. BLS Historical Total Factor Productivity — Major Sectors (XG Private Nonfarm Business, 1948-2025)',
        authorsOrOrg: 'U.S. Bureau of Labor Statistics (Office of Productivity and Technology)',
        publishedAt: '2026-11-20',
        capturedAt: blsXlsxRes.fetchedAt,
        canonicalUrl: BLS_TFP_XLSX_URL,
        licenseSpdx: 'Public-Domain',
        sha256: blsXlsxRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FRED_RTFPNA,
        sourceKind: 'dataset',
        title: 'FRED RTFPNAUSA632NRUG — Total Factor Productivity at Constant National Prices for United States',
        authorsOrOrg: 'University of Groningen via Federal Reserve Bank of St. Louis',
        publishedAt: '2025-10-07',
        capturedAt: fredRtfpnaRes.fetchedAt,
        canonicalUrl: FRED_RTFPNA_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: fredRtfpnaRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FRED_OPHNFB,
        sourceKind: 'dataset',
        title: 'FRED OPHNFB — Nonfarm Business Sector: Labor Productivity (Output per Hour, 1947-2026-Q3)',
        authorsOrOrg: 'U.S. Bureau of Labor Statistics via Federal Reserve Bank of St. Louis',
        publishedAt: '2026-12-04',
        capturedAt: fredOphnfbRes.fetchedAt,
        canonicalUrl: FRED_OPHNFB_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fredOphnfbRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FRED_PATENT,
        sourceKind: 'dataset',
        title: 'FRED PATENTUSALLTOTAL — All Utility Patents Granted for United States (1992-2020, USPTO)',
        authorsOrOrg: 'U.S. Patent and Trademark Office via Federal Reserve Bank of St. Louis',
        publishedAt: '2021-07-01',
        capturedAt: fredPatentRes.fetchedAt,
        canonicalUrl: FRED_PATENT_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fredPatentRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_WB_RD,
        sourceKind: 'dataset',
        title: 'World Bank WDI GB.XPD.RSDV.GD.ZS — Research and Development Expenditure (% of GDP, 1980-2025)',
        authorsOrOrg: 'UNESCO Institute for Statistics via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbRdRes.fetchedAt,
        canonicalUrl: WB_RD_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbRdRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_WB_RES,
        sourceKind: 'dataset',
        title: 'World Bank WDI SP.POP.SCIE.RD.P6 — Researchers in R&D (per million people, 1980-2025)',
        authorsOrOrg: 'UNESCO Institute for Statistics via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbResRes.fetchedAt,
        canonicalUrl: WB_RES_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbResRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_WB_PAT_RES,
        sourceKind: 'dataset',
        title: 'World Bank WDI IP.PAT.RESD — Patent Applications, Residents (1980-2025, WIPO-derived)',
        authorsOrOrg: 'World Intellectual Property Organization via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbPatResRes.fetchedAt,
        canonicalUrl: WB_PAT_RES_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbPatResRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_WB_PAT_NRES,
        sourceKind: 'dataset',
        title: 'World Bank WDI IP.PAT.NRES — Patent Applications, Nonresidents (1980-2025, WIPO-derived)',
        authorsOrOrg: 'World Intellectual Property Organization via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbPatNresRes.fetchedAt,
        canonicalUrl: WB_PAT_NRES_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbPatNresRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_OECD_MSTI_TWN,
        sourceKind: 'dataset',
        title: 'OECD MSTI v1.3 (SDMX) — Chinese Taipei (TWN) GERD (% GDP) and Total Researchers (FTE, 1996-2024)',
        authorsOrOrg: 'OECD Directorate for Science, Technology and Innovation',
        publishedAt: '2026-09-01',
        capturedAt: oecdTwnRes.fetchedAt,
        canonicalUrl: OECD_MSTI_TWN_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: oecdTwnRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FDA_XLSX,
        sourceKind: 'dataset',
        title: 'FDA CDER Compilation of NME Drug and New Biologic Approvals (1985-2025, 1,387 approvals)',
        authorsOrOrg: 'U.S. Food and Drug Administration — Center for Drug Evaluation and Research',
        publishedAt: '2026-01-15',
        capturedAt: fdaXlsxRes.fetchedAt,
        canonicalUrl: FDA_CDER_XLSX_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fdaXlsxRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FDA_2025_HTML,
        sourceKind: 'policy_doc',
        title: 'FDA Novel Drug Approvals for 2025 (46 Approvals — Cross-Verification of XLSX Compilation)',
        authorsOrOrg: 'U.S. Food and Drug Administration (CDER)',
        publishedAt: '2026-01-15',
        capturedAt: fda2025Res.fetchedAt,
        canonicalUrl: FDA_2025_HTML_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fda2025Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_FDA_2026_HTML,
        sourceKind: 'policy_doc',
        title: 'FDA Novel Drug Approvals for 2026 (Live Summary Table Through Dec 2026)',
        authorsOrOrg: 'U.S. Food and Drug Administration (CDER)',
        publishedAt: '2026-12-18',
        capturedAt: fda2026Res.fetchedAt,
        canonicalUrl: FDA_2026_HTML_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fda2026Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_PARK_2023,
        sourceKind: 'paper',
        title: 'Papers and Patents are Becoming Less Disruptive Over Time (Nature 2023; arXiv:2106.11184 Table 3)',
        authorsOrOrg: 'Park, Leahey & Funk (arXiv LaTeXML)',
        publishedAt: '2023-01-04',
        capturedAt: parkRes.fetchedAt,
        canonicalUrl: ARXIV_PARK_2023_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: parkRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_MACHER_2024,
        sourceKind: 'paper',
        title:
          'Is There a Secular Decline in Disruptive Patents? Correcting for Measurement Bias (Research Policy 2024; arXiv:2306.10774)',
        authorsOrOrg: 'Macher, Rutzer & Weder (arXiv LaTeXML)',
        publishedAt: '2024-03-01',
        capturedAt: macher2024Res.fetchedAt,
        canonicalUrl: ARXIV_MACHER_2024_URL,
        licenseSpdx: 'CC-BY-NC-ND-4.0',
        sha256: macher2024Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_HOLST_2024,
        sourceKind: 'paper',
        title: 'Dataset Artefacts are the Hidden Drivers of the Declining Disruptiveness in Science (arXiv:2402.14583)',
        authorsOrOrg: 'Holst, Algaba, Tori, Wen & Ghassemi (arXiv LaTeXML)',
        publishedAt: '2024-02-22',
        capturedAt: holst2024Res.fetchedAt,
        canonicalUrl: ARXIV_HOLST_2024_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: holst2024Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_HOLST_2026,
        sourceKind: 'paper',
        title: 'The disruption index measures reference counts, not breakthroughs (arXiv:2612.11597)',
        authorsOrOrg: 'Holst et al. (arXiv LaTeXML)',
        publishedAt: '2026-12-15',
        capturedAt: holst2026Res.fetchedAt,
        canonicalUrl: ARXIV_HOLST_2026_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: holst2026Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_PETERSEN_2024,
        sourceKind: 'paper',
        title:
          'The disruption index suffers from citation inflation and is confounded by shifts in scholarly citation practice (arXiv:2406.15311)',
        authorsOrOrg: 'Petersen, Arroyave & Pammolli (arXiv LaTeXML)',
        publishedAt: '2024-06-21',
        capturedAt: petersen2024Res.fetchedAt,
        canonicalUrl: ARXIV_PETERSEN_2024_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: petersen2024Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_ARXIV_MACHER_2026,
        sourceKind: 'paper',
        title: 'Towards Measuring Disruptive Innovation Across Countries (arXiv:2603.17881)',
        authorsOrOrg: 'Macher, Rutzer & Weder (arXiv LaTeXML)',
        publishedAt: '2026-03-19',
        capturedAt: macher2026Res.fetchedAt,
        canonicalUrl: ARXIV_MACHER_2026_URL,
        licenseSpdx: 'arXiv-Non-Exclusive-Distribution',
        sha256: macher2026Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_OA_BLOOM_2020,
        sourceKind: 'paper',
        title: 'Are Ideas Getting Harder to Find? (AER 2020 — OpenAlex W2750722266)',
        authorsOrOrg: 'Bloom, Jones, Van Reenen & Webb (via OpenAlex CC0)',
        publishedAt: '2020-04-01',
        capturedAt: oaBloomRes.fetchedAt,
        canonicalUrl: OA_BLOOM_2020_URL,
        licenseSpdx: 'CC0-1.0',
        sha256: oaBloomRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_OA_SCANNELL_2012,
        sourceKind: 'paper',
        title:
          "Diagnosing the Decline in Pharmaceutical R&D Efficiency / Eroom's Law (NRDD 2012 — OpenAlex W2028279608)",
        authorsOrOrg: 'Scannell, Blanckley, Boldon & Warrington (via OpenAlex CC0)',
        publishedAt: '2012-03-01',
        capturedAt: oaScannellRes.fetchedAt,
        canonicalUrl: OA_SCANNELL_2012_URL,
        licenseSpdx: 'CC0-1.0',
        sha256: oaScannellRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_USGS_COMMODITIES,
        sourceKind: 'dataset',
        title:
          'USGS Mineral Commodity Summaries 2026 Data Release — Commodities Data CSV (Windows-1252, doi:10.5066/P1WKQ63T)',
        authorsOrOrg: 'U.S. Geological Survey — National Minerals Information Center',
        publishedAt: '2026-02-01',
        capturedAt: usgsCommRes.fetchedAt,
        canonicalUrl: USGS_COMMODITIES_URL,
        licenseSpdx: 'Public-Domain',
        sha256: usgsCommRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_USGS_T7,
        sourceKind: 'dataset',
        title: 'USGS MCS 2026 Table 7 — Critical Minerals Salient Statistics CSV (doi:10.5066/P1WKQ63T)',
        authorsOrOrg: 'U.S. Geological Survey — National Minerals Information Center',
        publishedAt: '2026-02-01',
        capturedAt: usgsT7Res.fetchedAt,
        canonicalUrl: USGS_T7_URL,
        licenseSpdx: 'Public-Domain',
        sha256: usgsT7Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_USGS_FIG2,
        sourceKind: 'dataset',
        title: 'USGS MCS 2026 Figure 2 — U.S. Net Import Reliance CSV (doi:10.5066/P1WKQ63T)',
        authorsOrOrg: 'U.S. Geological Survey — National Minerals Information Center',
        publishedAt: '2026-02-01',
        capturedAt: usgsFig2Res.fetchedAt,
        canonicalUrl: USGS_FIG2_URL,
        licenseSpdx: 'Public-Domain',
        sha256: usgsFig2Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P705_USGS_T4,
        sourceKind: 'dataset',
        title: 'USGS MCS 2026 Table 4 — Country Export Controls on Critical Minerals CSV (doi:10.5066/P1WKQ63T)',
        authorsOrOrg: 'U.S. Geological Survey — National Minerals Information Center',
        publishedAt: '2026-02-01',
        capturedAt: usgsT4Res.fetchedAt,
        canonicalUrl: USGS_T4_URL,
        licenseSpdx: 'Public-Domain',
        sha256: usgsT4Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_OECD_MSTI_ISR_NOR_TUR,
        sourceKind: 'dataset',
        title:
          'OECD MSTI v1.3 (SDMX) — Israel, Norway & Turkiye GERD (% GDP) and Total Researchers (FTE, 1981-2025; W1 Spine Expansion)',
        authorsOrOrg: 'OECD Directorate for Science, Technology and Innovation',
        publishedAt: '2026-09-01',
        capturedAt: oecdIsrNorTurRes.fetchedAt,
        canonicalUrl: OECD_MSTI_ISR_NOR_TUR_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: oecdIsrNorTurRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7R2_WB_RD_W1,
        sourceKind: 'dataset',
        title:
          'World Bank WDI GB.XPD.RSDV.GD.ZS — Research and Development Expenditure (% of GDP, 1980-2025; NOR/SAU/TUR/UKR W1 Expansion)',
        authorsOrOrg: 'UNESCO Institute for Statistics via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbRdW1Res.fetchedAt,
        canonicalUrl: WB_RD_W1_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbRdW1Res.sha256,
        storageMode: 'structured_digest_only'
      }),
      makeMetadataSource({
        sourceId: SRC_P7R2_WB_RES_W1,
        sourceKind: 'dataset',
        title:
          'World Bank WDI SP.POP.SCIE.RD.P6 — Researchers in R&D (per million people, 1980-2025; NOR/SAU/TUR/UKR W1 Expansion)',
        authorsOrOrg: 'UNESCO Institute for Statistics via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbResW1Res.fetchedAt,
        canonicalUrl: WB_RES_W1_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbResW1Res.sha256,
        storageMode: 'structured_digest_only'
      }),
      makeMetadataSource({
        sourceId: SRC_P7R2_WB_PAT_RES_W1,
        sourceKind: 'dataset',
        title:
          'World Bank WDI IP.PAT.RESD — Patent Applications, Residents (1980-2025, WIPO-derived; NOR/SAU/TUR/UKR W1 Expansion)',
        authorsOrOrg: 'World Intellectual Property Organization via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbPatResW1Res.fetchedAt,
        canonicalUrl: WB_PAT_RES_W1_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbPatResW1Res.sha256,
        storageMode: 'structured_digest_only'
      }),
      makeMetadataSource({
        sourceId: SRC_P7R2_WB_PAT_NRES_W1,
        sourceKind: 'dataset',
        title:
          'World Bank WDI IP.PAT.NRES — Patent Applications, Nonresidents (1980-2025, WIPO-derived; NOR/SAU/TUR/UKR W1 Expansion)',
        authorsOrOrg: 'World Intellectual Property Organization via World Bank WDI',
        publishedAt: '2026-12-16',
        capturedAt: wbPatNresW1Res.fetchedAt,
        canonicalUrl: WB_PAT_NRES_W1_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbPatNresW1Res.sha256,
        storageMode: 'structured_digest_only'
      })
    ]

    const skippedUpstreamCount = 3 // Springer 503, WIPO 403, legacy USPTO taf 404
    const identified =
      composed.metascienceRows.length +
      composed.excludedEmptyEntityYears +
      pwtParsed.excludedNonTargetRows +
      composed.updatedChokepoints.length +
      skippedUpstreamCount
    ctx.prisma.recordIdentified(identified)
    ctx.prisma.recordScreened(identified)
    if (pwtParsed.excludedNonTargetRows > 0) {
      ctx.prisma.recordExcluded('pwt_non_29_economy', pwtParsed.excludedNonTargetRows)
    }
    if (composed.excludedEmptyEntityYears > 0) {
      ctx.prisma.recordExcluded('all_null_entity_year', composed.excludedEmptyEntityYears)
    }
    ctx.prisma.recordExcluded('upstream_waf_or_404_skipped', skippedUpstreamCount)
    ctx.prisma.recordIncluded(composed.metascienceRows.length + composed.updatedChokepoints.length)

    const ophnfbLast = [...fredOphnfb.entries()].sort((a, b) => a[0].localeCompare(b[0])).at(-1)
    return {
      tables: {
        metascience_tfp: composed.metascienceRows,
        supply_chokepoints: composed.updatedChokepoints,
        sources
      },
      databasesQueried: [
        'penn-world-table',
        'bls-gov',
        'fred-bls',
        'world-bank',
        'oecd-msti',
        'fda-gov',
        'arxiv-api',
        'openalex',
        'usgs-sciencebase'
      ],
      searchQueryExact: `adapter:metascience-minerals;entities=29;years=1950-2026;meta_rows=${composed.metascienceRows.length};spof_refreshed=5;pwt_vs_fred_max_diff=${maxPwtFredDiff.toFixed(6)};fda_2025=${fda2025XlsxCount};fda_2026=${fda2026Total};ophnfb_latest=${ophnfbLast ? `${ophnfbLast[0]}=${ophnfbLast[1]}` : 'null'};ga_cn_pct=${composed.mineralStats.galliumPrimary?.topSharePct ?? 'null'};ga_hhi=${composed.mineralStats.galliumPrimary?.hhi0To10000 ?? 'null'};cu_mine_cl=${composed.mineralStats.copperMine?.topSharePct ?? 'null'};cu_ref_cn=${composed.mineralStats.copperRefining?.topSharePct ?? 'null'}`
    }
  }
}
