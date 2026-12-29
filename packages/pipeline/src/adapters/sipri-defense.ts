import type { DefenseGeopoliticsRecord, PrimarySource } from '@ai-research/schema'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { parseXlsxSheetGrids } from '../xlsx.ts'

export const PROVIDER_SIPRI_DEFENSE = 'sipri-defense'

export const DEFENSE_MIN_YEAR = 1949
export const DEFENSE_MAX_YEAR = 2026
export const SIPRI_MAX_YEAR = 2025
export const RU_START_YEAR = 1992
export const AE_SIPRI_END_YEAR = 2014

export const SRC_P703_SIPRI_XLSX = 'src-p703-sipri-milex-v1-2-xlsx'
export const SRC_P703_SIPRI_TRENDS = 'src-p703-sipri-trends-2025'
export const SRC_P703_WB_USD = 'src-p703-wb-milex-usd'
export const SRC_P703_WB_GDP = 'src-p703-wb-milex-gdp'
export const SRC_P703_FRED_FDEFX = 'src-p703-fred-fdefx'
export const SRC_P703_USASPENDING_097 = 'src-p703-usaspending-dod-097'
export const SRC_P703_DARPA_ABOUT = 'src-p703-darpa-about-budgets'
export const SRC_P703_CRS_R45178 = 'src-p703-crs-r45178-ai-natsec'
export const SRC_P703_NATO_HAGUE = 'src-p703-nato-hague-2025'
export const SRC_P703_EC_AI_FACTORIES = 'src-p703-ec-ai-factories-2026'
export const SRC_P703_UK_COMPUTE = 'src-p703-uk-compute-roadmap-2025'
export const SRC_P703_INDIAAI_COMPUTE = 'src-p703-indiaai-compute-capacity'
export const SRC_P703_WIKI_INDIAAI = 'src-p703-wiki-indiaai-mission'
export const SRC_P703_WIKI_MGX = 'src-p703-wiki-mgx-2024'
export const SRC_P703_DEFENSESCOOP_FY26 = 'src-p703-defensescoop-fy26-autonomy'
export const SRC_P703_DOD_FY26_OVERVIEW = 'src-p703-dod-fy2026-budget-overview'

export const SRC_P7W1_PIF_HUMAIN_2025 = 'src-p7w1-pif-humain-launch-2025'
export const SRC_P7W1_PIF_ARAMCO_HUMAIN_2026 = 'src-p7w1-pif-aramco-humain-2026'
export const SRC_P7W1_ISED_CANADA_AI = 'src-p7w1-ised-canada-ai-compute-2024'

export const PIF_HUMAIN_2025_URL =
  'https://www.pif.gov.sa/en/news-and-insights/press-releases/2025/hrh-crown-prince-launches-humain-as-global-ai-powerhouse/'
export const PIF_ARAMCO_HUMAIN_2026_URL =
  'https://www.pif.gov.sa/en/news-and-insights/press-releases/2026/pif-and-aramco-close-humain-transaction-to-accelerate-humain-global-growth/'
export const ISED_CANADA_AI_URL = 'https://ised-isde.canada.ca/site/ised/en/canadian-sovereign-ai-compute-strategy'

export const P7W1_DEFENSE_SOURCE_IDS: readonly string[] = [
  SRC_P7W1_PIF_HUMAIN_2025,
  SRC_P7W1_PIF_ARAMCO_HUMAIN_2026,
  SRC_P7W1_ISED_CANADA_AI
]

export const SIPRI_XLSX_URL = 'https://www.sipri.org/sites/default/files/SIPRI-Milex-data-1949-2025_v1.2.xlsx'
export const SIPRI_TRENDS_URL =
  'https://www.sipri.org/publications/2026/sipri-fact-sheets/trends-world-military-expenditure-2025'
export const WB_MILEX_USD_URL =
  'https://api.worldbank.org/v2/country/USA;CHN;RUS;IND;DEU;GBR;FRA;JPN;KOR;SAU;ARE;ISR;UKR;POL;AUS;CAN;ITA;ESP;NLD;SWE;NOR;TUR;SGP;EUU;WLD/indicator/MS.MIL.XPND.CD?date=1960:2025&format=json&per_page=2000'
export const WB_MILEX_GDP_URL =
  'https://api.worldbank.org/v2/country/USA;CHN;RUS;IND;DEU;GBR;FRA;JPN;KOR;SAU;ARE;ISR;UKR;POL;AUS;CAN;ITA;ESP;NLD;SWE;NOR;TUR;SGP;EUU;WLD/indicator/MS.MIL.XPND.GD.ZS?date=1960:2025&format=json&per_page=2000'
export const FRED_FDEFX_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=FDEFX'
export const USASPENDING_097_URL = 'https://api.usaspending.gov/api/v2/agency/097/budgetary_resources/'
export const DARPA_ABOUT_URL = 'https://www.darpa.mil/about'
export const CRS_R45178_URL = 'https://www.everycrsreport.com/reports/R45178.html'
export const NATO_HAGUE_URL = 'https://www.nato.int/cps/en/natohq/official_texts_236705.htm'
export const EC_AI_FACTORIES_URL = 'https://digital-strategy.ec.europa.eu/en/policies/ai-factories'
export const UK_COMPUTE_URL = 'https://www.gov.uk/government/publications/uk-compute-roadmap/uk-compute-roadmap'
export const INDIAAI_COMPUTE_URL = 'https://indiaai.gov.in/hub/indiaai-compute-capacity'
export const WIKI_INDIAAI_URL = 'https://en.wikipedia.org/wiki/Artificial_intelligence_in_India'
export const WIKI_MGX_URL = 'https://en.wikipedia.org/api/rest_v1/page/summary/MGX_Fund_Management_Limited'
export const DEFENSESCOOP_FY26_URL =
  'https://defensescoop.com/2025/06/26/dod-fy26-budget-request-autonomy-unmanned-systems/'
export const DOD_FY26_OVERVIEW_URL =
  'https://comptroller.defense.gov/Portals/45/Documents/defbudget/FY2026/FY2026_Budget_Request_Overview_Book.pdf'

