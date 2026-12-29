import { extractZipEntries } from './zip.ts'

const XML_ENTITY_MAP: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'"
}

const decodeXmlEntities = (raw: string): string =>
  raw.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, ent: string) => {
    if (ent.startsWith('#x') || ent.startsWith('#X')) {
      const cp = Number.parseInt(ent.slice(2), 16)
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full
    }
    if (ent.startsWith('#')) {
      const cp = Number.parseInt(ent.slice(1), 10)
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : full
    }
    return XML_ENTITY_MAP[ent] ?? full
  })

/**
 * Convert an Excel 1900-epoch serial date integer/float (e.g. 45866 -> "2025-07-28")
 * into an ISO YYYY-MM-DD date string, guarding against invalid/out-of-range serials.
 */
export const excelSerialToIsoDate = (serial: number): string | null => {
  if (!Number.isFinite(serial) || serial < 40000 || serial > 60000) return null
  // Excel's 1900 leap-year bug offsets serials >= 60 by 1 day, so epoch is 1899-12-30 UTC
  const ms = Date.UTC(1899, 11, 30) + Math.floor(serial) * 86_400_000
  const date = new Date(ms)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

const colLettersToIndex = (letters: string): number => {
  let idx = 0
  for (let i = 0; i < letters.length; i += 1) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64)
  }
  return idx - 1
}

const parseSharedStrings = (xml: string): string[] => {
  const out: string[] = []
  for (const m of xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    const inner = m[1] ?? ''
    const parts: string[] = []
    for (const tm of inner.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) {
      parts.push(decodeXmlEntities(tm[1] ?? ''))
    }
    out.push(parts.join(''))
  }
  return out
}

const parseWorkbookSheetTargets = (
  workbookXml: string,
  relsXml: string
): readonly { readonly name: string; readonly target: string }[] => {
  const relById = new Map<string, string>()
  for (const rm of relsXml.matchAll(/<Relationship\b([^>]+?)\/?>/g)) {
    const attrs = rm[1] ?? ''
    const id = attrs.match(/\bId="([^"]+)"/)?.[1]
    const target = attrs.match(/\bTarget="([^"]+)"/)?.[1]
    if (id && target) {
      const normalized = target.replace(/^\/+/, '')
      relById.set(id, normalized.startsWith('xl/') ? normalized : `xl/${normalized}`)
    }
  }

  const sheets: { readonly name: string; readonly target: string }[] = []
  let idx = 0
  for (const sm of workbookXml.matchAll(/<sheet\b([^>]+?)\/?>/g)) {
    idx += 1
    const attrs = sm[1] ?? ''
    const name = decodeXmlEntities(attrs.match(/\bname="([^"]+)"/)?.[1] ?? `Sheet${idx}`)
    const rid = attrs.match(/\br:id="([^"]+)"/)?.[1]
    const target = (rid ? relById.get(rid) : undefined) ?? `xl/worksheets/sheet${idx}.xml`
    sheets.push({ name, target })
  }
  return sheets
}

const parseSheetGrid = (sheetXml: string, sharedStrings: readonly string[]): readonly ReadonlyMap<number, string>[] => {
  const rawRows: Map<number, string>[] = []

  for (const rm of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowBody = rm[1] ?? ''
    const cells = new Map<number, string>()
    let implicitCol = 0

    for (const cm of rowBody.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1] ?? ''
      const inner = cm[2] ?? ''
      const refMatch = attrs.match(/\br="([A-Z]+)\d+"/)
      const colIdx = refMatch?.[1] ? colLettersToIndex(refMatch[1]) : implicitCol
      implicitCol = colIdx + 1

      if (inner.length === 0) continue
      const cellType = attrs.match(/\bt="([^"]+)"/)?.[1] ?? ''

      let value = ''
      if (cellType === 'inlineStr') {
        const parts: string[] = []
        for (const tm of inner.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) {
          parts.push(decodeXmlEntities(tm[1] ?? ''))
        }
        value = parts.join('')
      } else {
        const vMatch = inner.match(/<v>([\s\S]*?)<\/v>/)
        if (!vMatch?.[1]) continue
        const rawVal = vMatch[1]
        if (cellType === 's') {
          value = sharedStrings[Number(rawVal)] ?? ''
        } else {
          value = decodeXmlEntities(rawVal)
        }
      }

      const trimmed = value.trim()
      if (trimmed.length > 0) {
        cells.set(colIdx, trimmed)
      }
    }

    if (cells.size > 0) {
      rawRows.push(cells)
    }
  }

  return rawRows
}

