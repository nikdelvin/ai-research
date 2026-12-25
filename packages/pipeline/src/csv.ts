/**
 * Zero-dependency RFC-4180 CSV parser supporting multiline quoted fields,
 * escaped double quotes (`""`), CRLF/LF line endings, and leading UTF-8 BOM.
 */
export const parseCsvRows = (input: string): string[][] => {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input
  const rows: string[][] = []
  let currentRow: string[] = []
  let currentField = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        currentField += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      currentRow.push(currentField)
      currentField = ''
    } else if (ch === '\n') {
      currentRow.push(currentField.endsWith('\r') ? currentField.slice(0, -1) : currentField)
      rows.push(currentRow)
      currentRow = []
      currentField = ''
    } else {
      currentField += ch
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.endsWith('\r') ? currentField.slice(0, -1) : currentField)
    rows.push(currentRow)
  }

  return rows
}

export const parseCsvObjects = (input: string): Readonly<Record<string, string>>[] => {
  const rows = parseCsvRows(input)
  const headers = rows[0]
  if (!headers || headers.length === 0) return []

  const records: Record<string, string>[] = []
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i]
    if (!row || (row.length === 1 && (row[0]?.trim().length ?? 0) === 0)) continue
    const obj: Record<string, string> = {}
    for (let col = 0; col < headers.length; col += 1) {
      const header = headers[col]
      if (header !== undefined && header.length > 0) {
        obj[header] = row[col] ?? ''
      }
    }
    records.push(obj)
  }
  return records
}
