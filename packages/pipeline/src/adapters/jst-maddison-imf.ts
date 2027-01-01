import type { PrimarySource, SovereignMacroFiscal } from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { parseXlsxWorkbook } from '../xlsx.ts'

export const PROVIDER_JST_MADDISON_IMF = 'jst-maddison-imf'

export const SOVEREIGN_MACRO_MIN_YEAR = 1870
export const SOVEREIGN_MACRO_MAX_YEAR = 2026
export const JST_MAX_YEAR = 2020
export const MADDISON_MAX_YEAR = 2022
export const FPP_MAX_YEAR = 2024
export const GDD_MAX_YEAR = 2024
export const FM_MIN_YEAR = 1990

export const SRC_P701_JST = 'src-p701-jst-macrohistory-r6'
export const SRC_P701_MADDISON = 'src-p701-maddison-mpd-2023'
export const SRC_P701_IMF_FPP = 'src-p701-imf-fpp-dec2025'
export const SRC_P701_IMF_GDD = 'src-p701-imf-gdd-sep2025'
export const SRC_P701_IMF_WEO = 'src-p701-imf-weo-oct2026'
export const SRC_P701_IMF_FM = 'src-p701-imf-fm-oct2026'
export const SRC_P701_FRED_US_10Y = 'src-p701-fred-us-10y-gs10'
export const SRC_P701_FRED_OECD_IN_10Y = 'src-p701-fred-oecd-india-10y-yields'
export const SRC_P701_FRED_US_FISCAL = 'src-p701-fred-us-fiscal-triangulation'

export const JST_R6_XLSX_URL = 'https://www.macrohistory.net/app/download/9834512569/JSTdatasetR6.xlsx'
export const MADDISON_2023_XLSX_URL = 'https://dataverse.nl/api/access/datafile/421302'
export const IMF_DATAMAPPER_BASE_URL = 'https://www.imf.org/external/datamapper/api/v1'
export const FRED_CSV_BASE_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id='

export const IMF_FPP_INDICATORS = ['ie', 'rltir', 'd', 'pb', 'rgc'] as const
export const IMF_GDD_INDICATORS = ['GG_DEBT_GDP'] as const
export const IMF_WEO_INDICATORS = ['GGXWDG_NGDP', 'NGDP_RPCH', 'PCPIPCH'] as const
export const IMF_FM_INDICATORS = ['GGXONLB_G01_GDP_PT', 'GGXCNL_G01_GDP_PT'] as const

export const ISO3_TO_ISO2_30: Readonly<Record<string, string>> = {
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
  ARE: 'AE',
  ISR: 'IL',
  POL: 'PL',
  RUS: 'RU',
  SAU: 'SA',
  SGP: 'SG',
  TUR: 'TR',
  TWN: 'TW',
  UKR: 'UA'
}

export const JST_18_ISO2: ReadonlySet<string> = new Set([
  'AU',
  'BE',
  'CA',
  'CH',
  'DE',
  'DK',
  'ES',
  'FI',
  'FR',
  'GB',
  'IE',
  'IT',
  'JP',
  'NL',
  'NO',
  'PT',
  'SE',
  'US'
])

export const ALL_30_ISO2: readonly string[] = Object.values(ISO3_TO_ISO2_30).sort()

export const FRED_10Y_SERIES_BY_ISO2: Readonly<Record<string, string>> = {
  US: 'GS10',
  AU: 'IRLTLT01AUM156N',
  BE: 'IRLTLT01BEM156N',
  CA: 'IRLTLT01CAM156N',
  CH: 'IRLTLT01CHM156N',
  DE: 'IRLTLT01DEM156N',
  DK: 'IRLTLT01DKM156N',
  ES: 'IRLTLT01ESM156N',
  FI: 'IRLTLT01FIM156N',
  FR: 'IRLTLT01FRM156N',
  GB: 'IRLTLT01GBM156N',
  IE: 'IRLTLT01IEM156N',
  IL: 'IRLTLT01ILM156N',
  IT: 'IRLTLT01ITM156N',
  JP: 'IRLTLT01JPM156N',
  KR: 'IRLTLT01KRM156N',
  NL: 'IRLTLT01NLM156N',
  NO: 'IRLTLT01NOM156N',
  PL: 'IRLTLT01PLM156N',
  PT: 'IRLTLT01PTM156N',
  SE: 'IRLTLT01SEM156N',
  IN: 'INDIRLTLT01STM'
}

export const FRED_US_TRIANGULATION_SERIES = ['FYOIGDA188S', 'GFDEGDQ188S', 'DFII10'] as const

const SOURCE_PRIORITY: readonly string[] = [
  SRC_P701_JST,
  SRC_P701_IMF_FPP,
  SRC_P701_IMF_GDD,
  SRC_P701_IMF_WEO,
  SRC_P701_MADDISON,
  SRC_P701_IMF_FM,
  SRC_P701_FRED_US_10Y,
  SRC_P701_FRED_OECD_IN_10Y
]