export const P703_ALL_SOURCE_IDS: readonly string[] = [
  SRC_P703_SIPRI_XLSX,
  SRC_P703_SIPRI_TRENDS,
  SRC_P703_WB_USD,
  SRC_P703_WB_GDP,
  SRC_P703_FRED_FDEFX,
  SRC_P703_USASPENDING_097,
  SRC_P703_DARPA_ABOUT,
  SRC_P703_CRS_R45178,
  SRC_P703_NATO_HAGUE,
  SRC_P703_EC_AI_FACTORIES,
  SRC_P703_UK_COMPUTE,
  SRC_P703_INDIAAI_COMPUTE,
  SRC_P703_WIKI_INDIAAI,
  SRC_P703_WIKI_MGX,
  SRC_P703_DEFENSESCOOP_FY26,
  SRC_P703_DOD_FY26_OVERVIEW
]

export type GeopoliticalBloc = DefenseGeopoliticsRecord['geopolitical_bloc']
export type SpendSourceTag = NonNullable<DefenseGeopoliticsRecord['spend_source_tag']>
export type AiBudgetEvidenceTier = NonNullable<DefenseGeopoliticsRecord['ai_budget_evidence_tier']>

export const SIPRI_ENTITY_MAP_24: Readonly<Record<string, string>> = {
  'United States of America': 'US',
  China: 'CN',
  Russia: 'RU',
  India: 'IN',
  Germany: 'DE',
  'United Kingdom': 'GB',
  France: 'FR',
  Japan: 'JP',
  'Korea, South': 'KR',
  'Saudi Arabia': 'SA',
  'United Arab Emirates': 'AE',
  Israel: 'IL',
  Ukraine: 'UA',
  Poland: 'PL',
  Taiwan: 'TW',
  Australia: 'AU',
  Canada: 'CA',
  Italy: 'IT',
  Spain: 'ES',
  Netherlands: 'NL',
  Sweden: 'SE',
  Norway: 'NO',
  Türkiye: 'TR',
  Singapore: 'SG'
}

export const WB_ISO3_TO_CODE: Readonly<Record<string, string>> = {
  USA: 'US',
  CHN: 'CN',
  RUS: 'RU',
  IND: 'IN',
  DEU: 'DE',
  GBR: 'GB',
  FRA: 'FR',
  JPN: 'JP',
  KOR: 'KR',
  SAU: 'SA',
  ARE: 'AE',
  ISR: 'IL',
  UKR: 'UA',
  POL: 'PL',
  AUS: 'AU',
  CAN: 'CA',
  ITA: 'IT',
  ESP: 'ES',
  NLD: 'NL',
  SWE: 'SE',
  NOR: 'NO',
  TUR: 'TR',
  SGP: 'SG',
  EUU: 'EU',
  WLD: 'GLOBAL'
}

export const GEOPOLITICAL_BLOC_BY_CODE_26: Readonly<Record<string, GeopoliticalBloc>> = {
  US: 'us_nato_allies',
  GB: 'us_nato_allies',
  FR: 'us_nato_allies',
  DE: 'us_nato_allies',
  PL: 'us_nato_allies',
  CA: 'us_nato_allies',
  IT: 'us_nato_allies',
  ES: 'us_nato_allies',
  NL: 'us_nato_allies',
  SE: 'us_nato_allies',
  NO: 'us_nato_allies',
  TR: 'us_nato_allies',
  UA: 'us_nato_allies',
  EU: 'eu_bloc',
  CN: 'china_russia_axis',
  RU: 'china_russia_axis',
  JP: 'indo_pacific_democracies',
  KR: 'indo_pacific_democracies',
  TW: 'indo_pacific_democracies',
  AU: 'indo_pacific_democracies',
  SG: 'indo_pacific_democracies',
  SA: 'gulf_sovereign_capital',
  AE: 'gulf_sovereign_capital',
  IL: 'middle_east_frontline',
  IN: 'global_south_major',
  GLOBAL: 'global_aggregate'
}

export const REQUIRED_DEFENSE_CODES_26: readonly string[] = Object.keys(GEOPOLITICAL_BLOC_BY_CODE_26).sort()

const round4 = (n: number): number => Math.round(n * 10_000) / 10_000

const entityYearKey = (code: string, year: number): string => `${code}:${year}`

/**
 * Normalizes SIPRI missing-value sentinels (`"..."`, `". ."`, Unicode ellipsis `"…"` U+2026,
 * `"xxx"`, and blank strings) to `null`; parses finite decimal and scientific-notation strings.
 */
export const parseSipriNumber = (raw: string | undefined): number | null => {
  if (raw === undefined) return null
  const trimmed = raw.trim()
  if (trimmed.length === 0) return null
  const lower = trimmed.toLowerCase()
  if (
    trimmed === '...' ||
    trimmed === '. .' ||
    trimmed === '…' ||
    lower === 'xxx' ||
    lower === 'na' ||
    lower === 'n/a'
  ) {
    return null
  }
  const normalized = trimmed.replace(/,/g, '')
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

/**
 * Parses a SIPRI country worksheet grid (`Current US$`, `Constant (2024) US$`, `Share of GDP`,
 * or `Share of Govt. spending`) strictly by Excel column index so omitted `Notes` cells never
 * shift year columns. Enforces `RU >= 1992` (zero USSR splice) and `AE <= 2014` (Footnote 98).
 */
export const parseSipriCountrySheet = (
  grid: readonly ReadonlyMap<number, string>[],
  entityMap: Readonly<Record<string, string>>,
  multiplier: number
): {
  readonly values: Map<string, number>
  readonly excludedUssrRuPre1992: number
  readonly excludedAePost2014: number
} => {
  const values = new Map<string, number>()
  let excludedUssrRuPre1992 = 0
  let excludedAePost2014 = 0

  let headerRowIdx = -1
  const yearByCol = new Map<number, number>()
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r]
    if (!row) continue
    if (row.get(0)?.trim() === 'Country') {
      headerRowIdx = r
      for (const [colIdx, label] of row.entries()) {
        if (/^\d{4}$/.test(label)) {
          const year = Number(label)
          if (year >= DEFENSE_MIN_YEAR && year <= SIPRI_MAX_YEAR) {
            yearByCol.set(colIdx, year)
          }
        }
      }
      break
    }
  }
  if (headerRowIdx === -1 || yearByCol.size === 0) {
    throw new Error('SIPRI country sheet missing "Country" header row or 4-digit year columns')
  }

  for (let r = headerRowIdx + 1; r < grid.length; r += 1) {
    const row = grid[r]
    if (!row) continue
    const label = row.get(0)?.trim() ?? ''
    if (label.length === 0) continue
    if (label === 'USSR') {
      for (const colIdx of yearByCol.keys()) {
        if (parseSipriNumber(row.get(colIdx)) !== null) excludedUssrRuPre1992 += 1
      }
      continue
    }
    const iso2 = entityMap[label]
    if (!iso2) continue

    for (const [colIdx, year] of yearByCol.entries()) {
      const parsed = parseSipriNumber(row.get(colIdx))
      if (parsed === null) continue
      if (iso2 === 'RU' && year < RU_START_YEAR) {
        excludedUssrRuPre1992 += 1
        continue
      }
      if (iso2 === 'AE' && year > AE_SIPRI_END_YEAR) {
        excludedAePost2014 += 1
        continue
      }
      values.set(entityYearKey(iso2, year), round4(parsed * multiplier))
    }
  }

  return { values, excludedUssrRuPre1992, excludedAePost2014 }
}

