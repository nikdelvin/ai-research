import { gunzipSync } from 'node:zlib'
import type { DemographicTaxProfile, PrimarySource } from '@ai-research/schema'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const PROVIDER_UN_OECD = 'un-oecd'

export const DEMO_MIN_YEAR = 1950
export const DEMO_MAX_YEAR = 2100
export const WPP_HISTORICAL_MAX_YEAR = 2023
export const OECD_TAX_MAX_YEAR = 2025
export const UNALLOCABLE_INCOME_TAX_MAX_PCT = 15

export const SRC_P702_WPP_AGE5 = 'src-p702-un-wpp2024-age5-medium'
export const SRC_P702_WPP_DEMO = 'src-p702-un-wpp2024-demo-indicators-medium'
export const SRC_P702_OECD_RSOECD = 'src-p702-oecd-rsoecd-v2-s13'
export const SRC_P702_OECD_RSGLOBAL = 'src-p702-oecd-rsglobal-v2-1-s13'
export const SRC_P702_WB_SOURCE40 = 'src-p702-wb-source40-triangulation'
export const SRC_P7W1_OECD_RSOECD_ISR_TUR = 'src-p7w1-oecd-rsoecd-v2-s13-isr-tur'
export const SRC_P7W1_OECD_RSGLOBAL_SGP = 'src-p7w1-oecd-rsglobal-v2-1-s13-sgp'
export const SRC_P7R2_OECD_RSGLOBAL_UKR = 'src-p7r2-oecd-rsglobal-v2-1-s13-ukr'

export const WPP2024_AGE5_URL =
  'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_PopulationByAge5GroupSex_Medium.csv.gz'
export const WPP2024_DEMO_URL =
  'https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Demographic_Indicators_Medium.csv.gz'
export const OECD_RSOECD_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD,2.0/AUS+BEL+CAN+CHE+DEU+DNK+ESP+FIN+FRA+GBR+IRL+ITA+JPN+KOR+MEX+NLD+NOR+POL+PRT+SWE+USA+OECD_REP.TAX_REV.S13._T+T_1100+T_1200+T_1300+T_2000+T_3000+T_5000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=1965&endPeriod=2025&format=csvfile'
export const OECD_RSGLOBAL_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_GLOBAL@DF_RSGLOBAL,2.1/BGD+BRA+CHN+EGY+IDN+NGA+PHL+VNM+ZAF.TAX_REV.S13._T+T_1100+T_1200+T_1300+T_2000+T_3000+T_5000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=1990&endPeriod=2025&format=csvfile'
export const OECD_RSOECD_ISR_TUR_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD,2.0/ISR+TUR.TAX_REV.S13._T+T_1100+T_1200+T_1300+T_2000+T_3000+T_5000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=1965&endPeriod=2025&format=csvfile'
export const OECD_RSGLOBAL_SGP_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_GLOBAL@DF_RSGLOBAL,2.1/SGP.TAX_REV.S13._T+T_1100+T_1200+T_1300+T_2000+T_3000+T_5000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=1990&endPeriod=2025&format=csvfile'
export const OECD_RSGLOBAL_UKR_URL =
  'https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_GLOBAL@DF_RSGLOBAL,2.1/UKR.TAX_REV.S13._T+T_1100+T_1200+T_1300+T_2000+T_3000+T_5000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=1990&endPeriod=2025&format=csvfile'
export const WB_SOURCE40_URL =
  'https://api.worldbank.org/v2/country/AUS;BEL;CAN;CHE;DEU;DNK;ESP;FIN;FRA;GBR;IRL;ITA;JPN;KOR;MEX;NLD;NOR;POL;PRT;SWE;USA;CHN;IND;BRA;IDN;VNM;PHL;BGD;ZAF;EGY;NGA;ETH;EUU;SSF;WLD/indicator/SP.POP.1564.TO.ZS?source=40&date=2025:2050&format=json&per_page=1000'

export const WPP_ISO3_TO_CODE_40: Readonly<Record<string, string>> = {
  AUS: 'AU',
  BEL: 'BE',
  CAN: 'CA',
  CHE: 'CH',
  DEU: 'DE',
  DNK: 'DK',
  ESP: 'ES',
  FIN: 'FI',
  FRA: 'FR',
  GBR: 'GB',
  IRL: 'IE',
  ITA: 'IT',
  JPN: 'JP',
  NLD: 'NL',
  NOR: 'NO',
  PRT: 'PT',
  SWE: 'SE',
  USA: 'US',
  CHN: 'CN',
  KOR: 'KR',
  IND: 'IN',
  POL: 'PL',
  MEX: 'MX',
  BRA: 'BR',
  IDN: 'ID',
  VNM: 'VN',
  PHL: 'PH',
  BGD: 'BD',
  ZAF: 'ZA',
  EGY: 'EG',
  NGA: 'NG',
  ETH: 'ET',
  ARE: 'AE',
  ISR: 'IL',
  RUS: 'RU',
  SAU: 'SA',
  SGP: 'SG',
  TUR: 'TR',
  TWN: 'TW',
  UKR: 'UA'
}

export const WPP_LOCID_TO_BLOC_3: Readonly<Record<string, string>> = {
  '1551': 'EU',
  '1834': 'SSA',
  '900': 'GLOBAL'
}

export const WPP_ENTITY_MAP_43: Readonly<Record<string, string>> = {
  ...WPP_ISO3_TO_CODE_40,
  ...WPP_LOCID_TO_BLOC_3
}

