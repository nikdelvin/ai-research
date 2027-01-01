import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { EquityMarketSnapshot, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { extractZipEntries } from '../zip.ts'
import {
  buildSecHeaders,
  type CompanyFactsPayload,
  classifyDuration,
  decumulateYtdFlow,
  durationDays,
  extractAnnualFlow,
  extractInstantValue,
  extractTotalDebt,
  FRED_EXUSEU_URL,
  parseFredExuseuAnnualRates,
  SEC_EDGAR_ARCHIVES_BASE,
  SEC_EDGAR_COMPANIES,
  SEC_EDGAR_DATA_BASE,
  type SecCompanyConfig,
  stripHtmlForAnchors,
  type XbrlFact
} from './sec-edgar.ts'

export const SHILLER_HOME_URL = 'https://shillerdata.com/'
export const FRED_DFII10_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII10&cosd=2003-01-01'
export const FRED_HY_OAS_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=BAMLH0A0HYM2&cosd=1996-12-31'
export const FRED_IG_OAS_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=BAMLC0A0CM&cosd=1996-12-31'
export const FRED_BAA10Y_URL = 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=BAA10Y&cosd=1986-01-01'
export const VOO_NPORT_ATOM_URL =
  'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=S000002839&type=NPORT-P&count=40&output=atom'
export const SSGA_SPY_XLSX_URL =
  'https://www.ssga.com/us/en/intermediary/library-content/products/fund-data/etfs/us/holdings-daily-us-en-spy.xlsx'
export const YAHOO_PERIOD1 = 1609459200 // 2021-01-01T00:00:00Z (pinned for deterministic replay)
export const YAHOO_PERIOD2 = 1798761600 // 2027-01-01T00:00:00Z (pinned for deterministic replay)

const round2 = (v: number): number => Math.round(v * 100) / 100
const round3 = (v: number): number => Math.round(v * 1000) / 1000
const round4 = (v: number): number => Math.round(v * 10_000) / 10_000

export interface BellwetherConfig extends SecCompanyConfig {
  readonly yahooSymbol: string
  readonly adrRatio: number
  readonly isCapexSpender: boolean
  readonly releaseForm: '8-K' | '6-K'
}

export const EQUITY_BELLWETHERS: readonly BellwetherConfig[] = [
  ...SEC_EDGAR_COMPANIES.map((c) => ({
    ...c,
    yahooSymbol: c.ticker,
    adrRatio: c.orgId === 'tsmc' ? 5 : 1,
    isCapexSpender: ['microsoft', 'alphabet', 'meta-ai', 'amazon', 'oracle', 'tsmc'].includes(c.orgId),
    releaseForm: (c.orgId === 'tsmc' || c.orgId === 'asml' ? '6-K' : '8-K') as '8-K' | '6-K'
  })),
  {
    orgId: 'broadcom',
    name: 'Broadcom Inc.',
    ticker: 'AVGO',
    yahooSymbol: 'AVGO',
    cik: '0001730168',
    fyeMonth: 10,
    primaryTaxonomy: 'us-gaap',
    primaryCurrency: 'USD',
    quarterlyEnabled: true,
    annualStartYear: 2021,
    quarterlyStartDate: '2022-11-01',
    adrRatio: 1,
    isCapexSpender: false,
    releaseForm: '8-K'
  }
]

export const buildEquitySnapshotId = (
  scope: EquityMarketSnapshot['entity_scope'],
  tickerOrIndex: string,
  period: string
): string => {
  const prefix = scope === 'market_index' ? 'idx' : scope === 'public_company' ? 'pub' : 'prv'
  return sanitizeSlug(`eq-${prefix}-${tickerOrIndex.toLowerCase()}-${period.toLowerCase()}`, 96)
}

/**
 * Extracts the dynamically versioned GoDaddy blob URL for Robert Shiller's `ie_data.xls`.
 * The bare legacy URL stops at 2024.09; always follow the latest homepage link.
 */
export const extractShillerXlsUrl = (html: string): string => {
  const match = html.match(/(?:https?:\/\/[^"'\s>]*|\/\/[^"'\s>]*)ie_data\.xls(?:\?[^"'\s>]*)?/i)
  if (!match?.[0]) {
    throw new Error('Could not locate versioned ie_data.xls link on shillerdata.com')
  }
  const raw = match[0].replace(/&amp;/g, '&')
  return raw.startsWith('//') ? `https:${raw}` : raw
}

// =============================================================================
// Pure-TS OLE2 / CFB + BIFF8 `.xls` Parser (Zero External Dependencies)
// =============================================================================

const OLE2_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
const END_OF_CHAIN = 0xfffffffe
const FREE_SECT = 0xffffffff

const readCfbWorkbookStream = (bytes: Uint8Array): Uint8Array => {
  if (bytes.byteLength < 512) throw new Error('Invalid OLE2/CFB file: shorter than 512 bytes')
  for (let i = 0; i < OLE2_MAGIC.length; i += 1) {
    if (bytes[i] !== OLE2_MAGIC[i]) {
      throw new Error('Invalid OLE2/CFB magic signature')
    }
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const sectorShift = dv.getUint16(30, true)
  const miniSectorShift = dv.getUint16(32, true)
  const sectorSize = 1 << sectorShift
  const miniSectorSize = 1 << miniSectorShift
  const fatSectorCount = dv.getUint32(44, true)
  const firstDirSector = dv.getUint32(48, true)
  const miniCutoff = dv.getUint32(56, true)
  const firstMiniFatSector = dv.getUint32(60, true)
  const miniFatSectorCount = dv.getUint32(64, true)
  const firstDifatSector = dv.getUint32(68, true)
  const difatSectorCount = dv.getUint32(72, true)

  const sectorOffset = (sid: number): number => (sid + 1) * sectorSize

  // Build DIFAT array
  const difat: number[] = []
  for (let i = 0; i < 109 && difat.length < fatSectorCount; i += 1) {
    const sid = dv.getUint32(76 + i * 4, true)
    if (sid !== FREE_SECT && sid !== END_OF_CHAIN) difat.push(sid)
  }
  let curDifat = firstDifatSector
  const entriesPerSector = sectorSize / 4
  for (let d = 0; d < difatSectorCount && curDifat !== END_OF_CHAIN && curDifat !== FREE_SECT; d += 1) {
    const base = sectorOffset(curDifat)
    for (let i = 0; i < entriesPerSector - 1 && difat.length < fatSectorCount; i += 1) {
      const sid = dv.getUint32(base + i * 4, true)
      if (sid !== FREE_SECT && sid !== END_OF_CHAIN) difat.push(sid)
    }
    curDifat = dv.getUint32(base + (entriesPerSector - 1) * 4, true)
  }

  // Build FAT
  const fat: number[] = []
  for (const fatSid of difat) {
    const base = sectorOffset(fatSid)
    for (let i = 0; i < entriesPerSector; i += 1) {
      if (base + i * 4 + 4 <= bytes.byteLength) {
        fat.push(dv.getUint32(base + i * 4, true))
      }
    }
  }

  const readChain = (startSid: number, maxLen?: number): Uint8Array => {
    const chunks: Uint8Array[] = []
    let sid = startSid
    const seen = new Set<number>()
    while (sid !== END_OF_CHAIN && sid !== FREE_SECT && sid < fat.length && !seen.has(sid)) {
      seen.add(sid)
      const off = sectorOffset(sid)
      if (off + sectorSize > bytes.byteLength) break
      chunks.push(bytes.subarray(off, off + sectorSize))
      sid = fat[sid] ?? END_OF_CHAIN
    }
    const total = chunks.reduce((acc, c) => acc + c.byteLength, 0)
    const out = new Uint8Array(maxLen !== undefined ? Math.min(total, maxLen) : total)
    let cursor = 0
    for (const c of chunks) {
      if (cursor >= out.byteLength) break
      const slice = c.subarray(0, Math.min(c.byteLength, out.byteLength - cursor))
      out.set(slice, cursor)
      cursor += slice.byteLength
    }
    return out
  }

  const dirBytes = readChain(firstDirSector)
  const dirView = new DataView(dirBytes.buffer, dirBytes.byteOffset, dirBytes.byteLength)
  let rootStart = FREE_SECT
  let rootSize = 0
  let wbStart = FREE_SECT
  let wbSize = 0

  for (let off = 0; off + 128 <= dirBytes.byteLength; off += 128) {
    const nameLen = dirView.getUint16(off + 64, true)
    if (nameLen < 2 || nameLen > 64) continue
    let name = ''
    for (let i = 0; i < nameLen - 2; i += 2) {
      name += String.fromCharCode(dirView.getUint16(off + i, true))
    }
    const objType = dirBytes[off + 66]
    const startSid = dirView.getUint32(off + 116, true)
    const streamSizeLow = dirView.getUint32(off + 120, true)
    if (objType === 5) {
      rootStart = startSid
      rootSize = streamSizeLow
    } else if (objType === 2 && (name === 'Workbook' || name === 'Book')) {
      wbStart = startSid
      wbSize = streamSizeLow
    }
  }

  if (wbStart === FREE_SECT || wbSize === 0) {
    throw new Error('OLE2/CFB file does not contain a Workbook/Book stream')
  }

  if (wbSize >= miniCutoff || miniFatSectorCount === 0) {
    return readChain(wbStart, wbSize)
  }

  // Mini-stream path (small test fixtures)
  const miniStream = readChain(rootStart, rootSize)
  const miniFatBytes = readChain(firstMiniFatSector)
  const miniFatView = new DataView(miniFatBytes.buffer, miniFatBytes.byteOffset, miniFatBytes.byteLength)
  const miniFat: number[] = []
  for (let i = 0; i + 4 <= miniFatBytes.byteLength; i += 4) {
    miniFat.push(miniFatView.getUint32(i, true))
  }
  const out = new Uint8Array(wbSize)
  let msid = wbStart
  let cursor = 0
  const seenMini = new Set<number>()
  while (msid !== END_OF_CHAIN && msid !== FREE_SECT && cursor < wbSize && !seenMini.has(msid)) {
    seenMini.add(msid)
    const off = msid * miniSectorSize
    const len = Math.min(miniSectorSize, wbSize - cursor)
    out.set(miniStream.subarray(off, off + len), cursor)
    cursor += len
    msid = miniFat[msid] ?? END_OF_CHAIN
  }
  return out
}

const decodeRkValue = (rk: number): number => {
  const isDiv100 = (rk & 1) !== 0
  const isInt = (rk & 2) !== 0
  let val = 0
  if (isInt) {
    val = rk >> 2
  } else {
    const buf = new ArrayBuffer(8)
    const view = new DataView(buf)
    view.setUint32(0, 0, true)
    view.setUint32(4, (rk & 0xfffffffc) >>> 0, true)
    val = view.getFloat64(0, true)
  }
  return isDiv100 ? val / 100 : val
}

export interface ShillerRow {
  readonly period: string
  readonly realPrice: number | null
  readonly realEarnings: number | null
  readonly gs10Pct: number | null
  readonly cape: number | null
  readonly trCape: number | null
  readonly excessCapeYieldPct: number | null
}

/**
 * Pure-TS BIFF8 parser for Robert Shiller's `ie_data.xls` ("Data" worksheet).
 * Extracts monthly rows >= `1881-01`.
 * Quirks handled:
 * - Date float rounding (`1999.1` -> `1999-10`, never `1999-01`).
 * - Excel `FORMULA` (`0x0006`) cached float64 results (error sentinels like `#N/A` -> `null`).
 * - Column 16 = Excess CAPE Yield (decimal × 100 -> %), NOT column 18 (Real Total Bond Returns).
 */
export const parseShillerBiff8Xls = (bytes: Uint8Array): readonly ShillerRow[] => {
  const wb = readCfbWorkbookStream(bytes)
  const dv = new DataView(wb.buffer, wb.byteOffset, wb.byteLength)

  let dataSheetOffset = -1
  let firstSheetOffset = -1
  let cursor = 0
  while (cursor + 4 <= wb.byteLength) {
    const recId = dv.getUint16(cursor, true)
    const recLen = dv.getUint16(cursor + 2, true)
    const bodyStart = cursor + 4
    if (bodyStart + recLen > wb.byteLength) break
    if (recId === 0x0085 && recLen >= 8) {
      const bofPos = dv.getUint32(bodyStart, true)
      const sheetType = wb[bodyStart + 5]
      const nameLen = wb[bodyStart + 6] ?? 0
      const flags = wb[bodyStart + 7] ?? 0
      const isUtf16 = (flags & 1) !== 0
      let sheetName = ''
      for (let i = 0; i < nameLen; i += 1) {
        const ch = isUtf16 ? dv.getUint16(bodyStart + 8 + i * 2, true) : (wb[bodyStart + 8 + i] ?? 0)
        sheetName += String.fromCharCode(ch)
      }
      if (sheetType === 0) {
        if (firstSheetOffset === -1) firstSheetOffset = bofPos
        if (sheetName.trim().toLowerCase() === 'data') {
          dataSheetOffset = bofPos
        }
      }
    }
    if (recId === 0x000a) break // workbook EOF
    cursor = bodyStart + recLen
  }

  const sheetStart = dataSheetOffset !== -1 ? dataSheetOffset : firstSheetOffset
  if (sheetStart === -1) throw new Error('Could not locate Data worksheet inside BIFF8 ie_data.xls')

  const rowCells = new Map<number, Map<number, number>>()
  const setCell = (r: number, c: number, val: number): void => {
    if (!Number.isFinite(val)) return
    let map = rowCells.get(r)
    if (!map) {
      map = new Map<number, number>()
      rowCells.set(r, map)
    }
    map.set(c, val)
  }

  cursor = sheetStart
  let bofDepth = 0
  while (cursor + 4 <= wb.byteLength) {
    const recId = dv.getUint16(cursor, true)
    const recLen = dv.getUint16(cursor + 2, true)
    const bodyStart = cursor + 4
    if (bodyStart + recLen > wb.byteLength) break

    if (recId === 0x0809) {
      bofDepth += 1
    } else if (recId === 0x000a) {
      bofDepth -= 1
      if (bofDepth <= 0) break
    } else if (bofDepth === 1) {
      if (recId === 0x0203 && recLen >= 14) {
        // NUMBER
        const r = dv.getUint16(bodyStart, true)
        const c = dv.getUint16(bodyStart + 2, true)
        const v = dv.getFloat64(bodyStart + 6, true)
        setCell(r, c, v)
      } else if (recId === 0x027e && recLen >= 10) {
        // RK
        const r = dv.getUint16(bodyStart, true)
        const c = dv.getUint16(bodyStart + 2, true)
        const rk = dv.getInt32(bodyStart + 6, true)
        setCell(r, c, decodeRkValue(rk))
      } else if (recId === 0x00bd && recLen >= 6) {
        // MULRK
        const r = dv.getUint16(bodyStart, true)
        const firstCol = dv.getUint16(bodyStart + 2, true)
        const lastCol = dv.getUint16(bodyStart + recLen - 2, true)
        let pos = bodyStart + 4
        for (let c = firstCol; c <= lastCol && pos + 6 <= bodyStart + recLen - 2; c += 1) {
          const rk = dv.getInt32(pos + 2, true)
          setCell(r, c, decodeRkValue(rk))
          pos += 6
        }
      } else if (recId === 0x0006 && recLen >= 20) {
        // FORMULA (cached result at offset +6..+14)
        const r = dv.getUint16(bodyStart, true)
        const c = dv.getUint16(bodyStart + 2, true)
        const marker = dv.getUint16(bodyStart + 12, true)
        if (marker !== 0xffff) {
          const v = dv.getFloat64(bodyStart + 6, true)
          setCell(r, c, v)
        }
      }
    }
    cursor = bodyStart + recLen
  }

  // Shiller `Data` sheet layout (0-indexed cols):
  // 0: Date (YYYY.MM), 6: GS10, 7: Real Price, 9: Real Earnings, 12: CAPE, 14: TR CAPE, 16: Excess CAPE Yield (decimal)
  const out: ShillerRow[] = []
  const sortedRowNums = [...rowCells.keys()].sort((a, b) => a - b)
  for (const r of sortedRowNums) {
    const cells = rowCells.get(r)
    if (!cells) continue
    const rawDate = cells.get(0)
    if (rawDate === undefined || rawDate < 1881.0 || rawDate > 2050.0) continue
    const y = Math.floor(rawDate)
    const m = Math.round((rawDate - y) * 100)
    if (m < 1 || m > 12) continue
    const period = `${y}-${String(m).padStart(2, '0')}`
    const gs10 = cells.get(6)
    const realPrice = cells.get(7)
    const realEarnings = cells.get(9)
    const cape = cells.get(12)
    const trCape = cells.get(14)
    const ecyDecimal = cells.get(16)
    if (cape === undefined || cape <= 0) continue

    out.push({
      period,
      realPrice: realPrice !== undefined && realPrice > 0 ? round2(realPrice) : null,
      realEarnings: realEarnings !== undefined ? round2(realEarnings) : null,
      gs10Pct: gs10 !== undefined ? round2(gs10) : null,
      cape: round2(cape),
      trCape: trCape !== undefined && trCape > 0 ? round2(trCape) : null,
      excessCapeYieldPct: ecyDecimal !== undefined && Math.abs(ecyDecimal) < 0.5 ? round2(ecyDecimal * 100) : null
    })
  }
  return out
}

// =============================================================================
// FRED CSV Monthly Aggregator
// =============================================================================

export const parseFredCsvMonthly = (csvText: string, scaleToBps: boolean): ReadonlyMap<string, number> => {
  const byMonth = new Map<string, number>()
  const lines = csvText.trim().split(/\r?\n/)
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i]?.trim() ?? ''
    if (!line) continue
    const [date, rawVal] = line.split(',')
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    if (!rawVal || rawVal === '.' || rawVal.trim().length === 0) continue
    const num = Number(rawVal)
    if (!Number.isFinite(num)) continue
    const month = date.slice(0, 7)
    // Sorted ascending chronologically, so overwriting stores the month-end valid observation.
    byMonth.set(month, scaleToBps ? Math.round(num * 100) : round2(num))
  }
  return byMonth
}

