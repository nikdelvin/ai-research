import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DATASET_MANIFEST, type DatasetEntrySpec, type DatasetTableName } from '@ai-research/schema'

export interface RawRowWithLocation {
  readonly line: number | null
  readonly data: unknown
}

export interface LoadedTable {
  readonly spec: DatasetEntrySpec
  readonly filePath: string
  readonly exists: boolean
  readonly sha256: string
  readonly rawRows: readonly RawRowWithLocation[]
  readonly parseErrors: readonly string[]
}

export type LoadedDataset = Readonly<Record<DatasetTableName, LoadedTable>>

const sha256Of = (content: string): string => createHash('sha256').update(content, 'utf-8').digest('hex')

const parseYamlRows = (filePath: string, content: string): { rows: RawRowWithLocation[]; errors: string[] } => {
  if (content.trim().length === 0) return { rows: [], errors: [] }
  try {
    const parsed: unknown = Bun.YAML.parse(content)
    if (parsed === null || parsed === undefined) return { rows: [], errors: [] }
    if (!Array.isArray(parsed)) {
      return { rows: [], errors: [`${filePath}: expected top-level YAML sequence (array)`] }
    }
    return {
      rows: parsed.map((item, idx) => ({ line: idx + 1, data: item })),
      errors: []
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return { rows: [], errors: [`${filePath}: YAML parse error: ${message}`] }
  }
}

const parseJsonlRows = (filePath: string, content: string): { rows: RawRowWithLocation[]; errors: string[] } => {
  const rows: RawRowWithLocation[] = []
  const errors: string[] = []
  const lines = content.split(/\r?\n/)
  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i]?.trim() ?? ''
    if (raw.length === 0) continue
    try {
      const parsed: unknown = JSON.parse(raw)
      rows.push({ line: i + 1, data: parsed })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      errors.push(`${filePath}:${i + 1}: JSONL parse error: ${message}`)
    }
  }
  return { rows, errors }
}

export const loadDataset = (rootDir: string): LoadedDataset => {
  const tables = {} as Record<DatasetTableName, LoadedTable>
  for (const spec of DATASET_MANIFEST) {
    const fullPath = join(rootDir, spec.filePath)
    if (!existsSync(fullPath)) {
      tables[spec.table] = {
        spec,
        filePath: spec.filePath,
        exists: false,
        sha256: sha256Of(''),
        rawRows: [],
        parseErrors: []
      }
      continue
    }
    const content = readFileSync(fullPath, 'utf-8')
    const { rows, errors } =
      spec.format === 'yaml' ? parseYamlRows(spec.filePath, content) : parseJsonlRows(spec.filePath, content)
    tables[spec.table] = {
      spec,
      filePath: spec.filePath,
      exists: true,
      sha256: sha256Of(content),
      rawRows: rows,
      parseErrors: errors
    }
  }
  return tables
}