export type DemoRegionGroup = DemographicTaxProfile['region_group']
export type TaxSourceTag = NonNullable<DemographicTaxProfile['tax_source_tag']>

export const REGION_GROUP_BY_CODE_44: Readonly<Record<string, DemoRegionGroup>> = {
  AU: 'oecd_advanced',
  BE: 'oecd_advanced',
  CA: 'oecd_advanced',
  CH: 'oecd_advanced',
  DE: 'oecd_advanced',
  DK: 'oecd_advanced',
  ES: 'oecd_advanced',
  FI: 'oecd_advanced',
  FR: 'oecd_advanced',
  GB: 'oecd_advanced',
  IE: 'oecd_advanced',
  IL: 'oecd_advanced',
  IT: 'oecd_advanced',
  NL: 'oecd_advanced',
  NO: 'oecd_advanced',
  PL: 'oecd_advanced',
  PT: 'oecd_advanced',
  SE: 'oecd_advanced',
  TR: 'oecd_advanced',
  US: 'oecd_advanced',
  OECD: 'oecd_advanced',
  CN: 'east_asia_aging',
  JP: 'east_asia_aging',
  KR: 'east_asia_aging',
  SG: 'east_asia_aging',
  TW: 'east_asia_aging',
  EU: 'eu_bloc',
  AE: 'global_south_emerging',
  BD: 'global_south_emerging',
  BR: 'global_south_emerging',
  EG: 'global_south_emerging',
  ID: 'global_south_emerging',
  IN: 'global_south_emerging',
  MX: 'global_south_emerging',
  PH: 'global_south_emerging',
  RU: 'global_south_emerging',
  SA: 'global_south_emerging',
  UA: 'global_south_emerging',
  VN: 'global_south_emerging',
  ET: 'global_south_ssa',
  NG: 'global_south_ssa',
  ZA: 'global_south_ssa',
  SSA: 'global_south_ssa',
  GLOBAL: 'global_aggregate'
}

export const REQUIRED_CODES_44: readonly string[] = Object.keys(REGION_GROUP_BY_CODE_44).sort()

export const TAX_EXEMPT_CODES: ReadonlySet<string> = new Set(['IN', 'ET', 'EU', 'SSA', 'GLOBAL'])

export interface WppAge5Row {
  readonly code: string
  readonly year: number
  readonly totalPopThousands: number
  readonly workingAgePopThousands: number
  readonly pop65PlusThousands: number
  readonly bracketCount: number
}

export interface WppDemoIndicatorRow {
  readonly code: string
  readonly year: number
  readonly tPopulation1July: number | null
  readonly tfr: number | null
  readonly medianAgePop: number | null
}

export interface OecdRevenueRow {
  readonly code: string
  readonly year: number
  readonly sourceTag: TaxSourceTag
  pit: number | null
  ssc: number | null
  payroll: number | null
  cit: number | null
  unalloc: number | null
  gs: number | null
  vat: number | null
  taxToGdp: number | null
}

export interface DemographicsComposeInputs {
  readonly age5Rows: ReadonlyMap<string, WppAge5Row>
  readonly demoIndicatorRows: ReadonlyMap<string, WppDemoIndicatorRow>
  readonly oecdRows: ReadonlyMap<string, OecdRevenueRow>
}

export interface DemographicsComposeResult {
  readonly rows: readonly DemographicTaxProfile[]
  readonly maxAge5ParityDiffPct: number
  readonly maxAge5ParityDiffKey: string | null
  readonly placeholderZeroQuarantined: number
  readonly highUnallocableQuarantined: number
  readonly missingPitTaxOnlyRows: number
  readonly excludedPost2025TaxRows: number
  readonly bracketMismatchCount: number
}

const round4 = (n: number): number => Math.round(n * 10_000) / 10_000

const entityYearKey = (code: string, year: number): string => `${code}:${year}`

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (raw === undefined) return null
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed === '.' || trimmed.toLowerCase() === 'na' || trimmed.toLowerCase() === 'nan') {
    return null
  }
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

const splitCsvLine = (line: string): string[] => {
  const fields: string[] = []
  let i = 0
  const len = line.length
  while (i <= len) {
    if (i < len && line.charCodeAt(i) === 34) {
      i += 1
      let val = ''
      while (i < len) {
        const ch = line.charCodeAt(i)
        if (ch === 34) {
          if (i + 1 < len && line.charCodeAt(i + 1) === 34) {
            val += '"'
            i += 2
          } else {
            i += 1
            break
          }
        } else {
          val += line[i]
          i += 1
        }
      }
      fields.push(val)
      if (i < len && line.charCodeAt(i) === 44) {
        i += 1
        continue
      }
      break
    }
    const comma = line.indexOf(',', i)
    if (comma === -1) {
      fields.push(line.slice(i))
      break
    }
    fields.push(line.slice(i, comma))
    i = comma + 1
  }
  return fields
}

const stripTrailingCr = (line: string): string => (line.endsWith('\r') ? line.slice(0, -1) : line)

/**
 * Decompresses single- or multi-member gzip payloads using `node:zlib.gunzipSync`
 * (Bun's built-in `Bun.gunzipSync` silently truncates multi-member UN WPP 2024 files at ~634 B)
 * and strips any leading UTF-8 BOM (`\uFEFF`).
 */
export const decompressIfGzip = (bytes: Uint8Array): string => {
  const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b
  const raw = isGzip ? gunzipSync(bytes) : bytes
  const text = Buffer.from(raw).toString('utf-8')
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
}

