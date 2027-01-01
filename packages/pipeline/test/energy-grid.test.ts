import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import {
  buildMacroSeriesObsId,
  EIA_SALES_REVENUE_XLSX_URL,
  energyGridAdapter,
  extractIeaEmbeddedCharts,
  IEA_REPORT_URLS,
  OSTI_PDF_URLS,
  OSTI_RECORD_URLS,
  parseEiaSalesRevenueWorkbook,
  parseIeaDelimitedChart,
  parseIeaEnergyAndAiDemand,
  parseIeaGridsQueues,
  parseIeaLargeIndustrialPrices,
  runAdapter,
  verifyOstiRecordMetadata
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

/**
 * Minimal pure-TS ZIP writer (deflate) for deterministic XLSX unit test fixtures.
 */
const buildMinimalZip = (files: Readonly<Record<string, string>>): Uint8Array => {
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const centralDir: Uint8Array[] = []
  let offset = 0

  const writeU16 = (view: DataView, pos: number, val: number): void => view.setUint16(pos, val, true)
  const writeU32 = (view: DataView, pos: number, val: number): void => view.setUint32(pos, val, true)

  const crcTable = new Uint32Array(256)
  for (let i = 0; i < 256; i += 1) {
    let c = i
    for (let j = 0; j < 8; j += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    crcTable[i] = c >>> 0
  }
  const crc32 = (data: Uint8Array): number => {
    let c = 0xffffffff
    for (const byte of data) {
      c = (crcTable[(c ^ byte) & 0xff] ?? 0) ^ (c >>> 8)
    }
    return (c ^ 0xffffffff) >>> 0
  }

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = encoder.encode(name)
    const raw = encoder.encode(content)
    const compressed = new Uint8Array(deflateRawSync(raw))
    const crc = crc32(raw)

    const local = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(local.buffer)
    writeU32(lv, 0, 0x04034b50)
    writeU16(lv, 4, 20)
    writeU16(lv, 6, 0)
    writeU16(lv, 8, 8)
    writeU32(lv, 14, crc)
    writeU32(lv, 18, compressed.length)
    writeU32(lv, 22, raw.length)
    writeU16(lv, 26, nameBytes.length)
    local.set(nameBytes, 30)

    chunks.push(local, compressed)

    const cd = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(cd.buffer)
    writeU32(cv, 0, 0x02014b50)
    writeU16(cv, 4, 20)
    writeU16(cv, 6, 20)
    writeU16(cv, 10, 8)
    writeU32(cv, 16, crc)
    writeU32(cv, 20, compressed.length)
    writeU32(cv, 24, raw.length)
    writeU16(cv, 28, nameBytes.length)
    writeU32(cv, 42, offset)
    cd.set(nameBytes, 46)
    centralDir.push(cd)

    offset += local.length + compressed.length
  }

  const cdSize = centralDir.reduce((s, b) => s + b.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  writeU32(ev, 0, 0x06054b50)
  writeU16(ev, 8, centralDir.length)
  writeU16(ev, 10, centralDir.length)
  writeU32(ev, 12, cdSize)
  writeU32(ev, 16, offset)

  const all = [...chunks, ...centralDir, eocd]
  const total = all.reduce((s, b) => s + b.length, 0)
  const out = new Uint8Array(total)
  let pos = 0
  for (const part of all) {
    out.set(part, pos)
    pos += part.length
  }
  return out
}

const xmlCell = (ref: string, val: string, isStr = false): string =>
  isStr ? `<c r="${ref}" t="inlineStr"><is><t>${val}</t></is></c>` : `<c r="${ref}"><v>${val}</v></c>`

const buildFixtureEiaXlsx = (): Uint8Array => {
  const workbookXml = `<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="State-YTD-States" sheetId="1" r:id="rId1"/><sheet name="US-YTD" sheetId="2" r:id="rId2"/><sheet name="Monthly-States" sheetId="3" r:id="rId3"/></sheets></workbook>`
  const relsXml = `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Target="worksheets/sheet3.xml"/></Relationships>`

  const stateYtdXml = `<?xml version="1.0"?><worksheet><sheetData>
    <row r="1">${xmlCell('D1', 'RESIDENTIAL', true)}${xmlCell('H1', 'COMMERCIAL', true)}${xmlCell('L1', 'INDUSTRIAL', true)}${xmlCell('T1', 'TOTAL', true)}</row>
    <row r="2">${xmlCell('A2', 'Year', true)}${xmlCell('B2', 'State', true)}${xmlCell('C2', 'Data Status', true)}${xmlCell('G2', 'Price', true)}${xmlCell('I2', 'Sales', true)}${xmlCell('K2', 'Price', true)}${xmlCell('M2', 'Sales', true)}${xmlCell('O2', 'Price', true)}${xmlCell('U2', 'Sales', true)}</row>
    <row r="3">${xmlCell('A3', '2026')}${xmlCell('B3', 'VA', true)}${xmlCell('C3', 'Preliminary', true)}${xmlCell('G3', '17.09')}${xmlCell('I3', '75809582')}${xmlCell('K3', '11.30')}${xmlCell('M3', '11178771')}${xmlCell('O3', '10.07')}${xmlCell('U3', '127128578')}</row>
    <row r="4">${xmlCell('A4', '2025')}${xmlCell('B4', 'VA', true)}${xmlCell('C4', 'Final', true)}${xmlCell('G4', '15.28')}${xmlCell('I4', '86624448')}${xmlCell('K4', '9.95')}${xmlCell('M4', '13497696')}${xmlCell('O4', '9.49')}${xmlCell('U4', '147590481')}</row>
    <row r="5">${xmlCell('A5', '2025')}${xmlCell('B5', 'AK', true)}${xmlCell('C5', 'Final', true)}${xmlCell('G5', '25.00')}${xmlCell('I5', '1000000')}${xmlCell('K5', '21.00')}${xmlCell('M5', '500000')}${xmlCell('O5', '19.00')}${xmlCell('U5', '2500000')}</row>
    <row r="6">${xmlCell('A6', 'Footnote: EIA source note.', true)}</row>
  </sheetData></worksheet>`

  const usYtdXml = `<?xml version="1.0"?><worksheet><sheetData>
    <row r="1">${xmlCell('H1', 'COMMERCIAL', true)}${xmlCell('L1', 'INDUSTRIAL', true)}</row>
    <row r="2">${xmlCell('A2', 'Year', true)}${xmlCell('B2', 'MONTH', true)}${xmlCell('C2', 'Data Status', true)}${xmlCell('K2', 'Price', true)}${xmlCell('O2', 'Price', true)}</row>
    <row r="3">${xmlCell('A3', '2026')}${xmlCell('B3', '.', true)}${xmlCell('C3', 'Preliminary', true)}${xmlCell('K3', '14.07')}${xmlCell('O3', '9.14')}</row>
    <row r="4">${xmlCell('A4', '2026')}${xmlCell('B4', '10')}${xmlCell('C4', 'Preliminary', true)}${xmlCell('K4', '14.06')}${xmlCell('O4', '9.16')}</row>
    <row r="5">${xmlCell('A5', '2025')}${xmlCell('B5', '12')}${xmlCell('C5', 'Final', true)}${xmlCell('K5', '13.10')}${xmlCell('O5', '8.20')}</row>
  </sheetData></worksheet>`

  const monthlyStatesXml = `<?xml version="1.0"?><worksheet><sheetData>
    <row r="1">${xmlCell('I1', 'COMMERCIAL', true)}${xmlCell('M1', 'INDUSTRIAL', true)}</row>
    <row r="2">${xmlCell('A2', 'Year', true)}${xmlCell('B2', 'Month', true)}${xmlCell('C2', 'State', true)}${xmlCell('D2', 'Data Status', true)}${xmlCell('L2', 'Price', true)}${xmlCell('P2', 'Price', true)}</row>
    <row r="3">${xmlCell('A3', '2026')}${xmlCell('B3', '10')}${xmlCell('C3', 'TX', true)}${xmlCell('D3', 'Preliminary', true)}${xmlCell('L3', '8.75')}${xmlCell('P3', '6.90')}</row>
    <row r="4">${xmlCell('A4', '2025')}${xmlCell('B4', '12')}${xmlCell('C4', 'VA', true)}${xmlCell('D4', 'Final', true)}${xmlCell('L4', '10.12')}${xmlCell('P4', '9.45')}</row>
    <row r="5">${xmlCell('A5', '2025')}${xmlCell('B5', '12')}${xmlCell('C5', 'WI', true)}${xmlCell('D5', 'Final', true)}${xmlCell('L5', '11.00')}${xmlCell('P5', '8.00')}</row>
  </sheetData></worksheet>`

  return buildMinimalZip({
    'xl/workbook.xml': workbookXml,
    'xl/_rels/workbook.xml.rels': relsXml,
    'xl/worksheets/sheet1.xml': stateYtdXml,
    'xl/worksheets/sheet2.xml': usYtdXml,
    'xl/worksheets/sheet3.xml': monthlyStatesXml
  })
}

describe('energy-grid adapter (#40, P4.18)', () => {
  test('parseEiaSalesRevenueWorkbook isolates 2026-YTD10 prices, excludes YTD TWh, and extracts US-YTD + Monthly-States', () => {
    const res = parseEiaSalesRevenueWorkbook(buildFixtureEiaXlsx(), 'src-eia-test')

    expect(res.latestYtdPeriod).toBe('2026-YTD10')
    expect(res.excludedYtdVolumeCount).toBe(3)
    expect(res.excludedNonTargetStateCount).toBe(1)
    expect(res.excludedFootnoteRowCount).toBe(2)

    // 2026-YTD10 VA has 3 price rows and ZERO retail sales TWh rows
    const va2026 = res.rows.filter((r) => r.region_or_segment === 'VA' && r.period === '2026-YTD10')
    expect(va2026.length).toBe(3)
    expect(va2026.every((r) => r.period_granularity === 'ytd' && r.observation_kind === 'actual_preliminary')).toBe(
      true
    )
    expect(va2026.some((r) => r.metric_name === 'electricity_retail_sales_twh')).toBe(false)

    // 2025 VA has 3 price rows + 3 full-year TWh rows (MWh / 1e6)
    const va2025 = res.rows.filter((r) => r.region_or_segment === 'VA' && r.period === '2025')
    expect(va2025.length).toBe(6)
    expect(va2025.find((r) => r.series_id === 'eia-861m-sales-commercial')?.value).toBe(86.624)
    expect(va2025.find((r) => r.series_id === 'eia-861m-sales-industrial')?.value).toBe(13.498)
    expect(va2025.find((r) => r.series_id === 'eia-861m-sales-total')?.value).toBe(147.59)

    // US-YTD monthly skips "." rollup and extracts 2026-10 + 2025-12
    const usMonthly = res.rows.filter((r) => r.region_or_segment === 'US' && r.period_granularity === 'monthly')
    expect(usMonthly.length).toBe(4)
    expect(
      usMonthly.find((r) => r.period === '2026-10' && r.metric_name === 'industrial_electricity_price')?.value
    ).toBe(9.16)
    expect(
      usMonthly.find((r) => r.period === '2025-12' && r.metric_name === 'commercial_electricity_price')
        ?.observation_kind
    ).toBe('actual_final')

    // Monthly-States includes TX/VA benchmarks and excludes WI
    const txMonthly = res.rows.filter((r) => r.region_or_segment === 'TX' && r.period === '2026-10')
    expect(txMonthly.length).toBe(2)
    expect(res.rows.some((r) => r.region_or_segment === 'WI')).toBe(false)
  })

  test('extractIeaEmbeddedCharts & parseIeaDelimitedChart handle semicolon tabs, null tokens, and wide-format CSV', () => {
    const html = `
      <div data-chart-csv=";United States;China;Europe;Asia excluding China;Rest of world&#10;2024;182.61;101.85;67.83;43.20;20.37&#10;2030;425.73;277.30;113.44;89.10;40.13"></div>
      <div data-chart-csv=";Historical;Base;Lift-Off;High Efficiency;Headwinds&#10;2024;416;416;416;416;416&#10;2030;null;946;1264;792;669&#10;2035;null;1193;1719;972;\t707"></div>
    `
    const charts = extractIeaEmbeddedCharts(html)
    expect(charts.length).toBe(2)
    const tbl = parseIeaDelimitedChart(charts[1] ?? '', ';')
    expect(tbl.rows[1]?.[1]).toBeNull()
    expect(tbl.rows[2]?.[5]).toBe('707')

    const demandRows = parseIeaEnergyAndAiDemand(html, 'src-iea-ai-test')
    expect(demandRows.find((r) => r.region_or_segment === 'us_national' && r.period === '2030')?.value).toBe(425.73)
    expect(demandRows.find((r) => r.region_or_segment === 'global_headwinds' && r.period === '2035')?.value).toBe(707)
    expect(
      demandRows.find(
        (r) =>
          r.region_or_segment === 'global_base' &&
          r.period === '2030' &&
          r.metric_name === 'datacenter_electricity_share_pct'
      )?.value
    ).toBe(3.0)

    const gridsHtml = `<div data-chart-csv=",Late stage,Under review&#10;Renewables,599,1074&#10;Utility-scale batteries,253,397"></div>`
    const gridRows = parseIeaGridsQueues(gridsHtml, 'src-iea-grids-test')
    expect(gridRows.find((r) => r.region_or_segment === 'global_total_late_and_review')?.value).toBe(2323)

    const pricesHtml = `<div data-chart-csv=",2019,2020,2021,2022,2023,2024,2025&#10;EU,67,62,94,160,122,99,107&#10;United States,45,36,39,46,58,49,50&#10;Norway,42,33,44,57,44,37,36"></div>`
    const priceRows = parseIeaLargeIndustrialPrices(pricesHtml, 'src-iea-prices-test')
    expect(priceRows.find((r) => r.country_iso2 === 'EU' && r.period === '2025')?.value).toBe(107)
    expect(priceRows.find((r) => r.country_iso2 === 'US' && r.period === '2025')?.unit).toBe('usd_per_mwh')
  })

  test('verifyOstiRecordMetadata accepts matching JSON and rejects XML or mismatched DOI/ID', () => {
    const encoder = new TextEncoder()
    const valid = verifyOstiRecordMetadata(
      encoder.encode(
        JSON.stringify([
          {
            osti_id: '3376147',
            doi: '10.2172/3376147',
            title: 'Queued Up 2026',
            publication_date: '2026-06-30T00:00:00Z'
          }
        ])
      ),
      '3376147',
      '10.2172/3376147'
    )
    expect(valid.publicationDate).toBe('2026-06-30')

    expect(() =>
      verifyOstiRecordMetadata(encoder.encode('<records><record/></records>'), '3008763', '10.2172/3008763')
    ).toThrow('returned XML instead of JSON')
    expect(() =>
      verifyOstiRecordMetadata(
        encoder.encode(JSON.stringify([{ osti_id: '999', doi: '10.2172/3376147' }])),
        '3376147',
        '10.2172/3376147'
      )
    ).toThrow('OSTI ID mismatch')
    expect(() =>
      verifyOstiRecordMetadata(
        encoder.encode(JSON.stringify([{ osti_id: '3376147', doi: '10.9999/wrong' }])),
        '3376147',
        '10.2172/3376147'
      )
    ).toThrow('OSTI DOI mismatch')
  })

  test('buildMacroSeriesObsId is deterministic and separates observation_kind & region_or_segment', () => {
    const a = buildMacroSeriesObsId(
      'iea-eia-energy',
      'US',
      'TX',
      'industrial_electricity_price',
      '2025',
      'actual_final',
      'p-ind'
    )
    const b = buildMacroSeriesObsId(
      'iea-eia-energy',
      'US',
      'TX',
      'industrial_electricity_price',
      '2025',
      'actual_preliminary',
      'p-ind'
    )
    const c = buildMacroSeriesObsId(
      'iea-eia-energy',
      'US',
      'VA',
      'industrial_electricity_price',
      '2025',
      'actual_final',
      'p-ind'
    )
    expect(a).toBe(
      buildMacroSeriesObsId(
        'iea-eia-energy',
        'US',
        'TX',
        'industrial_electricity_price',
        '2025',
        'actual_final',
        'p-ind'
      )
    )
    expect(a).not.toBe(b)
    expect(a).not.toBe(c)
  })

  test('runAdapter offline replay yields 0 added / 0 updated / 0 conflicts across two cached runs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-energy-replay-'))
    const encoder = new TextEncoder()
    const fixtureXlsx = buildFixtureEiaXlsx()
    const mockFetch = async (input: string | URL | Request): Promise<Response> => {
      const url = String(input)
      if (url === OSTI_RECORD_URLS.queuedUp2026) {
        return Response.json([
          {
            osti_id: '3376147',
            doi: '10.2172/3376147',
            title: 'Queued Up 2026',
            publication_date: '2026-06-30T00:00:00Z'
          }
        ])
      }
      if (url === OSTI_RECORD_URLS.queuedUp2025) {
        return Response.json([
          {
            osti_id: '3008763',
            doi: '10.2172/3008763',
            title: 'Queued Up 2025',
            publication_date: '2025-12-01T00:00:00Z'
          }
        ])
      }
      if (url === OSTI_RECORD_URLS.dcEnergy2025Update) {
        return Response.json([
          {
            osti_id: '3374245',
            doi: '10.71468/P1RP4F',
            title: 'US DC Energy 2025 Update',
            publication_date: '2026-06-18T00:00:00Z'
          }
        ])
      }
      if (url === OSTI_PDF_URLS.queuedUp2026 || url === OSTI_PDF_URLS.dcEnergy2025Update) {
        return new Response(encoder.encode('%PDF-1.4 fixture'), { headers: { 'content-type': 'application/pdf' } })
      }
      if (url === EIA_SALES_REVENUE_XLSX_URL) {
        return new Response(fixtureXlsx, {
          headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        })
      }
      if (url === IEA_REPORT_URLS.energyAndAiDemand) {
        return new Response(
          `<div data-chart-csv=";United States;China;Europe;Asia excluding China;Rest of world&#10;2024;182.61;101.85;67.83;43.20;20.37&#10;2030;425.73;277.30;113.44;89.10;40.13"></div>
           <div data-chart-csv=";Historical;Base;Lift-Off;High Efficiency;Headwinds&#10;2024;416;416;416;416;416&#10;2030;null;946;1264;792;669"></div>`,
          { headers: { 'content-type': 'text/html' } }
        )
      }
      if (url === IEA_REPORT_URLS.electricity2026Demand) {
        return new Response('<html><body>Demand fixture</body></html>', { headers: { 'content-type': 'text/html' } })
      }
      if (url === IEA_REPORT_URLS.electricity2026Grids) {
        return new Response(
          `<div data-chart-csv=",Late stage,Under review&#10;Renewables,599,1074&#10;Utility-scale batteries,253,397"></div>`,
          {
            headers: { 'content-type': 'text/html' }
          }
        )
      }
      if (url === IEA_REPORT_URLS.electricity2026Prices) {
        return new Response(
          `<div data-chart-csv=",2019,2020,2021,2022,2023,2024,2025&#10;EU,67,62,94,160,122,99,107&#10;United States,45,36,39,46,58,49,50"></div>`,
          {
            headers: { 'content-type': 'text/html' }
          }
        )
      }
      return new Response('Not found', { status: 404 })
    }

    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      // Keep fixture test hermetic against post-merge canonical data
      const energySourceIds = new Set([
        'src-lbnl-queued-up-2026',
        'src-lbnl-queued-up-2025',
        'src-lbnl-us-dc-energy-2025-update',
        'src-eia-form-861m-sales-revenue-2026',
        'src-iea-energy-and-ai-demand-2025',
        'src-iea-electricity-2026-demand',
        'src-iea-electricity-2026-grids',
        'src-iea-electricity-2026-prices'
      ])
      writeFileSync(join(tmp, 'data', 'macro', 'macro-labor-series.jsonl'), '', 'utf-8')
      const sourcesPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const filteredSources = readFileSync(sourcesPath, 'utf-8')
        .split(/\r?\n/)
        .filter((line) => {
          if (line.trim().length === 0) return false
          try {
            const parsed = JSON.parse(line) as { source_id?: string }
            return !energySourceIds.has(parsed.source_id ?? '')
          } catch {
            return true
          }
        })
        .join('\n')
      writeFileSync(sourcesPath, `${filteredSources}\n`, 'utf-8')
      const fixedNow = () => new Date('2026-12-26T16:20:00Z')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(energyGridAdapter, {
        rootDir: tmp,
        cacheDir,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {},
        dryRun: true
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')
      const macro1 = run1.staged.tableDiffs.find((d) => d.table === 'macro_labor_series')
      expect(macro1?.added.length).toBeGreaterThan(100)
      expect(macro1?.conflicts.length).toBe(0)

      // Replay offline with a different wall-clock timestamp — must stay 100% deterministic
      const run2 = await runAdapter(energyGridAdapter, {
        rootDir: tmp,
        cacheDir,
        mode: 'offline',
        nowFn: () => new Date('2026-12-27T01:00:00Z'),
        sleepFn: async () => {},
        dryRun: true
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      const macro2 = run2.staged.tableDiffs.find((d) => d.table === 'macro_labor_series')
      const src2 = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      expect(macro2?.added.length).toBe(macro1?.added.length)
      expect(src2?.added.length).toBe(8)
      expect(macro2?.conflicts.length).toBe(0)
      // Verify captured_at is locked to cache fetchedAt, not wall clock
      const firstSrc = src2?.added[0] as Readonly<Record<string, unknown>> | undefined
      expect(firstSrc?.captured_at).toBe('2026-12-26T16:20:00.000Z')

      // Check real cached repo file parses cleanly with zero errors if present
      const realXlsxPath = join(REPO_ROOT, '.cache/raw/iea-eia-energy/2026-12-26/eia-861m-sales-revenue-52bbd7c7.xlsx')
      const maybeReal = (() => {
        try {
          return readFileSync(realXlsxPath)
        } catch {
          return null
        }
      })()
      if (maybeReal) {
        const realParsed = parseEiaSalesRevenueWorkbook(new Uint8Array(maybeReal), 'src-eia-real')
        expect(realParsed.latestYtdPeriod).toBe('2026-YTD10')
        expect(realParsed.excludedYtdVolumeCount).toBe(57)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