const DEBT_TAG_TO_SOURCE: Readonly<Record<NonNullable<SovereignMacroFiscal['debt_source_tag']>, string>> = {
  jst_r6: SRC_P701_JST,
  imf_fpp: SRC_P701_IMF_FPP,
  imf_gdd: SRC_P701_IMF_GDD,
  imf_weo_oct2026: SRC_P701_IMF_WEO
}

export interface JstParsedRow {
  readonly iso2: string
  readonly year: number
  readonly debtPctGdp: number | null
  readonly nominalLongRatePct: number | null
  readonly cpi: number | null
  readonly fisherRealRatePct: number | null
  readonly crisisFlag: boolean
}

export interface ImfSeriesParseResult {
  readonly values: Map<string, number>
  readonly excludedForecastCount: number
}

export interface SovereignMacroComposeInputs {
  readonly jstRows: ReadonlyMap<string, JstParsedRow>
  readonly maddisonGdpPc: ReadonlyMap<string, number>
  readonly fppIe: ReadonlyMap<string, number>
  readonly fppRltir: ReadonlyMap<string, number>
  readonly fppDebt: ReadonlyMap<string, number>
  readonly fppPb: ReadonlyMap<string, number>
  readonly fppRgc: ReadonlyMap<string, number>
  readonly gddDebt: ReadonlyMap<string, number>
  readonly weoDebt: ReadonlyMap<string, number>
  readonly weoRgc: ReadonlyMap<string, number>
  readonly weoCpi: ReadonlyMap<string, number>
  readonly fmPrimaryBalance: ReadonlyMap<string, number>
  readonly fmOverallBalance: ReadonlyMap<string, number>
  readonly fred10yByIso2: ReadonlyMap<string, ReadonlyMap<number, number>>
}

export interface SovereignMacroComposeResult {
  readonly rows: readonly SovereignMacroFiscal[]
  readonly emptyCountryYearsSkipped: number
  readonly cnFred10yUnavailableYears: number
}

export const round4 = (n: number): number => Math.round(n * 10_000) / 10_000

export const countryYearKey = (iso2: string, year: number): string => `${iso2}:${year}`

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (raw === undefined) return null
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed === '.' || trimmed.toLowerCase() === 'na' || trimmed.toLowerCase() === 'nan') {
    return null
  }
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : null
}

const getCellInsensitive = (
  row: Readonly<Record<string, string>>,
  candidates: readonly string[]
): string | undefined => {
  for (const key of candidates) {
    if (key in row) return row[key]
  }
  const lowered = new Map<string, string>()
  for (const [k, v] of Object.entries(row)) {
    lowered.set(k.trim().toLowerCase(), v)
  }
  for (const key of candidates) {
    const val = lowered.get(key.toLowerCase())
    if (val !== undefined) return val
  }
  return undefined
}

export const computeFisherRealRate = (nominalPct: number, inflationPct: number): number | null => {
  const denom = 1 + inflationPct / 100
  if (!Number.isFinite(nominalPct) || !Number.isFinite(inflationPct) || denom <= 0) return null
  const real = ((1 + nominalPct / 100) / denom - 1) * 100
  return Number.isFinite(real) ? round4(real) : null
}

/**
 * Parses JST Macrohistory R6 XLSX (`Sheet1`).
 * Critical upstream quirk: `debtgdp` is stored as a decimal ratio (e.g. `0.591` = `59.1%`),
 * while `ltrate` is already expressed in percent.
 */
