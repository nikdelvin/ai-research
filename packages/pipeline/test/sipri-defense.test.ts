import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import {
  CRS_R45178_URL,
  composeDefenseBudgetsPanel,
  DARPA_ABOUT_URL,
  DEFENSESCOOP_FY26_URL,
  DOD_FY26_OVERVIEW_URL,
  EC_AI_FACTORIES_URL,
  FRED_FDEFX_URL,
  INDIAAI_COMPUTE_URL,
  ISED_CANADA_AI_URL,
  NATO_HAGUE_URL,
  P7W1_DEFENSE_SOURCE_IDS,
  P703_ALL_SOURCE_IDS,
  PIF_ARAMCO_HUMAIN_2026_URL,
  PIF_HUMAIN_2025_URL,
  parseSipriCountrySheet,
  parseSipriNumber,
  parseSipriRegionalTotals,
  parseWorldBankMilexJson,
  parseXlsxSheetGrids,
  REQUIRED_DEFENSE_CODES_26,
  runAdapter,
  SIPRI_ENTITY_MAP_24,
  SIPRI_TRENDS_URL,
  SIPRI_XLSX_URL,
  SRC_P703_DOD_FY26_OVERVIEW,
  SRC_P703_SIPRI_XLSX,
  sipriDefenseAdapter,
  UK_COMPUTE_URL,
  USASPENDING_097_URL,
  WB_MILEX_GDP_URL,
  WB_MILEX_USD_URL,
  WIKI_INDIAAI_URL,
  WIKI_MGX_URL
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const buildMinimalZip = (files: Readonly<Record<string, string>>): Uint8Array => {
  const encoder = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = encoder.encode(name)
    const rawBytes = encoder.encode(content)
    const compBytes = new Uint8Array(deflateRawSync(rawBytes))

    const local = new Uint8Array(30 + nameBytes.length + compBytes.length)
    const lv = new DataView(local.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(8, 8, true)
    lv.setUint32(18, compBytes.length, true)
    lv.setUint32(22, rawBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    local.set(nameBytes, 30)
    local.set(compBytes, 30 + nameBytes.length)
    localParts.push(local)

    const cd = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(cd.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(10, 8, true)
    cv.setUint32(20, compBytes.length, true)
    cv.setUint32(24, rawBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint32(42, offset, true)
    cd.set(nameBytes, 46)
    centralParts.push(cd)
    offset += local.length
  }

  const cdSize = centralParts.reduce((a, b) => a + b.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, centralParts.length, true)
  ev.setUint16(10, centralParts.length, true)
  ev.setUint32(12, cdSize, true)
  ev.setUint32(16, offset, true)

  const total = offset + cdSize + eocd.length
  const out = new Uint8Array(total)
  let pos = 0
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, pos)
    pos += p.length
  }
  return out
}

const buildSipriFixtureXlsx = (): Uint8Array => {
  const shared = [
    'Military expenditure banner © SIPRI 2026',
    'Country',
    'Notes',
    'Reporting year',
    'United States of America',
    '44',
    'Germany',
    'Russia',
    'USSR',
    'United Arab Emirates',
    'China',
    'Ukraine',
    'Region',
    'World',
    '2025 (current prices)',
    '...',
    '…',
    'xxx'
  ]
  const ssXml = `<?xml version="1.0" encoding="UTF-8"?><sst>${shared.map((s) => `<si><t>${s}</t></si>`).join('')}</sst>`
  const sIdx = (label: string): number => shared.indexOf(label)

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>
    <sheet name="Current US$" sheetId="1" r:id="rId1"/>
    <sheet name="Constant (2024) US$" sheetId="2" r:id="rId2"/>
    <sheet name="Share of GDP" sheetId="3" r:id="rId3"/>
    <sheet name="Share of Govt. spending" sheetId="4" r:id="rId4"/>
    <sheet name="Regional totals" sheetId="5" r:id="rId5"/>
  </sheets></workbook>`
  const relsXml = `<?xml version="1.0" encoding="UTF-8"?><Relationships>
    <Relationship Id="rId1" Target="worksheets/sheet1.xml"/>
    <Relationship Id="rId2" Target="worksheets/sheet2.xml"/>
    <Relationship Id="rId3" Target="worksheets/sheet3.xml"/>
    <Relationship Id="rId4" Target="worksheets/sheet4.xml"/>
    <Relationship Id="rId5" Target="worksheets/sheet5.xml"/>
  </Relationships>`

  const curSheet = `<worksheet><sheetData>
    <row r="1"><c r="A1" t="s"><v>${sIdx('Military expenditure banner © SIPRI 2026')}</v></c></row>
    <row r="5"><c r="A5" t="s"><v>${sIdx('Country')}</v></c><c r="B5" t="s"><v>${sIdx('Notes')}</v></c><c r="C5"><v>1990</v></c><c r="D5"><v>1992</v></c><c r="E5"><v>2014</v></c><c r="F5"><v>2024</v></c><c r="G5"><v>2025</v></c></row>
    <row r="6"><c r="A6" t="s"><v>${sIdx('United States of America')}</v></c><c r="B6" t="s"><v>${sIdx('44')}</v></c><c r="C6"><v>306170</v></c><c r="D6"><v>305141</v></c><c r="E6"><v>647789</v></c><c r="F6"><v>1004901</v></c><c r="G6"><v>954387</v></c></row>
    <row r="7"><c r="A7" t="s"><v>${sIdx('Germany')}</v></c><c r="C7"><v>42320</v></c><c r="D7"><v>41900</v></c><c r="E7"><v>44650</v></c><c r="F7"><v>86148</v></c><c r="G7"><v>113586</v></c></row>
    <row r="8"><c r="A8" t="s"><v>${sIdx('Russia')}</v></c><c r="C8"><v>99999</v></c><c r="D8"><v>24800</v></c><c r="E8"><v>84696</v></c><c r="F8"><v>149402</v></c><c r="G8"><v>190417</v></c></row>
    <row r="9"><c r="A9" t="s"><v>${sIdx('USSR')}</v></c><c r="C9"><v>200000</v></c><c r="D9" t="s"><v>${sIdx('xxx')}</v></c></row>
    <row r="10"><c r="A10" t="s"><v>${sIdx('United Arab Emirates')}</v></c><c r="E10"><v>22755</v></c><c r="F10"><v>29000</v></c><c r="G10" t="s"><v>${sIdx('...')}</v></c></row>
    <row r="11"><c r="A11" t="s"><v>${sIdx('China')}</v></c><c r="F11"><v>311900</v></c><c r="G11"><v>335524</v></c></row>
    <row r="12"><c r="A12" t="s"><v>${sIdx('Ukraine')}</v></c><c r="G12"><v>84109</v></c></row>
  </sheetData></worksheet>`

  const constSheet = `<worksheet><sheetData>
    <row r="5"><c r="A5" t="s"><v>${sIdx('Country')}</v></c><c r="C5" t="s"><v>${sIdx('Notes')}</v></c><c r="D5"><v>2024</v></c><c r="E5"><v>2025</v></c></row>
    <row r="6"><c r="A6" t="s"><v>${sIdx('United States of America')}</v></c><c r="C6" t="s"><v>${sIdx('44')}</v></c><c r="D6"><v>1004901</v></c><c r="E6"><v>929000</v></c></row>
    <row r="7"><c r="A7" t="s"><v>${sIdx('Germany')}</v></c><c r="D7"><v>86148</v></c><c r="E7"><v>108000</v></c></row>
  </sheetData></worksheet>`

  const gdpSheet = `<worksheet><sheetData>
    <row r="5"><c r="A5" t="s"><v>${sIdx('Country')}</v></c><c r="B5" t="s"><v>${sIdx('Notes')}</v></c><c r="C5"><v>2025</v></c></row>
    <row r="6"><c r="A6" t="s"><v>${sIdx('United States of America')}</v></c><c r="B6" t="s"><v>${sIdx('44')}</v></c><c r="C6"><v>3.1173E-2</v></c></row>
    <row r="7"><c r="A7" t="s"><v>${sIdx('Ukraine')}</v></c><c r="C7"><v>0.39561</v></c></row>
  </sheetData></worksheet>`

  const govtSheet = `<worksheet><sheetData>
    <row r="7"><c r="A7" t="s"><v>${sIdx('Country')}</v></c><c r="B7" t="s"><v>${sIdx('Notes')}</v></c><c r="C7" t="s"><v>${sIdx('Reporting year')}</v></c><c r="D7"><v>2025</v></c></row>
    <row r="8"><c r="A8" t="s"><v>${sIdx('Ukraine')}</v></c><c r="D8"><v>0.629043</v></c></row>
  </sheetData></worksheet>`

  const regSheet = `<worksheet><sheetData>
    <row r="12"><c r="A12" t="s"><v>${sIdx('Region')}</v></c><c r="B12"><v>1991</v></c><c r="C12"><v>2024</v></c><c r="D12"><v>2025</v></c><c r="E12" t="s"><v>${sIdx('2025 (current prices)')}</v></c></row>
    <row r="13"><c r="A13" t="s"><v>${sIdx('World')}</v></c><c r="B13" t="s"><v>${sIdx('…')}</v></c><c r="C13"><v>2692.3076</v></c><c r="D13"><v>2771.2942</v></c><c r="E13"><v>2886.5722</v></c></row>
  </sheetData></worksheet>`

  return buildMinimalZip({
    'xl/sharedStrings.xml': ssXml,
    'xl/workbook.xml': workbookXml,
    'xl/_rels/workbook.xml.rels': relsXml,
    'xl/worksheets/sheet1.xml': curSheet,
    'xl/worksheets/sheet2.xml': constSheet,
    'xl/worksheets/sheet3.xml': gdpSheet,
    'xl/worksheets/sheet4.xml': govtSheet,
    'xl/worksheets/sheet5.xml': regSheet
  })
}

describe('sipri-defense adapter (P7.03)', () => {
  test('parseXlsxSheetGrids keeps exact column alignment when optional Notes cells are omitted', () => {
    const grids = parseXlsxSheetGrids(buildSipriFixtureXlsx())
    const cur = grids.get('Current US$')
    expect(cur).toBeDefined()
    const parsed = parseSipriCountrySheet(cur ?? [], SIPRI_ENTITY_MAP_24, 0.001)
    expect(parsed.values.get('US:2025')).toBe(954.387)
    // Germany omits col_1 (Notes) yet col_6 (2025) MUST remain 113.586 (zero column shift!)
    expect(parsed.values.get('DE:2025')).toBe(113.586)
    expect(parsed.values.get('DE:1990')).toBe(42.32)
    // RU pre-1992 and USSR rows must be excluded; AE post-2014 must be excluded
    expect(parsed.values.has('RU:1990')).toBe(false)
    expect(parsed.values.get('RU:1992')).toBe(24.8)
    expect(parsed.values.get('AE:2014')).toBe(22.755)
    expect(parsed.values.has('AE:2024')).toBe(false)
    expect(parsed.excludedUssrRuPre1992).toBeGreaterThanOrEqual(2)
    expect(parsed.excludedAePost2014).toBe(1)
  })

  test('parseSipriNumber normalizes ASCII, Unicode U+2026 ellipsis, xxx, blanks, and scientific notation', () => {
    expect(parseSipriNumber('...')).toBeNull()
    expect(parseSipriNumber('. .')).toBeNull()
    expect(parseSipriNumber('…')).toBeNull()
    expect(parseSipriNumber('xxx')).toBeNull()
    expect(parseSipriNumber('XXX')).toBeNull()
    expect(parseSipriNumber('   ')).toBeNull()
    expect(parseSipriNumber(undefined)).toBeNull()
    expect(parseSipriNumber('3.1173E-2')).toBeCloseTo(0.031173, 8)
    expect(parseSipriNumber('954,387')).toBe(954387)
  })

  test('unit scaling, World 2025 SIPRI preservation, annualized-flow math, and CN P7.04 handoff', () => {
    expect(REQUIRED_DEFENSE_CODES_26.length).toBe(26)
    const grids = parseXlsxSheetGrids(buildSipriFixtureXlsx())
    const cur = parseSipriCountrySheet(grids.get('Current US$') ?? [], SIPRI_ENTITY_MAP_24, 0.001)
    const cst = parseSipriCountrySheet(grids.get('Constant (2024) US$') ?? [], SIPRI_ENTITY_MAP_24, 0.001)
    const gdp = parseSipriCountrySheet(grids.get('Share of GDP') ?? [], SIPRI_ENTITY_MAP_24, 100)
    const govt = parseSipriCountrySheet(grids.get('Share of Govt. spending') ?? [], SIPRI_ENTITY_MAP_24, 100)
    const world = parseSipriRegionalTotals(grids.get('Regional totals') ?? [])
    expect(world.const2024UsdB.has(1991)).toBe(false)
    expect(world.current2025UsdB).toBe(2886.5722)

    const wbUsd = parseWorldBankMilexJson(
      JSON.stringify([
        { page: 1, pages: 1 },
        [
          { countryiso3code: 'WLD', date: '2024', value: 2_667_011_410_322.21 },
          { countryiso3code: 'WLD', date: '2025', value: 2_856_012_677_498.02 },
          { countryiso3code: 'EUU', date: '2025', value: 460_556_066_326.257 },
          { countryiso3code: 'USA', date: '2025', value: 954_387_000_000 }
        ]
      ]),
      1_000_000_000
    )
    const wbGdp = parseWorldBankMilexJson(
      JSON.stringify([
        { page: 1, pages: 1 },
        [
          { countryiso3code: 'WLD', date: '2024', value: 2.4367 },
          { countryiso3code: 'EUU', date: '2025', value: 2.1841 }
        ]
      ]),
      1
    )

    const composed = composeDefenseBudgetsPanel({
      sipriCurrentUsdB: cur.values,
      sipriConst2024UsdB: cst.values,
      sipriPctGdp: gdp.values,
      sipriPctGovt: govt.values,
      sipriWorld: world,
      wbUsdB: wbUsd,
      wbPctGdp: wbGdp
    })

    const byId = new Map(composed.rows.map((r) => [r.record_id, r]))
    expect(byId.get('def-us-2025')?.military_spend_pct_gdp).toBeCloseTo(3.1173, 4)
    expect(byId.get('def-ua-2025')?.military_spend_pct_gdp).toBeCloseTo(39.561, 4)
    expect(byId.get('def-ua-2025')?.military_spend_pct_govt).toBeCloseTo(62.9043, 4)
    // SIPRI World 2025 MUST NOT be overwritten by WB WLD 2025
    expect(byId.get('def-global-2025')?.military_spend_usd_b).toBe(2886.5722)
    expect(byId.get('def-global-2024')?.military_spend_usd_b).toBe(2667.0114)
    expect(byId.get('def-global-1991')).toBeUndefined()
    expect(byId.get('def-eu-2025')?.military_spend_usd_b).toBe(460.5561)
    expect(composed.wbVsSipriWorld2025GapUsdB).toBeCloseTo(-30.5595, 3)

    // CN 2026 omitted & CN AI fields honest null for P7.04 handoff
    expect(byId.has('def-cn-2026')).toBe(false)
    const cnRows = composed.rows.filter((r) => r.country_iso2 === 'CN')
    expect(cnRows.length).toBeGreaterThan(0)
    for (const r of cnRows) {
      expect(r.ai_autonomy_defense_budget_usd_b).toBeNull()
      expect(r.sovereign_compute_fund_usd_b).toBeNull()
      expect(r.darpa_or_defense_rd_usd_b).toBeNull()
    }

    // Annualized flow <= pledge / horizon + 0.5 on every overlay
    for (const r of composed.rows) {
      if (
        r.sovereign_compute_fund_usd_b !== null &&
        r.sovereign_compute_pledge_total_usd_b !== null &&
        r.sovereign_compute_horizon_years !== null
      ) {
        expect(r.sovereign_compute_fund_usd_b).toBeLessThanOrEqual(
          r.sovereign_compute_pledge_total_usd_b / r.sovereign_compute_horizon_years + 0.5
        )
      }
    }

    // Reject inflated annualized flow
    expect(() =>
      composeDefenseBudgetsPanel({
        sipriCurrentUsdB: new Map(),
        sipriConst2024UsdB: new Map(),
        sipriPctGdp: new Map(),
        sipriPctGovt: new Map(),
        sipriWorld: { const2024UsdB: new Map(), current2025UsdB: null },
        wbUsdB: new Map(),
        wbPctGdp: new Map(),
        overlays: [
          {
            code: 'EU',
            year: 2025,
            darpaOrDefenseRdUsdB: null,
            aiAutonomyDefenseBudgetUsdB: null,
            sovereignComputeFundUsdB: 10,
            sovereignComputePledgeTotalUsdB: 10,
            sovereignComputeHorizonYears: 5,
            evidenceTier: 'E3_LEGAL_REGULATORY_RECORD',
            budgetScopeNotes: 'Inflated flow test',
            secondarySourceIds: []
          }
        ]
      })
    ).toThrow(/Annualized flow violation/)
  })

  test('src-p703-* URLs are non-bare-root and have zero collisions with pre-P7.03 canonical sources', () => {
    const p703Urls = [
      SIPRI_XLSX_URL,
      SIPRI_TRENDS_URL,
      WB_MILEX_USD_URL,
      WB_MILEX_GDP_URL,
      FRED_FDEFX_URL,
      USASPENDING_097_URL,
      DARPA_ABOUT_URL,
      CRS_R45178_URL,
      NATO_HAGUE_URL,
      EC_AI_FACTORIES_URL,
      UK_COMPUTE_URL,
      INDIAAI_COMPUTE_URL,
      WIKI_INDIAAI_URL,
      WIKI_MGX_URL,
      DEFENSESCOOP_FY26_URL,
      DOD_FY26_OVERVIEW_URL
    ]
    expect(p703Urls.length).toBe(P703_ALL_SOURCE_IDS.length)
    expect(new Set(p703Urls).size).toBe(p703Urls.length)
    for (const u of p703Urls) {
      expect(new URL(u).pathname).not.toBe('/')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .filter((l) => l.length > 0)
    const nonP703Urls = new Set<string>()
    for (const line of srcLines) {
      const row = JSON.parse(line) as { source_id: string; canonical_url: string }
      if (!row.source_id.startsWith('src-p703-') && !row.source_id.startsWith('src-p7w1-')) {
        nonP703Urls.add(row.canonical_url)
      }
    }
    for (const u of [...p703Urls, PIF_HUMAIN_2025_URL, PIF_ARAMCO_HUMAIN_2026_URL, ISED_CANADA_AI_URL]) {
      expect(nonP703Urls.has(u)).toBe(false)
      expect(new URL(u).pathname).not.toBe('/')
    }
    expect(P7W1_DEFENSE_SOURCE_IDS.length).toBe(3)
  })

  test('runAdapter offline replay produces deterministic 0-diff output with honest WAF null SHA', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-sipri-test-'))
    const fixedNow = () => new Date('2026-12-29T12:00:00Z')
    const xlsxBytes = buildSipriFixtureXlsx()
    const mockFetch = async (input: string | URL | Request): Promise<Response> => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      if (url === SIPRI_XLSX_URL) return new Response(new Uint8Array(xlsxBytes), { status: 200 })
      if (url === WB_MILEX_USD_URL) {
        return Response.json([
          { page: 1, pages: 1 },
          [{ countryiso3code: 'EUU', date: '2025', value: 460_556_000_000 }]
        ])
      }
      if (url === WB_MILEX_GDP_URL) {
        return Response.json([{ page: 1, pages: 1 }, [{ countryiso3code: 'EUU', date: '2025', value: 2.1841 }]])
      }
      if (url === USASPENDING_097_URL) return Response.json({ toptier_code: '097', agency_data_by_year: [] })
      if (url === WIKI_MGX_URL) return Response.json({ title: 'MGX Fund Management Limited' })
      if (url === FRED_FDEFX_URL) return new Response('observation_date,FDEFX\n2026-07-01,1232.567\n', { status: 200 })
      return new Response('<html><title>Mock</title><body>ok</body></html>', { status: 200 })
    }

    try {
      const run1 = await runAdapter(sipriDefenseAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        cacheDir: join(tmp, 'cache'),
        stagingBaseDir: join(tmp, 'staging1'),
        runId: 'test-sipri-1',
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      const run2 = await runAdapter(sipriDefenseAdapter, {
        rootDir: tmp,
        mode: 'offline',
        cacheDir: join(tmp, 'cache'),
        stagingBaseDir: join(tmp, 'staging2'),
        runId: 'test-sipri-2',
        fetchFn: async () => {
          throw new Error('offline replay must not hit network')
        },
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      expect(run2.status).toBe('completed')
      if (run1.status !== 'completed' || run2.status !== 'completed') return

      expect(run1.staged.manifest.prismaWarnings).toEqual([])
      expect(run2.staged.manifest.prismaWarnings).toEqual([])
      const def1 = readFileSync(join(tmp, 'staging1', run1.runId, 'tables/defense_budgets.jsonl'), 'utf-8')
      const def2 = readFileSync(join(tmp, 'staging2', run2.runId, 'tables/defense_budgets.jsonl'), 'utf-8')
      const src1 = readFileSync(join(tmp, 'staging1', run1.runId, 'tables/sources.jsonl'), 'utf-8')
      const src2 = readFileSync(join(tmp, 'staging2', run2.runId, 'tables/sources.jsonl'), 'utf-8')
      expect(def1).toBe(def2)
      expect(src1).toBe(src2)
      const defSummary1 = run1.staged.manifest.tables.find((t) => t.table === 'defense_budgets')
      expect(defSummary1?.conflicts).toBe(0)
      expect(defSummary1?.schemaErrors).toBe(0)

      const parsedSources = src1
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as { source_id: string; content_sha256: string | null })
      expect(parsedSources.length).toBe(P703_ALL_SOURCE_IDS.length + P7W1_DEFENSE_SOURCE_IDS.length)
      expect(parsedSources.find((s) => s.source_id === SRC_P703_DOD_FY26_OVERVIEW)?.content_sha256).toBeNull()
      expect(parsedSources.find((s) => s.source_id === SRC_P703_SIPRI_XLSX)?.content_sha256).toMatch(/^[a-f0-9]{64}$/)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
