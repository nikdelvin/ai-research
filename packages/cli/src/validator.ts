import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DATASET_MANIFEST, type DatasetTableName, PERMISSIVE_SNAPSHOT_LICENSES } from '@ai-research/schema'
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

  // Pass 2c: Unique (entity_type, provider_id, external_id) in aliases
  const seenAliases = new Set<string>()
  for (let i = 0; i < parsed.aliases.length; i += 1) {
    const row = parsed.aliases[i]
    if (!row) continue
    const pair = `${String(row.entity_type)}::${String(row.provider_id)}::${String(row.external_id)}`
    if (seenAliases.has(pair)) {
      errors.push({
        pass: 'uniqueness',
        table: 'aliases',
        location: `${loaded.aliases.filePath}[${i}]`,
        message: `Duplicate alias mapping for entity_type/provider/external_id "${pair}"`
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

  // Pass 3e: Milestone linked_entity_ids resolution
  const allMilestoneEntityIds = new Set<string>([
    ...allModelIds,
    ...pkIndex.orgs,
    ...pkIndex.benchmarks,
    ...pkIndex.eras,
    ...pkIndex.families,
    ...pkIndex.training_sources,
    ...pkIndex.fields,
    ...pkIndex.blockers,
    ...pkIndex.regimes,
    ...pkIndex.key_figures,
    ...pkIndex.robot_platforms
  ])
  for (let i = 0; i < parsed.milestones.length; i += 1) {
    const row = parsed.milestones[i]
    if (!row || !Array.isArray(row.linked_entity_ids)) continue
    for (const eid of row.linked_entity_ids) {
      if (typeof eid !== 'string' || !allMilestoneEntityIds.has(eid)) {
        errors.push({
          pass: 'foreign_key',
          table: 'milestones',
          location: `${loaded.milestones.filePath}[${i}]`,
          message: `Dangling linked_entity_id "${String(eid)}" in milestone "${String(row.event_id ?? '?')}"`
        })
      }
    }
  }

  // Pass 4: Policy, scientific integrity, and structural DAG checks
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
  for (const row of parsed.sources) {
    const sourceId = String(row.source_id ?? '?')
    const loc = `${loaded.sources.filePath}#${sourceId}`
    const localPath = typeof row.local_path === 'string' ? row.local_path.trim() : ''

    if (row.storage_mode === 'full_markdown_snapshot') {
      if (!localPath.startsWith('content/') || localPath.includes('..')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `full_markdown_snapshot requires local_path under "content/"; got "${localPath || 'null'}"`
        })
        continue
      }
      const fullPath = join(rootDir, localPath)
      if (!existsSync(fullPath)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `full_markdown_snapshot file not found on disk: ${localPath}`
        })
        continue
      }
      if (typeof row.content_sha256 === 'string' && row.content_sha256.length === 64) {
        const actualSha = createHash('sha256').update(readFileSync(fullPath)).digest('hex')
        if (actualSha !== row.content_sha256) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `full_markdown_snapshot SHA-256 mismatch for ${localPath}: expected ${row.content_sha256}, got ${actualSha}`
          })
        }
      }
      continue
    }

    // Pass 4a.2: Non-snapshot local analytical digests MUST live under content/sources/digests/
    // (mechanically separated from verbatim OSI/CC open-cards/) and MUST exist on disk.
    if (localPath.length > 0) {
      if (!localPath.startsWith('content/sources/digests/') || localPath.includes('..')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `${String(row.storage_mode)} local_path must live under "content/sources/digests/"; got "${localPath}"`
        })
        continue
      }
      const fullPath = join(rootDir, localPath)
      if (!existsSync(fullPath)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `${String(row.storage_mode)} digest file not found on disk: ${localPath}`
        })
      }
    }
  }

  // Pass 4b: Model parameter, sparse-MoE, and license-vs-openness invariants & release-date index
  const PERMISSIVE_SNAPSHOT_SET = new Set<string>(PERMISSIVE_SNAPSHOT_LICENSES)
  const PERMISSIVE_MODEL_LICENSES = new Set<string>([...PERMISSIVE_SNAPSHOT_LICENSES, 'Open-Weights-Unrestricted'])
  const modelReleaseById = new Map<string, string>()
  for (const table of ['models', 'models_tier2'] as const) {
    for (const row of parsed[table]) {
      const id = typeof row.id === 'string' ? row.id : ''
      if (id && typeof row.release_date === 'string') {
        modelReleaseById.set(id, row.release_date)
      }
      const total = typeof row.params_total_b === 'number' ? row.params_total_b : null
      const active = typeof row.params_active_b === 'number' ? row.params_active_b : null
      const arch = typeof row.architecture_type === 'string' ? row.architecture_type : null
      const openness = typeof row.openness_level === 'string' ? row.openness_level : ''
      const lic = typeof row.license_spdx === 'string' ? row.license_spdx : ''
      if (total !== null && active !== null && active > total * 1.001) {
        errors.push({
          pass: 'policy',
          table,
          location: `${loaded[table].filePath}#${id}`,
          message: `params_active_b (${active}) exceeds params_total_b (${total})`
        })
      }
      if (arch === 'moe' && total !== null && active !== null && active >= total * 0.99) {
        errors.push({
          pass: 'policy',
          table,
          location: `${loaded[table].filePath}#${id}`,
          message: `architecture_type "moe" requires params_active_b (${active}) < params_total_b (${total})`
        })
      }
      const isPermissiveTier =
        openness === 'L2_open_weights_permissive' ||
        openness === 'L3_open_weights_and_recipe' ||
        openness === 'L4_fully_open_science'
      if (isPermissiveTier && !PERMISSIVE_MODEL_LICENSES.has(lic)) {
        errors.push({
          pass: 'policy',
          table,
          location: `${loaded[table].filePath}#${id}`,
          message: `openness_level "${openness}" requires an OSI/CC permissive SPDX or Open-Weights-Unrestricted license; got "${lic}"`
        })
      }
      if (
        (openness === 'L0_closed_api' || openness === 'L1_open_weights_restricted') &&
        PERMISSIVE_SNAPSHOT_SET.has(lic)
      ) {
        errors.push({
          pass: 'policy',
          table,
          location: `${loaded[table].filePath}#${id}`,
          message: `openness_level "${openness}" conflicts with OSI-permissive license_spdx "${lic}"`
        })
      }
    }
  }

  // Pass 4b.2: Family chronology guard (family.first_release_date <= member.release_date)
  const familyFirstDateById = new Map<string, string>()
  for (const row of parsed.families) {
    if (typeof row.id === 'string' && typeof row.first_release_date === 'string') {
      familyFirstDateById.set(row.id, row.first_release_date)
    }
  }
  for (const table of ['models', 'models_tier2'] as const) {
    for (const row of parsed[table]) {
      const id = String(row.id ?? '?')
      const famId = typeof row.family_id === 'string' ? row.family_id : null
      const relDate = typeof row.release_date === 'string' ? row.release_date : null
      if (!famId || !relDate) continue
      const famStart = familyFirstDateById.get(famId)
      if (famStart && relDate < famStart) {
        errors.push({
          pass: 'policy',
          table,
          location: `${loaded[table].filePath}#${id}`,
          message: `member release_date (${relDate}) precedes family "${famId}" first_release_date (${famStart})`
        })
      }
    }
  }

  // Pass 4b.3: Same-source compute deduplication guard (unique model_id × source_id)
  const seenComputeModelSource = new Map<string, string>()
  for (const row of parsed.compute) {
    const recId = String(row.record_id ?? '?')
    const modelId = typeof row.model_id === 'string' ? row.model_id : ''
    const sourceId = typeof row.source_id === 'string' ? row.source_id : ''
    if (!modelId || !sourceId) continue
    const key = `${modelId}|${sourceId}`
    const prev = seenComputeModelSource.get(key)
    if (prev !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'compute',
        location: `${loaded.compute.filePath}#${recId}`,
        message: `duplicate compute record for (model_id="${modelId}", source_id="${sourceId}") — already emitted by "${prev}"`
      })
    } else {
      seenComputeModelSource.set(key, recId)
    }
  }

  // Pass 4c: Benchmark metadata index & Eval bounds, CI containment, and temporal guards
  const benchMetaById = new Map<
    string,
    { readonly scaleMin: number; readonly scaleMax: number | null; readonly introducedDate: string }
  >()
  for (const row of parsed.benchmarks) {
    if (typeof row.id === 'string' && typeof row.scale_min === 'number' && typeof row.introduced_date === 'string') {
      benchMetaById.set(row.id, {
        scaleMin: row.scale_min,
        scaleMax: typeof row.scale_max === 'number' ? row.scale_max : null,
        introducedDate: row.introduced_date
      })
    }
  }

  const diffDaysIso = (aIso: string, bIso: string): number =>
    (Date.parse(`${aIso}T00:00:00Z`) - Date.parse(`${bIso}T00:00:00Z`)) / 86_400_000

  for (const row of parsed.evals) {
    const obsId = String(row.obs_id ?? '?')
    const loc = `${loaded.evals.filePath}#${obsId}`
    const modelId = typeof row.model_id === 'string' ? row.model_id : ''
    const benchId = typeof row.benchmark_id === 'string' ? row.benchmark_id : ''
    const score = typeof row.score === 'number' ? row.score : null
    const ciLow = typeof row.ci_low === 'number' ? row.ci_low : null
    const ciHigh = typeof row.ci_high === 'number' ? row.ci_high : null
    const observedAt = typeof row.observed_at === 'string' ? row.observed_at : null

    const bench = benchMetaById.get(benchId)
    if (bench && score !== null) {
      if (score < bench.scaleMin - 1e-6 || (bench.scaleMax !== null && score > bench.scaleMax + 1e-6)) {
        errors.push({
          pass: 'policy',
          table: 'evals',
          location: loc,
          message: `score (${score}) outside benchmark ${benchId} bounds [${bench.scaleMin}, ${bench.scaleMax ?? '∞'}]`
        })
      }
    }
    if (ciLow !== null && ciHigh !== null) {
      if (ciLow > ciHigh + 1e-6) {
        errors.push({
          pass: 'policy',
          table: 'evals',
          location: loc,
          message: `inverted confidence interval: ci_low (${ciLow}) > ci_high (${ciHigh})`
        })
      } else if (score !== null && (score < ciLow - 0.05 || score > ciHigh + 0.05)) {
        errors.push({
          pass: 'policy',
          table: 'evals',
          location: loc,
          message: `score (${score}) falls outside confidence interval [${ciLow}, ${ciHigh}]`
        })
      }
    }
    if (observedAt) {
      const modelRelease = modelReleaseById.get(modelId)
      if (modelRelease) {
        const deltaModel = diffDaysIso(observedAt, modelRelease)
        if (deltaModel < -90) {
          errors.push({
            pass: 'policy',
            table: 'evals',
            location: loc,
            message: `observed_at (${observedAt}) precedes model ${modelId} release_date (${modelRelease}) by ${Math.round(-deltaModel)} days (>90d limit)`
          })
        }
      }
      if (bench) {
        const deltaBench = diffDaysIso(observedAt, bench.introducedDate)
        if (deltaBench < -30) {
          errors.push({
            pass: 'policy',
            table: 'evals',
            location: loc,
            message: `observed_at (${observedAt}) precedes benchmark ${benchId} introduced_date (${bench.introducedDate}) by ${Math.round(-deltaBench)} days (>30d limit)`
          })
        }
      }
    }
  }

  // Pass 4d: Pricing 3:1 blended formula, cached-input sanity, and temporal model guard
  for (const row of parsed.pricing_perf) {
    const pointId = String(row.point_id ?? '?')
    const loc = `${loaded.pricing_perf.filePath}#${pointId}`
    const isSentinel = row.is_dynamic_sentinel === true
    const inUsd = typeof row.price_input_per_m_usd === 'number' ? row.price_input_per_m_usd : null
    const outUsd = typeof row.price_output_per_m_usd === 'number' ? row.price_output_per_m_usd : null
    const cachedUsd = typeof row.price_cached_input_per_m_usd === 'number' ? row.price_cached_input_per_m_usd : null
    const blendedUsd = typeof row.blended_3to1_usd === 'number' ? row.blended_3to1_usd : null

    if (!isSentinel) {
      if (inUsd !== null && outUsd !== null && blendedUsd !== null) {
        const expected = 0.75 * inUsd + 0.25 * outUsd
        if (Math.abs(blendedUsd - expected) > 0.01) {
          errors.push({
            pass: 'policy',
            table: 'pricing_perf',
            location: loc,
            message: `blended_3to1_usd (${blendedUsd}) disagrees with 0.75*in + 0.25*out (${expected.toFixed(4)})`
          })
        }
      }
      if (cachedUsd !== null && inUsd !== null && cachedUsd > inUsd + 0.001) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `price_cached_input_per_m_usd (${cachedUsd}) exceeds price_input_per_m_usd (${inUsd})`
        })
      }
    }

    const modelId = typeof row.model_id === 'string' ? row.model_id : ''
    const observedAt = typeof row.observed_at === 'string' ? row.observed_at : null
    const modelRelease = modelReleaseById.get(modelId)
    if (observedAt && modelRelease) {
      const deltaModel = diffDaysIso(observedAt, modelRelease)
      if (deltaModel < -90) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `observed_at (${observedAt}) precedes model ${modelId} release_date (${modelRelease}) by ${Math.round(-deltaModel)} days (>90d limit)`
        })
      }
    }
  }

  // Pass 4e: PRISMA screening zero-diff accounting invariant
  for (const row of parsed.prisma_logs) {
    const sweepId = String(row.sweep_id ?? '?')
    const loc = `${loaded.prisma_logs.filePath}#${sweepId}`
    const nIdentified = typeof row.n_identified === 'number' ? row.n_identified : 0
    const nDedup = typeof row.n_deduplicated === 'number' ? row.n_deduplicated : 0
    const nScreened = typeof row.n_screened === 'number' ? row.n_screened : 0
    const nIncluded = typeof row.n_included === 'number' ? row.n_included : 0
    const exclObj = isRecord(row.n_excluded_by_reason) ? row.n_excluded_by_reason : {}
    const nExcluded = Object.values(exclObj).reduce<number>((acc, v) => acc + (typeof v === 'number' ? v : 0), 0)

    if (nIdentified - nDedup !== nScreened) {
      errors.push({
        pass: 'policy',
        table: 'prisma_logs',
        location: loc,
        message: `PRISMA accounting mismatch: n_identified (${nIdentified}) - n_deduplicated (${nDedup}) !== n_screened (${nScreened})`
      })
    }
    if (nScreened - nExcluded !== nIncluded) {
      errors.push({
        pass: 'policy',
        table: 'prisma_logs',
        location: loc,
        message: `PRISMA accounting mismatch: n_screened (${nScreened}) - sum(excluded) (${nExcluded}) !== n_included (${nIncluded})`
      })
    }
  }

  // Pass 4f: Composites bounds, CI containment, vote sanity, and temporal guard (epoch_eci & lmarena_*)
  for (const row of parsed.composites) {
    const pointId = String(row.point_id ?? '?')
    const loc = `${loaded.composites.filePath}#${pointId}`
    const indexId = typeof row.index_id === 'string' ? row.index_id : ''
    const modelId = typeof row.model_id === 'string' ? row.model_id : ''
    const value = typeof row.value === 'number' ? row.value : null
    const ciLow = typeof row.ci_low === 'number' ? row.ci_low : null
    const ciHigh = typeof row.ci_high === 'number' ? row.ci_high : null
    const voteCount = typeof row.vote_count === 'number' ? row.vote_count : null
    const observedAt = typeof row.observed_at === 'string' ? row.observed_at : null

    if (value !== null) {
      if (indexId === 'epoch_eci' && (value < 0 || value > 300)) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `epoch_eci value (${value}) outside plausible bounds [0, 300]`
        })
      } else if (indexId.startsWith('lmarena_') && (value < 400 || value > 2600)) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `${indexId} Elo value (${value}) outside plausible bounds [400, 2600]`
        })
      } else if (indexId.startsWith('metr_horizon_') && value <= 0) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `${indexId} horizon value (${value}) must be strictly positive`
        })
      }
    }

    if (ciLow !== null && ciHigh !== null) {
      if (ciLow > ciHigh + 1e-6) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `inverted composite confidence interval: ci_low (${ciLow}) > ci_high (${ciHigh})`
        })
      } else if (value !== null && (value < ciLow - 0.1 || value > ciHigh + 0.1)) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `composite value (${value}) falls outside confidence interval [${ciLow}, ${ciHigh}]`
        })
      }
    }

    if (voteCount !== null && voteCount <= 0) {
      errors.push({
        pass: 'policy',
        table: 'composites',
        location: loc,
        message: `composite vote_count (${voteCount}) must be > 0 when non-null`
      })
    }

    if (observedAt && (indexId === 'epoch_eci' || indexId.startsWith('lmarena_'))) {
      const modelRelease = modelReleaseById.get(modelId)
      if (modelRelease) {
        const deltaModel = diffDaysIso(observedAt, modelRelease)
        if (deltaModel < -90) {
          errors.push({
            pass: 'policy',
            table: 'composites',
            location: loc,
            message: `composite observed_at (${observedAt}) precedes model ${modelId} release_date (${modelRelease}) by ${Math.round(-deltaModel)} days (>90d limit)`
          })
        }
      }
    }
  }

  // Pass 4g: Compute monotonic FLOP bounds invariant (low <= mid <= high, defense-in-depth)
  for (const row of parsed.compute) {
    const recordId = String(row.record_id ?? '?')
    const loc = `${loaded.compute.filePath}#${recordId}`
    const low = typeof row.training_flops_low === 'number' ? row.training_flops_low : null
    const mid = typeof row.training_flops_mid === 'number' ? row.training_flops_mid : null
    const high = typeof row.training_flops_high === 'number' ? row.training_flops_high : null
    if (low !== null && mid !== null && low > mid * 1.001) {
      errors.push({
        pass: 'policy',
        table: 'compute',
        location: loc,
        message: `training_flops_low (${low}) exceeds training_flops_mid (${mid})`
      })
    }
    if (mid !== null && high !== null && mid > high * 1.001) {
      errors.push({
        pass: 'policy',
        table: 'compute',
        location: loc,
        message: `training_flops_mid (${mid}) exceeds training_flops_high (${high})`
      })
    }
    if (low !== null && high !== null && low > high * 1.001) {
      errors.push({
        pass: 'policy',
        table: 'compute',
        location: loc,
        message: `training_flops_low (${low}) exceeds training_flops_high (${high})`
      })
    }
  }

  // Pass 4h: Shared Hugging Face model repo deduplication guard (forbids split-identity duplicate models
  // sharing an identical canonical https://huggingface.co/<org>/<repo> URL unless explicitly quantized derivatives)
  const hfUrlBySourceId = new Map<string, string>()
  for (const src of parsed.sources) {
    const sid = typeof src.source_id === 'string' ? src.source_id : ''
    const url = typeof src.canonical_url === 'string' ? src.canonical_url.trim().toLowerCase().replace(/\/+$/, '') : ''
    if (sid && /^https:\/\/huggingface\.co\/[^/]+\/[^/]+$/.test(url)) {
      hfUrlBySourceId.set(sid, url)
    }
  }
  const QUANT_DERIVATIVE_RE = /(gguf|int4|int8|fp8|awq|gptq)$/i
  const modelsByHfUrl = new Map<string, string[]>()
  for (const table of ['models', 'models_tier2'] as const) {
    for (const row of parsed[table]) {
      const id = typeof row.id === 'string' ? row.id : ''
      const sids = Array.isArray(row.primary_source_ids) ? row.primary_source_ids : []
      for (const sid of sids) {
        if (typeof sid !== 'string') continue
        const hfUrl = hfUrlBySourceId.get(sid)
        if (!hfUrl) continue
        const list = modelsByHfUrl.get(hfUrl) ?? []
        if (!list.includes(id)) list.push(id)
        modelsByHfUrl.set(hfUrl, list)
      }
    }
  }
  for (const [hfUrl, modelIds] of modelsByHfUrl.entries()) {
    const nonQuant = modelIds.filter((mid) => !QUANT_DERIVATIVE_RE.test(mid))
    if (nonQuant.length > 1) {
      errors.push({
        pass: 'policy',
        table: 'models_tier2',
        location: `models#${nonQuant.join(',')}`,
        message: `Split-identity duplicate models share identical Hugging Face repo ${hfUrl}: ${nonQuant.join(', ')}`
      })
    }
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