// =============================================================================
// S&P 500 Top-10 Concentration Parsers (SEC VOO NPORT-P XML + SSGA SPY XLSX)
// =============================================================================

export interface NportAtomEntry {
  readonly accessionNumber: string
  readonly filingDate: string
  readonly cikNumeric: string
}

export const parseVooNportAtomFeed = (atomXml: string): readonly NportAtomEntry[] => {
  const entries: NportAtomEntry[] = []
  for (const m of atomXml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const body = m[1] ?? ''
    const acc = body.match(/<accession-number>([^<]+)<\/accession-number>/)?.[1]?.trim()
    const filingDate = body.match(/<filing-date>([^<]+)<\/filing-date>/)?.[1]?.trim()
    const href = body.match(/<filing-href>([^<]+)<\/filing-href>/)?.[1]?.trim() ?? ''
    const cikMatch = href.match(/\/data\/(\d+)\//)
    if (acc && filingDate) {
      entries.push({
        accessionNumber: acc,
        filingDate,
        cikNumeric: cikMatch?.[1] ?? '36405'
      })
    }
  }
  return entries.sort((a, b) => a.filingDate.localeCompare(b.filingDate))
}

const normalizeIssuerName = (raw: string): string => {
  const lower = raw
    .toLowerCase()
    .replace(/&amp;/g, 'and')
    .replace(/\b(inc|corp|corporation|co|company|ltd|plc|nv|sa|holdings|group|class\s+[a-z]|cl\s+[a-z])\b\.?/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  if (lower.startsWith('alphabet')) return 'alphabet'
  if (lower.startsWith('berkshire hathaway')) return 'berkshire hathaway'
  if (lower.startsWith('news ')) return 'news corp'
  if (lower.startsWith('fox ')) return 'fox'
  return lower
}

export interface IndexConcentrationPoint {
  readonly reportDate: string
  readonly periodMonth: string
  readonly issuerTop10Pct: number
  readonly securitiesTop10Pct: number
  readonly holdingCount: number
  readonly topIssuerSummary: string
}

export const parseNportHoldingsTop10 = (xmlText: string): IndexConcentrationPoint => {
  const reportDate = xmlText.match(/<repPdDate>([^<]+)<\/repPdDate>/)?.[1]?.trim() ?? ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) {
    throw new Error(`Invalid or missing <repPdDate> in NPORT-P XML: "${reportDate}"`)
  }
  const byIssuer = new Map<string, { label: string; weight: number }>()
  const securities: { name: string; weight: number }[] = []

  for (const m of xmlText.matchAll(/<invstOrSec>([\s\S]*?)<\/invstOrSec>/g)) {
    const block = m[1] ?? ''
    const cat = block.match(/<assetCat>([^<]+)<\/assetCat>/)?.[1]?.trim()
    if (cat !== 'EC') continue
    const name = (block.match(/<name>([^<]+)<\/name>/)?.[1] ?? '').replace(/&amp;/g, '&').trim()
    const lei = (block.match(/<lei>([^<]+)<\/lei>/)?.[1] ?? '').trim()
    const pct = Number(block.match(/<pctVal>([^<]+)<\/pctVal>/)?.[1] ?? '0')
    if (!Number.isFinite(pct) || pct <= 0) continue

    securities.push({ name, weight: pct })
    const key = lei && lei !== 'N/A' && lei.length >= 10 ? `lei:${lei}` : `name:${normalizeIssuerName(name)}`
    const prev = byIssuer.get(key)
    if (prev) {
      prev.weight += pct
    } else {
      byIssuer.set(key, { label: name, weight: pct })
    }
  }

  const sortedSec = [...securities].sort((a, b) => b.weight - a.weight)
  const sortedIss = [...byIssuer.values()].sort((a, b) => b.weight - a.weight)
  const secSum = sortedSec.slice(0, 10).reduce((acc, x) => acc + x.weight, 0)
  const issSum = sortedIss.slice(0, 10).reduce((acc, x) => acc + x.weight, 0)

  return {
    reportDate,
    periodMonth: reportDate.slice(0, 7),
    issuerTop10Pct: round4(issSum),
    securitiesTop10Pct: round4(secSum),
    holdingCount: securities.length,
    topIssuerSummary: sortedIss
      .slice(0, 5)
      .map((x) => `${x.label} ${round2(x.weight)}%`)
      .join(', ')
  }
}

const MONTH_NAME_MAP: Readonly<Record<string, string>> = {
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

const parseSpyAsOfDate = (raw: string): string => {
  const m = raw.match(/(\d{1,2})-([A-Za-z]{3})-(\d{4})/)
  if (!m?.[1] || !m[2] || !m[3]) {
    throw new Error(`Could not parse SSGA SPY B3 as-of date: "${raw}"`)
  }
  const mm = MONTH_NAME_MAP[m[2].toLowerCase()]
  if (!mm) throw new Error(`Unknown month token in SSGA SPY date: "${raw}"`)
  return `${m[3]}-${mm}-${m[1].padStart(2, '0')}`
}

const decodeXmlEntities = (raw: string): string =>
  raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")

/**
 * Pure-TS OOXML reader for SSGA `SPY` daily holdings `.xlsx`.
 * Reads XML row attribute `r >= 6` explicitly (never `.slice(5)`, since empty row 4 is omitted).
 */
export const parseSsgaSpyXlsxTop10 = (bytes: Uint8Array): IndexConcentrationPoint => {
  const entries = extractZipEntries(bytes)
  const decoder = new TextDecoder('utf-8')
  const sheetBytes = entries.get('xl/worksheets/sheet1.xml')
  if (!sheetBytes) throw new Error('Invalid SSGA SPY XLSX: missing xl/worksheets/sheet1.xml')
  const ssBytes = entries.get('xl/sharedStrings.xml')
  const sharedStrings: string[] = []
  if (ssBytes) {
    const ssXml = decoder.decode(ssBytes)
    for (const sm of ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
      const parts: string[] = []
      for (const tm of (sm[1] ?? '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) {
        parts.push(decodeXmlEntities(tm[1] ?? ''))
      }
      sharedStrings.push(parts.join(''))
    }
  }

  const sheetXml = decoder.decode(sheetBytes)
  let asOfRaw = ''
  const byIssuer = new Map<string, { label: string; weight: number }>()
  const securities: { name: string; ticker: string; weight: number }[] = []

  for (const rm of sheetXml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const rowAttrs = rm[1] ?? ''
    const rowBody = rm[2] ?? ''
    const rowNum = Number(rowAttrs.match(/\br="(\d+)"/)?.[1] ?? '0')
    const cols = new Map<string, string>()

    for (const cm of rowBody.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const cAttrs = cm[1] ?? ''
      const inner = cm[2] ?? ''
      const colMatch = cAttrs.match(/\br="([A-Z]+)\d+"/)
      if (!colMatch?.[1]) continue
      const cType = cAttrs.match(/\bt="([^"]+)"/)?.[1] ?? ''
      let val = ''
      if (cType === 'inlineStr') {
        const tm = inner.match(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/)
        val = decodeXmlEntities(tm?.[1] ?? '')
      } else {
        const vm = inner.match(/<v>([\s\S]*?)<\/v>/)
        if (vm?.[1]) {
          val = cType === 's' ? (sharedStrings[Number(vm[1])] ?? '') : decodeXmlEntities(vm[1])
        }
      }
      cols.set(colMatch[1], val.trim())
    }

    if (rowNum === 3) {
      asOfRaw = cols.get('B') ?? ''
      continue
    }
    if (rowNum < 6) continue

    const name = cols.get('A') ?? ''
    const ticker = cols.get('B') ?? ''
    const weight = Number(cols.get('E') ?? '')
    if (!name || !ticker || ticker === '-' || ticker.toUpperCase().includes('CASH')) continue
    if (!Number.isFinite(weight) || weight <= 0) continue

    securities.push({ name, ticker, weight })
    const key = normalizeIssuerName(name)
    const prev = byIssuer.get(key)
    if (prev) {
      prev.weight += weight
    } else {
      byIssuer.set(key, { label: name, weight })
    }
  }

  const reportDate = parseSpyAsOfDate(asOfRaw)
  const sortedSec = [...securities].sort((a, b) => b.weight - a.weight)
  const sortedIss = [...byIssuer.values()].sort((a, b) => b.weight - a.weight)
  const secSum = sortedSec.slice(0, 10).reduce((acc, x) => acc + x.weight, 0)
  const issSum = sortedIss.slice(0, 10).reduce((acc, x) => acc + x.weight, 0)

  return {
    reportDate,
    periodMonth: reportDate.slice(0, 7),
    issuerTop10Pct: round4(issSum),
    securitiesTop10Pct: round4(secSum),
    holdingCount: securities.length,
    topIssuerSummary: sortedIss
      .slice(0, 5)
      .map((x) => `${x.label} ${round2(x.weight)}%`)
      .join(', ')
  }
}

// =============================================================================
// Yahoo Finance `v8/finance/chart` Parser & Reaction Window Engine
// =============================================================================

export interface DailyBar {
  readonly date: string
  readonly close: number
}

export interface SplitEvent {
  readonly date: string
  readonly ratio: number
}

export interface YahooChartParsed {
  readonly bars: readonly DailyBar[]
  readonly splits: readonly SplitEvent[]
}

export const parseYahooChartJson = (payload: unknown): YahooChartParsed => {
  const root = payload as {
    chart?: {
      result?: Array<{
        timestamp?: number[]
        indicators?: { quote?: Array<{ close?: Array<number | null> }> }
        events?: { splits?: Record<string, { date: number; numerator: number; denominator: number }> }
      }>
    }
  }
  const result = root.chart?.result?.[0]
  if (!result?.timestamp || !result.indicators?.quote?.[0]?.close) {
    throw new Error('Malformed Yahoo v8/finance/chart payload')
  }
  const ts = result.timestamp
  const closes = result.indicators.quote[0].close
  const byDate = new Map<string, number>()
  for (let i = 0; i < ts.length; i += 1) {
    const t = ts[i]
    const c = closes[i]
    if (typeof t !== 'number' || typeof c !== 'number' || !Number.isFinite(c) || c <= 0) continue
    const d = new Date(t * 1000).toISOString().slice(0, 10)
    byDate.set(d, c)
  }
  const bars = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([date, close]) => ({ date, close }))

  const splits: SplitEvent[] = []
  for (const s of Object.values(result.events?.splits ?? {})) {
    if (s.denominator > 0 && s.numerator > 0) {
      splits.push({
        date: new Date(s.date * 1000).toISOString().slice(0, 10),
        ratio: s.numerator / s.denominator
      })
    }
  }
  splits.sort((a, b) => a.date.localeCompare(b.date))
  return { bars, splits }
}

export interface ReactionResult {
  readonly asOfDate: string
  readonly reactionClose: number
  readonly reaction1dPct: number | null
  readonly reaction5dPct: number | null
  readonly windowNote: string
}

/**
 * Computes timestamp-aware post-earnings trading reactions using SEC `acceptanceDateTime`:
 * - `>= 19:00 UTC` (US after-close `8-K` Item `2.02`): base = `close(T)`, 1d = `T+1`, 5d = `T+5`.
 * - `< 19:00 UTC` (pre-market `6-K` or mid-session leak like `ASML 2024-10-15@15:34Z`):
 *   base = `close(T-1)`, 1d = `T`, 5d = `T+4`.
 */
export const computePostEarningsReaction = (
  bars: readonly DailyBar[],
  releaseDate: string,
  acceptanceUtc: string | null
): ReactionResult => {
  if (bars.length === 0) {
    throw new Error(`No price bars supplied for release ${releaseDate}`)
  }
  const parsedTime = acceptanceUtc ? Date.parse(acceptanceUtc) : Number.NaN
  const utcHour = Number.isNaN(parsedTime) ? 21 : new Date(parsedTime).getUTCHours()
  const utcMin = Number.isNaN(parsedTime) ? 0 : new Date(parsedTime).getUTCMinutes()
  const isAfterClose = utcHour >= 19

  // Find index of first trading bar on or after releaseDate (or last bar on/before if after end)
  let tIdx = bars.findIndex((b) => b.date >= releaseDate)
  if (tIdx === -1) tIdx = bars.length - 1
  const tBar = bars[tIdx]
  if (!tBar) throw new Error(`Missing trading bar for ${releaseDate}`)

  let baseIdx: number
  let r1Idx: number
  let r5Idx: number
  let windowNote: string

  if (isAfterClose) {
    // If filing landed on a non-trading day, base is the prior close.
    baseIdx = tBar.date === releaseDate ? tIdx : Math.max(0, tIdx - 1)
    r1Idx = baseIdx + 1
    r5Idx = baseIdx + 5
    windowNote = `After-close ${acceptanceUtc ?? `${releaseDate}T21:00Z`} -> close(T+1)/close(T)`
  } else {
    baseIdx = Math.max(0, tIdx - 1)
    r1Idx = tIdx
    r5Idx = tIdx + 4
    const label = utcHour >= 13 && (utcHour > 13 || utcMin >= 30) ? 'Mid-session' : 'Pre-market'
    windowNote = `${label} ${acceptanceUtc ?? `${releaseDate}T10:00Z`} -> close(T)/close(T-1)`
  }

  const baseBar = bars[baseIdx]
  const bar1 = bars[r1Idx]
  const bar5 = bars[r5Idx]
  if (!baseBar) throw new Error(`Missing base bar for ${releaseDate}`)

  return {
    asOfDate: bar1?.date ?? tBar.date,
    reactionClose: bar1?.close ?? baseBar.close,
    reaction1dPct: bar1 ? round2(((bar1.close - baseBar.close) / baseBar.close) * 100) : null,
    reaction5dPct: bar5 ? round2(((bar5.close - baseBar.close) / baseBar.close) * 100) : null,
    windowNote
  }
}

export const findCloseOnOrBefore = (bars: readonly DailyBar[], targetDate: string): DailyBar | null => {
  for (let i = bars.length - 1; i >= 0; i -= 1) {
    const b = bars[i]
    if (b && b.date <= targetDate) return b
  }
  return null
}

// =============================================================================
// SEC XBRL TTM Fundamentals, Non-Overlapping Cash EV & Split/ADR Multiples
// =============================================================================

export interface TtmFundamentals {
  readonly ttmRevenueUsdB: number | null
  readonly ttmEbitdaUsdB: number | null
  readonly ttmNetIncomeUsdB: number | null
  readonly totalDebtUsdB: number | null
  readonly cashAndStInvUsdB: number | null
  readonly shareCountSplitAdjB: number | null
  readonly marketCapUsdB: number | null
  readonly enterpriseValueUsdB: number | null
  readonly buybacksUsdB: number | null
}

const pickLatestFact = (facts: readonly XbrlFact[]): XbrlFact | null => {
  if (facts.length === 0) return null
  const sorted = [...facts].sort((a, b) => (a.filed ?? '').localeCompare(b.filed ?? ''))
  return sorted[sorted.length - 1] ?? null
}

const getUnitFacts = (payload: CompanyFactsPayload, tax: string, tag: string, unit: string): readonly XbrlFact[] =>
  payload.facts?.[tax]?.[tag]?.units?.[unit] ?? []

/**
 * Extracts cash & short-term investments with strict non-overlapping tag precedence:
 * prefers `CashCashEquivalentsAndShortTermInvestments` alone; only falls back to summing
 * cash + marketable/short-term investments when the combined tag is absent at `periodEnd`.
 */
export const extractNonOverlappingCash = (
  payload: CompanyFactsPayload,
  tax: 'us-gaap' | 'ifrs-full',
  unit: string,
  periodEnd: string
): number | null => {
  if (tax === 'ifrs-full') {
    const cash = extractInstantValue(payload, tax, 'CashAndCashEquivalents', unit, periodEnd)
    const otherFin = extractInstantValue(payload, tax, 'OtherCurrentFinancialAssets', unit, periodEnd)
    if (cash === null && otherFin === null) return null
    return (cash ?? 0) + (otherFin ?? 0)
  }

  const combined = extractInstantValue(payload, tax, 'CashCashEquivalentsAndShortTermInvestments', unit, periodEnd)
  if (combined !== null) return combined

  const cashOnly = extractInstantValue(payload, tax, 'CashAndCashEquivalentsAtCarryingValue', unit, periodEnd)
  const mkt =
    extractInstantValue(payload, tax, 'MarketableSecuritiesCurrent', unit, periodEnd) ??
    extractInstantValue(payload, tax, 'ShortTermInvestments', unit, periodEnd) ??
    extractInstantValue(payload, tax, 'AvailableForSaleSecuritiesDebtSecuritiesCurrent', unit, periodEnd)
  if (cashOnly === null && mkt === null) return null
  return (cashOnly ?? 0) + (mkt ?? 0)
}

const extractTtmFlow = (
  payload: CompanyFactsPayload,
  tax: string,
  tags: readonly string[],
  unit: string,
  periodEnd: string
): number | null => {
  for (const tag of tags) {
    const annual = extractAnnualFlow(payload, tax, [tag], unit, periodEnd)
    if (annual !== null) return annual.val

    // Compute exact TTM across the 4 most recent non-overlapping standalone quarters <= periodEnd.
    // Note: Q4 is often NOT explicitly emitted in companyfacts, so when we have an FY annual total
    // and matching fiscal-year YTD ending at `periodEnd` plus prior-FY YTD at the same fiscal quarter,
    // exact TTM = FY_prior + YTD_current - YTD_prior (or 4 consecutive quarterly/de-cumulated spans).
    const facts = getUnitFacts(payload, tax, tag, unit).filter(
      (f) => Boolean(f.start) && f.end <= periodEnd && f.end <= '2030-12-31' && Number.isFinite(f.val)
    )
    const endDates = [...new Set(facts.map((f) => f.end))].sort((a, b) => b.localeCompare(a))
    const qVals: number[] = []
    let prevStart: string | null = null
    for (const end of endDates) {
      if (qVals.length >= 4) break
      if (prevStart !== null && end > prevStart) continue
      const hit = decumulateYtdFlow(end, facts)
      if (!hit) continue
      const days = durationDays(hit.start, end)
      if (classifyDuration(days) !== 'quarterly') continue
      if (qVals.length === 0 && durationDays(end, periodEnd) > 20) break
      if (prevStart !== null) {
        const gap = durationDays(end, prevStart)
        if (gap < 0 || gap > 10) continue
      }
      qVals.push(hit.val)
      prevStart = hit.start
    }
    if (qVals.length === 4) {
      return qVals.reduce((acc, v) => acc + v, 0)
    }

    // Standard SEC identity: TTM = Prior FY (annual 340–380d) + Current YTD - Prior-Year Same-Duration YTD
    const curCandidates = facts.filter((f) => f.end === periodEnd && f.start)
    const curSorted = [...curCandidates].sort((a, b) => {
      const da = durationDays(a.start as string, a.end)
      const db = durationDays(b.start as string, b.end)
      return db - da || (b.filed ?? '').localeCompare(a.filed ?? '')
    })
    for (const curYtd of curSorted) {
      const curStart = curYtd.start
      if (!curStart) continue
      const curCls = classifyDuration(durationDays(curStart, curYtd.end))
      if (curCls !== 'quarterly' && curCls !== 'ytd_6m' && curCls !== 'ytd_9m') continue
      // Prior FY ends immediately before curStart (0..10d gap)
      const priorFyMatches = facts
        .filter(
          (f) =>
            f.start &&
            classifyDuration(durationDays(f.start, f.end)) === 'annual' &&
            f.end < curStart &&
            durationDays(f.end, curStart) <= 10
        )
        .sort((a, b) => (a.filed ?? '').localeCompare(b.filed ?? ''))
      const priorFy = priorFyMatches[priorFyMatches.length - 1]
      if (!priorFy?.start) continue
      // Matching prior-year YTD shares priorFy.start and matches duration class
      const priorYtdMatches = facts
        .filter(
          (f) =>
            f.start === priorFy.start &&
            classifyDuration(durationDays(f.start as string, f.end)) === curCls &&
            f.end < priorFy.end
        )
        .sort((a, b) => (a.filed ?? '').localeCompare(b.filed ?? ''))
      const priorYtd = priorYtdMatches[priorYtdMatches.length - 1]
      if (priorYtd) {
        return priorFy.val + curYtd.val - priorYtd.val
      }
    }
  }
  return null
}

/**
 * Adjusts a historical share count forward for post-filing splits.
 * Checks `fact.filed < split.date` so restated comparative XBRL facts are NOT double-multiplied.
 */
export const adjustSharesForSplits = (
  shares: number,
  referenceDate: string,
  splits: readonly SplitEvent[],
  adrRatio: number
): number => {
  let mult = 1
  for (const s of splits) {
    if (s.date > referenceDate) mult *= s.ratio
  }
  return (shares * mult) / Math.max(1, adrRatio)
}

const extractSplitAdjustedDilutedShares = (
  payload: CompanyFactsPayload,
  cfg: BellwetherConfig,
  periodEnd: string,
  splits: readonly SplitEvent[]
): number | null => {
  const tags =
    cfg.primaryTaxonomy === 'ifrs-full'
      ? ['WeightedAverageShares']
      : ['WeightedAverageNumberOfDilutedSharesOutstanding']
  for (const tag of tags) {
    const facts = getUnitFacts(payload, cfg.primaryTaxonomy, tag, 'shares').filter(
      (f) => f.end === periodEnd && Number.isFinite(f.val) && f.val > 0
    )
    const best = pickLatestFact(facts)
    if (best) {
      const refDate = best.filed ?? best.end
      return adjustSharesForSplits(best.val, refDate, splits, cfg.adrRatio)
    }
  }
  // Fallback: latest prior diluted share count within 120 days of periodEnd
  for (const tag of tags) {
    const facts = getUnitFacts(payload, cfg.primaryTaxonomy, tag, 'shares').filter(
      (f) => f.end <= periodEnd && durationDays(f.end, periodEnd) <= 130 && Number.isFinite(f.val) && f.val > 0
    )
    facts.sort((a, b) => a.end.localeCompare(b.end) || (a.filed ?? '').localeCompare(b.filed ?? ''))
    const best = facts[facts.length - 1]
    if (best) {
      const refDate = best.filed ?? best.end
      return adjustSharesForSplits(best.val, refDate, splits, cfg.adrRatio)
    }
  }
  return null
}

export const extractTtmFundamentalsAndEv = (
  payload: CompanyFactsPayload,
  cfg: BellwetherConfig,
  periodEnd: string,
  priceUsd: number,
  splits: readonly SplitEvent[],
  fxRateToUsd: number
): TtmFundamentals => {
  const tax = cfg.primaryTaxonomy
  const unit = cfg.primaryCurrency
  const toUsdB = (v: number | null): number | null => (v === null ? null : round3(v / 1e9 / fxRateToUsd))

  const revTags =
    tax === 'ifrs-full' ? ['Revenue'] : ['RevenueFromContractWithCustomerExcludingAssessedTax', 'Revenues']
  const opTags = tax === 'ifrs-full' ? ['ProfitLossFromOperatingActivities'] : ['OperatingIncomeLoss']
  const niTags =
    tax === 'ifrs-full' ? ['ProfitLossAttributableToOwnersOfParent', 'ProfitLoss'] : ['NetIncomeLoss', 'ProfitLoss']

  const ttmRev = extractTtmFlow(payload, tax, revTags, unit, periodEnd)
  const ttmOpInc = extractTtmFlow(payload, tax, opTags, unit, periodEnd)
  const ttmNi = extractTtmFlow(payload, tax, niTags, unit, periodEnd)

  let ttmDa: number | null = null
  if (tax === 'ifrs-full') {
    const dep = extractTtmFlow(payload, tax, ['DepreciationExpense'], unit, periodEnd)
    const am = extractTtmFlow(payload, tax, ['AmortisationExpense'], unit, periodEnd)
    if (dep !== null || am !== null) ttmDa = (dep ?? 0) + (am ?? 0)
  } else {
    ttmDa = extractTtmFlow(
      payload,
      tax,
      ['DepreciationDepletionAndAmortization', 'DepreciationAndAmortization', 'Depreciation'],
      unit,
      periodEnd
    )
    if (ttmDa === null) {
      const am = extractTtmFlow(payload, tax, ['AmortizationOfIntangibleAssets'], unit, periodEnd)
      if (am !== null) ttmDa = am
    }
  }

  const buybacksRaw =
    tax === 'us-gaap' ? extractTtmFlow(payload, tax, ['PaymentsForRepurchaseOfCommonStock'], unit, periodEnd) : null

  const debtUsdB = toUsdB(extractTotalDebt(payload, cfg.orgId, tax, unit, periodEnd))
  const cashUsdB = toUsdB(extractNonOverlappingCash(payload, tax, unit, periodEnd))
  const shares = extractSplitAdjustedDilutedShares(payload, cfg, periodEnd, splits)
  const mcapUsdB = shares !== null ? round2((shares * priceUsd) / 1e9) : null
  const evUsdB = mcapUsdB !== null ? round2(Math.max(0.01, mcapUsdB + (debtUsdB ?? 0) - (cashUsdB ?? 0))) : null
  const ttmEbitdaUsdB = ttmOpInc !== null ? toUsdB(ttmOpInc + (ttmDa ?? 0)) : null

  return {
    ttmRevenueUsdB: toUsdB(ttmRev),
    ttmEbitdaUsdB,
    ttmNetIncomeUsdB: toUsdB(ttmNi),
    totalDebtUsdB: debtUsdB,
    cashAndStInvUsdB: cashUsdB,
    shareCountSplitAdjB: shares !== null ? round4(shares / 1e9) : null,
    marketCapUsdB: mcapUsdB,
    enterpriseValueUsdB: evUsdB,
    buybacksUsdB: buybacksRaw !== null ? Math.max(0, toUsdB(buybacksRaw) ?? 0) : null
  }
}

export interface ComputedMultiples {
  readonly trailingPe: number | null
  readonly forwardPe: null
  readonly evToEbitda: number | null
  readonly priceToSales: number | null
}

/**
 * Computes auditable valuation multiples from SEC fundamentals and market price.
 * `forwardPe` is ALWAYS strictly `null` (no crumb bypass or trailing-as-forward mislabeling).
 */
export const computeBellwetherMultiples = (
  marketCapUsdB: number | null,
  evUsdB: number | null,
  ttm: Pick<TtmFundamentals, 'ttmRevenueUsdB' | 'ttmEbitdaUsdB' | 'ttmNetIncomeUsdB'>
): ComputedMultiples => ({
  trailingPe:
    marketCapUsdB !== null && ttm.ttmNetIncomeUsdB !== null && ttm.ttmNetIncomeUsdB > 0
      ? round2(marketCapUsdB / ttm.ttmNetIncomeUsdB)
      : null,
  forwardPe: null,
  evToEbitda:
    evUsdB !== null && ttm.ttmEbitdaUsdB !== null && ttm.ttmEbitdaUsdB > 0 ? round2(evUsdB / ttm.ttmEbitdaUsdB) : null,
  priceToSales:
    marketCapUsdB !== null && ttm.ttmRevenueUsdB !== null && ttm.ttmRevenueUsdB > 0
      ? round2(marketCapUsdB / ttm.ttmRevenueUsdB)
      : null
})

// =============================================================================
// HTML-Verified Audited CapEx Guidance Overlay (Public-Domain SEC 8-K / 6-K)
// =============================================================================

export interface CapexGuidanceOverlaySpec {
  readonly ticker: string
  readonly accessionNumber: string
  readonly cikNumeric: string
  readonly fileName: string
  readonly direction: 'raised' | 'maintained' | 'cut'
  readonly publishedAt: string
  readonly sourceId: string
  readonly title: string
  readonly requiredSubstrings: readonly string[]
  readonly guidanceNote: string
}

export const verifyGuidanceAnchorsAgainstHtml = (
  label: string,
  htmlText: string,
  requiredSubstrings: readonly string[]
): void => {
  const normalized = stripHtmlForAnchors(htmlText)
  for (const needle of requiredSubstrings) {
    if (!normalized.includes(needle)) {
      throw new Error(`CapEx guidance anchor verification failed for "${label}": missing verbatim text "${needle}"`)
    }
  }
}

export const AUDITED_CAPEX_GUIDANCE_OVERLAY: readonly CapexGuidanceOverlaySpec[] = [
  // Meta Platforms — every formal FY2024–FY2026 CapEx outlook revision in 8-K Ex 99.1
  {
    ticker: 'META',
    accessionNumber: '0001326801-24-000010',
    cikNumeric: '1326801',
    fileName: 'meta-12312023xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2024-02-01',
    sourceId: 'src-meta-8k-ex991-q4-2023',
    title: 'Meta Platforms Q4 2023 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$30-37 billion', '$2 billion increase of the high end of our prior range'],
    guidanceNote: 'FY2024 CapEx outlook raised to $30-37B (+$2B high-end vs. prior range) for servers & AI.'
  },
  {
    ticker: 'META',
    accessionNumber: '0001326801-24-000044',
    cikNumeric: '1326801',
    fileName: 'meta-03312024xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2024-04-24',
    sourceId: 'src-meta-8k-ex991-q1-2024',
    title: 'Meta Platforms Q1 2024 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$35-40 billion', 'increased from our prior range of $30-37 billion'],
    guidanceNote: 'FY2024 CapEx outlook raised to $35-40B (from $30-37B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001326801-24-000065',
    cikNumeric: '1326801',
    fileName: 'meta-06302024xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2024-07-31',
    sourceId: 'src-meta-8k-ex991-q2-2024',
    title: 'Meta Platforms Q2 2024 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$37-40 billion', 'updated from our prior range of $35-40 billion'],
    guidanceNote: 'FY2024 CapEx outlook raised floor to $37-40B (from $35-40B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001326801-24-000077',
    cikNumeric: '1326801',
    fileName: 'meta-09302024xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2024-10-30',
    sourceId: 'src-meta-8k-ex991-q3-2024',
    title: 'Meta Platforms Q3 2024 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$38-40 billion', 'updated from our prior range of $37-40 billion'],
    guidanceNote: 'FY2024 CapEx outlook raised floor to $38-40B (from $37-40B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001326801-25-000014',
    cikNumeric: '1326801',
    fileName: 'meta-12312024xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2025-01-29',
    sourceId: 'src-meta-8k-ex991-q4-2024',
    title: 'Meta Platforms Q4 2024 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$60-65 billion', '$39.23 billion'],
    guidanceNote: 'Initial FY2025 CapEx outlook set at $60-65B (+53-66% vs. FY2024 $39.23B actual).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001326801-25-000050',
    cikNumeric: '1326801',
    fileName: 'meta-03312025xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2025-04-30',
    sourceId: 'src-meta-8k-ex991-q1-2025',
    title: 'Meta Platforms Q1 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$64-72 billion', 'increased from our prior outlook of $60-65 billion'],
    guidanceNote: 'FY2025 CapEx outlook raised to $64-72B (from $60-65B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-25-036719',
    cikNumeric: '1326801',
    fileName: 'meta-06302025xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2025-07-30',
    sourceId: 'src-meta-8k-ex991-q2-2025',
    title: 'Meta Platforms Q2 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$66-72 billion', 'narrowed from our prior outlook of $64-72 billion'],
    guidanceNote: 'FY2025 CapEx outlook narrowed upward to $66-72B (from $64-72B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-25-047114',
    cikNumeric: '1326801',
    fileName: 'meta-09302025xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2025-10-29',
    sourceId: 'src-meta-8k-ex991-q3-2025',
    title: 'Meta Platforms Q3 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$70-72 billion', 'increased from our prior outlook of $66-72 billion'],
    guidanceNote: 'FY2025 CapEx outlook raised to $70-72B (from $66-72B); flagged notably larger FY26 growth.'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-26-003832',
    cikNumeric: '1326801',
    fileName: 'meta-12312025xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2026-01-28',
    sourceId: 'src-meta-8k-ex991-q4-2025',
    title: 'Meta Platforms Q4 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$115-135 billion', '$72.22 billion'],
    guidanceNote: 'Initial FY2026 CapEx outlook set at $115-135B (+59-87% vs. FY2025 $72.22B actual).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-26-028364',
    cikNumeric: '1326801',
    fileName: 'meta-03312026xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2026-04-29',
    sourceId: 'src-meta-8k-ex991-q1-2026',
    title: 'Meta Platforms Q1 2026 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$125-145 billion', 'increased from our prior range of $115-135 billion'],
    guidanceNote: 'FY2026 CapEx outlook raised to $125-145B (from $115-135B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-26-050596',
    cikNumeric: '1326801',
    fileName: 'meta-06302026xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2026-07-29',
    sourceId: 'src-meta-8k-ex991-q2-2026',
    title: 'Meta Platforms Q2 2026 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$130-145 billion', 'narrowed from our prior outlook of $125-145 billion'],
    guidanceNote: 'FY2026 CapEx outlook narrowed upward to $130-145B (from $125-145B).'
  },
  {
    ticker: 'META',
    accessionNumber: '0001628280-26-066700',
    cikNumeric: '1326801',
    fileName: 'meta-09302026xexhibit991.htm',
    direction: 'raised',
    publishedAt: '2026-10-21',
    sourceId: 'src-meta-8k-ex991-q3-2026',
    title: 'Meta Platforms Q3 2026 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$135-145 billion', 'narrowed from our prior outlook of $130-145 billion'],
    guidanceNote: 'FY2026 CapEx outlook narrowed upward to $135-145B (from $130-145B).'
  },
  // Alphabet — formal CapEx guidance statements inside 8-K Ex 99.1
  {
    ticker: 'GOOGL',
    accessionNumber: '0001652044-25-000010',
    cikNumeric: '1652044',
    fileName: 'googexhibit991q42024.htm',
    direction: 'raised',
    publishedAt: '2025-02-04',
    sourceId: 'src-googl-8k-ex991-q4-2024',
    title: 'Alphabet Q4 2024 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['approximately $75 billion in capital expenditures in 2025'],
    guidanceNote: 'Initial FY2025 CapEx guidance set at ~$75B (up sharply from FY2024 ~$52.5B).'
  },
  {
    ticker: 'GOOGL',
    accessionNumber: '0001652044-25-000056',
    cikNumeric: '1652044',
    fileName: 'googexhibit991q22025.htm',
    direction: 'raised',
    publishedAt: '2025-07-23',
    sourceId: 'src-googl-8k-ex991-q2-2025',
    title: 'Alphabet Q2 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['increasing our investment in capital expenditures in 2025 to approximately $85 billion'],
    guidanceNote: 'FY2025 CapEx guidance raised to ~$85B (from ~$75B).'
  },
  {
    ticker: 'GOOGL',
    accessionNumber: '0001652044-25-000087',
    cikNumeric: '1652044',
    fileName: 'googexhibit991q32025.htm',
    direction: 'raised',
    publishedAt: '2025-10-29',
    sourceId: 'src-googl-8k-ex991-q3-2025',
    title: 'Alphabet Q3 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['$91 billion to $93 billion'],
    guidanceNote: 'FY2025 CapEx guidance raised to $91-93B (from ~$85B).'
  },
  {
    ticker: 'GOOGL',
    accessionNumber: '0001652044-26-000012',
    cikNumeric: '1652044',
    fileName: 'googexhibit991q42025.htm',
    direction: 'raised',
    publishedAt: '2026-02-04',
    sourceId: 'src-googl-8k-ex991-q4-2025',
    title: 'Alphabet Q4 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['2026 CapEx investments are anticipated to be in the range of $175 to $185 billion'],
    guidanceNote: 'Initial FY2026 CapEx guidance set at $175-185B (nearly doubling FY2025).'
  },
  // Amazon — formal CapEx guidance statements inside 8-K Ex 99.1
  {
    ticker: 'AMZN',
    accessionNumber: '0001018724-26-000002',
    cikNumeric: '1018724',
    fileName: 'amzn-20251231xex991.htm',
    direction: 'raised',
    publishedAt: '2026-02-05',
    sourceId: 'src-amzn-8k-ex991-q4-2025',
    title: 'Amazon Q4 2025 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['expect to invest about $200 billion in capital expenditures across Amazon in 2026'],
    guidanceNote: 'Initial FY2026 CapEx guidance set at ~$200B.'
  },
  {
    ticker: 'AMZN',
    accessionNumber: '0001018724-26-000038',
    cikNumeric: '1018724',
    fileName: 'amzn-20260930xex991.htm',
    direction: 'maintained',
    publishedAt: '2026-10-29',
    sourceId: 'src-amzn-8k-ex991-q3-2026',
    title: 'Amazon Q3 2026 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['continue to expect 2026 cash capital expenditures to be approximately $220 billion'],
    guidanceNote: 'FY2026 cash CapEx guidance maintained at ~$220B (Q3 2026 Ex 99.1).'
  },
  // Oracle — formal CapEx guidance statements inside 8-K Ex 99.1
  {
    ticker: 'ORCL',
    accessionNumber: '0001193125-26-100148',
    cikNumeric: '1341439',
    fileName: 'orcl-ex99_1.htm',
    direction: 'maintained',
    publishedAt: '2026-03-10',
    sourceId: 'src-orcl-8k-ex991-q3-fy26',
    title: 'Oracle Q3 FY2026 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['capital expenditures of $50 billion', 'unchanged from our most recent previous guidance'],
    guidanceNote: 'FY2026 CapEx guidance reaffirmed at $50B (unchanged from prior guidance).'
  },
  {
    ticker: 'ORCL',
    accessionNumber: '0001193125-26-495937',
    cikNumeric: '1341439',
    fileName: 'orcl-ex99_1.htm',
    direction: 'maintained',
    publishedAt: '2026-12-14',
    sourceId: 'src-orcl-8k-ex991-q2-fy27',
    title: 'Oracle Q2 FY2027 Form 8-K Exhibit 99.1 (CapEx Guidance)',
    requiredSubstrings: ['reaffirms its full-year fiscal 2027 capital expenditures guidance of $90 to $95 billion'],
    guidanceNote: 'FY2027 CapEx guidance reaffirmed at $90-95B (~$70B net cash outlay); Q2 FCF -$24.4B.'
  },
  // TSMC — formal annual capital budget guidance inside Q4 6-K EX-99.1
  {
    ticker: 'TSM',
    accessionNumber: '0001046179-25-000004',
    cikNumeric: '1046179',
    fileName: 'a4q24e_withguidancexfinal.htm',
    direction: 'raised',
    publishedAt: '2025-01-16',
    sourceId: 'src-tsmc-6k-q4-2024',
    title: 'TSMC Q4 2024 Form 6-K Exhibit 99.1 (2025 Capital Budget)',
    requiredSubstrings: ['2025 capital budget to be between US$38 billion and US$42 billion'],
    guidanceNote: 'Initial FY2025 capital budget set at US$38-42B.'
  },
  {
    ticker: 'TSM',
    accessionNumber: '0001046179-26-000008',
    cikNumeric: '1046179',
    fileName: 'a4q25e_withguidancexfinal.htm',
    direction: 'raised',
    publishedAt: '2026-01-15',
    sourceId: 'src-tsmc-6k-q4-2025',
    title: 'TSMC Q4 2025 Form 6-K Exhibit 99.1 (2026 Capital Budget)',
    requiredSubstrings: ['2026 capital budget to be between US$52 billion and US$56 billion'],
    guidanceNote: 'Initial FY2026 capital budget raised to US$52-56B (from FY2025 US$38-42B).'
  }
]

