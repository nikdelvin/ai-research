import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  composeSovereignMacroPanel,
  computeFisherRealRate,
  FRED_10Y_SERIES_BY_ISO2,
  FRED_CSV_BASE_URL,
  FRED_US_TRIANGULATION_SERIES,
  IMF_DATAMAPPER_BASE_URL,
  JST_R6_XLSX_URL,
  jstMaddisonImfAdapter,
  MADDISON_2023_XLSX_URL,
  parseFredAnnualSeries,
  parseImfDataMapperJson,
  parseJstXlsx,
  parseMaddisonXlsx,
  runAdapter,
  SRC_P701_IMF_WEO
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const crc32 = (buf: Uint8Array): number => {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i] ?? 0
    for (let j = 0; j < 8; j += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
    }
  }
  return (c ^ 0xffffffff) >>> 0
}

/**
 * Minimal uncompressed (method 0) ZIP writer for hermetic XLSX unit-test fixtures.
 */
const buildStoredZip = (files: Readonly<Record<string, string>>): Uint8Array => {
  const enc = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = enc.encode(name)
    const dataBytes = enc.encode(content)
    const crc = crc32(dataBytes)

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length)
    const lv = new DataView(local.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(6, 0, true)
    lv.setUint16(8, 0, true)
    lv.setUint16(10, 0, true)
    lv.setUint16(12, 0, true)
    lv.setUint32(14, crc, true)
    lv.setUint32(18, dataBytes.length, true)
    lv.setUint32(22, dataBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    lv.setUint16(28, 0, true)
    local.set(nameBytes, 30)
    local.set(dataBytes, 30 + nameBytes.length)
    localParts.push(local)

    const central = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(central.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(8, 0, true)
    cv.setUint16(10, 0, true)
    cv.setUint16(12, 0, true)
    cv.setUint16(14, 0, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, dataBytes.length, true)
    cv.setUint32(24, dataBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint16(30, 0, true)
    cv.setUint16(32, 0, true)
    cv.setUint16(34, 0, true)
    cv.setUint16(36, 0, true)
    cv.setUint32(38, 0, true)
    cv.setUint32(42, offset, true)
    central.set(nameBytes, 46)
    centralParts.push(central)

    offset += local.length
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(4, 0, true)
  ev.setUint16(6, 0, true)
  const entryCount = Object.keys(files).length
  ev.setUint16(8, entryCount, true)
  ev.setUint16(10, entryCount, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)
  ev.setUint16(20, 0, true)

  const total = offset + centralSize + eocd.length
  const out = new Uint8Array(total)
  let pos = 0
  for (const p of localParts) {
    out.set(p, pos)
    pos += p.length
  }
  for (const p of centralParts) {
    out.set(p, pos)
    pos += p.length
  }
  out.set(eocd, pos)
  return out
}

const buildMiniXlsx = (sheetName: string, rows: readonly (readonly string[])[]): Uint8Array => {
  const colLetter = (idx: number): string => String.fromCharCode(65 + idx)
  const rowXml = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1
      const cXml = cells
        .map((val, cIdx) => {
          const ref = `${colLetter(cIdx)}${rNum}`
          if (/^-?\d+(\.\d+)?$/.test(val)) {
            return `<c r="${ref}"><v>${val}</v></c>`
          }
          const escaped = val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          return `<c r="${ref}" t="inlineStr"><is><t>${escaped}</t></is></c>`
        })
        .join('')
      return `<row r="${rNum}">${cXml}</row>`
    })
    .join('')

  return buildStoredZip({
    'xl/workbook.xml': `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sheetName}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowXml}</sheetData></worksheet>`
  })
}

describe('jst-maddison-imf adapter parsers, zero-splice rules & offline replay', () => {
  test('parseJstXlsx multiplies decimal-ratio debtgdp by 100, keeps ltrate in percent, computes consecutive-year Fisher real rate, and flags crisisJST', () => {
    const xlsx = buildMiniXlsx('Sheet1', [
      ['iso', 'year', 'debtgdp', 'ltrate', 'cpi', 'crisisJST'],
      ['USA', '1998', '0.620', '5.26', '100', '0'],
      ['USA', '1999', '0.591', '5.64', '102', '0'],
      ['USA', '2008', '0.730', '3.66', '125', '1'],
      ['CHN', '2008', '0.300', '4.00', '100', '0']
    ])

    const parsed = parseJstXlsx(xlsx)
    expect(parsed.size).toBe(3)
    const us1999 = parsed.get('US:1999')
    expect(us1999?.debtPctGdp).toBe(59.1)
    expect(us1999?.nominalLongRatePct).toBe(5.64)
    expect(us1999?.fisherRealRatePct).toBe(computeFisherRealRate(5.64, 2))
    expect(us1999?.crisisFlag).toBe(false)

    // Non-consecutive 1999 -> 2008 must NOT compute Fisher real rate
    const us2008 = parsed.get('US:2008')
    expect(us2008?.fisherRealRatePct).toBeNull()
    expect(us2008?.crisisFlag).toBe(true)
    expect(parsed.has('CN:2008')).toBe(false)
  })

  test('parseMaddisonXlsx keeps 30 economies in 1870-2022 constant 2011 Int-$ PPP and drops 2023+', () => {
    const xlsx = buildMiniXlsx('Full data', [
      ['countrycode', 'year', 'gdppc'],
      ['USA', '1999', '45123.5'],
      ['CHN', '2022', '18450'],
      ['CHN', '2023', '19500'],
      ['POL', '2022', '32100'],
      ['BRA', '2022', '15000']
    ])

    const parsed = parseMaddisonXlsx(xlsx)
    expect(parsed.get('US:1999')).toBe(45123.5)
    expect(parsed.get('CN:2022')).toBe(18450)
    expect(parsed.get('PL:2022')).toBe(32100)
    expect(parsed.has('CN:2023')).toBe(false)
    expect(parsed.has('BR:2022')).toBe(false)
  })

  test('parseImfDataMapperJson filters strictly to year <= 2026 and tracks excluded forecast cells', () => {
    const payload = JSON.stringify({
      values: {
        GGXWDG_NGDP: {
          USA: { '2024': 121.0, '2026': 126.5, '2027': 129.8, '2031': 142.0 },
          CHN: { '2026': 96.2, '2028': 108.4 },
          ZZZ: { '2026': 50.0, '2027': 55.0 }
        }
      }
    })
    const res = parseImfDataMapperJson(payload, 'GGXWDG_NGDP', 2026)
    expect(res.values.get('US:2024')).toBe(121)
    expect(res.values.get('US:2026')).toBe(126.5)
    expect(res.values.get('CN:2026')).toBe(96.2)
    expect(res.values.has('US:2027')).toBe(false)
    expect(res.values.has('CN:2028')).toBe(false)
    expect(res.excludedForecastCount).toBe(3)
  })

  test('parseFredAnnualSeries supports both observation_date and DATE headers and skips dot sentinels', () => {
    const csv = ['observation_date,GS10', '2024-12-01,4.39', '2025-01-01,4.63', '2025-02-01,.', '2025-03-01,4.28'].join(
      '\n'
    )
    const res = parseFredAnnualSeries(csv, 2025, 2026)
    expect(res.get(2025)).toBe(4.455)
    expect(res.has(2024)).toBe(false)
  })

  test('composeSovereignMacroPanel enforces zero-splice basis isolation, negative net interest, JP FPP precedence, and honest CN 2025-2026 null yield', () => {
    const composed = composeSovereignMacroPanel({
      jstRows: new Map([
        [
          'JP:2020',
          {
            iso2: 'JP',
            year: 2020,
            debtPctGdp: 258.5,
            nominalLongRatePct: 0.0,
            cpi: 100,
            fisherRealRatePct: 0.2,
            crisisFlag: false
          }
        ]
      ]),
      maddisonGdpPc: new Map([
        ['US:2022', 58000],
        ['US:2023', 60000]
      ]),
      fppIe: new Map([
        ['US:2024', 3.954],
        ['US:2025', 4.1]
      ]),
      fppRltir: new Map([['JP:2020', -0.1]]),
      fppDebt: new Map([['JP:2024', 236.66]]),
      fppPb: new Map([['JP:2024', -3.0]]),
      fppRgc: new Map([['JP:2024', 0.1]]),
      gddDebt: new Map([['JP:2024', 234.0]]),
      weoDebt: new Map([
        ['JP:2024', 213.6],
        ['NO:2025', 42.0],
        ['CN:2026', 96.0],
        ['SG:1999', 85.3]
      ]),
      weoRgc: new Map([
        ['NO:2025', 1.8],
        ['CN:2026', 4.5],
        ['IL:2026', 4.5],
        ['PL:2026', 3.4]
      ]),
      weoCpi: new Map([
        ['NO:2025', 2.5],
        ['CN:2026', 0.8],
        ['IL:2026', 2.1],
        ['PL:2026', 3.6]
      ]),
      fmPrimaryBalance: new Map([
        ['US:2024', -4.2],
        ['NO:2025', 10.0],
        ['US:2025', -3.8]
      ]),
      fmOverallBalance: new Map([
        ['US:2024', -7.386],
        ['NO:2025', 14.941],
        ['US:2025', -7.0]
      ]),
      fred10yByIso2: new Map([
        ['NO', new Map([[2025, 3.9]])],
        ['IL', new Map([[2026, 4.2618]])],
        ['PL', new Map([[2026, 6.0951]])]
      ])
    })

    const byId = new Map(composed.rows.map((r) => [r.record_id, r]))

    const jp2024 = byId.get('sov-jp-2024')
    expect(jp2024?.public_debt_pct_gdp).toBe(236.66)
    expect(jp2024?.debt_source_tag).toBe('imf_fpp')
    expect(jp2024?.crisis_series_covered).toBe(false)

    const us2022 = byId.get('sov-us-2022')
    expect(us2022?.gdp_per_capita_ppp).toBe(58000)
    expect(us2022?.gdp_ppp_basis).toBe('maddison_2011_int_usd')
    expect(byId.get('sov-us-2023')).toBeUndefined()

    const us2024 = byId.get('sov-us-2024')
    expect(us2024?.interest_payments_pct_gdp).toBe(3.954)
    expect(us2024?.interest_basis).toBe('gross_interest_paid_fpp')
    expect(us2024?.net_interest_pct_gdp).toBe(3.186)

    const us2025 = byId.get('sov-us-2025')
    expect(us2025?.interest_payments_pct_gdp).toBeNull()
    expect(us2025?.interest_basis).toBeNull()
    expect(us2025?.net_interest_pct_gdp).toBe(3.2)
    expect(us2025?.observation_kind).toBe('preliminary_or_weo_estimate')

    const no2025 = byId.get('sov-no-2025')
    expect(no2025?.net_interest_pct_gdp).toBe(-4.941)
    expect(no2025?.real_long_rate_pct).toBe(computeFisherRealRate(3.9, 2.5))
    expect(no2025?.real_rate_basis).toBe('fred_oecd_10y_weo_cpi_fisher')

    const cn2026 = byId.get('sov-cn-2026')
    expect(cn2026?.real_long_rate_pct).toBeNull()
    expect(cn2026?.real_rate_basis).toBeNull()
    expect(composed.cnFred10yUnavailableYears).toBe(2)

    const jp2020 = byId.get('sov-jp-2020')
    expect(jp2020?.crisis_series_covered).toBe(true)
    expect(jp2020?.real_long_rate_pct).toBe(-0.1)
    expect(jp2020?.real_rate_basis).toBe('imf_fpp_rltir')

    // R2 D3: SG <= 2020 falls back to IMF WEO debt
    const sg1999 = byId.get('sov-sg-1999')
    expect(sg1999?.public_debt_pct_gdp).toBe(85.3)
    expect(sg1999?.debt_source_tag).toBe('imf_weo_oct2026')
    expect(sg1999?.source_id).toBe(SRC_P701_IMF_WEO)

    // R2 D4: IL and PL map OECD FRED 10Y yields
    expect(FRED_10Y_SERIES_BY_ISO2.IL).toBe('IRLTLT01ILM156N')
    expect(FRED_10Y_SERIES_BY_ISO2.PL).toBe('IRLTLT01PLM156N')
    const il2026 = byId.get('sov-il-2026')
    expect(il2026?.real_rate_basis).toBe('fred_oecd_10y_weo_cpi_fisher')
    expect(il2026?.real_long_rate_pct).toBe(computeFisherRealRate(4.2618, 2.1))
    const pl2026 = byId.get('sov-pl-2026')
    expect(pl2026?.real_rate_basis).toBe('fred_oecd_10y_weo_cpi_fisher')
    expect(pl2026?.real_long_rate_pct).toBe(computeFisherRealRate(6.0951, 3.6))
  })

  test('all 9 src-p701-* URLs are dedicated non-bare-root and do not collide with any pre-P7.01 canonical source URL', () => {
    const p701Urls = [
      JST_R6_XLSX_URL,
      MADDISON_2023_XLSX_URL,
      `${IMF_DATAMAPPER_BASE_URL}/ie`,
      `${IMF_DATAMAPPER_BASE_URL}/GG_DEBT_GDP`,
      `${IMF_DATAMAPPER_BASE_URL}/GGXWDG_NGDP`,
      `${IMF_DATAMAPPER_BASE_URL}/GGXONLB_G01_GDP_PT`,
      `${FRED_CSV_BASE_URL}GS10`,
      `${FRED_CSV_BASE_URL}IRLTLT01DEM156N`,
      `${FRED_CSV_BASE_URL}FYOIGDA188S`
    ]
    expect(new Set(p701Urls).size).toBe(9)
    for (const url of p701Urls) {
      expect(new URL(url).pathname).not.toBe('/')
    }

    const lines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .filter((l) => l.length > 0)
    const existingNonP701Urls = new Set<string>()
    for (const line of lines) {
      const row = JSON.parse(line) as { source_id: string; canonical_url: string }
      if (!row.source_id.startsWith('src-p701-')) {
        existingNonP701Urls.add(row.canonical_url)
      }
    }
    for (const url of p701Urls) {
      expect(existingNonP701Urls.has(url), `URL collision with existing canonical source: ${url}`).toBe(false)
    }
  })

  test('runAdapter offline replay produces deterministic 0-diff / 0-conflict output across consecutive runs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-p701-'))
    const cacheDir = join(tmpRoot, '.cache', 'raw')
    const stagingDir = join(tmpRoot, 'staging')
    try {
      const jstXlsx = buildMiniXlsx('Sheet1', [
        ['iso', 'year', 'debtgdp', 'ltrate', 'cpi', 'crisisJST'],
        ['USA', '1999', '0.591', '5.64', '100', '0'],
        ['USA', '2000', '0.550', '6.03', '103', '0']
      ])
      const maddisonXlsx = buildMiniXlsx('Full data', [
        ['countrycode', 'year', 'gdppc'],
        ['USA', '1999', '45000'],
        ['USA', '2022', '58000']
      ])
      const responses = new Map<string, { body: Uint8Array | string; contentType: string }>([
        [
          JST_R6_XLSX_URL,
          { body: jstXlsx, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        ],
        [
          MADDISON_2023_XLSX_URL,
          { body: maddisonXlsx, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/ie`,
          { body: JSON.stringify({ values: { ie: { USA: { '1999': 3.5 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/rltir`,
          { body: JSON.stringify({ values: { rltir: { USA: { '1999': 3.4 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/d`,
          { body: JSON.stringify({ values: { d: { USA: { '2024': 121.0 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/pb`,
          { body: JSON.stringify({ values: { pb: { USA: { '1999': 2.5 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/rgc`,
          { body: JSON.stringify({ values: { rgc: { USA: { '1999': 4.7 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/GG_DEBT_GDP`,
          {
            body: JSON.stringify({ values: { GG_DEBT_GDP: { USA: { '2024': 120.8 } } } }),
            contentType: 'application/json'
          }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/GGXWDG_NGDP`,
          {
            body: JSON.stringify({ values: { GGXWDG_NGDP: { USA: { '2026': 126.0, '2027': 130.0 } } } }),
            contentType: 'application/json'
          }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/NGDP_RPCH`,
          { body: JSON.stringify({ values: { NGDP_RPCH: { USA: { '2026': 2.1 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/PCPIPCH`,
          { body: JSON.stringify({ values: { PCPIPCH: { USA: { '2026': 2.4 } } } }), contentType: 'application/json' }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/GGXONLB_G01_GDP_PT`,
          {
            body: JSON.stringify({ values: { GGXONLB_G01_GDP_PT: { USA: { '2026': -3.5 } } } }),
            contentType: 'application/json'
          }
        ],
        [
          `${IMF_DATAMAPPER_BASE_URL}/GGXCNL_G01_GDP_PT`,
          {
            body: JSON.stringify({ values: { GGXCNL_G01_GDP_PT: { USA: { '2026': -6.8 } } } }),
            contentType: 'application/json'
          }
        ]
      ])
      for (const s of [...Object.values(FRED_10Y_SERIES_BY_ISO2), ...FRED_US_TRIANGULATION_SERIES]) {
        responses.set(`${FRED_CSV_BASE_URL}${s}`, {
          body: `observation_date,${s}\n2025-01-01,4.2\n2026-01-01,4.3\n`,
          contentType: 'text/csv'
        })
      }

      const fetchFn = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const hit = responses.get(url)
        if (!hit) return new Response('Not Found', { status: 404 })
        const body = typeof hit.body === 'string' ? hit.body : new Uint8Array(hit.body)
        return new Response(body, { status: 200, headers: { 'content-type': hit.contentType } })
      }

      const fixedNow = () => new Date('2026-12-29T08:00:00.000Z')
      const first = await runAdapter(jstMaddisonImfAdapter, {
        rootDir: tmpRoot,
        cacheDir,
        stagingBaseDir: stagingDir,
        runId: 'p701-replay-1',
        mode: 'refresh',
        fetchFn,
        nowFn: fixedNow,
        sleepFn: async () => undefined
      })
      expect(first.status).toBe('completed')
      if (first.status !== 'completed') return
      expect(first.staged.manifest.prismaWarnings.length).toBe(0)

      const firstDir = join(stagingDir, first.runId)
      const stagedSov = readFileSync(join(firstDir, 'tables/sovereign_macro.jsonl'), 'utf-8')
      const stagedSrc = readFileSync(join(firstDir, 'tables/sources.jsonl'), 'utf-8')

      const replay = await runAdapter(jstMaddisonImfAdapter, {
        rootDir: tmpRoot,
        cacheDir,
        stagingBaseDir: stagingDir,
        runId: 'p701-replay-2',
        mode: 'offline',
        nowFn: fixedNow,
        sleepFn: async () => undefined
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      const replayDir = join(stagingDir, replay.runId)
      expect(replay.staged.manifest.prismaWarnings.length).toBe(0)
      expect(readFileSync(join(replayDir, 'tables/sovereign_macro.jsonl'), 'utf-8')).toBe(stagedSov)
      expect(readFileSync(join(replayDir, 'tables/sources.jsonl'), 'utf-8')).toBe(stagedSrc)
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