export interface SipriRegionalWorldTotals {
  readonly const2024UsdB: Map<number, number>
  readonly current2025UsdB: number | null
}

/**
 * Parses SIPRI `Regional totals` sheet (`US$ billions`) extracting the `World` row's
 * constant-2024 series (`1988–2025`, preserving `1991` Unicode `"…"` as omitted/null) and
 * `"2025 (current prices)"`.
 */
export const parseSipriRegionalTotals = (grid: readonly ReadonlyMap<number, string>[]): SipriRegionalWorldTotals => {
  const const2024UsdB = new Map<number, number>()
  let current2025UsdB: number | null = null

  let headerRowIdx = -1
  const yearByCol = new Map<number, number>()
  let current2025Col: number | null = null
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r]
    if (!row) continue
    if (row.get(0)?.trim() === 'Region') {
      headerRowIdx = r
      for (const [colIdx, label] of row.entries()) {
        if (/^\d{4}$/.test(label)) {
          const year = Number(label)
          if (year >= DEFENSE_MIN_YEAR && year <= SIPRI_MAX_YEAR) {
            yearByCol.set(colIdx, year)
          }
        } else if (label.toLowerCase().includes('2025') && label.toLowerCase().includes('current')) {
          current2025Col = colIdx
        }
      }
      break
    }
  }
  if (headerRowIdx === -1 || yearByCol.size === 0) {
    throw new Error('SIPRI Regional totals sheet missing "Region" header row or year columns')
  }

  for (let r = headerRowIdx + 1; r < grid.length; r += 1) {
    const row = grid[r]
    if (!row) continue
    if (row.get(0)?.trim() !== 'World') continue

    for (const [colIdx, year] of yearByCol.entries()) {
      const parsed = parseSipriNumber(row.get(colIdx))
      if (parsed === null) continue
      const2024UsdB.set(year, round4(parsed))
    }
    if (current2025Col !== null) {
      const cur2025 = parseSipriNumber(row.get(current2025Col))
      if (cur2025 !== null) current2025UsdB = round4(cur2025)
    }
    break
  }

  return { const2024UsdB, current2025UsdB }
}

/**
 * Parses World Bank v2 indicator JSON (`MS.MIL.XPND.CD` with `scaleDivisor: 1e9` -> `$B`,
 * or `MS.MIL.XPND.GD.ZS` with `scaleDivisor: 1` -> `% GDP`).
 */
export const parseWorldBankMilexJson = (jsonText: string, scaleDivisor: number): Map<string, number> => {
  const payload = JSON.parse(jsonText) as unknown
  if (!Array.isArray(payload) || payload.length < 2 || !Array.isArray(payload[1])) {
    throw new Error('Invalid World Bank indicator JSON payload: expected [metadata, rows[]]')
  }
  const out = new Map<string, number>()
  for (const item of payload[1] as readonly unknown[]) {
    if (typeof item !== 'object' || item === null) continue
    const rec = item as Readonly<Record<string, unknown>>
    const iso3 = typeof rec.countryiso3code === 'string' ? rec.countryiso3code : ''
    const code = WB_ISO3_TO_CODE[iso3]
    if (!code) continue
    const yearStr = typeof rec.date === 'string' ? rec.date : ''
    if (!/^\d{4}$/.test(yearStr)) continue
    const year = Number(yearStr)
    if (year < DEFENSE_MIN_YEAR || year > SIPRI_MAX_YEAR) continue
    if (typeof rec.value !== 'number' || !Number.isFinite(rec.value)) continue
    out.set(entityYearKey(code, year), round4(rec.value / scaleDivisor))
  }
  return out
}

interface SovereignAiOverlay {
  readonly code: string
  readonly year: number
  readonly darpaOrDefenseRdUsdB: number | null
  readonly aiAutonomyDefenseBudgetUsdB: number | null
  readonly sovereignComputeFundUsdB: number | null
  readonly sovereignComputePledgeTotalUsdB: number | null
  readonly sovereignComputeHorizonYears: number | null
  readonly evidenceTier: AiBudgetEvidenceTier
  readonly budgetScopeNotes: string
  readonly primaryOverrideSourceId?: string
  readonly secondarySourceIds: readonly string[]
}