const buildHeaderIndex = (headerLine: string): Map<string, number> => {
  const cols = splitCsvLine(stripTrailingCr(headerLine))
  const index = new Map<string, number>()
  for (let i = 0; i < cols.length; i += 1) {
    const col = cols[i]
    if (col !== undefined) index.set(col.trim(), i)
  }
  return index
}

const fastResolveWppCode = (line: string): string | null => {
  const c0 = line.indexOf(',')
  if (c0 === -1) return null
  const c1 = line.indexOf(',', c0 + 1)
  if (c1 === -1) return null
  const locId = line.slice(c0 + 1, c1)
  const bloc = WPP_LOCID_TO_BLOC_3[locId]
  if (bloc !== undefined) return bloc
  const c2 = line.indexOf(',', c1 + 1)
  if (c2 === -1) return null
  const c3 = line.indexOf(',', c2 + 1)
  if (c3 === -1) return null
  const iso3 = line.slice(c2 + 1, c3)
  return WPP_ISO3_TO_CODE_40[iso3] ?? null
}

/**
 * Streams line-by-line through UN WPP 2024 `PopulationByAge5GroupSex_Medium.csv` (190 MB / 1.76M lines),
 * filtering to the 43 target entities (`40` sovereign countries + `EU`, `SSA`, `GLOBAL`) before allocating
 * full CSV field arrays. Aggregates all 21 5-year brackets (`0-4`..`100+`).
 */
export const parseWppAge5Csv = (csvText: string): Map<string, WppAge5Row> => {
  const text = csvText.charCodeAt(0) === 0xfeff ? csvText.slice(1) : csvText
  const firstNl = text.indexOf('\n')
  if (firstNl === -1) return new Map()
  const idx = buildHeaderIndex(text.slice(0, firstNl))
  const locIdIdx = idx.get('LocID')
  const iso3Idx = idx.get('ISO3_code')
  const variantIdx = idx.get('Variant')
  const timeIdx = idx.get('Time')
  const ageStartIdx = idx.get('AgeGrpStart')
  const popTotalIdx = idx.get('PopTotal')
  if (
    locIdIdx === undefined ||
    iso3Idx === undefined ||
    variantIdx === undefined ||
    timeIdx === undefined ||
    ageStartIdx === undefined ||
    popTotalIdx === undefined
  ) {
    throw new Error('UN WPP 2024 Age5 CSV missing required header columns')
  }

  const canFastFilter = locIdIdx === 1 && iso3Idx === 3
  const accum = new Map<
    string,
    { code: string; year: number; total: number; working: number; over65: number; brackets: number }
  >()

  let pos = firstNl + 1
  const len = text.length
  while (pos < len) {
    let nl = text.indexOf('\n', pos)
    if (nl === -1) nl = len
    const rawLine = stripTrailingCr(text.slice(pos, nl))
    pos = nl + 1
    if (rawLine.length === 0) continue

    let code: string | null = null
    if (canFastFilter) {
      code = fastResolveWppCode(rawLine)
      if (code === null) continue
    }

    const cols = splitCsvLine(rawLine)
    if (code === null) {
      const locId = (cols[locIdIdx] ?? '').trim()
      const iso3 = (cols[iso3Idx] ?? '').trim().toUpperCase()
      code = WPP_LOCID_TO_BLOC_3[locId] ?? WPP_ISO3_TO_CODE_40[iso3] ?? null
      if (code === null) continue
    }

    if ((cols[variantIdx] ?? '').trim() !== 'Medium') continue
    const yearNum = parseFiniteNumber(cols[timeIdx])
    if (yearNum === null) continue
    const year = Math.trunc(yearNum)
    if (year < DEMO_MIN_YEAR || year > DEMO_MAX_YEAR) continue

    const ageStartNum = parseFiniteNumber(cols[ageStartIdx])
    const popTotal = parseFiniteNumber(cols[popTotalIdx])
    if (ageStartNum === null || popTotal === null || popTotal < 0 || ageStartNum < 0) continue
    const ageStart = Math.trunc(ageStartNum)

    const key = entityYearKey(code, year)
    const entry = accum.get(key) ?? { code, year, total: 0, working: 0, over65: 0, brackets: 0 }
    entry.total += popTotal
    if (ageStart >= 15 && ageStart <= 60) entry.working += popTotal
    if (ageStart >= 65) entry.over65 += popTotal
    entry.brackets += 1
    accum.set(key, entry)
  }

  const out = new Map<string, WppAge5Row>()
  for (const [key, e] of accum.entries()) {
    out.set(key, {
      code: e.code,
      year: e.year,
      totalPopThousands: round4(e.total),
      workingAgePopThousands: round4(e.working),
      pop65PlusThousands: round4(e.over65),
      bracketCount: e.brackets
    })
  }
  return out
}

/**
 * Parses UN WPP 2024 `Demographic_Indicators_Medium.csv` extracting `TPopulation1July` (for parity checks),
 * `TFR` (births per woman), and `MedianAgePop` (years).
 */