export const parseJstXlsx = (bytes: Uint8Array): Map<string, JstParsedRow> => {
  const wb = parseXlsxWorkbook(bytes)
  const sheetRows = wb.get('Sheet1') ?? wb.values().next().value ?? []
  const byCountry = new Map<
    string,
    Array<{
      year: number
      debtPctGdp: number | null
      nominalLongRatePct: number | null
      cpi: number | null
      crisisFlag: boolean
    }>
  >()

  for (const row of sheetRows) {
    const iso3Raw = (getCellInsensitive(row, ['iso', 'countrycode', 'wbcode']) ?? '').trim().toUpperCase()
    const iso2 = ISO3_TO_ISO2_30[iso3Raw]
    if (!iso2 || !JST_18_ISO2.has(iso2)) continue
    const yearNum = parseFiniteNumber(getCellInsensitive(row, ['year']))
    if (yearNum === null) continue
    const year = Math.trunc(yearNum)
    if (year < SOVEREIGN_MACRO_MIN_YEAR || year > JST_MAX_YEAR) continue

    const debtRatio = parseFiniteNumber(getCellInsensitive(row, ['debtgdp']))
    const debtPctGdp = debtRatio !== null && debtRatio >= 0 ? round4(debtRatio * 100) : null
    const ltrate = parseFiniteNumber(getCellInsensitive(row, ['ltrate']))
    const cpiRaw = parseFiniteNumber(getCellInsensitive(row, ['cpi']))
    const cpi = cpiRaw !== null && cpiRaw > 0 ? cpiRaw : null
    const crisisNum = parseFiniteNumber(getCellInsensitive(row, ['crisisJST', 'crisisjst']))
    const crisisFlag = crisisNum === 1

    const list = byCountry.get(iso2) ?? []
    list.push({
      year,
      debtPctGdp,
      nominalLongRatePct: ltrate !== null ? round4(ltrate) : null,
      cpi,
      crisisFlag
    })
    byCountry.set(iso2, list)
  }

  const out = new Map<string, JstParsedRow>()
  for (const [iso2, entries] of byCountry.entries()) {
    entries.sort((a, b) => a.year - b.year)
    for (let i = 0; i < entries.length; i += 1) {
      const cur = entries[i]
      if (!cur) continue
      const prev = i > 0 ? entries[i - 1] : undefined
      let fisherRealRatePct: number | null = null
      if (
        prev &&
        cur.year - prev.year === 1 &&
        prev.cpi !== null &&
        cur.cpi !== null &&
        prev.cpi > 0 &&
        cur.cpi > 0 &&
        cur.nominalLongRatePct !== null
      ) {
        const inflationPct = (cur.cpi / prev.cpi - 1) * 100
        fisherRealRatePct = computeFisherRealRate(cur.nominalLongRatePct, inflationPct)
      }
      out.set(countryYearKey(iso2, cur.year), {
        iso2,
        year: cur.year,
        debtPctGdp: cur.debtPctGdp,
        nominalLongRatePct: cur.nominalLongRatePct,
        cpi: cur.cpi,
        fisherRealRatePct,
        crisisFlag: cur.crisisFlag
      })
    }
  }
  return out
}

/**
 * Parses Maddison Project Database 2023 XLSX (`Full data` sheet), keeping strictly
 * constant 2011 Int-$ PPP (`1870–2022`) for the 30-economy country spine.
 */
export const parseMaddisonXlsx = (bytes: Uint8Array): Map<string, number> => {
  const wb = parseXlsxWorkbook(bytes)
  const sheetRows = wb.get('Full data') ?? wb.values().next().value ?? []
  const out = new Map<string, number>()

  for (const row of sheetRows) {
    const iso3Raw = (getCellInsensitive(row, ['countrycode', 'iso', 'wbcode']) ?? '').trim().toUpperCase()
    const iso2 = ISO3_TO_ISO2_30[iso3Raw]
    if (!iso2) continue
    const yearNum = parseFiniteNumber(getCellInsensitive(row, ['year']))
    if (yearNum === null) continue
    const year = Math.trunc(yearNum)
    if (year < SOVEREIGN_MACRO_MIN_YEAR || year > MADDISON_MAX_YEAR) continue
    const gdppc = parseFiniteNumber(getCellInsensitive(row, ['gdppc']))
    if (gdppc === null || gdppc <= 0) continue
    out.set(countryYearKey(iso2, year), round4(gdppc))
  }
  return out
}

/**
 * Parses IMF DataMapper REST API v1 JSON payload, filtering strictly to the 30 economies
 * and `1870 <= year <= maxYear` (blocking `2027–2031` WEO/FM forecast leakage).
 */
export const parseImfDataMapperJson = (
  jsonText: string,
  indicator: string,
  maxYear: number = SOVEREIGN_MACRO_MAX_YEAR
): ImfSeriesParseResult => {
  const parsed = JSON.parse(jsonText) as {
    readonly values?: Readonly<
      Record<string, Readonly<Record<string, Readonly<Record<string, number | string | null>>>>>
    >
  }
  const byCountry = parsed.values?.[indicator] ?? {}
  const values = new Map<string, number>()
  let excludedForecastCount = 0

  for (const [iso3, series] of Object.entries(byCountry)) {
    const iso2 = ISO3_TO_ISO2_30[iso3.trim().toUpperCase()]
    if (!iso2 || !series) continue
    for (const [yearStr, rawVal] of Object.entries(series)) {
      const year = Number.parseInt(yearStr, 10)
      if (!Number.isFinite(year) || String(year) !== yearStr.trim()) continue
      if (year > maxYear) {
        if (rawVal !== null && rawVal !== undefined && String(rawVal).trim().length > 0) {
          excludedForecastCount += 1
        }
        continue
      }
      if (year < SOVEREIGN_MACRO_MIN_YEAR) continue
      const num = typeof rawVal === 'number' ? rawVal : parseFiniteNumber(String(rawVal ?? ''))
      if (num === null || !Number.isFinite(num)) continue
      values.set(countryYearKey(iso2, year), round4(num))
    }
  }
  return { values, excludedForecastCount }
}

