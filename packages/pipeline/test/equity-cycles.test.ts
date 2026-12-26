import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  AUDITED_CAPEX_GUIDANCE_OVERLAY,
  adjustSharesForSplits,
  buildEquitySnapshotId,
  computeBellwetherMultiples,
  computePostEarningsReaction,
  EQUITY_BELLWETHERS,
  extractNonOverlappingCash,
  extractShillerXlsUrl,
  extractTtmFundamentalsAndEv,
  parseFredCsvMonthly,
  parseNportHoldingsTop10,
  parseShillerBiff8Xls,
  parseSsgaSpyXlsxTop10,
  parseVooNportAtomFeed,
  parseYahooChartJson,
  verifyGuidanceAnchorsAgainstHtml
} from '../src/adapters/equity-cycles.ts'
import type { CompanyFactsPayload } from '../src/adapters/sec-edgar.ts'
import { createZipBuffer } from '../src/zip.ts'

/**
 * Builds a minimal valid OLE2/CFB + BIFF8 `.xls` buffer containing a single `Data` sheet
 * with `NUMBER` (`0x0203`) and `FORMULA` (`0x0006`) cached float64 cells (including `#N/A` error).
 */
const buildSyntheticShillerXls = (
  rows: readonly { row: number; cells: Readonly<Record<number, number | 'NA'>> }[]
): Uint8Array => {
  const recs: Uint8Array[] = []
  const pushRec = (id: number, body: Uint8Array): void => {
    const buf = new Uint8Array(4 + body.byteLength)
    const v = new DataView(buf.buffer)
    v.setUint16(0, id, true)
    v.setUint16(2, body.byteLength, true)
    buf.set(body, 4)
    recs.push(buf)
  }

  // Globals BOF (BIFF8, workbook globals = 0x0005)
  const globalsBof = new Uint8Array(16)
  new DataView(globalsBof.buffer).setUint16(0, 0x0600, true)
  new DataView(globalsBof.buffer).setUint16(2, 0x0005, true)
  pushRec(0x0809, globalsBof)

  // Placeholder BOUNDSHEET ("Data") — patched after globals EOF
  const bsBody = new Uint8Array(12)
  bsBody[4] = 0
  bsBody[5] = 0
  bsBody[6] = 4 // "Data" length
  bsBody[7] = 0 // ASCII
  bsBody.set(Buffer.from('Data', 'ascii'), 8)
  pushRec(0x0085, bsBody)

  // Globals EOF
  pushRec(0x000a, new Uint8Array(0))

  const sheetStartOffset = recs.reduce((acc, r) => acc + r.byteLength, 0)
  const boundsheetRec = recs[1]
  if (!boundsheetRec) throw new Error('Missing BOUNDSHEET record')
  new DataView(boundsheetRec.buffer).setUint32(4, sheetStartOffset, true)

  // Sheet BOF (worksheet = 0x0010)
  const sheetBof = new Uint8Array(16)
  new DataView(sheetBof.buffer).setUint16(0, 0x0600, true)
  new DataView(sheetBof.buffer).setUint16(2, 0x0010, true)
  pushRec(0x0809, sheetBof)

  for (const r of rows) {
    for (const [cStr, val] of Object.entries(r.cells)) {
      const c = Number(cStr)
      if (val === 'NA') {
        const fb = new Uint8Array(22)
        const fv = new DataView(fb.buffer)
        fv.setUint16(0, r.row, true)
        fv.setUint16(2, c, true)
        fb[6] = 2 // error value marker
        fb[8] = 0x2a // #N/A
        fv.setUint16(12, 0xffff, true)
        pushRec(0x0006, fb)
      } else if (c === 12 || c === 14 || c === 16) {
        // Store CAPE, TR CAPE, ECY as Excel FORMULA cached float64 results
        const fb = new Uint8Array(22)
        const fv = new DataView(fb.buffer)
        fv.setUint16(0, r.row, true)
        fv.setUint16(2, c, true)
        fv.setFloat64(6, val, true)
        pushRec(0x0006, fb)
      } else {
        const nb = new Uint8Array(14)
        const nv = new DataView(nb.buffer)
        nv.setUint16(0, r.row, true)
        nv.setUint16(2, c, true)
        nv.setFloat64(6, val, true)
        pushRec(0x0203, nb)
      }
    }
  }
  pushRec(0x000a, new Uint8Array(0))

  const wbLen = recs.reduce((acc, r) => acc + r.byteLength, 0)
  const wbStream = new Uint8Array(wbLen)
  let ptr = 0
  for (const r of recs) {
    wbStream.set(r, ptr)
    ptr += r.byteLength
  }

  // Wrap Workbook stream inside a valid 512-byte-sector OLE2/CFB container (>= 4096 bytes so no MiniStream needed)
  const sectorSize = 512
  const wbPaddedSize = Math.max(4096, Math.ceil(wbStream.byteLength / sectorSize) * sectorSize)
  const wbSectors = wbPaddedSize / sectorSize
  // Layout: header | sector 0 = FAT | sector 1 = Directory | sectors 2..(2+wbSectors-1) = Workbook
  const totalSectors = 2 + wbSectors
  const cfb = new Uint8Array((1 + totalSectors) * sectorSize)
  const hv = new DataView(cfb.buffer)
  cfb.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], 0)
  hv.setUint16(28, 0xfffe, true)
  hv.setUint16(30, 9, true) // 512
  hv.setUint16(32, 6, true) // 64
  hv.setUint32(44, 1, true) // 1 FAT sector
  hv.setUint32(48, 1, true) // dir sector = 1
  hv.setUint32(56, 4096, true) // mini cutoff
  hv.setUint32(60, 0xfffffffe, true) // no minifat
  hv.setUint32(64, 0, true)
  hv.setUint32(68, 0xfffffffe, true) // no extra difat
  hv.setUint32(72, 0, true)
  hv.setUint32(76, 0, true) // DIFAT[0] = sector 0
  for (let i = 1; i < 109; i += 1) hv.setUint32(76 + i * 4, 0xffffffff, true)

  // FAT sector (offset 512)
  const fatOff = sectorSize
  hv.setUint32(fatOff + 0, 0xfffffffd, true) // FATSECT
  hv.setUint32(fatOff + 4, 0xfffffffe, true) // dir end
  for (let i = 0; i < wbSectors; i += 1) {
    const sid = 2 + i
    hv.setUint32(fatOff + sid * 4, i === wbSectors - 1 ? 0xfffffffe : sid + 1, true)
  }

  // Directory sector (offset 1024): entry 0 = Root Entry, entry 1 = Workbook
  const dirOff = sectorSize * 2
  const writeDirEntry = (idx: number, name: string, type: number, startSid: number, size: number): void => {
    const off = dirOff + idx * 128
    for (let i = 0; i < name.length; i += 1) hv.setUint16(off + i * 2, name.charCodeAt(i), true)
    hv.setUint16(off + 64, (name.length + 1) * 2, true)
    cfb[off + 66] = type
    hv.setUint32(off + 116, startSid, true)
    hv.setUint32(off + 120, size, true)
  }
  writeDirEntry(0, 'Root Entry', 5, 0xfffffffe, 0)
  writeDirEntry(1, 'Workbook', 2, 2, wbStream.byteLength)

  // Workbook bytes (offset 1536)
  cfb.set(wbStream, sectorSize * 3)
  return cfb
}