export const parseWppDemoIndicatorsCsv = (csvText: string): Map<string, WppDemoIndicatorRow> => {
  const text = csvText.charCodeAt(0) === 0xfeff ? csvText.slice(1) : csvText
  const firstNl = text.indexOf('\n')
  if (firstNl === -1) return new Map()
  const idx = buildHeaderIndex(text.slice(0, firstNl))
  const locIdIdx = idx.get('LocID')
  const iso3Idx = idx.get('ISO3_code')
  const variantIdx = idx.get('Variant')
  const timeIdx = idx.get('Time')
  const tpopIdx = idx.get('TPopulation1July')
  const tfrIdx = idx.get('TFR')
  const medianAgeIdx = idx.get('MedianAgePop')
  if (
    locIdIdx === undefined ||
    iso3Idx === undefined ||
    variantIdx === undefined ||
    timeIdx === undefined ||
    tpopIdx === undefined ||
    tfrIdx === undefined ||
    medianAgeIdx === undefined
  ) {
    throw new Error('UN WPP 2024 Demographic Indicators CSV missing required header columns')
  }

  const canFastFilter = locIdIdx === 1 && iso3Idx === 3
  const out = new Map<string, WppDemoIndicatorRow>()

  let pos = firstNl + 1
  const len = text.length
  while (pos < len) {
    let nl = text.indexOf('\n', pos)
    if (nl === -1) nl = len
    const rawLine = stripTrailingCr(text.slice(pos, nl))
    pos = nl + 1
    if (rawLine.length === 0) continue

    let code: string | null = null
    if (canFastFilter) {
      code = fastResolveWppCode(rawLine)
      if (code === null) continue
    }

    const cols = splitCsvLine(rawLine)
    if (code === null) {
      const locId = (cols[locIdIdx] ?? '').trim()
      const iso3 = (cols[iso3Idx] ?? '').trim().toUpperCase()
      code = WPP_LOCID_TO_BLOC_3[locId] ?? WPP_ISO3_TO_CODE_40[iso3] ?? null
      if (code === null) continue
    }

    if ((cols[variantIdx] ?? '').trim() !== 'Medium') continue
    const yearNum = parseFiniteNumber(cols[timeIdx])
    if (yearNum === null) continue
    const year = Math.trunc(yearNum)
    if (year < DEMO_MIN_YEAR || year > DEMO_MAX_YEAR) continue

    const tPop = parseFiniteNumber(cols[tpopIdx])
    const tfr = parseFiniteNumber(cols[tfrIdx])
    const medianAge = parseFiniteNumber(cols[medianAgeIdx])

    out.set(entityYearKey(code, year), {
      code,
      year,
      tPopulation1July: tPop !== null && tPop > 0 ? round4(tPop) : null,
      tfr: tfr !== null && tfr >= 0 ? round4(tfr) : null,
      medianAgePop: medianAge !== null && medianAge > 0 ? round4(medianAge) : null
    })
  }
  return out
}

export interface OecdParseResult {
  readonly rows: Map<string, OecdRevenueRow>
  readonly excludedPost2025Rows: number
}

/**
 * Parses OECD SDMX Revenue Statistics CSV (`DF_RSOECD v2.0` or `DF_RSGLOBAL v2.1`).
 * Strictly separates `UNIT_MEASURE === 'PT_OTR_SECTOR'` (% total tax revenue) from
 * `UNIT_MEASURE === 'PT_B1GQ'` (`_T` Tax/GDP only), keeping `SECTOR === 'S13'`, `FREQ === 'A'`,
 * and `TIME_PERIOD <= 2025`.
 */
export const parseOecdRevenueCsv = (csvText: string, sourceTag: TaxSourceTag): OecdParseResult => {
  const text = csvText.charCodeAt(0) === 0xfeff ? csvText.slice(1) : csvText
  const firstNl = text.indexOf('\n')
  if (firstNl === -1) return { rows: new Map(), excludedPost2025Rows: 0 }
  const idx = buildHeaderIndex(text.slice(0, firstNl))
  const refAreaIdx = idx.get('REF_AREA')
  const sectorIdx = idx.get('SECTOR')
  const revIdx = idx.get('STANDARD_REVENUE')
  const unitIdx = idx.get('UNIT_MEASURE')
  const freqIdx = idx.get('FREQ')
  const periodIdx = idx.get('TIME_PERIOD')
  const valueIdx = idx.get('OBS_VALUE')
  if (
    refAreaIdx === undefined ||
    sectorIdx === undefined ||
    revIdx === undefined ||
    unitIdx === undefined ||
    freqIdx === undefined ||
    periodIdx === undefined ||
    valueIdx === undefined
  ) {
    throw new Error(`OECD SDMX CSV (${sourceTag}) missing required header columns`)
  }

  const rows = new Map<string, OecdRevenueRow>()
  let excludedPost2025Rows = 0

  let pos = firstNl + 1
  const len = text.length
  while (pos < len) {
    let nl = text.indexOf('\n', pos)
    if (nl === -1) nl = len
    const rawLine = stripTrailingCr(text.slice(pos, nl))
    pos = nl + 1
    if (rawLine.length === 0) continue

    const cols = splitCsvLine(rawLine)
    if ((cols[sectorIdx] ?? '').trim() !== 'S13') continue
    if ((cols[freqIdx] ?? '').trim() !== 'A') continue

    const refArea = (cols[refAreaIdx] ?? '').trim().toUpperCase()
    const code = refArea === 'OECD_REP' ? 'OECD' : (WPP_ISO3_TO_CODE_40[refArea] ?? null)
    if (code === null || TAX_EXEMPT_CODES.has(code)) continue

    const yearNum = parseFiniteNumber(cols[periodIdx])
    if (yearNum === null) continue
    const year = Math.trunc(yearNum)
    if (year < DEMO_MIN_YEAR) continue
    if (year > OECD_TAX_MAX_YEAR) {
      excludedPost2025Rows += 1
      continue
    }

    const obsVal = parseFiniteNumber(cols[valueIdx])
    if (obsVal === null || obsVal < 0 || obsVal > 100) continue

    const revCode = (cols[revIdx] ?? '').trim()
    const unit = (cols[unitIdx] ?? '').trim()
    const rounded = round4(obsVal)

    const isPctTotalRev = unit === 'PT_OTR_SECTOR'
    const isTaxToGdp = unit === 'PT_B1GQ' && revCode === '_T'
    if (!isPctTotalRev && !isTaxToGdp) continue

    const key = entityYearKey(code, year)
    const entry =
      rows.get(key) ??
      ({
        code,
        year,
        sourceTag,
        pit: null,
        ssc: null,
        payroll: null,
        cit: null,
        unalloc: null,
        gs: null,
        vat: null,
        taxToGdp: null
      } satisfies OecdRevenueRow)

    if (isTaxToGdp) {
      entry.taxToGdp = rounded
    } else if (revCode === 'T_1100') {
      entry.pit = rounded
    } else if (revCode === 'T_2000') {
      entry.ssc = rounded
    } else if (revCode === 'T_3000') {
      entry.payroll = rounded
    } else if (revCode === 'T_1200') {
      entry.cit = rounded
    } else if (revCode === 'T_1300') {
      entry.unalloc = rounded
    } else if (revCode === 'T_5000') {
      entry.gs = rounded
    } else if (revCode === 'T_5111') {
      entry.vat = rounded
    } else {
      continue
    }
    rows.set(key, entry)
  }

  return { rows, excludedPost2025Rows }
}