const OVERLAY_BY_KEY = new Map<string, CapexGuidanceOverlaySpec>(
  AUDITED_CAPEX_GUIDANCE_OVERLAY.map((o) => [`${o.ticker}|${o.accessionNumber}`, o])
)

// =============================================================================
// Submissions Slice Traversal & Baseline / Earnings Event Discovery
// =============================================================================

interface SubmissionsSlice {
  readonly accessionNumber?: readonly string[]
  readonly filingDate?: readonly string[]
  readonly reportDate?: readonly string[]
  readonly acceptanceDateTime?: readonly string[]
  readonly form?: readonly string[]
  readonly primaryDocument?: readonly string[]
  readonly items?: readonly (readonly string[] | string)[]
}

interface SubmissionsPayload {
  readonly filings?: {
    readonly recent?: SubmissionsSlice
    readonly files?: readonly { readonly name: string; readonly filingFrom: string; readonly filingTo: string }[]
  }
}

interface EarningsEvent {
  readonly releaseDate: string
  readonly acceptanceUtc: string
  readonly accessionNumber: string
  readonly calendarQuarter: string
  readonly periodEnd: string
  readonly fiscalPeriod: string | null
}

const toCalendarQuarter = (isoDate: string): string => {
  const y = Number(isoDate.slice(0, 4))
  const m = Number(isoDate.slice(5, 7))
  return `${y}-Q${Math.floor((m - 1) / 3) + 1}`
}

