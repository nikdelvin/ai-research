export type CsvPrimitive = string | number | boolean | null | undefined

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/

export const escapeCsvCell = (value: CsvPrimitive): string => {
  if (value === null || value === undefined) return ''
  let text = String(value)
  if (typeof value === 'string' && FORMULA_PREFIX_RE.test(text)) {
    text = `'${text}`
  }
  if (text.includes('"') || text.includes(',') || text.includes('\n') || text.includes('\r')) {
    return `"${text.replaceAll('"', '""')}"`
  }
  return text
}

export const rowsToCsv = (rows: readonly Record<string, CsvPrimitive>[]): string => {
  const first = rows[0]
  if (!first) return ''
  const headers = Object.keys(first)
  const lines: string[] = [headers.map((header) => escapeCsvCell(header)).join(',')]
  for (const row of rows) {
    lines.push(headers.map((header) => escapeCsvCell(row[header])).join(','))
  }
  return `${lines.join('\n')}\n`
}

export const triggerTextDownload = (filename: string, content: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const triggerDataUrlDownload = (filename: string, dataUrl: string): void => {
  const anchor = document.createElement('a')
  anchor.href = dataUrl
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}
