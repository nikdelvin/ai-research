import { DATASET_MANIFEST, type DatasetTableName } from '@ai-research/schema'
import { type LoadedDataset, loadDataset } from './loader.ts'

export type ParsedRow = Readonly<Record<string, unknown>>

export interface ValidationIssue {
  readonly pass: 'parse' | 'schema' | 'uniqueness' | 'foreign_key' | 'policy'
  readonly table: DatasetTableName
  readonly location: string
  readonly message: string
}

export interface ValidationReport {
  readonly ok: boolean
  readonly errors: readonly ValidationIssue[]
  readonly counts: Readonly<Record<DatasetTableName, number>>
  readonly totalRows: number
  readonly parsed: Readonly<Record<DatasetTableName, readonly ParsedRow[]>>
  readonly loaded: LoadedDataset
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const detectParentCycles = (models: readonly ParsedRow[]): string[] => {
  const parentMap = new Map<string, string | null>()
  for (const row of models) {
    const id = row.id
    const parent = row.parent_model_id
    if (typeof id === 'string') {
      parentMap.set(id, typeof parent === 'string' ? parent : null)
    }
  }
  const errors: string[] = []
  for (const startId of parentMap.keys()) {
    const visited = new Set<string>([startId])
    let cursor = parentMap.get(startId) ?? null
    while (cursor !== null) {
      if (visited.has(cursor)) {
        errors.push(`Cyclic parent_model_id lineage detected involving "${startId}" -> "${cursor}"`)
        break
      }
      visited.add(cursor)
      cursor = parentMap.get(cursor) ?? null
    }
  }
  return errors
}

const detectDependencyCycles = (rows: readonly ParsedRow[], arrayField: string): string[] => {
  const graph = new Map<string, string[]>()
  for (const row of rows) {
    const id = row.id
    const deps = row[arrayField]
    if (typeof id === 'string') {
      graph.set(id, Array.isArray(deps) ? deps.filter((d): d is string => typeof d === 'string') : [])
    }
  }
  const state = new Map<string, 1 | 2>()
  const errors: string[] = []
  const dfs = (node: string): void => {
    state.set(node, 1)
    for (const next of graph.get(node) ?? []) {
      if (state.get(next) === 1) {
        errors.push(`Cyclic ${arrayField} dependency detected involving "${node}" -> "${next}"`)
        continue
      }
      if (!state.has(next)) dfs(next)
    }
    state.set(node, 2)
  }
  for (const id of graph.keys()) {
    if (!state.has(id)) dfs(id)
  }
  return errors
}

const MODEL_REFERENCING_TABLES: readonly DatasetTableName[] = ['evals', 'composites', 'pricing_perf', 'compute']

export const validateDataset = (rootDir: string): ValidationReport => {
  const loaded = loadDataset(rootDir)
  const errors: ValidationIssue[] = []
  const parsed = {} as Record<DatasetTableName, ParsedRow[]>
  const counts = {} as Record<DatasetTableName, number>
  const pkIndex = {} as Record<DatasetTableName, Set<string>>

  // Pass 1 & 2: Parse errors, Zod schema validation, and primary-key uniqueness
  for (const spec of DATASET_MANIFEST) {
    const tableData = loaded[spec.table]
    const validRows: ParsedRow[] = []
    const seenKeys = new Set<string>()
    parsed[spec.table] = validRows
    pkIndex[spec.table] = seenKeys

    for (const parseErr of tableData.parseErrors) {
      errors.push({ pass: 'parse', table: spec.table, location: tableData.filePath, message: parseErr })
    }

    for (let i = 0; i < tableData.rawRows.length; i += 1) {
      const entry = tableData.rawRows[i]
      if (!entry) continue
      const loc = entry.line !== null ? `${tableData.filePath}:${entry.line}` : `${tableData.filePath}[${i}]`
      const result = spec.schema.safeParse(entry.data)
      if (!result.success) {
        for (const issue of result.error.issues) {
          const pathStr = issue.path.length > 0 ? issue.path.join('.') : '<root>'
          errors.push({
            pass: 'schema',
            table: spec.table,
            location: loc,
            message: `${pathStr}: ${issue.message}`
          })
        }
        continue
      }
      if (!isRecord(result.data)) {
        errors.push({ pass: 'schema', table: spec.table, location: loc, message: 'Parsed entity is not an object' })
        continue
      }
      const parsedRow: ParsedRow = result.data
      validRows.push(parsedRow)

      if (spec.primaryKey !== null) {
        const keyVal = parsedRow[spec.primaryKey]
        if (typeof keyVal === 'string') {
          if (seenKeys.has(keyVal)) {
            errors.push({
              pass: 'uniqueness',
              table: spec.table,
              location: loc,
              message: `Duplicate primary key "${keyVal}" in ${spec.table}.${spec.primaryKey}`
            })
          }
          seenKeys.add(keyVal)
        }
      }
    }
    counts[spec.table] = validRows.length
  }

  // Pass 2b: Cross-tier model uniqueness (models ∩ models_tier2 must be disjoint)
  const allModelIds = new Set<string>(pkIndex.models)
  for (const id of pkIndex.models_tier2) {
    if (allModelIds.has(id)) {
      errors.push({
        pass: 'uniqueness',
        table: 'models_tier2',
        location: loaded.models_tier2.filePath,
        message: `Model "${id}" appears in both models.yaml (Tier 1) and models-tier2.jsonl (Tier 2)`
      })
    }
    allModelIds.add(id)
  }

  // Pass 2c: Unique (provider_id, external_id) in aliases
  const seenAliases = new Set<string>()
  for (let i = 0; i < parsed.aliases.length; i += 1) {
    const row = parsed.aliases[i]
    if (!row) continue
    const pair = `${String(row.provider_id)}::${String(row.external_id)}`
    if (seenAliases.has(pair)) {
      errors.push({
        pass: 'uniqueness',
        table: 'aliases',
        location: `${loaded.aliases.filePath}[${i}]`,
        message: `Duplicate alias mapping for provider/external_id "${pair}"`
      })
    }
    seenAliases.add(pair)
  }

  // Pass 3: Cross-file foreign-key integrity
  for (const spec of DATASET_MANIFEST) {
    if (spec.fks.length === 0) continue
    const rows = parsed[spec.table]
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i]
      if (!row) continue
      const rowId = spec.primaryKey !== null ? String(row[spec.primaryKey] ?? i) : String(i)
      const loc = `${spec.filePath}#${rowId}`
      for (const fk of spec.fks) {
        const targetKeys = pkIndex[fk.targetTable]
        const val = row[fk.field]
        if (fk.isArray) {
          if (!Array.isArray(val)) continue
          for (const item of val) {
            if (typeof item === 'string' && !targetKeys.has(item)) {
              errors.push({
                pass: 'foreign_key',
                table: spec.table,
                location: loc,
                message: `Dangling FK ${fk.field} -> "${item}" not found in ${fk.targetTable}`
              })
            }
          }
          continue
        }
        if (val === null || val === undefined) {
          if (!fk.nullable) {
            errors.push({
              pass: 'foreign_key',
              table: spec.table,
              location: loc,
              message: `Missing required FK ${fk.field} -> ${fk.targetTable}`
            })
          }
          continue
        }
        if (typeof val === 'string' && !targetKeys.has(val)) {
          errors.push({
            pass: 'foreign_key',
            table: spec.table,
            location: loc,
            message: `Dangling FK ${fk.field} -> "${val}" not found in ${fk.targetTable}`
          })
        }
      }
    }
  }

  // Pass 3b: Model-ID FK check across models ∪ models_tier2
  for (const table of MODEL_REFERENCING_TABLES) {
    for (let i = 0; i < parsed[table].length; i += 1) {
      const row = parsed[table][i]
      if (!row) continue
      const modelId = row.model_id
      if (typeof modelId === 'string' && !allModelIds.has(modelId)) {
        errors.push({
          pass: 'foreign_key',
          table,
          location: `${loaded[table].filePath}[${i}]`,
          message: `Dangling model_id "${modelId}" not found in models or models_tier2`
        })
      }
    }
  }

  // Pass 3c: Usage evidence optional model_id check
  for (let i = 0; i < parsed.usage_evidence.length; i += 1) {
    const row = parsed.usage_evidence[i]
    if (!row) continue
    if (typeof row.model_id === 'string' && !allModelIds.has(row.model_id)) {
      errors.push({
        pass: 'foreign_key',
        table: 'usage_evidence',
        location: `${loaded.usage_evidence.filePath}[${i}]`,
        message: `Dangling model_id "${row.model_id}" not found in models or models_tier2`
      })
    }
  }

  // Pass 3d: Alias canonical_id resolution
  const aliasTargetMap: Readonly<Record<string, ReadonlySet<string>>> = {
    model: allModelIds,
    org: pkIndex.orgs,
    benchmark: pkIndex.benchmarks,
    field: pkIndex.fields,
    source: pkIndex.training_sources
  }
  for (let i = 0; i < parsed.aliases.length; i += 1) {
    const row = parsed.aliases[i]
    if (!row) continue
    const targetSet = aliasTargetMap[String(row.entity_type)]
    const canonicalId = String(row.canonical_id)
    if (targetSet && !targetSet.has(canonicalId)) {
      errors.push({
        pass: 'foreign_key',
        table: 'aliases',
        location: `${loaded.aliases.filePath}[${i}]`,
        message: `Dangling alias canonical_id "${canonicalId}" for entity_type "${String(row.entity_type)}"`
      })
    }
  }

  // Pass 4: Policy & structural DAG checks (no cyclic parent_model_id or supply-chain upstream cycles)
  for (const cycleMsg of detectParentCycles(parsed.models)) {
    errors.push({ pass: 'policy', table: 'models', location: loaded.models.filePath, message: cycleMsg })
  }
  for (const cycleMsg of detectDependencyCycles(parsed.supply_chokepoints, 'upstream_dependency_ids')) {
    errors.push({
      pass: 'policy',
      table: 'supply_chokepoints',
      location: loaded.supply_chokepoints.filePath,
      message: cycleMsg
    })
  }

  const totalRows = Object.values(counts).reduce((acc, n) => acc + n, 0)

  return {
    ok: errors.length === 0,
    errors,
    counts,
    totalRows,
    parsed,
    loaded
  }
}