const SOVEREIGN_AI_OVERLAYS: readonly SovereignAiOverlay[] = [
  {
    code: 'US',
    year: 2016,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: 0.6,
    sovereignComputeFundUsdB: null,
    sovereignComputePledgeTotalUsdB: null,
    sovereignComputeHorizonYears: null,
    evidenceTier: 'E2_DISCLOSED_QUALITATIVE',
    budgetScopeNotes:
      'CRS R45178 cites unclassified DoD AI investments of "just over $600 million in FY2016" (lower-bound disclosed figure excluding classified intelligence/black budgets).',
    secondarySourceIds: [SRC_P703_CRS_R45178]
  },
  {
    code: 'US',
    year: 2021,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: 2.5,
    sovereignComputeFundUsdB: null,
    sovereignComputePledgeTotalUsdB: null,
    sovereignComputeHorizonYears: null,
    evidenceTier: 'E1_DISCLOSED_EXACT',
    budgetScopeNotes:
      'CRS R45178 cites unclassified DoD AI investments reaching "$2.5 billion in FY2021 (including investments in autonomy)"; excludes classified NIP/MIP programs.',
    secondarySourceIds: [SRC_P703_CRS_R45178]
  },
  {
    code: 'US',
    year: 2026,
    darpaOrDefenseRdUsdB: 4.322,
    aiAutonomyDefenseBudgetUsdB: 13.4,
    sovereignComputeFundUsdB: null,
    sovereignComputePledgeTotalUsdB: null,
    sovereignComputeHorizonYears: null,
    evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
    budgetScopeNotes:
      'FY2026 enacted DARPA budget $4.322B (darpa.mil/about; FY2027 request is $5.039B) plus DoD FY2026 standalone autonomy/AI request $13.4B (DefenseScoop senior defense official briefing: $9.4B aerial UAVs, $1.7B maritime surface, $1.2B enabling autonomy software/integration, $0.734B underwater, $0.210B ground vehicles; excludes $3.1B counter-UAS and classified NIP/MIP programs). Official comptroller.defense.gov PDF returns Akamai WAF 403 (honest null SHA).',
    primaryOverrideSourceId: SRC_P703_DARPA_ABOUT,
    secondarySourceIds: [SRC_P703_DEFENSESCOOP_FY26, SRC_P703_DOD_FY26_OVERVIEW, SRC_P703_USASPENDING_097]
  },
  {
    code: 'EU',
    year: 2025,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: 2.16,
    sovereignComputePledgeTotalUsdB: 10.8,
    sovereignComputeHorizonYears: 5,
    evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
    budgetScopeNotes:
      'EC AI Factories policy page: up to EUR 10B EU + national public funding for up to 7 AI Gigafactories (converted at 1.08 USD/EUR = $10.8B public commitment), annualized over 5 years ($2.16B/yr). Excludes private co-investment (>= EUR 20B) and broader Feb 2025 InvestAI EUR 200B mobilization headline to prevent stock-flow inflation.',
    secondarySourceIds: [SRC_P703_EC_AI_FACTORIES, SRC_P703_NATO_HAGUE]
  },
  {
    code: 'GB',
    year: 2025,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: 0.512,
    sovereignComputePledgeTotalUsdB: 2.56,
    sovereignComputeHorizonYears: 5,
    evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
    budgetScopeNotes:
      'UK Compute Roadmap (GOV.UK): up to GBP 2B public compute commitment through 2030 (including >GBP 1B AIRR 20x expansion and up to GBP 750M Edinburgh supercomputer), converted at 1.28 USD/GBP = $2.56B over 5 years ($0.512B/yr annualized public flow). Excludes GBP 44B private UK data-centre investment.',
    secondarySourceIds: [SRC_P703_UK_COMPUTE]
  },
  {
    code: 'IN',
    year: 2025,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: 0.22,
    sovereignComputePledgeTotalUsdB: 1.1,
    sovereignComputeHorizonYears: 5,
    evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
    budgetScopeNotes:
      'IndiaAI Mission approved allocation of INR 10,371.92 crore (~US$1.1B per Wikipedia summary of Cabinet release; IndiaAI portal confirms 18,000+ subsidized GPU compute units at up to 40% reduced cost), annualized over a 5-year mission horizon ($0.22B/yr public flow). Non-defense sovereign compute subsidy.',
    secondarySourceIds: [SRC_P703_INDIAAI_COMPUTE, SRC_P703_WIKI_INDIAAI]
  },
  {
    code: 'AE',
    year: 2025,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: null,
    sovereignComputePledgeTotalUsdB: 100,
    sovereignComputeHorizonYears: 10,
    evidenceTier: 'E2_DISCLOSED_QUALITATIVE',
    budgetScopeNotes:
      'MGX Fund Management Limited (Abu Dhabi state-owned AI investment firm founded 2024) targets US$100B AUM — classified strictly as a sovereign wealth equity vehicle (pledge only, annualized public fiscal flow kept null) rather than an appropriated defense outlay. SIPRI milex omitted post-2014 per Footnote 98.',
    primaryOverrideSourceId: SRC_P703_WIKI_MGX,
    secondarySourceIds: []
  },
  {
    code: 'SA',
    year: 2026,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: null,
    sovereignComputePledgeTotalUsdB: 2.6,
    sovereignComputeHorizonYears: 5,
    evidenceTier: 'E1_DISCLOSED_EXACT',
    budgetScopeNotes:
      'PIF and Aramco closed transaction on Nov 1, 2026 (following HUMAIN launch May 12, 2025): PIF retains 51%, Aramco acquires 49% contributing approximately SAR 9.9B (US$2.6B) cash in 2026 plus AI assets toward a planned 3 GW AI data-center deployment by 2030. Classified strictly as sovereign-wealth/SOE equity capitalization (pledge only, annualized public fiscal flow kept null), matching def-ae-2025 MGX precedent.',
    primaryOverrideSourceId: SRC_P7W1_PIF_ARAMCO_HUMAIN_2026,
    secondarySourceIds: [SRC_P7W1_PIF_HUMAIN_2025]
  },
  {
    code: 'CA',
    year: 2026,
    darpaOrDefenseRdUsdB: null,
    aiAutonomyDefenseBudgetUsdB: null,
    sovereignComputeFundUsdB: 0.292,
    sovereignComputePledgeTotalUsdB: 1.46,
    sovereignComputeHorizonYears: 5,
    evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
    budgetScopeNotes:
      'ISED Canadian Sovereign AI Compute Strategy (Budget 2024; page updated 2026-11-26): CAD $2.0B over 5 years starting 2024-25 ($1.0B public supercomputing, $700M AI Compute Challenge, $300M AI Compute Access Fund; within broader CAD $2.4B AI package). Converted at 0.73 USD/CAD = US$1.46B commitment, annualized over 5 years (US$0.292B/yr public flow). Append-only 2026 overlay preserves immutable def-ca-2024 SIPRI baseline row and Pass 4az (country_iso2, year) uniqueness. US FY2022-FY2024 enacted DARPA overlays ($3.87B/$4.06B/$4.12B) omitted from def-us-2022..2024 to preserve append_only immutability on existing SIPRI rows. FR/JP/KR official pages returned HTTP 403/404 or SPA shells during W1 capture (zero WAF bypass).',
    primaryOverrideSourceId: SRC_P7W1_ISED_CANADA_AI,
    secondarySourceIds: []
  }
]

export interface DefenseComposeInputs {
  readonly sipriCurrentUsdB: ReadonlyMap<string, number>
  readonly sipriConst2024UsdB: ReadonlyMap<string, number>
  readonly sipriPctGdp: ReadonlyMap<string, number>
  readonly sipriPctGovt: ReadonlyMap<string, number>
  readonly sipriWorld: SipriRegionalWorldTotals
  readonly wbUsdB: ReadonlyMap<string, number>
  readonly wbPctGdp: ReadonlyMap<string, number>
  readonly overlays?: readonly SovereignAiOverlay[]
}