const loadExistingSourceIds = (rootDir: string): Set<string> => {
  const p = join(rootDir, 'data', 'observations', 'sources.jsonl')
  const ids = new Set<string>()
  if (!existsSync(p)) return ids
  for (const line of readFileSync(p, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parsed = JSON.parse(trimmed) as { source_id?: string }
    if (typeof parsed.source_id === 'string') ids.add(parsed.source_id)
  }
  return ids
}

interface CorporateFinancialRef {
  readonly org_id: string
  readonly period_end_date: string | null
  readonly fiscal_period: string
  readonly filing_type: string
  readonly period_kind: string | null
}

const loadCorporateFinancialRefs = (rootDir: string): Map<string, CorporateFinancialRef[]> => {
  const p = join(rootDir, 'data', 'macro', 'corporate-financials.jsonl')
  const byOrg = new Map<string, CorporateFinancialRef[]>()
  if (!existsSync(p)) return byOrg
  for (const line of readFileSync(p, 'utf-8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const r = JSON.parse(trimmed) as CorporateFinancialRef
    const arr = byOrg.get(r.org_id)
    if (arr) arr.push(r)
    else byOrg.set(r.org_id, [r])
  }
  for (const arr of byOrg.values()) {
    arr.sort((a, b) => (a.period_end_date ?? '').localeCompare(b.period_end_date ?? ''))
  }
  return byOrg
}

const listEarningsReleases = (
  cfg: BellwetherConfig,
  slices: readonly SubmissionsSlice[],
  cfRefs: readonly CorporateFinancialRef[]
): readonly EarningsEvent[] => {
  const seenAcc = new Set<string>()
  const rawEvents: { releaseDate: string; acceptanceUtc: string; accessionNumber: string }[] = []

  for (const s of slices) {
    const len = s.form?.length ?? 0
    for (let i = 0; i < len; i += 1) {
      const form = s.form?.[i] ?? ''
      const fd = s.filingDate?.[i] ?? ''
      const acc = s.accessionNumber?.[i] ?? ''
      const doc = s.primaryDocument?.[i] ?? ''
      const accept = s.acceptanceDateTime?.[i] ?? `${fd}T21:00:00.000Z`
      if (fd < '2024-01-01' || !acc || seenAcc.has(acc)) continue

      if (cfg.releaseForm === '8-K') {
        const itemsRaw = s.items?.[i]
        const has202 = Array.isArray(itemsRaw) ? itemsRaw.includes('2.02') : String(itemsRaw ?? '').includes('2.02')
        if (form === '8-K' && has202) {
          seenAcc.add(acc)
          rawEvents.push({ releaseDate: fd, acceptanceUtc: accept, accessionNumber: acc })
        }
      } else if (cfg.orgId === 'tsmc') {
        if (form === '6-K' && /^tsm-202\d{5}x6k\.htm$/i.test(doc)) {
          seenAcc.add(acc)
          rawEvents.push({ releaseDate: fd, acceptanceUtc: accept, accessionNumber: acc })
        }
      } else if (cfg.orgId === 'asml') {
        if (form === '6-K' && /quarterly/i.test(doc)) {
          seenAcc.add(acc)
          rawEvents.push({ releaseDate: fd, acceptanceUtc: accept, accessionNumber: acc })
        }
      }
    }
  }

  rawEvents.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
  const byCalQuarter = new Map<string, EarningsEvent>()

  for (const ev of rawEvents) {
    // Match release to the latest fiscal period_end strictly preceding releaseDate (within 65 days)
    const matched = [...cfRefs]
      .filter((r) => r.period_end_date !== null && r.period_end_date < ev.releaseDate)
      .filter((r) => durationDays(r.period_end_date as string, ev.releaseDate) <= 75)
      .sort((a, b) => (a.period_end_date ?? '').localeCompare(b.period_end_date ?? ''))
    const bestCf = matched[matched.length - 1]
    const periodEnd = bestCf?.period_end_date ?? ev.releaseDate
    const calQ = toCalendarQuarter(ev.releaseDate)
    if (!byCalQuarter.has(calQ)) {
      byCalQuarter.set(calQ, {
        releaseDate: ev.releaseDate,
        acceptanceUtc: ev.acceptanceUtc,
        accessionNumber: ev.accessionNumber,
        calendarQuarter: calQ,
        periodEnd,
        fiscalPeriod: bestCf?.fiscal_period ?? null
      })
    }
  }
  return [...byCalQuarter.values()].sort((a, b) => a.calendarQuarter.localeCompare(b.calendarQuarter))
}

const findAvgoPeriodEnd = (payload: CompanyFactsPayload, targetDate: string): string => {
  const revFacts = getUnitFacts(payload, 'us-gaap', 'RevenueFromContractWithCustomerExcludingAssessedTax', 'USD')
  const ends = [...new Set(revFacts.map((f) => f.end).filter((e) => e < targetDate && e <= '2030-12-31'))].sort(
    (a, b) => b.localeCompare(a)
  )
  return ends[0] ?? targetDate
}

// Verified TSMC FY2025 Form 20-F HTML fallback (since SEC companyfacts emitted only 1 DEI fact for FY2025)
const TSMC_FY2025_HTML_OVERRIDE = {
  periodEnd: '2025-12-31',
  fxRate: 31.37,
  ttmRevenueUsdB: 121.423,
  // Operating Income NT$1,936,091.7M + Depreciation NT$679,684.0M + Amortization NT$8,412.4M = NT$2,624,188.1M
  ttmEbitdaUsdB: round3((1_936_091.7 + 679_684.0 + 8_412.4) / 1000 / 31.37),
  // Net income attributable to parent NT$1,697,604M (from 20-F narrative)
  ttmNetIncomeUsdB: round3(1_697_604 / 1000 / 31.37),
  // Bonds payable NC 856,227.5 + LT bank loans 39,834.5 + Current portion 136,925.7 = NT$1,032,987.7M
  totalDebtUsdB: round3((856_227.5 + 39_834.5 + 136_925.7) / 1000 / 31.37),
  // Cash 2,767,856.4 + FVOCI 175,692.7 + Amortized cost 124,945.5 = NT$3,068,494.6M
  cashUsdB: round3((2_767_856.4 + 175_692.7 + 124_945.5) / 1000 / 31.37),
  // Ordinary shares ~25.928B / 5 ADR ratio = 5.1856B ADRs
  ordinaryShares: 25_928_000_000,
  sourceId: 'src-tsmc-20f-fy2025'
} as const

// =============================================================================
// Adapter #38 Definition
// =============================================================================

export const createEquityCyclesAdapter = (): SyncAdapter => ({
  id: 'equity-cycles',
  providerId: 'shiller-cape',
  description:
    'Shiller CAPE/TR CAPE/ECY (1881–2026), FRED real 10Y/HY/IG/Baa10Y spreads, SEC VOO NPORT-P & SSGA SPY top-10 concentration, and 9-bellwether valuation/earnings reaction panel',
  ring: '2',
  paperId: 'paper_3',
  requiredEnvVars: [],
  optionalEnvVars: ['SEC_EDGAR_USER_AGENT'],
  run: async (ctx: SyncContext) => {
    const secHeaders = buildSecHeaders(ctx.env)
    const yahooHeaders = { 'User-Agent': 'Mozilla/5.0 (compatible; ai-research/0.4)' }
    const existingSourceIds = loadExistingSourceIds(ctx.rootDir)
    const cfRefsByOrg = loadCorporateFinancialRefs(ctx.rootDir)

    const sources: PrimarySource[] = []
    const rows: EquityMarketSnapshot[] = []
    const pushSource = (src: PrimarySource): void => {
      if (!existingSourceIds.has(src.source_id)) {
        sources.push(src)
      }
    }

    // 1. Robert Shiller 1881–Present monthly S&P 500 cycle (via dynamic GoDaddy UUID link)
    const shHomeRes = await ctx.http.fetch({
      providerId: 'shiller-cape',
      url: SHILLER_HOME_URL,
      slug: 'shillerdata-home',
      extension: 'html',
      signal: ctx.signal
    })
    const shXlsUrl = extractShillerXlsUrl(shHomeRes.text())
    const shXlsRes = await ctx.http.fetch({
      providerId: 'shiller-cape',
      url: shXlsUrl,
      slug: 'shiller-ie-data',
      extension: 'xls',
      signal: ctx.signal
    })
    const shillerRows = parseShillerBiff8Xls(shXlsRes.bytes)
    const shillerSourceId = 'src-shiller-ie-data-2026'
    pushSource({
      source_id: shillerSourceId,
      source_kind: 'dataset',
      title: 'Robert J. Shiller — U.S. Stock Markets 1871–Present (ie_data.xls CAPE, TR CAPE & ECY)',
      authors_or_org: 'Robert J. Shiller (Yale University)',
      published_at: shXlsRes.fetchedAt.slice(0, 10),
      captured_at: shXlsRes.fetchedAt,
      canonical_url: shXlsUrl,
      wayback_url: SHILLER_HOME_URL,
      license_spdx: 'Academic-Open',
      storage_mode: 'metadata_only',
      content_sha256: shXlsRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 2. FRED real 10Y yield & credit spreads (Public Domain, zero-auth fredgraph.csv)
    const [dfiiRes, hyRes, igRes, baaRes, exuseuRes] = await Promise.all([
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_DFII10_URL,
        slug: 'fred-dfii10',
        extension: 'csv',
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_HY_OAS_URL,
        slug: 'fred-bamlh0a0hym2',
        extension: 'csv',
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_IG_OAS_URL,
        slug: 'fred-bamlc0a0cm',
        extension: 'csv',
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_BAA10Y_URL,
        slug: 'fred-baa10y',
        extension: 'csv',
        signal: ctx.signal
      }),
      ctx.http.fetch({
        providerId: 'fred-bls',
        url: FRED_EXUSEU_URL,
        slug: 'fred-exuseu-2021-2026',
        extension: 'csv',
        signal: ctx.signal
      })
    ])

    const dfiiMonthly = parseFredCsvMonthly(dfiiRes.text(), false)
    const hyMonthly = parseFredCsvMonthly(hyRes.text(), true)
    const igMonthly = parseFredCsvMonthly(igRes.text(), true)
    const baaMonthly = parseFredCsvMonthly(baaRes.text(), true)
    const eurPerUsdByYear = parseFredExuseuAnnualRates(exuseuRes.text())

    for (const [sid, url, title, res, licenseSpdx] of [
      [
        'src-fred-dfii10-2026',
        FRED_DFII10_URL,
        'FRED DFII10 — Market Yield on U.S. Treasury Securities at 10-Year Constant Maturity, Inflation-Indexed',
        dfiiRes,
        'Public-Domain'
      ],
      [
        'src-fred-bamlh0a0hym2-2026',
        FRED_HY_OAS_URL,
        'FRED BAMLH0A0HYM2 — ICE BofA US High Yield Index Option-Adjusted Spread (Rolling 3Y Public Window)',
        hyRes,
        'All-Rights-Reserved'
      ],
      [
        'src-fred-bamlc0a0cm-2026',
        FRED_IG_OAS_URL,
        'FRED BAMLC0A0CM — ICE BofA US Corporate Index Option-Adjusted Spread (Rolling 3Y Public Window)',
        igRes,
        'All-Rights-Reserved'
      ],
      [
        'src-fred-baa10y-2026',
        FRED_BAA10Y_URL,
        "FRED BAA10Y — Moody's Seasoned Baa Corporate Bond Yield Relative to 10-Year Treasury (1986–Present)",
        baaRes,
        'All-Rights-Reserved'
      ]
    ] as const) {
      pushSource({
        source_id: sid,
        source_kind: 'dataset',
        title,
        authors_or_org: 'Federal Reserve Bank of St. Louis (FRED)',
        published_at: res.fetchedAt.slice(0, 10),
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: licenseSpdx,
        storage_mode: 'metadata_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
    }

    // 3. S&P 500 Top-10 Concentration: SEC VOO NPORT-P (2019-Q3..2026-Q3) + Live SSGA SPY (.xlsx)
    const vooAtomRes = await ctx.http.fetch({
      providerId: 'sec-edgar-xbrl',
      url: VOO_NPORT_ATOM_URL,
      slug: 'voo-nport-atom',
      extension: 'xml',
      headers: secHeaders,
      signal: ctx.signal
    })
    const vooEntries = parseVooNportAtomFeed(vooAtomRes.text())
    const concByMonth = new Map<string, { point: IndexConcentrationPoint; note: string }>()

    for (const entry of vooEntries) {
      const accNo = entry.accessionNumber.replace(/-/g, '')
      const docUrl = `${SEC_EDGAR_ARCHIVES_BASE}/${entry.cikNumeric}/${accNo}/primary_doc.xml`
      const xmlRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: docUrl,
        slug: sanitizeSlug(`voo-nport-${entry.filingDate}`, 48),
        extension: 'xml',
        headers: secHeaders,
        signal: ctx.signal
      })
      const parsed = parseNportHoldingsTop10(xmlRes.text())
      concByMonth.set(parsed.periodMonth, {
        point: parsed,
        note: `VOO NPORT-P ${entry.accessionNumber} (${parsed.holdingCount} EC holdings; top-5 issuers: ${parsed.topIssuerSummary})`
      })
    }

    const spyRes = await ctx.http.fetch({
      providerId: 'ssga-spy',
      url: SSGA_SPY_XLSX_URL,
      slug: 'ssga-spy-daily-holdings',
      extension: 'xlsx',
      signal: ctx.signal
    })
    const spyPoint = parseSsgaSpyXlsxTop10(spyRes.bytes)
    concByMonth.set(spyPoint.periodMonth, {
      point: spyPoint,
      note: `SSGA SPY daily holdings as of ${spyPoint.reportDate} (${spyPoint.holdingCount} equity holdings; top-5 issuers: ${spyPoint.topIssuerSummary})`
    })

    pushSource({
      source_id: 'src-sec-voo-nport-top10-2026',
      source_kind: 'sec_filing',
      title: 'Vanguard 500 Index Fund (S000002839) — Quarterly Form NPORT-P S&P 500 Concentration Series (2019–2026)',
      authors_or_org: 'U.S. Securities and Exchange Commission (EDGAR)',
      published_at: vooAtomRes.fetchedAt.slice(0, 10),
      captured_at: vooAtomRes.fetchedAt,
      canonical_url: VOO_NPORT_ATOM_URL,
      wayback_url: null,
      license_spdx: 'Public-Domain',
      storage_mode: 'metadata_only',
      content_sha256: vooAtomRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })
    pushSource({
      source_id: 'src-ssga-spy-holdings-2026',
      source_kind: 'dataset',
      title: 'State Street SPDR S&P 500 ETF Trust (SPY) — Daily Holdings Snapshot',
      authors_or_org: 'State Street Global Advisors',
      published_at: spyPoint.reportDate,
      captured_at: spyRes.fetchedAt,
      canonical_url: SSGA_SPY_XLSX_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: spyRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // Emit monthly SP500 rows (1881-01..2026-12)
    for (const s of shillerRows) {
      ctx.prisma.recordIdentified(1)
      ctx.prisma.recordScreened(1)
      const conc = concByMonth.get(s.period)
      const hyBps = hyMonthly.get(s.period) ?? null
      const igBps = igMonthly.get(s.period) ?? null
      const baaBps = baaMonthly.get(s.period) ?? null
      const dfii = dfiiMonthly.get(s.period) ?? null
      const noteParts: string[] = []
      if (s.realEarnings === null) noteParts.push('Shiller real earnings lag (pending quarterly CPI/earnings release).')
      if (conc) noteParts.push(conc.note)
      if (s.period === '2026-12') {
        noteParts.push(
          'Monthly S&P 500 snapshot combining Shiller ie_data.xls (Dec 2026), FRED DFII10/OAS/BAA10Y, and SSGA SPY concentration.'
        )
      }

      rows.push({
        snapshot_id: buildEquitySnapshotId('market_index', 'SP500', s.period),
        entity_scope: 'market_index',
        org_id: null,
        ticker_or_index: 'SP500',
        period: s.period,
        as_of_date: conc?.point.reportDate ?? `${s.period}-01`,
        fiscal_period: null,
        sec_accession_number: null,
        market_cap_or_valuation_usd_b: null,
        forward_pe: null,
        trailing_pe: null,
        enterprise_value_usd_b: null,
        ttm_revenue_usd_b: null,
        ttm_ebitda_usd_b: null,
        ttm_net_income_usd_b: null,
        ev_to_ebitda: null,
        price_to_sales_or_arr: null,
        shiller_cape: s.cape,
        shiller_tr_cape: s.trCape,
        shiller_excess_cape_yield_pct: s.excessCapeYieldPct,
        shiller_real_price: s.realPrice,
        shiller_real_earnings: s.realEarnings,
        shiller_gs10_pct: s.gs10Pct,
        index_top10_concentration_pct: conc?.point.issuerTop10Pct ?? null,
        index_top10_securities_pct: conc?.point.securitiesTop10Pct ?? null,
        hy_credit_spread_bps: hyBps,
        ig_credit_spread_bps: igBps,
        baa_10y_spread_bps: baaBps,
        real_10y_yield_pct: dfii,
        capex_guidance_direction: 'not_applicable',
        earnings_release_date: null,
        post_earnings_reaction_pct: null,
        post_earnings_5d_reaction_pct: null,
        share_buybacks_usd_b: null,
        capex_guidance_notes: null,
        notes: noteParts.length > 0 ? noteParts.join(' ') : null,
        source_id: shillerSourceId
      })
      ctx.prisma.recordIncluded(1)
    }

    // 4. Verify HTML-anchored CapEx guidance disclosures across 6 spenders' SEC 8-K Ex 99.1 / 6-K filings
    for (const spec of AUDITED_CAPEX_GUIDANCE_OVERLAY) {
      const accNo = spec.accessionNumber.replace(/-/g, '')
      const url = `${SEC_EDGAR_ARCHIVES_BASE}/${spec.cikNumeric}/${accNo}/${spec.fileName}`
      const res = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url,
        slug: sanitizeSlug(spec.sourceId, 64),
        extension: 'htm',
        headers: secHeaders,
        signal: ctx.signal
      })
      verifyGuidanceAnchorsAgainstHtml(spec.sourceId, res.text(), spec.requiredSubstrings)
      pushSource({
        source_id: spec.sourceId,
        source_kind: 'sec_filing',
        title: spec.title,
        authors_or_org: spec.ticker,
        published_at: spec.publishedAt,
        captured_at: res.fetchedAt,
        canonical_url: url,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'structured_digest_only',
        content_sha256: res.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
    }

    // 5. Yahoo Finance `v8/finance/chart` for 9 bellwethers + ^GSPC benchmark
    const yahooCharts = new Map<string, YahooChartParsed>()
    for (const sym of [...EQUITY_BELLWETHERS.map((b) => b.yahooSymbol), '^GSPC']) {
      const yUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?period1=${YAHOO_PERIOD1}&period2=${YAHOO_PERIOD2}&interval=1d&events=splits`
      const yRes = await ctx.http.fetch({
        providerId: 'yahoo-finance',
        url: yUrl,
        slug: sanitizeSlug(`yahoo-chart-${sym === '^GSPC' ? 'gspc' : sym.toLowerCase()}`, 48),
        extension: 'json',
        headers: yahooHeaders,
        signal: ctx.signal
      })
      yahooCharts.set(sym, parseYahooChartJson(yRes.json()))
      if (sym === '^GSPC') {
        pushSource({
          source_id: 'src-yahoo-v8-chart-bellwethers-2026',
          source_kind: 'dataset',
          title: 'Yahoo Finance v8/finance/chart — Split-Adjusted Daily Closes (9 AI Bellwethers + ^GSPC, 2021–2026)',
          authors_or_org: 'Yahoo Finance',
          published_at: yRes.fetchedAt.slice(0, 10),
          captured_at: yRes.fetchedAt,
          canonical_url: yUrl,
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: yRes.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      }
    }

    // 6. Public-company quarterly snapshots (2021-Q4, 2022-Q4, 2023-Q4 anchors + 2024–2026 earnings releases)
    for (const cfg of EQUITY_BELLWETHERS) {
      const subRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: `${SEC_EDGAR_DATA_BASE}/submissions/CIK${cfg.cik}.json`,
        slug: `${cfg.orgId}-submissions`,
        extension: 'json',
        headers: secHeaders,
        signal: ctx.signal
      })
      const cfRes = await ctx.http.fetch({
        providerId: 'sec-edgar-xbrl',
        url: `${SEC_EDGAR_DATA_BASE}/api/xbrl/companyfacts/CIK${cfg.cik}.json`,
        slug: `${cfg.orgId}-companyfacts`,
        extension: 'json',
        headers: secHeaders,
        signal: ctx.signal
      })
      const cfSourceId = sanitizeSlug(`src-sec-edgar-companyfacts-${cfg.orgId}`, 96)
      pushSource({
        source_id: cfSourceId,
        source_kind: 'dataset',
        title: `SEC EDGAR XBRL Company Facts — ${cfg.name} (CIK ${cfg.cik})`,
        authors_or_org: 'U.S. Securities and Exchange Commission',
        published_at: cfRes.fetchedAt.slice(0, 10),
        captured_at: cfRes.fetchedAt,
        canonical_url: `${SEC_EDGAR_DATA_BASE}/api/xbrl/companyfacts/CIK${cfg.cik}.json`,
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: cfRes.sha256,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })

      const submissions = subRes.json<SubmissionsPayload>()
      const slices: SubmissionsSlice[] = []
      if (submissions.filings?.recent) slices.push(submissions.filings.recent)
      for (const extra of submissions.filings?.files ?? []) {
        if (extra.filingTo < '2024-01-01') continue
        const extraRes = await ctx.http.fetch({
          providerId: 'sec-edgar-xbrl',
          url: `${SEC_EDGAR_DATA_BASE}/submissions/${extra.name}`,
          slug: sanitizeSlug(`${cfg.orgId}-${extra.name.replace(/\.json$/, '')}`, 80),
          extension: 'json',
          headers: secHeaders,
          signal: ctx.signal
        })
        slices.push(extraRes.json<SubmissionsSlice>())
      }

      const facts = cfRes.json<CompanyFactsPayload>()
      const chart = yahooCharts.get(cfg.yahooSymbol)
      if (!chart) throw new Error(`Missing Yahoo chart data for ${cfg.yahooSymbol}`)
      const cfRefs = cfRefsByOrg.get(cfg.orgId) ?? []

      const resolveFx = (periodEnd: string): number => {
        if (cfg.primaryCurrency === 'USD') return 1
        if (cfg.primaryCurrency === 'EUR') return eurPerUsdByYear[periodEnd.slice(0, 4)] ?? 0.92
        // TSMC TWD: derive from SEC convenience USD vs TWD annual revenue facts when present, else 31.37
        const twdRev = extractAnnualFlow(facts, 'ifrs-full', ['Revenue'], 'TWD', periodEnd)
        const usdRev = extractAnnualFlow(facts, 'ifrs-full', ['Revenue'], 'USD', periodEnd)
        if (twdRev && usdRev && usdRev.val > 0) return round4(twdRev.val / usdRev.val)
        return 31.37
      }

      // 6a. Annual cycle anchors: 2021-Q4, 2022-Q4, 2023-Q4
      for (const yr of [2021, 2022, 2023]) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const anchorDate = `${yr}-12-31`
        const bar = findCloseOnOrBefore(chart.bars, anchorDate)
        if (!bar) {
          ctx.prisma.recordExcluded('missing_price_bar', 1)
          continue
        }
        const annualCandidates = cfRefs.filter(
          (r) => r.period_kind === 'annual' && r.period_end_date !== null && r.period_end_date <= anchorDate
        )
        const bestCf = annualCandidates[annualCandidates.length - 1]
        const periodEnd =
          bestCf?.period_end_date ?? (cfg.orgId === 'broadcom' ? findAvgoPeriodEnd(facts, anchorDate) : anchorDate)
        const fx = resolveFx(periodEnd)
        const ttm = extractTtmFundamentalsAndEv(facts, cfg, periodEnd, bar.close, chart.splits, fx)
        const mult = computeBellwetherMultiples(ttm.marketCapUsdB, ttm.enterpriseValueUsdB, ttm)
        const calQ = `${yr}-Q4`

        rows.push({
          snapshot_id: buildEquitySnapshotId('public_company', cfg.ticker, calQ),
          entity_scope: 'public_company',
          org_id: cfg.orgId,
          ticker_or_index: cfg.ticker,
          period: calQ,
          as_of_date: bar.date,
          fiscal_period: bestCf?.fiscal_period ?? `FY${yr}`,
          sec_accession_number: null,
          market_cap_or_valuation_usd_b: ttm.marketCapUsdB,
          forward_pe: mult.forwardPe,
          trailing_pe: mult.trailingPe,
          enterprise_value_usd_b: ttm.enterpriseValueUsdB,
          ttm_revenue_usd_b: ttm.ttmRevenueUsdB,
          ttm_ebitda_usd_b: ttm.ttmEbitdaUsdB,
          ttm_net_income_usd_b: ttm.ttmNetIncomeUsdB,
          ev_to_ebitda: mult.evToEbitda,
          price_to_sales_or_arr: mult.priceToSales,
          shiller_cape: null,
          shiller_tr_cape: null,
          shiller_excess_cape_yield_pct: null,
          shiller_real_price: null,
          shiller_real_earnings: null,
          shiller_gs10_pct: null,
          index_top10_concentration_pct: null,
          index_top10_securities_pct: null,
          hy_credit_spread_bps: null,
          ig_credit_spread_bps: null,
          baa_10y_spread_bps: null,
          real_10y_yield_pct: null,
          capex_guidance_direction: 'not_applicable',
          earnings_release_date: null,
          post_earnings_reaction_pct: null,
          post_earnings_5d_reaction_pct: null,
          share_buybacks_usd_b: ttm.buybacksUsdB,
          capex_guidance_notes: null,
          notes: `Year-end ${yr} valuation anchor (split-adjusted close $${round2(bar.close)}${cfg.adrRatio > 1 ? `, ${cfg.adrRatio}:1 ADR normalized` : ''}; forward_pe honestly null).`,
          source_id: cfSourceId
        })
        ctx.prisma.recordIncluded(1)
      }

      // 6b. 2024–2026 quarterly earnings releases
      const releases = listEarningsReleases(cfg, slices, cfRefs)
      for (const rel of releases) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        const rx = computePostEarningsReaction(chart.bars, rel.releaseDate, rel.acceptanceUtc)
        const overlay = OVERLAY_BY_KEY.get(`${cfg.ticker}|${rel.accessionNumber}`)
        const isTsmcFy25OrLater = cfg.orgId === 'tsmc' && rel.periodEnd >= '2025-12-31'
        const periodEnd = cfg.orgId === 'broadcom' ? findAvgoPeriodEnd(facts, rel.releaseDate) : rel.periodEnd

        let ttm: TtmFundamentals
        let srcId = overlay?.sourceId ?? cfSourceId
        if (isTsmcFy25OrLater) {
          const adrShares = TSMC_FY2025_HTML_OVERRIDE.ordinaryShares / cfg.adrRatio
          const mcap = round2((adrShares * rx.reactionClose) / 1e9)
          const ev = round2(
            Math.max(0.01, mcap + TSMC_FY2025_HTML_OVERRIDE.totalDebtUsdB - TSMC_FY2025_HTML_OVERRIDE.cashUsdB)
          )
          ttm = {
            ttmRevenueUsdB: TSMC_FY2025_HTML_OVERRIDE.ttmRevenueUsdB,
            ttmEbitdaUsdB: TSMC_FY2025_HTML_OVERRIDE.ttmEbitdaUsdB,
            ttmNetIncomeUsdB: TSMC_FY2025_HTML_OVERRIDE.ttmNetIncomeUsdB,
            totalDebtUsdB: TSMC_FY2025_HTML_OVERRIDE.totalDebtUsdB,
            cashAndStInvUsdB: TSMC_FY2025_HTML_OVERRIDE.cashUsdB,
            shareCountSplitAdjB: round4(adrShares / 1e9),
            marketCapUsdB: mcap,
            enterpriseValueUsdB: ev,
            buybacksUsdB: null
          }
          srcId = overlay?.sourceId ?? TSMC_FY2025_HTML_OVERRIDE.sourceId
        } else {
          const fx = resolveFx(periodEnd)
          ttm = extractTtmFundamentalsAndEv(facts, cfg, periodEnd, rx.reactionClose, chart.splits, fx)
        }

        const mult = computeBellwetherMultiples(ttm.marketCapUsdB, ttm.enterpriseValueUsdB, ttm)
        const noteParts = [
          rx.windowNote,
          `close=$${round2(rx.reactionClose)}${cfg.adrRatio > 1 ? ` (${cfg.adrRatio}:1 ADR)` : ''}`,
          'forward_pe=null (no crumb bypass)'
        ]
        if (isTsmcFy25OrLater) {
          noteParts.push(
            'TTM fundamentals anchored to audited FY2025 Form 20-F HTML (companyfacts omitted FY2025 IFRS facts).'
          )
        }

        const guidanceDir = cfg.isCapexSpender ? (overlay?.direction ?? 'not_applicable') : 'not_applicable'
        const guidanceNotes =
          overlay?.guidanceNote ??
          (!cfg.isCapexSpender ? 'CapEx supplier — excluded from hyperscaler CapEx guidance revision direction.' : null)

        rows.push({
          snapshot_id: buildEquitySnapshotId('public_company', cfg.ticker, rel.calendarQuarter),
          entity_scope: 'public_company',
          org_id: cfg.orgId,
          ticker_or_index: cfg.ticker,
          period: rel.calendarQuarter,
          as_of_date: rx.asOfDate,
          fiscal_period: rel.fiscalPeriod,
          sec_accession_number: rel.accessionNumber,
          market_cap_or_valuation_usd_b: ttm.marketCapUsdB,
          forward_pe: mult.forwardPe,
          trailing_pe: mult.trailingPe,
          enterprise_value_usd_b: ttm.enterpriseValueUsdB,
          ttm_revenue_usd_b: ttm.ttmRevenueUsdB,
          ttm_ebitda_usd_b: ttm.ttmEbitdaUsdB,
          ttm_net_income_usd_b: ttm.ttmNetIncomeUsdB,
          ev_to_ebitda: mult.evToEbitda,
          price_to_sales_or_arr: mult.priceToSales,
          shiller_cape: null,
          shiller_tr_cape: null,
          shiller_excess_cape_yield_pct: null,
          shiller_real_price: null,
          shiller_real_earnings: null,
          shiller_gs10_pct: null,
          index_top10_concentration_pct: null,
          index_top10_securities_pct: null,
          hy_credit_spread_bps: null,
          ig_credit_spread_bps: null,
          baa_10y_spread_bps: null,
          real_10y_yield_pct: null,
          capex_guidance_direction: guidanceDir,
          earnings_release_date: rel.releaseDate,
          post_earnings_reaction_pct: rx.reaction1dPct,
          post_earnings_5d_reaction_pct: rx.reaction5dPct,
          share_buybacks_usd_b: ttm.buybacksUsdB,
          capex_guidance_notes: guidanceNotes,
          notes: noteParts.join('; '),
          source_id: srcId
        })
        ctx.prisma.recordIncluded(1)
      }
    }

    rows.sort(
      (a, b) =>
        a.entity_scope.localeCompare(b.entity_scope) ||
        a.ticker_or_index.localeCompare(b.ticker_or_index) ||
        a.period.localeCompare(b.period)
    )
    sources.sort((a, b) => a.source_id.localeCompare(b.source_id))

    return {
      databasesQueried: ['shiller-cape', 'fred-bls', 'sec-edgar-xbrl', 'ssga-spy', 'yahoo-finance'],
      searchQueryExact: `shillerdata.com ie_data.xls + FRED (DFII10,BAMLH0A0HYM2,BAMLC0A0CM,BAA10Y,EXUSEU) + VOO NPORT-P (${vooEntries.length}) + SSGA SPY + Yahoo v8/chart (9 tickers+^GSPC) + SEC 8-K/6-K (${AUDITED_CAPEX_GUIDANCE_OVERLAY.length} guidance verified) | rows=${rows.length}`,
      tables: {
        sources,
        equity_valuations: rows
      }
    }
  }
})

export const equityCyclesAdapter: SyncAdapter = createEquityCyclesAdapter()