interface ResolvedTaxFields {
  readonly pitSharePct: number | null
  readonly sscSharePct: number | null
  readonly payrollTaxSharePct: number | null
  readonly citSharePct: number | null
  readonly unallocableSharePct: number | null
  readonly goodsServicesSharePct: number | null
  readonly vatSharePct: number | null
  readonly laborPayrollSharePct: number | null
  readonly broadHouseholdSharePct: number | null
  readonly taxToGdpPct: number | null
  readonly taxSourceTag: TaxSourceTag | null
  readonly wasPlaceholderZero: boolean
  readonly wasHighUnallocable: boolean
  readonly wasMissingPitTaxOnly: boolean
}

const EMPTY_TAX: ResolvedTaxFields = {
  pitSharePct: null,
  sscSharePct: null,
  payrollTaxSharePct: null,
  citSharePct: null,
  unallocableSharePct: null,
  goodsServicesSharePct: null,
  vatSharePct: null,
  laborPayrollSharePct: null,
  broadHouseholdSharePct: null,
  taxToGdpPct: null,
  taxSourceTag: null,
  wasPlaceholderZero: false,
  wasHighUnallocable: false,
  wasMissingPitTaxOnly: false
}

const resolveTaxFields = (raw: OecdRevenueRow | undefined, code: string, year: number): ResolvedTaxFields => {
  if (!raw || year > OECD_TAX_MAX_YEAR || TAX_EXEMPT_CODES.has(code)) return EMPTY_TAX

  const isPlaceholderZero = raw.pit === 0 && raw.cit === 0 && raw.gs === 0
  if (isPlaceholderZero) {
    return {
      ...EMPTY_TAX,
      taxToGdpPct: raw.taxToGdp,
      taxSourceTag: raw.sourceTag,
      wasPlaceholderZero: true
    }
  }

  const isHighUnallocable = raw.unalloc !== null && raw.unalloc > UNALLOCABLE_INCOME_TAX_MAX_PCT
  const isMissingPit = raw.pit === null
  if (isHighUnallocable || isMissingPit) {
    return {
      pitSharePct: raw.pit,
      sscSharePct: raw.ssc,
      payrollTaxSharePct: raw.payroll,
      citSharePct: raw.cit,
      unallocableSharePct: raw.unalloc,
      goodsServicesSharePct: raw.gs,
      vatSharePct: raw.vat,
      laborPayrollSharePct: null,
      broadHouseholdSharePct: null,
      taxToGdpPct: raw.taxToGdp,
      taxSourceTag: raw.sourceTag,
      wasPlaceholderZero: false,
      wasHighUnallocable: isHighUnallocable,
      wasMissingPitTaxOnly: !isHighUnallocable && isMissingPit
    }
  }

  const pit = raw.pit
  if (pit === null) return EMPTY_TAX
  const labor = round4(pit + (raw.ssc ?? 0) + (raw.payroll ?? 0))
  const validLabor = labor > 0 && labor <= 100 ? labor : null
  const broadCandidate = validLabor !== null && raw.gs !== null ? round4(validLabor + raw.gs) : null
  const validBroad = broadCandidate !== null && broadCandidate <= 100 ? broadCandidate : null

  return {
    pitSharePct: raw.pit,
    sscSharePct: raw.ssc,
    payrollTaxSharePct: raw.payroll,
    citSharePct: raw.cit,
    unallocableSharePct: raw.unalloc,
    goodsServicesSharePct: raw.gs,
    vatSharePct: raw.vat,
    laborPayrollSharePct: validLabor,
    broadHouseholdSharePct: validBroad,
    taxToGdpPct: raw.taxToGdp,
    taxSourceTag: raw.sourceTag,
    wasPlaceholderZero: false,
    wasHighUnallocable: false,
    wasMissingPitTaxOnly: false
  }
}

const oecdSourceIdForTag = (code: string, tag: TaxSourceTag): string => {
  if (tag === 'oecd_rsoecd_v2_s13') {
    return code === 'IL' || code === 'TR' ? SRC_P7W1_OECD_RSOECD_ISR_TUR : SRC_P702_OECD_RSOECD
  }
  return code === 'SG'
    ? SRC_P7W1_OECD_RSGLOBAL_SGP
    : code === 'UA'
      ? SRC_P7R2_OECD_RSGLOBAL_UKR
      : SRC_P702_OECD_RSGLOBAL
}

