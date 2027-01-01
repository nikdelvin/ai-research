import type { MacroEconomicSeriesInput, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { parseXlsxWorkbook } from '../xlsx.ts'

export const EIA_SALES_REVENUE_XLSX_URL = 'https://www.eia.gov/electricity/data/eia861m/xls/sales_revenue.xlsx'

export const OSTI_RECORD_URLS = {
  queuedUp2026: 'https://www.osti.gov/api/v1/records/3376147',
  queuedUp2025: 'https://www.osti.gov/api/v1/records/3008763',
  dcEnergy2025Update: 'https://www.osti.gov/api/v1/records/3374245'
} as const

export const OSTI_PDF_URLS = {
  queuedUp2026: 'https://www.osti.gov/servlets/purl/3376147',
  dcEnergy2025Update: 'https://www.osti.gov/servlets/purl/3374245'
} as const

export const IEA_REPORT_URLS = {
  energyAndAiDemand: 'https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai',
  electricity2026Demand: 'https://www.iea.org/reports/electricity-2026/demand',
  electricity2026Grids: 'https://www.iea.org/reports/electricity-2026/grids',
  electricity2026Prices: 'https://www.iea.org/reports/electricity-2026/prices'
} as const

export const EIA_HUB_STATES = [
  'US',
  'TX',
  'OH',
  'WI',
  'IN',
  'LA',
  'TN',
  'IA',
  'NM',
  'VA',
  'MS',
  'MI',
  'NE',
  'GA',
  'AZ',
  'OK',
  'UT',
  'OR',
  'CA'
] as const

export const EIA_MONTHLY_BENCHMARK_STATES = ['US', 'TX', 'VA', 'OH', 'GA', 'CA'] as const

const EIA_HUB_STATE_SET: ReadonlySet<string> = new Set(EIA_HUB_STATES)
const EIA_MONTHLY_STATE_SET: ReadonlySet<string> = new Set(EIA_MONTHLY_BENCHMARK_STATES)

const SRC_LBNL_QUEUED_UP_2026 = 'src-lbnl-queued-up-2026'
const SRC_LBNL_QUEUED_UP_2025 = 'src-lbnl-queued-up-2025'
const SRC_LBNL_DC_ENERGY_2025_UPDATE = 'src-lbnl-us-dc-energy-2025-update'
const SRC_DOE_LBNL_DC_2024 = 'src-doe-energy-lbnl-dc-report-2024'
const SRC_CSO_IE_2025 = 'src-cso-ie-dc-electricity-2025'
const SRC_EIA_861M = 'src-eia-form-861m-sales-revenue-2026'
const SRC_IEA_ENERGY_AI_DEMAND = 'src-iea-energy-and-ai-demand-2025'
const SRC_IEA_ELEC_2026_DEMAND = 'src-iea-electricity-2026-demand'
const SRC_IEA_ELEC_2026_GRIDS = 'src-iea-electricity-2026-grids'
const SRC_IEA_ELEC_2026_PRICES = 'src-iea-electricity-2026-prices'

const PROVIDER_LBNL = 'lbnl-queued-up'
const PROVIDER_IEA_EIA = 'iea-eia-energy'

const roundTo = (val: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(val * factor) / factor
}

const parseFiniteNumber = (raw: string | undefined): number | null => {
  if (raw === undefined) return null
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/,/g, '')
  if (cleaned.length === 0 || cleaned === '.' || cleaned.toLowerCase() === 'null' || cleaned.toLowerCase() === 'n/a') {
    return null
  }
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : null
}

const decodeHtmlEntities = (raw: string): string =>
  raw
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/**
 * Build a deterministic, collision-free primary key slug for `macro_labor_series`.
 */
export const buildMacroSeriesObsId = (
  providerId: string,
  countryIso2: string,
  regionOrSegment: string,
  metricName: string,
  period: string,
  observationKind: string | null | undefined,
  seriesTag?: string
): string => {
  const parts = [providerId, seriesTag ?? '', countryIso2, regionOrSegment, metricName, period, observationKind ?? 'na']
    .filter((p) => p.length > 0)
    .join('-')
  return sanitizeSlug(parts, 118)
}

export interface OstiRecordSummary {
  readonly ostiId: string
  readonly doi: string
  readonly title: string
  readonly publicationDate: string
}

/**
 * Validate DOE OSTI API v1 JSON payload integrity (rejects accidental XML responses and mismatched ID/DOI).
 */
