import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { YAML } from 'bun'

const SHARED_DIR = dirname(fileURLToPath(import.meta.url))

export const PLAYGROUND_ROOT = resolve(SHARED_DIR, '../../..')
export const REPO_ROOT = resolve(PLAYGROUND_ROOT, '../..')
export const DIST_VIEWS_DIR = join(REPO_ROOT, 'dist', 'views')
export const DIST_DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')
export const DATA_DIR = join(REPO_ROOT, 'data')
export const GENERATED_DATA_DIR = join(PLAYGROUND_ROOT, 'src', 'data', 'generated')
export const PUBLIC_TIMELINE_DATA_DIR = join(PLAYGROUND_ROOT, 'public', 'data', 'timeline')
export const PUBLIC_SYNTHESIS_DATA_DIR = join(PLAYGROUND_ROOT, 'public', 'data', 'synthesis')

export const MAX_ROUTE_SLICE_BYTES = 256_000

export interface SliceBudgetEntry {
  readonly fileName: string
  readonly bytes: number
  readonly maxBytes: number
  readonly pctOfBudget: number
}

export interface SliceBudgetManifest {
  readonly generatedAt: string
  readonly maxRouteSliceBytes: number
  readonly totalBytes: number
  readonly slices: readonly SliceBudgetEntry[]
}

export const readViewJson = <T>(fileName: string, viewsDir: string = DIST_VIEWS_DIR): T => {
  const raw = readFileSync(join(viewsDir, fileName), 'utf-8')
  return JSON.parse(raw) as T
}

export const readDataYaml = <T>(relPath: string, dataDir: string = DATA_DIR): T => {
  const raw = readFileSync(join(dataDir, relPath), 'utf-8')
  return YAML.parse(raw) as T
}

export const readDataJsonl = <T>(relPath: string, dataDir: string = DATA_DIR): T[] => {
  const raw = readFileSync(join(dataDir, relPath), 'utf-8').trim()
  if (raw.length === 0) return []
  return raw
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as T)
}

export const parseJsonStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
  }
  if (typeof value === 'string' && value.trim().startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string')
      }
    } catch {
      return []
    }
  }
  return []
}

export const enforceSliceBudget = (
  sliceName: string,
  bytes: number,
  maxBytes: number = MAX_ROUTE_SLICE_BYTES
): void => {
  if (bytes > maxBytes) {
    throw new Error(
      `Slice "${sliceName}" exceeds payload budget: ${bytes.toLocaleString('en-US')} B > ${maxBytes.toLocaleString('en-US')} B`
    )
  }
}

export const writeGeneratedSlice = <T>(
  outDir: string,
  fileName: string,
  payload: T,
  maxBytes: number = MAX_ROUTE_SLICE_BYTES
): SliceBudgetEntry => {
  mkdirSync(outDir, { recursive: true })
  const serialized = `${JSON.stringify(payload)}\n`
  const bytes = Buffer.byteLength(serialized, 'utf-8')
  enforceSliceBudget(fileName, bytes, maxBytes)
  writeFileSync(join(outDir, fileName), serialized, 'utf-8')
  return {
    fileName,
    bytes,
    maxBytes,
    pctOfBudget: Number(((bytes / maxBytes) * 100).toFixed(2))
  }
}

export const writeSliceBudgetManifest = (
  outDir: string,
  slices: readonly SliceBudgetEntry[],
  maxBytes: number = MAX_ROUTE_SLICE_BYTES
): SliceBudgetManifest => {
  const totalBytes = slices.reduce((sum, entry) => sum + entry.bytes, 0)
  const manifest: SliceBudgetManifest = {
    generatedAt: new Date().toISOString(),
    maxRouteSliceBytes: maxBytes,
    totalBytes,
    slices
  }
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'slice-budget.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8')
  return manifest
}