export interface DefenseComposeResult {
  readonly rows: readonly DefenseGeopoliticsRecord[]
  readonly excludedEmptyEntityYears: number
  readonly wbVsSipriWorld2025GapUsdB: number | null
  readonly wbMaxSovereignDiffUsdB: number
  readonly wbMaxSovereignDiffKey: string | null
}

/**
 * Composes the dense 26-entity (`24` sovereign + `EU` + `GLOBAL`) defense-budgets panel
 * (`1949–2026`), omitting all-null entity-years and `def-cn-2026` (reserved for `P7.04`
 * `append_only` domestic silicon / Big Fund III insertion).
 */
export const composeDefenseBudgetsPanel = (inputs: DefenseComposeInputs): DefenseComposeResult => {
  const overlays = inputs.overlays ?? SOVEREIGN_AI_OVERLAYS
  const overlayByKey = new Map<string, SovereignAiOverlay>()
  for (const ov of overlays) {
    overlayByKey.set(entityYearKey(ov.code, ov.year), ov)
  }

  let wbMaxSovereignDiffUsdB = 0
  let wbMaxSovereignDiffKey: string | null = null
  for (const [key, sipriVal] of inputs.sipriCurrentUsdB.entries()) {
    const wbVal = inputs.wbUsdB.get(key)
    if (wbVal === undefined) continue
    const diff = Math.abs(sipriVal - wbVal)
    if (diff > wbMaxSovereignDiffUsdB) {
      wbMaxSovereignDiffUsdB = diff
      wbMaxSovereignDiffKey = key
    }
  }
  const wbWld2025 = inputs.wbUsdB.get(entityYearKey('GLOBAL', 2025)) ?? null
  const wbVsSipriWorld2025GapUsdB =
    wbWld2025 !== null && inputs.sipriWorld.current2025UsdB !== null
      ? round4(wbWld2025 - inputs.sipriWorld.current2025UsdB)
      : null

  const rows: DefenseGeopoliticsRecord[] = []
  let excludedEmptyEntityYears = 0

  for (const code of REQUIRED_DEFENSE_CODES_26) {
    const bloc = GEOPOLITICAL_BLOC_BY_CODE_26[code]
    if (!bloc) continue
    for (let year = DEFENSE_MIN_YEAR; year <= DEFENSE_MAX_YEAR; year += 1) {
      if (code === 'CN' && year === 2026) continue

      const key = entityYearKey(code, year)
      const overlay = overlayByKey.get(key)

      let curUsdB: number | null = null
      let const2024UsdB: number | null = null
      let pctGdp: number | null = null
      let pctGovt: number | null = null
      let primarySourceId = SRC_P703_SIPRI_XLSX
      let spendSourceTag: SpendSourceTag | null = null
      const secondarySet = new Set<string>()

      if (code === 'GLOBAL') {
        const sipriConst = inputs.sipriWorld.const2024UsdB.get(year) ?? null
        const sipriCur2025 = year === 2025 ? inputs.sipriWorld.current2025UsdB : null
        const wbCur = year <= 2024 ? (inputs.wbUsdB.get(key) ?? null) : null
        const wbGdp = year <= 2024 ? (inputs.wbPctGdp.get(key) ?? null) : null

        const2024UsdB = year === 1991 ? null : sipriConst
        curUsdB = year === 2025 ? sipriCur2025 : wbCur
        pctGdp = wbGdp

        if (sipriConst !== null || sipriCur2025 !== null) {
          primarySourceId = SRC_P703_SIPRI_XLSX
          spendSourceTag = 'sipri_v1_2_world_regional'
          if (wbCur !== null || wbGdp !== null) {
            secondarySet.add(SRC_P703_WB_USD)
            if (wbGdp !== null) secondarySet.add(SRC_P703_WB_GDP)
          }
        } else if (wbCur !== null || wbGdp !== null) {
          primarySourceId = SRC_P703_WB_USD
          spendSourceTag = 'world_bank_sipri_agg'
          if (wbGdp !== null) secondarySet.add(SRC_P703_WB_GDP)
        }
      } else if (code === 'EU') {
        curUsdB = inputs.wbUsdB.get(key) ?? null
        pctGdp = inputs.wbPctGdp.get(key) ?? null
        if (curUsdB !== null || pctGdp !== null) {
          primarySourceId = SRC_P703_WB_USD
          spendSourceTag = 'world_bank_sipri_agg'
          if (pctGdp !== null) secondarySet.add(SRC_P703_WB_GDP)
        }
      } else {
        const ruBlocked = code === 'RU' && year < RU_START_YEAR
        const aeBlocked = code === 'AE' && year > AE_SIPRI_END_YEAR
        if (!ruBlocked && !aeBlocked && year <= SIPRI_MAX_YEAR) {
          curUsdB = inputs.sipriCurrentUsdB.get(key) ?? null
          const2024UsdB = inputs.sipriConst2024UsdB.get(key) ?? null
          pctGdp = inputs.sipriPctGdp.get(key) ?? null
          pctGovt = inputs.sipriPctGovt.get(key) ?? null
          if (curUsdB !== null || const2024UsdB !== null || pctGdp !== null || pctGovt !== null) {
            primarySourceId = SRC_P703_SIPRI_XLSX
            spendSourceTag = 'sipri_v1_2_country'
          }
        }
      }

      const darpaUsdB = overlay?.darpaOrDefenseRdUsdB ?? null
      const aiAutonomyUsdB = overlay?.aiAutonomyDefenseBudgetUsdB ?? null
      const computeFundUsdB = overlay?.sovereignComputeFundUsdB ?? null
      const pledgeUsdB = overlay?.sovereignComputePledgeTotalUsdB ?? null
      const horizonYears = overlay?.sovereignComputeHorizonYears ?? null

      if (overlay) {
        if (overlay.primaryOverrideSourceId && spendSourceTag === null) {
          primarySourceId = overlay.primaryOverrideSourceId
          spendSourceTag = 'national_sovereign_budget_only'
        } else if (spendSourceTag === null) {
          spendSourceTag = 'national_sovereign_budget_only'
        }
        for (const sid of overlay.secondarySourceIds) secondarySet.add(sid)
      }
      // Never mutate immutable canonical def-us-2026 row (append-only policy).

      const hasAnyMetric =
        curUsdB !== null ||
        const2024UsdB !== null ||
        pctGdp !== null ||
        pctGovt !== null ||
        darpaUsdB !== null ||
        aiAutonomyUsdB !== null ||
        computeFundUsdB !== null ||
        pledgeUsdB !== null
      if (!hasAnyMetric) {
        excludedEmptyEntityYears += 1
        continue
      }

      if (
        computeFundUsdB !== null &&
        pledgeUsdB !== null &&
        horizonYears !== null &&
        computeFundUsdB > pledgeUsdB / horizonYears + 0.5
      ) {
        throw new Error(
          `Annualized flow violation on ${code}:${year}: ${computeFundUsdB} > ${pledgeUsdB}/${horizonYears} + 0.5`
        )
      }

      secondarySet.delete(primarySourceId)

      rows.push({
        record_id: `def-${code.toLowerCase()}-${year}`,
        country_iso2: code as DefenseGeopoliticsRecord['country_iso2'],
        year,
        military_spend_usd_b: curUsdB,
        military_spend_pct_gdp: pctGdp,
        ai_autonomy_defense_budget_usd_b: aiAutonomyUsdB,
        sovereign_compute_fund_usd_b: computeFundUsdB,
        source_id: primarySourceId,
        military_spend_const_2024_usd_b: const2024UsdB,
        military_spend_pct_govt: pctGovt,
        darpa_or_defense_rd_usd_b: darpaUsdB,
        sovereign_compute_pledge_total_usd_b: pledgeUsdB,
        sovereign_compute_horizon_years: horizonYears,
        geopolitical_bloc: bloc,
        spend_source_tag: spendSourceTag,
        ai_budget_evidence_tier: overlay?.evidenceTier ?? null,
        budget_scope_notes: overlay?.budgetScopeNotes ?? null,
        secondary_source_ids: [...secondarySet].sort()
      })
    }
  }

  return {
    rows,
    excludedEmptyEntityYears,
    wbVsSipriWorld2025GapUsdB,
    wbMaxSovereignDiffUsdB: round4(wbMaxSovereignDiffUsdB),
    wbMaxSovereignDiffKey
  }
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
  readonly sha256: string | null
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
  storage_mode: 'metadata_only',
  content_sha256: params.sha256,
  local_path: null,
  citation_count: null,
  citation_velocity_per_yr: null
})