describe('equity-cycles adapter pure parsers and accounting invariants', () => {
  test('extractShillerXlsUrl follows dynamic versioned GoDaddy link', () => {
    const html = '<a href="//img1.wsimg.com/blobby/go/abc/downloads/xyz/ie_data.xls?ver=1796408277969">Download</a>'
    expect(extractShillerXlsUrl(html)).toBe(
      'https://img1.wsimg.com/blobby/go/abc/downloads/xyz/ie_data.xls?ver=1796408277969'
    )
    expect(() => extractShillerXlsUrl('<html>no link here</html>')).toThrow()
  })

  test('parseShillerBiff8Xls decodes October .10 dates, formula ECY col 16, and #N/A earnings lag', () => {
    const xls = buildSyntheticShillerXls([
      // Pre-1881 row (filtered out)
      { row: 8, cells: { 0: 1871.01, 6: 5.32, 7: 109.0, 9: 9.8, 12: 10.0 } },
      // October 1999 (1999.10 float MUST become 1999-10, NOT 1999-01)
      { row: 9, cells: { 0: 1999.1, 6: 6.11, 7: 2450.5, 9: 88.2, 12: 41.2, 14: 44.1, 16: 0.0085, 18: 99.9 } },
      // Dec 2026 trailing earnings #N/A sentinel
      { row: 10, cells: { 0: 2026.12, 6: 5.07, 7: 6800.1, 9: 'NA', 12: 38.33, 14: 40.78, 16: 0.0096, 18: 120.5 } }
    ])
    const rows = parseShillerBiff8Xls(xls)
    expect(rows.length).toBe(2)
    expect(rows[0]).toEqual({
      period: '1999-10',
      realPrice: 2450.5,
      realEarnings: 88.2,
      gs10Pct: 6.11,
      cape: 41.2,
      trCape: 44.1,
      excessCapeYieldPct: 0.85
    })
    expect(rows[1]).toEqual({
      period: '2026-12',
      realPrice: 6800.1,
      realEarnings: null,
      gs10Pct: 5.07,
      cape: 38.33,
      trCape: 40.78,
      excessCapeYieldPct: 0.96
    })
  })

  test('parseFredCsvMonthly skips holiday dots and converts % spreads to bps', () => {
    const csv = [
      'observation_date,BAMLH0A0HYM2',
      '2026-11-28,3.40',
      '2026-11-30,.',
      '2026-12-22,3.50',
      '2026-12-23,3.55'
    ].join('\n')
    const bps = parseFredCsvMonthly(csv, true)
    expect(bps.get('2026-11')).toBe(340)
    expect(bps.get('2026-12')).toBe(355)

    const pct = parseFredCsvMonthly('observation_date,DFII10\n2026-12-22,2.86\n', false)
    expect(pct.get('2026-12')).toBe(2.86)
  })

  test('parseVooNportAtomFeed & parseNportHoldingsTop10 merge dual-class issuers by LEI', () => {
    const atom = `<feed><entry><accession-number>0000036405-26-000657</accession-number><filing-date>2026-11-27</filing-date><filing-href>https://www.sec.gov/Archives/edgar/data/36405/000003640526000657/index.htm</filing-href></entry></feed>`
    const parsedAtom = parseVooNportAtomFeed(atom)
    expect(parsedAtom).toEqual([
      { accessionNumber: '0000036405-26-000657', filingDate: '2026-11-27', cikNumeric: '36405' }
    ])

    const xml = `<edgarSubmission><formData><genInfo><repPdDate>2026-09-30</repPdDate></genInfo><invstOrSecs>
      <invstOrSec><name>Alphabet Inc</name><lei>5493006MHB84DD0ZWV18</lei><assetCat>EC</assetCat><pctVal>3.067</pctVal></invstOrSec>
      <invstOrSec><name>Alphabet Inc</name><lei>5493006MHB84DD0ZWV18</lei><assetCat>EC</assetCat><pctVal>2.450</pctVal></invstOrSec>
      <invstOrSec><name>NVIDIA Corp</name><lei>549300S4KLQWZT91Y104</lei><assetCat>EC</assetCat><pctVal>8.380</pctVal></invstOrSec>
      <invstOrSec><name>Cash</name><lei>N/A</lei><assetCat>STIV</assetCat><pctVal>0.500</pctVal></invstOrSec>
    </invstOrSecs></formData></edgarSubmission>`
    const conc = parseNportHoldingsTop10(xml)
    expect(conc.periodMonth).toBe('2026-09')
    expect(conc.holdingCount).toBe(3)
    expect(conc.issuerTop10Pct).toBeCloseTo(13.897, 3)
    expect(conc.securitiesTop10Pct).toBeCloseTo(13.897, 3)
  })

  test('parseSsgaSpyXlsxTop10 enforces r >= 6, excludes CASH_USD, and merges GOOGL + GOOG', () => {
    const xlsxBytes = createZipBuffer({
      'xl/sharedStrings.xml':
        '<sst><si><t>Holdings:</t></si><si><t>As of 23-Dec-2026</t></si><si><t>ALPHABET INC CL A</t></si><si><t>GOOGL</t></si><si><t>ALPHABET INC CL C</t></si><si><t>GOOG</t></si><si><t>US DOLLAR</t></si><si><t>CASH_USD</t></si></sst>',
      'xl/worksheets/sheet1.xml': `<worksheet><sheetData>
        <row r="1"><c r="A1" t="inlineStr"><is><t>Fund</t></is></c></row>
        <row r="3"><c r="A3" t="s"><v>0</v></c><c r="B3" t="s"><v>1</v></c></row>
        <row r="5"><c r="A5" t="inlineStr"><is><t>Name</t></is></c></row>
        <row r="6"><c r="A6" t="s"><v>2</v></c><c r="B6" t="s"><v>3</v></c><c r="E6"><v>2.681</v></c></row>
        <row r="7"><c r="A7" t="s"><v>4</v></c><c r="B7" t="s"><v>5</v></c><c r="E7"><v>2.155</v></c></row>
        <row r="8"><c r="A8" t="s"><v>6</v></c><c r="B8" t="s"><v>7</v></c><c r="E8"><v>0.250</v></c></row>
        <row r="9"><c r="A9" t="inlineStr"><is><t>NVIDIA CORP</t></is></c><c r="B9" t="inlineStr"><is><t>NVDA</t></is></c><c r="E9"><v>5.339</v></c></row>
        <row r="10"><c r="A10" t="inlineStr"><is><t>ELI LILLY</t></is></c><c r="B10" t="inlineStr"><is><t>LLY</t></is></c><c r="E10"><v>1.672</v></c></row>
      </sheetData></worksheet>`
    })
    const spy = parseSsgaSpyXlsxTop10(xlsxBytes)
    expect(spy.reportDate).toBe('2026-12-23')
    expect(spy.holdingCount).toBe(4) // excludes CASH_USD
    expect(spy.issuerTop10Pct).toBeCloseTo(11.847, 3)
    expect(spy.topIssuerSummary).toContain('ALPHABET INC CL A 4.84%')
  })

  test('computePostEarningsReaction handles after-close, pre-market, and mid-session leak windows', () => {
    const bars = [
      { date: '2024-10-14', close: 100 },
      { date: '2024-10-15', close: 85 },
      { date: '2024-10-16', close: 80 },
      { date: '2024-10-17', close: 82 },
      { date: '2024-10-18', close: 84 },
      { date: '2024-10-21', close: 88 },
      { date: '2024-10-22', close: 90 }
    ]
    const midSession = computePostEarningsReaction(bars, '2024-10-15', '2024-10-15T15:34:59.000Z')
    expect(midSession.reaction1dPct).toBe(-15) // 85 / 100 - 1
    expect(midSession.reaction5dPct).toBe(-12) // 88 / 100 - 1
    expect(midSession.windowNote).toContain('Mid-session')

    const preMarket = computePostEarningsReaction(bars, '2024-10-15', '2024-10-15T10:02:00.000Z')
    expect(preMarket.reaction1dPct).toBe(-15)
    expect(preMarket.windowNote).toContain('Pre-market')

    const afterClose = computePostEarningsReaction(bars, '2024-10-15', '2024-10-15T20:05:00.000Z')
    expect(afterClose.reaction1dPct).toBe(-5.88) // 80 / 85 - 1
    expect(afterClose.reaction5dPct).toBe(5.88) // 90 / 85 - 1
    expect(afterClose.windowNote).toContain('After-close')
  })

  test('adjustSharesForSplits, non-overlapping cash EV, TSM 5:1 ADR & honest forward_pe=null', () => {
    // NVDA 10:1 split on 2024-06-10: pre-split filing gets 10x; restated post-split filing stays 1x
    expect(adjustSharesForSplits(2_460_000_000, '2024-02-21', [{ date: '2024-06-10', ratio: 10 }], 1)).toBe(
      24_600_000_000
    )
    expect(adjustSharesForSplits(24_600_000_000, '2025-02-26', [{ date: '2024-06-10', ratio: 10 }], 1)).toBe(
      24_600_000_000
    )
    // TSM 5:1 ADR prevents 5x market-cap inflation
    expect(adjustSharesForSplits(25_928_000_000, '2025-04-17', [], 5)).toBe(5_185_600_000)

    const payload: CompanyFactsPayload = {
      facts: {
        'us-gaap': {
          CashCashEquivalentsAndShortTermInvestments: {
            units: { USD: [{ end: '2025-12-31', val: 100e9, filed: '2026-02-05' }] }
          },
          CashAndCashEquivalentsAtCarryingValue: {
            units: { USD: [{ end: '2025-12-31', val: 40e9, filed: '2026-02-05' }] }
          },
          MarketableSecuritiesCurrent: {
            units: { USD: [{ end: '2025-12-31', val: 60e9, filed: '2026-02-05' }] }
          },
          LongTermDebtNoncurrent: {
            units: { USD: [{ end: '2025-12-31', val: 20e9, filed: '2026-02-05' }] }
          },
          RevenueFromContractWithCustomerExcludingAssessedTax: {
            units: { USD: [{ start: '2025-01-01', end: '2025-12-31', val: 200e9, filed: '2026-02-05' }] }
          },
          OperatingIncomeLoss: {
            units: { USD: [{ start: '2025-01-01', end: '2025-12-31', val: 80e9, filed: '2026-02-05' }] }
          },
          DepreciationAndAmortization: {
            units: { USD: [{ start: '2025-01-01', end: '2025-12-31', val: 20e9, filed: '2026-02-05' }] }
          },
          NetIncomeLoss: {
            units: { USD: [{ start: '2025-01-01', end: '2025-12-31', val: 60e9, filed: '2026-02-05' }] }
          },
          WeightedAverageNumberOfDilutedSharesOutstanding: {
            units: { shares: [{ end: '2025-12-31', val: 10e9, filed: '2026-02-05' }] }
          }
        }
      }
    }
    // Prefers combined tag ($100B), NOT $100B + $40B + $60B = $200B
    expect(extractNonOverlappingCash(payload, 'us-gaap', 'USD', '2025-12-31')).toBe(100e9)
    const googl = EQUITY_BELLWETHERS.find((b) => b.ticker === 'GOOGL')
    if (!googl) throw new Error('Missing GOOGL bellwether config')
    const ttm = extractTtmFundamentalsAndEv(payload, googl, '2025-12-31', 150, [], 1)
    expect(ttm.marketCapUsdB).toBe(1500)
    expect(ttm.enterpriseValueUsdB).toBe(1420) // 1500 + 20 - 100
    expect(ttm.ttmEbitdaUsdB).toBe(100) // 80 + 20
    const mult = computeBellwetherMultiples(ttm.marketCapUsdB, ttm.enterpriseValueUsdB, ttm)
    expect(mult.forwardPe).toBeNull()
    expect(mult.trailingPe).toBe(25)
    expect(mult.evToEbitda).toBe(14.2)
    expect(mult.priceToSales).toBe(7.5)
  })

  test('verifyGuidanceAnchorsAgainstHtml and parseYahooChartJson validate verbatim inputs', () => {
    expect(() =>
      verifyGuidanceAnchorsAgainstHtml('meta', '<p>2026 capital expenditures &nbsp; $135-145 billion</p>', [
        '$135-145 billion'
      ])
    ).not.toThrow()
    expect(() => verifyGuidanceAnchorsAgainstHtml('meta', '<p>Unrelated text</p>', ['$135-145 billion'])).toThrow()

    const parsed = parseYahooChartJson({
      chart: {
        result: [
          {
            timestamp: [1717977600, 1718064000],
            indicators: { quote: [{ close: [121.79, 120.91] }] },
            events: { splits: { s1: { date: 1717977600, numerator: 10, denominator: 1 } } }
          }
        ]
      }
    })
    expect(parsed.bars.length).toBe(2)
    expect(parsed.splits[0]?.ratio).toBe(10)
    expect(buildEquitySnapshotId('market_index', 'SP500', '2026-12')).toBe('eq-idx-sp500-2026-12')
    expect(AUDITED_CAPEX_GUIDANCE_OVERLAY.length).toBeGreaterThanOrEqual(20)
  })

  test('temp dir smoke: mkdtemp creates isolated directory cleanly', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'eq-cycles-'))
    try {
      expect(tmp.length).toBeGreaterThan(0)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