const parseSheetRows = (sheetXml: string, sharedStrings: readonly string[]): Readonly<Record<string, string>>[] => {
  const rawRows = parseSheetGrid(sheetXml, sharedStrings)

  if (rawRows.length === 0) return []
  const headerMap = rawRows[0]
  if (!headerMap) return []

  const headers = new Map<number, string>()
  for (const [colIdx, title] of headerMap.entries()) {
    headers.set(colIdx, title)
  }

  const objects: Readonly<Record<string, string>>[] = []
  for (let i = 1; i < rawRows.length; i += 1) {
    const row = rawRows[i]
    if (!row) continue
    const obj: Record<string, string> = {}
    let nonEmpty = false
    for (const [colIdx, val] of row.entries()) {
      const header = headers.get(colIdx) ?? `col_${colIdx}`
      obj[header] = val
      nonEmpty = true
    }
    if (nonEmpty) objects.push(obj)
  }
  return objects
}

/**
 * Pure-TS zero-dependency XLSX reader built on `zip.ts`.
 * Returns a Map from worksheet name to array of header-keyed trimmed string records.
 */
export const parseXlsxWorkbook = (bytes: Uint8Array): Map<string, readonly Readonly<Record<string, string>>[]> => {
  const entries = extractZipEntries(bytes)
  const decoder = new TextDecoder('utf-8')

  const sharedBytes = entries.get('xl/sharedStrings.xml')
  const sharedStrings = sharedBytes ? parseSharedStrings(decoder.decode(sharedBytes)) : []

  const workbookBytes = entries.get('xl/workbook.xml')
  if (!workbookBytes) {
    throw new Error('Invalid XLSX archive: missing xl/workbook.xml')
  }
  const relsBytes = entries.get('xl/_rels/workbook.xml.rels')
  const sheetTargets = parseWorkbookSheetTargets(
    decoder.decode(workbookBytes),
    relsBytes ? decoder.decode(relsBytes) : ''
  )

  const result = new Map<string, readonly Readonly<Record<string, string>>[]>()
  for (const sheet of sheetTargets) {
    const sheetBytes = entries.get(sheet.target)
    if (!sheetBytes) continue
    result.set(sheet.name, parseSheetRows(decoder.decode(sheetBytes), sharedStrings))
  }
  return result
}

/**
 * Pure-TS coordinate-indexed XLSX reader returning a Map from worksheet name to rows of
 * `colIdx -> trimmedText` Maps. Preserves exact Excel column coordinates when optional cells
 * (e.g., blank SIPRI `Notes` cells) are omitted from XML.
 */
export const parseXlsxSheetGrids = (bytes: Uint8Array): Map<string, readonly ReadonlyMap<number, string>[]> => {
  const entries = extractZipEntries(bytes)
  const decoder = new TextDecoder('utf-8')

  const sharedBytes = entries.get('xl/sharedStrings.xml')
  const sharedStrings = sharedBytes ? parseSharedStrings(decoder.decode(sharedBytes)) : []

  const workbookBytes = entries.get('xl/workbook.xml')
  if (!workbookBytes) {
    throw new Error('Invalid XLSX archive: missing xl/workbook.xml')
  }
  const relsBytes = entries.get('xl/_rels/workbook.xml.rels')
  const sheetTargets = parseWorkbookSheetTargets(
    decoder.decode(workbookBytes),
    relsBytes ? decoder.decode(relsBytes) : ''
  )

  const result = new Map<string, readonly ReadonlyMap<number, string>[]>()
  for (const sheet of sheetTargets) {
    const sheetBytes = entries.get(sheet.target)
    if (!sheetBytes) continue
    result.set(sheet.name, parseSheetGrid(decoder.decode(sheetBytes), sharedStrings))
  }
  return result
}
