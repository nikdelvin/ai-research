import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DATASET_MANIFEST } from '@ai-research/schema'
import { type ColumnSource, parquetWriteBuffer } from 'hyparquet-writer'
import { type ParsedRow, validateDataset } from './validator.ts'

export interface ExportedParquetFile {
  readonly table: string
  readonly path: string
  readonly rows: number
  readonly bytes: number
}

export interface ParquetExportResult {
  readonly outDir: string
  readonly files: readonly ExportedParquetFile[]
}

const buildColumnSources = (rows: readonly ParsedRow[]): ColumnSource[] => {
  const colNames = new Set<string>()
  for (const row of rows) {
    for (const k of Object.keys(row)) colNames.add(k)
  }

  const columns: ColumnSource[] = []
  for (const name of colNames) {
    let sawNumber = false
    let sawFloat = false
    let sawBool = false
    let sawStringOrComplex = false

    for (const r of rows) {
      const v = r[name]
      if (v === null || v === undefined) continue
      if (typeof v === 'boolean') {
        sawBool = true
      } else if (typeof v === 'number') {
        sawNumber = true
        if (!Number.isInteger(v) || Math.abs(v) > 2_147_483_647) sawFloat = true
      } else {
        sawStringOrComplex = true
      }
    }

    if (sawStringOrComplex || (!sawNumber && !sawBool)) {
      const data = rows.map((r) => {
        const v = r[name]
        if (v === null || v === undefined) return null
        return typeof v === 'string' ? v : JSON.stringify(v)
      })
      columns.push({ name, data, type: 'STRING' })
    } else if (sawNumber && !sawBool) {
      const data = rows.map((r) => {
        const v = r[name]
        return typeof v === 'number' ? v : null
      })
      columns.push({ name, data, type: sawFloat ? 'DOUBLE' : 'INT32' })
    } else if (sawBool && !sawNumber) {
      const data = rows.map((r) => {
        const v = r[name]
        return typeof v === 'boolean' ? v : null
      })
      columns.push({ name, data, type: 'BOOLEAN' })
    } else {
      const data = rows.map((r) => {
        const v = r[name]
        return v === null || v === undefined ? null : String(v)
      })
      columns.push({ name, data, type: 'STRING' })
    }
  }

  return columns
}

export const exportParquet = (rootDir: string, outDir = join(rootDir, 'dist', 'parquet')): ParquetExportResult => {
  const report = validateDataset(rootDir)
  if (!report.ok) {
    throw new Error(`Cannot export Parquet: validation failed with ${report.errors.length} error(s)`)
  }

  mkdirSync(outDir, { recursive: true })
  const files: ExportedParquetFile[] = []

  for (const spec of DATASET_MANIFEST) {
    const rows = report.parsed[spec.table]
    if (rows.length === 0) continue

    const columnData = buildColumnSources(rows)
    const buffer = parquetWriteBuffer({ columnData })
    const bytes = new Uint8Array(buffer)
    const filePath = join(outDir, `${spec.table}.parquet`)
    writeFileSync(filePath, bytes)
    files.push({
      table: spec.table,
      path: filePath,
      rows: rows.length,
      bytes: bytes.byteLength
    })
  }

  return { outDir, files }
}