/**
 * Parses FRED CSV (`observation_date` or `DATE` header) into calendar-year arithmetic means,
 * skipping `.` missing sentinels and non-finite entries.
 */
export const parseFredAnnualSeries = (csvText: string, minYear = 2025, maxYear = 2026): Map<number, number> => {
  const rows = parseCsvObjects(csvText)
  const buckets = new Map<number, number[]>()

  for (const row of rows) {
    const dateRaw = (row.observation_date ?? row.DATE ?? '').trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateRaw)) continue
    const year = Number.parseInt(dateRaw.slice(0, 4), 10)
    if (year < minYear || year > maxYear) continue
    const keys = Object.keys(row)
    const valueKey = keys.find((k) => k !== 'observation_date' && k !== 'DATE')
    if (!valueKey) continue
    const val = parseFiniteNumber(row[valueKey])
    if (val === null) continue
    const arr = buckets.get(year) ?? []
    arr.push(val)
    buckets.set(year, arr)
  }

  const out = new Map<number, number>()
  for (const [year, vals] of buckets.entries()) {
    if (vals.length === 0) continue
    const mean = vals.reduce((acc, v) => acc + v, 0) / vals.length
    out.set(year, round4(mean))
  }
  return out
}

const pickPrimarySource = (
  debtTag: SovereignMacroFiscal['debt_source_tag'],
  contributors: ReadonlySet<string>
): string => {
  if (debtTag !== null) {
    const debtSource = DEBT_TAG_TO_SOURCE[debtTag]
    if (contributors.has(debtSource)) return debtSource
  }
  for (const candidate of SOURCE_PRIORITY) {
    if (contributors.has(candidate)) return candidate
  }
  return SRC_P701_IMF_WEO
}

/**
 * Composes the zero-splice `30`-economy × `1870–2026` sovereign macro panel enforcing:
 * - Constant 2011 Int-$ PPP (`<= 2022` only; null in `2023–2026`)
 * - Gross FPP interest (`<= 2024` only) vs. signed net FM interest (`1990–2026`)
 * - Explicit `debt_source_tag` and `real_rate_basis` provenance
 * - `crisis_series_covered` strictly on 18 JST economies `1870–2020`
 * - Honest `null` real yield for China and non-FRED expansion economies in `2025–2026`
 */