export const verifyOstiRecordMetadata = (
  jsonBytes: Uint8Array,
  expectedOstiId: string,
  expectedDoi: string
): OstiRecordSummary => {
  const text = new TextDecoder('utf-8').decode(jsonBytes).trim()
  if (text.startsWith('<')) {
    throw new Error(`OSTI record ${expectedOstiId} returned XML instead of JSON (pass Accept: application/json)`)
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (err) {
    throw new Error(
      `OSTI record ${expectedOstiId} returned invalid JSON: ${err instanceof Error ? err.message : String(err)}`
    )
  }
  const rec = (Array.isArray(parsed) ? parsed[0] : parsed) as Readonly<Record<string, unknown>> | undefined
  if (!rec || typeof rec !== 'object') {
    throw new Error(`OSTI record ${expectedOstiId} returned empty JSON payload`)
  }
  const ostiId = String(rec.osti_id ?? '').trim()
  const doi = String(rec.doi ?? '').trim()
  if (ostiId !== expectedOstiId) {
    throw new Error(`OSTI ID mismatch: expected "${expectedOstiId}", got "${ostiId}"`)
  }
  if (doi.toLowerCase() !== expectedDoi.toLowerCase()) {
    throw new Error(`OSTI DOI mismatch for ${expectedOstiId}: expected "${expectedDoi}", got "${doi}"`)
  }
  const title = typeof rec.title === 'string' && rec.title.trim().length > 0 ? rec.title.trim() : `OSTI ${ostiId}`
  const pubRaw = typeof rec.publication_date === 'string' ? rec.publication_date.slice(0, 10) : '2026-06-30'
  return { ostiId, doi, title, publicationDate: pubRaw }
}

export interface EiaParseResult {
  readonly rows: MacroEconomicSeriesInput[]
  readonly excludedYtdVolumeCount: number
  readonly excludedNonTargetStateCount: number
  readonly excludedFootnoteRowCount: number
  readonly latestYtdPeriod: string | null
  readonly annualYearRange: readonly [string, string] | null
}

/**
 * Parse U.S. EIA Form 861M `sales_revenue.xlsx` across `State-YTD-States`, `US-YTD`, and `Monthly-States`.
 * Strictly isolates partial-year `2026-YTD<MM>` rows as `ytd`/`actual_preliminary` and excludes them from annual TWh.
 */
export const parseEiaSalesRevenueWorkbook = (bytes: Uint8Array, sourceId: string): EiaParseResult => {
  const wb = parseXlsxWorkbook(bytes)
  const stateYtdSheet = wb.get('State-YTD-States') ?? []
  const usYtdSheet = wb.get('US-YTD') ?? []
  const monthlyStatesSheet = wb.get('Monthly-States') ?? []

  if (stateYtdSheet.length < 3 || usYtdSheet.length < 3 || monthlyStatesSheet.length < 3) {
    throw new Error('EIA sales_revenue.xlsx missing expected worksheets (State-YTD-States, US-YTD, Monthly-States)')
  }

  // Detect latest preliminary month for 2026 dynamically from US-YTD
  const prelimMonthsByYear = new Map<string, number>()
  for (const r of usYtdSheet) {
    const year = (r.col_0 ?? '').trim()
    const monthStr = (r.col_1 ?? '').trim()
    const status = (r.col_2 ?? '').trim().toLowerCase()
    if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(monthStr)) continue
    if (status === 'preliminary') {
      const m = Number.parseInt(monthStr, 10)
      const prev = prelimMonthsByYear.get(year) ?? 0
      if (m > prev) prelimMonthsByYear.set(year, m)
    }
  }

  const rows: MacroEconomicSeriesInput[] = []
  let excludedYtdVolumeCount = 0
  let excludedNonTargetStateCount = 0
  let excludedFootnoteRowCount = 0
  let latestYtdPeriod: string | null = null
  let minAnnualYear: string | null = null
  let maxAnnualYear: string | null = null

  // 1. State-YTD-States: annual final (2010..2025) + preliminary YTD (2026-YTD10)
  for (const r of stateYtdSheet) {
    const year = (r.col_0 ?? '').trim()
    if (!/^\d{4}$/.test(year)) {
      excludedFootnoteRowCount += 1
      continue
    }
    const state = (r.col_1 ?? '').trim().toUpperCase()
    if (!EIA_HUB_STATE_SET.has(state)) {
      excludedNonTargetStateCount += 1
      continue
    }
    const status = (r.col_2 ?? '').trim().toLowerCase()
    const isFinal = status === 'final'
    const prelimMaxMonth = prelimMonthsByYear.get(year)
    const isYtd = !isFinal
    const period = isYtd ? `${year}-YTD${String(prelimMaxMonth ?? 10).padStart(2, '0')}` : year
    if (isYtd) latestYtdPeriod = period
    if (isFinal) {
      if (minAnnualYear === null || year < minAnnualYear) minAnnualYear = year
      if (maxAnnualYear === null || year > maxAnnualYear) maxAnnualYear = year
    }
    const granularity = isYtd ? 'ytd' : 'annual'
    const obsKind = isYtd ? 'actual_preliminary' : 'actual_final'
    const periodNote = isYtd
      ? `EIA Form 861M preliminary cumulative ${period} retail average price (excluded from annual TWh volume series).`
      : `EIA Form 861M final full-year ${year} retail ${state === 'US' ? 'national ' : ''}figure.`

    const priceCols: readonly {
      readonly metric: 'industrial_electricity_price' | 'commercial_electricity_price' | 'residential_electricity_price'
      readonly seriesId: string
      readonly col: string
      readonly tag: string
      readonly label: string
    }[] = [
      {
        metric: 'residential_electricity_price',
        seriesId: 'eia-861m-price-residential',
        col: 'col_6',
        tag: 'p-res',
        label: 'Residential'
      },
      {
        metric: 'commercial_electricity_price',
        seriesId: 'eia-861m-price-commercial',
        col: 'col_10',
        tag: 'p-com',
        label: 'Commercial'
      },
      {
        metric: 'industrial_electricity_price',
        seriesId: 'eia-861m-price-industrial',
        col: 'col_14',
        tag: 'p-ind',
        label: 'Industrial'
      }
    ]

    for (const spec of priceCols) {
      const val = parseFiniteNumber(r[spec.col])
      if (val === null || val <= 0 || val > 100) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(PROVIDER_IEA_EIA, 'US', state, spec.metric, period, obsKind, spec.tag),
        series_id: spec.seriesId,
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: 'US',
        region_or_segment: state,
        metric_name: spec.metric,
        period,
        period_granularity: granularity,
        observation_kind: obsKind,
        value: roundTo(val, 4),
        unit: 'cents_per_kwh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `${spec.label} sector. ${periodNote}`,
        source_id: sourceId
      })
    }

    const salesCols: readonly {
      readonly seriesId: string
      readonly col: string
      readonly tag: string
      readonly label: string
    }[] = [
      { seriesId: 'eia-861m-sales-commercial', col: 'col_8', tag: 's-com', label: 'Commercial' },
      { seriesId: 'eia-861m-sales-industrial', col: 'col_12', tag: 's-ind', label: 'Industrial' },
      { seriesId: 'eia-861m-sales-total', col: 'col_20', tag: 's-tot', label: 'Total all-sector' }
    ]

    if (isYtd) {
      excludedYtdVolumeCount += salesCols.length
    } else {
      for (const spec of salesCols) {
        const mwh = parseFiniteNumber(r[spec.col])
        if (mwh === null || mwh < 0) continue
        rows.push({
          obs_id: buildMacroSeriesObsId(
            PROVIDER_IEA_EIA,
            'US',
            state,
            'electricity_retail_sales_twh',
            period,
            obsKind,
            spec.tag
          ),
          series_id: spec.seriesId,
          provider_id: PROVIDER_IEA_EIA,
          country_iso2: 'US',
          region_or_segment: state,
          metric_name: 'electricity_retail_sales_twh',
          period,
          period_granularity: 'annual',
          observation_kind: 'actual_final',
          value: roundTo(mwh / 1_000_000, 3),
          unit: 'twh',
          evidence_tier: 'E1_DISCLOSED_EXACT',
          notes: `${spec.label} retail electricity sales (MWh / 1e6). ${periodNote}`,
          source_id: sourceId
        })
      }
    }
  }

  // 2. US-YTD: monthly 2022-01..2026-10 national US Industrial & Commercial prices (Monthly-States omits US)
  for (const r of usYtdSheet) {
    const year = (r.col_0 ?? '').trim()
    const monthStr = (r.col_1 ?? '').trim()
    if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(monthStr)) continue
    const yearNum = Number.parseInt(year, 10)
    if (yearNum < 2022) continue
    const monthPadded = String(Number.parseInt(monthStr, 10)).padStart(2, '0')
    const period = `${year}-${monthPadded}`
    const status = (r.col_2 ?? '').trim().toLowerCase()
    const obsKind = status === 'final' ? 'actual_final' : 'actual_preliminary'

    for (const spec of [
      {
        metric: 'commercial_electricity_price' as const,
        seriesId: 'eia-861m-price-commercial',
        col: 'col_10',
        tag: 'm-com',
        label: 'Commercial'
      },
      {
        metric: 'industrial_electricity_price' as const,
        seriesId: 'eia-861m-price-industrial',
        col: 'col_14',
        tag: 'm-ind',
        label: 'Industrial'
      }
    ]) {
      const val = parseFiniteNumber(r[spec.col])
      if (val === null || val <= 0 || val > 100) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(PROVIDER_IEA_EIA, 'US', 'US', spec.metric, period, obsKind, spec.tag),
        series_id: spec.seriesId,
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: 'US',
        region_or_segment: 'US',
        metric_name: spec.metric,
        period,
        period_granularity: 'monthly',
        observation_kind: obsKind,
        value: roundTo(val, 4),
        unit: 'cents_per_kwh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `${spec.label} monthly national US retail price from US-YTD sheet (${status || 'reported'}).`,
        source_id: sourceId
      })
    }
  }

  // 3. Monthly-States: monthly 2022-01..2026-10 for 5 market-structure benchmark states (TX, VA, OH, GA, CA)
  for (const r of monthlyStatesSheet) {
    const year = (r.col_0 ?? '').trim()
    const monthStr = (r.col_1 ?? '').trim()
    if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(monthStr)) continue
    const yearNum = Number.parseInt(year, 10)
    if (yearNum < 2022) continue
    const state = (r.col_2 ?? '').trim().toUpperCase()
    if (state === 'US' || !EIA_MONTHLY_STATE_SET.has(state)) continue
    const monthPadded = String(Number.parseInt(monthStr, 10)).padStart(2, '0')
    const period = `${year}-${monthPadded}`
    const status = (r.col_3 ?? '').trim().toLowerCase()
    const obsKind = status === 'final' ? 'actual_final' : 'actual_preliminary'

    for (const spec of [
      {
        metric: 'commercial_electricity_price' as const,
        seriesId: 'eia-861m-price-commercial',
        col: 'col_11',
        tag: 'm-com',
        label: 'Commercial'
      },
      {
        metric: 'industrial_electricity_price' as const,
        seriesId: 'eia-861m-price-industrial',
        col: 'col_15',
        tag: 'm-ind',
        label: 'Industrial'
      }
    ]) {
      const val = parseFiniteNumber(r[spec.col])
      if (val === null || val <= 0 || val > 100) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(PROVIDER_IEA_EIA, 'US', state, spec.metric, period, obsKind, spec.tag),
        series_id: spec.seriesId,
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: 'US',
        region_or_segment: state,
        metric_name: spec.metric,
        period,
        period_granularity: 'monthly',
        observation_kind: obsKind,
        value: roundTo(val, 4),
        unit: 'cents_per_kwh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `${spec.label} monthly state retail price from Monthly-States sheet (${status || 'reported'}).`,
        source_id: sourceId
      })
    }
  }

  return {
    rows,
    excludedYtdVolumeCount,
    excludedNonTargetStateCount,
    excludedFootnoteRowCount,
    latestYtdPeriod,
    annualYearRange: minAnnualYear && maxAnnualYear ? [minAnnualYear, maxAnnualYear] : null
  }
}