export const composeDemographicsFiscalPanel = (inputs: DemographicsComposeInputs): DemographicsComposeResult => {
  const rows: DemographicTaxProfile[] = []
  let maxAge5ParityDiffPct = 0
  let maxAge5ParityDiffKey: string | null = null
  let placeholderZeroQuarantined = 0
  let highUnallocableQuarantined = 0
  let missingPitTaxOnlyRows = 0
  let excludedPost2025TaxRows = 0
  let bracketMismatchCount = 0

  const allKeys = new Set<string>([...inputs.age5Rows.keys(), ...inputs.oecdRows.keys()])
  const sortedKeys = [...allKeys].sort((a, b) => {
    const [ac = '', ay = '0'] = a.split(':')
    const [bc = '', by = '0'] = b.split(':')
    if (ac !== bc) return ac.localeCompare(bc)
    return Number(ay) - Number(by)
  })

  for (const key of sortedKeys) {
    const [code = '', yearStr = '0'] = key.split(':')
    const year = Number(yearStr)
    const regionGroup = REGION_GROUP_BY_CODE_44[code]
    if (!regionGroup || !Number.isInteger(year) || year < DEMO_MIN_YEAR || year > DEMO_MAX_YEAR) continue

    const isOecdBloc = code === 'OECD'
    const age5 = isOecdBloc ? undefined : inputs.age5Rows.get(key)
    const demo = isOecdBloc ? undefined : inputs.demoIndicatorRows.get(key)
    const oecdRaw = inputs.oecdRows.get(key)

    if (!isOecdBloc && !age5) continue
    if (year > OECD_TAX_MAX_YEAR && oecdRaw) excludedPost2025TaxRows += 1

    const tax = resolveTaxFields(oecdRaw, code, year)
    if (tax.wasPlaceholderZero) placeholderZeroQuarantined += 1
    if (tax.wasHighUnallocable) highUnallocableQuarantined += 1
    if (tax.wasMissingPitTaxOnly) missingPitTaxOnlyRows += 1

    if (isOecdBloc) {
      if (!oecdRaw || year > OECD_TAX_MAX_YEAR) continue
      rows.push({
        record_id: `demo-oecd-${year}`,
        country_iso2: 'OECD',
        year,
        working_age_share_15_64_pct: null,
        old_age_dependency_ratio: null,
        labor_payroll_tax_share_of_total_rev_pct: tax.laborPayrollSharePct,
        source_id: SRC_P702_OECD_RSOECD,
        total_population_thousands: null,
        working_age_pop_15_64_thousands: null,
        pop_65_plus_thousands: null,
        total_fertility_rate: null,
        median_age_years: null,
        pit_share_pct: tax.pitSharePct,
        ssc_share_pct: tax.sscSharePct,
        payroll_tax_share_pct: tax.payrollTaxSharePct,
        cit_share_pct: tax.citSharePct,
        unallocable_income_tax_share_pct: tax.unallocableSharePct,
        goods_services_tax_share_pct: tax.goodsServicesSharePct,
        vat_share_pct: tax.vatSharePct,
        broad_household_tax_share_pct: tax.broadHouseholdSharePct,
        tax_to_gdp_pct: tax.taxToGdpPct,
        region_group: regionGroup,
        demographic_kind: null,
        tax_source_tag: tax.taxSourceTag,
        secondary_source_ids: []
      })
      continue
    }

    if (!age5 || age5.totalPopThousands <= 0 || age5.workingAgePopThousands <= 0) continue
    if (age5.bracketCount !== 21) bracketMismatchCount += 1

    if (demo?.tPopulation1July && demo.tPopulation1July > 0) {
      const diffPct = (Math.abs(age5.totalPopThousands - demo.tPopulation1July) / demo.tPopulation1July) * 100
      if (diffPct > maxAge5ParityDiffPct) {
        maxAge5ParityDiffPct = diffPct
        maxAge5ParityDiffKey = key
      }
    }

    const workingAgeSharePct = round4((age5.workingAgePopThousands / age5.totalPopThousands) * 100)
    const oldAgeDependencyRatio = round4((age5.pop65PlusThousands / age5.workingAgePopThousands) * 100)

    const secondarySourceIds: string[] = [SRC_P702_WPP_DEMO]
    if (tax.taxSourceTag !== null) {
      secondarySourceIds.push(oecdSourceIdForTag(code, tax.taxSourceTag))
    }

    rows.push({
      record_id: `demo-${code.toLowerCase()}-${year}`,
      country_iso2: code as DemographicTaxProfile['country_iso2'],
      year,
      working_age_share_15_64_pct: workingAgeSharePct,
      old_age_dependency_ratio: oldAgeDependencyRatio,
      labor_payroll_tax_share_of_total_rev_pct: tax.laborPayrollSharePct,
      source_id: SRC_P702_WPP_AGE5,
      total_population_thousands: age5.totalPopThousands,
      working_age_pop_15_64_thousands: age5.workingAgePopThousands,
      pop_65_plus_thousands: age5.pop65PlusThousands,
      total_fertility_rate: demo?.tfr ?? null,
      median_age_years: demo?.medianAgePop ?? null,
      pit_share_pct: tax.pitSharePct,
      ssc_share_pct: tax.sscSharePct,
      payroll_tax_share_pct: tax.payrollTaxSharePct,
      cit_share_pct: tax.citSharePct,
      unallocable_income_tax_share_pct: tax.unallocableSharePct,
      goods_services_tax_share_pct: tax.goodsServicesSharePct,
      vat_share_pct: tax.vatSharePct,
      broad_household_tax_share_pct: tax.broadHouseholdSharePct,
      tax_to_gdp_pct: tax.taxToGdpPct,
      region_group: regionGroup,
      demographic_kind: year <= WPP_HISTORICAL_MAX_YEAR ? 'historical_estimate' : 'wpp2024_medium_projection',
      tax_source_tag: tax.taxSourceTag,
      secondary_source_ids: secondarySourceIds
    })
  }

  return {
    rows,
    maxAge5ParityDiffPct: Math.round(maxAge5ParityDiffPct * 1_000_000) / 1_000_000,
    maxAge5ParityDiffKey,
    placeholderZeroQuarantined,
    highUnallocableQuarantined,
    missingPitTaxOnlyRows,
    excludedPost2025TaxRows,
    bracketMismatchCount
  }
}