export const composeSovereignMacroPanel = (inputs: SovereignMacroComposeInputs): SovereignMacroComposeResult => {
  const rows: SovereignMacroFiscal[] = []
  let emptyCountryYearsSkipped = 0
  let cnFred10yUnavailableYears = 0

  for (const iso2 of ALL_30_ISO2) {
    for (let year = SOVEREIGN_MACRO_MIN_YEAR; year <= SOVEREIGN_MACRO_MAX_YEAR; year += 1) {
      const key = countryYearKey(iso2, year)
      const contributors = new Set<string>()
      const jst = year <= JST_MAX_YEAR ? inputs.jstRows.get(key) : undefined

      // 1. Real GDP per capita PPP (Maddison 2023 constant 2011 Int-$ PPP, <= 2022 only)
      const maddisonVal = year <= MADDISON_MAX_YEAR ? (inputs.maddisonGdpPc.get(key) ?? null) : null
      const gdpPerCapitaPpp = maddisonVal !== null && maddisonVal > 0 ? maddisonVal : null
      const gdpPppBasis: SovereignMacroFiscal['gdp_ppp_basis'] =
        gdpPerCapitaPpp !== null ? 'maddison_2011_int_usd' : null
      if (gdpPerCapitaPpp !== null) contributors.add(SRC_P701_MADDISON)

      // 2. Public debt % GDP with deterministic non-silent precedence
      let publicDebtPctGdp: number | null = null
      let debtSourceTag: SovereignMacroFiscal['debt_source_tag'] = null
      if (year <= JST_MAX_YEAR) {
        if (jst?.debtPctGdp !== null && jst?.debtPctGdp !== undefined) {
          publicDebtPctGdp = jst.debtPctGdp
          debtSourceTag = 'jst_r6'
          contributors.add(SRC_P701_JST)
        } else if (inputs.fppDebt.has(key)) {
          const v = inputs.fppDebt.get(key) ?? null
          if (v !== null && v >= 0) {
            publicDebtPctGdp = v
            debtSourceTag = 'imf_fpp'
            contributors.add(SRC_P701_IMF_FPP)
          }
        } else if (inputs.gddDebt.has(key)) {
          const v = inputs.gddDebt.get(key) ?? null
          if (v !== null && v >= 0) {
            publicDebtPctGdp = v
            debtSourceTag = 'imf_gdd'
            contributors.add(SRC_P701_IMF_GDD)
          }
        } else if (inputs.weoDebt.has(key)) {
          const v = inputs.weoDebt.get(key) ?? null
          if (v !== null && v >= 0) {
            publicDebtPctGdp = v
            debtSourceTag = 'imf_weo_oct2026'
            contributors.add(SRC_P701_IMF_WEO)
          }
        }
      } else if (year <= FPP_MAX_YEAR) {
        const fppVal = inputs.fppDebt.get(key) ?? null
        const gddVal = inputs.gddDebt.get(key) ?? null
        const weoVal = inputs.weoDebt.get(key) ?? null
        if (fppVal !== null && fppVal >= 0) {
          publicDebtPctGdp = fppVal
          debtSourceTag = 'imf_fpp'
          contributors.add(SRC_P701_IMF_FPP)
        } else if (gddVal !== null && gddVal >= 0) {
          publicDebtPctGdp = gddVal
          debtSourceTag = 'imf_gdd'
          contributors.add(SRC_P701_IMF_GDD)
        } else if (weoVal !== null && weoVal >= 0) {
          publicDebtPctGdp = weoVal
          debtSourceTag = 'imf_weo_oct2026'
          contributors.add(SRC_P701_IMF_WEO)
        }
      } else {
        const weoVal = inputs.weoDebt.get(key) ?? null
        if (weoVal !== null && weoVal >= 0) {
          publicDebtPctGdp = weoVal
          debtSourceTag = 'imf_weo_oct2026'
          contributors.add(SRC_P701_IMF_WEO)
        }
      }

      // 3. Gross interest paid % GDP (strictly FPP ie, <= 2024 only, nonnegative)
      let interestPaymentsPctGdp: number | null = null
      let interestBasis: SovereignMacroFiscal['interest_basis'] = null
      if (year <= FPP_MAX_YEAR) {
        const rawIe = inputs.fppIe.get(key) ?? null
        if (rawIe !== null && rawIe >= 0) {
          interestPaymentsPctGdp = rawIe
          interestBasis = 'gross_interest_paid_fpp'
          contributors.add(SRC_P701_IMF_FPP)
        }
      }

      // 4. Signed net interest % GDP (strictly FM GGXONLB - GGXCNL, 1990-2026, preserving negative values)
      let netInterestPctGdp: number | null = null
      if (year >= FM_MIN_YEAR) {
        const fmPb = inputs.fmPrimaryBalance.get(key)
        const fmOb = inputs.fmOverallBalance.get(key)
        if (fmPb !== undefined && fmOb !== undefined) {
          netInterestPctGdp = round4(fmPb - fmOb)
          contributors.add(SRC_P701_IMF_FM)
        }
      }

      // 5. Primary balance % GDP
      let primaryBalancePctGdp: number | null = null
      if (year <= FPP_MAX_YEAR && inputs.fppPb.has(key)) {
        primaryBalancePctGdp = inputs.fppPb.get(key) ?? null
        if (primaryBalancePctGdp !== null) contributors.add(SRC_P701_IMF_FPP)
      } else if (year >= FM_MIN_YEAR && inputs.fmPrimaryBalance.has(key)) {
        primaryBalancePctGdp = inputs.fmPrimaryBalance.get(key) ?? null
        if (primaryBalancePctGdp !== null) contributors.add(SRC_P701_IMF_FM)
      }

      // 6. Real GDP growth %
      let realGdpGrowthPct: number | null = null
      if (year <= FPP_MAX_YEAR && inputs.fppRgc.has(key)) {
        realGdpGrowthPct = inputs.fppRgc.get(key) ?? null
        if (realGdpGrowthPct !== null) contributors.add(SRC_P701_IMF_FPP)
      } else if (inputs.weoRgc.has(key)) {
        realGdpGrowthPct = inputs.weoRgc.get(key) ?? null
        if (realGdpGrowthPct !== null) contributors.add(SRC_P701_IMF_WEO)
      }

      // 7. Real long-term sovereign yield %
      let realLongRatePct: number | null = null
      let realRateBasis: SovereignMacroFiscal['real_rate_basis'] = null
      if (year <= FPP_MAX_YEAR) {
        const fppReal = inputs.fppRltir.get(key) ?? null
        if (fppReal !== null) {
          realLongRatePct = fppReal
          realRateBasis = 'imf_fpp_rltir'
          contributors.add(SRC_P701_IMF_FPP)
        } else if (jst?.fisherRealRatePct !== null && jst?.fisherRealRatePct !== undefined) {
          realLongRatePct = jst.fisherRealRatePct
          realRateBasis = 'jst_fisher_ltrate_cpi'
          contributors.add(SRC_P701_JST)
        }
      } else {
        const fredSeries = inputs.fred10yByIso2.get(iso2)
        const nominal10y = fredSeries?.get(year) ?? null
        const cpiPct = inputs.weoCpi.get(key) ?? null
        if (iso2 === 'CN' && nominal10y === null) {
          cnFred10yUnavailableYears += 1
        }
        if (nominal10y !== null && cpiPct !== null) {
          const fisher = computeFisherRealRate(nominal10y, cpiPct)
          if (fisher !== null) {
            realLongRatePct = fisher
            realRateBasis = 'fred_oecd_10y_weo_cpi_fisher'
            contributors.add(iso2 === 'US' ? SRC_P701_FRED_US_10Y : SRC_P701_FRED_OECD_IN_10Y)
            contributors.add(SRC_P701_IMF_WEO)
          }
        }
      }

      // 8. Financial crisis coverage (strictly JST 18 economies 1870-2020)
      const crisisSeriesCovered = JST_18_ISO2.has(iso2) && year >= SOVEREIGN_MACRO_MIN_YEAR && year <= JST_MAX_YEAR
      const financialCrisisFlag = crisisSeriesCovered ? Boolean(jst?.crisisFlag) : false
      if (crisisSeriesCovered && jst !== undefined) {
        contributors.add(SRC_P701_JST)
      }

      const hasAnyQuant =
        gdpPerCapitaPpp !== null ||
        publicDebtPctGdp !== null ||
        interestPaymentsPctGdp !== null ||
        netInterestPctGdp !== null ||
        primaryBalancePctGdp !== null ||
        realLongRatePct !== null ||
        realGdpGrowthPct !== null

      if (!hasAnyQuant) {
        emptyCountryYearsSkipped += 1
        continue
      }

      const sourceId = pickPrimarySource(debtSourceTag, contributors)
      const secondarySourceIds = [...contributors].filter((id) => id !== sourceId).sort()

      rows.push({
        record_id: `sov-${iso2.toLowerCase()}-${year}`,
        country_iso2: iso2,
        year,
        gdp_per_capita_ppp: gdpPerCapitaPpp,
        public_debt_pct_gdp: publicDebtPctGdp,
        interest_payments_pct_gdp: interestPaymentsPctGdp,
        real_long_rate_pct: realLongRatePct,
        financial_crisis_flag: financialCrisisFlag,
        source_id: sourceId,
        primary_balance_pct_gdp: primaryBalancePctGdp,
        net_interest_pct_gdp: netInterestPctGdp,
        real_gdp_growth_pct: realGdpGrowthPct,
        observation_kind: year >= 2025 ? 'preliminary_or_weo_estimate' : 'historical_actual',
        gdp_ppp_basis: gdpPppBasis,
        debt_source_tag: debtSourceTag,
        interest_basis: interestBasis,
        real_rate_basis: realRateBasis,
        crisis_series_covered: crisisSeriesCovered,
        secondary_source_ids: secondarySourceIds
      })
    }
  }

  return {
    rows,
    emptyCountryYearsSkipped,
    cnFred10yUnavailableYears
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
  storage_mode: 'metadata_only',
  content_sha256: params.sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

export const jstMaddisonImfAdapter: SyncAdapter = {
  id: PROVIDER_JST_MADDISON_IMF,
  providerId: 'jst-macrohistory',
  description:
    'Zero-auth 5-stream sovereign macro panel (1870–2026, 30 economies): JST R6 XLSX, Maddison 2023 XLSX, IMF FPP/GDD/WEO/FM DataMapper APIs, and FRED 10Y yields',
  ring: '3',
  paperId: 'paper_4',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    // 1. JST Macrohistory R6 XLSX (18 economies, 1870–2020)
    const jstRes = await ctx.http.fetch({
      providerId: PROVIDER_JST_MADDISON_IMF,
      url: JST_R6_XLSX_URL,
      slug: 'jst-dataset-r6',
      extension: 'xlsx',
      timeoutMs: 90_000,
      signal: ctx.signal
    })
    const jstRows = parseJstXlsx(jstRes.bytes)

    // 2. Maddison Project Database 2023 XLSX via Dataverse (GET only; S3 redirect returns 403 on HEAD)
    const maddisonRes = await ctx.http.fetch({
      providerId: PROVIDER_JST_MADDISON_IMF,
      url: MADDISON_2023_XLSX_URL,
      slug: 'maddison-mpd-2023',
      extension: 'xlsx',
      timeoutMs: 90_000,
      signal: ctx.signal
    })
    const maddisonGdpPc = parseMaddisonXlsx(maddisonRes.bytes)

    // 3. IMF DataMapper API v1 — FPP (Dec 2025), GDD (Sep 2025), WEO (Oct 2026), FM (Oct 2026)
    let totalExcludedForecasts = 0
    const fetchImf = async (indicator: string, maxYear: number) => {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_JST_MADDISON_IMF,
        url: `${IMF_DATAMAPPER_BASE_URL}/${indicator}`,
        slug: `imf-${indicator.toLowerCase()}`,
        extension: 'json',
        timeoutMs: 45_000,
        signal: ctx.signal
      })
      const parsed = parseImfDataMapperJson(res.text(), indicator, maxYear)
      totalExcludedForecasts += parsed.excludedForecastCount
      return { res, parsed }
    }

    const fppIe = await fetchImf('ie', FPP_MAX_YEAR)
    const fppRltir = await fetchImf('rltir', FPP_MAX_YEAR)
    const fppDebt = await fetchImf('d', FPP_MAX_YEAR)
    const fppPb = await fetchImf('pb', FPP_MAX_YEAR)
    const fppRgc = await fetchImf('rgc', FPP_MAX_YEAR)

    const gddDebt = await fetchImf('GG_DEBT_GDP', GDD_MAX_YEAR)

    const weoDebt = await fetchImf('GGXWDG_NGDP', SOVEREIGN_MACRO_MAX_YEAR)
    const weoRgc = await fetchImf('NGDP_RPCH', SOVEREIGN_MACRO_MAX_YEAR)
    const weoCpi = await fetchImf('PCPIPCH', SOVEREIGN_MACRO_MAX_YEAR)

    const fmPrimary = await fetchImf('GGXONLB_G01_GDP_PT', SOVEREIGN_MACRO_MAX_YEAR)
    const fmOverall = await fetchImf('GGXCNL_G01_GDP_PT', SOVEREIGN_MACRO_MAX_YEAR)

    // 4. FRED 10Y sovereign yields (2025–2026 Fisher deflation); CN skipped (IRLTLT01CNM156N HTTP 404)
    const fred10yByIso2 = new Map<string, Map<number, number>>()
    let fredUs10yRes: Awaited<ReturnType<SyncContext['http']['fetch']>> | null = null
    let fredDe10yRes: Awaited<ReturnType<SyncContext['http']['fetch']>> | null = null

    for (const [iso2, seriesId] of Object.entries(FRED_10Y_SERIES_BY_ISO2)) {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_JST_MADDISON_IMF,
        url: `${FRED_CSV_BASE_URL}${seriesId}`,
        slug: `fred-${seriesId.toLowerCase()}`,
        extension: 'csv',
        timeoutMs: 30_000,
        signal: ctx.signal
      })
      if (iso2 === 'US') fredUs10yRes = res
      if (iso2 === 'DE') fredDe10yRes = res
      fred10yByIso2.set(iso2, parseFredAnnualSeries(res.text(), 2025, SOVEREIGN_MACRO_MAX_YEAR))
    }

    // 5. FRED US fiscal triangulation series (cached for dossier cross-check & SHA provenance)
    let fredFiscalRes: Awaited<ReturnType<SyncContext['http']['fetch']>> | null = null
    for (const seriesId of FRED_US_TRIANGULATION_SERIES) {
      const res = await ctx.http.fetch({
        providerId: PROVIDER_JST_MADDISON_IMF,
        url: `${FRED_CSV_BASE_URL}${seriesId}`,
        slug: `fred-${seriesId.toLowerCase()}`,
        extension: 'csv',
        timeoutMs: 30_000,
        signal: ctx.signal
      })
      if (seriesId === 'FYOIGDA188S') fredFiscalRes = res
    }

    const composed = composeSovereignMacroPanel({
      jstRows,
      maddisonGdpPc,
      fppIe: fppIe.parsed.values,
      fppRltir: fppRltir.parsed.values,
      fppDebt: fppDebt.parsed.values,
      fppPb: fppPb.parsed.values,
      fppRgc: fppRgc.parsed.values,
      gddDebt: gddDebt.parsed.values,
      weoDebt: weoDebt.parsed.values,
      weoRgc: weoRgc.parsed.values,
      weoCpi: weoCpi.parsed.values,
      fmPrimaryBalance: fmPrimary.parsed.values,
      fmOverallBalance: fmOverall.parsed.values,
      fred10yByIso2
    })

    if (!fredUs10yRes || !fredDe10yRes || !fredFiscalRes) {
      throw new Error('Missing expected FRED anchor responses for src-p701-* provenance')
    }

    const sources: PrimarySource[] = [
      makeMetadataSource({
        sourceId: SRC_P701_JST,
        title: 'Jorda-Schularick-Taylor Macrohistory Database (Release 6, 1870-2020, 18 Countries)',
        authorsOrOrg: 'Oscar Jorda, Moritz Schularick & Alan M. Taylor',
        publishedAt: '2022-07-01',
        capturedAt: jstRes.fetchedAt,
        canonicalUrl: JST_R6_XLSX_URL,
        licenseSpdx: 'Academic-Open',
        sha256: jstRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_MADDISON,
        title: 'Maddison Project Database 2023 (Constant 2011 Int-$ PPP GDP per Capita)',
        authorsOrOrg: 'Jutta Bolt & Jan Luiten van Zanden (University of Groningen GGDC)',
        publishedAt: '2024-04-29',
        capturedAt: maddisonRes.fetchedAt,
        canonicalUrl: MADDISON_2023_XLSX_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: maddisonRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_IMF_FPP,
        title:
          'IMF Public Finances in Modern History (FPP, December 2025) — Gross Interest, Real Long Yield, Debt & Primary Balance',
        authorsOrOrg: 'International Monetary Fund (Fiscal Affairs Department)',
        publishedAt: '2025-12-01',
        capturedAt: fppIe.res.fetchedAt,
        canonicalUrl: `${IMF_DATAMAPPER_BASE_URL}/ie`,
        licenseSpdx: 'IMF-Open-Data',
        sha256: fppIe.res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_IMF_GDD,
        title: 'IMF Global Debt Database (GDD, September 2025) — General Government Debt (% GDP)',
        authorsOrOrg: 'International Monetary Fund',
        publishedAt: '2025-09-01',
        capturedAt: gddDebt.res.fetchedAt,
        canonicalUrl: `${IMF_DATAMAPPER_BASE_URL}/GG_DEBT_GDP`,
        licenseSpdx: 'IMF-Open-Data',
        sha256: gddDebt.res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_IMF_WEO,
        title: 'IMF World Economic Outlook DataMapper API (October 2026) — GGXWDG_NGDP, NGDP_RPCH, PCPIPCH (<= 2026)',
        authorsOrOrg: 'International Monetary Fund',
        publishedAt: '2026-10-13',
        capturedAt: weoDebt.res.fetchedAt,
        canonicalUrl: `${IMF_DATAMAPPER_BASE_URL}/GGXWDG_NGDP`,
        licenseSpdx: 'IMF-Open-Data',
        sha256: weoDebt.res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_IMF_FM,
        title: 'IMF Fiscal Monitor DataMapper API (October 2026) — Primary & Overall Balances / Net Interest (<= 2026)',
        authorsOrOrg: 'International Monetary Fund',
        publishedAt: '2026-10-13',
        capturedAt: fmPrimary.res.fetchedAt,
        canonicalUrl: `${IMF_DATAMAPPER_BASE_URL}/GGXONLB_G01_GDP_PT`,
        licenseSpdx: 'IMF-Open-Data',
        sha256: fmPrimary.res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_FRED_US_10Y,
        title: 'FRED GS10 — Market Yield on U.S. Treasury Securities at 10-Year Constant Maturity',
        authorsOrOrg: 'Board of Governors of the Federal Reserve System (via FRED)',
        publishedAt: '2026-12-01',
        capturedAt: fredUs10yRes.fetchedAt,
        canonicalUrl: `${FRED_CSV_BASE_URL}GS10`,
        licenseSpdx: 'Public-Domain',
        sha256: fredUs10yRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_FRED_OECD_IN_10Y,
        title: 'FRED OECD & India 10-Year Sovereign Bond Yields (20 OECD IRLTLT01*M156N + INDIRLTLT01STM; DE Anchor)',
        authorsOrOrg: 'OECD / Reserve Bank of India (via Federal Reserve Bank of St. Louis FRED)',
        publishedAt: '2026-12-01',
        capturedAt: fredDe10yRes.fetchedAt,
        canonicalUrl: `${FRED_CSV_BASE_URL}IRLTLT01DEM156N`,
        licenseSpdx: 'OECD-Open-Data',
        sha256: fredDe10yRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P701_FRED_US_FISCAL,
        title: 'FRED US Fiscal Triangulation Bundle (FYOIGDA188S Gross Federal Interest, GFDEGDQ188S, DFII10)',
        authorsOrOrg: 'U.S. OMB / Treasury / Federal Reserve Bank of St. Louis (FRED)',
        publishedAt: '2026-12-01',
        capturedAt: fredFiscalRes.fetchedAt,
        canonicalUrl: `${FRED_CSV_BASE_URL}FYOIGDA188S`,
        licenseSpdx: 'Public-Domain',
        sha256: fredFiscalRes.sha256
      })
    ]

    const identified = composed.rows.length + composed.emptyCountryYearsSkipped + totalExcludedForecasts
    ctx.prisma.recordIdentified(identified)
    ctx.prisma.recordScreened(identified)
    if (totalExcludedForecasts > 0) {
      ctx.prisma.recordExcluded('out_of_timeframe', totalExcludedForecasts)
    }
    if (composed.emptyCountryYearsSkipped > 0) {
      ctx.prisma.recordExcluded('no_non_null_series', composed.emptyCountryYearsSkipped)
    }
    ctx.prisma.recordIncluded(composed.rows.length)

    return {
      tables: {
        sovereign_macro: composed.rows,
        sources
      },
      databasesQueried: ['jst-macrohistory', 'maddison-project', 'imf-global-debt', 'fred-bls'],
      searchQueryExact: `adapter:jst-maddison-imf;countries=30;years=1870-2026;forecast_cells_excluded=${totalExcludedForecasts};empty_cy_skipped=${composed.emptyCountryYearsSkipped};cn_fred_10y_http404_null_years=${composed.cnFred10yUnavailableYears};in_fred_10y=INDIRLTLT01STM`
    }
  }
}