export interface IeaDelimitedTable {
  readonly delimiter: ';' | ','
  readonly headers: readonly string[]
  readonly rows: readonly (readonly (string | null)[])[]
}

/**
 * Extract all embedded `data-chart-csv="..."` CSV blobs from an IEA report chapter HTML page.
 */
export const extractIeaEmbeddedCharts = (html: string): readonly string[] => {
  const out: string[] = []
  for (const m of html.matchAll(/data-chart-csv="([^"]+)"/g)) {
    const raw = m[1]
    if (!raw) continue
    const decoded = decodeHtmlEntities(raw).trim()
    if (decoded.length > 0) out.push(decoded)
  }
  return out
}

/**
 * Parse an IEA embedded chart CSV using an explicit `;` or `,` delimiter, trimming stray tabs and mapping nulls.
 */
export const parseIeaDelimitedChart = (csvText: string, delimiter?: ';' | ','): IeaDelimitedTable => {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0)
  if (lines.length === 0) {
    return { delimiter: delimiter ?? ',', headers: [], rows: [] }
  }
  const firstLine = lines[0] ?? ''
  const detected: ';' | ',' = delimiter ?? (firstLine.split(';').length >= firstLine.split(',').length ? ';' : ',')
  const headers = firstLine.split(detected).map((cell) => cell.replace(/\t+/g, ' ').trim())
  const rows: (string | null)[][] = []
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i] ?? ''
    const cols = line.split(detected).map((cell) => {
      const cleaned = cell.replace(/\t+/g, ' ').trim()
      if (cleaned.length === 0 || cleaned.toLowerCase() === 'null' || cleaned === '.') return null
      return cleaned
    })
    rows.push(cols)
  }
  return { delimiter: detected, headers, rows }
}

const IEA_REGION_META: Readonly<
  Record<string, { readonly countryIso2: 'US' | 'CN' | 'EU' | 'GLOBAL'; readonly region: string }>
> = {
  'United States': { countryIso2: 'US', region: 'us_national' },
  China: { countryIso2: 'CN', region: 'cn_national' },
  Europe: { countryIso2: 'EU', region: 'eu_europe' },
  'Asia excluding China': { countryIso2: 'GLOBAL', region: 'asia_excl_china' },
  'Rest of world': { countryIso2: 'GLOBAL', region: 'rest_of_world' }
}

const IEA_PRICE_COUNTRY_MAP: Readonly<
  Record<string, { readonly countryIso2: 'EU' | 'NO' | 'US' | 'CN' | 'IN' | 'JP'; readonly region: string }>
> = {
  EU: { countryIso2: 'EU', region: 'large_industrial_energy_intensive' },
  Norway: { countryIso2: 'NO', region: 'large_industrial_energy_intensive' },
  'United States': { countryIso2: 'US', region: 'large_industrial_energy_intensive' },
  China: { countryIso2: 'CN', region: 'large_industrial_energy_intensive' },
  India: { countryIso2: 'IN', region: 'large_industrial_energy_intensive' },
  Japan: { countryIso2: 'JP', region: 'large_industrial_energy_intensive' }
}

export const parseIeaEnergyAndAiDemand = (html: string, sourceId: string): MacroEconomicSeriesInput[] => {
  const charts = extractIeaEmbeddedCharts(html)
  const rows: MacroEconomicSeriesInput[] = []

  // Regional DC electricity consumption 2020-2030 (semicolon CSV with United States / China / Europe columns)
  const regionalCsv = charts.find((c) => c.includes('United States') && c.includes('Asia excluding China'))
  if (!regionalCsv) {
    throw new Error('IEA energy-and-ai page missing regional data-centre electricity chart CSV')
  }
  const regional = parseIeaDelimitedChart(regionalCsv, ';')
  for (const r of regional.rows) {
    const period = (r[0] ?? '').trim()
    if (!/^\d{4}$/.test(period)) continue
    const yearNum = Number.parseInt(period, 10)
    const obsKind = yearNum <= 2024 ? 'estimate' : 'projection_base'
    for (let col = 1; col < regional.headers.length; col += 1) {
      const header = regional.headers[col] ?? ''
      const meta = IEA_REGION_META[header]
      if (!meta) continue
      const val = parseFiniteNumber(r[col] ?? undefined)
      if (val === null) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(
          PROVIDER_IEA_EIA,
          meta.countryIso2,
          meta.region,
          'datacenter_electricity_twh',
          period,
          obsKind,
          'iea-ai-reg'
        ),
        series_id: 'iea-ai-dc-base-twh',
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: meta.countryIso2,
        region_or_segment: meta.region,
        metric_name: 'datacenter_electricity_twh',
        period,
        period_granularity: 'annual',
        observation_kind: obsKind,
        value: roundTo(val, 2),
        unit: 'twh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `IEA Energy and AI Base Case regional data-centre electricity (${header}, embedded data-chart-csv).`,
        source_id: sourceId
      })
    }
  }

  // Global sensitivity cases 2020-2035 (Historical, Base, Lift-Off, High Efficiency, Headwinds)
  const scenarioCsv = charts.find(
    (c) => c.includes('Lift-Off') && c.includes('High Efficiency') && c.includes('Headwinds')
  )
  if (!scenarioCsv) {
    throw new Error('IEA energy-and-ai page missing global sensitivity-case chart CSV')
  }
  const scenario = parseIeaDelimitedChart(scenarioCsv, ';')
  const colMeta: Readonly<
    Record<
      string,
      {
        readonly seriesId: string
        readonly region: string
        readonly kind: MacroEconomicSeriesInput['observation_kind']
        readonly tag: string
      }
    >
  > = {
    Historical: {
      seriesId: 'iea-ai-dc-global-historical-twh',
      region: 'global_historical',
      kind: 'estimate',
      tag: 'iea-gl-hist'
    },
    Base: { seriesId: 'iea-ai-dc-global-base-twh', region: 'global_base', kind: 'projection_base', tag: 'iea-gl-base' },
    'Lift-Off': {
      seriesId: 'iea-ai-dc-global-liftoff-twh',
      region: 'global_lift_off',
      kind: 'projection_high',
      tag: 'iea-gl-lift'
    },
    'High Efficiency': {
      seriesId: 'iea-ai-dc-global-higheff-twh',
      region: 'global_high_efficiency',
      kind: 'projection_low',
      tag: 'iea-gl-heff'
    },
    Headwinds: {
      seriesId: 'iea-ai-dc-global-headwinds-twh',
      region: 'global_headwinds',
      kind: 'projection_low',
      tag: 'iea-gl-head'
    }
  }
  for (const r of scenario.rows) {
    const period = (r[0] ?? '').trim()
    if (!/^\d{4}$/.test(period)) continue
    const yearNum = Number.parseInt(period, 10)
    for (let col = 1; col < scenario.headers.length; col += 1) {
      const header = scenario.headers[col] ?? ''
      const meta = colMeta[header]
      if (!meta) continue
      // Skip 2024 duplicated anchor on projection cases so historical 2024 stays cleanly isolated
      if (header !== 'Historical' && yearNum <= 2024) continue
      const val = parseFiniteNumber(r[col] ?? undefined)
      if (val === null) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(
          PROVIDER_IEA_EIA,
          'GLOBAL',
          meta.region,
          'datacenter_electricity_twh',
          period,
          meta.kind,
          meta.tag
        ),
        series_id: meta.seriesId,
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: 'GLOBAL',
        region_or_segment: meta.region,
        metric_name: 'datacenter_electricity_twh',
        period,
        period_granularity: 'annual',
        observation_kind: meta.kind,
        value: roundTo(val, 2),
        unit: 'twh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `IEA Energy and AI global data-centre electricity (${header} case, embedded data-chart-csv).`,
        source_id: sourceId
      })
    }
  }

  // Prose-verified global DC electricity share % (paired with scenario series_id stems for View #38)
  const proseShares: readonly {
    readonly seriesId: string
    readonly region: string
    readonly period: string
    readonly kind: MacroEconomicSeriesInput['observation_kind']
    readonly value: number
    readonly tag: string
    readonly note: string
  }[] = [
    {
      seriesId: 'iea-ai-dc-global-historical-share-pct',
      region: 'global_historical',
      period: '2024',
      kind: 'estimate',
      value: 1.5,
      tag: 'iea-gl-sh24',
      note: 'IEA Energy and AI prose: "around 415 TWh, or about 1.5% of global electricity consumption in 2024".'
    },
    {
      seriesId: 'iea-ai-dc-global-base-share-pct',
      region: 'global_base',
      period: '2030',
      kind: 'projection_base',
      value: 3.0,
      tag: 'iea-gl-sh30',
      note: 'IEA Energy and AI prose: "just under 3% of total global electricity consumption in 2030" (Base Case ~945-946 TWh).'
    },
    {
      seriesId: 'iea-ai-dc-global-liftoff-share-pct',
      region: 'global_lift_off',
      period: '2035',
      kind: 'projection_high',
      value: 4.4,
      tag: 'iea-gl-sh35l',
      note: 'IEA Energy and AI prose: Lift-Off Case exceeds 1,700 TWh reaching "around 4.4% of global electricity demand" in 2035.'
    },
    {
      seriesId: 'iea-ai-dc-global-higheff-share-pct',
      region: 'global_high_efficiency',
      period: '2035',
      kind: 'projection_low',
      value: 2.6,
      tag: 'iea-gl-sh35e',
      note: 'IEA Energy and AI prose: High Efficiency Case reaches ~970 TWh and "2.6% of global electricity demand" in 2035.'
    },
    {
      seriesId: 'iea-ai-dc-global-headwinds-share-pct',
      region: 'global_headwinds',
      period: '2035',
      kind: 'projection_low',
      value: 2.0,
      tag: 'iea-gl-sh35h',
      note: 'IEA Energy and AI prose upper bound: Headwinds Case limits DC share to "less than 2% in 2035" (707 TWh).'
    }
  ]

  for (const s of proseShares) {
    rows.push({
      obs_id: buildMacroSeriesObsId(
        PROVIDER_IEA_EIA,
        'GLOBAL',
        s.region,
        'datacenter_electricity_share_pct',
        s.period,
        s.kind,
        s.tag
      ),
      series_id: s.seriesId,
      provider_id: PROVIDER_IEA_EIA,
      country_iso2: 'GLOBAL',
      region_or_segment: s.region,
      metric_name: 'datacenter_electricity_share_pct',
      period: s.period,
      period_granularity: 'annual',
      observation_kind: s.kind,
      value: s.value,
      unit: 'percent',
      evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
      notes: s.note,
      source_id: sourceId
    })
  }

  return rows
}