const makeMetadataSource = (params: {
  readonly sourceId: string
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
  source_kind: 'dataset',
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

export const unOecdAdapter: SyncAdapter = {
  id: PROVIDER_UN_OECD,
  providerId: 'un-wpp',
  description:
    'Zero-auth demographic-fiscal panel (1950–2100, 44 entities): UN WPP 2024 multi-member gzipped CSVs, OECD SDMX DF_RSOECD v2.0 / DF_RSGLOBAL v2.1 (S13, incl. W1 ISR/TUR/SGP & R2 UKR), and cached World Bank source=40 triangulation',
  ring: '3',
  paperId: 'paper_4',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const age5Res = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: WPP2024_AGE5_URL,
      slug: 'un-wpp2024-age5-medium',
      extension: 'gz',
      timeoutMs: 90_000,
      signal: ctx.signal
    })
    const age5Rows = parseWppAge5Csv(decompressIfGzip(age5Res.bytes))

    const demoRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: WPP2024_DEMO_URL,
      slug: 'un-wpp2024-demo-indicators-medium',
      extension: 'gz',
      timeoutMs: 90_000,
      signal: ctx.signal
    })
    const demoIndicatorRows = parseWppDemoIndicatorsCsv(decompressIfGzip(demoRes.bytes))

    const oecdRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: OECD_RSOECD_URL,
      slug: 'oecd-rsoecd-v2-s13',
      extension: 'csv',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const oecdParsed = parseOecdRevenueCsv(oecdRes.text(), 'oecd_rsoecd_v2_s13')

    const rsGlobalRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: OECD_RSGLOBAL_URL,
      slug: 'oecd-rsglobal-v2-1-s13',
      extension: 'csv',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const rsGlobalParsed = parseOecdRevenueCsv(rsGlobalRes.text(), 'oecd_rsglobal_v2_1_s13')

    const oecdIsrTurRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: OECD_RSOECD_ISR_TUR_URL,
      slug: 'oecd-rsoecd-v2-s13-isr-tur',
      extension: 'csv',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const oecdIsrTurParsed = parseOecdRevenueCsv(oecdIsrTurRes.text(), 'oecd_rsoecd_v2_s13')

    const rsGlobalSgpRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: OECD_RSGLOBAL_SGP_URL,
      slug: 'oecd-rsglobal-v2-1-s13-sgp',
      extension: 'csv',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const rsGlobalSgpParsed = parseOecdRevenueCsv(rsGlobalSgpRes.text(), 'oecd_rsglobal_v2_1_s13')

    const rsGlobalUkrRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: OECD_RSGLOBAL_UKR_URL,
      slug: 'oecd-rsglobal-v2-1-s13-ukr',
      extension: 'csv',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const rsGlobalUkrParsed = parseOecdRevenueCsv(rsGlobalUkrRes.text(), 'oecd_rsglobal_v2_1_s13')

    const wbRes = await ctx.http.fetch({
      providerId: PROVIDER_UN_OECD,
      url: WB_SOURCE40_URL,
      slug: 'wb-source40-sp-pop-1564-to-zs',
      extension: 'json',
      timeoutMs: 45_000,
      signal: ctx.signal
    })

    const combinedOecdRows = new Map<string, OecdRevenueRow>()
    for (const [k, v] of oecdParsed.rows.entries()) combinedOecdRows.set(k, v)
    for (const [k, v] of oecdIsrTurParsed.rows.entries()) {
      if (!combinedOecdRows.has(k)) combinedOecdRows.set(k, v)
    }
    for (const [k, v] of rsGlobalParsed.rows.entries()) {
      if (!combinedOecdRows.has(k)) combinedOecdRows.set(k, v)
    }
    for (const [k, v] of rsGlobalSgpParsed.rows.entries()) {
      if (!combinedOecdRows.has(k)) combinedOecdRows.set(k, v)
    }
    for (const [k, v] of rsGlobalUkrParsed.rows.entries()) {
      if (!combinedOecdRows.has(k)) combinedOecdRows.set(k, v)
    }

    const composed = composeDemographicsFiscalPanel({
      age5Rows,
      demoIndicatorRows,
      oecdRows: combinedOecdRows
    })

    const sources: PrimarySource[] = [
      makeMetadataSource({
        sourceId: SRC_P702_WPP_AGE5,
        title:
          'UN World Population Prospects 2024 — Population by 5-Year Age Groups and Sex, Medium Variant (1950-2100, 35 Target Entities)',
        authorsOrOrg: 'United Nations Department of Economic and Social Affairs (Population Division)',
        publishedAt: '2024-07-11',
        capturedAt: age5Res.fetchedAt,
        canonicalUrl: WPP2024_AGE5_URL,
        licenseSpdx: 'CC-BY-3.0-IGO',
        sha256: age5Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P702_WPP_DEMO,
        title:
          'UN World Population Prospects 2024 — Demographic Indicators (TFR, Median Age, TPopulation1July), Medium Variant (1950-2100)',
        authorsOrOrg: 'United Nations Department of Economic and Social Affairs (Population Division)',
        publishedAt: '2024-07-11',
        capturedAt: demoRes.fetchedAt,
        canonicalUrl: WPP2024_DEMO_URL,
        licenseSpdx: 'CC-BY-3.0-IGO',
        sha256: demoRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P702_OECD_RSOECD,
        title:
          'OECD Revenue Statistics SDMX API (DSD_REV_COMP_OECD@DF_RSOECD v2.0, S13 General Government, 1965-2025; 21 Members + OECD_REP)',
        authorsOrOrg: 'Organisation for Economic Co-operation and Development (OECD)',
        publishedAt: '2026-12-01',
        capturedAt: oecdRes.fetchedAt,
        canonicalUrl: OECD_RSOECD_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: oecdRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P702_OECD_RSGLOBAL,
        title:
          'OECD Global Revenue Statistics SDMX API (DSD_REV_COMP_GLOBAL@DF_RSGLOBAL v2.1, S13 General Government, 1990-2025; 9 Non-OECD Economies)',
        authorsOrOrg: 'Organisation for Economic Co-operation and Development (OECD)',
        publishedAt: '2026-12-01',
        capturedAt: rsGlobalRes.fetchedAt,
        canonicalUrl: OECD_RSGLOBAL_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: rsGlobalRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P702_WB_SOURCE40,
        title:
          'World Bank Population Estimates and Projections (source=40): Working-Age Share SP.POP.1564.TO.ZS (2025-2050, Independent Triangulation)',
        authorsOrOrg: 'World Bank (UN WPP-aligned Population Estimates and Projections)',
        publishedAt: '2026-07-01',
        capturedAt: wbRes.fetchedAt,
        canonicalUrl: WB_SOURCE40_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_OECD_RSOECD_ISR_TUR,
        title:
          'OECD Revenue Statistics SDMX API (DSD_REV_COMP_OECD@DF_RSOECD v2.0, S13 General Government, 1965-2025; Israel & Turkiye W1 Spine Expansion)',
        authorsOrOrg: 'Organisation for Economic Co-operation and Development (OECD)',
        publishedAt: '2026-12-01',
        capturedAt: oecdIsrTurRes.fetchedAt,
        canonicalUrl: OECD_RSOECD_ISR_TUR_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: oecdIsrTurRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_OECD_RSGLOBAL_SGP,
        title:
          'OECD Global Revenue Statistics SDMX API (DSD_REV_COMP_GLOBAL@DF_RSGLOBAL v2.1, S13 General Government, 1990-2025; Singapore W1 Spine Expansion)',
        authorsOrOrg: 'Organisation for Economic Co-operation and Development (OECD)',
        publishedAt: '2026-12-01',
        capturedAt: rsGlobalSgpRes.fetchedAt,
        canonicalUrl: OECD_RSGLOBAL_SGP_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: rsGlobalSgpRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7R2_OECD_RSGLOBAL_UKR,
        title:
          'OECD Global Revenue Statistics SDMX API (DSD_REV_COMP_GLOBAL@DF_RSGLOBAL v2.1, S13 General Government, 1990-2025; Ukraine R2 Backfill)',
        authorsOrOrg: 'Organisation for Economic Co-operation and Development (OECD)',
        publishedAt: '2026-12-01',
        capturedAt: rsGlobalUkrRes.fetchedAt,
        canonicalUrl: OECD_RSGLOBAL_UKR_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: rsGlobalUkrRes.sha256,
        storageMode: 'structured_digest_only'
      })
    ]

    const totalExcludedPost2025 =
      oecdParsed.excludedPost2025Rows +
      oecdIsrTurParsed.excludedPost2025Rows +
      rsGlobalParsed.excludedPost2025Rows +
      rsGlobalSgpParsed.excludedPost2025Rows +
      rsGlobalUkrParsed.excludedPost2025Rows +
      composed.excludedPost2025TaxRows
    const quarantinedTaxRows = composed.placeholderZeroQuarantined + composed.highUnallocableQuarantined
    const identified = composed.rows.length + totalExcludedPost2025
    ctx.prisma.recordIdentified(identified)
    ctx.prisma.recordScreened(identified)
    if (totalExcludedPost2025 > 0) {
      ctx.prisma.recordExcluded('out_of_timeframe_tax', totalExcludedPost2025)
    }
    ctx.prisma.recordIncluded(composed.rows.length)

    return {
      tables: {
        demographics_fiscal: composed.rows,
        sources
      },
      databasesQueried: ['un-wpp', 'oecd-revenue', 'world-bank'],
      searchQueryExact: `adapter:un-oecd;entities=44;years=1950-2100;age5_max_parity_diff_pct=${composed.maxAge5ParityDiffPct};max_parity_key=${composed.maxAge5ParityDiffKey ?? 'none'};chn_or_zero_quarantined=${composed.placeholderZeroQuarantined};t1300_gt15_quarantined=${composed.highUnallocableQuarantined};missing_pit_tax_only=${composed.missingPitTaxOnlyRows};bracket_mismatches=${composed.bracketMismatchCount};ind_eth_oecd=absent;quarantined_tax_total=${quarantinedTaxRows}`
    }
  }
}