export const sipriDefenseAdapter: SyncAdapter = {
  id: PROVIDER_SIPRI_DEFENSE,
  providerId: 'sipri-milex',
  description:
    'Zero-auth defense & sovereign AI floor panel (1949–2026, 26 entities): SIPRI v1.2 multi-banner XLSX, World Bank WDI EUU/WLD triangulation, FRED FDEFX, USAspending 097, and verified official DARPA/DoD/NATO/EU/UK/India/UAE disclosures',
  ring: '3',
  paperId: 'paper_4',
  requiredEnvVars: [],
  run: async (ctx: SyncContext) => {
    const sipriRes = await ctx.http.fetch({
      providerId: 'sipri-milex',
      url: SIPRI_XLSX_URL,
      slug: 'sipri-milex-data-1949-2025-v1-2',
      extension: 'xlsx',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const grids = parseXlsxSheetGrids(sipriRes.bytes)
    const currentGrid = grids.get('Current US$')
    const constGrid = grids.get('Constant (2024) US$')
    const gdpGrid = grids.get('Share of GDP')
    const govtGrid = grids.get('Share of Govt. spending')
    const regionalGrid = grids.get('Regional totals')
    if (!currentGrid || !constGrid || !gdpGrid || !govtGrid || !regionalGrid) {
      throw new Error(`SIPRI v1.2 XLSX missing expected sheets; found: ${[...grids.keys()].join(', ')}`)
    }

    const curParsed = parseSipriCountrySheet(currentGrid, SIPRI_ENTITY_MAP_24, 0.001)
    const constParsed = parseSipriCountrySheet(constGrid, SIPRI_ENTITY_MAP_24, 0.001)
    const gdpParsed = parseSipriCountrySheet(gdpGrid, SIPRI_ENTITY_MAP_24, 100)
    const govtParsed = parseSipriCountrySheet(govtGrid, SIPRI_ENTITY_MAP_24, 100)
    const sipriWorld = parseSipriRegionalTotals(regionalGrid)

    const [
      trendsRes,
      wbUsdRes,
      wbGdpRes,
      fdefxRes,
      usaSpendRes,
      darpaRes,
      crsRes,
      natoRes,
      euRes,
      ukRes,
      indiaAiRes,
      wikiIndiaRes,
      wikiMgxRes,
      defenseScoopRes,
      pifHumain2025Res,
      pifAramcoHumain2026Res,
      isedCanadaRes
    ] = await Promise.all([
      ctx.http.fetch({
        providerId: 'sipri-milex',
        url: SIPRI_TRENDS_URL,
        slug: 'sipri-trends-world-milex-2025',
        extension: 'html',
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_MILEX_USD_URL,
        slug: 'wb-ms-mil-xpnd-cd',
        extension: 'json',
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'world-bank',
        url: WB_MILEX_GDP_URL,
        slug: 'wb-ms-mil-xpnd-gd-zs',
        extension: 'json',
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_FDEFX_URL,
        slug: 'fred-fdefx',
        extension: 'csv',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'usaspending',
        url: USASPENDING_097_URL,
        slug: 'usaspending-agency-097-budgetary-resources',
        extension: 'json',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'darpa',
        url: DARPA_ABOUT_URL,
        slug: 'darpa-about-budgets',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: CRS_R45178_URL,
        slug: 'crs-r45178-ai-natsec',
        extension: 'html',
        timeoutMs: 45_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'nato',
        url: NATO_HAGUE_URL,
        slug: 'nato-hague-summit-declaration-2025',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'ec-presscorner',
        url: EC_AI_FACTORIES_URL,
        slug: 'ec-digital-strategy-ai-factories',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'gov-uk',
        url: UK_COMPUTE_URL,
        slug: 'govuk-compute-roadmap-2025',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: INDIAAI_COMPUTE_URL,
        slug: 'indiaai-compute-capacity',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: WIKI_INDIAAI_URL,
        slug: 'wiki-artificial-intelligence-in-india',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: WIKI_MGX_URL,
        slug: 'wiki-mgx-fund-management',
        extension: 'json',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: DEFENSESCOOP_FY26_URL,
        slug: 'defensescoop-dod-fy26-autonomy',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: PIF_HUMAIN_2025_URL,
        slug: 'pif-humain-launch-2025',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: PIF_ARAMCO_HUMAIN_2026_URL,
        slug: 'pif-aramco-humain-2026',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: PROVIDER_SIPRI_DEFENSE,
        url: ISED_CANADA_AI_URL,
        slug: 'ised-canada-ai-compute-strategy',
        extension: 'html',
        timeoutMs: 30_000,
        signal: ctx.signal
      })
    ])

    const wbUsdB = parseWorldBankMilexJson(wbUsdRes.text(), 1_000_000_000)
    const wbPctGdp = parseWorldBankMilexJson(wbGdpRes.text(), 1)

    const composed = composeDefenseBudgetsPanel({
      sipriCurrentUsdB: curParsed.values,
      sipriConst2024UsdB: constParsed.values,
      sipriPctGdp: gdpParsed.values,
      sipriPctGovt: govtParsed.values,
      sipriWorld,
      wbUsdB,
      wbPctGdp
    })

    const sources: PrimarySource[] = [
      makeMetadataSource({
        sourceId: SRC_P703_SIPRI_XLSX,
        sourceKind: 'dataset',
        title: 'SIPRI Military Expenditure Database (1949-2025, v1.2 XLSX — © SIPRI 2026)',
        authorsOrOrg: 'Stockholm International Peace Research Institute (SIPRI)',
        publishedAt: '2026-04-27',
        capturedAt: sipriRes.fetchedAt,
        canonicalUrl: SIPRI_XLSX_URL,
        licenseSpdx: 'Open-Attribution',
        sha256: sipriRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_SIPRI_TRENDS,
        sourceKind: 'policy_doc',
        title: 'Trends in World Military Expenditure, 2025 — SIPRI Fact Sheet',
        authorsOrOrg: 'Stockholm International Peace Research Institute (SIPRI)',
        publishedAt: '2026-04-27',
        capturedAt: trendsRes.fetchedAt,
        canonicalUrl: SIPRI_TRENDS_URL,
        licenseSpdx: 'Open-Attribution',
        sha256: trendsRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_WB_USD,
        sourceKind: 'dataset',
        title: 'World Bank WDI MS.MIL.XPND.CD — Military Expenditure (current USD, 1960-2025, EUU/WLD + 23 Sovereign)',
        authorsOrOrg: 'World Bank (SIPRI-derived WDI)',
        publishedAt: '2026-12-16',
        capturedAt: wbUsdRes.fetchedAt,
        canonicalUrl: WB_MILEX_USD_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbUsdRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_WB_GDP,
        sourceKind: 'dataset',
        title: 'World Bank WDI MS.MIL.XPND.GD.ZS — Military Expenditure (% of GDP, 1960-2025, EUU/WLD + 23 Sovereign)',
        authorsOrOrg: 'World Bank (SIPRI-derived WDI)',
        publishedAt: '2026-12-16',
        capturedAt: wbGdpRes.fetchedAt,
        canonicalUrl: WB_MILEX_GDP_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: wbGdpRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_FRED_FDEFX,
        sourceKind: 'dataset',
        title: 'FRED FDEFX — Federal Government: National Defense Consumption Expenditures and Gross Investment (SAAR)',
        authorsOrOrg: 'U.S. Bureau of Economic Analysis via Federal Reserve Bank of St. Louis',
        publishedAt: '2026-12-23',
        capturedAt: fdefxRes.fetchedAt,
        canonicalUrl: FRED_FDEFX_URL,
        licenseSpdx: 'Public-Domain',
        sha256: fdefxRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_USASPENDING_097,
        sourceKind: 'dataset',
        title: 'USAspending Agency 097 (Department of Defense) Budgetary Resources API (FY2017-FY2027)',
        authorsOrOrg: 'U.S. Department of the Treasury — USAspending.gov',
        publishedAt: '2026-12-01',
        capturedAt: usaSpendRes.fetchedAt,
        canonicalUrl: USASPENDING_097_URL,
        licenseSpdx: 'Public-Domain',
        sha256: usaSpendRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_DARPA_ABOUT,
        sourceKind: 'policy_doc',
        title: 'About DARPA — FY2026 Enacted ($4.322B) and FY2027 Budget Request ($5.039B)',
        authorsOrOrg: 'Defense Advanced Research Projects Agency (DARPA)',
        publishedAt: '2026-06-01',
        capturedAt: darpaRes.fetchedAt,
        canonicalUrl: DARPA_ABOUT_URL,
        licenseSpdx: 'Public-Domain',
        sha256: darpaRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_CRS_R45178,
        sourceKind: 'policy_doc',
        title: 'CRS Report R45178 — Artificial Intelligence and National Security (FY2016-FY2021 DoD AI Investments)',
        authorsOrOrg: 'Congressional Research Service (via EveryCRSReport.com)',
        publishedAt: '2020-11-10',
        capturedAt: crsRes.fetchedAt,
        canonicalUrl: CRS_R45178_URL,
        licenseSpdx: 'Public-Domain',
        sha256: crsRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_NATO_HAGUE,
        sourceKind: 'policy_doc',
        title:
          'The Hague Summit Declaration (June 25, 2025) — 5% of GDP Commitment by 2035 (3.5% Core + 1.5% Resilience)',
        authorsOrOrg: 'North Atlantic Treaty Organization (NATO)',
        publishedAt: '2025-06-25',
        capturedAt: natoRes.fetchedAt,
        canonicalUrl: NATO_HAGUE_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: natoRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_EC_AI_FACTORIES,
        sourceKind: 'policy_doc',
        title: 'European Commission Digital Strategy — AI Factories & AI Gigafactories (Up to EUR 10B Public Funding)',
        authorsOrOrg: 'European Commission (DG CNECT)',
        publishedAt: '2026-03-01',
        capturedAt: euRes.fetchedAt,
        canonicalUrl: EC_AI_FACTORIES_URL,
        licenseSpdx: 'CC-BY-4.0',
        sha256: euRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_UK_COMPUTE,
        sourceKind: 'policy_doc',
        title: 'UK Compute Roadmap — Up to GBP 2B Public Compute Ecosystem Through 2030 (AIRR 20x Expansion)',
        authorsOrOrg: 'UK Department for Science, Innovation and Technology (GOV.UK)',
        publishedAt: '2025-07-17',
        capturedAt: ukRes.fetchedAt,
        canonicalUrl: UK_COMPUTE_URL,
        licenseSpdx: 'OGL-UK-3.0',
        sha256: ukRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_INDIAAI_COMPUTE,
        sourceKind: 'policy_doc',
        title: 'IndiaAI Mission — Compute Capacity Pillar (18,000+ Subsidized GPUs)',
        authorsOrOrg: 'Ministry of Electronics and Information Technology (MeitY), Government of India',
        publishedAt: '2025-01-30',
        capturedAt: indiaAiRes.fetchedAt,
        canonicalUrl: INDIAAI_COMPUTE_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: indiaAiRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_WIKI_INDIAAI,
        sourceKind: 'policy_doc',
        title: 'Artificial Intelligence in India — IndiaAI Mission INR 10,371.92 Crore (~US$1.1B) Summary',
        authorsOrOrg: 'Wikipedia Contributors (citing Cabinet press releases)',
        publishedAt: '2026-12-01',
        capturedAt: wikiIndiaRes.fetchedAt,
        canonicalUrl: WIKI_INDIAAI_URL,
        licenseSpdx: 'CC-BY-SA-4.0',
        sha256: wikiIndiaRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_WIKI_MGX,
        sourceKind: 'policy_doc',
        title: 'MGX Fund Management Limited — Abu Dhabi State AI Investment Firm ($100B AUM Target)',
        authorsOrOrg: 'Wikipedia Contributors (REST v1 Summary)',
        publishedAt: '2026-12-01',
        capturedAt: wikiMgxRes.fetchedAt,
        canonicalUrl: WIKI_MGX_URL,
        licenseSpdx: 'CC-BY-SA-4.0',
        sha256: wikiMgxRes.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P703_DEFENSESCOOP_FY26,
        sourceKind: 'policy_doc',
        title: 'DefenseScoop — DoD FY2026 Budget Request Standalone $13.4B Autonomy Line Breakdown',
        authorsOrOrg: 'DefenseScoop (Scoop News Group)',
        publishedAt: '2025-06-26',
        capturedAt: defenseScoopRes.fetchedAt,
        canonicalUrl: DEFENSESCOOP_FY26_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: defenseScoopRes.sha256
      }),
      // WAF-403 Akamai host (comptroller.defense.gov): NEVER bypassed; honest content_sha256: null.
      makeMetadataSource({
        sourceId: SRC_P703_DOD_FY26_OVERVIEW,
        sourceKind: 'policy_doc',
        title: 'U.S. DoD FY2026 Budget Request Overview Book (WAF-403 unbypassed; honest null SHA)',
        authorsOrOrg: 'Office of the Under Secretary of Defense (Comptroller)',
        publishedAt: '2025-06-26',
        capturedAt: sipriRes.fetchedAt,
        canonicalUrl: DOD_FY26_OVERVIEW_URL,
        licenseSpdx: 'Public-Domain',
        sha256: null
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_PIF_HUMAIN_2025,
        sourceKind: 'policy_doc',
        title: 'PIF Press Release — HRH Crown Prince Launches HUMAIN as Global AI Powerhouse (May 12, 2025)',
        authorsOrOrg: 'Public Investment Fund (PIF), Kingdom of Saudi Arabia',
        publishedAt: '2025-05-12',
        capturedAt: pifHumain2025Res.fetchedAt,
        canonicalUrl: PIF_HUMAIN_2025_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: pifHumain2025Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_PIF_ARAMCO_HUMAIN_2026,
        sourceKind: 'policy_doc',
        title: 'PIF Press Release — PIF (51%) and Aramco (49%, ~$2.6B Cash) Close HUMAIN Transaction (Nov 1, 2026)',
        authorsOrOrg: 'Public Investment Fund (PIF) & Saudi Aramco',
        publishedAt: '2026-11-01',
        capturedAt: pifAramcoHumain2026Res.fetchedAt,
        canonicalUrl: PIF_ARAMCO_HUMAIN_2026_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: pifAramcoHumain2026Res.sha256
      }),
      makeMetadataSource({
        sourceId: SRC_P7W1_ISED_CANADA_AI,
        sourceKind: 'policy_doc',
        title: 'Canadian Sovereign AI Compute Strategy — CAD $2.0B Over 5 Years (Budget 2024)',
        authorsOrOrg: 'Innovation, Science and Economic Development Canada (ISED)',
        publishedAt: '2024-12-05',
        capturedAt: isedCanadaRes.fetchedAt,
        canonicalUrl: ISED_CANADA_AI_URL,
        licenseSpdx: 'All-Rights-Reserved-Metadata-Only',
        sha256: isedCanadaRes.sha256
      })
    ]

    const totalExcluded =
      curParsed.excludedUssrRuPre1992 + curParsed.excludedAePost2014 + composed.excludedEmptyEntityYears
    const identified = composed.rows.length + totalExcluded
    ctx.prisma.recordIdentified(identified)
    ctx.prisma.recordScreened(identified)
    const ussrRuExcluded = curParsed.excludedUssrRuPre1992
    if (ussrRuExcluded > 0) ctx.prisma.recordExcluded('ussr_ru_pre1992_break', ussrRuExcluded)
    if (curParsed.excludedAePost2014 > 0) {
      ctx.prisma.recordExcluded('ae_fn98_post2014_omission', curParsed.excludedAePost2014)
    }
    if (composed.excludedEmptyEntityYears > 0) {
      ctx.prisma.recordExcluded('all_null_entity_year', composed.excludedEmptyEntityYears)
    }
    ctx.prisma.recordIncluded(composed.rows.length)

    return {
      tables: {
        defense_budgets: composed.rows,
        sources
      },
      databasesQueried: [
        'sipri-milex',
        'world-bank',
        'fred-bls',
        'usaspending',
        'darpa',
        'nato',
        'ec-presscorner',
        'gov-uk',
        'indiaai'
      ],
      searchQueryExact: `adapter:sipri-defense;entities=26;years=1949-2026;rows=${composed.rows.length};wb_vs_sipri_world2025_gap_usd_b=${composed.wbVsSipriWorld2025GapUsdB ?? 'null'};wb_max_sov_diff_usd_b=${composed.wbMaxSovereignDiffUsdB};wb_max_sov_key=${composed.wbMaxSovereignDiffKey ?? 'none'};cn_2026_reserved_for_p704=true;waf403_null_sha=1`
    }
  }
}