export const parseIeaGridsQueues = (html: string, sourceId: string): MacroEconomicSeriesInput[] => {
  const charts = extractIeaEmbeddedCharts(html)
  const queueCsv = charts.find((c) => c.includes('Late stage') && c.includes('Under review'))
  if (!queueCsv) {
    throw new Error('IEA electricity-2026/grids page missing global queue CSV')
  }
  const table = parseIeaDelimitedChart(queueCsv, ',')
  const rows: MacroEconomicSeriesInput[] = []
  let totalLate = 0
  let totalReview = 0

  for (const r of table.rows) {
    const category = (r[0] ?? '').trim()
    const late = parseFiniteNumber(r[1] ?? undefined) ?? 0
    const review = parseFiniteNumber(r[2] ?? undefined) ?? 0
    if (!category) continue
    totalLate += late
    totalReview += review
    const slugCat = sanitizeSlug(category, 24).replace(/-/g, '_')
    rows.push({
      obs_id: buildMacroSeriesObsId(
        PROVIDER_IEA_EIA,
        'GLOBAL',
        `${slugCat}_late_and_review`,
        'grid_queue_active_gw',
        '2025',
        'actual_final',
        'iea-q'
      ),
      series_id: 'iea-elec2026-global-queue-gw',
      provider_id: PROVIDER_IEA_EIA,
      country_iso2: 'GLOBAL',
      region_or_segment: `${slugCat}_late_and_review`,
      metric_name: 'grid_queue_active_gw',
      period: '2025',
      period_granularity: 'annual',
      observation_kind: 'actual_final',
      value: roundTo(late + review, 1),
      unit: 'gw',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      notes: `IEA Electricity 2026 Grids Chart 1: ${category} global queue = ${late} GW late-stage + ${review} GW under review.`,
      source_id: sourceId
    })
  }

  rows.push({
    obs_id: buildMacroSeriesObsId(
      PROVIDER_IEA_EIA,
      'GLOBAL',
      'global_total_late_and_review',
      'grid_queue_active_gw',
      '2025',
      'actual_final',
      'iea-qt'
    ),
    series_id: 'iea-elec2026-global-queue-gw',
    provider_id: PROVIDER_IEA_EIA,
    country_iso2: 'GLOBAL',
    region_or_segment: 'global_total_late_and_review',
    metric_name: 'grid_queue_active_gw',
    period: '2025',
    period_granularity: 'annual',
    observation_kind: 'actual_final',
    value: roundTo(totalLate + totalReview, 1),
    unit: 'gw',
    evidence_tier: 'E1_DISCLOSED_EXACT',
    notes: `IEA Electricity 2026 Grids Chart 1 combined renewables + utility-scale batteries: ${totalLate} GW late-stage + ${totalReview} GW under review = ${totalLate + totalReview} GW.`,
    source_id: sourceId
  })

  return rows
}

/**
 * Parse wide-format IEA `electricity-2026/prices` large-industrial energy-intensive net electricity prices (USD/MWh).
 */
export const parseIeaLargeIndustrialPrices = (html: string, sourceId: string): MacroEconomicSeriesInput[] => {
  const charts = extractIeaEmbeddedCharts(html)
  const priceCsv = charts.find((c) => c.includes(',2019,2020,2021,2022,2023,2024,2025'))
  if (!priceCsv) {
    throw new Error('IEA electricity-2026/prices page missing wide-format 2019-2025 large-industrial price CSV')
  }
  const table = parseIeaDelimitedChart(priceCsv, ',')
  const rows: MacroEconomicSeriesInput[] = []

  for (const r of table.rows) {
    const countryLabel = (r[0] ?? '').trim()
    const meta = IEA_PRICE_COUNTRY_MAP[countryLabel]
    if (!meta) continue
    for (let col = 1; col < table.headers.length; col += 1) {
      const period = (table.headers[col] ?? '').trim()
      if (!/^\d{4}$/.test(period)) continue
      const val = parseFiniteNumber(r[col] ?? undefined)
      if (val === null || val <= 0 || val > 1000) continue
      rows.push({
        obs_id: buildMacroSeriesObsId(
          PROVIDER_IEA_EIA,
          meta.countryIso2,
          meta.region,
          'industrial_electricity_price',
          period,
          'estimate',
          'iea-lip'
        ),
        series_id: 'iea-elec2026-large-industrial-price',
        provider_id: PROVIDER_IEA_EIA,
        country_iso2: meta.countryIso2,
        region_or_segment: meta.region,
        metric_name: 'industrial_electricity_price',
        period,
        period_granularity: 'annual',
        observation_kind: 'estimate',
        value: roundTo(val, 2),
        unit: 'usd_per_mwh',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: `IEA Electricity 2026 large-industrial energy-intensive net electricity price (${countryLabel}, USD/MWh; distinct from EIA all-industrial retail cents/kWh).`,
        source_id: sourceId
      })
    }
  }

  return rows
}

/**
 * Verbatim-verified LBNL series from cached DOE OSTI PDFs (`3376147`, `3374245`), JSON (`3008763`),
 * and existing DOE LBNL 2024 release (`src-doe-energy-lbnl-dc-report-2024`).
 */
export const buildLbnlOstiVerifiedSeries = (): MacroEconomicSeriesInput[] => {
  const rows: MacroEconomicSeriesInput[] = []

  const add = (
    seriesId: string,
    region: string,
    metric: MacroEconomicSeriesInput['metric_name'],
    period: string,
    granularity: MacroEconomicSeriesInput['period_granularity'],
    obsKind: MacroEconomicSeriesInput['observation_kind'],
    value: number,
    unit: string,
    tier: MacroEconomicSeriesInput['evidence_tier'],
    tag: string,
    notes: string,
    sourceId: string
  ): void => {
    rows.push({
      obs_id: buildMacroSeriesObsId(PROVIDER_LBNL, 'US', region, metric, period, obsKind, tag),
      series_id: seriesId,
      provider_id: PROVIDER_LBNL,
      country_iso2: 'US',
      region_or_segment: region,
      metric_name: metric,
      period,
      period_granularity: granularity,
      observation_kind: obsKind,
      value,
      unit,
      evidence_tier: tier,
      notes,
      source_id: sourceId
    })
  }

  // 1. LBNL Queued Up 2026 Edition — National IR->COD median wait curve (Slide 51/55)
  add(
    'lbnl-queued-up-ir-to-cod-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2008',
    'annual',
    'estimate',
    roundTo(22 / 12, 2),
    'years',
    'E2_DISCLOSED_QUALITATIVE',
    'lbnl-w',
    'Chart-read median IR->COD (~22 mo +/- 2 mo) from LBNL Queued Up 2026 Slide 51 (PDF p. 53); consistent with Slide 55 "<2 years for 2004-2008".',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-ir-to-cod-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2015',
    'annual',
    'estimate',
    roundTo(38 / 12, 2),
    'years',
    'E2_DISCLOSED_QUALITATIVE',
    'lbnl-w',
    'Chart-read median IR->COD (~38 mo +/- 2 mo) from LBNL Queued Up 2026 Slide 51 (PDF p. 53).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-ir-to-cod-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2020',
    'annual',
    'estimate',
    roundTo(46 / 12, 2),
    'years',
    'E2_DISCLOSED_QUALITATIVE',
    'lbnl-w',
    'Chart-read median IR->COD (~46 mo +/- 2 mo) from LBNL Queued Up 2026 Slide 51 (PDF p. 53).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-ir-to-cod-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2024',
    'annual',
    'estimate',
    roundTo(63 / 12, 2),
    'years',
    'E2_DISCLOSED_QUALITATIVE',
    'lbnl-w',
    'Chart-read median IR->COD (~63 mo +/- 2 mo) from LBNL Queued Up 2026 Slide 51 (PDF p. 53).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-ir-to-cod-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2025',
    'annual',
    'actual_final',
    roundTo(61 / 12, 2),
    'years',
    'E1_DISCLOSED_EXACT',
    'lbnl-w',
    'Exact headline: "61 mo. for projects completed in 2025" (5.08 yr; rounded "5 years" on Slide 55). LBNL Queued Up 2026 Slide 51 (PDF p. 53; n=3,310 since 2005).',
    SRC_LBNL_QUEUED_UP_2026
  )
  // Exact 2025 IR->IA median wait (Slide 55)
  add(
    'lbnl-queued-up-ir-to-ia-national',
    'us_national',
    'grid_interconnection_queue_years',
    '2025',
    'annual',
    'actual_final',
    roundTo(45 / 12, 2),
    'years',
    'E1_DISCLOSED_EXACT',
    'lbnl-ia',
    'Exact headline: IR->IA study phase median = 45 months (3.75 yr) in 2025 before construction begins. LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )

  // 2. Regional ISO/RTO IR->COD — 2018-2025 multi-year cohort medians (Slide 52 right boxplot, PDF p. 54)
  const regional2018to2025Mo: readonly [string, number][] = [
    ['CAISO', 80],
    ['NYISO', 60],
    ['PJM', 58],
    ['MISO', 53],
    ['SPP', 51],
    ['Southeast', 47],
    ['ERCOT', 45],
    ['West', 37]
  ]
  for (const [region, months] of regional2018to2025Mo) {
    add(
      'lbnl-queued-up-ir-to-cod-regional-cohort',
      region,
      'grid_interconnection_queue_years',
      '2018-2025',
      'multi_year_cohort',
      'estimate',
      roundTo(months / 12, 2),
      'years',
      'E2_DISCLOSED_QUALITATIVE',
      'lbnl-rc',
      `Chart-read 2018-2025 cohort median IR->COD (~${months} mo +/- 2 mo) from LBNL Queued Up 2026 Slide 52 boxplot (PDF p. 54; n=3,359 since 2004).`,
      SRC_LBNL_QUEUED_UP_2026
    )
  }

  // Regional 2025 completed-project medians (Slide 52 left bars; MISO & NYISO had 0 completed 2025 sample)
  const regional2025Mo: readonly [string, number, string][] = [
    ['CAISO', 110, 'Chart-read 2025 median IR->COD (~110 mo +/- 3 mo).'],
    ['PJM', 83, 'Chart-read 2025 median IR->COD (~83 mo +/- 2 mo).'],
    ['SPP', 56, 'Chart-read 2025 median IR->COD (~56 mo +/- 2 mo).'],
    ['Southeast', 54, 'Chart-read 2025 median IR->COD (~54 mo +/- 2 mo).'],
    ['ERCOT', 48, 'Chart-read 2025 median IR->COD (~48 mo +/- 2 mo).'],
    ['West', 38, 'Chart-read 2025 median IR->COD (~38 mo +/- 2 mo; small 2025 completed sample).']
  ]
  for (const [region, months, note] of regional2025Mo) {
    add(
      'lbnl-queued-up-ir-to-cod-regional',
      region,
      'grid_interconnection_queue_years',
      '2025',
      'annual',
      'estimate',
      roundTo(months / 12, 2),
      'years',
      'E2_DISCLOSED_QUALITATIVE',
      'lbnl-r25',
      `${note} LBNL Queued Up 2026 Slide 52 (PDF p. 54; MISO & NYISO omitted — zero 2025 completed sample).`,
      SRC_LBNL_QUEUED_UP_2026
    )
  }

  // 3. Active US Queue GW (2024 from OSTI 3008763 JSON; 2025 + regional breakdown from OSTI 3376147 Slides 18 & 55)
  add(
    'lbnl-queued-up-active-gw',
    'us_total',
    'grid_queue_active_gw',
    '2024',
    'annual',
    'actual_final',
    2290,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgw',
    '1,400 GW generation + 890 GW storage = 2,290 GW active at end-2024 (~10,300 projects; -12% YoY). LBNL Queued Up 2025 Edition (OSTI 3008763).',
    SRC_LBNL_QUEUED_UP_2025
  )
  add(
    'lbnl-queued-up-active-gw-gas',
    'us_natural_gas',
    'grid_queue_active_gw',
    '2024',
    'annual',
    'actual_final',
    136,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgg',
    'Active natural gas queue capacity 136 GW (+72% YoY) at end-2024. LBNL Queued Up 2025 Edition (OSTI 3008763).',
    SRC_LBNL_QUEUED_UP_2025
  )
  add(
    'lbnl-queued-up-active-gw',
    'us_total',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    2061,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgw',
    '1,312 GW generation + 749 GW storage = 2,061 GW active at end-2025 (>8,200 projects; -10% YoY). LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-active-gw-gas',
    'us_natural_gas',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    253,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgg',
    'Active natural gas queue capacity surged to 253 GW (+86% YoY) at end-2025. LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-active-gw-solar',
    'us_solar',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    773,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgs',
    'Active solar queue capacity 773 GW (-19% YoY) at end-2025. LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-active-gw-storage',
    'us_storage',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    749,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgb',
    'Active storage queue capacity 749 GW (-16% YoY) at end-2025. LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-active-gw-wind',
    'us_wind',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    220,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgwnd',
    'Active wind queue capacity 220 GW (-19% YoY) at end-2025. LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )
  add(
    'lbnl-queued-up-active-gw-ia',
    'us_draft_or_executed_ia',
    'grid_queue_active_gw',
    '2025',
    'annual',
    'actual_final',
    549,
    'gw',
    'E1_DISCLOSED_EXACT',
    'lbnl-qgia',
    '549 GW with draft/executed IA not yet operational (256 solar, 161 storage, 76 wind, 45 gas). LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )

  const regionalActiveGw2025: readonly [string, number][] = [
    ['West', 567],
    ['ERCOT', 408],
    ['MISO', 382],
    ['CAISO', 191],
    ['SPP', 171],
    ['Southeast', 153],
    ['PJM', 144],
    ['NYISO', 29],
    ['ISO-NE', 15]
  ]
  for (const [region, gw] of regionalActiveGw2025) {
    add(
      'lbnl-queued-up-active-gw-regional',
      region,
      'grid_queue_active_gw',
      '2025',
      'annual',
      'actual_final',
      gw,
      'gw',
      'E1_DISCLOSED_EXACT',
      'lbnl-qgr',
      `Active transmission interconnection queue capacity in ${region} at end-2025 (sum of 9 regions = 2,060 GW vs. 2,061 GW rounded total). LBNL Queued Up 2026 Slide 18 (PDF p. 20).`,
      SRC_LBNL_QUEUED_UP_2026
    )
  }

  // 4. Completion & withdrawal attrition rates
  add(
    'lbnl-queued-up-completion-rate',
    'us_capacity_operational',
    'grid_queue_completion_rate_pct',
    '2000-2019',
    'multi_year_cohort',
    'actual_final',
    13,
    'percent',
    'E1_DISCLOSED_EXACT',
    'lbnl-cmp',
    'Only 13% of capacity requesting interconnection in 2000-2019 reached COD by end-2024 (77% withdrawn, 10% still active). LBNL Queued Up 2025 (OSTI 3008763).',
    SRC_LBNL_QUEUED_UP_2025
  )
  add(
    'lbnl-queued-up-completion-rate',
    'us_capacity_operational',
    'grid_queue_completion_rate_pct',
    '2000-2020',
    'multi_year_cohort',
    'actual_final',
    13,
    'percent',
    'E1_DISCLOSED_EXACT',
    'lbnl-cmp',
    'Only 13% of capacity (19% of project count) requesting interconnection in 2000-2020 reached COD by end-2025 (75% withdrawn, 10% still active). LBNL Queued Up 2026 Slide 55 (PDF p. 57).',
    SRC_LBNL_QUEUED_UP_2026
  )

  // 5. US Data Center Electricity Usage (LBNL 2024 Report + 2025 Update Table 2 verbatim)
  add(
    'lbnl-us-dc-2024rep-twh',
    'us_national',
    'datacenter_electricity_twh',
    '2014',
    'annual',
    'actual_final',
    58,
    'twh',
    'E1_DISCLOSED_EXACT',
    'lbnl-dc24',
    '2024 DOE/LBNL Report (LBNL-2001637): U.S. data center electricity usage was 58 TWh in 2014.',
    SRC_DOE_LBNL_DC_2024
  )
  add(
    'lbnl-us-dc-2024rep-twh',
    'us_national',
    'datacenter_electricity_twh',
    '2023',
    'annual',
    'actual_final',
    176,
    'twh',
    'E1_DISCLOSED_EXACT',
    'lbnl-dc24',
    '2024 DOE/LBNL Report (LBNL-2001637): U.S. data center electricity usage reached 176 TWh (4.4% of U.S. total) in 2023.',
    SRC_DOE_LBNL_DC_2024
  )
  add(
    'lbnl-us-dc-2024rep-share-pct',
    'us_national',
    'datacenter_electricity_share_pct',
    '2023',
    'annual',
    'actual_final',
    4.4,
    'percent',
    'E1_DISCLOSED_EXACT',
    'lbnl-dcs24',
    '2024 DOE/LBNL Report (LBNL-2001637): data centers consumed ~4.4% of total U.S. electricity in 2023.',
    SRC_DOE_LBNL_DC_2024
  )
  add(
    'lbnl-us-dc-2025upd-base-twh',
    'us_national',
    'datacenter_electricity_twh',
    '2024',
    'annual',
    'actual_final',
    192,
    'twh',
    'E1_DISCLOSED_EXACT',
    'lbnl-dc25',
    'LBNL 2025 Update (LBNL-2001758, PDF p. 11): U.S. data centers consumed 192 TWh (4.7% of U.S. electricity) in 2024.',
    SRC_LBNL_DC_ENERGY_2025_UPDATE
  )
  add(
    'lbnl-us-dc-2025upd-base-share-pct',
    'us_national',
    'datacenter_electricity_share_pct',
    '2024',
    'annual',
    'actual_final',
    4.7,
    'percent',
    'E1_DISCLOSED_EXACT',
    'lbnl-dcs25',
    'LBNL 2025 Update (LBNL-2001758, PDF p. 11): U.S. data centers represented 4.7% of U.S. electricity in 2024.',
    SRC_LBNL_DC_ENERGY_2025_UPDATE
  )
  add(
    'lbnl-us-dc-2025upd-base-twh',
    'us_national',
    'datacenter_electricity_twh',
    '2028',
    'annual',
    'projection_base',
    464,
    'twh',
    'E1_DISCLOSED_EXACT',
    'lbnl-dc25',
    'LBNL 2025 Update (LBNL-2001758): Reference Case projects 464 TWh in 2028 (vs. 2024 Report 325-580 TWh range).',
    SRC_LBNL_DC_ENERGY_2025_UPDATE
  )

  const table2Cases2030: readonly {
    readonly stem: string
    readonly region: string
    readonly kind: MacroEconomicSeriesInput['observation_kind']
    readonly twh: number
    readonly pct: number
    readonly label: string
    readonly tag: string
  }[] = [
    {
      stem: 'lbnl-us-dc-2025upd-base',
      region: 'us_national',
      kind: 'projection_base',
      twh: 649,
      pct: 11.8,
      label: 'Reference Case',
      tag: 'lbnl-t2-ref'
    },
    {
      stem: 'lbnl-us-dc-2025upd-consolidated',
      region: 'us_consolidated_deployment',
      kind: 'projection_low',
      twh: 578,
      pct: 10.5,
      label: 'Consolidated Deployment (-10.8%)',
      tag: 'lbnl-t2-con'
    },
    {
      stem: 'lbnl-us-dc-2025upd-high-asic',
      region: 'us_high_asic',
      kind: 'projection_high',
      twh: 664,
      pct: 12.1,
      label: 'High ASIC (+2.4%)',
      tag: 'lbnl-t2-asic'
    },
    {
      stem: 'lbnl-us-dc-2025upd-low-life',
      region: 'us_low_accel_lifetime',
      kind: 'projection_low',
      twh: 590,
      pct: 10.7,
      label: 'Low Accelerator Lifetime (-9.1%)',
      tag: 'lbnl-t2-life'
    },
    {
      stem: 'lbnl-us-dc-2025upd-high-inf',
      region: 'us_high_inference',
      kind: 'projection_high',
      twh: 782,
      pct: 14.2,
      label: 'High Inference Energy (+20.6%)',
      tag: 'lbnl-t2-inf'
    },
    {
      stem: 'lbnl-us-dc-2025upd-comp-low',
      region: 'us_compounded_low',
      kind: 'projection_low',
      twh: 521,
      pct: 9.5,
      label: 'Compounded Uncertainty—Low (-19.6%)',
      tag: 'lbnl-t2-lo'
    },
    {
      stem: 'lbnl-us-dc-2025upd-comp-high',
      region: 'us_compounded_high',
      kind: 'projection_high',
      twh: 843,
      pct: 15.3,
      label: 'Compounded Uncertainty—High (+29.9%)',
      tag: 'lbnl-t2-hi'
    }
  ]

  for (const c of table2Cases2030) {
    add(
      `${c.stem}-twh`,
      c.region,
      'datacenter_electricity_twh',
      '2030',
      'annual',
      c.kind,
      c.twh,
      'twh',
      'E1_DISCLOSED_EXACT',
      `${c.tag}-t`,
      `LBNL 2025 Update (LBNL-2001758) Table 2 (Report p. 9, PDF p. 12): ${c.label} = ${c.twh} TWh in 2030.`,
      SRC_LBNL_DC_ENERGY_2025_UPDATE
    )
    add(
      `${c.stem}-share-pct`,
      c.region,
      'datacenter_electricity_share_pct',
      '2030',
      'annual',
      c.kind,
      c.pct,
      'percent',
      'E1_DISCLOSED_EXACT',
      `${c.tag}-p`,
      `LBNL 2025 Update (LBNL-2001758) Table 2 (Report p. 9, PDF p. 12): ${c.label} = ${c.pct}% of NERC 2025 LTRA 2030 U.S. electricity.`,
      SRC_LBNL_DC_ENERGY_2025_UPDATE
    )
  }

  return rows
}

/**
 * Verbatim CSO Ireland Table 1 metered electricity consumption (2015-2025, `src-cso-ie-dc-electricity-2025`).
 */
export const buildCsoIrelandSeries = (): MacroEconomicSeriesInput[] => {
  // [year, dcGwh, totalGwh, dcSharePct] verified verbatim from cached cso-ie-dc-2025-kf.html Table 1
  const table1: readonly [string, number, number, number][] = [
    ['2015', 1240, 24600, 5],
    ['2016', 1482, 25356, 6],
    ['2017', 1762, 25725, 7],
    ['2018', 2182, 26730, 8],
    ['2019', 2490, 26505, 9],
    ['2020', 3030, 27056, 11],
    ['2021', 4012, 28506, 14],
    ['2022', 5273, 29824, 18],
    ['2023', 6339, 30581, 21],
    ['2024', 6973, 31903, 22],
    ['2025', 7663, 32986, 23]
  ]
  const rows: MacroEconomicSeriesInput[] = []
  for (const [year, dcGwh, totalGwh, sharePct] of table1) {
    rows.push({
      obs_id: buildMacroSeriesObsId(
        PROVIDER_IEA_EIA,
        'IE',
        'ie_national',
        'datacenter_electricity_twh',
        year,
        'actual_final',
        'cso-dc'
      ),
      series_id: 'cso-ie-dc-metered-twh',
      provider_id: PROVIDER_IEA_EIA,
      country_iso2: 'IE',
      region_or_segment: 'ie_national',
      metric_name: 'datacenter_electricity_twh',
      period: year,
      period_granularity: 'annual',
      observation_kind: 'actual_final',
      value: roundTo(dcGwh / 1000, 3),
      unit: 'twh',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      notes: `CSO Ireland Table 1: ${dcGwh.toLocaleString('en-US')} GWh metered data centre electricity (${sharePct}% of national metered total).`,
      source_id: SRC_CSO_IE_2025
    })
    rows.push({
      obs_id: buildMacroSeriesObsId(
        PROVIDER_IEA_EIA,
        'IE',
        'ie_national',
        'electricity_retail_sales_twh',
        year,
        'actual_final',
        'cso-tot'
      ),
      series_id: 'cso-ie-total-metered-twh',
      provider_id: PROVIDER_IEA_EIA,
      country_iso2: 'IE',
      region_or_segment: 'ie_national',
      metric_name: 'electricity_retail_sales_twh',
      period: year,
      period_granularity: 'annual',
      observation_kind: 'actual_final',
      value: roundTo(totalGwh / 1000, 3),
      unit: 'twh',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      notes: `CSO Ireland Table 1: ${totalGwh.toLocaleString('en-US')} GWh total national metered electricity consumption.`,
      source_id: SRC_CSO_IE_2025
    })
    rows.push({
      obs_id: buildMacroSeriesObsId(
        PROVIDER_IEA_EIA,
        'IE',
        'ie_national',
        'datacenter_electricity_share_pct',
        year,
        'actual_final',
        'cso-sh'
      ),
      series_id: 'cso-ie-dc-share-pct',
      provider_id: PROVIDER_IEA_EIA,
      country_iso2: 'IE',
      region_or_segment: 'ie_national',
      metric_name: 'datacenter_electricity_share_pct',
      period: year,
      period_granularity: 'annual',
      observation_kind: 'actual_final',
      value: sharePct,
      unit: 'percent',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      notes: `CSO Ireland Table 1: data centres consumed ${sharePct}% of total metered electricity in ${year}.`,
      source_id: SRC_CSO_IE_2025
    })
  }
  return rows
}

/**
 * Adapter #40 (`energy-grid`): Zero-auth four-stream ingestion of LBNL *Queued Up* & *US Data Center Energy Usage*
 * (DOE OSTI API/PURL mirror, never bypassing emp.lbl.gov/escholarship Cloudflare 403), U.S. EIA Form 861M live XLSX,
 * IEA *Energy and AI* / *Electricity 2026* embedded CSV charts, and reused CSO Ireland metered grid-share Table 1.
 */
export const energyGridAdapter: SyncAdapter = {
  id: 'energy-grid',
  providerId: PROVIDER_IEA_EIA,
  description:
    'LBNL Queued Up & US DC Energy (DOE OSTI), U.S. EIA Form 861M XLSX, IEA Energy & AI / Electricity 2026, and CSO Ireland',
  ring: '2',
  paperId: 'paper_3',
  requiredEnvVars: [],
  optionalEnvVars: ['EIA_API_KEY'],
  async run(ctx: SyncContext) {
    // Stream 1: DOE OSTI API v1 JSON + PURL PDFs (zero Cloudflare bypass)
    const osti2026Json = await ctx.http.fetch({
      providerId: PROVIDER_LBNL,
      url: OSTI_RECORD_URLS.queuedUp2026,
      slug: 'osti-3376147',
      extension: 'json',
      headers: { Accept: 'application/json' },
      signal: ctx.signal
    })
    const osti2025Json = await ctx.http.fetch({
      providerId: PROVIDER_LBNL,
      url: OSTI_RECORD_URLS.queuedUp2025,
      slug: 'osti-3008763',
      extension: 'json',
      headers: { Accept: 'application/json' },
      signal: ctx.signal
    })
    const ostiDc2025Json = await ctx.http.fetch({
      providerId: PROVIDER_LBNL,
      url: OSTI_RECORD_URLS.dcEnergy2025Update,
      slug: 'osti-3374245',
      extension: 'json',
      headers: { Accept: 'application/json' },
      signal: ctx.signal
    })

    const meta2026 = verifyOstiRecordMetadata(osti2026Json.bytes, '3376147', '10.2172/3376147')
    const meta2025 = verifyOstiRecordMetadata(osti2025Json.bytes, '3008763', '10.2172/3008763')
    const metaDc2025 = verifyOstiRecordMetadata(ostiDc2025Json.bytes, '3374245', '10.71468/P1RP4F')

    const pdfQueuedUp2026 = await ctx.http.fetch({
      providerId: PROVIDER_LBNL,
      url: OSTI_PDF_URLS.queuedUp2026,
      slug: 'osti-3376147-queued-up-2026',
      extension: 'pdf',
      timeoutMs: 120_000,
      signal: ctx.signal
    })
    const pdfDc2025 = await ctx.http.fetch({
      providerId: PROVIDER_LBNL,
      url: OSTI_PDF_URLS.dcEnergy2025Update,
      slug: 'osti-3374245-dc-energy-2025-update',
      extension: 'pdf',
      timeoutMs: 120_000,
      signal: ctx.signal
    })

    // Stream 2: U.S. EIA Form 861M live XLSX
    const eiaXlsx = await ctx.http.fetch({
      providerId: PROVIDER_IEA_EIA,
      url: EIA_SALES_REVENUE_XLSX_URL,
      slug: 'eia-861m-sales-revenue',
      extension: 'xlsx',
      timeoutMs: 60_000,
      signal: ctx.signal
    })

    // Stream 3: IEA public chapters (embedded data-chart-csv tables)
    const ieaAiHtml = await ctx.http.fetch({
      providerId: PROVIDER_IEA_EIA,
      url: IEA_REPORT_URLS.energyAndAiDemand,
      slug: 'iea-energy-and-ai-demand',
      extension: 'html',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const ieaDemandHtml = await ctx.http.fetch({
      providerId: PROVIDER_IEA_EIA,
      url: IEA_REPORT_URLS.electricity2026Demand,
      slug: 'iea-electricity-2026-demand',
      extension: 'html',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const ieaGridsHtml = await ctx.http.fetch({
      providerId: PROVIDER_IEA_EIA,
      url: IEA_REPORT_URLS.electricity2026Grids,
      slug: 'iea-electricity-2026-grids',
      extension: 'html',
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const ieaPricesHtml = await ctx.http.fetch({
      providerId: PROVIDER_IEA_EIA,
      url: IEA_REPORT_URLS.electricity2026Prices,
      slug: 'iea-electricity-2026-prices',
      extension: 'html',
      timeoutMs: 60_000,
      signal: ctx.signal
    })

    const eiaResult = parseEiaSalesRevenueWorkbook(eiaXlsx.bytes, SRC_EIA_861M)
    const ieaAiRows = parseIeaEnergyAndAiDemand(ieaAiHtml.text(), SRC_IEA_ENERGY_AI_DEMAND)
    const ieaGridRows = parseIeaGridsQueues(ieaGridsHtml.text(), SRC_IEA_ELEC_2026_GRIDS)
    const ieaPriceRows = parseIeaLargeIndustrialPrices(ieaPricesHtml.text(), SRC_IEA_ELEC_2026_PRICES)
    const lbnlRows = buildLbnlOstiVerifiedSeries()
    const csoRows = buildCsoIrelandSeries()

    const allSeriesRows: MacroEconomicSeriesInput[] = [
      ...lbnlRows,
      ...eiaResult.rows,
      ...ieaAiRows,
      ...ieaGridRows,
      ...ieaPriceRows,
      ...csoRows
    ]

    // Deterministic captured_at from cache metadata (zero clock drift on offline replay!)
    const sources: PrimarySource[] = [
      {
        source_id: SRC_LBNL_QUEUED_UP_2026,
        source_kind: 'dataset',
        title: meta2026.title,
        authors_or_org: 'Lawrence Berkeley National Laboratory (Rand et al.) / DOE OSTI',
        published_at: meta2026.publicationDate,
        captured_at: pdfQueuedUp2026.fetchedAt,
        canonical_url: 'https://www.osti.gov/biblio/3376147',
        wayback_url: OSTI_PDF_URLS.queuedUp2026,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: pdfQueuedUp2026.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_LBNL_QUEUED_UP_2025,
        source_kind: 'dataset',
        title: meta2025.title,
        authors_or_org: 'Lawrence Berkeley National Laboratory (Rand et al.) / DOE OSTI',
        published_at: meta2025.publicationDate,
        captured_at: osti2025Json.fetchedAt,
        canonical_url: 'https://www.osti.gov/biblio/3008763',
        wayback_url: OSTI_RECORD_URLS.queuedUp2025,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: osti2025Json.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_LBNL_DC_ENERGY_2025_UPDATE,
        source_kind: 'policy_doc',
        title: `${metaDc2025.title} (LBNL-2001758, DOI 10.71468/P1RP4F)`,
        authors_or_org: 'Lawrence Berkeley National Laboratory (Smith et al.) / DOE OSTI',
        published_at: metaDc2025.publicationDate,
        captured_at: pdfDc2025.fetchedAt,
        canonical_url: 'https://www.osti.gov/biblio/3374245',
        wayback_url: OSTI_PDF_URLS.dcEnergy2025Update,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: pdfDc2025.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_EIA_861M,
        source_kind: 'dataset',
        title:
          'U.S. EIA Form EIA-861M — Electric Power Monthly Sales, Revenue, and Average Retail Price (2010–2026-YTD10)',
        authors_or_org: 'U.S. Energy Information Administration (EIA)',
        published_at: '2026-12-23',
        captured_at: eiaXlsx.fetchedAt,
        canonical_url: EIA_SALES_REVENUE_XLSX_URL,
        wayback_url: 'https://www.eia.gov/electricity/data/eia861m/',
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: eiaXlsx.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_IEA_ENERGY_AI_DEMAND,
        source_kind: 'policy_doc',
        title: 'IEA — Energy and AI: Energy Demand from AI (Global & Regional Scenarios 2020–2035)',
        authors_or_org: 'International Energy Agency (IEA)',
        published_at: '2025-04-10',
        captured_at: ieaAiHtml.fetchedAt,
        canonical_url: IEA_REPORT_URLS.energyAndAiDemand,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: ieaAiHtml.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_IEA_ELEC_2026_DEMAND,
        source_kind: 'policy_doc',
        title: 'IEA — Electricity 2026: Demand (Data Centre Growth Contributions 2015–2030)',
        authors_or_org: 'International Energy Agency (IEA)',
        published_at: '2026-02-06',
        captured_at: ieaDemandHtml.fetchedAt,
        canonical_url: IEA_REPORT_URLS.electricity2026Demand,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: ieaDemandHtml.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_IEA_ELEC_2026_GRIDS,
        source_kind: 'policy_doc',
        title: 'IEA — Electricity 2026: Grids (Global Connection Queues & GETs Hosting Capacity Unlock)',
        authors_or_org: 'International Energy Agency (IEA)',
        published_at: '2026-02-06',
        captured_at: ieaGridsHtml.fetchedAt,
        canonical_url: IEA_REPORT_URLS.electricity2026Grids,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: ieaGridsHtml.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      },
      {
        source_id: SRC_IEA_ELEC_2026_PRICES,
        source_kind: 'policy_doc',
        title:
          'IEA — Electricity 2026: Prices (Large-Industrial Energy-Intensive Rates & Negative-Price Hours 2019–2025)',
        authors_or_org: 'International Energy Agency (IEA)',
        published_at: '2026-02-06',
        captured_at: ieaPricesHtml.fetchedAt,
        canonical_url: IEA_REPORT_URLS.electricity2026Prices,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'structured_digest_only',
        content_sha256: ieaPricesHtml.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
    ]

    const excludedTotal =
      eiaResult.excludedYtdVolumeCount + eiaResult.excludedNonTargetStateCount + eiaResult.excludedFootnoteRowCount
    ctx.prisma.recordIdentified(allSeriesRows.length + excludedTotal)
    ctx.prisma.recordScreened(allSeriesRows.length + excludedTotal)
    ctx.prisma.recordIncluded(allSeriesRows.length)
    if (eiaResult.excludedYtdVolumeCount > 0) {
      ctx.prisma.recordExcluded('partial_year_2026_ytd_excluded_from_annual_twh', eiaResult.excludedYtdVolumeCount)
    }
    if (eiaResult.excludedNonTargetStateCount > 0) {
      ctx.prisma.recordExcluded(
        'non_hub_us_states_outside_p403_top16_plus_or_ca',
        eiaResult.excludedNonTargetStateCount
      )
    }
    if (eiaResult.excludedFootnoteRowCount > 0) {
      ctx.prisma.recordExcluded('eia_xlsx_header_and_footnote_rows', eiaResult.excludedFootnoteRowCount)
    }

    return {
      databasesQueried: [PROVIDER_LBNL, PROVIDER_IEA_EIA],
      searchQueryExact:
        'osti:{3376147,3008763,3374245} + eia861m:sales_revenue.xlsx(19-geos) + iea:{energy-and-ai,electricity-2026} + cso-ie:Table1(2015-2025)',
      tables: {
        sources,
        macro_labor_series: allSeriesRows
      }
    }
  }
}
