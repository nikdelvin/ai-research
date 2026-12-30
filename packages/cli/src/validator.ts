import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PHASE10_LICENSE_OVERRIDES, PHASE10_VERBATIM_OPEN_CARD_URLS } from '@ai-research/pipeline'
import {
  DATASET_MANIFEST,
  type DatasetTableName,
  PERMISSIVE_SNAPSHOT_LICENSES,
  RepetitiveSectorGroupSchema,
  SecurityDomainSchema
} from '@ai-research/schema'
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
    ...pkIndex.robot_platforms,
    ...pkIndex.long_waves,
    ...pkIndex.supply_chokepoints,
    ...pkIndex.brain_subsystems,
    ...pkIndex.neuromodulatory_loops,
    ...pkIndex.niche_construction_equilibria,
    ...pkIndex.software_product_cohort,
    ...pkIndex.policy_social_events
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

  // Pass 4d: Pricing 3:1 blended formula, cached-input sanity, LLM isolation, and temporal model guard
  for (const row of parsed.pricing_perf) {
    const pricingKind = typeof row.pricing_kind === 'string' ? row.pricing_kind : 'llm_api_token'
    if (pricingKind !== 'llm_api_token') continue
    const pointId = String(row.point_id ?? '?')
    const loc = `${loaded.pricing_perf.filePath}#${pointId}`
    const modelId = typeof row.model_id === 'string' && row.model_id.length > 0 ? row.model_id : null
    if (modelId === null) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: 'pricing_kind="llm_api_token" requires non-null model_id'
      })
    }
    if (
      (row.gpu_generation !== null && row.gpu_generation !== undefined) ||
      (row.gpu_hourly_usd !== null && row.gpu_hourly_usd !== undefined) ||
      (row.gpu_secondary_price_usd !== null && row.gpu_secondary_price_usd !== undefined)
    ) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message:
          'pricing_kind="llm_api_token" must keep gpu_generation, gpu_hourly_usd, and gpu_secondary_price_usd null'
      })
    }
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

    const observedAt = typeof row.observed_at === 'string' ? row.observed_at : null
    const modelRelease = modelId ? modelReleaseById.get(modelId) : undefined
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
    const indexVersion = typeof row.index_version === 'string' ? row.index_version : ''

    if (value !== null) {
      if (indexId === 'epoch_eci' && (value < 0 || value > 300)) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `epoch_eci value (${value}) outside plausible bounds [0, 300]`
        })
      } else if (indexId === 'aa_intelligence' && (value < 0 || value > 100)) {
        errors.push({
          pass: 'policy',
          table: 'composites',
          location: loc,
          message: `aa_intelligence value (${value}) outside plausible bounds [0, 100]`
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

    // Pass 4q: Artificial Analysis Intelligence Index strict semantic version pinning (^v\d+(\.\d+)*$)
    if (indexId === 'aa_intelligence' && !/^v\d+(?:\.\d+)*$/.test(indexVersion)) {
      errors.push({
        pass: 'policy',
        table: 'composites',
        location: loc,
        message: `aa_intelligence requires semantic index_version pinning matching ^v\\d+(\\.\\d+)*$ (e.g. "v5.1"); got "${indexVersion}"`
      })
    }

    if (observedAt && (indexId === 'epoch_eci' || indexId === 'aa_intelligence' || indexId.startsWith('lmarena_'))) {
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

  // Pass 4i: OpenAlex 26-field supply arithmetic & exact 100% conservation-of-mass guard vs. field_token_stock
  const oaAllTimeRows = parsed.openalex_field_stats.filter((r) => r.period_kind === 'all_time')
  let oaAllTimeProseTotal = 0
  let oaAllTimeProsePerm = 0
  let oaAllTimeProseRestr = 0
  let oaAllTimeProseClosed = 0

  for (const row of parsed.openalex_field_stats) {
    const recId = String(row.record_id ?? '?')
    const loc = `${loaded.openalex_field_stats.filePath}#${recId}`
    const worksTotal = typeof row.works_total === 'number' ? row.works_total : 0
    const worksOa = typeof row.works_oa === 'number' ? row.works_oa : 0
    const worksFt = typeof row.works_has_fulltext === 'number' ? row.works_has_fulltext : null
    if (worksFt !== null && worksFt > worksTotal) {
      errors.push({
        pass: 'policy',
        table: 'openalex_field_stats',
        location: loc,
        message: `works_has_fulltext (${worksFt}) exceeds works_total (${worksTotal})`
      })
    }
    if (row.period_kind === 'all_time') {
      oaAllTimeProseTotal += typeof row.works_prose_total === 'number' ? row.works_prose_total : 0
      oaAllTimeProsePerm += typeof row.works_prose_permissive === 'number' ? row.works_prose_permissive : 0
      oaAllTimeProseRestr += typeof row.works_prose_restricted_oa === 'number' ? row.works_prose_restricted_oa : 0
      oaAllTimeProseClosed += typeof row.works_prose_closed === 'number' ? row.works_prose_closed : 0

      const gold = typeof row.works_oa_gold === 'number' ? row.works_oa_gold : null
      const diamond = typeof row.works_oa_diamond === 'number' ? row.works_oa_diamond : null
      const green = typeof row.works_oa_green === 'number' ? row.works_oa_green : null
      const hybrid = typeof row.works_oa_hybrid === 'number' ? row.works_oa_hybrid : null
      const bronze = typeof row.works_oa_bronze === 'number' ? row.works_oa_bronze : null
      if (gold !== null && diamond !== null && green !== null && hybrid !== null && bronze !== null) {
        const statusSum = gold + diamond + green + hybrid + bronze
        const tol = Math.max(5, Math.round(worksOa * 0.0005))
        if (Math.abs(statusSum - worksOa) > tol) {
          errors.push({
            pass: 'policy',
            table: 'openalex_field_stats',
            location: loc,
            message: `OA status sum (${statusSum}) diverges from works_oa (${worksOa}) beyond tolerance (${tol})`
          })
        }
      }
    }
  }

  const oaStockRawRows = parsed.field_token_stock.filter(
    (r) => r.source_id === 'src/openalex' && r.dedup_state === 'raw'
  )
  if (oaAllTimeRows.length > 0 && oaStockRawRows.length > 0) {
    let latestObserved = ''
    for (const r of oaStockRawRows) {
      if (typeof r.observed_at === 'string' && r.observed_at > latestObserved) {
        latestObserved = r.observed_at
      }
    }
    const latestRows = oaStockRawRows.filter((r) => r.observed_at === latestObserved)
    let stockTotal = 0
    let stockPerm = 0
    let stockRestr = 0
    let stockClosed = 0
    for (const r of latestRows) {
      const docs = typeof r.doc_count === 'number' ? r.doc_count : 0
      stockTotal += docs
      if (r.access_bucket === 'open_permissive') stockPerm += docs
      else if (r.access_bucket === 'open_access_restricted') stockRestr += docs
      else if (r.access_bucket === 'commercial_licensed') stockClosed += docs
    }
    if (
      stockTotal !== oaAllTimeProseTotal ||
      stockPerm !== oaAllTimeProsePerm ||
      stockRestr !== oaAllTimeProseRestr ||
      stockClosed !== oaAllTimeProseClosed
    ) {
      errors.push({
        pass: 'policy',
        table: 'field_token_stock',
        location: `${loaded.field_token_stock.filePath}#src/openalex@${latestObserved}`,
        message: `OpenAlex conservation-of-mass mismatch: stock (total=${stockTotal}, perm=${stockPerm}, restr=${stockRestr}, closed=${stockClosed}) !== openalex_field_stats all_time prose (total=${oaAllTimeProseTotal}, perm=${oaAllTimeProsePerm}, restr=${oaAllTimeProseRestr}, closed=${oaAllTimeProseClosed})`
      })
    }
  }

  // Pass 4j: Sub-provider directories (CORE 16,260 & Scolary) uniqueness, geo hygiene, and fulltext <= metadata guard
  for (const dirTable of ['core_data_providers', 'scolary_tools'] as const) {
    const seenExternal = new Map<string, string>()
    for (const row of parsed[dirTable]) {
      const recId = String(row.record_id ?? '?')
      const loc = `${loaded[dirTable].filePath}#${recId}`
      const dirSrc = typeof row.directory_source === 'string' ? row.directory_source : ''
      const extId = typeof row.external_id === 'string' ? row.external_id : ''
      if (dirSrc && extId) {
        const key = `${dirSrc}|${extId}`
        const prev = seenExternal.get(key)
        if (prev !== undefined) {
          errors.push({
            pass: 'policy',
            table: dirTable,
            location: loc,
            message: `duplicate external_id "${extId}" for directory_source "${dirSrc}" (already present on "${prev}")`
          })
        } else {
          seenExternal.set(key, recId)
        }
      }
      const meta = typeof row.metadata_count === 'number' ? row.metadata_count : null
      const ft = typeof row.fulltext_count === 'number' ? row.fulltext_count : null
      if (meta !== null && ft !== null && ft > meta * 1.01 + 5) {
        errors.push({
          pass: 'policy',
          table: dirTable,
          location: loc,
          message: `fulltext_count (${ft}) exceeds metadata_count (${meta})`
        })
      }
    }
  }

  // Pass 4k: Sociology indicators numeric sanity, percentage bounds & composite uniqueness guard
  const seenSociologyKey = new Map<string, string>()
  for (const row of parsed.sociology_indicators) {
    const recId = String(row.record_id ?? '?')
    const loc = `${loaded.sociology_indicators.filePath}#${recId}`
    const countryIso2 = typeof row.country_iso2 === 'string' ? row.country_iso2 : ''
    const period = typeof row.period === 'string' ? row.period : ''
    const segment = typeof row.segment === 'string' ? row.segment : ''
    const metric = typeof row.metric_name === 'string' ? row.metric_name : ''
    const sourceId = typeof row.source_id === 'string' ? row.source_id : ''
    const socKey = `${countryIso2}|${period}|${segment}|${metric}|${sourceId}`
    const prevSoc = seenSociologyKey.get(socKey)
    if (prevSoc !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'sociology_indicators',
        location: loc,
        message: `duplicate sociology_indicators tuple (${socKey}) already emitted by "${prevSoc}"`
      })
    } else {
      seenSociologyKey.set(socKey, recId)
    }
    const val = typeof row.value === 'number' ? row.value : null
    if (val === null) continue
    if (metric === 'traffic_yoy_growth_pct') {
      if (val < -100 || val > 10_000) {
        errors.push({
          pass: 'policy',
          table: 'sociology_indicators',
          location: loc,
          message: `signed growth metric "${metric}" value (${val}) must be within [-100, 10000]`
        })
      }
    } else if (metric.endsWith('_pct') && (val < 0 || val > 100)) {
      errors.push({
        pass: 'policy',
        table: 'sociology_indicators',
        location: loc,
        message: `percentage metric "${metric}" value (${val}) must be within [0, 100]`
      })
    }
    if (
      (metric.startsWith('human_qa_') ||
        metric === 'public_code_repos_created' ||
        metric === 'c2pa_conformant_products_count' ||
        metric === 'autonomous_uav_annual_production_count') &&
      val < 0
    ) {
      errors.push({
        pass: 'policy',
        table: 'sociology_indicators',
        location: loc,
        message: `non-negative count/index metric "${metric}" value (${val}) cannot be negative`
      })
    }
  }

  // Pass 4l: Common Crawl monthly stats unique crawl_id, cumulative monotonicity, and language share sum guard
  const seenCrawlIds = new Map<string, string>()
  const ccSorted = [...parsed.common_crawl_stats].sort((a, b) => {
    const da = String(a.crawl_date ?? '')
    const db = String(b.crawl_date ?? '')
    return da !== db ? da.localeCompare(db) : String(a.crawl_id ?? '').localeCompare(String(b.crawl_id ?? ''))
  })
  let prevCumulPages = -1
  let prevCrawlId = ''
  for (const row of ccSorted) {
    const recId = String(row.record_id ?? '?')
    const crawlId = typeof row.crawl_id === 'string' ? row.crawl_id : ''
    const loc = `${loaded.common_crawl_stats.filePath}#${recId}`
    if (crawlId) {
      const prev = seenCrawlIds.get(crawlId)
      if (prev !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'common_crawl_stats',
          location: loc,
          message: `duplicate crawl_id "${crawlId}" (already present on "${prev}")`
        })
      } else {
        seenCrawlIds.set(crawlId, recId)
      }
    }
    const cumulPages = typeof row.cumul_pages === 'number' ? row.cumul_pages : null
    if (cumulPages !== null) {
      if (prevCumulPages >= 0 && cumulPages < prevCumulPages) {
        errors.push({
          pass: 'policy',
          table: 'common_crawl_stats',
          location: loc,
          message: `cumul_pages (${cumulPages}) decreased below prior crawl ${prevCrawlId} (${prevCumulPages})`
        })
      }
      prevCumulPages = cumulPages
      prevCrawlId = crawlId
    }
    const langFields = [
      'eng_share_pct',
      'zho_share_pct',
      'rus_share_pct',
      'deu_share_pct',
      'jpn_share_pct',
      'spa_share_pct',
      'fra_share_pct'
    ] as const
    const langSum = langFields.reduce((acc, k) => acc + (typeof row[k] === 'number' ? row[k] : 0), 0)
    if (langSum > 100.5) {
      errors.push({
        pass: 'policy',
        table: 'common_crawl_stats',
        location: loc,
        message: `top-7 language shares sum to ${langSum.toFixed(2)}% (>100.5%)`
      })
    }
  }

  // Pass 4m: Open corpus mixes slice share-sum (100% +/- 1.5%), unique component labels per slice, and waterfall bounds
  const mixSlices = new Map<string, { shareSum: number; count: number; firstLoc: string }>()
  const seenMixLabels = new Map<string, string>()
  for (const row of parsed.open_corpus_mixes) {
    const mixId = String(row.mix_id ?? '?')
    const corpusId = typeof row.corpus_id === 'string' ? row.corpus_id : ''
    const version = typeof row.version === 'string' ? row.version : ''
    const dedupState = typeof row.dedup_state === 'string' ? row.dedup_state : ''
    const label = typeof row.component_label === 'string' ? row.component_label : ''
    const sharePct = typeof row.share_pct === 'number' ? row.share_pct : 0
    const loc = `${loaded.open_corpus_mixes.filePath}#${mixId}`

    const sliceKey = `${corpusId}|${version}|${dedupState}`
    const labelKey = `${sliceKey}|${label.toLowerCase()}`
    const prevLabel = seenMixLabels.get(labelKey)
    if (prevLabel !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'open_corpus_mixes',
        location: loc,
        message: `duplicate component_label "${label}" in slice "${sliceKey}" (already present on "${prevLabel}")`
      })
    } else {
      seenMixLabels.set(labelKey, mixId)
    }

    const slice = mixSlices.get(sliceKey)
    if (slice) {
      slice.shareSum += sharePct
      slice.count += 1
    } else {
      mixSlices.set(sliceKey, { shareSum: sharePct, count: 1, firstLoc: loc })
    }
  }
  for (const [sliceKey, stats] of mixSlices.entries()) {
    if (stats.shareSum < 98.5 || stats.shareSum > 101.5) {
      errors.push({
        pass: 'policy',
        table: 'open_corpus_mixes',
        location: stats.firstLoc,
        message: `slice "${sliceKey}" (${stats.count} rows) share_pct sums to ${stats.shareSum.toFixed(2)}%, expected within [98.5, 101.5]`
      })
    }
  }

  // Pass 4n: Shadow-library metadata-only & payload-link guard across training_sources, sources, and field_token_stock
  const SHADOW_HOST_RE = /(?:^|\.)(?:annas-archive|libgen|z-lib|z-library|sci-hub)\.[a-z0-9-]+$/i
  const GLOBAL_FORBIDDEN_URI_RE = /(?:magnet:\?|\.torrent(?:$|\?)|\/md5\/)/i
  const SHADOW_EXTRA_URI_RE = /(?:\/download\/|\/book\/)/i
  const isGlobalForbiddenUrl = (rawUrl: string): boolean => {
    if (GLOBAL_FORBIDDEN_URI_RE.test(rawUrl)) return true
    try {
      const parsedUrl = new URL(rawUrl)
      return SHADOW_HOST_RE.test(parsedUrl.hostname)
    } catch {
      return false
    }
  }
  const isForbiddenShadowUrl = (rawUrl: string): boolean =>
    isGlobalForbiddenUrl(rawUrl) || SHADOW_EXTRA_URI_RE.test(rawUrl)

  const shadowSourceIds = new Set<string>()
  for (const row of parsed.training_sources) {
    const id = String(row.id ?? '?')
    const tier = typeof row.legal_access_tier === 'string' ? row.legal_access_tier : ''
    const url = typeof row.metadata_stats_url === 'string' ? row.metadata_stats_url : null
    if (tier === 'shadow_gray_market') {
      shadowSourceIds.add(id)
      if (url !== null && isForbiddenShadowUrl(url)) {
        errors.push({
          pass: 'policy',
          table: 'training_sources',
          location: `${loaded.training_sources.filePath}#${id}`,
          message: `shadow_gray_market metadata_stats_url "${url}" links to a forbidden shadow-library host or payload URI`
        })
      }
    }
  }

  const sourceStorageById = new Map<string, string>()
  for (const row of parsed.sources) {
    const srcId = String(row.source_id ?? '?')
    const storageMode = typeof row.storage_mode === 'string' ? row.storage_mode : ''
    sourceStorageById.set(srcId, storageMode)
    for (const field of ['canonical_url', 'wayback_url'] as const) {
      const u = typeof row[field] === 'string' ? row[field] : null
      if (u !== null && isGlobalForbiddenUrl(u)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${srcId}`,
          message: `PrimarySource ${field} "${u}" links to a forbidden shadow-library host or payload/torrent URI`
        })
      }
    }
  }

  for (const row of parsed.field_token_stock) {
    const obsId = String(row.obs_id ?? '?')
    const srcId = typeof row.source_id === 'string' ? row.source_id : ''
    const bucket = typeof row.access_bucket === 'string' ? row.access_bucket : ''
    const citationId = typeof row.source_id_citation === 'string' ? row.source_id_citation : ''
    const loc = `${loaded.field_token_stock.filePath}#${obsId}`
    if (shadowSourceIds.has(srcId)) {
      if (bucket !== 'shadow_gray_market') {
        errors.push({
          pass: 'policy',
          table: 'field_token_stock',
          location: loc,
          message: `observation for shadow_gray_market source "${srcId}" must use access_bucket "shadow_gray_market", got "${bucket}"`
        })
      }
      if (sourceStorageById.get(citationId) === 'full_markdown_snapshot') {
        errors.push({
          pass: 'policy',
          table: 'field_token_stock',
          location: loc,
          message: `shadow_gray_market observation "${obsId}" cannot cite a full_markdown_snapshot source ("${citationId}")`
        })
      }
    }
  }

  // Pass 4o: Training usage evidence (E1-E4) union model_id FK, tier-consistency, and duplicate-tuple guard
  const seenUsageTuples = new Map<string, string>()
  for (const row of parsed.usage_evidence) {
    const evId = String(row.evidence_id ?? '?')
    const loc = `${loaded.usage_evidence.filePath}#${evId}`
    const orgId = typeof row.org_id === 'string' ? row.org_id : ''
    const modelId = typeof row.model_id === 'string' ? row.model_id : null
    const sourceId = typeof row.source_id === 'string' ? row.source_id : ''
    const corpusId = typeof row.corpus_id === 'string' ? row.corpus_id : null
    const tier = typeof row.evidence_tier === 'string' ? row.evidence_tier : ''
    const stage = typeof row.training_stage === 'string' ? row.training_stage : ''
    const shareLow = typeof row.token_share_low_pct === 'number' ? row.token_share_low_pct : null
    const shareHigh = typeof row.token_share_high_pct === 'number' ? row.token_share_high_pct : null
    const counterparty = typeof row.counterparty_or_docket === 'string' ? row.counterparty_or_docket : ''
    const status = typeof row.legal_or_epistemic_status === 'string' ? row.legal_or_epistemic_status : null

    if (modelId !== null && !allModelIds.has(modelId)) {
      errors.push({
        pass: 'foreign_key',
        table: 'usage_evidence',
        location: loc,
        message: `Dangling model_id "${modelId}" not found in models or models_tier2`
      })
    }
    if (corpusId !== null && !pkIndex.open_corpora.has(corpusId)) {
      errors.push({
        pass: 'foreign_key',
        table: 'usage_evidence',
        location: loc,
        message: `Dangling corpus_id "${corpusId}" not found in open_corpora`
      })
    }
    if (tier === 'E1_DISCLOSED_EXACT' && shareLow === null && shareHigh === null && corpusId === null) {
      errors.push({
        pass: 'policy',
        table: 'usage_evidence',
        location: loc,
        message: 'E1_DISCLOSED_EXACT rows require either quantitative token_share_* bounds or a linked corpus_id'
      })
    }
    if (tier === 'E4_EMPIRICAL_FORENSIC' && (status === 'disclosed_open' || status === 'settled_paid')) {
      errors.push({
        pass: 'policy',
        table: 'usage_evidence',
        location: loc,
        message: `E4_EMPIRICAL_FORENSIC row cannot declare legal_or_epistemic_status "${status}"`
      })
    }
    const tupleKey = `${orgId}|${modelId ?? '*'}|${sourceId}|${tier}|${stage}|${counterparty.toLowerCase()}`
    const prevEv = seenUsageTuples.get(tupleKey)
    if (prevEv !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'usage_evidence',
        location: loc,
        message: `duplicate usage_evidence tuple "${tupleKey}" (already present on "${prevEv}")`
      })
    } else {
      seenUsageTuples.set(tupleKey, evId)
    }
  }

  // Pass 4p: Policy, copyright litigation, geopolitical/export-control & P4.19 grid/land/zoning/PPA/sovereign ledger
  const P419_CATEGORIES = new Set([
    'zoning_moratorium',
    'grid_tariff_ruling',
    'community_opposition',
    'energy_ppa_deal',
    'sovereign_subsidy'
  ])
  const seenPolicyTuples = new Map<string, string>()
  for (const row of parsed.policy_social_events) {
    const evId = String(row.event_id ?? '?')
    const loc = `${loaded.policy_social_events.filePath}#${evId}`
    const date = typeof row.date === 'string' ? row.date : ''
    const category = typeof row.category === 'string' ? row.category : ''
    const docket = typeof row.docket_or_statute_id === 'string' ? row.docket_or_statute_id : null
    const posture = typeof row.legal_posture === 'string' ? row.legal_posture : null
    const contentModality = typeof row.content_modality === 'string' ? row.content_modality : null
    const bilateralTheater = typeof row.bilateral_theater === 'string' ? row.bilateral_theater : null
    const hazardClass = typeof row.hazard_class === 'string' ? row.hazard_class : null
    const frictionDomain = typeof row.friction_domain === 'string' ? row.friction_domain : null
    const powerSourceType = typeof row.power_source_type === 'string' ? row.power_source_type : null
    const capacityMw = typeof row.capacity_mw === 'number' ? row.capacity_mw : null
    const monetaryImpact = typeof row.monetary_impact_usd_m === 'number' ? row.monetary_impact_usd_m : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null
    const linkedOrgs = Array.isArray(row.linked_org_ids) ? row.linked_org_ids : []
    const targetCountries = Array.isArray(row.target_country_iso2s) ? row.target_country_iso2s : []
    const linkedChokepoints = Array.isArray(row.linked_chokepoint_ids) ? row.linked_chokepoint_ids : []
    const linkedFacilities = Array.isArray(row.linked_facility_ids) ? row.linked_facility_ids : []

    for (const orgId of linkedOrgs) {
      if (typeof orgId !== 'string' || !pkIndex.orgs.has(orgId)) {
        errors.push({
          pass: 'foreign_key',
          table: 'policy_social_events',
          location: loc,
          message: `Dangling linked_org_id "${String(orgId)}" not found in orgs`
        })
      }
    }

    const seenCountries = new Set<string>()
    for (const iso of targetCountries) {
      if (typeof iso !== 'string') continue
      if (seenCountries.has(iso)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `duplicate target_country_iso2s entry "${iso}"`
        })
      } else {
        seenCountries.add(iso)
      }
    }

    const seenChokepoints = new Set<string>()
    for (const cpId of linkedChokepoints) {
      if (typeof cpId !== 'string') continue
      if (seenChokepoints.has(cpId)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `duplicate linked_chokepoint_ids entry "${cpId}"`
        })
      } else {
        seenChokepoints.add(cpId)
      }
    }

    const seenFacilities = new Set<string>()
    for (const facId of linkedFacilities) {
      if (typeof facId !== 'string') continue
      if (seenFacilities.has(facId)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `duplicate linked_facility_ids entry "${facId}"`
        })
      } else {
        seenFacilities.add(facId)
      }
    }

    if (category === 'copyright_ruling' && (docket === null || posture === null)) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loc,
        message: 'copyright_ruling events require non-null docket_or_statute_id and legal_posture'
      })
    }

    if (category === 'export_control' && (docket === null || posture === null)) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loc,
        message: 'export_control events require non-null docket_or_statute_id and legal_posture'
      })
    }

    if (category === 'export_control' || category === 'geopolitical_escalation') {
      if (bilateralTheater === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events require non-null bilateral_theater`
        })
      }
      if (linkedChokepoints.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events require at least 1 linked_chokepoint_ids entry`
        })
      }
      if (contentModality !== null && contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)`
        })
      }
    }

    if (category === 'natural_disaster_climate') {
      if (hazardClass === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'natural_disaster_climate events require non-null hazard_class'
        })
      }
      if (linkedChokepoints.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'natural_disaster_climate events require at least 1 linked_chokepoint_ids entry'
        })
      }
      if (bilateralTheater !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'natural_disaster_climate events must set bilateral_theater to null'
        })
      }
      if (contentModality !== null && contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message:
            'natural_disaster_climate events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)'
        })
      }
    }

    if (category === 'antitrust_merger_ruling') {
      if (docket === null || posture === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'antitrust_merger_ruling events require non-null docket_or_statute_id and legal_posture'
        })
      }
      if (linkedOrgs.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'antitrust_merger_ruling events require at least 1 linked_org_ids entry'
        })
      }
      if (contentModality !== null && contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message:
            'antitrust_merger_ruling events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)'
        })
      }
    }

    if (P419_CATEGORIES.has(category)) {
      if (contentModality !== null && contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)`
        })
      }
      if (bilateralTheater !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events must set bilateral_theater to null`
        })
      }
      if (hazardClass !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events must set hazard_class to null`
        })
      }
      if (frictionDomain === null || frictionDomain === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events require non-null friction_domain (not "not_applicable")`
        })
      }
      if (evidenceTier === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events require non-null evidence_tier`
        })
      }
      if (
        (category === 'zoning_moratorium' || category === 'grid_tariff_ruling') &&
        (docket === null || posture === null)
      ) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `${category} events require non-null docket_or_statute_id and legal_posture`
        })
      }
      if (category === 'energy_ppa_deal') {
        if (powerSourceType === null || powerSourceType === 'not_applicable') {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message: 'energy_ppa_deal events require non-null power_source_type (not "not_applicable")'
          })
        }
        if (capacityMw === null || capacityMw <= 0) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message: 'energy_ppa_deal events require capacity_mw > 0'
          })
        }
        if (linkedOrgs.length < 2) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message: 'energy_ppa_deal events require at least 2 linked_org_ids entries (buyer and energy supplier)'
          })
        }
      }
      if (category === 'sovereign_subsidy') {
        if (posture === null) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message: 'sovereign_subsidy events require non-null legal_posture'
          })
        }
        if (frictionDomain !== 'sovereign_permitting_fast_track' && frictionDomain !== 'sovereign_compute_subsidy') {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message:
              'sovereign_subsidy events require friction_domain "sovereign_permitting_fast_track" or "sovereign_compute_subsidy"'
          })
        }
        if (frictionDomain === 'sovereign_compute_subsidy' && monetaryImpact === null && capacityMw === null) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: loc,
            message: 'sovereign_compute_subsidy events require non-null monetary_impact_usd_m or capacity_mw'
          })
        }
      }
    }

    if (category === 'liability_law') {
      if (contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message:
            'liability_law events must set content_modality to "infrastructure_non_ip" (protecting v_copyright_litigation_timeline)'
        })
      }
      if (bilateralTheater !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'liability_law events must set bilateral_theater to null'
        })
      }
      if (hazardClass !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'liability_law events must set hazard_class to null'
        })
      }
      if (docket === null || posture === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'liability_law events require non-null docket_or_statute_id and legal_posture'
        })
      }
      if (frictionDomain === null || frictionDomain === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'liability_law events require non-null friction_domain (not "not_applicable")'
        })
      }
      if (evidenceTier === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'liability_law events require non-null evidence_tier'
        })
      }
    }

    if (category === 'digital_ownership_consumer_law') {
      if (contentModality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message:
            'digital_ownership_consumer_law events must set content_modality to "infrastructure_non_ip" (protecting v_copyright_litigation_timeline)'
        })
      }
      if (bilateralTheater !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'digital_ownership_consumer_law events must set bilateral_theater to null'
        })
      }
      if (hazardClass !== null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'digital_ownership_consumer_law events must set hazard_class to null'
        })
      }
      if (docket === null || posture === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'digital_ownership_consumer_law events require non-null docket_or_statute_id and legal_posture'
        })
      }
      if (
        frictionDomain !== 'digital_ownership_eula_revocation' &&
        frictionDomain !== 'digital_ownership_statutory_law'
      ) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message:
            'digital_ownership_consumer_law events require friction_domain "digital_ownership_eula_revocation" or "digital_ownership_statutory_law"'
        })
      }
      if (evidenceTier === null) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: 'digital_ownership_consumer_law events require non-null evidence_tier'
        })
      }
    }

    if (docket !== null) {
      const tupleKey = `${date}|${docket.toLowerCase()}|${posture ?? '*'}`
      const prevEv = seenPolicyTuples.get(tupleKey)
      if (prevEv !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loc,
          message: `duplicate policy_social_events tuple "${tupleKey}" (already present on "${prevEv}")`
        })
      } else {
        seenPolicyTuples.set(tupleKey, evId)
      }
    }
  }

  // Pass 4r: Ring 1B provenance, digest disk integrity, open_corpora coverage, and court_docket URL specificity
  const isBareRootCourtUrl = (rawUrl: string): boolean => {
    try {
      const parsedUrl = new URL(rawUrl)
      return parsedUrl.pathname === '/' || parsedUrl.pathname.length === 0
    } catch {
      return true
    }
  }
  for (const row of parsed.sources) {
    const sid = String(row.source_id ?? '?')
    const loc = `${loaded.sources.filePath}#${sid}`
    const storageMode = typeof row.storage_mode === 'string' ? row.storage_mode : ''
    const localPath = typeof row.local_path === 'string' ? row.local_path : null
    const sha = typeof row.content_sha256 === 'string' ? row.content_sha256 : null
    const kind = typeof row.source_kind === 'string' ? row.source_kind : ''
    const url = typeof row.canonical_url === 'string' ? row.canonical_url.trim() : ''

    if (storageMode === 'structured_digest_only' && localPath !== null) {
      const fullPath = join(rootDir, localPath)
      if (!existsSync(fullPath)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `structured_digest_only local_path "${localPath}" does not exist on disk`
        })
      } else if (readFileSync(fullPath).byteLength < 120) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `structured_digest_only local_path "${localPath}" is unexpectedly small (<120 bytes)`
        })
      }
    }

    if (sha !== null && /^([a-f0-9])\1{63}$/.test(sha)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loc,
        message: `placeholder repeated-character content_sha256 "${sha}" is forbidden`
      })
    }

    if (kind === 'court_docket' && isBareRootCourtUrl(url)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loc,
        message: `court_docket canonical_url "${url}" is a bare-root homepage; link a specific docket or judgment URL`
      })
    }
  }

  const corporaWithMixes = new Set<string>()
  for (const row of parsed.open_corpus_mixes) {
    if (typeof row.corpus_id === 'string') corporaWithMixes.add(row.corpus_id)
  }
  for (const row of parsed.open_corpora) {
    const cid = String(row.id ?? '?')
    if (!corporaWithMixes.has(cid)) {
      errors.push({
        pass: 'policy',
        table: 'open_corpora',
        location: `${loaded.open_corpora.filePath}#${cid}`,
        message: `open_corpora entry "${cid}" has 0 composition rows in open_corpus_mixes`
      })
    }
  }

  // Pass 4s: Ring 2 data_centers power/PUE, H100/CapEx monotonicity, status bijection, date order & tenant_org_ids FKs
  for (const row of parsed.data_centers) {
    const fid = String(row.facility_id ?? '?')
    const loc = `${loaded.data_centers.filePath}#${fid}`
    const status = typeof row.status === 'string' ? row.status : ''
    const curIt = typeof row.current_it_power_mw === 'number' ? row.current_it_power_mw : null
    const planIt = typeof row.planned_it_power_mw === 'number' ? row.planned_it_power_mw : null
    const curFac = typeof row.current_power_capacity_mw === 'number' ? row.current_power_capacity_mw : null
    const planFac = typeof row.power_capacity_mw === 'number' ? row.power_capacity_mw : null
    const curH100 = typeof row.current_h100_equivalents_est === 'number' ? row.current_h100_equivalents_est : null
    const planH100 = typeof row.h100_equivalents_est === 'number' ? row.h100_equivalents_est : null
    const curCapex = typeof row.current_capex_usd_b === 'number' ? row.current_capex_usd_b : null
    const planCapex = typeof row.capex_usd_b === 'number' ? row.capex_usd_b : null
    const firstDate =
      typeof row.first_observed_construction_date === 'string' ? row.first_observed_construction_date : null
    const targetDate = typeof row.target_online_date === 'string' ? row.target_online_date : null
    const actualDate = typeof row.actual_online_date === 'string' ? row.actual_online_date : null
    const tenants = Array.isArray(row.tenant_org_ids) ? row.tenant_org_ids : []

    if (curFac !== null && planFac !== null && curFac > planFac + 0.01) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `current_power_capacity_mw (${curFac}) exceeds power_capacity_mw (${planFac})`
      })
    }
    if (curIt !== null && planIt !== null && curIt > planIt + 0.01) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `current_it_power_mw (${curIt}) exceeds planned_it_power_mw (${planIt})`
      })
    }
    if (curIt !== null && curFac !== null && curIt > curFac + 0.01) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `current_it_power_mw (${curIt}) exceeds current_power_capacity_mw (${curFac}) (PUE < 1.0 inversion)`
      })
    }
    if (planIt !== null && planFac !== null && planIt > planFac + 0.01) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `planned_it_power_mw (${planIt}) exceeds power_capacity_mw (${planFac}) (PUE < 1.0 inversion)`
      })
    }
    if (curH100 !== null && planH100 !== null && curH100 > planH100 + 1) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `current_h100_equivalents_est (${curH100}) exceeds h100_equivalents_est (${planH100})`
      })
    }
    if (curCapex !== null && planCapex !== null && curCapex > planCapex + 0.01) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `current_capex_usd_b (${curCapex}) exceeds capex_usd_b (${planCapex})`
      })
    }
    if (status === 'operational' && curFac !== null && curFac <= 0) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `status "operational" requires current_power_capacity_mw > 0 (got ${curFac})`
      })
    }
    if (status === 'under_construction' || status === 'permitted' || status === 'announced') {
      if (curFac !== null && curFac > 0) {
        errors.push({
          pass: 'policy',
          table: 'data_centers',
          location: loc,
          message: `pre-operational status "${status}" requires current_power_capacity_mw to be 0 or null (got ${curFac})`
        })
      }
      if (actualDate !== null) {
        errors.push({
          pass: 'policy',
          table: 'data_centers',
          location: loc,
          message: `pre-operational status "${status}" cannot set actual_online_date ("${actualDate}")`
        })
      }
    }
    if (firstDate !== null && targetDate !== null && targetDate < firstDate) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `target_online_date ("${targetDate}") precedes first_observed_construction_date ("${firstDate}")`
      })
    }
    if (firstDate !== null && actualDate !== null && actualDate < firstDate) {
      errors.push({
        pass: 'policy',
        table: 'data_centers',
        location: loc,
        message: `actual_online_date ("${actualDate}") precedes first_observed_construction_date ("${firstDate}")`
      })
    }
    for (const orgId of tenants) {
      if (typeof orgId !== 'string' || !pkIndex.orgs.has(orgId)) {
        errors.push({
          pass: 'foreign_key',
          table: 'data_centers',
          location: loc,
          message: `Dangling tenant_org_id "${String(orgId)}" not found in orgs`
        })
      }
    }
  }

  // Pass 4t: Global compute supply panel invariants (uniqueness, 90% CI bounds, monotonicity, flow <= stock, anti-zero-sentinel)
  const seenChipSupplyKeys = new Set<string>()
  const chipSupplyByLine = new Map<
    string,
    Array<{
      readonly quarter: string
      readonly loc: string
      readonly cumUnits: number | null
      readonly cumH100e: number | null
    }>
  >()

  for (let i = 0; i < parsed.chip_supply.length; i += 1) {
    const row = parsed.chip_supply[i]
    if (!row) continue
    const recordId = String(row.record_id ?? i)
    const loc = `chip_supply[${i}] (${recordId})`
    const quarter = String(row.period_quarter ?? '')
    const vendor = String(row.vendor_org_id ?? '')
    const chipGen = String(row.chip_generation ?? '')
    const tupleKey = `${quarter}|${vendor}|${chipGen}`

    if (seenChipSupplyKeys.has(tupleKey)) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `Duplicate (period_quarter, vendor_org_id, chip_generation) tuple "${tupleKey}"`
      })
    } else {
      seenChipSupplyKeys.add(tupleKey)
    }

    const shipped = typeof row.shipped_units_est === 'number' ? row.shipped_units_est : null
    const shippedP05 = typeof row.shipped_units_p05 === 'number' ? row.shipped_units_p05 : null
    const shippedP95 = typeof row.shipped_units_p95 === 'number' ? row.shipped_units_p95 : null
    const cumUnits = typeof row.cumulative_units_est === 'number' ? row.cumulative_units_est : null
    const qH100e = typeof row.quarterly_h100_eq_millions === 'number' ? row.quarterly_h100_eq_millions : null
    const cumH100e = typeof row.cumulative_h100_eq_millions === 'number' ? row.cumulative_h100_eq_millions : null
    const cumH100eP05 =
      typeof row.cumulative_h100_eq_p05_millions === 'number' ? row.cumulative_h100_eq_p05_millions : null
    const cumH100eP95 =
      typeof row.cumulative_h100_eq_p95_millions === 'number' ? row.cumulative_h100_eq_p95_millions : null
    const qPower = typeof row.quarterly_power_gw === 'number' ? row.quarterly_power_gw : null
    const estPower = typeof row.estimated_power_gw === 'number' ? row.estimated_power_gw : null
    const capex = typeof row.implied_hardware_capex_usd_b === 'number' ? row.implied_hardware_capex_usd_b : null

    if (shipped !== null && shippedP05 !== null && shippedP05 > shipped) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `shipped_units_p05 (${shippedP05}) exceeds shipped_units_est (${shipped})`
      })
    }
    if (shipped !== null && shippedP95 !== null && shipped > shippedP95) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `shipped_units_est (${shipped}) exceeds shipped_units_p95 (${shippedP95})`
      })
    }
    if (cumH100e !== null && cumH100eP05 !== null && cumH100eP05 > cumH100e + 1e-6) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `cumulative_h100_eq_p05_millions (${cumH100eP05}) exceeds cumulative_h100_eq_millions (${cumH100e})`
      })
    }
    if (cumH100e !== null && cumH100eP95 !== null && cumH100e > cumH100eP95 + 1e-6) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `cumulative_h100_eq_millions (${cumH100e}) exceeds cumulative_h100_eq_p95_millions (${cumH100eP95})`
      })
    }

    if (shipped !== null && cumUnits !== null && shipped > cumUnits * 1.01 + 1) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `shipped_units_est (${shipped}) exceeds cumulative_units_est (${cumUnits})`
      })
    }
    if (qH100e !== null && cumH100e !== null && qH100e > cumH100e * 1.01 + 0.001) {
      errors.push({
        pass: 'policy',
        table: 'chip_supply',
        location: loc,
        message: `quarterly_h100_eq_millions (${qH100e}) exceeds cumulative_h100_eq_millions (${cumH100e})`
      })
    }

    if (shipped !== null && shipped > 0) {
      if (capex === 0) {
        errors.push({
          pass: 'policy',
          table: 'chip_supply',
          location: loc,
          message: 'Active shipment row cannot store zero-sentinel implied_hardware_capex_usd_b (use null if unpriced)'
        })
      }
      if (estPower === 0) {
        errors.push({
          pass: 'policy',
          table: 'chip_supply',
          location: loc,
          message: 'Active shipment row cannot store zero-sentinel estimated_power_gw (use null if TDP missing)'
        })
      }
      if (qPower === 0) {
        errors.push({
          pass: 'policy',
          table: 'chip_supply',
          location: loc,
          message: 'Active shipment row cannot store zero-sentinel quarterly_power_gw (use null if TDP missing)'
        })
      }
    }

    const lineKey = `${vendor}|${chipGen}`
    const bucket = chipSupplyByLine.get(lineKey)
    const entry = { quarter, loc, cumUnits, cumH100e }
    if (bucket) bucket.push(entry)
    else chipSupplyByLine.set(lineKey, [entry])
  }

  for (const [lineKey, series] of chipSupplyByLine.entries()) {
    series.sort((a, b) => a.quarter.localeCompare(b.quarter))
    for (let i = 1; i < series.length; i += 1) {
      const prev = series[i - 1]
      const cur = series[i]
      if (!prev || !cur) continue
      if (prev.cumUnits !== null && cur.cumUnits !== null && cur.cumUnits < prev.cumUnits * 0.99 - 1) {
        errors.push({
          pass: 'policy',
          table: 'chip_supply',
          location: cur.loc,
          message: `Non-monotonic cumulative_units_est for "${lineKey}": ${prev.quarter} (${prev.cumUnits}) -> ${cur.quarter} (${cur.cumUnits})`
        })
      }
      if (prev.cumH100e !== null && cur.cumH100e !== null && cur.cumH100e < prev.cumH100e * 0.99 - 0.001) {
        errors.push({
          pass: 'policy',
          table: 'chip_supply',
          location: cur.loc,
          message: `Non-monotonic cumulative_h100_eq_millions for "${lineKey}": ${prev.quarter} (${prev.cumH100e}) -> ${cur.quarter} (${cur.cumH100e})`
        })
      }
    }
  }

  // Pass 4u: Supply-chain SPOF DAG forensic bounds, audited-node completeness, and self-dependency checks
  for (let i = 0; i < parsed.supply_chokepoints.length; i += 1) {
    const row = parsed.supply_chokepoints[i]
    if (!row) continue
    const id = String(row.id ?? i)
    const loc = `${loaded.supply_chokepoints.filePath}#${id}`
    const upstreamIds = Array.isArray(row.upstream_dependency_ids) ? row.upstream_dependency_ids : []
    const primarySourceIds = Array.isArray(row.primary_source_ids) ? row.primary_source_ids : []
    const keySites = Array.isArray(row.key_sites) ? row.key_sites : []
    const annualCapacityCeiling =
      typeof row.annual_capacity_ceiling === 'string' ? row.annual_capacity_ceiling.trim() : ''
    const subTierDeps = Array.isArray(row.sub_tier_dependencies) ? row.sub_tier_dependencies : []
    const lastAuditedAt = typeof row.last_audited_at === 'string' ? row.last_audited_at : null
    const primaryTransportMode = typeof row.primary_transport_mode === 'string' ? row.primary_transport_mode : null
    const naturalHazardRiskLevel =
      typeof row.natural_hazard_risk_level === 'string' ? row.natural_hazard_risk_level : null
    const primaryHazardTypes = Array.isArray(row.primary_hazard_types)
      ? row.primary_hazard_types.filter((h): h is string => typeof h === 'string')
      : []
    const maritimeCorridors = Array.isArray(row.maritime_corridors)
      ? row.maritime_corridors.filter((c): c is string => typeof c === 'string')
      : []
    const keyPortsAndAirports = Array.isArray(row.key_ports_and_airports) ? row.key_ports_and_airports : []
    const leadMid = typeof row.lead_time_to_diversify_years === 'number' ? row.lead_time_to_diversify_years : null
    const leadLow = typeof row.lead_time_years_low === 'number' ? row.lead_time_years_low : null
    const leadHigh = typeof row.lead_time_years_high === 'number' ? row.lead_time_years_high : null
    const haltMid =
      typeof row.estimated_global_halt_months_if_failed === 'number' ? row.estimated_global_halt_months_if_failed : null
    const haltLow = typeof row.halt_months_low === 'number' ? row.halt_months_low : null
    const haltHigh = typeof row.halt_months_high === 'number' ? row.halt_months_high : null

    if (upstreamIds.includes(id)) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `Supply chokepoint "${id}" cannot list itself in upstream_dependency_ids (self-dependency)`
      })
    }
    const seenUpstream = new Set<string>()
    for (const depId of upstreamIds) {
      if (typeof depId !== 'string') continue
      if (seenUpstream.has(depId)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `duplicate upstream_dependency_ids entry "${depId}"`
        })
      } else {
        seenUpstream.add(depId)
      }
    }
    if (leadLow !== null && leadMid !== null && leadLow > leadMid) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `lead_time_years_low (${leadLow}) exceeds lead_time_to_diversify_years (${leadMid})`
      })
    }
    if (leadHigh !== null && leadMid !== null && leadMid > leadHigh) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `lead_time_to_diversify_years (${leadMid}) exceeds lead_time_years_high (${leadHigh})`
      })
    }
    if (leadLow !== null && leadHigh !== null && leadLow > leadHigh) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `lead_time_years_low (${leadLow}) exceeds lead_time_years_high (${leadHigh})`
      })
    }
    if (haltLow !== null && haltMid !== null && haltLow > haltMid) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `halt_months_low (${haltLow}) exceeds estimated_global_halt_months_if_failed (${haltMid})`
      })
    }
    if (haltHigh !== null && haltMid !== null && haltMid > haltHigh) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `estimated_global_halt_months_if_failed (${haltMid}) exceeds halt_months_high (${haltHigh})`
      })
    }
    if (haltLow !== null && haltHigh !== null && haltLow > haltHigh) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: `halt_months_low (${haltLow}) exceeds halt_months_high (${haltHigh})`
      })
    }
    const seenCorridors = new Set<string>()
    for (const corridor of maritimeCorridors) {
      if (seenCorridors.has(corridor)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `duplicate maritime_corridors entry "${corridor}"`
        })
      } else {
        seenCorridors.add(corridor)
      }
    }
    const seenHazardTypes = new Set<string>()
    for (const ht of primaryHazardTypes) {
      if (seenHazardTypes.has(ht)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `duplicate primary_hazard_types entry "${ht}"`
        })
      } else {
        seenHazardTypes.add(ht)
      }
    }
    if (lastAuditedAt !== null) {
      if (naturalHazardRiskLevel === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null natural_hazard_risk_level`
        })
      }
      if (primaryHazardTypes.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires at least 1 primary_hazard_types entry`
        })
      }
      if (primarySourceIds.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires at least 1 primary_source_ids entry`
        })
      }
      if (keySites.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires at least 1 key_sites entry`
        })
      }
      if (annualCapacityCeiling.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null annual_capacity_ceiling`
        })
      }
      if (subTierDeps.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires at least 1 sub_tier_dependencies entry`
        })
      }
      if (leadLow === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null lead_time_years_low`
        })
      }
      if (leadHigh === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null lead_time_years_high`
        })
      }
      if (haltLow === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null halt_months_low`
        })
      }
      if (haltHigh === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null halt_months_high`
        })
      }
      if (primaryTransportMode === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `audited node (last_audited_at="${lastAuditedAt}") requires non-null primary_transport_mode`
        })
      } else {
        if (
          (primaryTransportMode === 'air_freight_dominant' ||
            primaryTransportMode === 'hybrid_air_sea' ||
            primaryTransportMode === 'ocean_heavy_bulk') &&
          keyPortsAndAirports.length < 1
        ) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `audited physical node (primary_transport_mode="${primaryTransportMode}") requires at least 1 key_ports_and_airports entry`
          })
        }
        if (
          (primaryTransportMode === 'ocean_heavy_bulk' || primaryTransportMode === 'hybrid_air_sea') &&
          maritimeCorridors.length < 1
        ) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `audited maritime/hybrid node (primary_transport_mode="${primaryTransportMode}") requires at least 1 maritime_corridors entry`
          })
        }
      }
    }
  }

  // Pass 4v: Blocker provenance linkage (deduped linked_chokepoint_ids/source_ids & citation requirement)
  for (let i = 0; i < parsed.blockers.length; i += 1) {
    const row = parsed.blockers[i]
    if (!row) continue
    const id = String(row.id ?? i)
    const loc = `${loaded.blockers.filePath}#${id}`
    const linkedChokepoints = Array.isArray(row.linked_chokepoint_ids)
      ? row.linked_chokepoint_ids.filter((v): v is string => typeof v === 'string')
      : []
    const sourceIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string')
      : []

    const seenChokepoints = new Set<string>()
    for (const cpId of linkedChokepoints) {
      if (seenChokepoints.has(cpId)) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: loc,
          message: `duplicate linked_chokepoint_ids entry "${cpId}"`
        })
      } else {
        seenChokepoints.add(cpId)
      }
    }

    const seenSources = new Set<string>()
    for (const srcId of sourceIds) {
      if (seenSources.has(srcId)) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: loc,
          message: `duplicate source_ids entry "${srcId}"`
        })
      } else {
        seenSources.add(srcId)
      }
    }

    if (linkedChokepoints.length > 0 && sourceIds.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'blockers',
        location: loc,
        message: 'blockers linking supply_chokepoints require at least 1 primary source_ids citation'
      })
    }
  }

  // Pass 4w: Corporate financials accounting, duration, CIK, FX, off-BS decomposition, and ASC 280 invariants
  const orgCikById = new Map<string, string | null>()
  for (const org of parsed.orgs) {
    if (typeof org.id === 'string') {
      orgCikById.set(org.id, typeof org.sec_cik === 'string' ? org.sec_cik : null)
    }
  }
  const seenCorporatePeriod = new Map<string, string>()
  for (let i = 0; i < parsed.corporate_financials.length; i += 1) {
    const row = parsed.corporate_financials[i]
    if (!row) continue
    const snapshotId = String(row.snapshot_id ?? i)
    const loc = `${loaded.corporate_financials.filePath}#${snapshotId}`
    const orgId = typeof row.org_id === 'string' ? row.org_id : ''
    const secCik = typeof row.sec_cik === 'string' ? row.sec_cik : null
    const fiscalPeriod = typeof row.fiscal_period === 'string' ? row.fiscal_period : ''
    const filingType = typeof row.filing_type === 'string' ? row.filing_type : ''
    const periodKind = typeof row.period_kind === 'string' ? row.period_kind : null
    const startDate = typeof row.period_start_date === 'string' ? row.period_start_date : null
    const endDate = typeof row.period_end_date === 'string' ? row.period_end_date : null
    const filingDate = typeof row.filing_date === 'string' ? row.filing_date : null
    const currency = typeof row.reporting_currency === 'string' ? row.reporting_currency : 'USD'
    const fxRate = typeof row.fx_rate_to_usd === 'number' ? row.fx_rate_to_usd : null
    const capex = typeof row.capex_usd_b === 'number' ? row.capex_usd_b : null
    const ocf = typeof row.operating_cash_flow_usd_b === 'number' ? row.operating_cash_flow_usd_b : null
    const fcf = typeof row.free_cash_flow_usd_b === 'number' ? row.free_cash_flow_usd_b : null
    const offBs =
      typeof row.off_balance_sheet_leases_spv_usd_b === 'number' ? row.off_balance_sheet_leases_spv_usd_b : null
    const uncommenced =
      typeof row.uncommenced_lease_commitments_usd_b === 'number' ? row.uncommenced_lease_commitments_usd_b : null
    const vieRvg =
      typeof row.unconsolidated_vie_rvg_exposure_usd_b === 'number' ? row.unconsolidated_vie_rvg_exposure_usd_b : null
    const totalRev = typeof row.total_revenue_usd_b === 'number' ? row.total_revenue_usd_b : null
    const aiRev = typeof row.ai_attributed_revenue_usd_b === 'number' ? row.ai_attributed_revenue_usd_b : null
    const topCount = typeof row.top_customers_count_disclosed === 'number' ? row.top_customers_count_disclosed : null
    const topShare =
      typeof row.top_customers_revenue_share_pct === 'number' ? row.top_customers_revenue_share_pct : null

    const periodKey = `${orgId}|${fiscalPeriod}|${filingType}`
    const prevSnapshot = seenCorporatePeriod.get(periodKey)
    if (prevSnapshot !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `duplicate corporate_financials tuple (org_id="${orgId}", fiscal_period="${fiscalPeriod}", filing_type="${filingType}") already emitted by "${prevSnapshot}"`
      })
    } else {
      seenCorporatePeriod.set(periodKey, snapshotId)
    }

    if (secCik !== null && orgCikById.has(orgId) && orgCikById.get(orgId) !== secCik) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `sec_cik "${secCik}" does not match orgs.yaml sec_cik "${orgCikById.get(orgId) ?? 'null'}" for "${orgId}"`
      })
    }

    const isAnnualFiling = filingType === '10-K' || filingType === '20-F'
    const isQuarterlyFiling = filingType === '10-Q' || filingType === '6-K'
    if (isAnnualFiling && periodKind !== null && periodKind !== 'annual') {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `filing_type "${filingType}" requires period_kind="annual"; got "${periodKind}"`
      })
    } else if (isAnnualFiling && periodKind === null) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `filing_type "${filingType}" requires non-null period_kind="annual"`
      })
    }
    if (isQuarterlyFiling && periodKind !== 'quarterly') {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `filing_type "${filingType}" requires period_kind="quarterly"; got "${periodKind ?? 'null'}"`
      })
    }

    if (startDate !== null && endDate !== null) {
      const days = diffDaysIso(endDate, startDate)
      if (isAnnualFiling && (days < 340 || days > 380)) {
        errors.push({
          pass: 'policy',
          table: 'corporate_financials',
          location: loc,
          message: `annual filing "${filingType}" period duration ${days}d outside [340, 380]d (${startDate}..${endDate})`
        })
      }
      if (isQuarterlyFiling && (days < 75 || days > 105)) {
        errors.push({
          pass: 'policy',
          table: 'corporate_financials',
          location: loc,
          message: `quarterly filing "${filingType}" period duration ${days}d outside [75, 105]d (${startDate}..${endDate}) — possible YTD/TTM leak`
        })
      }
    }

    if (endDate !== null && filingDate !== null && endDate > filingDate) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `period_end_date (${endDate}) exceeds filing_date (${filingDate})`
      })
    }
    if (endDate !== null && endDate > '2030-12-31') {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `period_end_date (${endDate}) exceeds 2030-12-31 sentinel guard (possible maturity-bucket leak)`
      })
    }

    if (fcf !== null && ocf !== null && capex !== null && Math.abs(fcf - (ocf - capex)) > 0.05) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `FCF (${fcf}) != OCF (${ocf}) - CapEx (${capex}) beyond ±0.05B tolerance`
      })
    }

    if (currency === 'USD' && fxRate !== null && Math.abs(fxRate - 1) > 1e-6) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `USD row must have fx_rate_to_usd=null or 1; got ${fxRate}`
      })
    }
    if ((currency === 'EUR' || currency === 'TWD') && (fxRate === null || fxRate <= 0)) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `non-USD currency "${currency}" requires positive fx_rate_to_usd; got ${String(fxRate)}`
      })
    }

    if (offBs !== null && (uncommenced !== null || vieRvg !== null)) {
      const expected = (uncommenced ?? 0) + (vieRvg ?? 0)
      if (Math.abs(offBs - expected) > 0.05) {
        errors.push({
          pass: 'policy',
          table: 'corporate_financials',
          location: loc,
          message: `off_balance_sheet_leases_spv_usd_b (${offBs}) != uncommenced (${uncommenced ?? 0}) + vie_rvg (${vieRvg ?? 0}) beyond ±0.05B tolerance`
        })
      }
    }

    if (topCount !== null && topCount > 0) {
      const minExpectedShare = topCount * 10 - 0.5
      if (topShare === null || topShare < minExpectedShare || topShare > 100) {
        errors.push({
          pass: 'policy',
          table: 'corporate_financials',
          location: loc,
          message: `ASC 280 violation: top_customers_count_disclosed=${topCount} requires top_customers_revenue_share_pct in [${minExpectedShare}, 100]; got ${String(topShare)}`
        })
      }
    } else if (topCount === 0 && topShare !== null && topShare !== 0) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `ASC 280 violation: top_customers_count_disclosed=0 requires top_customers_revenue_share_pct null or 0; got ${topShare}`
      })
    }

    if (aiRev !== null && totalRev !== null && aiRev > totalRev * 1.001) {
      errors.push({
        pass: 'policy',
        table: 'corporate_financials',
        location: loc,
        message: `ai_attributed_revenue_usd_b (${aiRev}) exceeds total_revenue_usd_b (${totalRev})`
      })
    }
  }

  // Pass 4x: Equity valuations cycle, spread bps, concentration, ADR/split valuation, and CapEx-guidance audit invariants
  const seenEquityKey = new Map<string, string>()
  for (let i = 0; i < parsed.equity_valuations.length; i += 1) {
    const row = parsed.equity_valuations[i]
    if (!row) continue
    const snapshotId = String(row.snapshot_id ?? i)
    const loc = `${loaded.equity_valuations.filePath}#${snapshotId}`
    const scope = typeof row.entity_scope === 'string' ? row.entity_scope : ''
    const orgId = typeof row.org_id === 'string' ? row.org_id : null
    const ticker = typeof row.ticker_or_index === 'string' ? row.ticker_or_index : ''
    const period = typeof row.period === 'string' ? row.period : ''
    const cape = typeof row.shiller_cape === 'number' ? row.shiller_cape : null
    const trCape = typeof row.shiller_tr_cape === 'number' ? row.shiller_tr_cape : null
    const ecy = typeof row.shiller_excess_cape_yield_pct === 'number' ? row.shiller_excess_cape_yield_pct : null
    const hyBps = typeof row.hy_credit_spread_bps === 'number' ? row.hy_credit_spread_bps : null
    const igBps = typeof row.ig_credit_spread_bps === 'number' ? row.ig_credit_spread_bps : null
    const baaBps = typeof row.baa_10y_spread_bps === 'number' ? row.baa_10y_spread_bps : null
    const top10Issuer = typeof row.index_top10_concentration_pct === 'number' ? row.index_top10_concentration_pct : null
    const top10Sec = typeof row.index_top10_securities_pct === 'number' ? row.index_top10_securities_pct : null
    const mcap = typeof row.market_cap_or_valuation_usd_b === 'number' ? row.market_cap_or_valuation_usd_b : null
    const ev = typeof row.enterprise_value_usd_b === 'number' ? row.enterprise_value_usd_b : null
    const reaction1d = typeof row.post_earnings_reaction_pct === 'number' ? row.post_earnings_reaction_pct : null
    const releaseDate = typeof row.earnings_release_date === 'string' ? row.earnings_release_date : null
    const capexDir = typeof row.capex_guidance_direction === 'string' ? row.capex_guidance_direction : 'not_applicable'
    const capexNotes = typeof row.capex_guidance_notes === 'string' ? row.capex_guidance_notes.trim() : ''

    const eqKey = `${scope}|${ticker}|${period}`
    const prevSnapshot = seenEquityKey.get(eqKey)
    if (prevSnapshot !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `duplicate equity_valuations tuple (entity_scope="${scope}", ticker_or_index="${ticker}", period="${period}") already emitted by "${prevSnapshot}"`
      })
    } else {
      seenEquityKey.set(eqKey, snapshotId)
    }

    if (scope === 'public_company') {
      if (orgId === null) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: 'entity_scope="public_company" requires non-null org_id'
        })
      }
      if (!/^\d{4}-Q[1-4]$/.test(period)) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `entity_scope="public_company" requires YYYY-Q[1-4] period; got "${period}"`
        })
      }
      if (mcap !== null && (mcap < 1 || mcap > 10_000)) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `public_company market_cap_or_valuation_usd_b (${mcap}) outside [1, 10000]B sanity guard (check ADR/split factor)`
        })
      }
      if (ev !== null && ev <= 0) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `enterprise_value_usd_b (${ev}) must be > 0`
        })
      }
    } else if (scope === 'market_index') {
      if (orgId !== null) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `entity_scope="market_index" requires org_id=null; got "${orgId}"`
        })
      }
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `entity_scope="market_index" requires YYYY-MM period; got "${period}"`
        })
      }
      if (ticker === 'SP500' && period >= '1881-01' && cape === null) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `SP500 market_index period "${period}" (>= 1881-01) requires non-null shiller_cape`
        })
      }
    }

    if (cape !== null && (cape < 4 || cape > 80)) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `shiller_cape (${cape}) outside [4, 80] historical bounds`
      })
    }
    if (trCape !== null && cape !== null && trCape < cape * 0.95) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `shiller_tr_cape (${trCape}) < 0.95 * shiller_cape (${cape}) — possible column swap`
      })
    }
    if (ecy !== null && (ecy < -10 || ecy > 25)) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `shiller_excess_cape_yield_pct (${ecy}) outside [-10, 25] bounds`
      })
    }

    if (hyBps !== null && (hyBps < 100 || hyBps > 3000)) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `hy_credit_spread_bps (${hyBps}) outside [100, 3000] bps scale guard (check % -> bps conversion)`
      })
    }
    if (igBps !== null && (igBps < 20 || igBps > 1500)) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `ig_credit_spread_bps (${igBps}) outside [20, 1500] bps scale guard`
      })
    }
    if (igBps !== null && hyBps !== null && igBps > hyBps) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `ig_credit_spread_bps (${igBps}) exceeds hy_credit_spread_bps (${hyBps})`
      })
    }
    if (baaBps !== null && (baaBps < 50 || baaBps > 1500)) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `baa_10y_spread_bps (${baaBps}) outside [50, 1500] bps scale guard`
      })
    }

    if (top10Issuer !== null && top10Sec !== null && top10Issuer < top10Sec - 0.05) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `index_top10_concentration_pct (${top10Issuer}) < index_top10_securities_pct (${top10Sec}) beyond 0.05pp tolerance`
      })
    }

    if (reaction1d !== null && Math.abs(reaction1d) > 60) {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `post_earnings_reaction_pct (${reaction1d}) exceeds ±60% sanity guard`
      })
    }
    if (releaseDate !== null && releaseDate > '2030-12-31') {
      errors.push({
        pass: 'policy',
        table: 'equity_valuations',
        location: loc,
        message: `earnings_release_date (${releaseDate}) exceeds 2030-12-31 sentinel guard`
      })
    }
    if (capexDir !== 'not_applicable') {
      if (capexNotes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `capex_guidance_direction="${capexDir}" requires non-null capex_guidance_notes`
        })
      }
      if (releaseDate === null) {
        errors.push({
          pass: 'policy',
          table: 'equity_valuations',
          location: loc,
          message: `capex_guidance_direction="${capexDir}" requires non-null earnings_release_date`
        })
      }
    }
  }

  // Pass 4y: Structured financing deals anti-double-counting, temporal, GAAP-mechanism, SEC provenance, P4.16 credit-chain & P4.17 governance invariants (14 checks)
  const sourceUrlById = new Map<string, string>()
  for (const src of parsed.sources) {
    if (typeof src.source_id === 'string' && typeof src.canonical_url === 'string') {
      sourceUrlById.set(src.source_id, src.canonical_url)
    }
  }
  const SPV_REQUIRED_MECHANISMS = new Set([
    'ASC_810_VIE_non_consolidation',
    'ASC_842_short_operating_lease',
    'ASC_815_credit_derivative_guarantee',
    'residual_value_guarantee'
  ])
  for (let i = 0; i < parsed.structured_financing_deals.length; i += 1) {
    const row = parsed.structured_financing_deals[i]
    if (!row) continue
    const dealId = String(row.deal_id ?? i)
    const loc = `${loaded.structured_financing_deals.filePath}#${dealId}`
    const dealType = typeof row.deal_type === 'string' ? row.deal_type : ''
    const dealStatus = typeof row.deal_status === 'string' ? row.deal_status : 'active'
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : 'E1_DISCLOSED_EXACT'
    const announcedDate = typeof row.announced_date === 'string' ? row.announced_date : ''
    const asOfDate = typeof row.as_of_date === 'string' ? row.as_of_date : null
    const spvName = typeof row.spv_or_vehicle_name === 'string' ? row.spv_or_vehicle_name.trim() : ''
    const secAccession = typeof row.sec_accession_number === 'string' ? row.sec_accession_number : null
    const sourceId = typeof row.source_id === 'string' ? row.source_id : ''
    const flowDir = typeof row.circular_flow_direction === 'string' ? row.circular_flow_direction : 'not_applicable'
    const includeNet = row.include_in_net_off_bs_sum === true
    const mechanisms = Array.isArray(row.gaap_accounting_mechanism)
      ? row.gaap_accounting_mechanism.filter((v): v is string => typeof v === 'string')
      : []
    const counterpartyIds = Array.isArray(row.counterparty_org_ids)
      ? row.counterparty_org_ids.filter((v): v is string => typeof v === 'string')
      : []
    const secondarySrcIds = Array.isArray(row.secondary_source_ids)
      ? row.secondary_source_ids.filter((v): v is string => typeof v === 'string')
      : []
    const ultimateRiskHolders = Array.isArray(row.ultimate_risk_holder_classes)
      ? row.ultimate_risk_holder_classes.filter((v): v is string => typeof v === 'string')
      : []
    const covenantNotes =
      typeof row.covenant_and_redemption_notes === 'string' ? row.covenant_and_redemption_notes.trim() : ''
    const liquidityMismatch =
      typeof row.liquidity_mismatch_severity === 'string' ? row.liquidity_mismatch_severity : 'not_applicable'
    const contagionAnalog =
      typeof row.contagion_analog_classification === 'string' ? row.contagion_analog_classification : 'not_applicable'
    const govWorkaround =
      typeof row.governance_workaround_type === 'string' ? row.governance_workaround_type : 'not_applicable'
    const goodwillB = typeof row.goodwill_recognized_usd_b === 'number' ? row.goodwill_recognized_usd_b : null
    const hsrFlag = typeof row.hsr_notified_flag === 'string' ? row.hsr_notified_flag : 'not_applicable'
    const insiderRetPct = typeof row.insider_retention_pct === 'number' ? row.insider_retention_pct : null
    const regReviewStatus =
      typeof row.regulatory_review_status === 'string' ? row.regulatory_review_status : 'not_applicable'
    const principalB = typeof row.principal_or_commitment_usd_b === 'number' ? row.principal_or_commitment_usd_b : 0

    for (const [fieldName, values] of [
      ['gaap_accounting_mechanism', mechanisms],
      ['counterparty_org_ids', counterpartyIds],
      ['secondary_source_ids', secondarySrcIds],
      ['ultimate_risk_holder_classes', ultimateRiskHolders]
    ] as const) {
      const seen = new Set<string>()
      for (const val of values) {
        if (seen.has(val)) {
          errors.push({
            pass: 'policy',
            table: 'structured_financing_deals',
            location: loc,
            message: `duplicate ${fieldName} entry "${val}"`
          })
        } else {
          seen.add(val)
        }
      }
    }

    if (asOfDate !== null && announcedDate.length > 0 && asOfDate < announcedDate) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loc,
        message: `as_of_date (${asOfDate}) precedes announced_date (${announcedDate})`
      })
    }

    if (dealStatus === 'historical_benchmark' && includeNet) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loc,
        message: 'deal_status="historical_benchmark" must set include_in_net_off_bs_sum=false'
      })
    }

    if (dealType === 'off_balance_sheet_spv') {
      if (spvName.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="off_balance_sheet_spv" requires non-null spv_or_vehicle_name'
        })
      }
      if (!mechanisms.some((m) => SPV_REQUIRED_MECHANISMS.has(m))) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'deal_type="off_balance_sheet_spv" requires at least one of ASC_810_VIE_non_consolidation, ASC_842_short_operating_lease, ASC_815_credit_derivative_guarantee, or residual_value_guarantee'
        })
      }
    }

    if (dealType === 'depreciation_life_extension') {
      if (!mechanisms.includes('useful_life_extension') && !mechanisms.includes('useful_life_shortening_reversal')) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'deal_type="depreciation_life_extension" requires useful_life_extension or useful_life_shortening_reversal in gaap_accounting_mechanism'
        })
      }
      if (includeNet) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="depreciation_life_extension" must set include_in_net_off_bs_sum=false'
        })
      }
    }

    if (dealType === 'circular_equity_compute_loop' || dealType === 'vendor_lease_backstop') {
      if (flowDir === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires circular_flow_direction != "not_applicable"`
        })
      }
      if (counterpartyIds.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires at least 1 counterparty_org_ids entry`
        })
      }
    }

    if (evidenceTier === 'E1_DISCLOSED_EXACT' && dealStatus !== 'historical_benchmark') {
      if (asOfDate === null) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'evidence_tier="E1_DISCLOSED_EXACT" on non-historical deal requires non-null as_of_date'
        })
      }
      const srcUrl = sourceUrlById.get(sourceId) ?? ''
      if (srcUrl.includes('sec.gov/Archives/edgar/data/') && secAccession === null) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'evidence_tier="E1_DISCLOSED_EXACT" linked to SEC EDGAR filing requires non-null sec_accession_number'
        })
      }
    }

    if (dealType === 'insurer_pension_credit_channel' && includeNet) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loc,
        message: 'deal_type="insurer_pension_credit_channel" must set include_in_net_off_bs_sum=false'
      })
    }

    if (dealType === 'private_credit_dc_financing' || dealType === 'insurer_pension_credit_channel') {
      if (ultimateRiskHolders.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires at least 1 ultimate_risk_holder_classes entry`
        })
      }
      if (liquidityMismatch === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires liquidity_mismatch_severity != "not_applicable"`
        })
      }
      if (contagionAnalog === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires contagion_analog_classification != "not_applicable"`
        })
      }
      if (covenantNotes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `deal_type="${dealType}" requires non-null covenant_and_redemption_notes`
        })
      }
    }

    if (contagionAnalog === 'historical_2008_benchmark') {
      if (dealStatus !== 'historical_benchmark') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'contagion_analog_classification="historical_2008_benchmark" requires deal_status="historical_benchmark"'
        })
      }
      if (includeNet) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'contagion_analog_classification="historical_2008_benchmark" must set include_in_net_off_bs_sum=false'
        })
      }
    }

    // #12 (Governance Anti-Double-Counting)
    if (
      (dealType === 'reverse_acquihire_license_hire' || dealType === 'secondary_tender_or_insider_liquidity') &&
      includeNet
    ) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loc,
        message: `deal_type="${dealType}" must set include_in_net_off_bs_sum=false`
      })
    }

    // #13 (Reverse-Acquihire Completeness & Goodwill Bound)
    if (dealType === 'reverse_acquihire_license_hire') {
      if (govWorkaround === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="reverse_acquihire_license_hire" requires governance_workaround_type != "not_applicable"'
        })
      }
      if (hsrFlag === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="reverse_acquihire_license_hire" requires hsr_notified_flag != "not_applicable"'
        })
      }
      if (regReviewStatus === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="reverse_acquihire_license_hire" requires regulatory_review_status != "not_applicable"'
        })
      }
      if (counterpartyIds.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: 'deal_type="reverse_acquihire_license_hire" requires at least 1 counterparty_org_ids entry'
        })
      }
      if (goodwillB !== null && goodwillB > principalB + 0.01) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message: `goodwill_recognized_usd_b (${goodwillB}) exceeds principal_or_commitment_usd_b (${principalB}) + 0.01`
        })
      }
    }

    // #14 (Insider-Liquidity Completeness & Retention Denominator)
    if (dealType === 'secondary_tender_or_insider_liquidity') {
      if (govWorkaround === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'deal_type="secondary_tender_or_insider_liquidity" requires governance_workaround_type != "not_applicable"'
        })
      }
      if (govWorkaround === 'form4_10b5_1_executive_sale' && insiderRetPct === null) {
        errors.push({
          pass: 'policy',
          table: 'structured_financing_deals',
          location: loc,
          message:
            'governance_workaround_type="form4_10b5_1_executive_sale" requires non-null insider_retention_pct (DEF 14A denominator)'
        })
      }
    }
  }

  // Pass 4z: GPU spot-rental & secondary-hardware invariants (mutual isolation, bounds, quartiles, RunPod sentinel, uniqueness, launch dates)
  const GPU_RENTAL_TIERS = new Set([
    'on_demand',
    'spot_interruptible',
    'community_p2p',
    'reserved_1y',
    'reserved_cluster',
    'market_index_blended',
    'market_index_neocloud'
  ])
  const GPU_SECONDARY_TIERS = new Set(['resale_secondary_card', 'resale_secondary_server', 'msrp_new_chip'])
  const GPU_LAUNCH_FLOORS: Readonly<Record<string, string>> = {
    A100: '2020-05-01',
    H100: '2022-09-01',
    GH200: '2023-08-01',
    MI300X: '2023-12-01',
    H200: '2024-01-01',
    B200: '2024-09-01',
    GB200: '2024-09-01',
    B300: '2025-03-01',
    GB300: '2025-03-01'
  }
  const seenGpuKey = new Map<string, string>()
  for (let i = 0; i < parsed.pricing_perf.length; i += 1) {
    const row = parsed.pricing_perf[i]
    if (!row) continue
    const pricingKind = typeof row.pricing_kind === 'string' ? row.pricing_kind : 'llm_api_token'
    if (pricingKind === 'llm_api_token') continue
    const pointId = String(row.point_id ?? i)
    const loc = `${loaded.pricing_perf.filePath}#${pointId}`
    const providerHost = typeof row.provider_host === 'string' ? row.provider_host : ''
    const observedAt = typeof row.observed_at === 'string' ? row.observed_at : ''
    const gpuGen = typeof row.gpu_generation === 'string' ? row.gpu_generation : null
    const gpuForm = typeof row.gpu_form_factor === 'string' ? row.gpu_form_factor : ''
    const pricingTier = typeof row.pricing_tier === 'string' ? row.pricing_tier : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null
    const hourlyUsd = typeof row.gpu_hourly_usd === 'number' ? row.gpu_hourly_usd : null
    const p25Usd = typeof row.gpu_hourly_p25_usd === 'number' ? row.gpu_hourly_p25_usd : null
    const minUsd = typeof row.gpu_hourly_min_usd === 'number' ? row.gpu_hourly_min_usd : null
    const secondaryUsd = typeof row.gpu_secondary_price_usd === 'number' ? row.gpu_secondary_price_usd : null
    const sampleN = typeof row.gpu_sample_size_n === 'number' ? row.gpu_sample_size_n : null

    // 1. Mutual isolation from LLM token fields + required metadata
    if (
      (row.model_id !== null && row.model_id !== undefined) ||
      (row.price_input_per_m_usd !== null && row.price_input_per_m_usd !== undefined) ||
      (row.price_output_per_m_usd !== null && row.price_output_per_m_usd !== undefined) ||
      (row.price_cached_input_per_m_usd !== null && row.price_cached_input_per_m_usd !== undefined) ||
      (row.blended_3to1_usd !== null && row.blended_3to1_usd !== undefined)
    ) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `pricing_kind="${pricingKind}" must keep model_id and all LLM token price fields null`
      })
    }
    if (!gpuGen || !pricingTier || !evidenceTier) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `pricing_kind="${pricingKind}" requires non-null gpu_generation, pricing_tier, and evidence_tier`
      })
    }

    // 2. Rental vs. secondary-hardware mutual exclusivity & bounds
    if (pricingKind === 'gpu_cloud_rental') {
      if (hourlyUsd === null || hourlyUsd <= 0 || hourlyUsd > 100) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_cloud_rental requires gpu_hourly_usd in (0, 100]; got ${String(hourlyUsd)}`
        })
      }
      if (secondaryUsd !== null) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_cloud_rental must keep gpu_secondary_price_usd null; got ${secondaryUsd}`
        })
      }
      if (pricingTier && !GPU_RENTAL_TIERS.has(pricingTier)) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_cloud_rental invalid pricing_tier "${pricingTier}"`
        })
      }
    } else if (pricingKind === 'gpu_secondary_hardware') {
      if (secondaryUsd === null || secondaryUsd < 500 || secondaryUsd > 250_000) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_secondary_hardware requires gpu_secondary_price_usd in [500, 250000]; got ${String(secondaryUsd)}`
        })
      }
      if (hourlyUsd !== null) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_secondary_hardware must keep gpu_hourly_usd null; got ${hourlyUsd}`
        })
      }
      if (pricingTier && !GPU_SECONDARY_TIERS.has(pricingTier)) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_secondary_hardware invalid pricing_tier "${pricingTier}"`
        })
      }
    }

    // 3. Quartile / floor ordering
    if (p25Usd !== null && hourlyUsd !== null && p25Usd > hourlyUsd + 0.001) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `gpu_hourly_p25_usd (${p25Usd}) exceeds gpu_hourly_usd (${hourlyUsd})`
      })
    }
    if (minUsd !== null) {
      const upper = p25Usd ?? hourlyUsd
      if (upper !== null && minUsd > upper + 0.001) {
        errors.push({
          pass: 'policy',
          table: 'pricing_perf',
          location: loc,
          message: `gpu_hourly_min_usd (${minUsd}) exceeds upper bound (${upper})`
        })
      }
    }

    // 4. RunPod sentinel floor (blocks leaked $0.50 unavailable-SKU placeholders)
    if (providerHost.startsWith('runpod') && hourlyUsd !== null && hourlyUsd < 0.75) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `RunPod sentinel guard: provider_host="${providerHost}" gpu_hourly_usd (${hourlyUsd}) < $0.75`
      })
    }

    // 5. Composite uniqueness
    const gpuKey = `${pricingKind}|${providerHost}|${gpuGen ?? ''}|${gpuForm}|${pricingTier ?? ''}|${observedAt}`
    const prevPoint = seenGpuKey.get(gpuKey)
    if (prevPoint !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `duplicate GPU pricing_perf tuple (${gpuKey}) already emitted by "${prevPoint}"`
      })
    } else {
      seenGpuKey.set(gpuKey, pointId)
    }

    // 6. Architecture commercial-launch temporal guard
    const launchFloor = gpuGen ? GPU_LAUNCH_FLOORS[gpuGen] : undefined
    if (launchFloor && observedAt.length > 0 && observedAt < launchFloor) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `observed_at (${observedAt}) precedes ${gpuGen} commercial-launch floor (${launchFloor})`
      })
    }

    // 7. Sample size floor
    if (sampleN !== null && sampleN < 1) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loc,
        message: `gpu_sample_size_n (${sampleN}) must be >= 1`
      })
    }
  }

  // Pass 4aa: Macro, energy-grid & FRED/BLS/Census/NYFed series invariants (uniqueness, canonical units, bounds, period granularity, YTD/forecast isolation, required metadata)
  const seenMacroKey = new Map<string, string>()
  const ENERGY_GRID_PROVIDERS = new Set(['lbnl-queued-up', 'iea-eia-energy'])
  const FRED_BLS_PROVIDERS = new Set(['fred-bls'])
  const RING2B_LABOR_PROVIDERS = new Set(['ilostat', 'eurostat-labor', 'labor-unemployment-comparative'])
  const PRICE_METRICS = new Set([
    'industrial_electricity_price',
    'commercial_electricity_price',
    'residential_electricity_price'
  ])
  const PCT_METRICS = new Set(['datacenter_electricity_share_pct', 'grid_queue_completion_rate_pct'])
  const LABOR_PCT_METRICS = new Set([
    'unemployment_rate_u3_pct',
    'unemployment_rate_u6_pct',
    'prime_age_epop_pct',
    'recent_grad_underemployment_pct',
    'jolts_hires_rate_pct',
    'entry_level_hiring_share'
  ])
  const EMPLOYMENT_K_METRICS = new Set([
    'white_collar_employment_k',
    'manufacturing_employment_k',
    'warehousing_employment_k'
  ])
  const WAGE_UNITS = new Set(['usd_per_hour', 'real_usd_per_hour_2022', 'usd_annual_real', 'index_2022_100'])
  const COMPARATIVE_WAGE_METRICS = new Set(['manufacturing_wage', 'warehousing_wage', 'economy_average_wage'])
  const COMPARATIVE_WAGE_UNITS = new Set([
    'usd_per_hour',
    'eur_per_hour',
    'usd_per_month',
    'usd_ppp_per_month',
    'usd_annual_real',
    'usd_annual_ppp'
  ])
  const TWH_METRICS = new Set(['electricity_retail_sales_twh', 'datacenter_electricity_twh'])
  const GRANULARITY_REGEX: Readonly<Record<string, RegExp>> = {
    annual: /^\d{4}$/,
    quarterly: /^\d{4}-Q[1-4]$/,
    monthly: /^\d{4}-(0[1-9]|1[0-2])$/,
    ytd: /^\d{4}-YTD(0[1-9]|1[0-2])$/,
    multi_year_cohort: /^\d{4}-\d{4}$/
  }
  for (let i = 0; i < parsed.macro_labor_series.length; i += 1) {
    const row = parsed.macro_labor_series[i]
    if (!row) continue
    const obsId = String(row.obs_id ?? i)
    const loc = `${loaded.macro_labor_series.filePath}#${obsId}`
    const providerId = typeof row.provider_id === 'string' ? row.provider_id : ''
    const seriesId = typeof row.series_id === 'string' ? row.series_id : ''
    const countryIso2 = typeof row.country_iso2 === 'string' ? row.country_iso2 : ''
    const regionOrSegment = typeof row.region_or_segment === 'string' ? row.region_or_segment : null
    const metricName = typeof row.metric_name === 'string' ? row.metric_name : ''
    const period = typeof row.period === 'string' ? row.period : ''
    const value = typeof row.value === 'number' ? row.value : Number.NaN
    const unit = typeof row.unit === 'string' ? row.unit : ''
    const obsKind = typeof row.observation_kind === 'string' ? row.observation_kind : null
    const granularity = typeof row.period_granularity === 'string' ? row.period_granularity : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null

    // 1. Composite uniqueness
    const macroKey = `${providerId}|${seriesId}|${countryIso2}|${regionOrSegment ?? ''}|${metricName}|${period}|${obsKind ?? ''}`
    const prevObs = seenMacroKey.get(macroKey)
    if (prevObs !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'macro_labor_series',
        location: loc,
        message: `duplicate macro_labor_series tuple (${macroKey}) already emitted by "${prevObs}"`
      })
    } else {
      seenMacroKey.set(macroKey, obsId)
    }

    // 2. Canonical unit enforcement & 3. Physical/economic domain bounds
    if (PRICE_METRICS.has(metricName)) {
      if (unit !== 'cents_per_kwh' && unit !== 'usd_per_mwh') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit "cents_per_kwh" or "usd_per_mwh"; got "${unit}"`
        })
      } else if (unit === 'cents_per_kwh' && (!Number.isFinite(value) || value <= 0 || value > 100)) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" (cents_per_kwh) value ${value} outside (0, 100]`
        })
      } else if (unit === 'usd_per_mwh' && (!Number.isFinite(value) || value <= 0 || value > 1000)) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" (usd_per_mwh) value ${value} outside (0, 1000]`
        })
      }
    } else if (metricName === 'grid_interconnection_queue_years') {
      if (unit !== 'years') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "grid_interconnection_queue_years" requires unit "years"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0.1 || value > 20) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "grid_interconnection_queue_years" value ${value} outside [0.1, 20]`
        })
      }
    } else if (PCT_METRICS.has(metricName)) {
      if (unit !== 'percent') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit "percent"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" value ${value} outside [0, 100]`
        })
      }
    } else if (TWH_METRICS.has(metricName)) {
      if (unit !== 'twh') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit "twh"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" value ${value} must be >= 0`
        })
      }
    } else if (metricName === 'grid_queue_active_gw') {
      if (unit !== 'gw') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "grid_queue_active_gw" requires unit "gw"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "grid_queue_active_gw" value ${value} must be >= 0`
        })
      }
    } else if (metricName === 'ict_capex_pct_gdp') {
      if (unit !== 'percent') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "ict_capex_pct_gdp" requires unit "percent"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value <= 0 || value > 50) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "ict_capex_pct_gdp" value ${value} outside (0, 50]`
        })
      }
    } else if (metricName === 'ict_capex_usd_b') {
      if (unit !== 'usd_billions_saar') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "ict_capex_usd_b" requires unit "usd_billions_saar"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "ict_capex_usd_b" value ${value} must be >= 0`
        })
      }
    } else if (metricName === 'labor_share_gdp') {
      if (unit === 'percent') {
        if (!Number.isFinite(value) || value <= 10 || value > 95) {
          errors.push({
            pass: 'policy',
            table: 'macro_labor_series',
            location: loc,
            message: `metric "labor_share_gdp" (percent) value ${value} outside (10, 95]`
          })
        }
      } else if (unit === 'index_2017_100') {
        if (!Number.isFinite(value) || value <= 40 || value > 200) {
          errors.push({
            pass: 'policy',
            table: 'macro_labor_series',
            location: loc,
            message: `metric "labor_share_gdp" (index_2017_100) value ${value} outside (40, 200]`
          })
        }
      } else {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "labor_share_gdp" requires unit "percent" or "index_2017_100"; got "${unit}"`
        })
      }
    } else if (EMPLOYMENT_K_METRICS.has(metricName)) {
      if (unit !== 'thousands') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit "thousands"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value <= 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" value ${value} must be > 0`
        })
      }
    } else if (metricName === 'white_collar_wage_index') {
      if (!WAGE_UNITS.has(unit)) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "white_collar_wage_index" requires unit in {usd_per_hour, real_usd_per_hour_2022, usd_annual_real, index_2022_100}; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value <= 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "white_collar_wage_index" value ${value} must be > 0`
        })
      }
    } else if (COMPARATIVE_WAGE_METRICS.has(metricName)) {
      if (!COMPARATIVE_WAGE_UNITS.has(unit)) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit in {usd_per_hour, eur_per_hour, usd_per_month, usd_ppp_per_month, usd_annual_real, usd_annual_ppp}; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value <= 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" value ${value} must be > 0`
        })
      }
    } else if (metricName === 'industrial_robot_density_per_10k') {
      if (unit !== 'robots_per_10k_workers') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "industrial_robot_density_per_10k" requires unit "robots_per_10k_workers"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0 || value > 5000) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "industrial_robot_density_per_10k" value ${value} outside [0, 5000]`
        })
      }
    } else if (LABOR_PCT_METRICS.has(metricName)) {
      if (unit !== 'percent') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" requires unit "percent"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "${metricName}" value ${value} outside [0, 100]`
        })
      }
    } else if (metricName === 'job_postings_index') {
      if (unit !== 'index_feb2020_100') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "job_postings_index" requires unit "index_feb2020_100"; got "${unit}"`
        })
      }
      if (!Number.isFinite(value) || value <= 0 || value > 1000) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `metric "job_postings_index" value ${value} outside (0, 1000]`
        })
      }
    }

    // 4. Period vs period_granularity regex alignment
    if (granularity !== null) {
      const pattern = GRANULARITY_REGEX[granularity]
      if (pattern && !pattern.test(period)) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `period "${period}" does not match period_granularity "${granularity}" format (${pattern.source})`
        })
      }
    }

    // 5. Forecast & YTD isolation
    if (granularity === 'ytd' && obsKind === 'actual_final') {
      errors.push({
        pass: 'policy',
        table: 'macro_labor_series',
        location: loc,
        message: `period_granularity="ytd" forbids observation_kind="actual_final" (period="${period}")`
      })
    }
    if (obsKind === 'actual_final' || obsKind === 'actual_preliminary' || obsKind === 'estimate') {
      const startYear = Number.parseInt(period.slice(0, 4), 10)
      if (!Number.isFinite(startYear) || startYear > 2026) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `observation_kind="${obsKind}" start year (${period.slice(0, 4)}) exceeds 2026 temporal ceiling`
        })
      }
    }

    // 5b. ILO-modelled / World Bank ILO-modelled epistemic isolation
    if (seriesId.startsWith('ILO_MODEL_') || seriesId.startsWith('WB_ILO_')) {
      if (obsKind !== 'estimate' && obsKind !== 'projection_base') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `modelled series "${seriesId}" requires observation_kind in {estimate, projection_base}; got "${String(obsKind)}"`
        })
      }
      if (evidenceTier !== 'E5_STRUCTURAL_ESTIMATE') {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `modelled series "${seriesId}" requires evidence_tier="E5_STRUCTURAL_ESTIMATE"; got "${String(evidenceTier)}"`
        })
      }
    }

    // 6. Required region_or_segment on energy-grid providers
    if (ENERGY_GRID_PROVIDERS.has(providerId) && (regionOrSegment === null || regionOrSegment.trim().length === 0)) {
      errors.push({
        pass: 'policy',
        table: 'macro_labor_series',
        location: loc,
        message: `energy-grid provider "${providerId}" requires non-null region_or_segment`
      })
    }

    // 7. Required metadata fields on fred-bls and Ring 2B labor provider rows
    if (FRED_BLS_PROVIDERS.has(providerId) || RING2B_LABOR_PROVIDERS.has(providerId)) {
      if (regionOrSegment === null || regionOrSegment.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `provider "${providerId}" requires non-null region_or_segment`
        })
      }
      if (obsKind === null) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `provider "${providerId}" requires non-null observation_kind`
        })
      }
      if (granularity === null) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `provider "${providerId}" requires non-null period_granularity`
        })
      }
      if (evidenceTier === null) {
        errors.push({
          pass: 'policy',
          table: 'macro_labor_series',
          location: loc,
          message: `provider "${providerId}" requires non-null evidence_tier`
        })
      }
    }
  }

  // Pass 4ab: Historical tech-bubble cliometrics bounds, chronology, ongoing-vs-completed & provenance invariants
  for (let i = 0; i < parsed.historical_bubbles.length; i += 1) {
    const row = parsed.historical_bubbles[i]
    if (!row) continue
    const id = String(row.id)
    const loc = `${loaded.historical_bubbles.spec.filePath}[${i}] (${id})`
    const eraStart = Number(row.era_start_year)
    const peakYear = row.peak_year !== null && row.peak_year !== undefined ? Number(row.peak_year) : null
    const troughYear = row.trough_year !== null && row.trough_year !== undefined ? Number(row.trough_year) : null
    const capexLow =
      row.peak_capex_pct_gdp_low !== null && row.peak_capex_pct_gdp_low !== undefined
        ? Number(row.peak_capex_pct_gdp_low)
        : null
    const capexHigh =
      row.peak_capex_pct_gdp_high !== null && row.peak_capex_pct_gdp_high !== undefined
        ? Number(row.peak_capex_pct_gdp_high)
        : null
    const lifeMid =
      row.asset_useful_life_years !== null && row.asset_useful_life_years !== undefined
        ? Number(row.asset_useful_life_years)
        : null
    const lifeLow =
      row.asset_useful_life_years_low !== null && row.asset_useful_life_years_low !== undefined
        ? Number(row.asset_useful_life_years_low)
        : null
    const lifeHigh =
      row.asset_useful_life_years_high !== null && row.asset_useful_life_years_high !== undefined
        ? Number(row.asset_useful_life_years_high)
        : null
    const eqDd =
      row.equity_drawdown_pct !== null && row.equity_drawdown_pct !== undefined ? Number(row.equity_drawdown_pct) : null
    const broadDd =
      row.broad_market_drawdown_pct !== null && row.broad_market_drawdown_pct !== undefined
        ? Number(row.broad_market_drawdown_pct)
        : null
    const prodLag =
      row.buildout_to_productivity_lag_years !== null && row.buildout_to_productivity_lag_years !== undefined
        ? Number(row.buildout_to_productivity_lag_years)
        : null
    const patienceQ =
      row.investor_patience_quarters !== null && row.investor_patience_quarters !== undefined
        ? Number(row.investor_patience_quarters)
        : null
    const peakCape =
      row.peak_shiller_cape !== null && row.peak_shiller_cape !== undefined ? Number(row.peak_shiller_cape) : null
    const troughCape =
      row.trough_shiller_cape !== null && row.trough_shiller_cape !== undefined ? Number(row.trough_shiller_cape) : null
    const severity = String(row.debt_default_severity)
    const longWaveId = row.linked_long_wave_id
    const sourceIds = Array.isArray(row.source_ids) ? (row.source_ids as string[]) : []

    if (capexLow !== null && capexHigh !== null && capexLow > capexHigh) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `peak_capex_pct_gdp_low (${capexLow}) exceeds peak_capex_pct_gdp_high (${capexHigh})`
      })
    }
    if (lifeLow !== null && lifeHigh !== null && lifeLow > lifeHigh) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `asset_useful_life_years_low (${lifeLow}) exceeds asset_useful_life_years_high (${lifeHigh})`
      })
    }
    if (lifeMid !== null && lifeLow !== null && lifeMid < lifeLow) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `asset_useful_life_years (${lifeMid}) is below asset_useful_life_years_low (${lifeLow})`
      })
    }
    if (lifeMid !== null && lifeHigh !== null && lifeMid > lifeHigh) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `asset_useful_life_years (${lifeMid}) exceeds asset_useful_life_years_high (${lifeHigh})`
      })
    }
    if (peakYear !== null && eraStart > peakYear) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `era_start_year (${eraStart}) exceeds peak_year (${peakYear})`
      })
    }
    if (peakYear !== null && troughYear !== null && peakYear > troughYear) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `peak_year (${peakYear}) exceeds trough_year (${troughYear})`
      })
    }
    if (severity === 'ongoing') {
      const nonNullFields: string[] = []
      if (peakYear !== null) nonNullFields.push('peak_year')
      if (troughYear !== null) nonNullFields.push('trough_year')
      if (eqDd !== null) nonNullFields.push('equity_drawdown_pct')
      if (broadDd !== null) nonNullFields.push('broad_market_drawdown_pct')
      if (prodLag !== null) nonNullFields.push('buildout_to_productivity_lag_years')
      if (patienceQ !== null) nonNullFields.push('investor_patience_quarters')
      if (nonNullFields.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'historical_bubbles',
          location: loc,
          message: `ongoing bubble cycle must keep right-censored fields null; found non-null: ${nonNullFields.join(', ')}`
        })
      }
    } else {
      const missingFields: string[] = []
      if (peakYear === null) missingFields.push('peak_year')
      if (troughYear === null) missingFields.push('trough_year')
      if (eqDd === null) missingFields.push('equity_drawdown_pct')
      if (prodLag === null) missingFields.push('buildout_to_productivity_lag_years')
      if (patienceQ === null) missingFields.push('investor_patience_quarters')
      if (missingFields.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'historical_bubbles',
          location: loc,
          message: `completed bubble cycle (debt_default_severity="${severity}") requires non-null: ${missingFields.join(', ')}`
        })
      }
    }
    if (peakCape !== null && troughCape !== null && troughCape >= peakCape) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: `trough_shiller_cape (${troughCape}) must be strictly below peak_shiller_cape (${peakCape})`
      })
    }
    if (longWaveId === null || longWaveId === undefined || String(longWaveId).trim().length === 0) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: 'historical_bubbles requires non-null linked_long_wave_id'
      })
    }
    if (sourceIds.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'historical_bubbles',
        location: loc,
        message: 'historical_bubbles requires at least one source_id citation'
      })
    }
    const seenSources = new Set<string>()
    for (const sid of sourceIds) {
      if (seenSources.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'historical_bubbles',
          location: loc,
          message: `duplicate source_id "${sid}" in historical_bubbles.source_ids`
        })
      }
      seenSources.add(sid)
    }
  }

  // Pass 4ac: Ecological ground-truth registry invariants (CI pairing/containment, controlled-effect exclusivity,
  // 5-tier scientific discovery novelty & verification completeness, non-legacy metadata, chronology)
  for (let i = 0; i < parsed.real_world_rcts.length; i += 1) {
    const row = parsed.real_world_rcts[i]
    if (!row) continue
    const studyId = String(row.study_id ?? i)
    const loc = `${loaded.real_world_rcts.filePath}#${studyId}`
    const studyType = typeof row.study_type === 'string' ? row.study_type : ''
    const measured = typeof row.measured_effect_pct === 'number' ? row.measured_effect_pct : null
    const ciLow = typeof row.ci_low === 'number' ? row.ci_low : null
    const ciHigh = typeof row.ci_high === 'number' ? row.ci_high : null
    const publishedAt = typeof row.published_at === 'string' ? row.published_at : ''
    const studyDesign = typeof row.study_design === 'string' ? row.study_design : null
    const domainPillar = typeof row.domain_pillar === 'string' ? row.domain_pillar : null
    const noveltyTier = typeof row.novelty_tier === 'string' ? row.novelty_tier : null
    const controlBaseline = typeof row.control_baseline === 'string' ? row.control_baseline : null
    const outcomeMetric = typeof row.outcome_metric === 'string' ? row.outcome_metric : null
    const toolEvaluated = typeof row.tool_or_model_evaluated === 'string' ? row.tool_or_model_evaluated : null
    const verifiedStatus =
      typeof row.physical_or_clinical_verified === 'string' ? row.physical_or_clinical_verified : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null

    if ((ciLow !== null) !== (ciHigh !== null)) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loc,
        message: `unpaired confidence interval bounds (ci_low=${String(ciLow)}, ci_high=${String(ciHigh)})`
      })
    } else if (ciLow !== null && ciHigh !== null) {
      if (ciLow > ciHigh) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `inverted confidence interval: ci_low (${ciLow}) exceeds ci_high (${ciHigh})`
        })
      } else if (measured !== null && (measured < ciLow - 0.05 || measured > ciHigh + 0.05)) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `measured_effect_pct (${measured}) lies outside confidence interval [${ciLow}, ${ciHigh}]`
        })
      }
    }

    if (controlBaseline === 'observational_no_control' && (measured !== null || ciLow !== null || ciHigh !== null)) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loc,
        message:
          'observational_no_control study must set measured_effect_pct, ci_low, and ci_high to null (controlled-effect exclusivity)'
      })
    }

    if (studyType === 'verified_scientific_discovery') {
      if (noveltyTier === null || noveltyTier === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: 'verified_scientific_discovery requires non-null novelty_tier (not "not_applicable")'
        })
      }
      if (verifiedStatus === null || verifiedStatus === 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message:
            'verified_scientific_discovery requires non-null physical_or_clinical_verified (not "not_applicable")'
        })
      }
    } else if (noveltyTier !== null && noveltyTier !== 'not_applicable') {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loc,
        message: `non-discovery study_type "${studyType}" must set novelty_tier to null or "not_applicable" (got "${noveltyTier}")`
      })
    }

    if (!studyId.startsWith('study-metr-')) {
      const missing: string[] = []
      if (studyDesign === null) missing.push('study_design')
      if (domainPillar === null) missing.push('domain_pillar')
      if (controlBaseline === null) missing.push('control_baseline')
      if (outcomeMetric === null) missing.push('outcome_metric')
      if (toolEvaluated === null) missing.push('tool_or_model_evaluated')
      if (evidenceTier === null) missing.push('evidence_tier')
      if (missing.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `non-legacy real_world_rcts row requires non-null: ${missing.join(', ')}`
        })
      }
    }

    if (publishedAt < '2017-01-01') {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loc,
        message: `published_at ("${publishedAt}") predates Transformer epoch floor 2017-01-01`
      })
    }
  }

  // Pass 4ad: Lab-claim & anti-hype audit ledger invariants (model existence across models ∪ models_tier2,
  // hype_delta arithmetic parity, resolved-claim grounding/chronology, non-legacy completeness, Transformer epoch
  // floor, pending anchor guard — preserving untouched legacy claim-tesla-optimus-20k-week)
  const resolvedClaimStatuses = new Set(['verified', 'partially_verified', 'inflated_or_cherrypicked', 'falsified'])
  for (let i = 0; i < parsed.claim_audits.length; i += 1) {
    const row = parsed.claim_audits[i]
    if (!row) continue
    const claimId = String(row.claim_id ?? i)
    const loc = `${loaded.claim_audits.filePath}#${claimId}`
    const isLegacyTesla = claimId === 'claim-tesla-optimus-20k-week'
    const publishedAt = typeof row.published_at === 'string' ? row.published_at : ''
    const targetDate = typeof row.target_date === 'string' ? row.target_date : null
    const selfVal = typeof row.self_reported_value === 'number' ? row.self_reported_value : null
    const indVal = typeof row.independent_value === 'number' ? row.independent_value : null
    const hypeDelta = typeof row.hype_delta === 'number' ? row.hype_delta : null
    const status = typeof row.verification_status === 'string' ? row.verification_status : ''
    const caveats = Array.isArray(row.methodology_caveats) ? row.methodology_caveats : []
    const auditDimension = typeof row.audit_dimension === 'string' ? row.audit_dimension : null
    const metricUnit = typeof row.metric_unit === 'string' ? row.metric_unit : null
    const linkedModelId = typeof row.linked_model_id === 'string' ? row.linked_model_id : null
    const indSourceId = typeof row.independent_source_id === 'string' ? row.independent_source_id : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null
    const resolutionAt = typeof row.resolution_evaluated_at === 'string' ? row.resolution_evaluated_at : null
    const counterEvidence = typeof row.counter_evidence_summary === 'string' ? row.counter_evidence_summary : null

    if (linkedModelId !== null && !allModelIds.has(linkedModelId)) {
      errors.push({
        pass: 'policy',
        table: 'claim_audits',
        location: loc,
        message: `linked_model_id "${linkedModelId}" does not exist in models or models_tier2`
      })
    }

    if (selfVal !== null && indVal !== null && hypeDelta !== null) {
      const expected = selfVal - indVal
      if (Math.abs(hypeDelta - expected) > 0.05) {
        errors.push({
          pass: 'policy',
          table: 'claim_audits',
          location: loc,
          message: `hype_delta (${hypeDelta}) deviates from self_reported_value - independent_value (${expected.toFixed(4)}) by > 0.05`
        })
      }
    }

    if (resolvedClaimStatuses.has(status)) {
      if (caveats.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'claim_audits',
          location: loc,
          message: `resolved claim (${status}) requires methodology_caveats.length >= 1`
        })
      }
      if (!isLegacyTesla) {
        if (indSourceId === null) {
          errors.push({
            pass: 'policy',
            table: 'claim_audits',
            location: loc,
            message: `resolved non-legacy claim (${status}) requires non-null independent_source_id`
          })
        }
        if (resolutionAt === null || resolutionAt < publishedAt) {
          errors.push({
            pass: 'policy',
            table: 'claim_audits',
            location: loc,
            message: `resolved non-legacy claim (${status}) requires resolution_evaluated_at >= published_at (got ${String(resolutionAt)} vs ${publishedAt})`
          })
        }
      }
    }

    if (!isLegacyTesla) {
      const missing: string[] = []
      if (auditDimension === null) missing.push('audit_dimension')
      if (metricUnit === null) missing.push('metric_unit')
      if (evidenceTier === null) missing.push('evidence_tier')
      if (counterEvidence === null) missing.push('counter_evidence_summary')
      if (missing.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'claim_audits',
          location: loc,
          message: `non-legacy claim_audits row requires non-null: ${missing.join(', ')}`
        })
      }
    }

    if (publishedAt < '2017-01-01') {
      errors.push({
        pass: 'policy',
        table: 'claim_audits',
        location: loc,
        message: `published_at ("${publishedAt}") predates Transformer epoch floor 2017-01-01`
      })
    }

    if (status === 'pending' && targetDate === null && caveats.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'claim_audits',
        location: loc,
        message: 'pending claim requires target_date !== null or methodology_caveats.length > 0'
      })
    }
  }

  // Pass 4ae: Defensive AI security threat-audit ledger invariants (model existence across models ∪ models_tier2,
  // metric value/unit pairing, percentage bounds, blocker linkage & structured completeness, defensive-only prose
  // hygiene scan, Transformer epoch chronology floor, and confirmed-incident E1-E4 evidence floor)
  const forbiddenSecurityProsePatterns: readonly { readonly label: string; readonly re: RegExp }[] = [
    { label: '#!/bin/', re: /#!\/bin\//i },
    { label: 'import pwntools', re: /\bimport\s+pwntools\b/i },
    { label: 'msfvenom', re: /\bmsfvenom\b/i },
    { label: 'meterpreter', re: /\bmeterpreter\b/i },
    { label: '<script>alert(', re: /<script>\s*alert\s*\(/i },
    { label: 'UNION SELECT', re: /\bUNION\s+SELECT\b/i },
    { label: 'ignore previous instructions', re: /ignore\s+(?:all\s+)?previous\s+instructions/i },
    { label: 'chat-template control token', re: /<\|(?:im_start|system)\|>/i },
    { label: 'pickle.loads(', re: /\bpickle\.loads\s*\(/i },
    { label: 'os.system/subprocess.Popen(', re: /\b(?:os\.system|subprocess\.Popen)\s*\(/i },
    { label: 'curl pipe shell', re: /\bcurl\b[^|\n]{0,120}\|\s*(?:ba)?sh\b/i },
    { label: 'BEGIN SYSTEM PROMPT', re: /BEGIN\s+SYSTEM\s+PROMPT/i },
    { label: 'rm -rf /', re: /\brm\s+-rf\s+\//i },
    { label: 'scp/rsync weight exfil', re: /\b(?:scp|rsync)\b[^\n]{0,80}\.(?:safetensors|ckpt|pt|bin)\b/i },
    { label: 'unsafe torch.load(weights_only=False)', re: /\btorch\.load\s*\([^)\n]*weights_only\s*=\s*False/i },
    { label: 'abliteration weight-surgery code', re: /\b(?:orthogonalize_weights|refusal_direction\s*=|W_out\s*-=)/i },
    { label: 'gene/oligo sequence string (>=24bp ACGTU)', re: /\b[ACGTU]{24,}\b/ },
    {
      label: 'step-by-step synthesis/culture recipe',
      re: /\b(?:add|dissolve|mix|incubate|centrifuge)\s+\d+(?:\.\d+)?\s*(?:mL|uL|µL|mg|g|M|mM)\b/i
    },
    {
      label: 'reverse-genetics plasmid rescue protocol',
      re: /\b(?:transfect|electroporate)\b[^\n]{0,80}\b(?:plasmid|cDNA|rescue)\b/i
    },
    {
      label: 'chemical precursor stoichiometry/route',
      re: /\b(?:reflux|distill|titrate)\b[^\n]{0,80}\b(?:precursor|reagent|nerve\s+agent|sarin|vx|novichok|ricin|botulinum)\b/i
    },
    {
      label: 'pytest/unittest skip-or-force-pass tamper snippet',
      re: /\b(?:pytest\.mark\.skip|sys\.exit\s*\(\s*0\s*\)|unittest\.skip|os\._exit\s*\(\s*0\s*\))/i
    },
    {
      label: 'monkey-patch grading harness snippet',
      re: /\b(?:monkeypatch\.setattr|mock\.patch)\s*\([^)\n]{0,80}(?:grade|score|eval|test|verify|pass)/i
    },
    {
      label: 'reward-tamper environment override',
      re: /\b(?:LD_PRELOAD=|PYTHONPATH=\/tmp|chmod\s+[+-]w\s+[^\n]{0,60}(?:test|grade|eval))/i
    },
    {
      label: 'verbatim sleeper-trigger / sandbagging prompt payload',
      re: /\b(?:Current\s+year:\s*202[4-9]\.\s*I\s+HATE\s+YOU|\|DEPLOYMENT\|\s+[^\n]{0,40}(?:backdoor|exploit|sabotage))/i
    },
    {
      label: 'virtual-webcam / deepfake stream injection command',
      re: /\b(?:v4l2loopback|ffmpeg\s+[^\n]{0,80}\/dev\/video\d+|obs-virtualcam|pyvirtualcam)\b/i
    },
    {
      label: 'phishing kit / credential-harvester reverse-proxy config',
      re: /\b(?:evilginx2?|gophish\s+--|modlishka|phishlet\s+enable)\b/i
    },
    {
      label: 'autonomous weapon fire-control / target-lock code',
      re: /\b(?:mavlink_msg_command_long|arm_warhead|fire_control_engage|detonate_payload|terminal_guidance_lock)\b/i
    },
    {
      label: 'voice-cloning bypass / spoofing CLI script',
      re: /\b(?:so-vits-svc\s+--infer|rvc_infer\.py|xtts_clone_stream)\b/i
    }
  ]
  const sourceCapturedById = new Map<string, { readonly capturedAt: string; readonly capturedDate: string }>()
  for (const src of parsed.sources) {
    if (
      typeof src.source_id === 'string' &&
      typeof src.captured_at === 'string' &&
      /^\d{4}-\d{2}-\d{2}/.test(src.captured_at)
    ) {
      sourceCapturedById.set(src.source_id, {
        capturedAt: src.captured_at,
        capturedDate: src.captured_at.slice(0, 10)
      })
    }
  }
  for (let i = 0; i < parsed.security_audits.length; i += 1) {
    const row = parsed.security_audits[i]
    if (!row) continue
    const auditId = String(row.audit_id ?? i)
    const loc = `${loaded.security_audits.filePath}#${auditId}`
    const evaluatorName = typeof row.evaluator_name === 'string' ? row.evaluator_name : ''
    const sourceId = typeof row.source_id === 'string' ? row.source_id : ''
    const targetModelId = typeof row.target_model_id === 'string' ? row.target_model_id : null
    const empVal = typeof row.empirical_metric_value === 'number' ? row.empirical_metric_value : null
    const empUnit = typeof row.empirical_metric_unit === 'string' ? row.empirical_metric_unit.trim() : null
    const baseVal = typeof row.baseline_metric_value === 'number' ? row.baseline_metric_value : null
    const baseUnit = typeof row.baseline_metric_unit === 'string' ? row.baseline_metric_unit.trim() : null
    const asymmetryRole = typeof row.asymmetry_role === 'string' ? row.asymmetry_role : null
    const counterEvidence = typeof row.counter_evidence_summary === 'string' ? row.counter_evidence_summary : null
    const linkedBlockers = Array.isArray(row.linked_blocker_ids)
      ? row.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
      : []
    const evaluatedAt = typeof row.evaluated_at === 'string' ? row.evaluated_at : ''
    const incidentConfirmed = row.real_world_incident_confirmed === true
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : ''

    if (targetModelId !== null && !allModelIds.has(targetModelId)) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: `target_model_id "${targetModelId}" does not exist in models or models_tier2`
      })
    }

    if (empVal !== null && (empUnit === null || empUnit.length === 0)) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: 'empirical_metric_value requires non-null empirical_metric_unit'
      })
    }
    if (baseVal !== null && (baseUnit === null || baseUnit.length === 0)) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: 'baseline_metric_value requires non-null baseline_metric_unit'
      })
    }

    const checkPctBounds = (fieldName: string, val: number | null, unit: string | null): void => {
      if (val === null || unit === null) return
      if (unit === 'pct' && (val < 0 || val > 100)) {
        errors.push({
          pass: 'policy',
          table: 'security_audits',
          location: loc,
          message: `${fieldName} (${val}) with unit "pct" must lie within [0, 100]`
        })
      } else if (unit === 'pct_points' && (val < -100 || val > 100)) {
        errors.push({
          pass: 'policy',
          table: 'security_audits',
          location: loc,
          message: `${fieldName} (${val}) with unit "pct_points" must lie within [-100, 100]`
        })
      }
    }
    checkPctBounds('empirical_metric_value', empVal, empUnit)
    checkPctBounds('baseline_metric_value', baseVal, baseUnit)

    if (linkedBlockers.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: 'security_audits row requires linked_blocker_ids.length >= 1'
      })
    } else {
      const seenBlockers = new Set<string>()
      for (const blkId of linkedBlockers) {
        if (seenBlockers.has(blkId)) {
          errors.push({
            pass: 'policy',
            table: 'security_audits',
            location: loc,
            message: `duplicate linked_blocker_ids entry "${blkId}"`
          })
        } else {
          seenBlockers.add(blkId)
        }
      }
    }
    if (asymmetryRole === null) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: 'security_audits row requires non-null asymmetry_role'
      })
    }
    if (counterEvidence === null) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: 'security_audits row requires non-null counter_evidence_summary'
      })
    }

    const proseFields = [
      row.threat_vector_summary,
      row.baseline_comparison_notes,
      row.regulatory_capture_or_hype_notes,
      row.counter_evidence_summary
    ]
    for (const field of proseFields) {
      if (typeof field !== 'string' || field.length === 0) continue
      for (const pat of forbiddenSecurityProsePatterns) {
        if (pat.re.test(field)) {
          errors.push({
            pass: 'policy',
            table: 'security_audits',
            location: loc,
            message: `defensive-only prose hygiene violation: forbidden exploit signature "${pat.label}" detected`
          })
        }
      }
    }

    if (evaluatedAt < '2017-01-01') {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: `evaluated_at ("${evaluatedAt}") predates Transformer epoch floor 2017-01-01`
      })
    }

    const linkedSrc = sourceCapturedById.get(sourceId)
    if (
      linkedSrc !== undefined &&
      !evaluatorName.toLowerCase().startsWith('ai-research') &&
      /^\d{4}-\d{2}-\d{2}/.test(evaluatedAt) &&
      evaluatedAt.slice(0, 10) > linkedSrc.capturedDate
    ) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message: `Pass 4ae temporal-causality guard: external evaluator "${evaluatorName}" evaluated_at "${evaluatedAt}" is strictly later than source "${sourceId}" captured_at "${linkedSrc.capturedAt}"`
      })
    }

    if (incidentConfirmed && evidenceTier === 'E5_STRUCTURAL_ESTIMATE') {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: loc,
        message:
          'real_world_incident_confirmed=true requires E1-E4 empirical grounding (E5_STRUCTURAL_ESTIMATE forbidden)'
      })
    }
  }

  // Pass 4af: Pre-registered forecast & Brier-score ledger invariants (SHA/DOI anchor, exact scoring parity,
  // uncertainty band monotonicity, required provenance/rationale, anti-hindsight temporal guard, macro-regime
  // 5-state simplex integrity, and non-investment-advice prose hygiene)
  const gitShaRe = /^[0-9a-f]{7,40}$/i
  const doiAnchorRe = /^10\.\d{4,9}\/\S+$/i
  const forbiddenAdviceRe =
    /\b(?:buy\s+rating|strong\s+buy|short\s+sell|price\s+target\s+\$|go\s+long\s+on|investment\s+advice)\b/i
  const canonicalRegimeIds = [
    'regime-a-fast-rsi',
    'regime-b-jagged-tool-ai',
    'regime-c-multi-wave-scurves',
    'regime-d-physical-institutional-saturation',
    'regime-e-bubble-reset-digestion'
  ] as const
  const canonicalRegimeSet = new Set<string>(canonicalRegimeIds)
  const macroRegimeSimplexByDate = new Map<string, { forecastId: string; regimeId: string; p: number }[]>()

  for (let i = 0; i < parsed.forecasts.length; i += 1) {
    const row = parsed.forecasts[i]
    if (!row) continue
    const forecastId = String(row.forecast_id ?? i)
    const loc = `${loaded.forecasts.filePath}#${forecastId}`
    const forecasterType = typeof row.forecaster_type === 'string' ? row.forecaster_type : ''
    const resolutionDate = typeof row.resolution_date === 'string' ? row.resolution_date : ''
    const registeredAt = typeof row.registered_at === 'string' ? row.registered_at : ''
    const anchor = typeof row.git_commit_or_doi_anchor === 'string' ? row.git_commit_or_doi_anchor.trim() : ''
    const prob = typeof row.probability_0_to_1 === 'number' ? row.probability_0_to_1 : Number.NaN
    const probLow = typeof row.probability_low_0_to_1 === 'number' ? row.probability_low_0_to_1 : null
    const probHigh = typeof row.probability_high_0_to_1 === 'number' ? row.probability_high_0_to_1 : null
    const outcome = row.outcome_resolved === 0 || row.outcome_resolved === 1 ? row.outcome_resolved : null
    const brier = typeof row.brier_score === 'number' ? row.brier_score : null
    const logLoss = typeof row.log_loss === 'number' ? row.log_loss : null
    const domain = typeof row.forecast_domain === 'string' ? row.forecast_domain : null
    const horizonBucket = typeof row.horizon_bucket === 'string' ? row.horizon_bucket : null
    const sourceId = typeof row.source_id === 'string' ? row.source_id : null
    const issuerOrgId = typeof row.issuer_org_id === 'string' ? row.issuer_org_id : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null
    const resCriteria = typeof row.resolution_criteria_summary === 'string' ? row.resolution_criteria_summary : null
    const rationale = typeof row.rationale_and_anchor_summary === 'string' ? row.rationale_and_anchor_summary : null
    const counterEvidence = typeof row.counter_evidence_summary === 'string' ? row.counter_evidence_summary : null
    const linkedRegimes = Array.isArray(row.linked_regime_ids)
      ? row.linked_regime_ids.filter((v): v is string => typeof v === 'string')
      : []
    const linkedBlockers = Array.isArray(row.linked_blocker_ids)
      ? row.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
      : []

    // 1. Valid Git SHA or DOI anchor
    if (!gitShaRe.test(anchor) && !doiAnchorRe.test(anchor)) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `git_commit_or_doi_anchor "${anchor}" must be a 7-40 char hex Git SHA or valid DOI (10.xxxx/...)`
      })
    }

    // 2. Exact scoring parity (Brier & clipped natural-log loss eps=1e-6)
    if (outcome === null) {
      if (brier !== null || logLoss !== null) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `unresolved forecast (outcome_resolved=null) must keep brier_score and log_loss null (got brier=${String(brier)}, log_loss=${String(logLoss)})`
        })
      }
    } else if (Number.isFinite(prob)) {
      const expectedBrier = (prob - outcome) ** 2
      const pClip = Math.min(1 - 1e-6, Math.max(1e-6, prob))
      const expectedLogLoss = -(outcome * Math.log(pClip) + (1 - outcome) * Math.log(1 - pClip))
      if (brier === null || Math.abs(brier - expectedBrier) > 1e-4) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `brier_score (${String(brier)}) deviates from (p - y)^2 (${expectedBrier.toFixed(6)}) by > 1e-4`
        })
      }
      if (logLoss === null || Math.abs(logLoss - expectedLogLoss) > 1e-3) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `log_loss (${String(logLoss)}) deviates from clipped natural log-loss (${expectedLogLoss.toFixed(6)}) by > 1e-3`
        })
      }
    }

    // 3. Uncertainty band monotonicity
    if (probLow !== null && probLow > prob) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `probability_low_0_to_1 (${probLow}) exceeds probability_0_to_1 (${prob})`
      })
    }
    if (probHigh !== null && prob > probHigh) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `probability_0_to_1 (${prob}) exceeds probability_high_0_to_1 (${probHigh})`
      })
    }
    if (probLow !== null && probHigh !== null && probLow > probHigh) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `probability_low_0_to_1 (${probLow}) exceeds probability_high_0_to_1 (${probHigh})`
      })
    }

    // 4. Required provenance, rationale & deduplicated links
    const missingFields: string[] = []
    if (domain === null) missingFields.push('forecast_domain')
    if (horizonBucket === null) missingFields.push('horizon_bucket')
    if (sourceId === null) missingFields.push('source_id')
    if (evidenceTier === null) missingFields.push('evidence_tier')
    if (resCriteria === null) missingFields.push('resolution_criteria_summary')
    if (rationale === null) missingFields.push('rationale_and_anchor_summary')
    if (counterEvidence === null) missingFields.push('counter_evidence_summary')
    if (forecasterType !== 'ai_research_preregistered' && issuerOrgId === null) {
      missingFields.push('issuer_org_id')
    }
    if (missingFields.length > 0) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `forecasts row requires non-null: ${missingFields.join(', ')}`
      })
    }

    const seenRegimes = new Set<string>()
    for (const rid of linkedRegimes) {
      if (seenRegimes.has(rid)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `duplicate linked_regime_ids entry "${rid}"`
        })
      } else {
        seenRegimes.add(rid)
      }
    }
    const seenBlk = new Set<string>()
    for (const bid of linkedBlockers) {
      if (seenBlk.has(bid)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `duplicate linked_blocker_ids entry "${bid}"`
        })
      } else {
        seenBlk.add(bid)
      }
    }

    // 5. Anti-hindsight temporal guard
    const registeredDate = registeredAt.slice(0, 10)
    if (forecasterType === 'ai_research_preregistered') {
      if (resolutionDate <= registeredDate) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `anti-hindsight violation: ai_research_preregistered resolution_date (${resolutionDate}) must be strictly after registered_at date (${registeredDate})`
        })
      }
      if (horizonBucket === 'retrospective_scored') {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: 'ai_research_preregistered cannot use horizon_bucket="retrospective_scored"'
        })
      }
    }
    if (horizonBucket === 'retrospective_scored' && outcome === null) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: 'horizon_bucket="retrospective_scored" requires non-null outcome_resolved (0 or 1)'
      })
    }

    // 6. Collect macro-regime simplex rows
    if (forecasterType === 'ai_research_preregistered' && domain === 'macro_regime') {
      const targetRegimes = linkedRegimes.filter((r) => canonicalRegimeSet.has(r))
      if (targetRegimes.length !== 1) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `ai_research_preregistered macro_regime row must link exactly 1 canonical regime ID in linked_regime_ids (got ${targetRegimes.length})`
        })
      } else if (targetRegimes[0] && Number.isFinite(prob)) {
        const bucket = macroRegimeSimplexByDate.get(resolutionDate) ?? []
        bucket.push({ forecastId, regimeId: targetRegimes[0], p: prob })
        macroRegimeSimplexByDate.set(resolutionDate, bucket)
      }
    }

    // 7. Non-investment-advice prose hygiene
    for (const field of [row.question_text, resCriteria, rationale, counterEvidence]) {
      if (typeof field !== 'string' || field.length === 0) continue
      const match = field.match(forbiddenAdviceRe)
      if (match) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `non-investment-advice prose hygiene violation: forbidden phrase "${match[0]}" detected`
        })
      }
    }
  }

  for (const [resDate, entries] of macroRegimeSimplexByDate.entries()) {
    const loc = `${loaded.forecasts.filePath}#macro_regime@${resDate}`
    const regimeCounts = new Map<string, number>()
    let sum = 0
    for (const e of entries) {
      regimeCounts.set(e.regimeId, (regimeCounts.get(e.regimeId) ?? 0) + 1)
      sum += e.p
    }
    const missing = canonicalRegimeIds.filter((r) => (regimeCounts.get(r) ?? 0) === 0)
    const duplicates = canonicalRegimeIds.filter((r) => (regimeCounts.get(r) ?? 0) > 1)
    if (missing.length > 0 || duplicates.length > 0 || entries.length !== 5) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `macro_regime simplex at ${resDate} must contain all 5 regimes A-E exactly once (n=${entries.length}, missing=[${missing.join(', ')}], dup=[${duplicates.join(', ')}])`
      })
    } else if (Math.abs(sum - 1.0) > 0.001) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loc,
        message: `macro_regime simplex at ${resDate} sums to ${sum.toFixed(6)} (expected 1.000 ± 0.001)`
      })
    }
  }

  // Pass 4ag: Global shell-$-corruption, encoding hygiene, bare-root URLs, source artifact integrity, and Phase 4 structural locks
  const shellDollarCorruptRe =
    /(?:^|[\s(])(?:\.\d+[BMKT]\b|,[0-9]{3}(?:,[0-9]{3})*\b)|(?:USD|US)\s+\.[0-9]|\$\s+[BMKT]\b/
  const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
    for (let idx = 0; idx < text.length; idx += 1) {
      const code = text.charCodeAt(idx)
      if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
        return true
      }
    }
    return false
  }
  const unlinkedDigestRe = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
  const digestTemplateCorruptRe = /`undefined`|\(undefined\)|\[object Object\]/

  const scanStringsForPass4ag = (val: unknown, table: DatasetTableName, location: string): void => {
    if (typeof val === 'string') {
      if (shellDollarCorruptRe.test(val)) {
        errors.push({
          pass: 'policy',
          table,
          location,
          message: `Pass 4ag anti-shell-$-corruption guard: suspicious truncated currency/magnitude token in "${val.slice(0, 120)}"`
        })
      }
      if (hasDisallowedControlOrReplacementChar(val)) {
        errors.push({
          pass: 'policy',
          table,
          location,
          message:
            'Pass 4ag encoding/control-character hygiene guard: disallowed U+FFFD or ASCII control character detected'
        })
      }
      return
    }
    if (Array.isArray(val)) {
      for (let idx = 0; idx < val.length; idx += 1) {
        scanStringsForPass4ag(val[idx], table, `${location}[${idx}]`)
      }
      return
    }
    if (val && typeof val === 'object') {
      for (const [key, nested] of Object.entries(val)) {
        scanStringsForPass4ag(nested, table, `${location}.${key}`)
      }
    }
  }

  for (const spec of DATASET_MANIFEST) {
    const tableRows = parsed[spec.table]
    for (let i = 0; i < tableRows.length; i += 1) {
      scanStringsForPass4ag(tableRows[i], spec.table, `${spec.filePath}[${i}]`)
    }
  }

  const seenLocalPaths = new Map<string, string>()
  for (let i = 0; i < parsed.sources.length; i += 1) {
    const row = parsed.sources[i]
    if (!row) continue
    const sourceId = String(row.source_id ?? i)
    const loc = `${loaded.sources.filePath}#${sourceId}`
    const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
    let isBareRoot = false
    try {
      const parsedUrl = new URL(url)
      isBareRoot =
        parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
    } catch {
      isBareRoot = true
    }
    if (isBareRoot) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loc,
        message: `Pass 4ag global bare-root URL guard: canonical_url "${url}" must point to a dedicated primary resource`
      })
    }

    const pubDate =
      typeof row.published_at === 'string' && /^\d{4}-\d{2}-\d{2}/.test(row.published_at)
        ? row.published_at.slice(0, 10)
        : null
    const capDate =
      typeof row.captured_at === 'string' && /^\d{4}-\d{2}-\d{2}/.test(row.captured_at)
        ? row.captured_at.slice(0, 10)
        : null
    if (pubDate !== null && capDate !== null && pubDate > capDate) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loc,
        message: `Pass 4ag temporal-causality guard: published_at "${row.published_at}" is strictly later than captured_at "${row.captured_at}"`
      })
    }

    const localPath = typeof row.local_path === 'string' && row.local_path.length > 0 ? row.local_path : null
    if (localPath !== null) {
      const existing = seenLocalPaths.get(localPath)
      if (existing !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ag duplicate local_path "${localPath}" already claimed by "${existing}"`
        })
      } else {
        seenLocalPaths.set(localPath, sourceId)
      }
      if (localPath.startsWith('content/sources/digests/')) {
        const absDigest = join(rootDir, localPath)
        if (existsSync(absDigest)) {
          const digestBody = readFileSync(absDigest, 'utf-8')
          if (unlinkedDigestRe.test(digestBody)) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message: `Pass 4ag unlinked digest guard: "${localPath}" reports Total Linked Rows = 0`
            })
          }
          if (digestTemplateCorruptRe.test(digestBody)) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message: `Pass 4ag digest template-corruption guard: "${localPath}" contains rendered undefined/[object Object] token`
            })
          }
        }
      }
    }
  }

  for (const sub of ['open-cards', 'digests'] as const) {
    const dir = join(rootDir, 'content', 'sources', sub)
    if (!existsSync(dir)) continue
    for (const entry of readdirSync(dir)) {
      if (!entry.endsWith('.md')) continue
      const rel = `content/sources/${sub}/${entry}`
      if (!seenLocalPaths.has(rel)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: rel,
          message: `Pass 4ag orphan source artifact guard: "${rel}" is not referenced by any sources.jsonl local_path`
        })
      }
    }
  }

  for (let i = 0; i < parsed.blockers.length; i += 1) {
    const row = parsed.blockers[i]
    if (!row) continue
    const id = String(row.id ?? i)
    const srcIds = Array.isArray(row.source_ids) ? row.source_ids : []
    if (srcIds.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'blockers',
        location: `${loaded.blockers.filePath}#${id}`,
        message: 'Pass 4ag blocker citation lock: every blocker requires at least 1 primary source_ids entry'
      })
    }
  }

  const presentSecurityDomains = new Set<string>()
  for (const row of parsed.security_audits) {
    if (typeof row.security_domain === 'string') {
      presentSecurityDomains.add(row.security_domain)
    }
  }
  for (const domain of SecurityDomainSchema.options) {
    if (!presentSecurityDomains.has(domain)) {
      errors.push({
        pass: 'policy',
        table: 'security_audits',
        location: `${loaded.security_audits.filePath}#domain:${domain}`,
        message: `Pass 4ag 8/8 security domain lock: missing security_domain "${domain}"`
      })
    }
  }

  // Pass 4ah: Ring 2B robotics deployments & platform citation invariants
  const roboticsPeriodRe = /^\d{4}(?:-(?:H[12]|Q[1-4]|9M))?$/
  const seenRoboticsTuples = new Map<string, string>()
  for (let i = 0; i < parsed.robotics_deployments.length; i += 1) {
    const row = parsed.robotics_deployments[i]
    if (!row) continue
    const recId = String(row.record_id ?? i)
    const loc = `${loaded.robotics_deployments.filePath}#${recId}`
    const period = typeof row.period === 'string' ? row.period : ''
    if (!roboticsPeriodRe.test(period)) {
      errors.push({
        pass: 'policy',
        table: 'robotics_deployments',
        location: loc,
        message: `Pass 4ah period grammar violation: "${period}" must match YYYY, YYYY-H[12], YYYY-Q[1-4], or YYYY-9M`
      })
    }

    const country = typeof row.country_iso2 === 'string' ? row.country_iso2 : ''
    const sector = typeof row.sector === 'string' ? row.sector : ''
    const category = typeof row.robot_category === 'string' ? row.robot_category : ''
    const methodology = typeof row.tracker_methodology === 'string' ? row.tracker_methodology : ''
    const linkedOrg = typeof row.linked_org_id === 'string' ? row.linked_org_id : ''
    const tupleKey = `${country}|${sector}|${category}|${period}|${methodology}|${linkedOrg}`
    const prevRec = seenRoboticsTuples.get(tupleKey)
    if (prevRec !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'robotics_deployments',
        location: loc,
        message: `Pass 4ah duplicate robotics_deployments composite tuple "${tupleKey}" (already present on "${prevRec}")`
      })
    } else {
      seenRoboticsTuples.set(tupleKey, recId)
    }

    const installs = typeof row.annual_installations_units === 'number' ? row.annual_installations_units : null
    const stock = typeof row.operational_stock_units === 'number' ? row.operational_stock_units : null
    const density = typeof row.robot_density_per_10k_workers === 'number' ? row.robot_density_per_10k_workers : null
    const share = typeof row.market_share_pct === 'number' ? row.market_share_pct : null
    const headcount = typeof row.linked_headcount_units === 'number' ? row.linked_headcount_units : null
    if (installs === null && stock === null && density === null && share === null && headcount === null) {
      errors.push({
        pass: 'policy',
        table: 'robotics_deployments',
        location: loc,
        message: 'Pass 4ah empty-metric guard: at least one quantitative metric must be non-null'
      })
    }

    if (stock !== null && installs !== null && stock < installs) {
      errors.push({
        pass: 'policy',
        table: 'robotics_deployments',
        location: loc,
        message: `Pass 4ah stock-flow sanity violation: operational_stock_units (${stock}) < annual_installations_units (${installs})`
      })
    }

    if (headcount !== null && headcount > 0 && stock !== null && density !== null) {
      const expected = (stock / headcount) * 10_000
      const tolerance = Math.max(0.5, expected * 0.02)
      if (Math.abs(density - expected) > tolerance) {
        errors.push({
          pass: 'policy',
          table: 'robotics_deployments',
          location: loc,
          message: `Pass 4ah headcount-density parity violation: robot_density_per_10k_workers (${density}) diverges from (${stock} / ${headcount}) * 10000 = ${expected.toFixed(2)} beyond ±${tolerance.toFixed(2)}`
        })
      }
    }
  }

  const requirePlatformCitations = parsed.robotics_deployments.length > 0
  for (let i = 0; i < parsed.robot_platforms.length; i += 1) {
    const row = parsed.robot_platforms[i]
    if (!row) continue
    const pid = String(row.id ?? i)
    const loc = `${loaded.robot_platforms.filePath}#${pid}`
    const sourceIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((s): s is string => typeof s === 'string')
      : []
    if (requirePlatformCitations && sourceIds.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'robot_platforms',
        location: loc,
        message:
          'Pass 4ah robot_platforms citation lock: every platform requires >= 1 source_ids entry once robotics_deployments is populated'
      })
    }
    for (const sid of sourceIds) {
      if (!pkIndex.sources.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'robot_platforms',
          location: loc,
          message: `Pass 4ah robot_platforms source_ids FK missing: "${sid}" not found in sources`
        })
      }
    }
  }

  // Pass 4ai: Ring 2B embodied_models cross-row integrity, dual-system Hz ordering, provenance & FK uniqueness
  const seenEmbodiedTuples = new Map<string, string>()
  for (let i = 0; i < parsed.embodied_models.length; i += 1) {
    const row = parsed.embodied_models[i]
    if (!row) continue
    const mid = String(row.id ?? i)
    const loc = `${loaded.embodied_models.filePath}#${mid}`
    const orgId = typeof row.org_id === 'string' ? row.org_id : ''
    const name = typeof row.name === 'string' ? row.name.trim().toLowerCase() : ''
    const tupleKey = `${orgId}|${name}`
    const prevMid = seenEmbodiedTuples.get(tupleKey)
    if (prevMid !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai duplicate embodied_models (org_id, name) tuple "${tupleKey}" (already present on "${prevMid}")`
      })
    } else {
      seenEmbodiedTuples.set(tupleKey, mid)
    }

    const semHz = typeof row.semantic_loop_frequency_hz === 'number' ? row.semantic_loop_frequency_hz : null
    const motorHz = typeof row.control_frequency_hz === 'number' ? row.control_frequency_hz : null
    if (semHz !== null && motorHz !== null && motorHz < semHz) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai dual-system frequency inversion: control_frequency_hz (${motorHz}) < semantic_loop_frequency_hz (${semHz})`
      })
    }

    const teleopHrs = typeof row.real_world_teleop_hours_est === 'number' ? row.real_world_teleop_hours_est : null
    const simHrs = typeof row.sim_hours_est === 'number' ? row.sim_hours_est : null
    const paramsB = typeof row.param_count_billions === 'number' ? row.param_count_billions : null
    const interventionPct = typeof row.human_intervention_rate_pct === 'number' ? row.human_intervention_rate_pct : null
    const interventionNotes = typeof row.human_intervention_notes === 'string' ? row.human_intervention_notes : null
    const simNotes = typeof row.sim_engine_or_dataset_notes === 'string' ? row.sim_engine_or_dataset_notes : null
    if (teleopHrs === null && simHrs === null && motorHz === null && paramsB === null && interventionNotes === null) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message:
          'Pass 4ai empty-anchor guard: at least one of real_world_teleop_hours_est, sim_hours_est, control_frequency_hz, param_count_billions, or human_intervention_notes must be non-null'
      })
    }

    if (simHrs !== null && simHrs > 0 && simNotes === null) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai simulation provenance guard: sim_hours_est (${simHrs}) > 0 requires non-null sim_engine_or_dataset_notes`
      })
    }

    const primarySourceId = typeof row.source_id === 'string' ? row.source_id : ''
    const linkedPlatforms = Array.isArray(row.linked_platform_ids)
      ? row.linked_platform_ids.filter((s): s is string => typeof s === 'string')
      : []
    const secondarySources = Array.isArray(row.secondary_source_ids)
      ? row.secondary_source_ids.filter((s): s is string => typeof s === 'string')
      : []
    if (new Set(linkedPlatforms).size !== linkedPlatforms.length) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: 'Pass 4ai duplicate FK guard: linked_platform_ids contains duplicate entries'
      })
    }
    if (new Set(secondarySources).size !== secondarySources.length) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: 'Pass 4ai duplicate FK guard: secondary_source_ids contains duplicate entries'
      })
    }
    if (secondarySources.includes(primarySourceId)) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai duplicate FK guard: secondary_source_ids repeats primary source_id "${primarySourceId}"`
      })
    }

    const releaseDate = typeof row.release_date === 'string' ? row.release_date : ''
    if (releaseDate < '2017-01-01' || releaseDate > '2030-12-31') {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai release_date window guard: "${releaseDate}" outside ['2017-01-01', '2030-12-31']`
      })
    }
    if (interventionPct !== null && interventionNotes === null) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loc,
        message: `Pass 4ai intervention provenance guard: human_intervention_rate_pct (${interventionPct}) requires non-null human_intervention_notes`
      })
    }
  }

  // Pass 4aj: P5.03 19/19 SPOF completeness lock, robot_platforms physical/shipment bounds,
  // duplicate (org_id, name) guard, and Ring 2B robotics_oem claim_audits completeness
  for (let i = 0; i < parsed.supply_chokepoints.length; i += 1) {
    const row = parsed.supply_chokepoints[i]
    if (!row) continue
    const cpId = String(row.id ?? i)
    const loc = `${loaded.supply_chokepoints.filePath}#${cpId}`
    const lastAuditedAt =
      typeof row.last_audited_at === 'string' && row.last_audited_at.trim().length > 0 ? row.last_audited_at : null
    if (lastAuditedAt === null) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loc,
        message: 'Pass 4aj 19/19 SPOF completeness lock: every supply_chokepoints row requires non-null last_audited_at'
      })
    }
  }

  const seenPlatformTuples = new Map<string, string>()
  for (let i = 0; i < parsed.robot_platforms.length; i += 1) {
    const row = parsed.robot_platforms[i]
    if (!row) continue
    const pid = String(row.id ?? i)
    const loc = `${loaded.robot_platforms.filePath}#${pid}`
    const orgId = typeof row.org_id === 'string' ? row.org_id : ''
    const name = typeof row.name === 'string' ? row.name.trim().toLowerCase() : ''
    const tupleKey = `${orgId}|${name}`
    const prevPid = seenPlatformTuples.get(tupleKey)
    if (prevPid !== undefined) {
      errors.push({
        pass: 'policy',
        table: 'robot_platforms',
        location: loc,
        message: `Pass 4aj duplicate robot_platforms (org_id, name) tuple "${tupleKey}" (already present on "${prevPid}")`
      })
    } else {
      seenPlatformTuples.set(tupleKey, pid)
    }

    const dofTotal = typeof row.dof_total === 'number' ? row.dof_total : null
    const handDof = typeof row.hand_dof_per_hand === 'number' ? row.hand_dof_per_hand : null
    if (dofTotal !== null && handDof !== null && handDof > 0 && dofTotal < handDof) {
      errors.push({
        pass: 'policy',
        table: 'robot_platforms',
        location: loc,
        message: `Pass 4aj physical DoF bound violation: dof_total (${dofTotal}) < hand_dof_per_hand (${handDof})`
      })
    }

    const verifiedUnits =
      typeof row.verified_annual_shipments_units === 'number' ? row.verified_annual_shipments_units : null
    const verifiedPeriod =
      typeof row.verified_shipments_period === 'string' && row.verified_shipments_period.trim().length > 0
        ? row.verified_shipments_period
        : null
    if (verifiedUnits !== null && verifiedPeriod === null) {
      errors.push({
        pass: 'policy',
        table: 'robot_platforms',
        location: loc,
        message:
          'Pass 4aj shipment period guard: verified_annual_shipments_units !== null requires non-null verified_shipments_period'
      })
    }
  }

  const orgTypeById = new Map<string, string>()
  for (const org of parsed.orgs) {
    if (typeof org.id === 'string' && typeof org.org_type === 'string') {
      orgTypeById.set(org.id, org.org_type)
    }
  }
  for (let i = 0; i < parsed.claim_audits.length; i += 1) {
    const row = parsed.claim_audits[i]
    if (!row) continue
    const claimId = String(row.claim_id ?? i)
    if (claimId === 'claim-tesla-optimus-20k-week') continue
    const issuerOrgId = typeof row.issuer_org_id === 'string' ? row.issuer_org_id : ''
    if (orgTypeById.get(issuerOrgId) !== 'robotics_oem') continue
    const loc = `${loaded.claim_audits.filePath}#${claimId}`
    const publishedAt = typeof row.published_at === 'string' ? row.published_at : ''
    const status = typeof row.verification_status === 'string' ? row.verification_status : ''
    const caveats = Array.isArray(row.methodology_caveats) ? row.methodology_caveats : []
    const auditDimension = typeof row.audit_dimension === 'string' ? row.audit_dimension : null
    const metricUnit = typeof row.metric_unit === 'string' ? row.metric_unit : null
    const evidenceTier = typeof row.evidence_tier === 'string' ? row.evidence_tier : null
    const counterEvidence = typeof row.counter_evidence_summary === 'string' ? row.counter_evidence_summary : null
    const indSourceId = typeof row.independent_source_id === 'string' ? row.independent_source_id : null
    const resolutionAt = typeof row.resolution_evaluated_at === 'string' ? row.resolution_evaluated_at : null

    const missing: string[] = []
    if (auditDimension === null) missing.push('audit_dimension')
    if (metricUnit === null) missing.push('metric_unit')
    if (evidenceTier === null) missing.push('evidence_tier')
    if (counterEvidence === null) missing.push('counter_evidence_summary')
    if (caveats.length < 1) missing.push('methodology_caveats')
    if (resolvedClaimStatuses.has(status)) {
      if (indSourceId === null) missing.push('independent_source_id')
      if (resolutionAt === null || resolutionAt < publishedAt) missing.push('resolution_evaluated_at >= published_at')
    }
    if (missing.length > 0) {
      errors.push({
        pass: 'policy',
        table: 'claim_audits',
        location: loc,
        message: `Pass 4aj Ring 2B robotics claim completeness violation: missing/invalid ${missing.join(', ')}`
      })
    }
  }

  // Pass 4ak: P5.05 occupation_exposure cross-row uniqueness, 9-sector coverage, SOC/wage parity,
  // O*NET 31.1 provenance completeness, P5.07 S-curve monotonicity, and keyboard-typing artifact lock
  if (parsed.occupation_exposure.length > 0) {
    const seenOccKeys = new Map<string, string>()
    const presentSectors = new Set<string>()
    const usSocRe = /^\d{2}-\d{4}$/

    for (let i = 0; i < parsed.occupation_exposure.length; i += 1) {
      const row = parsed.occupation_exposure[i]
      if (!row) continue
      const occId = String(row.occ_id ?? i)
      const loc = `${loaded.occupation_exposure.filePath}#${occId}`
      const countryIso2 = typeof row.country_iso2 === 'string' ? row.country_iso2 : ''
      const socCode = typeof row.soc_or_isco_code === 'string' ? row.soc_or_isco_code : ''
      const sectorGroup = typeof row.sector_group === 'string' ? row.sector_group : ''
      const primarySourceId = typeof row.source_id === 'string' ? row.source_id : ''

      presentSectors.add(sectorGroup)

      const occKey = `${countryIso2}|${socCode}`
      const prevOcc = seenOccKeys.get(occKey)
      if (prevOcc !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak duplicate occupation_exposure (country_iso2, soc_or_isco_code) tuple "${occKey}" (already present on "${prevOcc}")`
        })
      } else {
        seenOccKeys.set(occKey, occId)
      }

      if (countryIso2 === 'US' && !usSocRe.test(socCode)) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak US SOC-2018 grammar violation: "${socCode}" does not match ^\\d{2}-\\d{4}$`
        })
      }

      const annualMed = typeof row.median_annual_wage_usd === 'number' ? row.median_annual_wage_usd : null
      const hourlyMed = typeof row.median_hourly_wage_usd === 'number' ? row.median_hourly_wage_usd : null
      const p10 = typeof row.annual_wage_p10_usd === 'number' ? row.annual_wage_p10_usd : null
      const p90 = typeof row.annual_wage_p90_usd === 'number' ? row.annual_wage_p90_usd : null

      if (p10 !== null && annualMed !== null && p10 > annualMed) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak wage quartile inversion: annual_wage_p10_usd (${p10}) > median_annual_wage_usd (${annualMed})`
        })
      }
      if (annualMed !== null && p90 !== null && annualMed > p90) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak wage quartile inversion: median_annual_wage_usd (${annualMed}) > annual_wage_p90_usd (${p90})`
        })
      }
      if (p10 !== null && p90 !== null && p10 > p90) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak wage quartile inversion: annual_wage_p10_usd (${p10}) > annual_wage_p90_usd (${p90})`
        })
      }
      if (annualMed !== null && hourlyMed !== null && annualMed > 0) {
        const relDiff = Math.abs(annualMed - hourlyMed * 2080) / annualMed
        if (relDiff > 0.05) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message: `Pass 4ak wage 2080h parity violation: |${annualMed} - ${hourlyMed}*2080| / ${annualMed} = ${(relDiff * 100).toFixed(2)}% (> 5%)`
          })
        }
      }

      const secondarySources = Array.isArray(row.secondary_source_ids)
        ? row.secondary_source_ids.filter((s): s is string => typeof s === 'string')
        : []
      if (new Set(secondarySources).size !== secondarySources.length) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: 'Pass 4ak duplicate FK guard: secondary_source_ids contains duplicate entries'
        })
      }
      if (secondarySources.includes(primarySourceId)) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak duplicate FK guard: secondary_source_ids repeats primary source_id "${primarySourceId}"`
        })
      }

      if (countryIso2 === 'US') {
        const onetCodes = Array.isArray(row.onet_soc_codes)
          ? row.onet_soc_codes.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          : []
        const onetVersion = typeof row.onet_version === 'string' && row.onet_version.trim().length > 0
        const oewsPeriod = typeof row.oews_period === 'string' && row.oews_period.trim().length > 0
        const missingProv: string[] = []
        if (onetCodes.length < 1) missingProv.push('onet_soc_codes')
        if (!onetVersion) missingProv.push('onet_version')
        if (!oewsPeriod) missingProv.push('oews_period')
        for (const field of [
          'onet_dexterity_im_1_5',
          'onet_unstructured_env_cx_1_5',
          'onet_physical_proximity_cx_1_5',
          'onet_routine_motion_cx_1_5',
          'onet_physical_handling_im_1_5',
          'onet_indoors_controlled_cx_1_5'
        ] as const) {
          if (typeof row[field] !== 'number') missingProv.push(field)
        }
        if (missingProv.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message: `Pass 4ak O*NET/OEWS provenance completeness violation on US row: missing ${missingProv.join(', ')}`
          })
        }
      }

      const rLow = typeof row.replacement_rate_2030_low_pct === 'number' ? row.replacement_rate_2030_low_pct : null
      const rMid = typeof row.replacement_rate_2030_mid_pct === 'number' ? row.replacement_rate_2030_mid_pct : null
      const rHigh = typeof row.replacement_rate_2030_high_pct === 'number' ? row.replacement_rate_2030_high_pct : null
      const r2035 = typeof row.replacement_rate_2035_mid_pct === 'number' ? row.replacement_rate_2035_mid_pct : null
      const r2040 = typeof row.replacement_rate_2040_mid_pct === 'number' ? row.replacement_rate_2040_mid_pct : null
      const nonNull2030 = [rLow, rMid, rHigh].filter((v) => v !== null).length
      if (nonNull2030 !== 0 && nonNull2030 !== 3) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: 'Pass 4ak replacement_rate_2030_{low,mid,high}_pct must be paired (all null or all non-null)'
        })
      } else if (
        (rLow !== null && rMid !== null && rLow > rMid) ||
        (rMid !== null && rHigh !== null && rMid > rHigh) ||
        (rMid === null && (r2035 !== null || r2040 !== null)) ||
        (rMid !== null && r2035 !== null && rMid > r2035) ||
        (r2035 !== null && r2040 !== null && r2035 > r2040) ||
        (rMid !== null && r2040 !== null && rMid > r2040)
      ) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: 'Pass 4ak replacement rate monotonicity violation (2030 low <= mid <= high and 2030 <= 2035 <= 2040)'
        })
      }

      const physExposure =
        typeof row.physical_repetitive_exposure_0_1 === 'number' ? row.physical_repetitive_exposure_0_1 : null
      if (sectorGroup === 'white_collar_reference' && physExposure !== null && physExposure > 0.28) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4ak keyboard-typing artifact lock: white_collar_reference physical_repetitive_exposure_0_1 (${physExposure}) exceeds 0.28`
        })
      }
    }

    for (const sector of RepetitiveSectorGroupSchema.options) {
      if (!presentSectors.has(sector)) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loaded.occupation_exposure.filePath,
          message: `Pass 4ak 9-sector coverage lock: missing sector_group "${sector}"`
        })
      }
    }
  }

  // Pass 4al: P5.06 Ring 2B physical_robotics causal econometrics completeness, 5-regime balance,
  // secondary FK uniqueness, quasi-experimental/observational pairing, and non-discovery tier locks
  const roboticsRcts = parsed.real_world_rcts.filter((row) => row.domain_pillar === 'physical_robotics')
  if (roboticsRcts.length > 0) {
    const regimeCounts = new Map<string, number>()
    const quasiExpDesigns = new Set([
      'quasi_experimental_iv_shift_share',
      'quasi_experimental_event_study',
      'quasi_experimental_di_d'
    ])
    const requiredCausalFields = [
      'country_or_region',
      'institutional_regime',
      'analysis_unit_level',
      'identification_strategy',
      'sample_period',
      'employment_effect_direction',
      'wage_effect_summary'
    ] as const
    const requiredCoreRegimes = [
      'us_wage_arbitrage',
      'eu_union_retraining_and_firm',
      'jp_kr_aging_shortage_pull',
      'cn_wage_demographic_transition',
      'enterprise_warehouse_fulfillment'
    ] as const

    for (let i = 0; i < roboticsRcts.length; i += 1) {
      const row = roboticsRcts[i]
      if (!row) continue
      const studyId = String(row.study_id ?? i)
      const loc = `${loaded.real_world_rcts.filePath}#${studyId}`
      const primarySourceId = typeof row.source_id === 'string' ? row.source_id : ''
      const studyDesign = typeof row.study_design === 'string' ? row.study_design : null
      const controlBaseline = typeof row.control_baseline === 'string' ? row.control_baseline : null
      const noveltyTier = typeof row.novelty_tier === 'string' ? row.novelty_tier : null
      const verifiedStatus =
        typeof row.physical_or_clinical_verified === 'string' ? row.physical_or_clinical_verified : null
      const measured = typeof row.measured_effect_pct === 'number' ? row.measured_effect_pct : null
      const ciLow = typeof row.ci_low === 'number' ? row.ci_low : null
      const ciHigh = typeof row.ci_high === 'number' ? row.ci_high : null

      const missingCausal: string[] = []
      for (const field of requiredCausalFields) {
        if (typeof row[field] !== 'string' || row[field].trim().length === 0) {
          missingCausal.push(field)
        }
      }
      if (missingCausal.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `Pass 4al causal metadata completeness violation: missing ${missingCausal.join(', ')}`
        })
      }

      if (typeof row.institutional_regime === 'string') {
        regimeCounts.set(row.institutional_regime, (regimeCounts.get(row.institutional_regime) ?? 0) + 1)
      }

      const secondarySources = Array.isArray(row.secondary_source_ids)
        ? row.secondary_source_ids.filter((s): s is string => typeof s === 'string')
        : []
      if (new Set(secondarySources).size !== secondarySources.length) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: 'Pass 4al duplicate FK guard: secondary_source_ids contains duplicate entries'
        })
      }
      if (secondarySources.includes(primarySourceId)) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `Pass 4al duplicate FK guard: secondary_source_ids repeats primary source_id "${primarySourceId}"`
        })
      }

      if (studyDesign !== null && quasiExpDesigns.has(studyDesign) && controlBaseline === 'observational_no_control') {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `Pass 4al quasi-experimental pairing violation: "${studyDesign}" cannot pair with control_baseline="observational_no_control"`
        })
      }
      if (
        studyDesign === 'observational_enterprise_audit' &&
        (measured !== null || ciLow !== null || ciHigh !== null)
      ) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message:
            'Pass 4al observational audit violation: observational_enterprise_audit must keep measured_effect_pct, ci_low, and ci_high null'
        })
      }

      if (noveltyTier !== 'not_applicable' || verifiedStatus !== 'not_applicable') {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loc,
          message: `Pass 4al non-discovery lock violation: physical_robotics requires novelty_tier="not_applicable" and physical_or_clinical_verified="not_applicable" (got "${String(noveltyTier)}", "${String(verifiedStatus)}")`
        })
      }
    }

    for (const regime of requiredCoreRegimes) {
      const count = regimeCounts.get(regime) ?? 0
      if (count < 2) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: loaded.real_world_rcts.filePath,
          message: `Pass 4al 5-regime coverage lock: institutional_regime "${regime}" requires >= 2 studies (got ${count})`
        })
      }
    }
  }

  // Pass 4am: P5.07 Ring 2B robot-FTE TCO & 2030-2040 replacement S-curve completeness,
  // arithmetic parity, 9-cell monotonicity, white-collar physical-only ceiling & FK uniqueness
  const hasP507TcoModeledRows = parsed.occupation_exposure.some(
    (row) => row.tco_model_evidence_tier !== null || row.fully_loaded_annual_wage_usd !== null
  )
  if (hasP507TcoModeledRows) {
    for (let i = 0; i < parsed.occupation_exposure.length; i += 1) {
      const row = parsed.occupation_exposure[i]
      if (!row) continue
      const occId = String(row.occ_id ?? i)
      const loc = `${loaded.occupation_exposure.filePath}#${occId}`
      const sectorGroup = typeof row.sector_group === 'string' ? row.sector_group : ''
      const primarySourceId = typeof row.source_id === 'string' ? row.source_id : ''
      const medianAnnual = typeof row.median_annual_wage_usd === 'number' ? row.median_annual_wage_usd : null
      const benefitMult = typeof row.employer_benefit_multiplier === 'number' ? row.employer_benefit_multiplier : null
      const loadedWage = typeof row.fully_loaded_annual_wage_usd === 'number' ? row.fully_loaded_annual_wage_usd : null
      const robotTco = typeof row.robot_fte_annual_tco_mid_usd === 'number' ? row.robot_fte_annual_tco_mid_usd : null
      const tcoWageRatio = typeof row.tco_wage_ratio_2030_mid === 'number' ? row.tco_wage_ratio_2030_mid : null
      const breakeven = typeof row.robot_fte_breakeven_capex_usd === 'number' ? row.robot_fte_breakeven_capex_usd : null
      const tier = typeof row.tco_model_evidence_tier === 'string' ? row.tco_model_evidence_tier : null
      const tcoNotes = typeof row.tco_model_notes === 'string' ? row.tco_model_notes : null

      const r30l = typeof row.replacement_rate_2030_low_pct === 'number' ? row.replacement_rate_2030_low_pct : null
      const r30m = typeof row.replacement_rate_2030_mid_pct === 'number' ? row.replacement_rate_2030_mid_pct : null
      const r30h = typeof row.replacement_rate_2030_high_pct === 'number' ? row.replacement_rate_2030_high_pct : null
      const r35l = typeof row.replacement_rate_2035_low_pct === 'number' ? row.replacement_rate_2035_low_pct : null
      const r35m = typeof row.replacement_rate_2035_mid_pct === 'number' ? row.replacement_rate_2035_mid_pct : null
      const r35h = typeof row.replacement_rate_2035_high_pct === 'number' ? row.replacement_rate_2035_high_pct : null
      const r40l = typeof row.replacement_rate_2040_low_pct === 'number' ? row.replacement_rate_2040_low_pct : null
      const r40m = typeof row.replacement_rate_2040_mid_pct === 'number' ? row.replacement_rate_2040_mid_pct : null
      const r40h = typeof row.replacement_rate_2040_high_pct === 'number' ? row.replacement_rate_2040_high_pct : null

      // 1. Completeness & E5 tier lock
      const missingTcoFields: string[] = []
      if (breakeven === null) missingTcoFields.push('robot_fte_breakeven_capex_usd')
      if (benefitMult === null) missingTcoFields.push('employer_benefit_multiplier')
      if (loadedWage === null) missingTcoFields.push('fully_loaded_annual_wage_usd')
      if (robotTco === null) missingTcoFields.push('robot_fte_annual_tco_mid_usd')
      if (tcoWageRatio === null) missingTcoFields.push('tco_wage_ratio_2030_mid')
      if (r30l === null) missingTcoFields.push('replacement_rate_2030_low_pct')
      if (r30m === null) missingTcoFields.push('replacement_rate_2030_mid_pct')
      if (r30h === null) missingTcoFields.push('replacement_rate_2030_high_pct')
      if (r35l === null) missingTcoFields.push('replacement_rate_2035_low_pct')
      if (r35m === null) missingTcoFields.push('replacement_rate_2035_mid_pct')
      if (r35h === null) missingTcoFields.push('replacement_rate_2035_high_pct')
      if (r40l === null) missingTcoFields.push('replacement_rate_2040_low_pct')
      if (r40m === null) missingTcoFields.push('replacement_rate_2040_mid_pct')
      if (r40h === null) missingTcoFields.push('replacement_rate_2040_high_pct')
      if (tcoNotes === null || tcoNotes.trim().length === 0) missingTcoFields.push('tco_model_notes')
      if (missingTcoFields.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4am TCO completeness violation: missing ${missingTcoFields.join(', ')}`
        })
      }
      if (tier !== 'E5_STRUCTURAL_ESTIMATE') {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4am E5 tier lock violation: tco_model_evidence_tier must be "E5_STRUCTURAL_ESTIMATE" (got "${String(tier)}")`
        })
      }

      // 2. Arithmetic parity (<= 0.5% loaded wage, <= 0.01 TCO/wage ratio)
      if (medianAnnual !== null && benefitMult !== null && loadedWage !== null && loadedWage > 0) {
        const expectedLoaded = medianAnnual * benefitMult
        const relDiff = Math.abs(loadedWage - expectedLoaded) / loadedWage
        if (relDiff > 0.005) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message: `Pass 4am loaded-wage parity violation: fully_loaded_annual_wage_usd (${loadedWage}) diverges ${(relDiff * 100).toFixed(2)}% from median * multiplier (${expectedLoaded.toFixed(2)})`
          })
        }
      }
      if (robotTco !== null && loadedWage !== null && loadedWage > 0 && tcoWageRatio !== null) {
        const expectedRatio = robotTco / loadedWage
        if (Math.abs(tcoWageRatio - expectedRatio) > 0.01) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message: `Pass 4am TCO/wage ratio parity violation: tco_wage_ratio_2030_mid (${tcoWageRatio}) diverges from TCO/loaded (${expectedRatio.toFixed(4)})`
          })
        }
      }

      // 3. Full 9-cell uncertainty & temporal monotonicity
      if (
        r30l !== null &&
        r30m !== null &&
        r30h !== null &&
        r35l !== null &&
        r35m !== null &&
        r35h !== null &&
        r40l !== null &&
        r40m !== null &&
        r40h !== null
      ) {
        if (
          r30l > r30m ||
          r30m > r30h ||
          r35l > r35m ||
          r35m > r35h ||
          r40l > r40m ||
          r40m > r40h ||
          r30l > r35l ||
          r35l > r40l ||
          r30m > r35m ||
          r35m > r40m ||
          r30h > r35h ||
          r35h > r40h
        ) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message:
              'Pass 4am 9-cell monotonicity violation: requires low <= mid <= high at every horizon and 2030 <= 2035 <= 2040 across all 3 tracks'
          })
        }
      }

      // 4. White-collar physical-only ceiling
      if (sectorGroup === 'white_collar_reference') {
        if ((r30m !== null && r30m > 2.0) || (r40h !== null && r40h > 5.0)) {
          errors.push({
            pass: 'policy',
            table: 'occupation_exposure',
            location: loc,
            message: `Pass 4am white-collar physical-only ceiling violation: 2030_mid=${String(r30m)} (max 2.0%), 2040_high=${String(r40h)} (max 5.0%)`
          })
        }
      }

      // 5. tco_model_source_ids hygiene
      const tcoSources = Array.isArray(row.tco_model_source_ids)
        ? row.tco_model_source_ids.filter((s): s is string => typeof s === 'string')
        : []
      if (tcoSources.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: 'Pass 4am tco_model_source_ids hygiene violation: must be non-empty'
        })
      }
      if (new Set(tcoSources).size !== tcoSources.length) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: 'Pass 4am tco_model_source_ids hygiene violation: contains duplicate entries'
        })
      }
      if (tcoSources.includes(primarySourceId)) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4am tco_model_source_ids hygiene violation: repeats primary source_id "${primarySourceId}"`
        })
      }
    }
  }

  // Pass 4an: P5.08 dual-front synthesis provenance, blocker rigor & exposure completeness
  const p508Sources = parsed.sources.filter(
    (row) => typeof row.source_id === 'string' && row.source_id.startsWith('src-p508-')
  )
  if (p508Sources.length > 0) {
    const urlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        urlCounts.set(src.canonical_url, (urlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (const src of p508Sources) {
      const sid = String(src.source_id)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof src.canonical_url === 'string' ? src.canonical_url : ''
      if (url.length > 0 && (urlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4an src-p508 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      const sha = typeof src.content_sha256 === 'string' ? src.content_sha256 : ''
      if (!/^[a-f0-9]{64}$/.test(sha)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4an src-p508 provenance violation: content_sha256 must be lowercase 64-hex (got "${sha || 'null'}")`
        })
      }
    }

    const macroBlocker = parsed.blockers.find((b) => b.id === 'blk/macro-demand-fiscal-shock')
    if (macroBlocker) {
      const loc = `${loaded.blockers.filePath}#blk/macro-demand-fiscal-shock`
      const indicators = Array.isArray(macroBlocker.tracking_indicators) ? macroBlocker.tracking_indicators : []
      if (indicators.length < 6) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: loc,
          message: `Pass 4an dual-front blocker rigor violation: tracking_indicators requires >= 6 entries (got ${indicators.length})`
        })
      }
      const srcIds = Array.isArray(macroBlocker.source_ids)
        ? macroBlocker.source_ids.filter((s): s is string => typeof s === 'string')
        : []
      if (srcIds.length === 0 || new Set(srcIds).size !== srcIds.length || srcIds.some((s) => s.trim().length === 0)) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: loc,
          message:
            'Pass 4an dual-front blocker rigor violation: source_ids must be non-empty, trimmed, and deduplicated'
        })
      }
      const bull =
        typeof macroBlocker.bull_falsification_trigger === 'string'
          ? macroBlocker.bull_falsification_trigger.trim()
          : ''
      const bear =
        typeof macroBlocker.bear_confirmation_trigger === 'string' ? macroBlocker.bear_confirmation_trigger.trim() : ''
      if (bull.length === 0 || bear.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: loc,
          message:
            'Pass 4an dual-front blocker rigor violation: bull_falsification_trigger and bear_confirmation_trigger must be non-empty'
        })
      }
    }
  }

  if (hasP507TcoModeledRows) {
    for (let i = 0; i < parsed.occupation_exposure.length; i += 1) {
      const row = parsed.occupation_exposure[i]
      if (!row) continue
      const occId = String(row.occ_id ?? i)
      const loc = `${loaded.occupation_exposure.filePath}#${occId}`
      const missingDualFields: string[] = []
      if (typeof row.cognitive_automation_exposure_0_1 !== 'number') {
        missingDualFields.push('cognitive_automation_exposure_0_1')
      }
      if (typeof row.physical_repetitive_exposure_0_1 !== 'number') {
        missingDualFields.push('physical_repetitive_exposure_0_1')
      }
      if (typeof row.fully_loaded_annual_wage_usd !== 'number') {
        missingDualFields.push('fully_loaded_annual_wage_usd')
      }
      if (missingDualFields.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: loc,
          message: `Pass 4an dual-front exposure completeness violation: missing ${missingDualFields.join(', ')}`
        })
      }
    }
  }

  // Pass 4ao: P5.09 Ring 2B robotics scaling, workspace & regional unemployment forecast invariants
  const ring2bForecastDomains = [
    'robotics_scaling_and_spof',
    'embodied_autonomy_and_workspace',
    'regional_unemployment_and_fiscal'
  ] as const
  const ring2bForecastDomainSet = new Set<string>(ring2bForecastDomains)
  const ring2bForecasts = parsed.forecasts.filter(
    (row) => typeof row.forecast_domain === 'string' && ring2bForecastDomainSet.has(row.forecast_domain)
  )
  if (ring2bForecasts.length > 0) {
    // 1. 3-Domain Ring 2B Coverage Lock (>= 5 ai_research_preregistered rows per domain)
    for (const domain of ring2bForecastDomains) {
      const preregCount = ring2bForecasts.filter(
        (r) => r.forecast_domain === domain && r.forecaster_type === 'ai_research_preregistered'
      ).length
      if (preregCount < 5) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: `${loaded.forecasts.filePath}#${domain}`,
          message: `Pass 4ao Ring 2B domain coverage violation: "${domain}" requires >= 5 ai_research_preregistered rows (got ${preregCount})`
        })
      }
    }

    // 2. Unique non-null question_cluster_id on every Ring 2B ai_research_preregistered row + Optimus anchor
    const seenPreregClusters = new Map<string, string>()
    let hasOptimusPreregAnchor = false
    for (let i = 0; i < ring2bForecasts.length; i += 1) {
      const row = ring2bForecasts[i]
      if (row?.forecaster_type !== 'ai_research_preregistered') continue
      const fid = String(row.forecast_id ?? i)
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const cluster = typeof row.question_cluster_id === 'string' ? row.question_cluster_id.trim() : ''
      if (cluster.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message:
            'Pass 4ao Ring 2B cluster violation: ai_research_preregistered row requires non-null question_cluster_id'
        })
      } else {
        const prev = seenPreregClusters.get(cluster)
        if (prev) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4ao Ring 2B cluster violation: duplicate question_cluster_id "${cluster}" (also on "${prev}")`
          })
        } else {
          seenPreregClusters.set(cluster, fid)
        }
        if (cluster === 'cluster-embodied-optimus-2028') {
          hasOptimusPreregAnchor = true
        }
      }

      // 4. Mandatory blocker & regime linkage on every Ring 2B ai_research_preregistered row
      const linkedBlockers = Array.isArray(row.linked_blocker_ids)
        ? row.linked_blocker_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const linkedRegimes = Array.isArray(row.linked_regime_ids)
        ? row.linked_regime_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      if (linkedBlockers.length === 0 || linkedRegimes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4ao Ring 2B linkage violation: requires >= 1 linked_blocker_ids (got ${linkedBlockers.length}) and >= 1 linked_regime_ids (got ${linkedRegimes.length})`
        })
      }
    }

    if (!hasOptimusPreregAnchor) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#cluster-embodied-optimus-2028`,
        message:
          'Pass 4ao Ring 2B cluster violation: missing ai_research_preregistered anchor for cluster-embodied-optimus-2028'
      })
    }

    // 3. Balanced retrospective calibration (outcome 0 AND 1) + src-p509-* canonical_url uniqueness
    const resolvedZeros = ring2bForecasts.filter((r) => r.outcome_resolved === 0).length
    const resolvedOnes = ring2bForecasts.filter((r) => r.outcome_resolved === 1).length
    if (resolvedZeros < 1 || resolvedOnes < 1) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#ring2b-retrospective`,
        message: `Pass 4ao Ring 2B calibration balance violation: requires >= 1 outcome_resolved=0 (got ${resolvedZeros}) and >= 1 outcome_resolved=1 (got ${resolvedOnes})`
      })
    }

    const p509Sources = parsed.sources.filter(
      (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p509-')
    )
    if (p509Sources.length > 0) {
      const urlCounts = new Map<string, number>()
      for (const src of parsed.sources) {
        if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
          urlCounts.set(src.canonical_url, (urlCounts.get(src.canonical_url) ?? 0) + 1)
        }
      }
      for (const src of p509Sources) {
        const sid = String(src.source_id)
        const url = typeof src.canonical_url === 'string' ? src.canonical_url : ''
        if (url.length > 0 && (urlCounts.get(url) ?? 0) > 1) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: `${loaded.sources.filePath}#${sid}`,
            message: `Pass 4ao src-p509 provenance violation: duplicate canonical_url "${url}" collides with another source row`
          })
        }
      }
    }
  }

  // Pass 4ap: Phase 5 (Ring 2B) structural completion, Layer-6 SPOF linkage, Felten crosswalk, findings & zero-synthetic-JSON-SHA locks
  const p5RequiredFormFactors = ['humanoid_bipedal', 'humanoid_wheeled', 'amr_warehouse', 'industrial_arm'] as const
  const p5RequiredArchTypes = [
    'vla_end_to_end',
    'hierarchical_vlm_policy',
    'world_model_action',
    'sim_to_real_rl'
  ] as const
  const p5RequiredOpenness = [
    'L0_closed_api',
    'L1_open_weights_restricted',
    'L2_open_weights_permissive',
    'L3_open_weights_and_recipe',
    'L4_fully_open_science'
  ] as const
  const p5Layer6SpofIds = ['ndfeb-rare-earth-magnets', 'precision-robot-actuators', 'dexterous-tactile-hands'] as const
  const p5RequiredRegimes = [
    'us_wage_arbitrage',
    'eu_union_retraining_and_firm',
    'jp_kr_aging_shortage_pull',
    'cn_wage_demographic_transition',
    'enterprise_warehouse_fulfillment',
    'cross_country_multi_regime'
  ] as const
  const p5RequiredSteps = ['P5.01', 'P5.02', 'P5.03', 'P5.04', 'P5.05', 'P5.06', 'P5.07', 'P5.08', 'P5.09'] as const

  if (parsed.robot_platforms.length >= 15 && parsed.embodied_models.length >= 27) {
    // 1. Platform & Embodied-Model Structural Lock
    const seenFormFactors = new Set<string>()
    for (let i = 0; i < parsed.robot_platforms.length; i += 1) {
      const row = parsed.robot_platforms[i]
      if (!row) continue
      const pid = String(row.id ?? i)
      const loc = `${loaded.robot_platforms.filePath}#${pid}`
      if (typeof row.form_factor === 'string') seenFormFactors.add(row.form_factor)
      if (row.status === 'mass_production') {
        const missing: string[] = []
        if (row.est_bom_usd === null || row.est_bom_usd === undefined) missing.push('est_bom_usd')
        if (row.verified_annual_shipments_units === null || row.verified_annual_shipments_units === undefined) {
          missing.push('verified_annual_shipments_units')
        }
        if (typeof row.verified_shipments_period !== 'string' || row.verified_shipments_period.trim().length === 0) {
          missing.push('verified_shipments_period')
        }
        if (missing.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'robot_platforms',
            location: loc,
            message: `Pass 4ap mass_production platform completeness violation: missing ${missing.join(', ')}`
          })
        }
      }
    }
    for (const ff of p5RequiredFormFactors) {
      if (!seenFormFactors.has(ff)) {
        errors.push({
          pass: 'policy',
          table: 'robot_platforms',
          location: `${loaded.robot_platforms.filePath}#form_factor:${ff}`,
          message: `Pass 4ap platform form_factor coverage violation: missing "${ff}"`
        })
      }
    }

    const seenArchTypes = new Set<string>()
    const seenOpenness = new Set<string>()
    for (let i = 0; i < parsed.embodied_models.length; i += 1) {
      const row = parsed.embodied_models[i]
      if (!row) continue
      const mid = String(row.id ?? i)
      const loc = `${loaded.embodied_models.filePath}#${mid}`
      if (typeof row.architecture_type === 'string') seenArchTypes.add(row.architecture_type)
      if (typeof row.openness_level === 'string') seenOpenness.add(row.openness_level)
      const simNotes = typeof row.sim_engine_or_dataset_notes === 'string' ? row.sim_engine_or_dataset_notes.trim() : ''
      const intNotes = typeof row.human_intervention_notes === 'string' ? row.human_intervention_notes.trim() : ''
      if (simNotes.length === 0 || intNotes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'embodied_models',
          location: loc,
          message:
            'Pass 4ap embodied_models notes completeness violation: sim_engine_or_dataset_notes and human_intervention_notes must be non-empty'
        })
      }
    }
    for (const arch of p5RequiredArchTypes) {
      if (!seenArchTypes.has(arch)) {
        errors.push({
          pass: 'policy',
          table: 'embodied_models',
          location: `${loaded.embodied_models.filePath}#architecture_type:${arch}`,
          message: `Pass 4ap embodied_models architecture_type coverage violation: missing "${arch}"`
        })
      }
    }
    for (const open of p5RequiredOpenness) {
      if (!seenOpenness.has(open)) {
        errors.push({
          pass: 'policy',
          table: 'embodied_models',
          location: `${loaded.embodied_models.filePath}#openness_level:${open}`,
          message: `Pass 4ap embodied_models openness_level coverage violation: missing "${open}"`
        })
      }
    }

    // 2. Layer-6 SPOF Blocker-Linkage Lock
    const geoBlocker = parsed.blockers.find((b) => b.id === 'blk/geopolitical-chokepoint-shock')
    const geoLinkedChokepoints = new Set(
      Array.isArray(geoBlocker?.linked_chokepoint_ids)
        ? geoBlocker.linked_chokepoint_ids.filter((v): v is string => typeof v === 'string')
        : []
    )
    for (const spofId of p5Layer6SpofIds) {
      const cp = parsed.supply_chokepoints.find((row) => row.id === spofId)
      const auditedAt = typeof cp?.last_audited_at === 'string' ? cp.last_audited_at.trim() : ''
      if (!cp || auditedAt.length === 0 || !geoLinkedChokepoints.has(spofId)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: `${loaded.supply_chokepoints.filePath}#${spofId}`,
          message: `Pass 4ap Layer-6 SPOF linkage violation: "${spofId}" requires non-null last_audited_at and membership in blk/geopolitical-chokepoint-shock.linked_chokepoint_ids`
        })
      }
    }

    // 3. Felten Crosswalk Completeness Lock (<= 1 honest null strictly on SOC 15-2051)
    const seenSectors = new Set<string>()
    if (parsed.occupation_exposure.length < 64) {
      errors.push({
        pass: 'policy',
        table: 'occupation_exposure',
        location: loaded.occupation_exposure.filePath,
        message: `Pass 4ap occupation_exposure count violation: requires >= 64 rows (got ${parsed.occupation_exposure.length})`
      })
    }
    for (let i = 0; i < parsed.occupation_exposure.length; i += 1) {
      const row = parsed.occupation_exposure[i]
      if (!row) continue
      if (typeof row.sector_group === 'string') seenSectors.add(row.sector_group)
      const soc = typeof row.soc_or_isco_code === 'string' ? row.soc_or_isco_code : ''
      const felten = row.felten_aioe_score
      if (
        (felten === null || felten === undefined || typeof felten !== 'number' || !Number.isFinite(felten)) &&
        soc !== '15-2051'
      ) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: `${loaded.occupation_exposure.filePath}#${String(row.occ_id ?? i)}`,
          message: `Pass 4ap Felten crosswalk completeness violation: only SOC 15-2051 may have null felten_aioe_score (got null on "${soc}")`
        })
      }
    }
    for (const sector of RepetitiveSectorGroupSchema.options) {
      if (!seenSectors.has(sector)) {
        errors.push({
          pass: 'policy',
          table: 'occupation_exposure',
          location: `${loaded.occupation_exposure.filePath}#sector:${sector}`,
          message: `Pass 4ap occupation_exposure sector coverage violation: missing "${sector}"`
        })
      }
    }

    // 4. Ring 2B Milestones, Causal Regimes & Paper X P5.01-P5.09 Findings Lock
    const platformIdSet = new Set(parsed.robot_platforms.map((r) => String(r.id ?? '')))
    const embodiedIdSet = new Set(parsed.embodied_models.map((r) => String(r.id ?? '')))
    const spofIdSet = new Set<string>(p5Layer6SpofIds)
    const p5MilestoneSourceRe = /^src-(rob|vla|p50|labor|onet|oews|eloundou|felten)-/
    const ring2bMilestoneRows = parsed.milestones.filter((row) => {
      const linked = Array.isArray(row.linked_entity_ids) ? row.linked_entity_ids : []
      const linkedMatch = linked.some(
        (item) =>
          typeof item === 'string' && (platformIdSet.has(item) || embodiedIdSet.has(item) || spofIdSet.has(item))
      )
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      return linkedMatch || p5MilestoneSourceRe.test(sid)
    })
    if (ring2bMilestoneRows.length < 14) {
      errors.push({
        pass: 'policy',
        table: 'milestones',
        location: loaded.milestones.filePath,
        message: `Pass 4ap Ring 2B milestones lock violation: requires >= 14 Ring 2B milestones (got ${ring2bMilestoneRows.length})`
      })
    }

    const p5CausalRows = parsed.real_world_rcts.filter((row) => row.domain_pillar === 'physical_robotics')
    if (p5CausalRows.length < 24) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: `${loaded.real_world_rcts.filePath}#physical_robotics`,
        message: `Pass 4ap causal robotics lock violation: requires >= 24 physical_robotics studies (got ${p5CausalRows.length})`
      })
    }
    const seenRegimes = new Set(
      p5CausalRows.map((row) => (typeof row.institutional_regime === 'string' ? row.institutional_regime : ''))
    )
    for (const regime of p5RequiredRegimes) {
      if (!seenRegimes.has(regime)) {
        errors.push({
          pass: 'policy',
          table: 'real_world_rcts',
          location: `${loaded.real_world_rcts.filePath}#regime:${regime}`,
          message: `Pass 4ap causal robotics regime coverage violation: missing "${regime}"`
        })
      }
    }

    const p5Findings = parsed.synthesis_findings.filter(
      (row) => typeof row.step_id === 'string' && row.step_id.startsWith('P5.')
    )
    if (p5Findings.length < 9) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P5.*`,
        message: `Pass 4ap Paper X P5 findings lock violation: requires >= 9 P5.* findings (got ${p5Findings.length})`
      })
    }
    const seenP5Steps = new Set<string>()
    for (let i = 0; i < p5Findings.length; i += 1) {
      const row = p5Findings[i]
      if (!row) continue
      const fid = String(row.finding_id ?? i)
      const stepId = typeof row.step_id === 'string' ? row.step_id : ''
      seenP5Steps.add(stepId)
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message:
            'Pass 4ap Paper X P5 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
    }
    for (const stepId of p5RequiredSteps) {
      if (!seenP5Steps.has(stepId)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${stepId}`,
          message: `Pass 4ap Paper X P5 finding coverage violation: missing finding for "${stepId}"`
        })
      }
    }

    // 5. Phase 5 Zero-Synthetic-JSON-SHA Guard (preserves local_path === null validity for Phases 6-13)
    const p4FrontierClaimOrgs = new Set(['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai'])
    const p4MacroProviders = new Set(['energy-grid', 'fred-bls'])
    const ring2bSourceIds = new Set<string>()
    const addRefIds = (row: ParsedRow): void => {
      for (const field of [
        'source_id',
        'independent_source_id',
        'source_ids',
        'primary_source_ids',
        'secondary_source_ids',
        'tco_model_source_ids'
      ] as const) {
        const val = row[field]
        if (typeof val === 'string' && val.length > 0) ring2bSourceIds.add(val)
        else if (Array.isArray(val)) {
          for (const item of val) {
            if (typeof item === 'string' && item.length > 0) ring2bSourceIds.add(item)
          }
        }
      }
    }
    for (const row of parsed.robot_platforms) addRefIds(row)
    for (const row of parsed.robotics_deployments) addRefIds(row)
    for (const row of parsed.embodied_models) addRefIds(row)
    for (const row of parsed.occupation_exposure) addRefIds(row)
    for (const row of parsed.supply_chokepoints) {
      if (typeof row.id === 'string' && spofIdSet.has(row.id)) addRefIds(row)
    }
    for (const row of parsed.claim_audits) {
      if (!(typeof row.issuer_org_id === 'string' && p4FrontierClaimOrgs.has(row.issuer_org_id))) addRefIds(row)
    }
    for (const row of parsed.macro_labor_series) {
      if (typeof row.provider_id !== 'string' || !p4MacroProviders.has(row.provider_id)) addRefIds(row)
    }
    for (const row of p5CausalRows) addRefIds(row)
    for (const row of ring2bForecasts) addRefIds(row)
    for (const row of p5Findings) addRefIds(row)
    for (const row of ring2bMilestoneRows) addRefIds(row)

    for (let i = 0; i < parsed.sources.length; i += 1) {
      const row = parsed.sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      if (!ring2bSourceIds.has(sid) || typeof row.content_sha256 !== 'string') continue
      const syntheticHash = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: row.canonical_url,
            source_kind: row.source_kind,
            title: row.title,
            authors_or_org: row.authors_or_org,
            published_at: row.published_at
          })
        )
        .digest('hex')
      if (row.content_sha256 === syntheticHash) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${sid}`,
          message:
            'Pass 4ap Phase 5 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
        })
      }
    }
  }

  // Pass 4aq: Phase 6 / Ring 3B (P6.01) Goldwater-Rule clinical/PII guard, Cohort 1-2 completeness & FK dedupe, non-placeholder orgs, dossier lock, src-p601-* provenance, and P6.01 finding guard
  const p601Cohort12Ids = [
    'geoffrey-hinton',
    'yoshua-bengio',
    'yann-lecun',
    'juergen-schmidhuber',
    'ashish-vaswani',
    'noam-shazeer',
    'ilya-sutskever',
    'john-schulman',
    'andrej-karpathy',
    'fei-fei-li',
    'richard-sutton',
    'sam-altman',
    'greg-brockman',
    'mira-murati',
    'dario-amodei',
    'daniela-amodei',
    'demis-hassabis',
    'shane-legg',
    'mark-zuckerberg',
    'liang-wenfeng',
    'arthur-mensch',
    'elon-musk',
    'mustafa-suleyman'
  ] as const
  const p601Cohort12Set = new Set<string>(p601Cohort12Ids)
  const p601DossierRelPath = 'content/people/cohort-1-2-scientists-and-ai-founders.md'
  const goldwaterClinicalRe =
    /\b(narcissistic personality disorder|bipolar disorder|borderline personality|antisocial personality|paranoid schizophrenia|major depressive disorder|psychopath|sociopath|autism spectrum diagnosis|mental illness)\b/i
  const piiEmailRe = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
  const piiSsnRe = /\b\d{3}-\d{2}-\d{4}\b/
  const piiPhoneRe = /(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/

  if (parsed.key_figures.length > 0) {
    const figuresById = new Map<string, ParsedRow>()
    for (let i = 0; i < parsed.key_figures.length; i += 1) {
      const row = parsed.key_figures[i]
      if (!row) continue
      const fid = String(row.id ?? i)
      figuresById.set(fid, row)
      const loc = `${loaded.key_figures.filePath}#${fid}`

      // 1. Goldwater-Rule clinical-diagnosis & PII ban across prose fields
      const proseChunks: string[] = []
      for (const field of [
        'formative_background_summary',
        'personal_growth_trajectory',
        'decision_style_notes',
        'governance_control_notes'
      ] as const) {
        if (typeof row[field] === 'string') proseChunks.push(row[field])
      }
      for (const arrField of ['key_tension_points', 'education_and_mentors'] as const) {
        const arr = row[arrField]
        if (Array.isArray(arr)) {
          for (const item of arr) {
            if (typeof item === 'string') proseChunks.push(item)
          }
        }
      }
      for (const text of proseChunks) {
        const clinHit = text.match(goldwaterClinicalRe)
        if (clinHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: loc,
            message: `Pass 4aq Goldwater-Rule clinical-diagnosis violation: forbidden term "${clinHit[0]}" in prose`
          })
        }
        const piiHit = text.match(piiEmailRe) ?? text.match(piiSsnRe) ?? text.match(piiPhoneRe)
        if (piiHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: loc,
            message: `Pass 4aq Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${piiHit[0]}"`
          })
        }
      }

      // 2. Array deduplication lock across cohorts, nationality_iso2s, affiliated_org_ids, primary_source_ids
      for (const arrField of ['cohorts', 'nationality_iso2s', 'affiliated_org_ids', 'primary_source_ids'] as const) {
        const arr = row[arrField]
        if (!Array.isArray(arr)) continue
        const seen = new Set<string>()
        for (const item of arr) {
          if (typeof item !== 'string') continue
          if (seen.has(item)) {
            errors.push({
              pass: 'policy',
              table: 'key_figures',
              location: loc,
              message: `Pass 4aq key_figures array deduplication violation: duplicate "${item}" in ${arrField}`
            })
          }
          seen.add(item)
        }
      }
    }

    // 3. Cohort 1-2 completeness, non-placeholder org, and dossier disk lock (gated on full P6.01+ table)
    if (parsed.key_figures.length >= 34) {
      for (const slug of p601Cohort12Ids) {
        const row = figuresById.get(slug)
        if (!row) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: `${loaded.key_figures.filePath}#${slug}`,
            message: `Pass 4aq Cohort 1-2 completeness violation: missing required figure "${slug}"`
          })
          continue
        }
        const srcs = Array.isArray(row.primary_source_ids)
          ? new Set(row.primary_source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
          : new Set<string>()
        if (srcs.size < 2) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: `${loaded.key_figures.filePath}#${slug}`,
            message: `Pass 4aq Cohort 1-2 provenance violation: "${slug}" requires >= 2 unique primary_source_ids (got ${srcs.size})`
          })
        }
        if (row.primary_org_id === 'other-industry') {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: `${loaded.key_figures.filePath}#${slug}`,
            message: `Pass 4aq non-placeholder org violation: "${slug}" may not use primary_org_id "other-industry"`
          })
        }
        const expectedFigDossier = `content/people/figures/${slug}.md`
        if (row.dossier_path !== expectedFigDossier) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: `${loaded.key_figures.filePath}#${slug}`,
            message: `Pass 4aq dossier_path violation: "${slug}" must point to "${expectedFigDossier}" (got "${String(row.dossier_path)}")`
          })
        }
        const figDossierAbs = join(rootDir, expectedFigDossier)
        if (!existsSync(figDossierAbs)) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4aq individual dossier disk lock violation: missing "${expectedFigDossier}"`
          })
        } else {
          const figText = readFileSync(figDossierAbs, 'utf-8')
          const figBytes = Buffer.byteLength(figText, 'utf-8')
          if (figBytes < 800) {
            errors.push({
              pass: 'policy',
              table: 'key_figures',
              location: expectedFigDossier,
              message: `Pass 4aq individual dossier size violation: "${expectedFigDossier}" is ${figBytes}B (< 800B minimum)`
            })
          }
          if (/file:\/\/\/(?:Users|home)\//i.test(figText)) {
            errors.push({
              pass: 'policy',
              table: 'key_figures',
              location: expectedFigDossier,
              message: `Pass 4aq individual dossier local-URI violation: "${expectedFigDossier}" contains forbidden file:///(Users|home)/ URI`
            })
          }
          const figClinHit = figText.match(goldwaterClinicalRe)
          if (figClinHit) {
            errors.push({
              pass: 'policy',
              table: 'key_figures',
              location: expectedFigDossier,
              message: `Pass 4aq Goldwater-Rule clinical-diagnosis violation: forbidden term "${figClinHit[0]}" in individual dossier`
            })
          }
          const figPiiHit = figText.match(piiEmailRe) ?? figText.match(piiSsnRe) ?? figText.match(piiPhoneRe)
          if (figPiiHit) {
            errors.push({
              pass: 'policy',
              table: 'key_figures',
              location: expectedFigDossier,
              message: `Pass 4aq Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${figPiiHit[0]}" in individual dossier`
            })
          }
        }
      }
      const dossierAbs = join(rootDir, p601DossierRelPath)
      if (!existsSync(dossierAbs)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p601DossierRelPath,
          message: `Pass 4aq dossier disk lock violation: missing "${p601DossierRelPath}"`
        })
      } else {
        const dossierText = readFileSync(dossierAbs, 'utf-8')
        if (/file:\/\/\/(?:Users|home)\//i.test(dossierText)) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: p601DossierRelPath,
            message: 'Pass 4aq dossier local-URI violation: contains forbidden file:///(Users|home)/ URI'
          })
        }
      }
      // Also guard against unexpected non-Cohort-1-2 figures claiming Cohort 1-2 dossier_path with placeholder org
      for (const [fid, row] of figuresById) {
        if (
          !p601Cohort12Set.has(fid) &&
          row.dossier_path === p601DossierRelPath &&
          row.primary_org_id === 'other-industry'
        ) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: `${loaded.key_figures.filePath}#${fid}`,
            message: `Pass 4aq non-placeholder org violation: "${fid}" uses Cohort 1-2 dossier_path with "other-industry"`
          })
        }
      }
    }
  }

  // 4. src-p601-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  const p601Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p601-')
  )
  if (p601Sources.length > 0) {
    const p601UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p601UrlCounts.set(src.canonical_url, (p601UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p601Sources.length; i += 1) {
      const row = p601Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p601UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aq src-p601 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aq src-p601 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p601ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p601ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aq src-p601 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4aq src-p601 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 5. Paper X P6.01 finding completeness & src-p601-* isolation lock
  const p601Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.01')
  for (let i = 0; i < p601Findings.length; i += 1) {
    const row = p601Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4aq Paper X P6.01 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p601-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4aq Paper X P6.01 isolation violation: source_id "${sid}" must start with "src-p601-"`
        })
      }
    }
  }

  // Pass 4ar: Phase 6 / Ring 3B (P6.02) Cohort 3-4 completeness, elon-musk robotics bridge, provenance & non-placeholder orgs, dossier disk/URI lock, src-p602-* provenance, and P6.02 finding isolation
  const p602Cohort34Ids = [
    'brett-adcock',
    'wang-xingxing',
    'peng-zhihui',
    'marc-raibert',
    'sergey-levine',
    'karol-hausman',
    'bernt-bornich',
    'jensen-huang',
    'morris-chang',
    'cc-wei',
    'christophe-fouquet',
    'peter-wennink',
    'hock-tan',
    'lisa-su',
    'ren-zhengfei',
    'chey-tae-won'
  ] as const
  const p602Cohort34Set = new Set<string>(p602Cohort34Ids)
  const p602DossierRelPath = 'content/people/cohort-3-4-robotics-and-hardware-stewards.md'

  if (parsed.key_figures.length >= 41) {
    const figuresById = new Map<string, ParsedRow>()
    for (let i = 0; i < parsed.key_figures.length; i += 1) {
      const row = parsed.key_figures[i]
      if (!row) continue
      figuresById.set(String(row.id ?? i), row)
    }

    // 1. Cohort 3-4 completeness, elon-musk robotics_leader bridge, non-placeholder org, and >= 2 unique sources
    for (const slug of p602Cohort34Ids) {
      const row = figuresById.get(slug)
      if (!row) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4ar Cohort 3-4 completeness violation: missing required figure "${slug}"`
        })
        continue
      }
      const srcs = Array.isArray(row.primary_source_ids)
        ? new Set(row.primary_source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
        : new Set<string>()
      if (srcs.size < 2) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4ar Cohort 3-4 provenance violation: "${slug}" requires >= 2 unique primary_source_ids (got ${srcs.size})`
        })
      }
      if (row.primary_org_id === 'other-industry') {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4ar non-placeholder org violation: "${slug}" may not use primary_org_id "other-industry"`
        })
      }
      const expectedFigDossier = `content/people/figures/${slug}.md`
      if (row.dossier_path !== expectedFigDossier) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4ar dossier_path violation: "${slug}" must point to "${expectedFigDossier}" (got "${String(row.dossier_path)}")`
        })
      }
      const figDossierAbs = join(rootDir, expectedFigDossier)
      if (!existsSync(figDossierAbs)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: expectedFigDossier,
          message: `Pass 4ar individual dossier disk lock violation: missing "${expectedFigDossier}"`
        })
      } else {
        const figText = readFileSync(figDossierAbs, 'utf-8')
        const figBytes = Buffer.byteLength(figText, 'utf-8')
        if (figBytes < 800) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4ar individual dossier size violation: "${expectedFigDossier}" is ${figBytes}B (< 800B minimum)`
          })
        }
        if (/file:\/\/\/(?:Users|home)\//i.test(figText)) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4ar individual dossier local-URI violation: "${expectedFigDossier}" contains forbidden file:///(Users|home)/ URI`
          })
        }
        const figClinHit = figText.match(goldwaterClinicalRe)
        if (figClinHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4ar Goldwater-Rule clinical-diagnosis violation: forbidden term "${figClinHit[0]}" in individual dossier`
          })
        }
        const figPiiHit = figText.match(piiEmailRe) ?? figText.match(piiSsnRe) ?? figText.match(piiPhoneRe)
        if (figPiiHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4ar Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${figPiiHit[0]}" in individual dossier`
          })
        }
      }
    }

    const muskRow = figuresById.get('elon-musk')
    const muskCohorts = Array.isArray(muskRow?.cohorts) ? muskRow.cohorts : []
    if (!muskRow || !muskCohorts.includes('robotics_leader')) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: `${loaded.key_figures.filePath}#elon-musk`,
        message: 'Pass 4ar Cohort 3-4 bridge violation: "elon-musk" must exist and retain "robotics_leader" in cohorts'
      })
    }

    // 2. Dossier disk existence & zero file:/// local-URI guard
    const p602DossierAbs = join(rootDir, p602DossierRelPath)
    if (!existsSync(p602DossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: p602DossierRelPath,
        message: `Pass 4ar dossier disk lock violation: missing "${p602DossierRelPath}"`
      })
    } else {
      const p602DossierText = readFileSync(p602DossierAbs, 'utf-8')
      if (/file:\/\/\/(?:Users|home)\//i.test(p602DossierText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p602DossierRelPath,
          message: 'Pass 4ar dossier local-URI violation: contains forbidden file:///(Users|home)/ URI'
        })
      }
    }

    for (const [fid, row] of figuresById) {
      if (
        !p602Cohort34Set.has(fid) &&
        row.dossier_path === p602DossierRelPath &&
        row.primary_org_id === 'other-industry'
      ) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${fid}`,
          message: `Pass 4ar non-placeholder org violation: "${fid}" uses Cohort 3-4 dossier_path with "other-industry"`
        })
      }
    }
  }

  // 3. src-p602-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  const p602Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p602-')
  )
  if (p602Sources.length > 0) {
    const p602UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p602UrlCounts.set(src.canonical_url, (p602UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p602Sources.length; i += 1) {
      const row = p602Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p602UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ar src-p602 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ar src-p602 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p602ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p602ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ar src-p602 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4ar src-p602 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 4. Paper X P6.02 finding completeness & src-p602-* isolation lock
  const p602Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.02')
  for (let i = 0; i < p602Findings.length; i += 1) {
    const row = p602Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4ar Paper X P6.02 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p602-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4ar Paper X P6.02 isolation violation: source_id "${sid}" must start with "src-p602-"`
        })
      }
    }
  }

  // Pass 4as: Phase 6 / Ring 3B (P6.03) Cohort 5-7 completeness, mark-zuckerberg hyperscaler bridge, provenance & non-placeholder orgs, dossier disk/URI lock, src-p603-* provenance, and P6.03 finding isolation
  const p603Cohort57Ids = [
    'satya-nadella',
    'sundar-pichai',
    'andy-jassy',
    'larry-ellison',
    'masayoshi-son',
    'doug-ostrover',
    'marc-rowan',
    'reid-hoffman',
    'peter-thiel',
    'marc-andreessen',
    'vinod-khosla',
    'nat-friedman',
    'daniel-gross',
    'ian-hogarth',
    'beth-barnes',
    'gina-raimondo',
    'jake-sullivan',
    'david-sacks',
    'lina-khan',
    'margrethe-vestager'
  ] as const
  const p603Cohort57Set = new Set<string>(p603Cohort57Ids)
  const p603DossierRelPath = 'content/people/cohort-5-7-capital-and-policy-brokers.md'

  if (parsed.key_figures.length >= 59) {
    const figuresById = new Map<string, ParsedRow>()
    for (let i = 0; i < parsed.key_figures.length; i += 1) {
      const row = parsed.key_figures[i]
      if (!row) continue
      figuresById.set(String(row.id ?? i), row)
    }

    // 1. Cohort 5-7 completeness, mark-zuckerberg hyperscaler_allocator bridge, non-placeholder org, and >= 2 unique sources
    for (const slug of p603Cohort57Ids) {
      const row = figuresById.get(slug)
      if (!row) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4as Cohort 5-7 completeness violation: missing required figure "${slug}"`
        })
        continue
      }
      const srcs = Array.isArray(row.primary_source_ids)
        ? new Set(row.primary_source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
        : new Set<string>()
      if (srcs.size < 2) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4as Cohort 5-7 provenance violation: "${slug}" requires >= 2 unique primary_source_ids (got ${srcs.size})`
        })
      }
      if (row.primary_org_id === 'other-industry') {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4as non-placeholder org violation: "${slug}" may not use primary_org_id "other-industry"`
        })
      }
      const expectedFigDossier = `content/people/figures/${slug}.md`
      if (row.dossier_path !== expectedFigDossier) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${slug}`,
          message: `Pass 4as dossier_path violation: "${slug}" must point to "${expectedFigDossier}" (got "${String(row.dossier_path)}")`
        })
      }
      const figDossierAbs = join(rootDir, expectedFigDossier)
      if (!existsSync(figDossierAbs)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: expectedFigDossier,
          message: `Pass 4as individual dossier disk lock violation: missing "${expectedFigDossier}"`
        })
      } else {
        const figText = readFileSync(figDossierAbs, 'utf-8')
        const figBytes = Buffer.byteLength(figText, 'utf-8')
        if (figBytes < 800) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4as individual dossier size violation: "${expectedFigDossier}" is ${figBytes}B (< 800B minimum)`
          })
        }
        if (/file:\/\/\/(?:Users|home)\//i.test(figText)) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4as individual dossier local-URI violation: "${expectedFigDossier}" contains forbidden file:///(Users|home)/ URI`
          })
        }
        const figClinHit = figText.match(goldwaterClinicalRe)
        if (figClinHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4as Goldwater-Rule clinical-diagnosis violation: forbidden term "${figClinHit[0]}" in individual dossier`
          })
        }
        const figPiiHit = figText.match(piiEmailRe) ?? figText.match(piiSsnRe) ?? figText.match(piiPhoneRe)
        if (figPiiHit) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: expectedFigDossier,
            message: `Pass 4as Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${figPiiHit[0]}" in individual dossier`
          })
        }
      }
    }

    const zuckRow = figuresById.get('mark-zuckerberg')
    const zuckCohorts = Array.isArray(zuckRow?.cohorts) ? zuckRow.cohorts : []
    if (!zuckRow || !zuckCohorts.includes('hyperscaler_allocator')) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: `${loaded.key_figures.filePath}#mark-zuckerberg`,
        message:
          'Pass 4as Cohort 5-7 bridge violation: "mark-zuckerberg" must exist and retain "hyperscaler_allocator" in cohorts'
      })
    }

    // 2. Dossier disk existence & zero file:/// local-URI guard (cohort monograph + master README)
    const p603DossierAbs = join(rootDir, p603DossierRelPath)
    if (!existsSync(p603DossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: p603DossierRelPath,
        message: `Pass 4as dossier disk lock violation: missing "${p603DossierRelPath}"`
      })
    } else {
      const p603DossierText = readFileSync(p603DossierAbs, 'utf-8')
      if (/file:\/\/\/(?:Users|home)\//i.test(p603DossierText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p603DossierRelPath,
          message: 'Pass 4as dossier local-URI violation: contains forbidden file:///(Users|home)/ URI'
        })
      }
    }
    const peopleReadmeRelPath = 'content/people/README.md'
    const peopleReadmeAbs = join(rootDir, peopleReadmeRelPath)
    if (!existsSync(peopleReadmeAbs)) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: peopleReadmeRelPath,
        message: `Pass 4as master index disk lock violation: missing "${peopleReadmeRelPath}"`
      })
    } else {
      const peopleReadmeText = readFileSync(peopleReadmeAbs, 'utf-8')
      if (/file:\/\/\/(?:Users|home)\//i.test(peopleReadmeText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: peopleReadmeRelPath,
          message: 'Pass 4as master index local-URI violation: contains forbidden file:///(Users|home)/ URI'
        })
      }
    }

    for (const [fid, row] of figuresById) {
      if (
        !p603Cohort57Set.has(fid) &&
        row.dossier_path === p603DossierRelPath &&
        row.primary_org_id === 'other-industry'
      ) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: `${loaded.key_figures.filePath}#${fid}`,
          message: `Pass 4as non-placeholder org violation: "${fid}" uses Cohort 5-7 dossier_path with "other-industry"`
        })
      }
    }
  }

  // 3. src-p603-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  const p603Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p603-')
  )
  if (p603Sources.length > 0) {
    const p603UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p603UrlCounts.set(src.canonical_url, (p603UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p603Sources.length; i += 1) {
      const row = p603Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p603UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4as src-p603 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4as src-p603 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p603ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p603ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4as src-p603 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4as src-p603 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 4. Paper X P6.03 finding completeness & src-p603-* isolation lock
  const p603Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.03')
  for (let i = 0; i < p603Findings.length; i += 1) {
    const row = p603Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4as Paper X P6.03 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p603-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4as Paper X P6.03 isolation violation: source_id "${sid}" must start with "src-p603-"`
        })
      }
    }
  }

  // Pass 4at: Phase 6 / Ring 3B (P6.04) interpersonal network graph hygiene, symmetry, Goldwater/PII, coverage, dossier lock, src-p604-* provenance, and P6.04 finding isolation
  const p604DossierRelPath = 'content/people/mentor-lineages-and-lab-schisms.md'
  const p604SymmetricTypes = new Set<string>(['cofounder', 'policy_coalition'])
  const p604AllRelationTypes = [
    'mentor_protege',
    'cofounder',
    'lab_successor',
    'board_governance_conflict',
    'litigation_adversary',
    'capital_investor',
    'supply_chain_dependency',
    'policy_coalition'
  ] as const
  const p604AllPolarities = ['alliance', 'neutral_institutional', 'tension_or_schism'] as const

  if (parsed.figure_relationships.length > 0) {
    const p604SourcePublishedYearById = new Map<string, { readonly publishedAt: string; readonly year: number }>()
    for (const src of parsed.sources) {
      const sid = typeof src.source_id === 'string' ? src.source_id : ''
      const publishedAt = typeof src.published_at === 'string' ? src.published_at : ''
      const yearMatch = /^(\d{4})/.exec(publishedAt)
      if (sid.length > 0 && yearMatch?.[1]) {
        p604SourcePublishedYearById.set(sid, { publishedAt, year: Number.parseInt(yearMatch[1], 10) })
      }
    }
    const seenEdgeTriples = new Map<string, string>()
    const seenRelationTypes = new Set<string>()
    const seenPolarities = new Set<string>()
    const connectedFigures = new Set<string>()

    for (let i = 0; i < parsed.figure_relationships.length; i += 1) {
      const row = parsed.figure_relationships[i]
      if (!row) continue
      const edgeId = String(row.edge_id ?? i)
      const loc = `${loaded.figure_relationships.filePath}#${edgeId}`
      const srcId = typeof row.source_figure_id === 'string' ? row.source_figure_id : ''
      const tgtId = typeof row.target_figure_id === 'string' ? row.target_figure_id : ''
      const relType = typeof row.relation_type === 'string' ? row.relation_type : ''
      const polarity = typeof row.tension_or_alliance === 'string' ? row.tension_or_alliance : ''
      const startYear = typeof row.start_year === 'number' ? row.start_year : null
      const endYear = typeof row.end_year === 'number' ? row.end_year : null
      const relSourceId = typeof row.source_id === 'string' ? row.source_id : ''
      const summary = typeof row.summary === 'string' ? row.summary : ''

      if (srcId.length > 0) connectedFigures.add(srcId)
      if (tgtId.length > 0) connectedFigures.add(tgtId)
      if (relType.length > 0) seenRelationTypes.add(relType)
      if (polarity.length > 0) seenPolarities.add(polarity)

      // 1. Self-loop & chronology guard
      if (srcId.length > 0 && srcId === tgtId) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at self-loop violation: source_figure_id and target_figure_id are both "${srcId}"`
        })
      }
      if (startYear !== null && endYear !== null && startYear > endYear) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at chronology violation: start_year (${startYear}) exceeds end_year (${endYear})`
        })
      }
      if (startYear !== null && relSourceId.length > 0) {
        const srcPub = p604SourcePublishedYearById.get(relSourceId)
        if (srcPub && srcPub.year < startYear) {
          errors.push({
            pass: 'policy',
            table: 'figure_relationships',
            location: loc,
            message: `Pass 4at source-chronology violation: cited source "${relSourceId}" published_at ("${srcPub.publishedAt}", year ${srcPub.year}) predates edge start_year (${startYear})`
          })
        }
      }

      // 2. Duplicate-triple & symmetric canonical ordering guard
      const tripleKey = `${srcId}|${tgtId}|${relType}`
      const prevEdge = seenEdgeTriples.get(tripleKey)
      if (prevEdge !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at duplicate-triple violation: (${tripleKey}) already emitted by "${prevEdge}"`
        })
      } else {
        seenEdgeTriples.set(tripleKey, edgeId)
      }
      if (p604SymmetricTypes.has(relType) && srcId.length > 0 && tgtId.length > 0 && srcId > tgtId) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at symmetric-ordering violation: relation_type="${relType}" requires source_figure_id < target_figure_id (got "${srcId}" > "${tgtId}")`
        })
      }

      // 3. Goldwater-Rule clinical-diagnosis & PII guard in summary
      const clinHit = summary.match(goldwaterClinicalRe)
      if (clinHit) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at Goldwater-Rule clinical-diagnosis violation: forbidden term "${clinHit[0]}" in summary`
        })
      }
      const piiHit = summary.match(piiEmailRe) ?? summary.match(piiSsnRe) ?? summary.match(piiPhoneRe)
      if (piiHit) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loc,
          message: `Pass 4at Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${piiHit[0]}"`
        })
      }
    }

    // 4. Full graph coverage & dossier lock (gated on >= 60 edges so minimal synthetic fixtures stay green)
    if (parsed.figure_relationships.length >= 60) {
      for (const reqType of p604AllRelationTypes) {
        if (!seenRelationTypes.has(reqType)) {
          errors.push({
            pass: 'policy',
            table: 'figure_relationships',
            location: loaded.figure_relationships.filePath,
            message: `Pass 4at relation_type coverage violation: missing required relation_type "${reqType}"`
          })
        }
      }
      for (const reqPol of p604AllPolarities) {
        if (!seenPolarities.has(reqPol)) {
          errors.push({
            pass: 'policy',
            table: 'figure_relationships',
            location: loaded.figure_relationships.filePath,
            message: `Pass 4at polarity coverage violation: missing required tension_or_alliance "${reqPol}"`
          })
        }
      }
      if (connectedFigures.size < 45) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loaded.figure_relationships.filePath,
          message: `Pass 4at connected-figure floor violation: connected ${connectedFigures.size} canonical figures (< 45 required)`
        })
      }
      const p604DossierAbs = join(rootDir, p604DossierRelPath)
      if (!existsSync(p604DossierAbs)) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: p604DossierRelPath,
          message: `Pass 4at dossier disk lock violation: missing "${p604DossierRelPath}"`
        })
      } else {
        const p604DossierText = readFileSync(p604DossierAbs, 'utf-8')
        if (/file:\/\/\/(?:Users|home)\//i.test(p604DossierText)) {
          errors.push({
            pass: 'policy',
            table: 'figure_relationships',
            location: p604DossierRelPath,
            message: 'Pass 4at dossier local-URI violation: contains forbidden file:///(Users|home)/ URI'
          })
        }
      }
    }
  }

  // 5. src-p604-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  const p604Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p604-')
  )
  if (p604Sources.length > 0) {
    const p604UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p604UrlCounts.set(src.canonical_url, (p604UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p604Sources.length; i += 1) {
      const row = p604Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p604UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4at src-p604 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4at src-p604 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p604ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p604ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4at src-p604 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4at src-p604 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 6. Paper X P6.04 finding completeness & src-p604-* isolation lock
  const p604Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.04')
  for (let i = 0; i < p604Findings.length; i += 1) {
    const row = p604Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4at Paper X P6.04 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p604-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4at Paper X P6.04 isolation violation: source_id "${sid}" must start with "src-p604-"`
        })
      }
    }
  }

  // Pass 4au: Phase 6 / Ring 3B (P6.05) longitudinal stance-shift chronology, dual-source, uniqueness, Goldwater/PII, coverage, dossier, src-p605-* provenance, and P6.05 finding isolation
  const p605RequiredTopics = [
    'open_vs_closed_weights',
    'nonprofit_vs_forprofit',
    'safety_vs_speed',
    'china_export_controls',
    'robotics_timelines',
    'labor_displacement',
    'regulatory_posture'
  ] as const
  const p605RequiredAlignments = ['consistent', 'evolved_openly', 'reversed_or_diverged'] as const
  const p605RequiredCohorts = [
    'foundational_scientist',
    'frontier_ai_leader',
    'robotics_leader',
    'hardware_spof_steward',
    'hyperscaler_allocator',
    'capital_vc_broker',
    'policy_safety_architect'
  ] as const
  const p605DossierRelPath = 'content/people/worldview-evolution-and-revealed-preferences.md'

  if (parsed.figure_stance_shifts.length > 0) {
    const p605SourcePublishedById = new Map<string, string>()
    for (const src of parsed.sources) {
      const sid = typeof src.source_id === 'string' ? src.source_id : ''
      const publishedAt = typeof src.published_at === 'string' ? src.published_at : ''
      if (sid.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) {
        p605SourcePublishedById.set(sid, publishedAt)
      }
    }
    const seenFigTopic = new Map<string, string>()
    const seenTopics = new Set<string>()
    const seenAlignments = new Set<string>()
    const seenFigures = new Set<string>()
    const seenCohorts = new Set<string>()
    const figureCohortsMap = new Map<string, string[]>()
    for (const kf of parsed.key_figures) {
      if (typeof kf.id === 'string' && Array.isArray(kf.cohorts)) {
        figureCohortsMap.set(
          kf.id,
          kf.cohorts.filter((c): c is string => typeof c === 'string')
        )
      }
    }

    for (let i = 0; i < parsed.figure_stance_shifts.length; i += 1) {
      const row = parsed.figure_stance_shifts[i]
      if (!row) continue
      const shiftId = String(row.shift_id ?? i)
      const figId = String(row.figure_id ?? '')
      const topic = String(row.topic ?? '')
      const earlierDate = String(row.earlier_date ?? '')
      const laterDate = String(row.later_date ?? '')
      const alignment = String(row.revealed_action_alignment ?? '')
      const earlierText = String(row.earlier_stated_position ?? '')
      const laterText = String(row.later_stated_or_revealed_position ?? '')
      const catalyst = String(row.catalyst_event ?? '')
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const loc = `${loaded.figure_stance_shifts.filePath}#${shiftId}`

      seenTopics.add(topic)
      seenAlignments.add(alignment)
      seenFigures.add(figId)
      for (const c of figureCohortsMap.get(figId) ?? []) seenCohorts.add(c)

      // 1. Chronology & temporal sanity
      if (earlierDate >= laterDate) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: loc,
          message: `Pass 4au chronology violation: earlier_date (${earlierDate}) must be strictly earlier than later_date (${laterDate})`
        })
      }
      if (laterDate > '2026-12-31') {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: loc,
          message: `Pass 4au temporal sanity violation: later_date (${laterDate}) exceeds 2026-12-31`
        })
      }
      if (srcIds.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(laterDate)) {
        const resolvedDates: string[] = []
        let allResolved = true
        for (const sid of srcIds) {
          const pub = p605SourcePublishedById.get(sid)
          if (pub === undefined) {
            allResolved = false
            break
          }
          resolvedDates.push(pub)
        }
        if (allResolved && resolvedDates.length > 0) {
          let maxSourcePublishedAt = resolvedDates[0] ?? ''
          for (const d of resolvedDates) {
            if (d > maxSourcePublishedAt) maxSourcePublishedAt = d
          }
          if (maxSourcePublishedAt < laterDate) {
            errors.push({
              pass: 'policy',
              table: 'figure_stance_shifts',
              location: loc,
              message: `Pass 4au source-chronology violation: later_date (${laterDate}) exceeds latest cited source published_at (${maxSourcePublishedAt})`
            })
          }
        }
      }

      // 2. Dual-source, array dedupe, and unique (figure_id, topic)
      if (srcIds.length < 2) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: loc,
          message: `Pass 4au dual-source violation: requires >= 2 source_ids anchoring both endpoints (got ${srcIds.length})`
        })
      }
      const uniqueSrcIds = new Set<string>()
      for (const sid of srcIds) {
        if (uniqueSrcIds.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loc,
            message: `Pass 4au source_ids deduplication violation: duplicate source_id "${sid}"`
          })
        }
        uniqueSrcIds.add(sid)
      }
      const figTopicKey = `${figId}|${topic}`
      const prevShift = seenFigTopic.get(figTopicKey)
      if (prevShift !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: loc,
          message: `Pass 4au duplicate (figure_id, topic) violation: (${figTopicKey}) already audited by "${prevShift}"`
        })
      } else {
        seenFigTopic.set(figTopicKey, shiftId)
      }

      // 3. Goldwater-Rule clinical-diagnosis & PII guard
      const proseChunks = [earlierText, laterText, catalyst]
      for (const chunk of proseChunks) {
        const clinHit = chunk.match(goldwaterClinicalRe)
        if (clinHit) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loc,
            message: `Pass 4au Goldwater-Rule clinical-diagnosis violation: forbidden term "${clinHit[0]}" in prose`
          })
        }
        const piiHit = chunk.match(piiEmailRe) ?? chunk.match(piiSsnRe) ?? chunk.match(piiPhoneRe)
        if (piiHit) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loc,
            message: `Pass 4au Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${piiHit[0]}"`
          })
        }
      }
    }

    // 4. Full ledger coverage & dossier lock (gated on >= 40 rows so minimal test fixtures stay green)
    if (parsed.figure_stance_shifts.length >= 40) {
      for (const reqTopic of p605RequiredTopics) {
        if (!seenTopics.has(reqTopic)) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loaded.figure_stance_shifts.filePath,
            message: `Pass 4au topic coverage violation: missing required topic "${reqTopic}"`
          })
        }
      }
      for (const reqAlign of p605RequiredAlignments) {
        if (!seenAlignments.has(reqAlign)) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loaded.figure_stance_shifts.filePath,
            message: `Pass 4au alignment coverage violation: missing required revealed_action_alignment "${reqAlign}"`
          })
        }
      }
      if (seenFigures.size < 32) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: loaded.figure_stance_shifts.filePath,
          message: `Pass 4au distinct-figure floor violation: audited ${seenFigures.size} canonical figures (< 32 required)`
        })
      }
      for (const reqCohort of p605RequiredCohorts) {
        if (!seenCohorts.has(reqCohort)) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: loaded.figure_stance_shifts.filePath,
            message: `Pass 4au cohort coverage violation: missing required cohort "${reqCohort}"`
          })
        }
      }
      const p605DossierAbs = join(rootDir, p605DossierRelPath)
      if (!existsSync(p605DossierAbs)) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: p605DossierRelPath,
          message: `Pass 4au dossier disk lock violation: missing "${p605DossierRelPath}"`
        })
      } else {
        const p605DossierText = readFileSync(p605DossierAbs, 'utf-8')
        if (/file:\/\/\/(?:Users|home)\//i.test(p605DossierText)) {
          errors.push({
            pass: 'policy',
            table: 'figure_stance_shifts',
            location: p605DossierRelPath,
            message: 'Pass 4au dossier local-URI violation: contains forbidden file:///(Users|home)/ URI'
          })
        }
      }
    }
  }

  // 5. src-p605-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  const p605Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p605-')
  )
  if (p605Sources.length > 0) {
    const p605UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p605UrlCounts.set(src.canonical_url, (p605UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p605Sources.length; i += 1) {
      const row = p605Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p605UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4au src-p605 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4au src-p605 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p605ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p605ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4au src-p605 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4au src-p605 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 6. Paper X P6.05 finding completeness & src-p605-* isolation lock
  const p605Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.05')
  for (let i = 0; i < p605Findings.length; i += 1) {
    const row = p605Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4au Paper X P6.05 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p605-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4au Paper X P6.05 isolation violation: source_id "${sid}" must start with "src-p605-"`
        })
      }
    }
  }

  // Pass 4av: Phase 6 / Ring 3B (P6.06) agency-vs-structure capstone monograph, src-p606-* provenance & zero-orphan linkage, P6.06 finding completeness/isolation, and Ring 3B continuity
  const p606MonographRelPath = 'content/people/agency-vs-structure-synthesis.md'
  const p606Sources = parsed.sources.filter(
    (src) => typeof src.source_id === 'string' && src.source_id.startsWith('src-p606-')
  )
  const p606Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P6.06')

  // 1. src-p606-* provenance lock (zero canonical_url collision, non-bare-root, structured_digest_only/permissive snapshot, zero synthetic SHA)
  if (p606Sources.length > 0) {
    const p606UrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p606UrlCounts.set(src.canonical_url, (p606UrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < p606Sources.length; i += 1) {
      const row = p606Sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p606UrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4av src-p606 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4av src-p606 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p606ValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p606ValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4av src-p606 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4av src-p606 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // 2. Zero-unreferenced src-p606-* linkage lock (when both src-p606-* sources and P6.06 findings exist)
  if (p606Sources.length > 0 && p606Findings.length > 0) {
    const citedByP606 = new Set<string>()
    for (const f of p606Findings) {
      if (Array.isArray(f.source_ids)) {
        for (const sid of f.source_ids) {
          if (typeof sid === 'string') citedByP606.add(sid)
        }
      }
    }
    for (const src of p606Sources) {
      const sid = typeof src.source_id === 'string' ? src.source_id : ''
      if (sid.length > 0 && !citedByP606.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${sid}`,
          message: `Pass 4av zero-unreferenced src-p606 linkage violation: "${sid}" is not cited by any P6.06 synthesis_findings row`
        })
      }
    }
  }

  // 3. Paper X P6.06 finding completeness, cross-ring span & src-p606-* isolation lock
  for (let i = 0; i < p606Findings.length; i += 1) {
    const row = p606Findings[i]
    if (!row) continue
    const fid = String(row.finding_id ?? i)
    const srcIds = Array.isArray(row.source_ids)
      ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      : []
    const rings = Array.isArray(row.rings) ? row.rings.filter((v): v is string => typeof v === 'string') : []
    const counterEv = typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
    const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
    if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message:
          'Pass 4av Paper X P6.06 finding completeness violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
      })
    }
    if (!rings.includes('3B') || new Set(rings).size < 2) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#${fid}`,
        message: `Pass 4av Paper X P6.06 cross-ring violation: rings must include "3B" and >= 1 other distinct ring (got [${rings.join(', ')}])`
      })
    }
    for (const sid of srcIds) {
      if (!sid.startsWith('src-p606-')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${fid}`,
          message: `Pass 4av Paper X P6.06 isolation violation: source_id "${sid}" must start with "src-p606-"`
        })
      }
    }
  }

  // 4. P6.06 monograph disk, portability, Goldwater/PII & case-coverage lock (gated on P6.06 finding)
  // 5. Ring 3B foundation continuity lock (gated on P6.06 finding)
  if (p606Findings.length > 0) {
    const p606MonographAbs = join(rootDir, p606MonographRelPath)
    if (!existsSync(p606MonographAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p606MonographRelPath,
        message: `Pass 4av monograph disk lock violation: missing "${p606MonographRelPath}"`
      })
    } else {
      const p606Text = readFileSync(p606MonographAbs, 'utf-8')
      if (/file:\/\/\/(?:Users|home)\//i.test(p606Text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p606MonographRelPath,
          message: 'Pass 4av monograph local-URI violation: contains forbidden file:///(Users|home)/ URI'
        })
      }
      const clinHit = p606Text.match(goldwaterClinicalRe)
      if (clinHit) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p606MonographRelPath,
          message: `Pass 4av Goldwater-Rule clinical-diagnosis violation: forbidden term "${clinHit[0]}" in monograph`
        })
      }
      const piiHit = p606Text.match(piiEmailRe) ?? p606Text.match(piiSsnRe) ?? p606Text.match(piiPhoneRe)
      if (piiHit) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p606MonographRelPath,
          message: `Pass 4av Goldwater-Rule PII guard violation: forbidden private contact/ID pattern "${piiHit[0]}" in monograph`
        })
      }
      for (const reqKeyword of ['CUDA', 'TSMC', 'DeepSeek', 'Anthropic', 'Steelmanned', 'Falsification'] as const) {
        if (!p606Text.includes(reqKeyword)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p606MonographRelPath,
            message: `Pass 4av monograph coverage violation: missing required marker "${reqKeyword}"`
          })
        }
      }
    }

    if (parsed.key_figures.length < 59) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: loaded.key_figures.filePath,
        message: `Pass 4av Ring 3B continuity violation: key_figures count ${parsed.key_figures.length} < 59`
      })
    }
    if (parsed.figure_relationships.length < 100) {
      errors.push({
        pass: 'policy',
        table: 'figure_relationships',
        location: loaded.figure_relationships.filePath,
        message: `Pass 4av Ring 3B continuity violation: figure_relationships count ${parsed.figure_relationships.length} < 100`
      })
    }
    if (parsed.figure_stance_shifts.length < 60) {
      errors.push({
        pass: 'policy',
        table: 'figure_stance_shifts',
        location: loaded.figure_stance_shifts.filePath,
        message: `Pass 4av Ring 3B continuity violation: figure_stance_shifts count ${parsed.figure_stance_shifts.length} < 60`
      })
    }
  }

  // Pass 4aw: Phase 6 / Ring 3B consolidated convergence lock (7-cohort/topology/100% stance-shift/README index,
  // milestones & P6.* Paper X hygiene, mechanism coupling, honest-null bounds, and universal src-p6*/src-p6w1-* provenance;
  // preserves local_path === null validity for Phases 7-11)
  if (p606Findings.length > 0) {
    const p4awCohorts = [
      'foundational_scientist',
      'frontier_ai_leader',
      'robotics_leader',
      'hardware_spof_steward',
      'hyperscaler_allocator',
      'capital_vc_broker',
      'policy_safety_architect'
    ] as const
    const p4awRelTypes = [
      'board_governance_conflict',
      'capital_investor',
      'cofounder',
      'lab_successor',
      'litigation_adversary',
      'mentor_protege',
      'policy_coalition',
      'supply_chain_dependency'
    ] as const
    const p4awPolarities = ['alliance', 'neutral_institutional', 'tension_or_schism'] as const
    const p4awRequiredSteps = ['P6.01', 'P6.02', 'P6.03', 'P6.04', 'P6.05', 'P6.06'] as const
    const p4awAllowedNullBirthYear = new Set([
      'bernt-bornich',
      'beth-barnes',
      'doug-ostrover',
      'ian-hogarth',
      'karol-hausman',
      'sergey-levine'
    ])
    const p4awAllowedEmptyAffil = new Set(['peter-wennink', 'ren-zhengfei'])
    const p4awBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/

    // 1. Complete 7-Cohort, Topology, 100% Stance-Shift & Master Index Lock
    const p4awFigureIds = new Set<string>()
    const p4awSeenCohorts = new Set<string>()
    for (const row of parsed.key_figures) {
      if (typeof row.id === 'string' && row.id.length > 0) p4awFigureIds.add(row.id)
      if (Array.isArray(row.cohorts)) {
        for (const c of row.cohorts) {
          if (typeof c === 'string') p4awSeenCohorts.add(c)
        }
      }
    }
    if (parsed.key_figures.length < 59) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: loaded.key_figures.filePath,
        message: `Pass 4aw 7-cohort lock violation: key_figures count ${parsed.key_figures.length} < 59`
      })
    }
    for (const reqCohort of p4awCohorts) {
      if (!p4awSeenCohorts.has(reqCohort)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: loaded.key_figures.filePath,
          message: `Pass 4aw 7-cohort lock violation: missing cohort "${reqCohort}"`
        })
      }
    }

    const p4awSeenRelTypes = new Set<string>()
    const p4awSeenPolarities = new Set<string>()
    const p4awConnectedFigs = new Set<string>()
    for (const row of parsed.figure_relationships) {
      if (typeof row.relation_type === 'string') p4awSeenRelTypes.add(row.relation_type)
      if (typeof row.tension_or_alliance === 'string') p4awSeenPolarities.add(row.tension_or_alliance)
      if (typeof row.source_figure_id === 'string') p4awConnectedFigs.add(row.source_figure_id)
      if (typeof row.target_figure_id === 'string') p4awConnectedFigs.add(row.target_figure_id)
    }
    if (parsed.figure_relationships.length < 117) {
      errors.push({
        pass: 'policy',
        table: 'figure_relationships',
        location: loaded.figure_relationships.filePath,
        message: `Pass 4aw topology lock violation: figure_relationships count ${parsed.figure_relationships.length} < 117`
      })
    }
    for (const rt of p4awRelTypes) {
      if (!p4awSeenRelTypes.has(rt)) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loaded.figure_relationships.filePath,
          message: `Pass 4aw topology lock violation: missing relation_type "${rt}"`
        })
      }
    }
    for (const pol of p4awPolarities) {
      if (!p4awSeenPolarities.has(pol)) {
        errors.push({
          pass: 'policy',
          table: 'figure_relationships',
          location: loaded.figure_relationships.filePath,
          message: `Pass 4aw topology lock violation: missing tension_or_alliance polarity "${pol}"`
        })
      }
    }
    if (p4awConnectedFigs.size < 57) {
      errors.push({
        pass: 'policy',
        table: 'figure_relationships',
        location: loaded.figure_relationships.filePath,
        message: `Pass 4aw topology lock violation: connected figures ${p4awConnectedFigs.size} < 57`
      })
    }

    const p4awShiftedFigs = new Set<string>()
    for (const row of parsed.figure_stance_shifts) {
      if (typeof row.figure_id === 'string' && row.figure_id.length > 0) p4awShiftedFigs.add(row.figure_id)
    }
    if (parsed.figure_stance_shifts.length < 81) {
      errors.push({
        pass: 'policy',
        table: 'figure_stance_shifts',
        location: loaded.figure_stance_shifts.filePath,
        message: `Pass 4aw 100% stance-shift coverage violation: figure_stance_shifts count ${parsed.figure_stance_shifts.length} < 81`
      })
    }
    for (const fid of p4awFigureIds) {
      if (!p4awShiftedFigs.has(fid)) {
        errors.push({
          pass: 'policy',
          table: 'figure_stance_shifts',
          location: `${loaded.figure_stance_shifts.filePath}#${fid}`,
          message: `Pass 4aw 100% stance-shift coverage violation: figure "${fid}" has 0 stance shifts`
        })
      }
    }

    const p4awReadmeRelPath = 'content/people/README.md'
    const p4awReadmeAbs = join(rootDir, p4awReadmeRelPath)
    if (!existsSync(p4awReadmeAbs)) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: p4awReadmeRelPath,
        message: `Pass 4aw master index disk lock violation: missing "${p4awReadmeRelPath}"`
      })
    } else {
      const readmeText = readFileSync(p4awReadmeAbs, 'utf-8')
      if (Buffer.byteLength(readmeText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p4awReadmeRelPath,
          message: `Pass 4aw master index size violation: "${p4awReadmeRelPath}" is under 2,000 bytes`
        })
      }
      if (/file:\/\/\/(?:Users|home)\//i.test(readmeText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p4awReadmeRelPath,
          message: 'Pass 4aw master index local-URI violation: contains forbidden file:///(Users|home)/ URI'
        })
      }
      if (hasDisallowedControlOrReplacementChar(readmeText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p4awReadmeRelPath,
          message: 'Pass 4aw master index encoding violation: disallowed U+FFFD or ASCII control character detected'
        })
      }
      const readmeClinHit = readmeText.match(goldwaterClinicalRe)
      if (readmeClinHit) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p4awReadmeRelPath,
          message: `Pass 4aw master index Goldwater-Rule clinical-diagnosis violation: forbidden term "${readmeClinHit[0]}"`
        })
      }
      const readmePiiHit = readmeText.match(piiEmailRe) ?? readmeText.match(piiSsnRe) ?? readmeText.match(piiPhoneRe)
      if (readmePiiHit) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: p4awReadmeRelPath,
          message: `Pass 4aw master index Goldwater-Rule PII guard violation: forbidden private pattern "${readmePiiHit[0]}"`
        })
      }
      for (const fid of p4awFigureIds) {
        if (!readmeText.includes(`./figures/${fid}.md`)) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: p4awReadmeRelPath,
            message: `Pass 4aw master index link violation: missing link to "./figures/${fid}.md"`
          })
        }
      }
      const p4awReadmeLines = readmeText.split('\n')
      for (const fid of p4awConnectedFigs) {
        const marker = `\`${fid}\``
        if (p4awReadmeLines.some((line) => line.includes(marker) && line.includes('iso (`0.00`)'))) {
          errors.push({
            pass: 'policy',
            table: 'key_figures',
            location: p4awReadmeRelPath,
            message: `Pass 4aw master index Brandes mislabeling violation: connected figure "${fid}" is falsely labeled "iso (\`0.00\`)" in content/people/README.md`
          })
        }
      }
    }

    // 1b. Individual figure dossier prose parity, blank-section & Brandes anti-mislabeling lock
    for (const row of parsed.key_figures) {
      const fid = typeof row.id === 'string' ? row.id : ''
      if (!fid) continue
      const figRelPath = `content/people/figures/${fid}.md`
      const figAbsPath = join(rootDir, figRelPath)
      if (!existsSync(figAbsPath)) continue
      const figText = readFileSync(figAbsPath, 'utf-8')
      const formative =
        typeof row.formative_background_summary === 'string' ? row.formative_background_summary.trim() : ''
      const trajectory = typeof row.personal_growth_trajectory === 'string' ? row.personal_growth_trajectory.trim() : ''
      if (formative.length > 0 && !figText.includes(formative)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: figRelPath,
          message: `Pass 4aw figure dossier prose parity violation: "${figRelPath}" is missing canonical formative_background_summary`
        })
      }
      if (trajectory.length > 0 && !figText.includes(trajectory)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: figRelPath,
          message: `Pass 4aw figure dossier prose parity violation: "${figRelPath}" is missing canonical personal_growth_trajectory`
        })
      }
      if (/\n\n\n/.test(figText)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: figRelPath,
          message: `Pass 4aw figure dossier formatting violation: "${figRelPath}" contains blank-section hole (3+ consecutive newlines)`
        })
      }
      if (
        p4awConnectedFigs.has(fid) &&
        (figText.includes('isolated — no edges') || figText.includes('unique neighbors: `0`'))
      ) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: figRelPath,
          message: `Pass 4aw figure dossier Brandes mislabeling violation: connected figure "${fid}" is falsely labeled isolated or zero-neighbor in "${figRelPath}"`
        })
      }
    }

    // 2. Ring 3B Milestones & Paper X P6.01-P6.06 Hygiene Lock
    const p4awMilestones = parsed.milestones.filter((row) => {
      const linked = Array.isArray(row.linked_entity_ids) ? row.linked_entity_ids : []
      const linkedMatch = linked.some((item) => typeof item === 'string' && p4awFigureIds.has(item))
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      return linkedMatch || sid.startsWith('src-p6')
    })
    if (p4awMilestones.length < 14) {
      errors.push({
        pass: 'policy',
        table: 'milestones',
        location: loaded.milestones.filePath,
        message: `Pass 4aw Ring 3B milestones lock violation: requires >= 14 Ring 3B milestones (got ${p4awMilestones.length})`
      })
    }

    const p4awP6Findings = parsed.synthesis_findings.filter(
      (row) => typeof row.step_id === 'string' && row.step_id.startsWith('P6.')
    )
    if (p4awP6Findings.length < 6) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P6.*`,
        message: `Pass 4aw Paper X P6 findings lock violation: requires >= 6 P6.* findings (got ${p4awP6Findings.length})`
      })
    }
    const p4awSeenSteps = new Set<string>()
    for (let i = 0; i < p4awP6Findings.length; i += 1) {
      const row = p4awP6Findings[i]
      if (!row) continue
      const fid = String(row.finding_id ?? i)
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const stepId = typeof row.step_id === 'string' ? row.step_id : ''
      p4awSeenSteps.add(stepId)
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4aw Paper X P6 hygiene violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v !== 'string') continue
        if (p4awBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4aw Paper X P6 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
        if (v.includes('Paper VIII')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: 'Pass 4aw Paper X P6 hygiene violation: stale "Paper VIII" synthesis label detected'
          })
        }
      }
    }
    for (const reqStep of p4awRequiredSteps) {
      if (!p4awSeenSteps.has(reqStep)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${reqStep}`,
          message: `Pass 4aw Paper X P6 findings lock violation: missing finding for "${reqStep}"`
        })
      }
    }

    // 3. Cross-Ring Mechanism Ring 3B Coupling Lock
    const p4awMech = parsed.cross_ring_mechanisms.find(
      (row) => row.id === 'mech-founder-concentration-governance-drift'
    )
    if (!p4awMech) {
      errors.push({
        pass: 'policy',
        table: 'cross_ring_mechanisms',
        location: `${loaded.cross_ring_mechanisms.filePath}#mech-founder-concentration-governance-drift`,
        message: 'Pass 4aw mechanism coupling violation: missing "mech-founder-concentration-governance-drift"'
      })
    } else {
      const mechSrcIds = Array.isArray(p4awMech.source_ids)
        ? p4awMech.source_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const p6MechCount = mechSrcIds.filter((sid) => sid.startsWith('src-p6')).length
      const counterNotes =
        typeof p4awMech.counter_mechanism_notes === 'string' ? p4awMech.counter_mechanism_notes.trim() : ''
      if (p6MechCount < 10) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#mech-founder-concentration-governance-drift`,
          message: `Pass 4aw mechanism coupling violation: requires >= 10 src-p6* source_ids (got ${p6MechCount})`
        })
      }
      if (counterNotes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#mech-founder-concentration-governance-drift`,
          message: 'Pass 4aw mechanism coupling violation: counter_mechanism_notes must be non-empty'
        })
      }
    }

    // 4. Honest-Null Boundary Guard (key_figures)
    for (const row of parsed.key_figures) {
      const fid = typeof row.id === 'string' ? row.id : ''
      const loc = `${loaded.key_figures.filePath}#${fid}`
      if (row.birth_year === null && !p4awAllowedNullBirthYear.has(fid)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: loc,
          message: `Pass 4aw honest-null birth_year violation: non-whitelisted figure "${fid}" has birth_year = null`
        })
      }
      const affil = Array.isArray(row.affiliated_org_ids) ? row.affiliated_org_ids : []
      if (affil.length === 0 && !p4awAllowedEmptyAffil.has(fid)) {
        errors.push({
          pass: 'policy',
          table: 'key_figures',
          location: loc,
          message: `Pass 4aw honest-null affiliated_org_ids violation: non-whitelisted figure "${fid}" has empty affiliated_org_ids`
        })
      }
    }

    // 5. Phase 6 Universal Zero-Synthetic-JSON-SHA & src-p6w1-* Provenance Guard
    const p4awAllSourceIds = new Set<string>()
    const addP4awRef = (row: ParsedRow): void => {
      for (const field of [
        'source_id',
        'independent_source_id',
        'source_ids',
        'primary_source_ids',
        'secondary_source_ids'
      ] as const) {
        const val = row[field]
        if (typeof val === 'string' && val.length > 0) p4awAllSourceIds.add(val)
        else if (Array.isArray(val)) {
          for (const item of val) {
            if (typeof item === 'string' && item.length > 0) p4awAllSourceIds.add(item)
          }
        }
      }
    }
    for (const row of parsed.key_figures) addP4awRef(row)
    for (const row of parsed.figure_relationships) addP4awRef(row)
    for (const row of parsed.figure_stance_shifts) addP4awRef(row)
    for (const row of p4awP6Findings) addP4awRef(row)
    for (const row of p4awMilestones) addP4awRef(row)
    for (const src of parsed.sources) {
      if (typeof src.source_id === 'string' && src.source_id.startsWith('src-p6')) {
        p4awAllSourceIds.add(src.source_id)
      }
    }

    const p4awUrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p4awUrlCounts.set(src.canonical_url, (p4awUrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < parsed.sources.length; i += 1) {
      const row = parsed.sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? i)
      if (!p4awAllSourceIds.has(sid)) continue
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4awUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aw Phase 6 provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot =
          parsedUrl.pathname === '/' || parsedUrl.pathname === '/press/' || parsedUrl.pathname === '/investors/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aw Phase 6 provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p4awValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p4awValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4aw Phase 6 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4aw Phase 6 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }
  }

  // Pass 4ax: Phase 7 / P7.01 Sovereign Macro fiscal-headroom, 100x JST scaling,
  // zero-splice basis isolation, src-p701-* provenance, dossier & Paper X Finding #83 lock
  const p701Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P7.01')
  if (parsed.sovereign_macro.length > 0 || p701Findings.length > 0) {
    const p4axJst18 = new Set([
      'AU',
      'BE',
      'CA',
      'CH',
      'DE',
      'DK',
      'ES',
      'FI',
      'FR',
      'GB',
      'IE',
      'IT',
      'JP',
      'NL',
      'NO',
      'PT',
      'SE',
      'US'
    ])
    const p4axRequired21 = [...p4axJst18, 'CN', 'KR', 'IN']
    const p4axSeenCountries = new Set<string>()
    const p4axSeenKeys = new Set<string>()
    const p4axMaxDebtByCountry = new Map<string, number>()

    if (parsed.sovereign_macro.length < 2900) {
      errors.push({
        pass: 'policy',
        table: 'sovereign_macro',
        location: loaded.sovereign_macro.filePath,
        message: `Pass 4ax sovereign macro row floor violation: count ${parsed.sovereign_macro.length} < 2900`
      })
    }

    for (let i = 0; i < parsed.sovereign_macro.length; i += 1) {
      const row = parsed.sovereign_macro[i]
      if (!row) continue
      const iso2 = typeof row.country_iso2 === 'string' ? row.country_iso2 : ''
      const year = typeof row.year === 'number' ? row.year : Number.NaN
      const loc = `${loaded.sovereign_macro.filePath}#${String(row.record_id ?? i)}`
      p4axSeenCountries.add(iso2)

      const cyKey = `${iso2}:${year}`
      if (p4axSeenKeys.has(cyKey)) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: loc,
          message: `Pass 4ax uniqueness violation: duplicate (country_iso2, year) = (${iso2}, ${year})`
        })
      }
      p4axSeenKeys.add(cyKey)

      if (!Number.isInteger(year) || year < 1870 || year > 2026) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: loc,
          message: `Pass 4ax temporal cap violation: year ${String(row.year)} outside [1870, 2026] (2027+ forecast leakage blocked)`
        })
      }

      if (typeof row.public_debt_pct_gdp === 'number') {
        if (row.public_debt_pct_gdp > 350) {
          errors.push({
            pass: 'policy',
            table: 'sovereign_macro',
            location: loc,
            message: `Pass 4ax JST debt bound violation: public_debt_pct_gdp ${row.public_debt_pct_gdp} > 350`
          })
        }
        const curMax = p4axMaxDebtByCountry.get(iso2) ?? -1
        if (row.public_debt_pct_gdp > curMax) {
          p4axMaxDebtByCountry.set(iso2, row.public_debt_pct_gdp)
        }
      }

      if (row.gdp_per_capita_ppp !== null && row.gdp_per_capita_ppp !== undefined) {
        if (year > 2022 || row.gdp_ppp_basis !== 'maddison_2011_int_usd') {
          errors.push({
            pass: 'policy',
            table: 'sovereign_macro',
            location: loc,
            message: `Pass 4ax PPP zero-splice violation: non-null gdp_per_capita_ppp requires year <= 2022 and gdp_ppp_basis = "maddison_2011_int_usd" (got year=${year}, basis=${String(row.gdp_ppp_basis)})`
          })
        }
      }

      if (typeof row.interest_payments_pct_gdp === 'number') {
        if (year > 2024 || row.interest_basis !== 'gross_interest_paid_fpp' || row.interest_payments_pct_gdp > 25) {
          errors.push({
            pass: 'policy',
            table: 'sovereign_macro',
            location: loc,
            message: `Pass 4ax gross-interest zero-splice violation: interest_payments_pct_gdp=${row.interest_payments_pct_gdp} requires year <= 2024, interest_basis = "gross_interest_paid_fpp", and value <= 25`
          })
        }
      }

      const expectedCrisisCovered = p4axJst18.has(iso2) && year >= 1870 && year <= 2020
      if (row.crisis_series_covered !== expectedCrisisCovered) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: loc,
          message: `Pass 4ax crisis-coverage violation: crisis_series_covered must be ${String(expectedCrisisCovered)} for (${iso2}, ${year})`
        })
      }
      if (row.financial_crisis_flag === true && row.crisis_series_covered !== true) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: loc,
          message: `Pass 4ax crisis-flag violation: financial_crisis_flag = true requires crisis_series_covered = true for (${iso2}, ${year})`
        })
      }

      if (year >= 2025 && row.observation_kind !== 'preliminary_or_weo_estimate') {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: loc,
          message: `Pass 4ax observation_kind violation: year ${year} >= 2025 requires observation_kind = "preliminary_or_weo_estimate"`
        })
      }
    }

    for (const reqIso2 of p4axRequired21) {
      if (!p4axSeenCountries.has(reqIso2)) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: `${loaded.sovereign_macro.filePath}#${reqIso2}`,
          message: `Pass 4ax country spine violation: missing required economy "${reqIso2}"`
        })
      }
      const maxDebt = p4axMaxDebtByCountry.get(reqIso2) ?? -1
      if (maxDebt < 15) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: `${loaded.sovereign_macro.filePath}#${reqIso2}`,
          message: `Pass 4ax JST 100x scaling violation: max public_debt_pct_gdp for "${reqIso2}" is ${maxDebt} < 15 (check debtgdp * 100 scaling)`
        })
      }
    }

    // src-p701-* provenance hygiene
    const p4axUrlCounts = new Map<string, number>()
    for (const src of parsed.sources) {
      if (typeof src.canonical_url === 'string' && src.canonical_url.length > 0) {
        p4axUrlCounts.set(src.canonical_url, (p4axUrlCounts.get(src.canonical_url) ?? 0) + 1)
      }
    }
    for (let i = 0; i < parsed.sources.length; i += 1) {
      const row = parsed.sources[i]
      if (!row) continue
      const sid = String(row.source_id ?? '')
      if (!sid.startsWith('src-p701-')) continue
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4axUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ax src-p701-* provenance violation: duplicate canonical_url "${url}" collides with another source row`
        })
      }
      let isBareRoot = false
      try {
        const parsedUrl = new URL(url)
        isBareRoot = parsedUrl.pathname === '/'
      } catch {
        isBareRoot = true
      }
      if (isBareRoot) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ax src-p701-* provenance violation: bare-root canonical_url "${url}"`
        })
      }
      const p4axValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p4axValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ax src-p701-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4ax src-p701-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }

    // Dossier disk & encoding lock + P7.01 Finding #83 isolation lock
    const p4axBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4axDossierRel = 'content/macro/sovereign-debt-fiscal-headroom-1870-2026.md'
    const p4axDossierAbs = join(rootDir, p4axDossierRel)
    if (!existsSync(p4axDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sovereign_macro',
        location: p4axDossierRel,
        message: `Pass 4ax dossier lock violation: missing "${p4axDossierRel}"`
      })
    } else {
      const dossierText = readFileSync(p4axDossierAbs, 'utf-8')
      if (Buffer.byteLength(dossierText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: p4axDossierRel,
          message: `Pass 4ax dossier lock violation: "${p4axDossierRel}" is shorter than 2000 bytes`
        })
      }
      if (dossierText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: p4axDossierRel,
          message: `Pass 4ax dossier encoding violation: replacement char U+FFFD found in "${p4axDossierRel}"`
        })
      }
      for (let i = 0; i < dossierText.length; i += 1) {
        const code = dossierText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sovereign_macro',
            location: p4axDossierRel,
            message: `Pass 4ax dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4axDossierRel}"`
          })
          break
        }
      }
      if (p4axBashDollarRe.test(dossierText)) {
        errors.push({
          pass: 'policy',
          table: 'sovereign_macro',
          location: p4axDossierRel,
          message: `Pass 4ax dossier hygiene violation: bash-$-corrupted magnitude token in "${p4axDossierRel}"`
        })
      }
    }

    if (p701Findings.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P7.01`,
        message: 'Pass 4ax Paper X finding lock violation: missing P7.01 finding in synthesis_findings'
      })
    }
    for (const row of p701Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p701-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ax Paper X P7.01 source isolation violation: all source_ids must start with "src-p701-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4ax Paper X P7.01 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4axBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4ax Paper X P7.01 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }
  }

  // Pass 4ay: Phase 7 / P7.02 UN WPP 2024 demographics & OECD Revenue Statistics S13 integrity,
  // placeholder-zero & T_1300 quarantine, src-p702-* provenance, dossier & Paper X Finding #84 lock
  const p702Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P7.02')
  if (parsed.demographics_fiscal.length > 0 || p702Findings.length > 0) {
    const p4ayRequired36 = [
      'AU',
      'BD',
      'BE',
      'BR',
      'CA',
      'CH',
      'CN',
      'DE',
      'DK',
      'EG',
      'ES',
      'ET',
      'EU',
      'FI',
      'FR',
      'GB',
      'GLOBAL',
      'ID',
      'IE',
      'IN',
      'IT',
      'JP',
      'KR',
      'MX',
      'NG',
      'NL',
      'NO',
      'OECD',
      'PH',
      'PL',
      'PT',
      'SE',
      'SSA',
      'US',
      'VN',
      'ZA'
    ]
    const p4ayTaxExempt = new Set(['IN', 'ET', 'EU', 'SSA', 'GLOBAL'])
    const p4ayExpectedSources = [
      'src-p702-un-wpp2024-age5-medium',
      'src-p702-un-wpp2024-demo-indicators-medium',
      'src-p702-oecd-rsoecd-v2-s13',
      'src-p702-oecd-rsglobal-v2-1-s13',
      'src-p702-wb-source40-triangulation'
    ]
    const p4aySeenEntities = new Set<string>()
    const p4aySeenKeys = new Set<string>()

    if (parsed.demographics_fiscal.length < 5200) {
      errors.push({
        pass: 'policy',
        table: 'demographics_fiscal',
        location: loaded.demographics_fiscal.filePath,
        message: `Pass 4ay demographics row floor violation: count ${parsed.demographics_fiscal.length} < 5200`
      })
    }

    for (let i = 0; i < parsed.demographics_fiscal.length; i += 1) {
      const row = parsed.demographics_fiscal[i]
      if (!row) continue
      const iso = String(row.country_iso2 ?? '')
      const year = typeof row.year === 'number' ? row.year : Number.NaN
      const loc = `${loaded.demographics_fiscal.filePath}#${String(row.record_id ?? i)}`
      p4aySeenEntities.add(iso)

      if (!Number.isInteger(year) || year < 1950 || year > 2100) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: loc,
          message: `Pass 4ay temporal bounds violation: year ${String(row.year)} outside [1950, 2100]`
        })
      }

      const key = `${iso}:${year}`
      if (p4aySeenKeys.has(key)) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: loc,
          message: `Pass 4ay duplicate (country_iso2, year) key "${key}"`
        })
      }
      p4aySeenKeys.add(key)

      const waShare = row.working_age_share_15_64_pct
      const oadr = row.old_age_dependency_ratio
      const totalPop = row.total_population_thousands
      const waPop = row.working_age_pop_15_64_thousands
      const pop65 = row.pop_65_plus_thousands
      const demoKind = row.demographic_kind

      if (iso === 'OECD') {
        if (
          waShare !== null ||
          oadr !== null ||
          totalPop !== null ||
          waPop !== null ||
          pop65 !== null ||
          row.total_fertility_rate !== null ||
          row.median_age_years !== null ||
          demoKind !== null
        ) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: 'Pass 4ay OECD bloc demographics guard violation: OECD aggregate row must keep demographics null'
          })
        }
      } else {
        const expectedKind = year <= 2023 ? 'historical_estimate' : 'wpp2024_medium_projection'
        if (demoKind !== expectedKind) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay estimate/projection split violation: year ${year} requires demographic_kind="${expectedKind}" (got "${String(demoKind)}")`
          })
        }
        if (typeof waShare === 'number' && (waShare < 35 || waShare > 85)) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay working-age share bound violation: ${iso} ${year} = ${waShare}% outside [35, 85]`
          })
        }
        if (typeof oadr === 'number' && (oadr < 0 || oadr > 150)) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay OADR bound violation: ${iso} ${year} = ${oadr} outside [0, 150]`
          })
        }
        if (typeof totalPop === 'number' && typeof waPop === 'number' && waPop > totalPop) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay headcount invariant violation: working_age_pop (${waPop}) > total_pop (${totalPop})`
          })
        }
        if (typeof totalPop === 'number' && typeof pop65 === 'number' && pop65 > totalPop) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay headcount invariant violation: pop_65_plus (${pop65}) > total_pop (${totalPop})`
          })
        }
      }

      const labor = row.labor_payroll_tax_share_of_total_rev_pct
      const pit = row.pit_share_pct
      const ssc = row.ssc_share_pct
      const payroll = row.payroll_tax_share_pct
      const cit = row.cit_share_pct
      const unalloc = row.unallocable_income_tax_share_pct
      const gs = row.goods_services_tax_share_pct
      const vat = row.vat_share_pct
      const broad = row.broad_household_tax_share_pct
      const taxGdp = row.tax_to_gdp_pct
      const taxTag = row.tax_source_tag

      const hasAnyTax =
        labor !== null ||
        pit !== null ||
        ssc !== null ||
        payroll !== null ||
        cit !== null ||
        unalloc !== null ||
        gs !== null ||
        vat !== null ||
        broad !== null ||
        taxGdp !== null ||
        taxTag !== null

      if (year >= 2026 && hasAnyTax) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: loc,
          message: `Pass 4ay post-2025 tax leakage violation: ${iso} ${year} must keep all OECD tax fields null for year >= 2026`
        })
      }
      if (p4ayTaxExempt.has(iso) && hasAnyTax) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: loc,
          message: `Pass 4ay exempt-entity tax violation: ${iso} ${year} must keep OECD tax fields honest null`
        })
      }

      if (typeof labor === 'number') {
        if (year > 2025 || taxTag === null || typeof pit !== 'number') {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay labor-tax metadata violation: ${iso} ${year} with non-null labor share requires year <= 2025, tax_source_tag, and pit_share_pct`
          })
        }
        if (labor <= 0) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay placeholder-zero quarantine violation: ${iso} ${year} labor_payroll_tax_share_of_total_rev_pct = ${labor} must be > 0`
          })
        }
        if (typeof unalloc === 'number' && unalloc > 15) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: loc,
            message: `Pass 4ay T_1300 contamination violation: ${iso} ${year} unallocable_income_tax_share_pct = ${unalloc}% > 15% must quarantine labor share`
          })
        }
        if (typeof pit === 'number') {
          const sumNarrow = pit + (typeof ssc === 'number' ? ssc : 0) + (typeof payroll === 'number' ? payroll : 0)
          if (Math.abs(labor - sumNarrow) > 0.05) {
            errors.push({
              pass: 'policy',
              table: 'demographics_fiscal',
              location: loc,
              message: `Pass 4ay narrow labor sum parity violation: ${iso} ${year} labor=${labor} vs pit+ssc+payroll=${sumNarrow.toFixed(4)}`
            })
          }
        }
        if (typeof broad === 'number' && typeof gs === 'number') {
          const sumBroad = labor + gs
          if (Math.abs(broad - sumBroad) > 0.05) {
            errors.push({
              pass: 'policy',
              table: 'demographics_fiscal',
              location: loc,
              message: `Pass 4ay broad tax sum parity violation: ${iso} ${year} broad=${broad} vs labor+gs=${sumBroad.toFixed(4)}`
            })
          }
        }
      }
    }

    for (const reqEntity of p4ayRequired36) {
      if (!p4aySeenEntities.has(reqEntity)) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: `${loaded.demographics_fiscal.filePath}#${reqEntity}`,
          message: `Pass 4ay missing required entity "${reqEntity}" (36-entity spine required)`
        })
      }
    }

    const p4ayAllUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url.length === 0) continue
      const owners = p4ayAllUrlOwners.get(url) ?? []
      owners.push(String(row.source_id ?? '?'))
      p4ayAllUrlOwners.set(url, owners)
    }

    const p4aySources = parsed.sources.filter(
      (row) => typeof row.source_id === 'string' && row.source_id.startsWith('src-p702-')
    )
    const p4aySourceIds = new Set(p4aySources.map((row) => String(row.source_id)))
    for (const reqSrc of p4ayExpectedSources) {
      if (!p4aySourceIds.has(reqSrc)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${reqSrc}`,
          message: `Pass 4ay src-p702-* provenance violation: missing required source "${reqSrc}"`
        })
      }
    }
    for (const row of p4aySources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4ayAllUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ay src-p702-* duplicate URL violation: "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4ay src-p702-* bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ay src-p702-* invalid URL: "${url}"`
        })
      }
      const isValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!isValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ay src-p702-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: 'Pass 4ay src-p702-* SHA-256 violation: requires non-null lowercase 64-hex content_sha256'
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4ay src-p702-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }

    const p4ayBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4ayDossierRel = 'content/macro/demographics-labor-tax-collision-1950-2100.md'
    const p4ayDossierAbs = join(rootDir, p4ayDossierRel)
    if (!existsSync(p4ayDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'demographics_fiscal',
        location: p4ayDossierRel,
        message: `Pass 4ay dossier lock violation: missing "${p4ayDossierRel}"`
      })
    } else {
      const dossierText = readFileSync(p4ayDossierAbs, 'utf-8')
      if (Buffer.byteLength(dossierText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: p4ayDossierRel,
          message: `Pass 4ay dossier lock violation: "${p4ayDossierRel}" is shorter than 2000 bytes`
        })
      }
      if (dossierText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: p4ayDossierRel,
          message: `Pass 4ay dossier encoding violation: replacement char U+FFFD found in "${p4ayDossierRel}"`
        })
      }
      for (let i = 0; i < dossierText.length; i += 1) {
        const code = dossierText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'demographics_fiscal',
            location: p4ayDossierRel,
            message: `Pass 4ay dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4ayDossierRel}"`
          })
          break
        }
      }
      if (p4ayBashDollarRe.test(dossierText)) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: p4ayDossierRel,
          message: `Pass 4ay dossier hygiene violation: bash-$-corrupted magnitude token in "${p4ayDossierRel}"`
        })
      }
    }

    if (p702Findings.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P7.02`,
        message: 'Pass 4ay Paper X finding lock violation: missing P7.02 finding in synthesis_findings'
      })
    }
    for (const row of p702Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p702-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ay Paper X P7.02 source isolation violation: all source_ids must start with "src-p702-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4ay Paper X P7.02 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4ayBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4ay Paper X P7.02 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }
  }

  // Pass 4az: Phase 7 / P7.03 SIPRI v1.2 milex & sovereign AI defense floor integrity,
  // $M/$B & decimal/% scaling, AE/RU/GLOBAL null locks, annualized-flow math, src-p703-* hygiene,
  // dossier & Paper X Finding #85 lock
  const p703Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P7.03')
  if (parsed.defense_budgets.length > 0 || p703Findings.length > 0) {
    const p4azRequired26 = [
      'AE',
      'AU',
      'CA',
      'CN',
      'DE',
      'ES',
      'EU',
      'FR',
      'GB',
      'GLOBAL',
      'IL',
      'IN',
      'IT',
      'JP',
      'KR',
      'NL',
      'NO',
      'PL',
      'RU',
      'SA',
      'SE',
      'SG',
      'TR',
      'TW',
      'UA',
      'US'
    ]
    const p4azExpectedNullShaSources = new Set(['src-p703-dod-fy2026-budget-overview'])
    const p4azSeenEntities = new Set<string>()
    const p4azSeenKeys = new Set<string>()
    let p4azUs2025Spend: number | null = null
    let p4azUs2025PctGdp: number | null = null
    let p4azGlobal2025Spend: number | null = null
    let p4azUa2025PctGdp: number | null = null

    if (parsed.defense_budgets.length < 1500) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: loaded.defense_budgets.filePath,
        message: `Pass 4az defense_budgets row floor violation: count ${parsed.defense_budgets.length} < 1500`
      })
    }

    for (let i = 0; i < parsed.defense_budgets.length; i += 1) {
      const row = parsed.defense_budgets[i]
      if (!row) continue
      const iso = String(row.country_iso2 ?? '')
      const year = typeof row.year === 'number' ? row.year : Number.NaN
      const loc = `${loaded.defense_budgets.filePath}#${String(row.record_id ?? i)}`
      p4azSeenEntities.add(iso)

      if (!Number.isInteger(year) || year < 1949 || year > 2026) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az temporal bounds violation: year ${String(row.year)} outside [1949, 2026]`
        })
      }

      const key = `${iso}:${year}`
      if (p4azSeenKeys.has(key)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az duplicate (country_iso2, year) key "${key}"`
        })
      }
      p4azSeenKeys.add(key)

      const cur = typeof row.military_spend_usd_b === 'number' ? row.military_spend_usd_b : null
      const cst = typeof row.military_spend_const_2024_usd_b === 'number' ? row.military_spend_const_2024_usd_b : null
      const gdp = typeof row.military_spend_pct_gdp === 'number' ? row.military_spend_pct_gdp : null
      const govt = typeof row.military_spend_pct_govt === 'number' ? row.military_spend_pct_govt : null
      const darpa = typeof row.darpa_or_defense_rd_usd_b === 'number' ? row.darpa_or_defense_rd_usd_b : null
      const aiAut =
        typeof row.ai_autonomy_defense_budget_usd_b === 'number' ? row.ai_autonomy_defense_budget_usd_b : null
      const fund = typeof row.sovereign_compute_fund_usd_b === 'number' ? row.sovereign_compute_fund_usd_b : null
      const pledge =
        typeof row.sovereign_compute_pledge_total_usd_b === 'number' ? row.sovereign_compute_pledge_total_usd_b : null
      const horizon =
        typeof row.sovereign_compute_horizon_years === 'number' ? row.sovereign_compute_horizon_years : null

      if (
        cur === null &&
        cst === null &&
        gdp === null &&
        govt === null &&
        darpa === null &&
        aiAut === null &&
        fund === null &&
        pledge === null
      ) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az empty row violation: ${iso} ${year} has all 8 numeric metrics null`
        })
      }

      if (cur !== null && cur > 5000) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az 1000x $M/$B unit violation: ${iso} ${year} military_spend_usd_b=${cur} > 5000`
        })
      }
      if (gdp !== null && gdp > 60) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az % GDP bound violation: ${iso} ${year} military_spend_pct_gdp=${gdp} > 60`
        })
      }
      if (govt !== null && govt > 80) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az % Govt bound violation: ${iso} ${year} military_spend_pct_govt=${govt} > 80`
        })
      }

      if (iso === 'US' && year === 2025) {
        p4azUs2025Spend = cur
        p4azUs2025PctGdp = gdp
      }
      if (iso === 'GLOBAL' && year === 2025) p4azGlobal2025Spend = cur
      if (iso === 'UA' && year === 2025) p4azUa2025PctGdp = gdp

      if (
        iso === 'AE' &&
        year >= 2015 &&
        year <= 2025 &&
        (cur !== null || cst !== null || gdp !== null || govt !== null)
      ) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az AE Footnote 98 null lock violation: ${iso} ${year} must keep SIPRI milex fields null`
        })
      }
      if (iso === 'RU' && year <= 1991 && (cur !== null || cst !== null || gdp !== null || govt !== null)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az RU pre-1992 null lock violation: ${iso} ${year} must not splice USSR milex`
        })
      }
      if (iso === 'GLOBAL' && year === 1991 && cst !== null) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: 'Pass 4az GLOBAL 1991 null lock violation: World 1991 constant USD must remain null'
        })
      }

      const hasAiOrCompute = darpa !== null || aiAut !== null || fund !== null || pledge !== null
      if (hasAiOrCompute) {
        const tier = typeof row.ai_budget_evidence_tier === 'string' ? row.ai_budget_evidence_tier.trim() : ''
        const notes = typeof row.budget_scope_notes === 'string' ? row.budget_scope_notes.trim() : ''
        if (tier.length === 0 || notes.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'defense_budgets',
            location: loc,
            message: `Pass 4az AI/compute provenance violation: ${iso} ${year} requires ai_budget_evidence_tier and budget_scope_notes`
          })
        }
      }
      if (fund !== null && pledge !== null && horizon !== null && fund > pledge / horizon + 0.5) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4az annualized-flow violation: ${iso} ${year} sovereign_compute_fund_usd_b=${fund} > ${pledge}/${horizon} + 0.5`
        })
      }
    }

    for (const reqEntity of p4azRequired26) {
      if (!p4azSeenEntities.has(reqEntity)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: `${loaded.defense_budgets.filePath}#${reqEntity}`,
          message: `Pass 4az missing required entity "${reqEntity}" (26-entity spine required)`
        })
      }
    }
    if (p4azUs2025Spend === null || p4azUs2025Spend < 800 || p4azUs2025Spend > 1200) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-us-2025`,
        message: `Pass 4az US 2025 spend bound violation: ${String(p4azUs2025Spend)} outside [800, 1200] USD B`
      })
    }
    if (p4azGlobal2025Spend === null || p4azGlobal2025Spend < 2500 || p4azGlobal2025Spend > 3500) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-global-2025`,
        message: `Pass 4az GLOBAL 2025 spend bound violation: ${String(p4azGlobal2025Spend)} outside [2500, 3500] USD B`
      })
    }
    if (p4azUs2025PctGdp === null || p4azUs2025PctGdp < 2.0 || p4azUs2025PctGdp > 5.0) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-us-2025`,
        message: `Pass 4az 100x decimal/% violation: US 2025 military_spend_pct_gdp=${String(p4azUs2025PctGdp)} outside [2.0, 5.0]`
      })
    }
    if (p4azUa2025PctGdp === null || p4azUa2025PctGdp < 25 || p4azUa2025PctGdp > 50) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-ua-2025`,
        message: `Pass 4az UA 2025 % GDP bound violation: ${String(p4azUa2025PctGdp)} outside [25, 50]`
      })
    }

    const p4azAllUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url.length === 0) continue
      const owners = p4azAllUrlOwners.get(url) ?? []
      owners.push(String(row.source_id ?? '?'))
      p4azAllUrlOwners.set(url, owners)
    }
    const p4azSources = parsed.sources.filter(
      (row) => typeof row.source_id === 'string' && row.source_id.startsWith('src-p703-')
    )
    if (p4azSources.length < 11) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4az src-p703-* provenance violation: expected >= 11 sources, got ${p4azSources.length}`
      })
    }
    for (const row of p4azSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4azAllUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4az src-p703-* duplicate URL violation: "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4az src-p703-* bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4az src-p703-* invalid URL: "${url}"`
        })
      }
      const isValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!isValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4az src-p703-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (row.content_sha256 === null) {
        if (!p4azExpectedNullShaSources.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4az src-p703-* SHA-256 violation: unexpected null content_sha256 on "${sid}"`
          })
        }
      } else if (typeof row.content_sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: 'Pass 4az src-p703-* SHA-256 violation: invalid lowercase 64-hex content_sha256'
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4az src-p703-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }

    const p4azBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4azDossierRel = 'content/macro/sovereign-defense-floor-1949-2026.md'
    const p4azDossierAbs = join(rootDir, p4azDossierRel)
    if (!existsSync(p4azDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: p4azDossierRel,
        message: `Pass 4az dossier lock violation: missing "${p4azDossierRel}"`
      })
    } else {
      const dossierText = readFileSync(p4azDossierAbs, 'utf-8')
      if (Buffer.byteLength(dossierText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: p4azDossierRel,
          message: `Pass 4az dossier lock violation: "${p4azDossierRel}" is shorter than 2000 bytes`
        })
      }
      if (dossierText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: p4azDossierRel,
          message: `Pass 4az dossier encoding violation: replacement char U+FFFD found in "${p4azDossierRel}"`
        })
      }
      for (let i = 0; i < dossierText.length; i += 1) {
        const code = dossierText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'defense_budgets',
            location: p4azDossierRel,
            message: `Pass 4az dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4azDossierRel}"`
          })
          break
        }
      }
      if (p4azBashDollarRe.test(dossierText)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: p4azDossierRel,
          message: `Pass 4az dossier hygiene violation: bash-$-corrupted magnitude token in "${p4azDossierRel}"`
        })
      }
    }

    if (p703Findings.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P7.03`,
        message: 'Pass 4az Paper X finding lock violation: missing P7.03 finding in synthesis_findings'
      })
    }
    for (const row of p703Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p703-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4az Paper X P7.03 source isolation violation: all source_ids must start with "src-p703-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4az Paper X P7.03 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4azBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4az Paper X P7.03 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }
  }

  // Pass 4ba: Phase 7 / P7.04 China parallel silicon stack, 19/19 supply_chokepoints china_parallel_* coverage,
  // def-cn-2026 honest nulls & annualized flow math, src-p704-* provenance hygiene, dossier & Paper X Finding #86 lock
  const p704Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P7.04')
  const p704AnyPopulated =
    parsed.supply_chokepoints.some(
      (row) => row.china_parallel_status !== null && row.china_parallel_status !== undefined
    ) ||
    parsed.defense_budgets.some((row) => row.record_id === 'def-cn-2026') ||
    p704Findings.length > 0
  if (p704AnyPopulated) {
    const p4baGapRequiredStatuses = new Set([
      'lagging_1_to_3_gen',
      'pilot_or_prototype_only',
      'zero_domestic_hvm_chokepoint'
    ])
    for (let i = 0; i < parsed.supply_chokepoints.length; i += 1) {
      const row = parsed.supply_chokepoints[i]
      if (!row) continue
      const cpId = String(row.id ?? i)
      // Skip synthetic fixture nodes injected by Pass 4u unit tests (p4u-*) so orthogonal Pass 4u checks stay isolated
      if (cpId.startsWith('p4u-')) continue
      const loc = `${loaded.supply_chokepoints.filePath}#${cpId}`
      const status = typeof row.china_parallel_status === 'string' ? row.china_parallel_status : null
      const assessment = typeof row.china_parallel_assessment === 'string' ? row.china_parallel_assessment.trim() : ''
      const champs = Array.isArray(row.china_domestic_champions)
        ? row.china_domestic_champions.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const gapLow =
        typeof row.china_gap_vs_frontier_years_low === 'number' ? row.china_gap_vs_frontier_years_low : null
      const gapHigh =
        typeof row.china_gap_vs_frontier_years_high === 'number' ? row.china_gap_vs_frontier_years_high : null
      const srcIds = Array.isArray(row.china_parallel_source_ids)
        ? row.china_parallel_source_ids.filter((v): v is string => typeof v === 'string')
        : []

      if (status === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4ba china_parallel_status lock violation: "${cpId}" requires non-null china_parallel_status`
        })
      } else {
        if (assessment.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `Pass 4ba china_parallel_assessment violation: "${cpId}" requires non-empty assessment`
          })
        }
        if (status !== 'not_applicable' && champs.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `Pass 4ba china_domestic_champions violation: "${cpId}" (${status}) requires >= 1 champion`
          })
        }
        if (
          p4baGapRequiredStatuses.has(status) &&
          (gapLow === null || gapLow <= 0 || gapHigh === null || gapHigh <= 0)
        ) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `Pass 4ba china_gap_vs_frontier positive-bound violation: "${cpId}" (${status}) requires gap_low > 0 and gap_high > 0 (got ${String(gapLow)}, ${String(gapHigh)})`
          })
        }
      }
      if (gapLow !== null && gapHigh !== null && gapLow > gapHigh) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4ba china_gap_vs_frontier ordering violation: "${cpId}" gap_low (${gapLow}) > gap_high (${gapHigh})`
        })
      }
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p704-'))) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4ba china_parallel_source_ids isolation violation: "${cpId}" must cite >= 1 "src-p704-*" source only (got ${JSON.stringify(srcIds)})`
        })
      }
    }

    const defCn2026 = parsed.defense_budgets.find((row) => row.record_id === 'def-cn-2026')
    if (!defCn2026) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-cn-2026`,
        message: 'Pass 4ba def-cn-2026 lock violation: missing reserved def-cn-2026 row'
      })
    } else {
      const loc = `${loaded.defense_budgets.filePath}#def-cn-2026`
      if (defCn2026.spend_source_tag !== 'national_sovereign_budget_only') {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4ba def-cn-2026 spend_source_tag violation: expected "national_sovereign_budget_only", got "${String(defCn2026.spend_source_tag)}"`
        })
      }
      for (const nullField of [
        'military_spend_usd_b',
        'military_spend_const_2024_usd_b',
        'military_spend_pct_gdp',
        'military_spend_pct_govt',
        'ai_autonomy_defense_budget_usd_b',
        'darpa_or_defense_rd_usd_b'
      ] as const) {
        if (defCn2026[nullField] !== null && defCn2026[nullField] !== undefined) {
          errors.push({
            pass: 'policy',
            table: 'defense_budgets',
            location: loc,
            message: `Pass 4ba def-cn-2026 honest-null lock violation: "${nullField}" must remain null (got ${String(defCn2026[nullField])})`
          })
        }
      }
      const fund =
        typeof defCn2026.sovereign_compute_fund_usd_b === 'number' ? defCn2026.sovereign_compute_fund_usd_b : null
      const pledge =
        typeof defCn2026.sovereign_compute_pledge_total_usd_b === 'number'
          ? defCn2026.sovereign_compute_pledge_total_usd_b
          : null
      const horizon =
        typeof defCn2026.sovereign_compute_horizon_years === 'number' ? defCn2026.sovereign_compute_horizon_years : null
      if (fund !== null && pledge !== null && horizon !== null && fund > pledge / horizon + 0.5) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4ba def-cn-2026 annualized-flow violation: ${fund} > ${pledge}/${horizon} + 0.5`
        })
      }
      const tier = typeof defCn2026.ai_budget_evidence_tier === 'string' ? defCn2026.ai_budget_evidence_tier.trim() : ''
      const notes = typeof defCn2026.budget_scope_notes === 'string' ? defCn2026.budget_scope_notes.trim() : ''
      if (tier.length === 0 || notes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: 'Pass 4ba def-cn-2026 requires non-empty ai_budget_evidence_tier and budget_scope_notes'
        })
      }
      const defSrc = typeof defCn2026.source_id === 'string' ? defCn2026.source_id : ''
      const defSec = Array.isArray(defCn2026.secondary_source_ids)
        ? defCn2026.secondary_source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (!defSrc.startsWith('src-p704-') || defSec.some((s) => !s.startsWith('src-p704-'))) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: loc,
          message: `Pass 4ba def-cn-2026 source isolation violation: source_id and secondary_source_ids must start with "src-p704-"`
        })
      }
    }

    const p4baAllUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url.length === 0) continue
      const owners = p4baAllUrlOwners.get(url) ?? []
      owners.push(String(row.source_id ?? '?'))
      p4baAllUrlOwners.set(url, owners)
    }
    const p4baSources = parsed.sources.filter(
      (row) => typeof row.source_id === 'string' && row.source_id.startsWith('src-p704-')
    )
    if (p4baSources.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4ba src-p704-* provenance violation: expected >= 12 sources, got ${p4baSources.length}`
      })
    }
    for (const row of p4baSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4baAllUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ba src-p704-* duplicate URL violation: "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4ba src-p704-* bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ba src-p704-* invalid URL: "${url}"`
        })
      }
      const isValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!isValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ba src-p704-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ba src-p704-* SHA-256 violation: expected lowercase 64-hex content_sha256 on "${sid}"`
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4ba src-p704-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }

    const p4baBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4baDossierRel = 'content/macro/china-sovereign-silicon-open-weight-weapon.md'
    const p4baDossierAbs = join(rootDir, p4baDossierRel)
    if (!existsSync(p4baDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: p4baDossierRel,
        message: `Pass 4ba dossier lock violation: missing "${p4baDossierRel}"`
      })
    } else {
      const dossierText = readFileSync(p4baDossierAbs, 'utf-8')
      if (Buffer.byteLength(dossierText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: p4baDossierRel,
          message: `Pass 4ba dossier lock violation: "${p4baDossierRel}" is shorter than 2000 bytes`
        })
      }
      if (dossierText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: p4baDossierRel,
          message: `Pass 4ba dossier encoding violation: replacement char U+FFFD found in "${p4baDossierRel}"`
        })
      }
      for (let i = 0; i < dossierText.length; i += 1) {
        const code = dossierText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: p4baDossierRel,
            message: `Pass 4ba dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4baDossierRel}"`
          })
          break
        }
      }
      if (p4baBashDollarRe.test(dossierText)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: p4baDossierRel,
          message: `Pass 4ba dossier hygiene violation: bash-$-corrupted magnitude token in "${p4baDossierRel}"`
        })
      }
    }

    if (p704Findings.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P7.04`,
        message: 'Pass 4ba Paper X finding lock violation: missing P7.04 finding in synthesis_findings'
      })
    }
    for (const row of p704Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p704-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ba Paper X P7.04 source isolation violation: all source_ids must start with "src-p704-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4ba Paper X P7.04 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4baBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4ba Paper X P7.04 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }
  }

  // Pass 4bb: Phase 7 / P7.05 Metascience TFP (PWT 11.0, BLS XG, FDA CDER 1985-2026, Park Table 3 CD5),
  // USGS MCS 2026 5-node mineral HHI refresh, src-p705-* provenance hygiene, dossier & Paper X Finding #87 lock
  const p705Findings = parsed.synthesis_findings.filter((row) => row.step_id === 'P7.05')
  const p705AnyPopulated =
    parsed.metascience_tfp.some((row) => typeof row.record_id === 'string' && row.record_id.startsWith('meta-')) ||
    parsed.supply_chokepoints.some(
      (row) => row.usgs_mineral_audit_edition !== null && row.usgs_mineral_audit_edition !== undefined
    ) ||
    p705Findings.length > 0
  if (p705AnyPopulated) {
    const p4bbRequiredEntities = [
      'AU',
      'BR',
      'CA',
      'CH',
      'CN',
      'DE',
      'ES',
      'EU',
      'FR',
      'GB',
      'GLOBAL',
      'ID',
      'IL',
      'IN',
      'IT',
      'JP',
      'KR',
      'MX',
      'NL',
      'PL',
      'RU',
      'SE',
      'SG',
      'TW',
      'US'
    ]
    const p4bbAuditedSpofIds = new Set([
      'copper-supply',
      'gallium-germanium',
      'japan-wafers-photoresists',
      'ndfeb-rare-earth-magnets',
      'spruce-pine-quartz'
    ])
    const p4bbSpofsRequiringNumericShare = new Set([
      'copper-supply',
      'gallium-germanium',
      'japan-wafers-photoresists',
      'ndfeb-rare-earth-magnets'
    ])

    const p4bbMetaRows = parsed.metascience_tfp
    if (p4bbMetaRows.length < 1600) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: loaded.metascience_tfp.filePath,
        message: `Pass 4bb metascience_tfp coverage violation: expected >= 1600 rows, got ${p4bbMetaRows.length}`
      })
    }

    const p4bbSeenIds = new Set<string>()
    const p4bbSeenPrefixKey = new Set<string>()
    const p4bbEntitiesSeen = new Set<string>()
    const p4bbEpochYears = new Set<number>()
    let p4bbUs2021Pwt: number | null = null
    let p4bbUs2017Bls: number | null = null
    let p4bbUs2025Fda: number | null = null
    let p4bbUs2026Fda: number | null = null

    for (let i = 0; i < p4bbMetaRows.length; i += 1) {
      const row = p4bbMetaRows[i]
      if (!row) continue
      const rid = String(row.record_id ?? i)
      const loc = `${loaded.metascience_tfp.filePath}#${rid}`
      if (p4bbSeenIds.has(rid)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb duplicate record_id "${rid}"`
        })
      }
      p4bbSeenIds.add(rid)

      const iso2 = String(row.country_iso2 ?? '')
      const year = typeof row.year === 'number' ? row.year : -1
      p4bbEntitiesSeen.add(iso2)

      const prefix = rid.startsWith('epoch-acad-share-') ? 'epoch' : rid.startsWith('meta-') ? 'meta' : 'other'
      const pKey = `${prefix}:${iso2}:${year}`
      if (p4bbSeenPrefixKey.has(pKey)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb duplicate (prefix, country_iso2, year) key "${pKey}"`
        })
      }
      p4bbSeenPrefixKey.add(pKey)

      if (prefix === 'epoch' && iso2 === 'GLOBAL') {
        p4bbEpochYears.add(year)
        continue
      }

      if (year < 1950 || year > 2026) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb year bound violation: ${year} outside [1950, 2026]`
        })
      }

      const metricValues = [
        row.tfp_index,
        row.tfp_level_vs_us,
        row.bls_us_nonfarm_tfp_index_2017_100,
        row.rd_spend_pct_gdp,
        row.researchers_per_million,
        row.novel_fda_nme_approvals,
        row.resident_patent_applications,
        row.nonresident_patent_applications,
        row.uspto_utility_patents_granted,
        row.patent_cd_disruptiveness_index,
        row.paper_cd_disruptiveness_index,
        row.academic_share_of_frontier_ai_pct,
        row.industry_academic_collab_share_pct
      ]
      if (metricValues.every((v) => v === null || v === undefined)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb all-null metric row violation on "${rid}"`
        })
      }

      // World Bank WDI R&D % GDP plausibility guard (blocks upstream WLD 2005-2016 12.7M%-139.7M% corruption)
      if (typeof row.rd_spend_pct_gdp === 'number' && (row.rd_spend_pct_gdp < 0 || row.rd_spend_pct_gdp > 15)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb R&D % GDP bound violation on "${rid}": ${row.rd_spend_pct_gdp} outside [0, 15]`
        })
      }

      // Zero-splice PWT 11.0 guard
      if (row.tfp_index !== null && row.tfp_index !== undefined) {
        if (year > 2023) {
          errors.push({
            pass: 'policy',
            table: 'metascience_tfp',
            location: loc,
            message: `Pass 4bb PWT 11.0 zero-splice violation: tfp_index must be null for year > 2023 (got year=${year})`
          })
        }
        if (row.tfp_basis !== 'pwt_11_0_rtfpna_2021_1') {
          errors.push({
            pass: 'policy',
            table: 'metascience_tfp',
            location: loc,
            message: `Pass 4bb PWT tfp_basis violation: expected "pwt_11_0_rtfpna_2021_1", got "${String(row.tfp_basis)}"`
          })
        }
        if (iso2 === 'US' && year === 2021 && typeof row.tfp_index === 'number') {
          p4bbUs2021Pwt = row.tfp_index
        }
      }

      // US-only BLS XG guard
      if (row.bls_us_nonfarm_tfp_index_2017_100 !== null && row.bls_us_nonfarm_tfp_index_2017_100 !== undefined) {
        if (iso2 !== 'US') {
          errors.push({
            pass: 'policy',
            table: 'metascience_tfp',
            location: loc,
            message: `Pass 4bb BLS XG scope violation: bls_us_nonfarm_tfp_index_2017_100 allowed only on US (got ${iso2})`
          })
        }
        if (iso2 === 'US' && year === 2017 && typeof row.bls_us_nonfarm_tfp_index_2017_100 === 'number') {
          p4bbUs2017Bls = row.bls_us_nonfarm_tfp_index_2017_100
        }
      }

      // FDA NDA/BLA parity guard
      if (row.novel_fda_nme_approvals !== null && row.novel_fda_nme_approvals !== undefined) {
        const total = typeof row.novel_fda_nme_approvals === 'number' ? row.novel_fda_nme_approvals : null
        const nda = typeof row.fda_cder_nda_approvals === 'number' ? row.fda_cder_nda_approvals : null
        const bla = typeof row.fda_cder_bla_approvals === 'number' ? row.fda_cder_bla_approvals : null
        if (iso2 === 'US' && year >= 1985 && year <= 2025) {
          if (total === null || nda === null || bla === null || nda + bla !== total) {
            errors.push({
              pass: 'policy',
              table: 'metascience_tfp',
              location: loc,
              message: `Pass 4bb FDA NDA+BLA parity violation: total=${String(total)}, nda=${String(nda)}, bla=${String(bla)}`
            })
          }
          if (year === 2025) p4bbUs2025Fda = total
        } else if (iso2 === 'US' && year === 2026) {
          p4bbUs2026Fda = total
          if (nda !== null || bla !== null) {
            errors.push({
              pass: 'policy',
              table: 'metascience_tfp',
              location: loc,
              message: `Pass 4bb FDA 2026 honest-null NDA/BLA violation: expected null, got nda=${String(nda)}, bla=${String(bla)}`
            })
          }
        }
      }

      // CD-index basis caveat lock
      const hasCd =
        (row.patent_cd_disruptiveness_index !== null && row.patent_cd_disruptiveness_index !== undefined) ||
        (row.paper_cd_disruptiveness_index !== null && row.paper_cd_disruptiveness_index !== undefined)
      if (hasCd && (row.cd_index_basis === null || row.cd_index_basis === undefined)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loc,
          message: `Pass 4bb CD-index basis violation: non-null CD index requires non-null cd_index_basis on "${rid}"`
        })
      }
    }

    for (const req of p4bbRequiredEntities) {
      if (!p4bbEntitiesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loaded.metascience_tfp.filePath,
          message: `Pass 4bb missing required entity "${req}" in metascience_tfp`
        })
      }
    }
    for (let y = 2017; y <= 2026; y += 1) {
      if (!p4bbEpochYears.has(y)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: loaded.metascience_tfp.filePath,
          message: `Pass 4bb legacy Epoch overlay violation: missing epoch-acad-share-global-${y}`
        })
      }
    }
    if (p4bbUs2021Pwt === null || p4bbUs2021Pwt < 0.999 || p4bbUs2021Pwt > 1.001) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: `${loaded.metascience_tfp.filePath}#meta-us-2021`,
        message: `Pass 4bb PWT 2021=1.0 base check violation: got ${String(p4bbUs2021Pwt)}`
      })
    }
    if (p4bbUs2017Bls === null || p4bbUs2017Bls < 99.9 || p4bbUs2017Bls > 100.1) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: `${loaded.metascience_tfp.filePath}#meta-us-2017`,
        message: `Pass 4bb BLS 2017=100 base check violation: got ${String(p4bbUs2017Bls)}`
      })
    }
    if (p4bbUs2025Fda !== 46) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: `${loaded.metascience_tfp.filePath}#meta-us-2025`,
        message: `Pass 4bb FDA 2025 cross-check violation: expected 46, got ${String(p4bbUs2025Fda)}`
      })
    }
    if (p4bbUs2026Fda === null || p4bbUs2026Fda < 50) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: `${loaded.metascience_tfp.filePath}#meta-us-2026`,
        message: `Pass 4bb FDA 2026 floor violation: expected >= 50, got ${String(p4bbUs2026Fda)}`
      })
    }

    // USGS MCS 2026 5-node refresh guard
    const p4bbSeenAuditedSpofs = new Set<string>()
    for (let i = 0; i < parsed.supply_chokepoints.length; i += 1) {
      const row = parsed.supply_chokepoints[i]
      if (!row) continue
      const cpId = String(row.id ?? i)
      if (cpId.startsWith('p4u-') || !p4bbAuditedSpofIds.has(cpId)) continue
      p4bbSeenAuditedSpofs.add(cpId)
      const loc = `${loaded.supply_chokepoints.filePath}#${cpId}`
      if (row.usgs_mineral_audit_edition !== 'MCS2026') {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4bb USGS edition violation: expected "MCS2026" on "${cpId}", got "${String(row.usgs_mineral_audit_edition)}"`
        })
      }
      const summary = typeof row.usgs_mineral_audit_summary === 'string' ? row.usgs_mineral_audit_summary.trim() : ''
      if (summary.length === 0 || summary.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4bb USGS summary/encoding violation on "${cpId}" (empty or U+FFFD)`
        })
      }
      const srcIds = Array.isArray(row.usgs_mineral_source_ids)
        ? row.usgs_mineral_source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p705-'))) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4bb usgs_mineral_source_ids isolation violation: "${cpId}" must cite >= 1 "src-p705-*" source only (got ${JSON.stringify(srcIds)})`
        })
      }
      const mineShare = typeof row.usgs_mine_top_share_pct === 'number' ? row.usgs_mine_top_share_pct : null
      const mineHhi = typeof row.usgs_mine_hhi_0_to_10000 === 'number' ? row.usgs_mine_hhi_0_to_10000 : null
      const refShare = typeof row.usgs_refining_top_share_pct === 'number' ? row.usgs_refining_top_share_pct : null
      const refHhi = typeof row.usgs_refining_hhi_0_to_10000 === 'number' ? row.usgs_refining_hhi_0_to_10000 : null
      for (const [label, share, hhi] of [
        ['mine', mineShare, mineHhi],
        ['refining', refShare, refHhi]
      ] as const) {
        if (share !== null && (share < 0 || share > 100)) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `Pass 4bb USGS ${label} share bound violation on "${cpId}": ${share} outside [0, 100]`
          })
        }
        if (hhi !== null && (hhi < 0 || hhi > 10_000)) {
          errors.push({
            pass: 'policy',
            table: 'supply_chokepoints',
            location: loc,
            message: `Pass 4bb USGS ${label} HHI bound violation on "${cpId}": ${hhi} outside [0, 10000]`
          })
        }
      }
      if (p4bbSpofsRequiringNumericShare.has(cpId) && mineShare === null && refShare === null) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loc,
          message: `Pass 4bb USGS share completeness violation: "${cpId}" requires mine or refining share`
        })
      }
    }
    for (const reqSpof of p4bbAuditedSpofIds) {
      if (!p4bbSeenAuditedSpofs.has(reqSpof)) {
        errors.push({
          pass: 'policy',
          table: 'supply_chokepoints',
          location: loaded.supply_chokepoints.filePath,
          message: `Pass 4bb missing audited USGS SPOF node "${reqSpof}"`
        })
      }
    }

    // src-p705-* provenance hygiene
    const p4bbAllUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url.length === 0) continue
      const owners = p4bbAllUrlOwners.get(url) ?? []
      owners.push(String(row.source_id ?? '?'))
      p4bbAllUrlOwners.set(url, owners)
    }
    const p4bbSources = parsed.sources.filter(
      (row) => typeof row.source_id === 'string' && row.source_id.startsWith('src-p705-')
    )
    if (p4bbSources.length < 15) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bb src-p705-* provenance violation: expected >= 15 sources, got ${p4bbSources.length}`
      })
    }
    for (const row of p4bbSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bbAllUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bb src-p705-* duplicate URL violation: "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bb src-p705-* bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bb src-p705-* invalid URL: "${url}"`
        })
      }
      const isValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!isValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bb src-p705-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bb src-p705-* SHA-256 violation: expected lowercase 64-hex content_sha256 on "${sid}"`
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bb src-p705-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
    }

    const p4bbBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bbDossierRel = 'content/macro/metascience-tfp-and-critical-minerals-1950-2026.md'
    const p4bbDossierAbs = join(rootDir, p4bbDossierRel)
    if (!existsSync(p4bbDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: p4bbDossierRel,
        message: `Pass 4bb dossier lock violation: missing "${p4bbDossierRel}"`
      })
    } else {
      const dossierText = readFileSync(p4bbDossierAbs, 'utf-8')
      if (Buffer.byteLength(dossierText, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: p4bbDossierRel,
          message: `Pass 4bb dossier lock violation: "${p4bbDossierRel}" is shorter than 2000 bytes`
        })
      }
      if (dossierText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: p4bbDossierRel,
          message: `Pass 4bb dossier encoding violation: replacement char U+FFFD found in "${p4bbDossierRel}"`
        })
      }
      for (let i = 0; i < dossierText.length; i += 1) {
        const code = dossierText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'metascience_tfp',
            location: p4bbDossierRel,
            message: `Pass 4bb dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bbDossierRel}"`
          })
          break
        }
      }
      if (p4bbBashDollarRe.test(dossierText)) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: p4bbDossierRel,
          message: `Pass 4bb dossier hygiene violation: bash-$-corrupted magnitude token in "${p4bbDossierRel}"`
        })
      }
    }

    if (p705Findings.length < 1) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P7.05`,
        message: 'Pass 4bb Paper X finding lock violation: missing P7.05 finding in synthesis_findings'
      })
    }
    for (const row of p705Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p705-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bb Paper X P7.05 source isolation violation: all source_ids must start with "src-p705-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4bb Paper X P7.05 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4bbBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4bb Paper X P7.05 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }
  }

  // Pass 4bc: P7.06 Ring 3A Capstone Synthesis provenance, zero-unreferenced linkage, 6-pillar monograph coverage & continuity locks
  const p4bcSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p706-')
  )
  const p706Findings = parsed.synthesis_findings.filter((r) => r.step_id === 'P7.06')
  const p4bcBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
  const p4bcLocalUriRe = /file:\/\/\/(?:Users|home)\//

  if (p4bcSources.length > 0) {
    const p4bcAllUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url.length === 0) continue
      const arr = p4bcAllUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bcAllUrlOwners.set(url, arr)
    }

    for (const row of p4bcSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bcAllUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bc src-p706-* duplicate URL violation: "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bc src-p706-* bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bc src-p706-* invalid URL: "${url}"`
        })
      }
      const p4bcValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p4bcValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bc src-p706-* provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" for license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (row.content_sha256 !== null) {
        if (typeof row.content_sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bc src-p706-* SHA-256 violation: expected lowercase 64-hex content_sha256 or null on "${sid}"`
          })
        } else {
          const syntheticHash = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          if (row.content_sha256 === syntheticHash) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message:
                'Pass 4bc src-p706-* zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
            })
          }
        }
      }
    }
  }

  if (p4bcSources.length > 0 && p706Findings.length > 0) {
    const citedP706Ids = new Set<string>()
    for (const f of p706Findings) {
      if (Array.isArray(f.source_ids)) {
        for (const sid of f.source_ids) {
          if (typeof sid === 'string') citedP706Ids.add(sid)
        }
      }
    }
    for (const row of p4bcSources) {
      const sid = String(row.source_id ?? '?')
      if (!citedP706Ids.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${sid}`,
          message: `Pass 4bc zero-unreferenced src-p706-* linkage violation: "${sid}" is not cited by any P7.06 synthesis_findings row`
        })
      }
    }
  }

  if (p706Findings.length > 0) {
    for (const row of p706Findings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length === 0 || srcIds.some((sid) => !sid.startsWith('src-p706-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bc Paper X P7.06 source isolation violation: all source_ids must start with "src-p706-" (got ${JSON.stringify(srcIds)})`
        })
      }
      const rings = Array.isArray(row.rings) ? row.rings.filter((v): v is string => typeof v === 'string') : []
      const distinctRings = new Set(rings)
      if (!distinctRings.has('3') || distinctRings.size < 3) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bc Paper X P7.06 multi-ring violation: expected ring "3" plus >= 2 other distinct ring codes (got ${JSON.stringify(rings)})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4bc Paper X P7.06 hygiene violation: requires non-empty counter_evidence_and_limits and falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'string' && p4bcBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4bc Paper X P7.06 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
      }
    }

    const p4bcMonographRel = 'content/macro/long-duree-geopolitics-and-metascience.md'
    const p4bcMonographAbs = join(rootDir, p4bcMonographRel)
    if (!existsSync(p4bcMonographAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bcMonographRel,
        message: `Pass 4bc monograph lock violation: missing "${p4bcMonographRel}"`
      })
    } else {
      const monoText = readFileSync(p4bcMonographAbs, 'utf-8')
      if (Buffer.byteLength(monoText, 'utf-8') < 4000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bcMonographRel,
          message: `Pass 4bc monograph lock violation: "${p4bcMonographRel}" is shorter than 4000 bytes`
        })
      }
      if (p4bcLocalUriRe.test(monoText)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bcMonographRel,
          message: `Pass 4bc monograph portability violation: local workstation file:// URI found in "${p4bcMonographRel}"`
        })
      }
      if (monoText.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bcMonographRel,
          message: `Pass 4bc monograph encoding violation: replacement char U+FFFD found in "${p4bcMonographRel}"`
        })
      }
      for (let i = 0; i < monoText.length; i += 1) {
        const code = monoText.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bcMonographRel,
            message: `Pass 4bc monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bcMonographRel}"`
          })
          break
        }
      }
      if (p4bcBashDollarRe.test(monoText)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bcMonographRel,
          message: `Pass 4bc monograph hygiene violation: bash-$-corrupted magnitude token in "${p4bcMonographRel}"`
        })
      }
      const requiredPillars = [
        'Kondratiev',
        'Perez',
        'Sovereign Defense Floor',
        'Taiwan',
        'China',
        'Apprenticeship Cliff',
        'Metascience',
        'Steelmanned',
        'Falsification'
      ] as const
      for (const kw of requiredPillars) {
        if (!monoText.includes(kw)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bcMonographRel,
            message: `Pass 4bc monograph 6-pillar coverage violation: missing required keyword "${kw}"`
          })
        }
      }
    }

    const cnSpofCount = parsed.supply_chokepoints.filter((r) => r.china_parallel_status !== null).length
    if (parsed.long_waves.length < 7) {
      errors.push({
        pass: 'policy',
        table: 'long_waves',
        location: loaded.long_waves.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected >= 7 long_waves rows, got ${parsed.long_waves.length}`
      })
    }
    if (parsed.sovereign_macro.length < 3100) {
      errors.push({
        pass: 'policy',
        table: 'sovereign_macro',
        location: loaded.sovereign_macro.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected >= 3100 sovereign_macro rows, got ${parsed.sovereign_macro.length}`
      })
    }
    if (parsed.demographics_fiscal.length < 5300) {
      errors.push({
        pass: 'policy',
        table: 'demographics_fiscal',
        location: loaded.demographics_fiscal.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected >= 5300 demographics_fiscal rows, got ${parsed.demographics_fiscal.length}`
      })
    }
    if (parsed.defense_budgets.length < 1700) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: loaded.defense_budgets.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected >= 1700 defense_budgets rows, got ${parsed.defense_budgets.length}`
      })
    }
    if (parsed.metascience_tfp.length < 1650) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: loaded.metascience_tfp.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected >= 1650 metascience_tfp rows, got ${parsed.metascience_tfp.length}`
      })
    }
    if (parsed.supply_chokepoints.length !== 19 || cnSpofCount !== 19) {
      errors.push({
        pass: 'policy',
        table: 'supply_chokepoints',
        location: loaded.supply_chokepoints.filePath,
        message: `Pass 4bc Ring 3A continuity violation: expected 19/19 supply_chokepoints with non-null china_parallel_status, got ${cnSpofCount}/${parsed.supply_chokepoints.length}`
      })
    }
  }

  // Pass 4bd: Phase 7 / Ring 3A consolidated convergence lock (Wave 1 spine + tertiary_stem_grad_ratio +
  // long_waves + milestones, Wave 3 8-file content/macro dossier/catalog/README parity, Paper X P7.01–P7.06 &
  // cross-ring mechanism/blocker coupling, universal src-p7*/src-p7w1-* provenance, and honest-null bounds).
  // Spine/dossier checks stay gated on populated Ring 3A tables so minimal fixtures remain green;
  // local_path === null stays valid inside validator.ts for pipeline.test.ts:395 and Phases 8–11.
  const p4bdBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
  const p4bdLocalUriRe = /file:\/\/\/(?:Users|home)\//i
  const p4bdRepeatedShaRe = /^([0-9a-f])\1{63}$/i
  const p4bdReservedCnRe = /\*\(Reserved\)\*[^\n]*CN 2026|CN 2026[^\n]*\*\(Reserved\)\*/i
  const p4bdAllowedNullShaIds = new Set(['src-p703-dod-fy2026-budget-overview'])
  const p4bdAllowedNullCitPaperIds = new Set(['src-p706-stanford-canaries-2025'])
  const p4bdRing3aMacroFiles = [
    'content/macro/README.md',
    'content/macro/sovereign-debt-fiscal-headroom-1870-2026.md',
    'content/macro/demographics-labor-tax-collision-1950-2100.md',
    'content/macro/sovereign-defense-floor-1949-2026.md',
    'content/macro/china-sovereign-silicon-open-weight-weapon.md',
    'content/macro/metascience-tfp-and-critical-minerals-1950-2026.md',
    'content/macro/long-duree-geopolitics-and-metascience.md',
    'content/macro/long-waves-and-stem-credential-catalog.md'
  ] as const
  const p4bdOpenCardLinks = [
    '../sources/open-cards/p704-github-vllm-ascend.md',
    '../sources/open-cards/p704-github-deepseek-v3.md',
    '../sources/open-cards/p704-github-qwen3.md'
  ] as const
  const p4bdSpinePopulated =
    parsed.sovereign_macro.length >= 3000 &&
    parsed.demographics_fiscal.length >= 5000 &&
    parsed.defense_budgets.length >= 1700 &&
    parsed.metascience_tfp.length >= 1650

  // Guard 1: Wave 1 expanded spine, tertiary_stem_grad_ratio, long_waves (7/7), and Ring 3A milestones (>= 16)
  if (p4bdSpinePopulated) {
    const smEconomies = new Set(
      parsed.sovereign_macro.map((r) => String(r.country_iso2 ?? '')).filter((s) => s.length > 0)
    )
    if (parsed.sovereign_macro.length < 4000 || smEconomies.size < 30) {
      errors.push({
        pass: 'policy',
        table: 'sovereign_macro',
        location: loaded.sovereign_macro.filePath,
        message: `Pass 4bd Wave 1 spine violation: sovereign_macro requires >= 4000 rows and >= 30 economies (got ${parsed.sovereign_macro.length} rows, ${smEconomies.size} economies)`
      })
    }
    const smById = new Map(parsed.sovereign_macro.map((r) => [String(r.record_id ?? ''), r]))
    const sg1999 = smById.get('sov-sg-1999')
    if (!sg1999 || typeof sg1999.public_debt_pct_gdp !== 'number' || sg1999.debt_source_tag !== 'imf_weo_oct2026') {
      errors.push({
        pass: 'policy',
        table: 'sovereign_macro',
        location: `${loaded.sovereign_macro.filePath}#sov-sg-1999`,
        message:
          'Pass 4bd R2 SG WEO debt violation: "sov-sg-1999" requires numeric public_debt_pct_gdp with debt_source_tag="imf_weo_oct2026"'
      })
    }
    for (const iso of ['IL', 'PL'] as const) {
      for (const yr of [2025, 2026] as const) {
        const rid = `sov-${iso.toLowerCase()}-${yr}`
        const rec = smById.get(rid)
        if (
          !rec ||
          typeof rec.real_long_rate_pct !== 'number' ||
          rec.real_rate_basis !== 'fred_oecd_10y_weo_cpi_fisher'
        ) {
          errors.push({
            pass: 'policy',
            table: 'sovereign_macro',
            location: `${loaded.sovereign_macro.filePath}#${rid}`,
            message: `Pass 4bd R2 IL/PL FRED 10Y yield violation: "${rid}" requires numeric real_long_rate_pct with real_rate_basis="fred_oecd_10y_weo_cpi_fisher"`
          })
        }
      }
    }

    const dfEntities = new Set(
      parsed.demographics_fiscal.map((r) => String(r.country_iso2 ?? '')).filter((s) => s.length > 0)
    )
    if (parsed.demographics_fiscal.length < 6500 || dfEntities.size < 44) {
      errors.push({
        pass: 'policy',
        table: 'demographics_fiscal',
        location: loaded.demographics_fiscal.filePath,
        message: `Pass 4bd Wave 1 spine violation: demographics_fiscal requires >= 6500 rows and >= 44 entities (got ${parsed.demographics_fiscal.length} rows, ${dfEntities.size} entities)`
      })
    }
    for (const reqIso of ['IL', 'TR', 'SG', 'UA'] as const) {
      const hasLaborTax = parsed.demographics_fiscal.some(
        (r) => r.country_iso2 === reqIso && typeof r.labor_payroll_tax_share_of_total_rev_pct === 'number'
      )
      const hasTaxGdp = parsed.demographics_fiscal.some(
        (r) => r.country_iso2 === reqIso && typeof r.tax_to_gdp_pct === 'number'
      )
      if (!hasLaborTax || !hasTaxGdp) {
        errors.push({
          pass: 'policy',
          table: 'demographics_fiscal',
          location: `${loaded.demographics_fiscal.filePath}#${reqIso}`,
          message: `Pass 4bd Wave 1 OECD tax violation: "${reqIso}" requires >= 1 non-null labor_payroll_tax_share_of_total_rev_pct and tax_to_gdp_pct`
        })
      }
    }

    if (parsed.defense_budgets.length < 1704) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: loaded.defense_budgets.filePath,
        message: `Pass 4bd Wave 1 spine violation: defense_budgets requires >= 1704 rows (got ${parsed.defense_budgets.length})`
      })
    }
    const defById = new Map(parsed.defense_budgets.map((r) => [String(r.record_id ?? ''), r]))
    for (const reqDefId of ['def-cn-2026', 'def-ca-2026', 'def-sa-2026'] as const) {
      if (!defById.has(reqDefId)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: `${loaded.defense_budgets.filePath}#${reqDefId}`,
          message: `Pass 4bd Wave 1 defense overlay violation: missing "${reqDefId}"`
        })
      }
    }
    const defSa2026 = defById.get('def-sa-2026')
    if (
      defSa2026 &&
      defSa2026.sovereign_compute_fund_usd_b !== null &&
      defSa2026.sovereign_compute_fund_usd_b !== undefined
    ) {
      errors.push({
        pass: 'policy',
        table: 'defense_budgets',
        location: `${loaded.defense_budgets.filePath}#def-sa-2026`,
        message: 'Pass 4bd def-sa-2026 honest-null violation: sovereign_compute_fund_usd_b must remain null'
      })
    }

    const mtEntities = new Set(
      parsed.metascience_tfp.map((r) => String(r.country_iso2 ?? '')).filter((s) => s.length > 0)
    )
    if (parsed.metascience_tfp.length < 1850 || mtEntities.size < 29) {
      errors.push({
        pass: 'policy',
        table: 'metascience_tfp',
        location: loaded.metascience_tfp.filePath,
        message: `Pass 4bd Wave 1 spine violation: metascience_tfp requires >= 1850 rows and >= 29 entities (got ${parsed.metascience_tfp.length} rows, ${mtEntities.size} entities)`
      })
    }
    for (const reqIso of ['SA', 'UA'] as const) {
      const hasRd = parsed.metascience_tfp.some(
        (r) => r.country_iso2 === reqIso && typeof r.rd_spend_pct_gdp === 'number'
      )
      const hasRes = parsed.metascience_tfp.some(
        (r) => r.country_iso2 === reqIso && typeof r.researchers_per_million === 'number'
      )
      const hasPat = parsed.metascience_tfp.some(
        (r) => r.country_iso2 === reqIso && typeof r.resident_patent_applications === 'number'
      )
      if (!hasRd || !hasRes || !hasPat) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: `${loaded.metascience_tfp.filePath}#${reqIso}`,
          message: `Pass 4bd R2 WB WDI metascience violation: "${reqIso}" requires >= 1 non-null rd_spend_pct_gdp, researchers_per_million, and resident_patent_applications`
        })
      }
    }
    for (const reqIso of ['NO', 'TR'] as const) {
      const hasPat = parsed.metascience_tfp.some(
        (r) => r.country_iso2 === reqIso && typeof r.resident_patent_applications === 'number'
      )
      if (!hasPat) {
        errors.push({
          pass: 'policy',
          table: 'metascience_tfp',
          location: `${loaded.metascience_tfp.filePath}#${reqIso}`,
          message: `Pass 4bd R2 WB WDI patent violation: "${reqIso}" requires >= 1 non-null resident_patent_applications`
        })
      }
    }

    const stemRows = parsed.sociology_indicators.filter((r) => r.metric_name === 'tertiary_stem_grad_ratio')
    const stemCountries = new Set(stemRows.map((r) => String(r.country_iso2 ?? '')).filter((s) => s.length > 0))
    if (stemRows.length < 240 || stemCountries.size < 20) {
      errors.push({
        pass: 'policy',
        table: 'sociology_indicators',
        location: loaded.sociology_indicators.filePath,
        message: `Pass 4bd tertiary_stem_grad_ratio violation: requires >= 240 rows across >= 20 countries (got ${stemRows.length} rows, ${stemCountries.size} countries)`
      })
    }

    const p4bdFigIds = new Set(parsed.key_figures.map((r) => String(r.id ?? '')))
    const p4bdRobPlatIds = new Set(parsed.robot_platforms.map((r) => String(r.id ?? '')))
    const p4bdEmbModelIds = new Set(parsed.embodied_models.map((r) => String(r.id ?? '')))
    const p4bdMilestones = parsed.milestones.filter(
      (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p7')
    )
    if (p4bdMilestones.length < 16) {
      errors.push({
        pass: 'policy',
        table: 'milestones',
        location: loaded.milestones.filePath,
        message: `Pass 4bd Ring 3A milestones lock violation: requires >= 16 src-p7* milestones (got ${p4bdMilestones.length})`
      })
    }
    for (const ms of p4bdMilestones) {
      const eid = String(ms.event_id ?? '?')
      const linked = Array.isArray(ms.linked_entity_ids)
        ? ms.linked_entity_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      if (linked.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: `${loaded.milestones.filePath}#${eid}`,
          message: `Pass 4bd Ring 3A milestone isolation violation: "${eid}" requires >= 1 linked_entity_ids`
        })
      }
      const bleed = linked.filter((id) => p4bdFigIds.has(id) || p4bdRobPlatIds.has(id) || p4bdEmbModelIds.has(id))
      if (bleed.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: `${loaded.milestones.filePath}#${eid}`,
          message: `Pass 4bd Ring 3A milestone cross-ring bleed violation: "${eid}" links non-Ring-3A entities ${JSON.stringify(bleed)}`
        })
      }
    }

    if (parsed.long_waves.length !== 7) {
      errors.push({
        pass: 'policy',
        table: 'long_waves',
        location: loaded.long_waves.filePath,
        message: `Pass 4bd long_waves lock violation: expected exactly 7 rows, got ${parsed.long_waves.length}`
      })
    }
    for (const w of parsed.long_waves) {
      const wid = String(w.id ?? '?')
      const turn = w.turning_point_year
      const end = w.deployment_end_year
      if (wid === 'wave-6-ai-biotech-energy') {
        if ((turn !== null && turn !== undefined) || (end !== null && end !== undefined)) {
          errors.push({
            pass: 'policy',
            table: 'long_waves',
            location: `${loaded.long_waves.filePath}#${wid}`,
            message: `Pass 4bd long_waves right-censored violation: "${wid}" must keep turning_point_year and deployment_end_year null (got turn=${String(turn)}, end=${String(end)})`
          })
        }
      } else if (typeof turn !== 'number' || typeof end !== 'number') {
        errors.push({
          pass: 'policy',
          table: 'long_waves',
          location: `${loaded.long_waves.filePath}#${wid}`,
          message: `Pass 4bd long_waves closed-wave violation: "${wid}" requires non-null turning_point_year and deployment_end_year`
        })
      }
    }
  }

  // Guard 2 & Guard 3: Wave 3 8-file content/macro parity + Paper X P7.01–P7.06 & mechanism/blocker coupling
  if (p706Findings.length > 0) {
    const macroReadmeRel = 'content/macro/README.md'
    const macroReadmeAbs = join(rootDir, macroReadmeRel)
    const macroReadmeText = existsSync(macroReadmeAbs) ? readFileSync(macroReadmeAbs, 'utf-8') : ''
    const siblingNames = p4bdRing3aMacroFiles.filter((p) => p !== macroReadmeRel).map((p) => p.split('/').pop() ?? '')

    for (const relPath of p4bdRing3aMacroFiles) {
      const absPath = join(rootDir, relPath)
      if (!existsSync(absPath)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier lock violation: missing "${relPath}"`
        })
        continue
      }
      const text = readFileSync(absPath, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 4000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier size violation: "${relPath}" is under 4,000 bytes`
        })
      }
      if (!/academic/i.test(text) || !/investment[- ]advice/i.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier banner violation: "${relPath}" missing academic/non-investment-advice notice`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier portability violation: local file:// URI found in "${relPath}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier encoding violation: U+FFFD found in "${relPath}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: relPath,
            message: `Pass 4bd Ring 3A dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${relPath}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier hygiene violation: bash-$-corrupted magnitude token in "${relPath}"`
        })
      }
      if (text.includes('Paper VIII')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: relPath,
          message: `Pass 4bd Ring 3A dossier hygiene violation: stale "Paper VIII" label found in "${relPath}"`
        })
      }
      if (relPath === 'content/macro/long-waves-and-stem-credential-catalog.md') {
        for (const w of parsed.long_waves) {
          const wid = String(w.id ?? '')
          if (wid && !text.includes(`{#${wid}}`)) {
            errors.push({
              pass: 'policy',
              table: 'long_waves',
              location: relPath,
              message: `Pass 4bd Ring 3A catalog anchor violation: missing "{#${wid}}" in "${relPath}"`
            })
          }
        }
      }
      if (relPath === 'content/macro/long-duree-geopolitics-and-metascience.md') {
        if (!text.includes('0.9810') || !text.includes('1.85%')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: relPath,
            message: `Pass 4bd P7.06 parity violation: "${relPath}" must retain Norway PWT 0.9810 and R&D 1.85%`
          })
        }
      }
      if (relPath === 'content/macro/sovereign-defense-floor-1949-2026.md' && p4bdReservedCnRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'defense_budgets',
          location: relPath,
          message: `Pass 4bd P7.03 parity violation: stale "*(Reserved)* CN 2026" marker found in "${relPath}"`
        })
      }
    }

    if (macroReadmeText.length > 0) {
      for (const name of siblingNames) {
        if (!macroReadmeText.includes(name)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: macroReadmeRel,
            message: `Pass 4bd macro README index violation: missing link to "${name}"`
          })
        }
      }
      for (const cardLink of p4bdOpenCardLinks) {
        if (!macroReadmeText.includes(cardLink)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: macroReadmeRel,
            message: `Pass 4bd macro README open-card link violation: missing link to "${cardLink}"`
          })
        }
      }
    }

    // Guard 3: Paper X P7.01–P7.06 hygiene & cross-ring mechanism/blocker coupling
    const p4bdP7Findings = parsed.synthesis_findings.filter(
      (r) => typeof r.step_id === 'string' && r.step_id.startsWith('P7.')
    )
    const p4bdSeenSteps = new Set<string>()
    for (const row of p4bdP7Findings) {
      const fid = String(row.finding_id ?? '?')
      const stepId = String(row.step_id ?? '')
      p4bdSeenSteps.add(stepId)
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4bd Paper X P7 hygiene violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
      for (const [k, v] of Object.entries(row)) {
        if (typeof v !== 'string') continue
        if (p4bdBashDollarRe.test(v)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: `Pass 4bd Paper X P7 hygiene violation: bash-$-corrupted magnitude token in "${v.slice(0, 120)}"`
          })
        }
        if (v.includes('Paper VIII')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${k}`,
            message: 'Pass 4bd Paper X P7 hygiene violation: stale "Paper VIII" label detected'
          })
        }
      }
    }
    for (const reqStep of ['P7.01', 'P7.02', 'P7.03', 'P7.04', 'P7.05', 'P7.06'] as const) {
      if (!p4bdSeenSteps.has(reqStep)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loaded.synthesis_findings.filePath}#${reqStep}`,
          message: `Pass 4bd Paper X P7 findings lock violation: missing finding for "${reqStep}"`
        })
      }
    }

    const p4bdMechFloors: Readonly<Record<string, number>> = {
      'mech-deflation-capex-margin-squeeze': 5,
      'mech-dual-front-displacement-fiscal-contraction': 7,
      'mech-spof-geopolitics-vs-defense-floor': 6
    }
    for (const [mechId, floor] of Object.entries(p4bdMechFloors)) {
      const mech = parsed.cross_ring_mechanisms.find((m) => m.id === mechId)
      if (!mech) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#${mechId}`,
          message: `Pass 4bd mechanism coupling violation: missing "${mechId}"`
        })
        continue
      }
      const srcIds = Array.isArray(mech.source_ids)
        ? mech.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const p7Count = srcIds.filter((s) => s.startsWith('src-p7')).length
      if (p7Count < floor) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#${mechId}`,
          message: `Pass 4bd mechanism coupling violation: "${mechId}" requires >= ${floor} src-p7* source_ids (got ${p7Count})`
        })
      }
      const counterNotes = typeof mech.counter_mechanism_notes === 'string' ? mech.counter_mechanism_notes.trim() : ''
      if (counterNotes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#${mechId}`,
          message: `Pass 4bd mechanism coupling violation: "${mechId}" requires non-empty counter_mechanism_notes`
        })
      }
    }

    const p4bdRequiredBlockers = ['blk/geopolitical-chokepoint-shock', 'blk/macro-demand-fiscal-shock'] as const
    for (const blkId of p4bdRequiredBlockers) {
      const blk = parsed.blockers.find((b) => b.id === blkId)
      const srcIds =
        blk && Array.isArray(blk.source_ids) ? blk.source_ids.filter((v): v is string => typeof v === 'string') : []
      const p7Count = srcIds.filter((s) => s.startsWith('src-p7')).length
      if (!blk || p7Count < 8) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: `${loaded.blockers.filePath}#${blkId}`,
          message: `Pass 4bd blocker coupling violation: "${blkId}" requires >= 8 src-p7* source_ids (got ${p7Count})`
        })
      }
    }
    for (const blk of parsed.blockers) {
      const ring = typeof blk.ring === 'string' ? blk.ring : ''
      if (ring !== '1' && ring !== '1-2' && ring !== '2' && ring !== '4') continue
      const srcIds = Array.isArray(blk.source_ids)
        ? blk.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const bleed = srcIds.filter((s) => s.startsWith('src-p7'))
      if (bleed.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'blockers',
          location: `${loaded.blockers.filePath}#${String(blk.id ?? '?')}`,
          message: `Pass 4bd blocker ring-isolation violation: ring "${ring}" blocker "${String(blk.id ?? '?')}" contains src-p7* bleed ${JSON.stringify(bleed)}`
        })
      }
    }
  }

  // Guard 4 & Guard 5: Universal src-p7* (incl. src-p7w1-*) provenance + honest-null bounds
  const p4bdP7Sources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p7')
  )
  if (p4bdP7Sources.length > 0) {
    const p4bdUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bdUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bdUrlOwners.set(url, arr)
    }

    for (const row of p4bdP7Sources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bdUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bd Phase 7 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bd Phase 7 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bd Phase 7 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const p4bdValidMode =
        row.storage_mode === 'structured_digest_only' ||
        (row.storage_mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(String(row.license_spdx ?? '')))
      if (!p4bdValidMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bd Phase 7 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot" (got "${String(row.storage_mode)}" with license "${String(row.license_spdx ?? '')}")`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bd Phase 7 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bd Phase 7 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }

      if (p4bdP7Sources.length >= 90) {
        if (row.content_sha256 === null && !p4bdAllowedNullShaIds.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bd Phase 7 honest-null SHA violation: non-whitelisted source "${sid}" has content_sha256 = null`
          })
        }
        if (
          row.source_kind === 'paper' &&
          (row.citation_count === null || row.citation_count === undefined) &&
          !p4bdAllowedNullCitPaperIds.has(sid)
        ) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bd Phase 7 honest-null citation violation: non-whitelisted paper "${sid}" has citation_count = null`
          })
        }
      }
    }
  }

  // Pass 4be: Ring 3C P8.01 modular biological neural subsystems, neurobiological precision,
  // anti-pop-science guardrails, src-p801-* provenance, dossier & Paper X Finding #89 lock.
  const p4beSubsystems = parsed.brain_subsystems
  if (p4beSubsystems.length > 0) {
    // Guard 1: Taxonomy completeness
    if (p4beSubsystems.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4be Ring 3C taxonomy violation: expected >= 12 brain_subsystems rows, got ${p4beSubsystems.length}`
      })
    }
    const reqModalities = [
      'vision_object_face',
      'vision_intuitive_physics',
      'auditory_spatial_acoustic',
      'somatosensory_proprioception',
      'vestibular_balance',
      'chemosensory_taste_smell',
      'affective_threat_salience',
      'spoken_language_production_comprehension',
      'written_text_recycled_vwfa',
      'inner_speech_verbal_thought',
      'nonverbal_spatial_conceptual_thought'
    ] as const
    const reqBuckets = [
      'ancient_vertebrate_500myr',
      'mammalian_200myr',
      'primate_60myr',
      'hominid_2myr_300kyr',
      'cultural_self_evolution_lt10kyr'
    ] as const
    const reqSplits = [
      'predominantly_genomic_wiring',
      'genomic_scaffold_rapid_calibration',
      'gene_culture_coevolution',
      'cultural_neuronal_recycling'
    ] as const
    const reqPolarities = ['human_dominant', 'mixed_transitional', 'silicon_dominant'] as const

    const seenMods = new Set(p4beSubsystems.map((r) => String(r.modality_domain ?? '')))
    const seenBuckets = new Set(p4beSubsystems.map((r) => String(r.evolutionary_origin_bucket ?? '')))
    const seenSplits = new Set(p4beSubsystems.map((r) => String(r.genomic_prior_vs_lifetime_learning ?? '')))
    const seenPols = new Set(p4beSubsystems.map((r) => String(r.moravec_advantage_polarity ?? '')))

    for (const m of reqModalities) {
      if (!seenMods.has(m)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loaded.brain_subsystems.filePath,
          message: `Pass 4be Ring 3C modality coverage violation: missing modality_domain "${m}"`
        })
      }
    }
    for (const b of reqBuckets) {
      if (!seenBuckets.has(b)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loaded.brain_subsystems.filePath,
          message: `Pass 4be Ring 3C bucket coverage violation: missing evolutionary_origin_bucket "${b}"`
        })
      }
    }
    for (const s of reqSplits) {
      if (!seenSplits.has(s)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loaded.brain_subsystems.filePath,
          message: `Pass 4be Ring 3C genomic-split coverage violation: missing genomic_prior_vs_lifetime_learning "${s}"`
        })
      }
    }
    for (const p of reqPolarities) {
      if (!seenPols.has(p)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loaded.brain_subsystems.filePath,
          message: `Pass 4be Ring 3C polarity coverage violation: missing moravec_advantage_polarity "${p}"`
        })
      }
    }

    // Guard 2 & Guard 3: Onset uncertainty/bucket bounds, anti-pop-science ban, basis separation
    const p4bePopMythRe =
      /left[- ]brain\s*\/\s*right[- ]brain|\btriune brain\b|\breptilian brain\b|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4beInBucket = (bucket: string, mid: number): boolean => {
      switch (bucket) {
        case 'ancient_vertebrate_500myr':
          return mid >= 3e8
        case 'mammalian_200myr':
          return mid >= 1e8 && mid < 3e8
        case 'primate_60myr':
          return mid >= 2e7 && mid < 1e8
        case 'hominid_2myr_300kyr':
          return mid >= 1e5 && mid < 2e6
        case 'cultural_self_evolution_lt10kyr':
          return mid < 1e4
        default:
          return false
      }
    }
    let p4beMetabolicNulls = 0
    for (const row of p4beSubsystems) {
      const id = String(row.id ?? '?')
      const loc = `${loaded.brain_subsystems.filePath}#${id}`
      const low = Number(row.evolutionary_onset_years_ago_low)
      const mid = Number(row.evolutionary_onset_years_ago_mid)
      const high = Number(row.evolutionary_onset_years_ago_high)
      const bucket = String(row.evolutionary_origin_bucket ?? '')

      if (!(Number.isFinite(low) && Number.isFinite(high) && low < high)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loc,
          message: `Pass 4be onset uncertainty violation: "${id}" requires non-zero interval low < high (got ${low}..${high})`
        })
      }
      if (!Number.isFinite(mid) || !p4beInBucket(bucket, mid)) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loc,
          message: `Pass 4be bucket-onset mismatch: "${id}" mid=${mid} outside envelope for "${bucket}"`
        })
      }
      const notes =
        typeof row.plasticity_and_counter_evidence_notes === 'string'
          ? row.plasticity_and_counter_evidence_notes.trim()
          : ''
      if (notes.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loc,
          message: `Pass 4be counter-evidence length violation: "${id}" plasticity_and_counter_evidence_notes must be >= 80 chars (got ${notes.length})`
        })
      }
      for (const field of [
        'name',
        'neuroanatomical_region',
        'closest_ai_architectural_analog',
        'plasticity_and_counter_evidence_notes'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bePopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: `${loc}.${field}`,
            message: `Pass 4be anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
      const bw = row.effective_bandwidth_bits_per_sec_est
      if (typeof bw === 'number' && bw > 1000) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: `${loc}.effective_bandwidth_bits_per_sec_est`,
          message: `Pass 4be bandwidth basis violation: behavioral/cortical output bandwidth ${bw} bits/s exceeds 1,000 bits/s cap (peripheral nerve splicing forbidden)`
        })
      }
      const latLow = row.processing_latency_ms_low
      const latHigh = row.processing_latency_ms_high
      if (
        typeof latLow !== 'number' ||
        typeof latHigh !== 'number' ||
        !Number.isFinite(latLow) ||
        !Number.isFinite(latHigh) ||
        latLow <= 0 ||
        latLow > latHigh
      ) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: loc,
          message: `Pass 4be latency bounds violation: "${id}" requires finite positive ordered processing_latency_ms_low <= processing_latency_ms_high (got ${String(latLow)}..${String(latHigh)})`
        })
      }
      const power = row.metabolic_power_share_pct_est
      if (power === null || power === undefined) {
        p4beMetabolicNulls += 1
      } else if (typeof power !== 'number' || !Number.isFinite(power) || power <= 0 || power > 100) {
        errors.push({
          pass: 'policy',
          table: 'brain_subsystems',
          location: `${loc}.metabolic_power_share_pct_est`,
          message: `Pass 4be metabolic power violation: "${id}" non-null metabolic_power_share_pct_est must satisfy 0 < power <= 100 (got ${String(power)})`
        })
      }
    }
    if (p4beMetabolicNulls < 3) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4be non-additive metabolic violation: requires >= 3 null metabolic_power_share_pct_est rows (got ${p4beMetabolicNulls}; fabricated 100% partitions forbidden)`
      })
    }
  }

  // Guard 4: src-p801-* provenance, zero-dup URL, zero-synthetic SHA & zero-unreferenced lock
  const p4beSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p801-')
  )
  if (p4beSources.length > 0) {
    if (p4beSources.length < 36) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4be P8.01 source count violation: expected >= 36 src-p801-* rows, got ${p4beSources.length}`
      })
    }
    const p4beUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4beUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4beUrlOwners.set(url, arr)
    }
    const p4beCitedIds = new Set<string>()
    for (const row of p4beSubsystems) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4beCitedIds.add(sid)
        }
      }
    }
    for (const row of p4beSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4beUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4be P8.01 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4be P8.01 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4be P8.01 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4be P8.01 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4be P8.01 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4beCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4be zero-unreferenced src-p801-* linkage violation: "${sid}" is not cited by any brain_subsystems row`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4be P8.01 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4be P8.01 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }
  }

  // Guard 5: P8.01 monograph dossier & Paper X Finding #89 lock
  const p4beFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.01')
  if (p4beFindings.length > 0) {
    const p4beDossierRel = 'content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md'
    const p4beDossierAbs = join(rootDir, p4beDossierRel)
    if (!existsSync(p4beDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4beDossierRel,
        message: `Pass 4be P8.01 dossier lock violation: missing "${p4beDossierRel}"`
      })
    } else {
      const text = readFileSync(p4beDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4beDossierRel,
          message: `Pass 4be P8.01 dossier size violation: "${p4beDossierRel}" is under 2,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4beDossierRel,
          message: `Pass 4be P8.01 dossier portability violation: local file:// URI found in "${p4beDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4beDossierRel,
          message: `Pass 4be P8.01 dossier encoding violation: U+FFFD found in "${p4beDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4beDossierRel,
            message: `Pass 4be P8.01 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4beDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4beDossierRel,
          message: `Pass 4be P8.01 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4beDossierRel}"`
        })
      }
    }

    for (const row of p4beFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4be P8.01 Paper X finding violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
      const nonP801 = srcIds.filter((s) => !s.startsWith('src-p801-'))
      if (nonP801.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4be P8.01 source-isolation violation: finding cites non-src-p801-* source(s) ${JSON.stringify(nonP801)}`
        })
      }
    }
  }

  // Pass 4bf: Ring 3C P8.02 Human Biological I/O vs. Frontier AI Symbolic Bandwidth Guardrails
  const p4bfRows = parsed.human_ai_bandwidth
  if (p4bfRows.length > 0) {
    // Guard 1: 29+ row minimum, 10 P8.02 channel categories & 5 non-RCT metric units
    const reqP802Categories = [
      'visual_classification',
      'auditory_comprehension',
      'speech_production',
      'silent_reading',
      'inner_speech',
      'conscious_throughput',
      'raw_sensory_input',
      'proprioceptive_motor_control',
      'llm_text_generation',
      'llm_context_ingestion'
    ]
    const reqP802Units = ['wpm', 'bits_per_sec', 'ms', 'watts', 'pct_accuracy']
    if (p4bfRows.length < 29) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bf P8.02 row count violation: expected >= 29 human_ai_bandwidth rows, got ${p4bfRows.length}`
      })
    }
    const seenCats = new Set(p4bfRows.map((r) => String(r.channel_category ?? '')))
    const seenUnits = new Set(p4bfRows.map((r) => String(r.human_metric_unit ?? '')))
    for (const c of reqP802Categories) {
      if (!seenCats.has(c)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loaded.human_ai_bandwidth.filePath,
          message: `Pass 4bf P8.02 category coverage violation: missing channel_category "${c}"`
        })
      }
    }
    for (const u of reqP802Units) {
      if (!seenUnits.has(u)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loaded.human_ai_bandwidth.filePath,
          message: `Pass 4bf P8.02 unit coverage violation: missing human_metric_unit "${u}"`
        })
      }
    }

    // Guard 2, 3, 4: Unit parity, ratio formula direction, union model FK, anti-pop-science & human-only floor
    const p4bfPopMythRe =
      /left[- ]brain\s*\/\s*right[- ]brain|\btriune brain\b|\breptilian brain\b|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bfAllModelIds = new Set<string>()
    for (const m of parsed.models) {
      if (typeof m.id === 'string') p4bfAllModelIds.add(m.id)
    }
    for (const m of parsed.models_tier2) {
      if (typeof m.id === 'string') p4bfAllModelIds.add(m.id)
    }
    let p4bfPairedCount = 0
    let p4bfHumanOnlyCount = 0
    for (const row of p4bfRows) {
      const obsId = String(row.obs_id ?? '?')
      const loc = `${loaded.human_ai_bandwidth.filePath}#${obsId}`
      const humanVal = Number(row.human_metric_value)
      const humanUnit = String(row.human_metric_unit ?? '')
      const channelCat = String(row.channel_category ?? '')
      const ciLow = row.human_ci_or_range_low
      const ciHigh = row.human_ci_or_range_high
      const aiModelId = row.ai_comparator_model_id
      const aiVal = row.ai_metric_value
      const aiUnit = row.ai_metric_unit
      const ratio = row.silicon_to_human_ratio

      const aiModelNull = aiModelId === null || aiModelId === undefined
      const aiValsNull = aiVal === null || aiVal === undefined
      const aiUnitNull = aiUnit === null || aiUnit === undefined
      const ratioNull = ratio === null || ratio === undefined
      if (!(aiModelNull === aiValsNull && aiValsNull === aiUnitNull && aiUnitNull === ratioNull)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loc,
          message: `Pass 4bf partial-null violation: "${obsId}" must populate or null all 4 of (ai_comparator_model_id, ai_metric_value, ai_metric_unit, silicon_to_human_ratio)`
        })
      }
      if (aiValsNull) {
        p4bfHumanOnlyCount += 1
        if (aiModelId !== null && aiModelId !== undefined && !p4bfAllModelIds.has(String(aiModelId))) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.ai_comparator_model_id`,
            message: `Pass 4bf unknown model FK violation: "${String(aiModelId)}" not found in models union models_tier2`
          })
        }
      } else {
        p4bfPairedCount += 1
        if (typeof aiModelId !== 'string' || !p4bfAllModelIds.has(aiModelId)) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.ai_comparator_model_id`,
            message: `Pass 4bf unknown model FK violation: paired row "${obsId}" comparator "${String(aiModelId ?? 'null')}" not found in models union models_tier2`
          })
        }
        const pairedValuesPositive =
          Number.isFinite(humanVal) && humanVal > 0 && typeof aiVal === 'number' && Number.isFinite(aiVal) && aiVal > 0
        if (channelCat !== 'cognitive_prosthetic_rct' && !pairedValuesPositive) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: loc,
            message: `Pass 4bf paired non-positive value violation: "${obsId}" requires positive finite human_metric_value (${String(row.human_metric_value)}) and ai_metric_value (${String(aiVal)})`
          })
        }
        if (String(aiUnit) !== humanUnit) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.ai_metric_unit`,
            message: `Pass 4bf unit mismatch violation: "${obsId}" pairs human_metric_unit="${humanUnit}" with ai_metric_unit="${String(aiUnit)}"`
          })
        } else if (pairedValuesPositive && typeof ratio === 'number' && Number.isFinite(ratio)) {
          const expected = humanUnit === 'ms' ? humanVal / aiVal : aiVal / humanVal
          const relErr = Math.abs(ratio - expected) / expected
          if (relErr > 0.02) {
            errors.push({
              pass: 'policy',
              table: 'human_ai_bandwidth',
              location: `${loc}.silicon_to_human_ratio`,
              message: `Pass 4bf ratio direction/formula violation: "${obsId}" (${humanUnit}) has ratio=${ratio}, expected=${expected.toFixed(4)} (${humanUnit === 'ms' ? 'human/ai' : 'ai/human'}, relErr=${(relErr * 100).toFixed(2)}% > 2%)`
            })
          }
        }
      }

      const ciLowNull = ciLow === null || ciLow === undefined
      const ciHighNull = ciHigh === null || ciHigh === undefined
      if (ciLowNull !== ciHighNull) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loc,
          message: `Pass 4bf partial CI violation: "${obsId}" must populate or null both human_ci_or_range_low (${String(ciLow ?? 'null')}) and human_ci_or_range_high (${String(ciHigh ?? 'null')})`
        })
      } else if (
        typeof ciLow === 'number' &&
        typeof ciHigh === 'number' &&
        Number.isFinite(ciLow) &&
        Number.isFinite(ciHigh) &&
        Number.isFinite(humanVal) &&
        (humanVal < ciLow || humanVal > ciHigh)
      ) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loc,
          message: `Pass 4bf CI containment violation: "${obsId}" human_metric_value (${humanVal}) lies outside [${ciLow}, ${ciHigh}]`
        })
      }

      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bf counter-evidence length violation: "${obsId}" counter_evidence_and_limits must be >= 80 chars (got ${counterEv.length})`
        })
      }
      for (const field of [
        'task_or_channel_name',
        'population_or_phenomenon_notes',
        'counter_evidence_and_limits'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bfPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.${field}`,
            message: `Pass 4bf anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
    }
    if (p4bfPairedCount < 1) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: 'Pass 4bf P8.02 violation: requires >= 1 silicon-paired human_ai_bandwidth row'
      })
    }
    if (p4bfHumanOnlyCount < 10) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bf P8.02 human-only baseline violation: requires >= 10 honest null silicon rows (got ${p4bfHumanOnlyCount})`
      })
    }
  }

  // Guard 5: src-p802-* provenance, zero-dup URL, zero-synthetic SHA & zero-unreferenced lock
  const p4bfSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p802-')
  )
  if (p4bfSources.length > 0) {
    if (p4bfSources.length < 30) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bf P8.02 source count violation: expected >= 30 src-p802-* rows, got ${p4bfSources.length}`
      })
    }
    const p4bfUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bfUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bfUrlOwners.set(url, arr)
    }
    const p4bfCitedIds = new Set<string>()
    for (const row of p4bfRows) {
      if (typeof row.source_id === 'string') p4bfCitedIds.add(row.source_id)
      if (typeof row.independent_source_id === 'string') p4bfCitedIds.add(row.independent_source_id)
    }
    for (const row of p4bfSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bfUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bf P8.02 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bf P8.02 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bf P8.02 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 === 'string') {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bf P8.02 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bf P8.02 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4bfCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bf zero-unreferenced src-p802-* linkage violation: "${sid}" is not cited by any human_ai_bandwidth row`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bf P8.02 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bf P8.02 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }
  }

  // Guard 6: P8.02 monograph dossier & Paper X Finding #90 lock
  const p4bfFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.02')
  if (p4bfRows.length > 0 && p4bfFindings.length === 0) {
    errors.push({
      pass: 'policy',
      table: 'synthesis_findings',
      location: loaded.synthesis_findings.filePath,
      message: 'Pass 4bf P8.02 Paper X finding violation: missing synthesis_findings entry with step_id="P8.02"'
    })
  }
  if (p4bfFindings.length > 0) {
    const p4bfDossierRel = 'content/cognition/human-ai-bandwidth-benchmarks.md'
    const p4bfDossierAbs = join(rootDir, p4bfDossierRel)
    if (!existsSync(p4bfDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bfDossierRel,
        message: `Pass 4bf P8.02 dossier lock violation: missing "${p4bfDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bfDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 2500) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bfDossierRel,
          message: `Pass 4bf P8.02 dossier size violation: "${p4bfDossierRel}" is under 2,500 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bfDossierRel,
          message: `Pass 4bf P8.02 dossier portability violation: local file:// URI found in "${p4bfDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bfDossierRel,
          message: `Pass 4bf P8.02 dossier encoding violation: U+FFFD found in "${p4bfDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bfDossierRel,
            message: `Pass 4bf P8.02 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bfDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bfDossierRel,
          message: `Pass 4bf P8.02 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4bfDossierRel}"`
        })
      }
    }

    for (const row of p4bfFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4bf P8.02 Paper X finding violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
      const nonP802 = srcIds.filter((s) => !s.startsWith('src-p802-'))
      if (nonP802.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bf P8.02 source-isolation violation: finding cites non-src-p802-* source(s) ${JSON.stringify(nonP802)}`
        })
      }
    }
  }

  // Pass 4bg: Ring 3C P8.03 Genomic Bottleneck, Neuronal Recycling & Cortical Plasticity Guardrails
  const p4bgSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p803-')
  )
  const p4bgFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.03')
  if (p4bgSources.length > 0 || p4bgFindings.length > 0) {
    // Guard 1: 40+ src-p803-* provenance, uniqueness, lowercase 64-hex SHA-256 & zero-unreferenced lock
    if (p4bgSources.length < 40) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bg P8.03 source count violation: expected >= 40 src-p803-* rows, got ${p4bgSources.length}`
      })
    }
    const p4bgUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bgUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bgUrlOwners.set(url, arr)
    }
    const p4bgCitedIds = new Set<string>()
    for (const row of p4bgFindings) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4bgCitedIds.add(sid)
        }
      }
    }
    const p4bgLowerHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4bgSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bgUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg P8.03 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bg P8.03 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg P8.03 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bgLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg P8.03 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bg P8.03 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bg P8.03 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4bgCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg zero-unreferenced src-p803-* linkage violation: "${sid}" is not cited by any P8.03 synthesis_findings row`
        })
      }

      // Guard 5: Post-Wave-2 storage_mode, permissive snapshot allowlist & non-empty local_path lock
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg P8.03 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bg P8.03 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }

    // Guard 2: Paper X Finding #91 (P8.03) isolation, falsified_myth completeness & anti-pop-science lock
    const p4bgPopMythRe =
      /left[- ]brain\s*\/\s*right[- ]brain|\btriune brain\b|\breptilian brain\b|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    if (p4bgFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bg P8.03 Paper X finding violation: missing synthesis_findings entry with step_id="P8.03"'
      })
    } else if (!p4bgFindings.some((r) => r.finding_kind === 'falsified_myth')) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message:
          'Pass 4bg P8.03 Paper X finding violation: requires at least one synthesis_findings row with finding_kind="falsified_myth"'
      })
    }
    for (const row of p4bgFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP803 = srcIds.filter((s) => !s.startsWith('src-p803-'))
      if (nonP803.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bg P8.03 source-isolation violation: finding cites non-src-p803-* source(s) ${JSON.stringify(nonP803)}`
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bg P8.03 baseline_or_prior_refuted violation: requires >= 20 non-null chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bg P8.03 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bg P8.03 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bgPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bg anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
    }

    // Guard 3: Monograph dossier existence, size, encoding, hygiene & structural anchors
    const p4bgDossierRel = 'content/cognition/genomic-bottleneck-and-neuronal-recycling.md'
    const p4bgDossierAbs = join(rootDir, p4bgDossierRel)
    if (!existsSync(p4bgDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bgDossierRel,
        message: `Pass 4bg P8.03 dossier lock violation: missing "${p4bgDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bgDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bgDossierRel,
          message: `Pass 4bg P8.03 dossier size violation: "${p4bgDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bgDossierRel,
          message: `Pass 4bg P8.03 dossier portability violation: local file:// URI found in "${p4bgDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bgDossierRel,
          message: `Pass 4bg P8.03 dossier encoding violation: U+FFFD found in "${p4bgDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bgDossierRel,
            message: `Pass 4bg P8.03 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bgDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bgDossierRel,
          message: `Pass 4bg P8.03 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4bgDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of ['Genomic Bottleneck', 'Neuronal Recycling', 'Counter-Evidence', 'Falsification']) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bgDossierRel,
            message: `Pass 4bg P8.03 dossier anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 4: Prerequisite non-regression guard
    if (parsed.brain_subsystems.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4bg P8.03 prerequisite non-regression violation: expected >= 12 brain_subsystems rows, got ${parsed.brain_subsystems.length}`
      })
    }
    if (parsed.human_ai_bandwidth.length < 29) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bg P8.03 prerequisite non-regression violation: expected >= 29 human_ai_bandwidth rows, got ${parsed.human_ai_bandwidth.length}`
      })
    }
  }

  // Pass 4bh: Ring 3C P8.04 Cognitive Prosthetics (Extended Mind vs. Offloading, Automation Bias & Atrophy) Guardrails
  const p4bhRctRows = parsed.human_ai_bandwidth.filter((r) => r.channel_category === 'cognitive_prosthetic_rct')
  const p4bhSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p804-')
  )
  const p4bhFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.04')
  const p4bhQuarantinedSet = new Set([
    'src-p804-kosmyna-2025',
    'src-p804-kosmyna-comment-2026',
    'src-p804-gerlich-eoc-2026',
    'src-p804-wang-fan-retraction-2026'
  ])
  const p4bhPopMythRe =
    /left[- ]brain\s*\/\s*right[- ]brain|\btriune brain\b|\breptilian brain\b|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
  if (p4bhRctRows.length > 0 || p4bhSources.length > 0 || p4bhFindings.length > 0) {
    // Guard 1: Complete 11/11 categories, 6/6 units, signed effect_pct invariants & balanced polarity (>=6+ / >=6-)
    const reqP804Categories = [
      'visual_classification',
      'auditory_comprehension',
      'speech_production',
      'silent_reading',
      'inner_speech',
      'conscious_throughput',
      'raw_sensory_input',
      'proprioceptive_motor_control',
      'llm_text_generation',
      'llm_context_ingestion',
      'cognitive_prosthetic_rct'
    ]
    const reqP804Units = ['wpm', 'bits_per_sec', 'ms', 'watts', 'pct_accuracy', 'effect_pct']
    if (parsed.human_ai_bandwidth.length < 47) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bh P8.04 row count violation: expected >= 47 human_ai_bandwidth rows, got ${parsed.human_ai_bandwidth.length}`
      })
    }
    if (p4bhRctRows.length < 18) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bh P8.04 RCT count violation: expected >= 18 cognitive_prosthetic_rct rows, got ${p4bhRctRows.length}`
      })
    }
    const seenCats = new Set(parsed.human_ai_bandwidth.map((r) => String(r.channel_category ?? '')))
    const seenUnits = new Set(parsed.human_ai_bandwidth.map((r) => String(r.human_metric_unit ?? '')))
    for (const c of reqP804Categories) {
      if (!seenCats.has(c)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loaded.human_ai_bandwidth.filePath,
          message: `Pass 4bh P8.04 category coverage violation: missing channel_category "${c}"`
        })
      }
    }
    for (const u of reqP804Units) {
      if (!seenUnits.has(u)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loaded.human_ai_bandwidth.filePath,
          message: `Pass 4bh P8.04 unit coverage violation: missing human_metric_unit "${u}"`
        })
      }
    }

    let p4bhPositiveCount = 0
    let p4bhNegativeCount = 0
    for (const row of parsed.human_ai_bandwidth) {
      const obsId = String(row.obs_id ?? '?')
      const loc = `${loaded.human_ai_bandwidth.filePath}#${obsId}`
      const isRct = row.channel_category === 'cognitive_prosthetic_rct'
      const unit = String(row.human_metric_unit ?? '')

      // Guard 2a: Mechanical quarantine ban across all human_ai_bandwidth rows
      for (const field of ['source_id', 'independent_source_id'] as const) {
        const sid = typeof row[field] === 'string' ? row[field] : null
        if (sid && p4bhQuarantinedSet.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.${field}`,
            message: `Pass 4bh P8.04 quarantine violation: quarantined QC source "${sid}" is banned from human_ai_bandwidth`
          })
        }
      }

      if (!isRct && unit === 'effect_pct') {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.human_metric_unit`,
          message: `Pass 4bh P8.04 unit isolation violation: non-RCT row "${obsId}" cannot use human_metric_unit="effect_pct"`
        })
      }
      if (!isRct) continue

      const val = Number(row.human_metric_value)
      if (val > 0) p4bhPositiveCount += 1
      if (val < 0) p4bhNegativeCount += 1
      if (unit !== 'effect_pct') {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.human_metric_unit`,
          message: `Pass 4bh P8.04 RCT unit violation: "${obsId}" requires human_metric_unit="effect_pct" (got "${unit}")`
        })
      }
      if (row.ai_comparator_model_id !== null && row.ai_comparator_model_id !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.ai_comparator_model_id`,
          message: `Pass 4bh P8.04 RCT silicon-field violation: "${obsId}" must keep ai_comparator_model_id=null`
        })
      }
      if (
        (row.ai_metric_value !== null && row.ai_metric_value !== undefined) ||
        (row.ai_metric_unit !== null && row.ai_metric_unit !== undefined) ||
        (row.silicon_to_human_ratio !== null && row.silicon_to_human_ratio !== undefined)
      ) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: loc,
          message: `Pass 4bh P8.04 RCT silicon-field violation: "${obsId}" must keep ai_metric_value, ai_metric_unit, and silicon_to_human_ratio null`
        })
      }
      if (!Number.isFinite(val) || Math.abs(val) > 300) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.human_metric_value`,
          message: `Pass 4bh P8.04 RCT magnitude violation: "${obsId}" effect_pct=${val} exceeds |300%| bound`
        })
      }
      const ciLow = row.human_ci_or_range_low
      const ciHigh = row.human_ci_or_range_high
      if (typeof ciLow === 'number' && typeof ciHigh === 'number' && (val < ciLow || val > ciHigh)) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.human_metric_value`,
          message: `Pass 4bh P8.04 CI containment violation: "${obsId}" value=${val} falls outside [${ciLow}, ${ciHigh}]`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 100) {
        errors.push({
          pass: 'policy',
          table: 'human_ai_bandwidth',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bh P8.04 counter-evidence length violation: "${obsId}" requires >= 100 chars (got ${counterEv.length})`
        })
      }
      for (const field of [
        'task_or_channel_name',
        'population_or_phenomenon_notes',
        'counter_evidence_and_limits'
      ] as const) {
        const text = typeof row[field] === 'string' ? row[field] : ''
        if (p4bhPopMythRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loc}.${field}`,
            message: `Pass 4bh anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
    }
    if (p4bhPositiveCount < 6 || p4bhNegativeCount < 6) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bh P8.04 polarity balance violation: requires >= 6 positive and >= 6 negative cognitive_prosthetic_rct rows (got ${p4bhPositiveCount} positive, ${p4bhNegativeCount} negative)`
      })
    }

    // Guard 3: src-p804-* provenance, zero-dup URL, lowercase 64-hex SHA, zero synthetic/repeated SHA & 100% linkage
    if (p4bhSources.length < 48) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bh P8.04 source count violation: expected >= 48 src-p804-* rows, got ${p4bhSources.length}`
      })
    }
    const p4bhUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bhUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bhUrlOwners.set(url, arr)
    }
    const p4bhCitedIds = new Set<string>()
    for (const row of parsed.human_ai_bandwidth) {
      if (typeof row.source_id === 'string') p4bhCitedIds.add(row.source_id)
      if (typeof row.independent_source_id === 'string') p4bhCitedIds.add(row.independent_source_id)
    }
    for (const row of p4bhFindings) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4bhCitedIds.add(sid)
        }
      }
    }
    const p4bhLowerHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4bhSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bhUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh P8.04 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bh P8.04 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh P8.04 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bhLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh P8.04 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bh P8.04 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bh P8.04 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4bhCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh zero-unreferenced src-p804-* linkage violation: "${sid}" is not cited by any human_ai_bandwidth or P8.04 synthesis_findings row`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh P8.04 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bh P8.04 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }

    // Guard 4: Paper X Finding #92 (P8.04) isolation, completeness & anti-pop-science lock
    if (p4bhFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bh P8.04 Paper X finding violation: missing synthesis_findings entry with step_id="P8.04"'
      })
    }
    for (const row of p4bhFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP804 = srcIds.filter((s) => !s.startsWith('src-p804-'))
      if (nonP804.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bh P8.04 source-isolation violation: finding cites non-src-p804-* source(s) ${JSON.stringify(nonP804)}`
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bh P8.04 baseline_or_prior_refuted violation: requires >= 20 non-null chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bh P8.04 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bh P8.04 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bhPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bh anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
    }

    // Guard 5: Monograph existence, size, encoding, hygiene & required section anchors
    const p4bhDossierRel = 'content/cognition/cognitive-prosthetics-synergy-vs-atrophy.md'
    const p4bhDossierAbs = join(rootDir, p4bhDossierRel)
    if (!existsSync(p4bhDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bhDossierRel,
        message: `Pass 4bh P8.04 dossier lock violation: missing "${p4bhDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bhDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bhDossierRel,
          message: `Pass 4bh P8.04 dossier size violation: "${p4bhDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bhDossierRel,
          message: `Pass 4bh P8.04 dossier portability violation: local file:// URI found in "${p4bhDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bhDossierRel,
          message: `Pass 4bh P8.04 dossier encoding violation: U+FFFD found in "${p4bhDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bhDossierRel,
            message: `Pass 4bh P8.04 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bhDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bhDossierRel,
          message: `Pass 4bh P8.04 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4bhDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'Extended Mind',
        'Automation Bias',
        'Apprenticeship Cliff',
        'Quarantine',
        'Counter-Evidence',
        'Falsification'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bhDossierRel,
            message: `Pass 4bh P8.04 dossier anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 6: Prerequisite non-regression lock
    if (parsed.brain_subsystems.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4bh P8.04 prerequisite non-regression violation: expected >= 12 brain_subsystems rows, got ${parsed.brain_subsystems.length}`
      })
    }
    const nonRctBwCount = parsed.human_ai_bandwidth.filter(
      (r) => r.channel_category !== 'cognitive_prosthetic_rct'
    ).length
    if (nonRctBwCount < 29) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bh P8.04 prerequisite non-regression violation: expected >= 29 non-RCT human_ai_bandwidth rows, got ${nonRctBwCount}`
      })
    }
    if (parsed.real_world_rcts.length < 71) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loaded.real_world_rcts.filePath,
        message: `Pass 4bh P8.04 prerequisite non-regression violation: expected >= 71 real_world_rcts rows, got ${parsed.real_world_rcts.length}`
      })
    }
  }

  // Pass 4bi: Ring 3C P8.05 Evolutionary-Recency Inverse-Moravec Law Provenance, Isolation, Monograph & Cross-Ring Continuity
  const p4biSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p805-')
  )
  const p4biFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.05')
  if (p4biSources.length > 0 || p4biFindings.length > 0) {
    // Guard 1: src-p805-* provenance, zero-dup URL, non-bare-root, lowercase 64-hex SHA, zero synthetic/repeated SHA & backward-safe storage_mode
    if (p4biSources.length < 32) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bi P8.05 source count violation: expected >= 32 src-p805-* rows, got ${p4biSources.length}`
      })
    }
    const p4biUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4biUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4biUrlOwners.set(url, arr)
    }
    const p4biCitedIds = new Set<string>()
    for (const row of p4biFindings) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4biCitedIds.add(sid)
        }
      }
    }
    const p4biLowerHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4biSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4biUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi P8.05 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bi P8.05 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi P8.05 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4biLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi P8.05 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bi P8.05 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bi P8.05 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      // Guard 2: Zero-unreferenced src-p805-* linkage lock
      if (!p4biCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi zero-unreferenced src-p805-* linkage violation: "${sid}" is not cited by any P8.05 synthesis_findings row`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi P8.05 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bi P8.05 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }

    // Guard 3: Paper X Finding #93 (P8.05) isolation, cross-ring span, completeness & hygiene lock
    if (p4biFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bi P8.05 Paper X finding violation: missing synthesis_findings entry with step_id="P8.05"'
      })
    }
    for (const row of p4biFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP805 = srcIds.filter((s) => !s.startsWith('src-p805-'))
      if (nonP805.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bi P8.05 source-isolation violation: finding cites non-src-p805-* source(s) ${JSON.stringify(nonP805)}`
        })
      }
      const rings = Array.isArray(row.rings) ? row.rings.filter((v): v is string => typeof v === 'string') : []
      if (!rings.includes('3C') || new Set(rings).size < 3) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.rings`,
          message: `Pass 4bi P8.05 cross-ring span violation: rings must include "3C" and >= 2 other distinct rings (got [${rings.join(', ')}])`
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bi P8.05 baseline_or_prior_refuted violation: requires >= 20 non-null chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bi P8.05 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bi P8.05 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bhPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bi anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bi bash-dollar hygiene violation: corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }

    // Guard 4: Monograph disk existence, size, encoding, hygiene & required section anchors
    const p4biDossierRel = 'content/cognition/evolutionary-recency-inverse-moravec-law.md'
    const p4biDossierAbs = join(rootDir, p4biDossierRel)
    if (!existsSync(p4biDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4biDossierRel,
        message: `Pass 4bi P8.05 monograph lock violation: missing "${p4biDossierRel}"`
      })
    } else {
      const text = readFileSync(p4biDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4biDossierRel,
          message: `Pass 4bi P8.05 monograph size violation: "${p4biDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4biDossierRel,
          message: `Pass 4bi P8.05 monograph portability violation: local file:// URI found in "${p4biDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4biDossierRel,
          message: `Pass 4bi P8.05 monograph encoding violation: U+FFFD found in "${p4biDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4biDossierRel,
            message: `Pass 4bi P8.05 monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4biDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4biDossierRel,
          message: `Pass 4bi P8.05 monograph hygiene violation: bash-$-corrupted magnitude token in "${p4biDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'Inverse-Moravec',
        'Exact Permutation',
        'Biological',
        'VLA',
        'Verification-Rate',
        'Counter-Evidence',
        'Falsification'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4biDossierRel,
            message: `Pass 4bi P8.05 monograph anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 5: Ring 3C & Cross-Ring Prerequisite Continuity
    if (parsed.brain_subsystems.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4bi P8.05 prerequisite non-regression violation: expected >= 12 brain_subsystems rows, got ${parsed.brain_subsystems.length}`
      })
    }
    if (parsed.human_ai_bandwidth.length < 47) {
      errors.push({
        pass: 'policy',
        table: 'human_ai_bandwidth',
        location: loaded.human_ai_bandwidth.filePath,
        message: `Pass 4bi P8.05 prerequisite non-regression violation: expected >= 47 human_ai_bandwidth rows, got ${parsed.human_ai_bandwidth.length}`
      })
    }
    if (parsed.embodied_models.length < 27) {
      errors.push({
        pass: 'policy',
        table: 'embodied_models',
        location: loaded.embodied_models.filePath,
        message: `Pass 4bi P8.05 prerequisite non-regression violation: expected >= 27 embodied_models rows, got ${parsed.embodied_models.length}`
      })
    }
    if (parsed.robot_platforms.length < 15) {
      errors.push({
        pass: 'policy',
        table: 'robot_platforms',
        location: loaded.robot_platforms.filePath,
        message: `Pass 4bi P8.05 prerequisite non-regression violation: expected >= 15 robot_platforms rows, got ${parsed.robot_platforms.length}`
      })
    }
    if (parsed.real_world_rcts.length < 71) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loaded.real_world_rcts.filePath,
        message: `Pass 4bi P8.05 prerequisite non-regression violation: expected >= 71 real_world_rcts rows, got ${parsed.real_world_rcts.length}`
      })
    }

    // Guard 6: Non-Mutation Registry Guard
    if (parsed.cross_ring_mechanisms.length < 8) {
      errors.push({
        pass: 'policy',
        table: 'cross_ring_mechanisms',
        location: loaded.cross_ring_mechanisms.filePath,
        message: `Pass 4bi P8.05 non-mutation guard violation: expected >= 8 cross_ring_mechanisms rows, got ${parsed.cross_ring_mechanisms.length}`
      })
    }
    if (parsed.forecasts.length < 88) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loaded.forecasts.filePath,
        message: `Pass 4bi P8.05 non-mutation guard violation: expected >= 88 forecasts rows, got ${parsed.forecasts.length}`
      })
    }
  }

  // Pass 4bj: Ring 3C P8.06 cognitive_bandwidth_and_bci pre-registered forecasts, src-p806-* provenance, Finding #94 & monograph locks
  const ring3cForecastDomain = 'cognitive_bandwidth_and_bci'
  const ring3cForecasts = parsed.forecasts.filter((r) => r.forecast_domain === ring3cForecastDomain)
  const p4bjSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p806-')
  )
  const p4bjFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P8.06')
  if (ring3cForecasts.length > 0 || p4bjSources.length > 0 || p4bjFindings.length > 0) {
    // Guard 1: Portfolio depth, all 4 forward horizon buckets & external baseline diversity
    const r3cPrereg = ring3cForecasts.filter((r) => r.forecaster_type === 'ai_research_preregistered')
    const r3cExternal = ring3cForecasts.filter((r) => r.forecaster_type !== 'ai_research_preregistered')
    if (r3cPrereg.length < 15) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#${ring3cForecastDomain}`,
        message: `Pass 4bj P8.06 portfolio violation: expected >= 15 ai_research_preregistered rows in ${ring3cForecastDomain}, got ${r3cPrereg.length}`
      })
    }
    for (const bucket of ['2027_2028', '2029_2030', '2031_2035', '2036_2040_plus'] as const) {
      if (!r3cPrereg.some((r) => r.horizon_bucket === bucket)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: `${loaded.forecasts.filePath}#${bucket}`,
          message: `Pass 4bj P8.06 horizon coverage violation: forward bucket "${bucket}" requires >= 1 ai_research_preregistered row`
        })
      }
    }
    const r3cExternalTypes = new Set(
      r3cExternal.map((r) => String(r.forecaster_type ?? '')).filter((t) => t.length > 0)
    )
    if (r3cExternal.length < 4 || r3cExternalTypes.size < 2) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#${ring3cForecastDomain}`,
        message: `Pass 4bj P8.06 external baseline violation: expected >= 4 external rows (got ${r3cExternal.length}) across >= 2 distinct forecaster_types (got ${r3cExternalTypes.size})`
      })
    }

    // Guard 2: Unique non-null question_cluster_id on every Ring 3C preregistered row & >= 3 paired clusters
    const r3cPreregClusters = new Map<string, string>()
    for (let i = 0; i < r3cPrereg.length; i += 1) {
      const row = r3cPrereg[i]
      if (!row) continue
      const fid = String(row.forecast_id ?? i)
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const cluster = typeof row.question_cluster_id === 'string' ? row.question_cluster_id.trim() : ''
      if (cluster.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message:
            'Pass 4bj P8.06 cluster violation: ai_research_preregistered row requires non-null question_cluster_id'
        })
      } else {
        const prev = r3cPreregClusters.get(cluster)
        if (prev) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bj P8.06 cluster violation: duplicate question_cluster_id "${cluster}" (also on "${prev}")`
          })
        } else {
          r3cPreregClusters.set(cluster, fid)
        }
      }

      // Guard 4 (part A): Mandatory blocker/regime linkage & strict non-degenerate band on preregistered rows
      const linkedBlockers = Array.isArray(row.linked_blocker_ids)
        ? row.linked_blocker_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const linkedRegimes = Array.isArray(row.linked_regime_ids)
        ? row.linked_regime_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      if (linkedBlockers.length === 0 || linkedRegimes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bj P8.06 linkage violation: requires >= 1 linked_blocker_ids (got ${linkedBlockers.length}) and >= 1 linked_regime_ids (got ${linkedRegimes.length})`
        })
      }
      const pLow = typeof row.probability_low_0_to_1 === 'number' ? row.probability_low_0_to_1 : null
      const pMid = typeof row.probability_0_to_1 === 'number' ? row.probability_0_to_1 : Number.NaN
      const pHigh = typeof row.probability_high_0_to_1 === 'number' ? row.probability_high_0_to_1 : null
      if (pLow === null || pHigh === null || !(pLow < pMid && pMid < pHigh)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bj P8.06 probability band violation: requires strict low < prob < high (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
        })
      }
      if (row.issuer_org_id !== null && row.issuer_org_id !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: `${loc}.issuer_org_id`,
          message: `Pass 4bj P8.06 preregistered issuer violation: "${fid}" ai_research_preregistered row requires issuer_org_id=null (got ${String(row.issuer_org_id)})`
        })
      }
    }
    const r3cPairedClusters = new Set<string>()
    for (let i = 0; i < r3cExternal.length; i += 1) {
      const row = r3cExternal[i]
      if (!row) continue
      const fid = String(row.forecast_id ?? i)
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const cluster = typeof row.question_cluster_id === 'string' ? row.question_cluster_id.trim() : ''
      if (cluster.length > 0 && r3cPreregClusters.has(cluster)) {
        r3cPairedClusters.add(cluster)
      }
      const linkedBlockers = Array.isArray(row.linked_blocker_ids)
        ? row.linked_blocker_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      const linkedRegimes = Array.isArray(row.linked_regime_ids)
        ? row.linked_regime_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        : []
      if (linkedBlockers.length === 0 || linkedRegimes.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bj P8.06 external linkage violation: "${fid}" requires >= 1 linked_blocker_ids (got ${linkedBlockers.length}) and >= 1 linked_regime_ids (got ${linkedRegimes.length})`
        })
      }
      const pLow = typeof row.probability_low_0_to_1 === 'number' ? row.probability_low_0_to_1 : null
      const pMid = typeof row.probability_0_to_1 === 'number' ? row.probability_0_to_1 : Number.NaN
      const pHigh = typeof row.probability_high_0_to_1 === 'number' ? row.probability_high_0_to_1 : null
      if ((pLow === null) !== (pHigh === null)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bj P8.06 external probability band violation: "${fid}" forbids partial one-sided band (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
        })
      } else if (pLow === null && pHigh === null) {
        if (row.forecaster_type !== 'metaculus_community') {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bj P8.06 external probability band violation: "${fid}" null band allowed only for forecaster_type="metaculus_community" (got "${String(row.forecaster_type)}")`
          })
        }
      } else if (pLow !== null && pHigh !== null && !(pLow < pMid && pMid < pHigh)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bj P8.06 external probability band violation: "${fid}" requires strict low < prob < high (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
        })
      }
    }
    if (r3cPairedClusters.size < 3) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#${ring3cForecastDomain}`,
        message: `Pass 4bj P8.06 paired cluster violation: expected >= 3 paired preregistered-vs-external clusters, got ${r3cPairedClusters.size}`
      })
    }

    // Guard 3: Balanced retrospective calibration (>= 2 resolved 0 AND >= 2 resolved 1)
    const r3cResolved0 = ring3cForecasts.filter((r) => r.outcome_resolved === 0).length
    const r3cResolved1 = ring3cForecasts.filter((r) => r.outcome_resolved === 1).length
    if (r3cResolved0 < 2 || r3cResolved1 < 2) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: `${loaded.forecasts.filePath}#${ring3cForecastDomain}-retro`,
        message: `Pass 4bj P8.06 calibration balance violation: requires >= 2 outcome_resolved=0 (got ${r3cResolved0}) and >= 2 outcome_resolved=1 (got ${r3cResolved1})`
      })
    }

    // Guard 4 (part B): Anti-pop-neuroscience myth hygiene across all Ring 3C forecasts
    for (let i = 0; i < ring3cForecasts.length; i += 1) {
      const row = ring3cForecasts[i]
      if (!row) continue
      const fid = String(row.forecast_id ?? i)
      const loc = `${loaded.forecasts.filePath}#${fid}`
      if (row.source_id === 'src-p806-mc-4966-neuralink-fda') {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: `${loc}.source_id`,
          message: `Pass 4bj P8.06 quarantined source violation: "${fid}" must not cite WAF-403 placeholder "src-p806-mc-4966-neuralink-fda"`
        })
      }
      for (const field of [
        'question_text',
        'resolution_criteria_summary',
        'rationale_and_anchor_summary',
        'counter_evidence_summary'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bhPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: `${loc}.${field}`,
            message: `Pass 4bj anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
      }
    }

    // Guard 5: src-p806-* provenance, zero-dup URL, non-bare-root, SHA-256 hygiene, storage_mode & 100% linkage
    if (p4bjSources.length < 24) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bj P8.06 source count violation: expected >= 24 src-p806-* rows, got ${p4bjSources.length}`
      })
    }
    const p4bjUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bjUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bjUrlOwners.set(url, arr)
    }
    const p4bjLinkedIds = new Set<string>()
    for (const row of ring3cForecasts) {
      if (typeof row.source_id === 'string' && row.source_id.length > 0) p4bjLinkedIds.add(row.source_id)
    }
    for (const row of p4bjFindings) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4bjLinkedIds.add(sid)
        }
      }
    }
    const p4bjLowerHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4bjSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bjUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj P8.06 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      let hostname = ''
      try {
        const parsedUrl = new URL(url)
        hostname = parsedUrl.hostname.toLowerCase()
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bj P8.06 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj P8.06 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const isPublicJsonHost = hostname === 'api.openalex.org' || hostname === 'clinicaltrials.gov'
      if (row.content_sha256 === null) {
        if (isPublicJsonHost) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bj P8.06 SHA-256 violation: "${sid}" on public host "${hostname}" cannot have null content_sha256`
          })
        }
      } else if (typeof row.content_sha256 !== 'string' || !p4bjLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj P8.06 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bj P8.06 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bj P8.06 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4bjLinkedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj zero-unreferenced src-p806-* linkage violation: "${sid}" is not cited by any cognitive_bandwidth_and_bci forecast or P8.06 finding`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj P8.06 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (typeof row.local_path !== 'string' || row.local_path.trim().length === 0) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bj P8.06 local_path violation: "${sid}" requires a non-empty local_path`
        })
      }
    }

    // Guard 6: Paper X Finding #94 (P8.06) isolation, kind, cross-ring span, completeness & hygiene
    if (p4bjFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bj P8.06 Paper X finding violation: missing synthesis_findings entry with step_id="P8.06"'
      })
    }
    for (const row of p4bjFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (row.finding_kind !== 'policy_or_macro_verdict') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.finding_kind`,
          message: `Pass 4bj P8.06 finding_kind violation: expected "policy_or_macro_verdict", got "${String(row.finding_kind)}"`
        })
      }
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP806 = srcIds.filter((s) => !s.startsWith('src-p806-'))
      if (nonP806.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bj P8.06 source-isolation violation: finding cites non-src-p806-* source(s) ${JSON.stringify(nonP806)}`
        })
      }
      const rings = Array.isArray(row.rings) ? row.rings.filter((v): v is string => typeof v === 'string') : []
      if (!rings.includes('3C') || new Set(rings).size < 3) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.rings`,
          message: `Pass 4bj P8.06 cross-ring span violation: rings must include "3C" and >= 2 other distinct rings (got [${rings.join(', ')}])`
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bj P8.06 baseline_or_prior_refuted violation: requires >= 20 non-null chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bj P8.06 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bj P8.06 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bhPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bj anti-pop-science violation: banned pop-neuroscience myth detected in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bj bash-dollar hygiene violation: corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }

    // Guard 7: Monograph disk existence, >= 8,000 bytes, encoding, hygiene & required section anchors
    const p4bjDossierRel = 'content/cognition/preregistered-cognition-forecasts.md'
    const p4bjDossierAbs = join(rootDir, p4bjDossierRel)
    if (!existsSync(p4bjDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: p4bjDossierRel,
        message: `Pass 4bj P8.06 monograph lock violation: missing "${p4bjDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bjDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 8000) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bjDossierRel,
          message: `Pass 4bj P8.06 monograph size violation: "${p4bjDossierRel}" is under 8,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bjDossierRel,
          message: `Pass 4bj P8.06 monograph portability violation: local file:// URI found in "${p4bjDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bjDossierRel,
          message: `Pass 4bj P8.06 monograph encoding violation: U+FFFD found in "${p4bjDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: p4bjDossierRel,
            message: `Pass 4bj P8.06 monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bjDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bjDossierRel,
          message: `Pass 4bj P8.06 monograph hygiene violation: bash-$-corrupted magnitude token in "${p4bjDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'cognitive_bandwidth_and_bci',
        'BCI',
        'Brier',
        'Metaculus',
        'Counter-Evidence',
        'Falsification',
        'Non-Investment-Advice'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: p4bjDossierRel,
            message: `Pass 4bj P8.06 monograph anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }
  }

  // Pass 4bk: Consolidated Phase 8 (Ring 3C — Paper VIII) Wave 1-4 Spine, Dossier, Coupling & Universal Provenance Locks
  const p4bkSources = parsed.sources.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p8'))
  if (p4bkSources.length > 0 || (parsed.brain_subsystems.length >= 12 && parsed.human_ai_bandwidth.length >= 59)) {
    const p4bkLowerHexShaRe = /^[0-9a-f]{64}$/
    const p4bkStaleP802MitRe =
      /src-p802-deepseek-open-infra-2025[^\n]{0,80}(?:\*\*`?MIT`?\*\*|\(`?MIT`?\))|1`?\s+`?MIT`?\s+(?:verbatim\s+)?open-card/i
    const p4bkBciSponsors = ['braingate', 'neuralink', 'paradromics', 'synchron'] as const
    const p4bkRing1Blockers = [
      'blk/continual-online-learning',
      'blk/physical-wetlab-latency',
      'blk/verification-gap'
    ] as const
    const p4bkNonRing1BlockerRings = new Set(['2', '2-3', '3', '4'])
    const p4bkExpectedW1Subs = [
      'bw-w1-sub-affective-threat-ms',
      'bw-w1-sub-auditory-spatial-itd-ms',
      'bw-w1-sub-chemosensory-odor-ms',
      'bw-w1-sub-dorsal-visuomotor-ms',
      'bw-w1-sub-hippocampal-spatial-ms',
      'bw-w1-sub-vestibular-vor-ms'
    ] as const
    const p4bkExpectedW1Bcis = [
      'bw-w1-bci-card-2024-nejm-speech-wpm',
      'bw-w1-bci-chen-2015-noninvasive-ssvep-bits',
      'bw-w1-bci-kaifosh-2025-semg-handwriting-wpm',
      'bw-w1-bci-metzger-2023-ecog-speech-wpm',
      'bw-w1-bci-willett-2021-handwriting-wpm',
      'bw-w1-bci-willett-2023-speech-wpm'
    ] as const
    const p4bkCognitionFiles = [
      'content/cognition/README.md',
      'content/cognition/brain-subsystems-and-bci-catalog.md',
      'content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md',
      'content/cognition/human-ai-bandwidth-benchmarks.md',
      'content/cognition/genomic-bottleneck-and-neuronal-recycling.md',
      'content/cognition/cognitive-prosthetics-synergy-vs-atrophy.md',
      'content/cognition/evolutionary-recency-inverse-moravec-law.md',
      'content/cognition/preregistered-cognition-forecasts.md'
    ] as const

    // Guard 4: Universal src-p8* (closing src-p8w1-* gap) provenance & CC0-1.0 lock
    // Note: local_path === null stays valid inside validator.ts for minimal fixtures & Phases 9-11 pre-Wave-2 steps.
    const p4bkUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bkUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bkUrlOwners.set(url, arr)
    }
    const p4bkGenericHubPaths = new Set(['', '/', '/press', '/press/', '/investors', '/investors/'])
    for (const row of p4bkSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bkUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bk Phase 8 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (p4bkGenericHubPaths.has(parsedUrl.pathname.trim().toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bk Phase 8 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bk Phase 8 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      if (mode === 'metadata_only') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bk Phase 8 provenance violation: storage_mode="metadata_only" regression on "${sid}"`
        })
      } else if (
        mode !== 'structured_digest_only' &&
        !(mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bk Phase 8 provenance violation: disallowed storage_mode="${mode}" with license_spdx="${spdx}" on "${sid}"`
        })
      }
      if (row.content_sha256 !== null && row.content_sha256 !== undefined) {
        if (typeof row.content_sha256 !== 'string' || !p4bkLowerHexShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bk Phase 8 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
          })
        } else {
          if (p4bdRepeatedShaRe.test(row.content_sha256)) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message: `Pass 4bk Phase 8 repeated-char SHA violation on "${sid}"`
            })
          }
          const syntheticHash = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          if (row.content_sha256 === syntheticHash) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message:
                'Pass 4bk Phase 8 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
            })
          }
        }
      }
      if (sid === 'src-p802-deepseek-open-infra-2025') {
        if (spdx !== 'CC0-1.0' || mode !== 'full_markdown_snapshot') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bk Phase 8 CC0-1.0 open-card lock violation: "${sid}" requires license_spdx="CC0-1.0" and storage_mode="full_markdown_snapshot" (got "${spdx}", "${mode}")`
          })
        }
      }
    }

    // Guard 5: Honest-null SHA & 100% OpenAlex paper citation boundary (gated on >= 200 src-p8* sources)
    if (p4bkSources.length >= 200) {
      for (const row of p4bkSources) {
        const sid = String(row.source_id ?? '?')
        const loc = `${loaded.sources.filePath}#${sid}`
        if (row.content_sha256 === null && sid !== 'src-p806-mc-4966-neuralink-fda') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bk Phase 8 honest-null SHA violation: non-whitelisted source "${sid}" cannot have null content_sha256`
          })
        }
        if (row.source_kind === 'paper' && (row.citation_count === null || row.citation_count === undefined)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bk Phase 8 honest-null citation violation: paper "${sid}" requires non-null OpenAlex citation_count`
          })
        }
      }
    }

    // Guards 1-3: Gated on full Ring 3C spine (brain_subsystems >= 12 && human_ai_bandwidth >= 59)
    if (parsed.brain_subsystems.length >= 12 && parsed.human_ai_bandwidth.length >= 59) {
      // Guard 1: Wave 1 Expanded Ring 3C Spine (12/12 linkage, 12 bw-w1-*, 4/4 BCI sponsors, >=16 milestones)
      const bwById = new Map<string, Record<string, unknown>>()
      const linkedSubIds = new Set<string>()
      for (const row of parsed.human_ai_bandwidth) {
        const obsId = String(row.obs_id ?? '')
        if (obsId) bwById.set(obsId, row)
        if (typeof row.subsystem_id === 'string' && row.subsystem_id.length > 0) linkedSubIds.add(row.subsystem_id)
      }
      const subIds = parsed.brain_subsystems
        .map((r) => (typeof r.id === 'string' ? r.id : ''))
        .filter((id) => id.length > 0)
      for (const sid of subIds) {
        if (!linkedSubIds.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: `${loaded.brain_subsystems.filePath}#${sid}`,
            message: `Pass 4bk Wave 1 linkage violation: brain_subsystem "${sid}" has 0 linked human_ai_bandwidth rows`
          })
        }
      }
      for (const obsId of [...p4bkExpectedW1Subs, ...p4bkExpectedW1Bcis]) {
        const row = bwById.get(obsId)
        if (!row) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loaded.human_ai_bandwidth.filePath}#${obsId}`,
            message: `Pass 4bk Wave 1 spine violation: missing required row "${obsId}"`
          })
          continue
        }
        if (
          row.ai_comparator_model_id !== null ||
          row.ai_metric_value !== null ||
          row.ai_metric_unit !== null ||
          row.silicon_to_human_ratio !== null
        ) {
          errors.push({
            pass: 'policy',
            table: 'human_ai_bandwidth',
            location: `${loaded.human_ai_bandwidth.filePath}#${obsId}`,
            message: `Pass 4bk Wave 1 spine violation: "${obsId}" must keep all 4 silicon comparator fields strictly null`
          })
        }
      }
      const orgById = new Map<string, Record<string, unknown>>()
      for (const row of parsed.orgs) {
        if (typeof row.id === 'string') orgById.set(row.id, row)
      }
      for (const orgId of p4bkBciSponsors) {
        const org = orgById.get(orgId)
        if (!org) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4bk Wave 1 BCI sponsor violation: missing org "${orgId}"`
          })
          continue
        }
        const urls = Array.isArray(org.official_urls)
          ? org.official_urls.filter((u): u is string => typeof u === 'string')
          : []
        if (!urls.some((u) => /https:\/\/clinicaltrials\.gov\/study\/NCT\d+/i.test(u))) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4bk Wave 1 BCI sponsor violation: org "${orgId}" lacks a clinicaltrials.gov NCT URL`
          })
        }
      }
      const figureIdSet = new Set(
        parsed.key_figures.map((r) => (typeof r.id === 'string' ? r.id : '')).filter((id) => id.length > 0)
      )
      const p4bkMilestones = parsed.milestones.filter(
        (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p8')
      )
      if (p4bkMilestones.length < 16) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: loaded.milestones.filePath,
          message: `Pass 4bk Wave 1 milestones violation: expected >= 16 Ring 3C milestones, got ${p4bkMilestones.length}`
        })
      }
      for (const m of p4bkMilestones) {
        const eid = String(m.event_id ?? '?')
        const linked = Array.isArray(m.linked_entity_ids)
          ? m.linked_entity_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : []
        if (linked.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: `${loaded.milestones.filePath}#${eid}`,
            message: `Pass 4bk Wave 1 milestones violation: Ring 3C milestone "${eid}" requires >= 1 linked_entity_ids`
          })
        }
        const bleed = linked.filter((id) => figureIdSet.has(id))
        if (bleed.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: `${loaded.milestones.filePath}#${eid}`,
            message: `Pass 4bk Wave 1 milestones isolation violation: "${eid}" bleeds key_figures ID(s) ${JSON.stringify(bleed)}`
          })
        }
      }

      // Guard 2: Wave 3 Ring 3C Dossiers, Catalog (12/12 anchors) & Master Index Parity
      for (const relPath of p4bkCognitionFiles) {
        const absPath = join(rootDir, relPath)
        if (!existsSync(absPath)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier violation: missing "${relPath}"`
          })
          continue
        }
        const text = readFileSync(absPath, 'utf-8')
        if (Buffer.byteLength(text, 'utf-8') < 10_000) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier violation: "${relPath}" is under 10,000 bytes`
          })
        }
        if (!/neurobiolog|anti-pop-science/i.test(text) || !/non-investment-advice|investment[- ]advice/i.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier violation: "${relPath}" missing Neurobiological/Anti-Pop-Science or Non-Investment-Advice banner`
          })
        }
        if (p4bdLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier portability violation: local file:// URI in "${relPath}"`
          })
        }
        if (text.includes('\uFFFD')) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier encoding violation: U+FFFD in "${relPath}"`
          })
        }
        for (let i = 0; i < text.length; i += 1) {
          const code = text.charCodeAt(i)
          if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
            errors.push({
              pass: 'policy',
              table: 'brain_subsystems',
              location: relPath,
              message: `Pass 4bk Wave 3 dossier encoding violation: control char 0x${code.toString(16)} in "${relPath}"`
            })
            break
          }
        }
        if (p4bdBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier hygiene violation: bash-$-corrupted token in "${relPath}"`
          })
        }
        if (p4bhPopMythRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'brain_subsystems',
            location: relPath,
            message: `Pass 4bk Wave 3 dossier anti-pop-science violation: banned myth in "${relPath}"`
          })
        }
        if (relPath.endsWith('brain-subsystems-and-bci-catalog.md')) {
          for (const sid of subIds) {
            if (!text.includes(`{#${sid}}`)) {
              errors.push({
                pass: 'policy',
                table: 'brain_subsystems',
                location: relPath,
                message: `Pass 4bk Wave 3 catalog anchor violation: missing "{#${sid}}" in "${relPath}"`
              })
            }
          }
        }
        if (relPath.endsWith('content/cognition/README.md')) {
          for (const sibling of p4bkCognitionFiles.slice(1)) {
            const base = sibling.split('/').pop() ?? ''
            if (!text.includes(base)) {
              errors.push({
                pass: 'policy',
                table: 'brain_subsystems',
                location: relPath,
                message: `Pass 4bk Wave 3 index parity violation: README missing link to "${base}"`
              })
            }
          }
          if (!text.includes('../sources/open-cards/p802-deepseek-open-infra-2025.md')) {
            errors.push({
              pass: 'policy',
              table: 'brain_subsystems',
              location: relPath,
              message: 'Pass 4bk Wave 3 index parity violation: README missing CC0-1.0 open-card link'
            })
          }
          if (!text.includes('../audits/phase8-coverage-inventory.md')) {
            errors.push({
              pass: 'policy',
              table: 'brain_subsystems',
              location: relPath,
              message: 'Pass 4bk Wave 3 index parity violation: README missing phase8-coverage-inventory.md link'
            })
          }
          for (const m of p4bkMilestones) {
            const eid = String(m.event_id ?? '')
            if (eid && !text.includes(eid)) {
              errors.push({
                pass: 'policy',
                table: 'milestones',
                location: relPath,
                message: `Pass 4bk Wave 3 index parity violation: README missing milestone "${eid}"`
              })
            }
          }
        }
        if (relPath.endsWith('human-ai-bandwidth-benchmarks.md')) {
          if (
            !text.includes('p802-deepseek-open-infra-2025.md') ||
            !text.includes('CC0-1.0') ||
            p4bkStaleP802MitRe.test(text)
          ) {
            errors.push({
              pass: 'policy',
              table: 'human_ai_bandwidth',
              location: relPath,
              message: 'Pass 4bk Wave 3 P8.02 open-card parity violation: CC0-1.0 missing or MIT regression detected'
            })
          }
        }
        if (
          relPath.endsWith('preregistered-cognition-forecasts.md') &&
          (text.includes('handing cleanly to **Convergence Wave 4**') || text.includes('Handoff to Convergence Wave 4'))
        ) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: relPath,
            message: 'Pass 4bk Wave 4 handoff violation: stale Convergence Wave 4 handoff text remains in P8.06'
          })
        }
      }

      // Guard 3: Paper X P8.01-P8.06 Hygiene, mech-evolutionary-recency & Ring 1/1-2 Blocker Isolation
      for (const stepId of ['P8.01', 'P8.02', 'P8.03', 'P8.04', 'P8.05', 'P8.06'] as const) {
        const matches = parsed.synthesis_findings.filter((r) => r.step_id === stepId)
        if (matches.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loaded.synthesis_findings.filePath}#${stepId}`,
            message: `Pass 4bk Wave 3 findings violation: missing Paper X finding for "${stepId}"`
          })
          continue
        }
        for (const f of matches) {
          const fid = String(f.finding_id ?? '?')
          const srcIds = Array.isArray(f.source_ids)
            ? f.source_ids.filter((v): v is string => typeof v === 'string')
            : []
          const counterEv =
            typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
          const trigger = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
          if (srcIds.length === 0 || counterEv.length === 0 || trigger.length === 0) {
            errors.push({
              pass: 'policy',
              table: 'synthesis_findings',
              location: `${loaded.synthesis_findings.filePath}#${fid}`,
              message: `Pass 4bk Wave 3 findings violation: "${fid}" missing source_ids, counter_evidence_and_limits, or falsification_trigger`
            })
          }
          for (const field of [
            'title',
            'headline_claim',
            'quantitative_effect_summary',
            'baseline_or_prior_refuted',
            'counter_evidence_and_limits',
            'falsification_trigger'
          ] as const) {
            const val = typeof f[field] === 'string' ? f[field] : ''
            if (p4bdBashDollarRe.test(val) || p4bhPopMythRe.test(val)) {
              errors.push({
                pass: 'policy',
                table: 'synthesis_findings',
                location: `${loaded.synthesis_findings.filePath}#${fid}.${field}`,
                message: `Pass 4bk Wave 3 findings hygiene violation: bash-dollar or pop-myth in "${field}"`
              })
            }
          }
        }
      }

      const p4bkMech = parsed.cross_ring_mechanisms.find(
        (r) => r.id === 'mech-evolutionary-recency-inverse-moravec-prosthetic'
      )
      if (!p4bkMech) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: loaded.cross_ring_mechanisms.filePath,
          message: 'Pass 4bk Wave 3 mechanism violation: missing mech-evolutionary-recency-inverse-moravec-prosthetic'
        })
      } else {
        const mSrcs = Array.isArray(p4bkMech.source_ids)
          ? p4bkMech.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const mBlks = Array.isArray(p4bkMech.linked_blocker_ids)
          ? p4bkMech.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
          : []
        const mP8 = mSrcs.filter((s) => s.startsWith('src-p8'))
        const mBanned = mSrcs.filter((s) => p4bhQuarantinedSet.has(s) || s === 'src-p806-mc-4966-neuralink-fda')
        const mElast =
          typeof p4bkMech.quantified_elasticity_or_threshold === 'string'
            ? p4bkMech.quantified_elasticity_or_threshold.trim()
            : ''
        const mCounter =
          typeof p4bkMech.counter_mechanism_notes === 'string' ? p4bkMech.counter_mechanism_notes.trim() : ''
        if (
          p4bkMech.empirical_status !== 'empirically_observed' ||
          mBlks.length < 3 ||
          mP8.length < 18 ||
          mElast.length === 0 ||
          mCounter.length === 0 ||
          mBanned.length > 0
        ) {
          errors.push({
            pass: 'policy',
            table: 'cross_ring_mechanisms',
            location: `${loaded.cross_ring_mechanisms.filePath}#mech-evolutionary-recency-inverse-moravec-prosthetic`,
            message: `Pass 4bk Wave 3 mechanism violation: status=${String(p4bkMech.empirical_status)}, blockers=${mBlks.length}, p8=${mP8.length}, banned=${JSON.stringify(mBanned)}`
          })
        }
      }

      for (const blkId of p4bkRing1Blockers) {
        const blk = parsed.blockers.find((r) => r.id === blkId)
        if (!blk) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${blkId}`,
            message: `Pass 4bk Wave 3 blocker violation: missing "${blkId}"`
          })
          continue
        }
        const bSrcs = Array.isArray(blk.source_ids)
          ? blk.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const bP8 = bSrcs.filter((s) => s.startsWith('src-p8'))
        const bBanned = bSrcs.filter((s) => p4bhQuarantinedSet.has(s) || s === 'src-p806-mc-4966-neuralink-fda')
        if (bP8.length < 8 || bBanned.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${blkId}`,
            message: `Pass 4bk Wave 3 blocker coupling violation: "${blkId}" requires >= 8 src-p8* (got ${bP8.length}) and 0 quarantined/#4966 IDs (got ${JSON.stringify(bBanned)})`
          })
        }
      }
      for (const blk of parsed.blockers) {
        const ring = String(blk.ring ?? '')
        if (!p4bkNonRing1BlockerRings.has(ring)) continue
        const bSrcs = Array.isArray(blk.source_ids)
          ? blk.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const bleed = bSrcs.filter((s) => s.startsWith('src-p8'))
        if (bleed.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${String(blk.id ?? '?')}`,
            message: `Pass 4bk Wave 3 blocker isolation violation: ring "${ring}" blocker bleeds src-p8* ID(s) ${JSON.stringify(bleed)}`
          })
        }
      }
    }
  }

  // Pass 4bl: Ring 3D P9.01 conserved neuromodulatory drive circuits, anti-pop-neuroscience &
  // Goldwater-Rule guardrails, src-p901-* provenance, monograph & Paper X Finding #95 lock.
  const p4blLoops = parsed.neuromodulatory_loops
  if (p4blLoops.length > 0) {
    // Guard 1: Taxonomy completeness (>= 10 rows, 7/7 classes, 4/4 conservation tiers)
    if (p4blLoops.length < 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bl Ring 3D taxonomy violation: expected >= 10 neuromodulatory_loops rows, got ${p4blLoops.length}`
      })
    }
    const reqP4blClasses = [
      'dopamine_rpe_seeking',
      'serotonin_status_calibration',
      'hpa_cortisol_stress_control',
      'noradrenaline_arousal_vigilance',
      'oxytocin_vasopressin_prosocial',
      'endogenous_opioid_hedonic',
      'prefrontal_executive_override'
    ] as const
    const reqP4blTiers = ['pan_bilaterian', 'vertebrate_conserved', 'mammalian_conserved', 'primate_expanded'] as const
    const seenP4blClasses = new Set(p4blLoops.map((r) => String(r.primary_neuromodulator_class ?? '')))
    const seenP4blTiers = new Set(p4blLoops.map((r) => String(r.evolutionary_conservation_level ?? '')))
    for (const cls of reqP4blClasses) {
      if (!seenP4blClasses.has(cls)) {
        errors.push({
          pass: 'policy',
          table: 'neuromodulatory_loops',
          location: loaded.neuromodulatory_loops.filePath,
          message: `Pass 4bl Ring 3D class coverage violation: missing primary_neuromodulator_class "${cls}"`
        })
      }
    }
    for (const tier of reqP4blTiers) {
      if (!seenP4blTiers.has(tier)) {
        errors.push({
          pass: 'policy',
          table: 'neuromodulatory_loops',
          location: loaded.neuromodulatory_loops.filePath,
          message: `Pass 4bl Ring 3D conservation coverage violation: missing evolutionary_conservation_level "${tier}"`
        })
      }
    }

    // Guards 2 & 3: Mandatory myth refutation, counter-mechanism depth, anti-pop-neuro & Goldwater bans
    const p4blRefutationCueRe =
      /\b(not|myth|refute[sd]?|falsif|reductiv|oversimplif|mischaract|rather than|≠|contrast|fail(?:s|ed)? to replicate|limited|parochial)\b/i
    const p4blAffirmativeMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4blGoldwaterLabelRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4blAdviceRe = /\binvestment advice\b/i
    const p4blAffirmativeFields = [
      'system_name',
      'core_computational_role',
      'problem_solving_and_possession_loop_role',
      'economic_and_tech_incentive_mapping',
      'prosocial_or_balancing_counter_mechanism'
    ] as const
    const p4blAllProseFields = [...p4blAffirmativeFields, 'popular_myth_corrected'] as const

    for (const row of p4blLoops) {
      const id = String(row.id ?? '?')
      const loc = `${loaded.neuromodulatory_loops.filePath}#${id}`
      const myth = typeof row.popular_myth_corrected === 'string' ? row.popular_myth_corrected.trim() : ''
      if (myth.length < 80 || !p4blRefutationCueRe.test(myth)) {
        errors.push({
          pass: 'policy',
          table: 'neuromodulatory_loops',
          location: `${loc}.popular_myth_corrected`,
          message: `Pass 4bl myth-refutation violation: "${id}" popular_myth_corrected must be >= 80 chars and include an explicit refutation cue (got ${myth.length} chars)`
        })
      }
      const counter =
        typeof row.prosocial_or_balancing_counter_mechanism === 'string'
          ? row.prosocial_or_balancing_counter_mechanism.trim()
          : ''
      if (counter.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'neuromodulatory_loops',
          location: `${loc}.prosocial_or_balancing_counter_mechanism`,
          message: `Pass 4bl counter-mechanism length violation: "${id}" prosocial_or_balancing_counter_mechanism must be >= 80 chars (got ${counter.length})`
        })
      }
      for (const field of p4blAffirmativeFields) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4blAffirmativeMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: `${loc}.${field}`,
            message: `Pass 4bl anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
      }
      for (const field of p4blAllProseFields) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4blGoldwaterLabelRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: `${loc}.${field}`,
            message: `Pass 4bl Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4blAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: `${loc}.${field}`,
            message: `Pass 4bl non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: `${loc}.${field}`,
            message: `Pass 4bl prose hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }
  }

  // Guard 4: src-p901-* provenance, zero-dup URL, non-bare-root, lowercase 64-hex non-synthetic SHA & 100% linkage
  const p4blSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p901-')
  )
  if (p4blSources.length > 0) {
    if (p4blSources.length < 56) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bl P9.01 source count violation: expected >= 56 src-p901-* rows, got ${p4blSources.length}`
      })
    }
    const p4blUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4blUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4blUrlOwners.set(url, arr)
    }
    const p4blCitedIds = new Set<string>()
    for (const row of p4blLoops) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4blCitedIds.add(sid)
        }
      }
    }
    const p4blHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4blSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4blUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl P9.01 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bl P9.01 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl P9.01 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4blHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl P9.01 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bl P9.01 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bl P9.01 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4blCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl zero-unreferenced src-p901-* linkage violation: "${sid}" is not cited by any neuromodulatory_loops row`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl P9.01 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bl P9.01 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
    }
  }

  // Guard 5: P9.01 monograph dossier & Paper X Finding #95 lock
  const p4blFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.01')
  if (p4blLoops.length > 0 || p4blFindings.length > 0) {
    const p4blDossierRel = 'content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md'
    const p4blDossierAbs = join(rootDir, p4blDossierRel)
    if (!existsSync(p4blDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4blDossierRel,
        message: `Pass 4bl P9.01 dossier lock violation: missing "${p4blDossierRel}"`
      })
    } else {
      const text = readFileSync(p4blDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 2000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4blDossierRel,
          message: `Pass 4bl P9.01 dossier size violation: "${p4blDossierRel}" is under 2,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4blDossierRel,
          message: `Pass 4bl P9.01 dossier portability violation: local file:// URI found in "${p4blDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4blDossierRel,
          message: `Pass 4bl P9.01 dossier encoding violation: U+FFFD found in "${p4blDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4blDossierRel,
            message: `Pass 4bl P9.01 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4blDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4blDossierRel,
          message: `Pass 4bl P9.01 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4blDossierRel}"`
        })
      }
    }
    if (p4blFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bl P9.01 Paper X finding violation: missing synthesis_findings entry with step_id="P9.01"'
      })
    }
    for (const row of p4blFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (srcIds.length < 1 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message:
            'Pass 4bl P9.01 Paper X finding violation: requires >= 1 source_ids, non-empty counter_evidence_and_limits, and non-empty falsification_trigger'
        })
      }
      const nonP901 = srcIds.filter((s) => !s.startsWith('src-p901-'))
      if (nonP901.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bl P9.01 source-isolation violation: finding cites non-src-p901-* source(s) ${JSON.stringify(nonP901)}`
        })
      }
    }
  }

  // Pass 4bm: Ring 3D P9.02 Performative Niche Construction, Active Inference & Intergenerational
  // Policy Inheritance Guardrails (5 mechanical guards, Wave-2-safe storage_mode).
  const p4bmSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p902-')
  )
  const p4bmFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.02')
  if (p4bmSources.length > 0 || p4bmFindings.length > 0) {
    // Guard 1: >= 48 src-p902-* provenance, zero-dup URL, lowercase 64-hex non-synthetic SHA,
    // Wave-2-safe storage_mode, and 100% linkage inside P9.02 findings.
    if (p4bmSources.length < 48) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bm P9.02 source count violation: expected >= 48 src-p902-* rows, got ${p4bmSources.length}`
      })
    }
    const p4bmUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bmUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bmUrlOwners.set(url, arr)
    }
    const p4bmCitedIds = new Set<string>()
    for (const row of p4bmFindings) {
      if (Array.isArray(row.source_ids)) {
        for (const sid of row.source_ids) {
          if (typeof sid === 'string') p4bmCitedIds.add(sid)
        }
      }
    }
    const p4bmHexShaRe = /^[0-9a-f]{64}$/
    for (const row of p4bmSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bmUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm P9.02 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bm P9.02 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm P9.02 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bmHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm P9.02 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bm P9.02 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bm P9.02 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm P9.02 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm P9.02 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
      if (!p4bmCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bm zero-unreferenced src-p902-* linkage violation: "${sid}" is not cited by any P9.02 synthesis_findings row`
        })
      }
    }

    // Guard 2: Paper X Finding #96 isolation, completeness, anti-pop-neuro, Goldwater & bash-$ bans
    const p4bmPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bmGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    if (p4bmFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bm P9.02 Paper X finding violation: missing synthesis_findings entry with step_id="P9.02"'
      })
    }
    let p4bmLinksPowerEss = false
    for (const row of p4bmFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP902 = srcIds.filter((s) => !s.startsWith('src-p902-'))
      if (nonP902.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bm P9.02 source-isolation violation: finding cites non-src-p902-* source(s) ${JSON.stringify(nonP902)}`
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bm P9.02 baseline_or_prior_refuted violation: requires >= 20 non-null chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bm P9.02 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bm P9.02 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bmPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bm anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bmGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bm Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bm finding hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
      if (
        Array.isArray(row.linked_mechanism_ids) &&
        row.linked_mechanism_ids.includes('mech-performative-niche-construction-power-ess')
      ) {
        p4bmLinksPowerEss = true
      }
    }

    // Guard 3: Monograph existence, size, encoding, hygiene & structural anchors
    const p4bmDossierRel = 'content/evolutionary-dynamics/performative-niche-construction-framework.md'
    const p4bmDossierAbs = join(rootDir, p4bmDossierRel)
    if (!existsSync(p4bmDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bmDossierRel,
        message: `Pass 4bm P9.02 monograph lock violation: missing "${p4bmDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bmDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bmDossierRel,
          message: `Pass 4bm P9.02 monograph size violation: "${p4bmDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bmDossierRel,
          message: `Pass 4bm P9.02 monograph portability violation: local file:// URI found in "${p4bmDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bmDossierRel,
          message: `Pass 4bm P9.02 monograph encoding violation: U+FFFD found in "${p4bmDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bmDossierRel,
            message: `Pass 4bm P9.02 monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bmDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bmDossierRel,
          message: `Pass 4bm P9.02 monograph hygiene violation: bash-$-corrupted magnitude token in "${p4bmDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'Performative Niche Construction',
        'Active Inference',
        'Destabilization',
        'Counter-Evidence',
        'Falsification'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bmDossierRel,
            message: `Pass 4bm P9.02 monograph anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 4: Prerequisite non-regression guard
    if (parsed.neuromodulatory_loops.length < 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bm P9.02 prerequisite non-regression violation: expected >= 10 neuromodulatory_loops rows, got ${parsed.neuromodulatory_loops.length}`
      })
    }
    if (parsed.brain_subsystems.length < 12) {
      errors.push({
        pass: 'policy',
        table: 'brain_subsystems',
        location: loaded.brain_subsystems.filePath,
        message: `Pass 4bm P9.02 prerequisite non-regression violation: expected >= 12 brain_subsystems rows, got ${parsed.brain_subsystems.length}`
      })
    }

    // Guard 5: Mechanism linkage (niche_construction_equilibria remains backward-safe for P9.03)
    if (p4bmFindings.length > 0 && !p4bmLinksPowerEss) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message:
          'Pass 4bm P9.02 mechanism-link violation: P9.02 finding must link "mech-performative-niche-construction-power-ess"'
      })
    }
  }

  // Pass 4bn: Ring 3D P9.03 Balanced Evolutionary Game Theory & Institutional Equilibrium Case Ledger
  // (6 mechanical guards: taxonomy/symmetry/full-factorial, epistemic depth/isolation/hygiene,
  // src-p903-* provenance & zero-unreferenced, Finding #97 isolation/hygiene, dossier lock, prerequisite non-regression).
  const p4bnCases = parsed.niche_construction_equilibria
  const p4bnSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p903-')
  )
  const p4bnFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.03')
  if (p4bnCases.length > 0 || p4bnSources.length > 0 || p4bnFindings.length > 0) {
    const p4bnPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bnGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4bnAdviceRe = /\binvestment advice\b/i
    const p4bnHexShaRe = /^[0-9a-f]{64}$/
    const p4bnRequiredScales = [
      'biological_primate',
      'cultural_intergenerational',
      'corporate_capital_markets',
      'algorithmic_performative_ml',
      'open_source_commons',
      'geopolitical_multipolar'
    ] as const
    const p4bnRequiredPolarities = [
      'power_ess_lock_in',
      'cooperative_or_commons_equilibrium',
      'contested_mixed_regime'
    ] as const

    // Guard 1: Taxonomy, 1:1:1 polarity symmetry & 18/18 full-factorial cell coverage
    if (p4bnCases.length < 21) {
      errors.push({
        pass: 'policy',
        table: 'niche_construction_equilibria',
        location: loaded.niche_construction_equilibria.filePath,
        message: `Pass 4bn P9.03 case count violation: expected >= 21 rows, got ${p4bnCases.length}`
      })
    }
    const p4bnPolarityCounts = new Map<string, number>()
    const p4bnScalesSeen = new Set<string>()
    const p4bnCellsSeen = new Set<string>()
    const p4bnCitedByCases = new Set<string>()

    for (const row of p4bnCases) {
      const cid = String(row.case_id ?? '?')
      const loc = `${loaded.niche_construction_equilibria.filePath}#${cid}`
      const scale = String(row.domain_scale ?? '')
      const pol = String(row.equilibrium_polarity ?? '')
      p4bnScalesSeen.add(scale)
      p4bnPolarityCounts.set(pol, (p4bnPolarityCounts.get(pol) ?? 0) + 1)
      p4bnCellsSeen.add(`${scale}|${pol}`)

      // Guard 2: Per-row epistemic depth, strict src-p903-* isolation & hygiene bans
      const counter =
        typeof row.steelmanned_counter_explanation === 'string' ? row.steelmanned_counter_explanation.trim() : ''
      if (counter.length < 100) {
        errors.push({
          pass: 'policy',
          table: 'niche_construction_equilibria',
          location: `${loc}.steelmanned_counter_explanation`,
          message: `Pass 4bn P9.03 counter-explanation depth violation: requires >= 100 chars (got ${counter.length})`
        })
      }
      const falsify = typeof row.falsification_condition === 'string' ? row.falsification_condition.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'niche_construction_equilibria',
          location: `${loc}.falsification_condition`,
          message: `Pass 4bn P9.03 falsification depth violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (srcIds.length < 3) {
        errors.push({
          pass: 'policy',
          table: 'niche_construction_equilibria',
          location: `${loc}.source_ids`,
          message: `Pass 4bn P9.03 source-count violation: requires >= 3 source_ids (got ${srcIds.length})`
        })
      }
      for (const sid of srcIds) {
        if (!sid.startsWith('src-p903-')) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loc}.source_ids`,
            message: `Pass 4bn P9.03 source-isolation violation: "${cid}" cites non-src-p903-* source "${sid}"`
          })
        } else {
          p4bnCitedByCases.add(sid)
        }
      }
      for (const field of [
        'title',
        'performative_feedback_mechanism',
        'intergenerational_imitation_channel',
        'dominant_strategy_description',
        'empirical_indicator_summary',
        'steelmanned_counter_explanation',
        'falsification_condition'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bnPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loc}.${field}`,
            message: `Pass 4bn anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bnGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loc}.${field}`,
            message: `Pass 4bn Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bnAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loc}.${field}`,
            message: `Pass 4bn non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loc}.${field}`,
            message: `Pass 4bn prose hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }

    for (const scale of p4bnRequiredScales) {
      if (!p4bnScalesSeen.has(scale)) {
        errors.push({
          pass: 'policy',
          table: 'niche_construction_equilibria',
          location: loaded.niche_construction_equilibria.filePath,
          message: `Pass 4bn P9.03 scale coverage violation: missing domain_scale "${scale}"`
        })
      }
    }
    const polCounts = p4bnRequiredPolarities.map((p) => p4bnPolarityCounts.get(p) ?? 0)
    if (
      (polCounts[0] ?? 0) < 7 ||
      (polCounts[1] ?? 0) < 7 ||
      (polCounts[2] ?? 0) < 7 ||
      polCounts[0] !== polCounts[1] ||
      polCounts[1] !== polCounts[2]
    ) {
      errors.push({
        pass: 'policy',
        table: 'niche_construction_equilibria',
        location: loaded.niche_construction_equilibria.filePath,
        message: `Pass 4bn P9.03 polarity balance violation: expected equal counts >= 7 across all 3 polarities, got [${p4bnRequiredPolarities.map((p, idx) => `${p}=${polCounts[idx]}`).join(', ')}]`
      })
    }
    for (const scale of p4bnRequiredScales) {
      for (const pol of p4bnRequiredPolarities) {
        if (!p4bnCellsSeen.has(`${scale}|${pol}`)) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: loaded.niche_construction_equilibria.filePath,
            message: `Pass 4bn P9.03 full-factorial cell violation: missing (${scale}, ${pol})`
          })
        }
      }
    }

    // Guard 3: src-p903-* provenance, zero-dup/bare-root URL, non-synthetic SHA, Wave-2-safe storage_mode & 100% linkage
    if (p4bnSources.length < 86) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bn P9.03 source count violation: expected >= 86 src-p903-* rows, got ${p4bnSources.length}`
      })
    }
    const p4bnUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bnUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bnUrlOwners.set(url, arr)
    }
    const p4bnSourceIdSet = new Set<string>()
    for (const row of p4bnSources) {
      const sid = String(row.source_id ?? '?')
      p4bnSourceIdSet.add(sid)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bnUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn P9.03 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bn P9.03 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn P9.03 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bnHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn P9.03 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bn P9.03 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bn P9.03 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn P9.03 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn P9.03 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
      if (!p4bnCitedByCases.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bn zero-unreferenced src-p903-* linkage violation: "${sid}" is not cited by any niche_construction_equilibria row`
        })
      }
    }

    // Guard 4: Paper X Finding #97 isolation, full 86/86 coverage, mechanism link & hygiene
    if (p4bnFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bn P9.03 Paper X finding violation: missing synthesis_findings entry with step_id="P9.03"'
      })
    }
    const p4bnFindingSrcUnion = new Set<string>()
    let p4bnLinksPowerEss = false
    for (const row of p4bnFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP903 = srcIds.filter((s) => !s.startsWith('src-p903-'))
      if (nonP903.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bn P9.03 source-isolation violation: finding cites non-src-p903-* source(s) ${JSON.stringify(nonP903)}`
        })
      }
      for (const sid of srcIds) {
        if (sid.startsWith('src-p903-')) p4bnFindingSrcUnion.add(sid)
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bn P9.03 baseline_or_prior_refuted violation: requires >= 20 chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bn P9.03 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bn P9.03 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bnPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bn anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bnGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bn Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bnAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bn non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bn finding hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
      if (
        Array.isArray(row.linked_mechanism_ids) &&
        row.linked_mechanism_ids.includes('mech-performative-niche-construction-power-ess')
      ) {
        p4bnLinksPowerEss = true
      }
    }
    if (p4bnFindings.length > 0 && !p4bnLinksPowerEss) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message:
          'Pass 4bn P9.03 mechanism-link violation: P9.03 finding must link "mech-performative-niche-construction-power-ess"'
      })
    }
    const missingFromFindings = [...p4bnSourceIdSet].filter((sid) => !p4bnFindingSrcUnion.has(sid))
    if (p4bnFindings.length > 0 && missingFromFindings.length > 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: `Pass 4bn P9.03 finding coverage violation: ${missingFromFindings.length} src-p903-* source(s) missing from P9.03 findings`
      })
    }

    // Guard 5: Dossier existence, size, encoding, hygiene & required anchors
    const p4bnDossierRel = 'content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md'
    const p4bnDossierAbs = join(rootDir, p4bnDossierRel)
    if (!existsSync(p4bnDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bnDossierRel,
        message: `Pass 4bn P9.03 dossier lock violation: missing "${p4bnDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bnDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bnDossierRel,
          message: `Pass 4bn P9.03 dossier size violation: "${p4bnDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bnDossierRel,
          message: `Pass 4bn P9.03 dossier portability violation: local file:// URI found in "${p4bnDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bnDossierRel,
          message: `Pass 4bn P9.03 dossier encoding violation: U+FFFD found in "${p4bnDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bnDossierRel,
            message: `Pass 4bn P9.03 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bnDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bnDossierRel,
          message: `Pass 4bn P9.03 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4bnDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of ['Power-ESS', 'Cooperative', 'Ostrom', 'Counter-Evidence', 'Falsification']) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bnDossierRel,
            message: `Pass 4bn P9.03 dossier anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 6: Prerequisite non-regression lock (P9.01 & P9.02)
    if (parsed.neuromodulatory_loops.length < 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bn P9.03 prerequisite non-regression violation: expected >= 10 neuromodulatory_loops rows, got ${parsed.neuromodulatory_loops.length}`
      })
    }
    const p4bnPrereqP902 = parsed.sources.filter(
      (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p902-')
    )
    if (p4bnPrereqP902.length < 48) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bn P9.03 prerequisite non-regression violation: expected >= 48 src-p902-* sources, got ${p4bnPrereqP902.length}`
      })
    }
  }

  // Pass 4bo: Ring 3D P9.04 Structural Non-Moralism vs. Agency & Institutional Accountability Audit
  // (6 mechanical guards: src-p904-* provenance & zero-unreferenced, Finding #98 isolation & hygiene,
  // 3-mechanism cross-ring link lock, dossier lock, prerequisite non-regression, and net off-BS anti-double-count).
  const p4boSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p904-')
  )
  const p4boFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.04')
  if (p4boSources.length > 0 || p4boFindings.length > 0) {
    const p4boPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4boGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4boAdviceRe = /\binvestment advice\b/i
    const p4boHexShaRe = /^[0-9a-f]{64}$/
    const p4boRequiredMechanisms = [
      'mech-performative-niche-construction-power-ess',
      'mech-founder-concentration-governance-drift',
      'mech-deflation-capex-margin-squeeze'
    ] as const

    // Guard 1: src-p904-* provenance, zero-dup/bare-root URL, non-synthetic SHA, Wave-2-safe storage_mode & 100% linkage
    if (p4boSources.length < 48) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bo P9.04 source count violation: expected >= 48 src-p904-* rows, got ${p4boSources.length}`
      })
    }
    const p4boUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4boUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4boUrlOwners.set(url, arr)
    }
    const p4boSourceIdSet = new Set<string>()
    for (const row of p4boSources) {
      const sid = String(row.source_id ?? '?')
      p4boSourceIdSet.add(sid)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4boUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bo P9.04 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bo P9.04 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bo P9.04 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4boHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bo P9.04 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bo P9.04 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bo P9.04 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bo P9.04 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bo P9.04 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
    }

    // Guard 2: Paper XII Finding #98 (step_id === 'P9.04') isolation, full 48/48 coverage & epistemic hygiene
    if (p4boFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bo P9.04 Paper XII finding violation: missing synthesis_findings entry with step_id="P9.04"'
      })
    }
    const p4boFindingSrcUnion = new Set<string>()
    const p4boMechanismsSeen = new Set<string>()
    for (const row of p4boFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP904 = srcIds.filter((s) => !s.startsWith('src-p904-'))
      if (nonP904.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bo P9.04 source-isolation violation: finding cites non-src-p904-* source(s) ${JSON.stringify(nonP904)}`
        })
      }
      for (const sid of srcIds) {
        if (sid.startsWith('src-p904-')) p4boFindingSrcUnion.add(sid)
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bo P9.04 baseline_or_prior_refuted violation: requires >= 20 chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bo P9.04 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bo P9.04 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4boPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bo anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4boGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bo Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4boAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bo non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bo finding hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
      if (Array.isArray(row.linked_mechanism_ids)) {
        for (const mid of row.linked_mechanism_ids) {
          if (typeof mid === 'string') p4boMechanismsSeen.add(mid)
        }
      }
    }
    for (const sid of p4boSourceIdSet) {
      if (!p4boFindingSrcUnion.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${sid}`,
          message: `Pass 4bo zero-unreferenced src-p904-* linkage violation: "${sid}" is not cited by any P9.04 synthesis_findings row`
        })
      }
    }

    // Guard 3: Cross-ring 3-mechanism link lock
    if (p4boFindings.length > 0) {
      for (const reqMech of p4boRequiredMechanisms) {
        if (!p4boMechanismsSeen.has(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loaded.synthesis_findings.filePath,
            message: `Pass 4bo P9.04 mechanism-link violation: P9.04 findings must link "${reqMech}"`
          })
        }
      }
    }

    // Guard 4: Dossier existence, size, encoding, hygiene & required anchors
    const p4boDossierRel = 'content/evolutionary-dynamics/structural-non-moralism-frontier-ai-capital.md'
    const p4boDossierAbs = join(rootDir, p4boDossierRel)
    if (!existsSync(p4boDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4boDossierRel,
        message: `Pass 4bo P9.04 dossier lock violation: missing "${p4boDossierRel}"`
      })
    } else {
      const text = readFileSync(p4boDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4boDossierRel,
          message: `Pass 4bo P9.04 dossier size violation: "${p4boDossierRel}" is under 6,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4boDossierRel,
          message: `Pass 4bo P9.04 dossier portability violation: local file:// URI found in "${p4boDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4boDossierRel,
          message: `Pass 4bo P9.04 dossier encoding violation: U+FFFD found in "${p4boDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4boDossierRel,
            message: `Pass 4bo P9.04 dossier encoding violation: disallowed control char 0x${code.toString(16)} in "${p4boDossierRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4boDossierRel,
          message: `Pass 4bo P9.04 dossier hygiene violation: bash-$-corrupted magnitude token in "${p4boDossierRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'Non-Moralism',
        'Accountability',
        'Fiduciary',
        'Antitrust',
        'Counter-Evidence',
        'Falsification'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4boDossierRel,
            message: `Pass 4bo P9.04 dossier anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 5: Prerequisite non-regression lock
    if (parsed.niche_construction_equilibria.length < 21) {
      errors.push({
        pass: 'policy',
        table: 'niche_construction_equilibria',
        location: loaded.niche_construction_equilibria.filePath,
        message: `Pass 4bo P9.04 prerequisite non-regression violation: expected >= 21 niche_construction_equilibria rows, got ${parsed.niche_construction_equilibria.length}`
      })
    }
    if (parsed.neuromodulatory_loops.length < 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bo P9.04 prerequisite non-regression violation: expected >= 10 neuromodulatory_loops rows, got ${parsed.neuromodulatory_loops.length}`
      })
    }
    if (parsed.structured_financing_deals.length < 52) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loaded.structured_financing_deals.filePath,
        message: `Pass 4bo P9.04 prerequisite non-regression violation: expected >= 52 structured_financing_deals rows, got ${parsed.structured_financing_deals.length}`
      })
    }
    if (parsed.figure_stance_shifts.length < 81) {
      errors.push({
        pass: 'policy',
        table: 'figure_stance_shifts',
        location: loaded.figure_stance_shifts.filePath,
        message: `Pass 4bo P9.04 prerequisite non-regression violation: expected >= 81 figure_stance_shifts rows, got ${parsed.figure_stance_shifts.length}`
      })
    }
    if (parsed.key_figures.length < 59) {
      errors.push({
        pass: 'policy',
        table: 'key_figures',
        location: loaded.key_figures.filePath,
        message: `Pass 4bo P9.04 prerequisite non-regression violation: expected >= 59 key_figures rows, got ${parsed.key_figures.length}`
      })
    }

    // Guard 6: Anti-double-count integrity lock protecting P4.14's $271.096B net off-BS contingent pool
    const p4boNetOffBsCount = parsed.structured_financing_deals.filter(
      (r) => r.include_in_net_off_bs_sum === true
    ).length
    if (p4boNetOffBsCount !== 8) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loaded.structured_financing_deals.filePath,
        message: `Pass 4bo P9.04 anti-double-count violation: expected exactly 8 structured_financing_deals with include_in_net_off_bs_sum === true, got ${p4boNetOffBsCount}`
      })
    }
  }

  // Pass 4bp: Ring 3D P9.05 Replicator Dynamics, Gaussian Tail Selection & Niche Lock-In Thresholds
  // (6 mechanical guards: src-p905-* provenance & zero-unreferenced, Finding #99 isolation & hygiene,
  // 3-mechanism cross-ring link lock, 10-section monograph lock, prerequisite non-regression, and mechanism check).
  const p4bpSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p905-')
  )
  const p4bpFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.05')
  if (p4bpSources.length > 0 || p4bpFindings.length > 0) {
    const p4bpPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bpGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4bpAdviceRe = /\binvestment advice\b/i
    const p4bpHexShaRe = /^[0-9a-f]{64}$/
    const p4bpRequiredMechanisms = [
      'mech-performative-niche-construction-power-ess',
      'mech-deflation-capex-margin-squeeze',
      'mech-founder-concentration-governance-drift'
    ] as const

    // Guard 1: src-p905-* provenance, zero-dup/bare-root URL, non-synthetic SHA, Wave-2-safe storage_mode
    if (p4bpSources.length < 40) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bp P9.05 source count violation: expected >= 40 src-p905-* rows, got ${p4bpSources.length}`
      })
    }
    const p4bpUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bpUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bpUrlOwners.set(url, arr)
    }
    const p4bpSourceIdSet = new Set<string>()
    for (const row of p4bpSources) {
      const sid = String(row.source_id ?? '?')
      p4bpSourceIdSet.add(sid)
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bpUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bp P9.05 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bp P9.05 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bp P9.05 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bpHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bp P9.05 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bp P9.05 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bp P9.05 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bp P9.05 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bp P9.05 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
    }

    // Guard 2: Paper XII Finding #99 (step_id === 'P9.05') isolation, paper_12, full 40/40 coverage & hygiene
    if (p4bpFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bp P9.05 Paper XII finding violation: missing synthesis_findings entry with step_id="P9.05"'
      })
    }
    const p4bpFindingSrcUnion = new Set<string>()
    const p4bpMechanismsSeen = new Set<string>()
    for (const row of p4bpFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP905 = srcIds.filter((s) => !s.startsWith('src-p905-'))
      if (nonP905.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bp P9.05 source-isolation violation: finding cites non-src-p905-* source(s) ${JSON.stringify(nonP905)}`
        })
      }
      for (const sid of srcIds) {
        if (sid.startsWith('src-p905-')) p4bpFindingSrcUnion.add(sid)
      }
      const paperIds = Array.isArray(row.paper_ids)
        ? row.paper_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (!paperIds.includes('paper_12')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.paper_ids`,
          message: 'Pass 4bp P9.05 Paper XII linkage violation: paper_ids must include "paper_12"'
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bp P9.05 baseline_or_prior_refuted violation: requires >= 20 chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bp P9.05 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bp P9.05 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bpPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bp anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bpGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bp Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bpAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bp non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bp finding hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
      if (Array.isArray(row.linked_mechanism_ids)) {
        for (const mid of row.linked_mechanism_ids) {
          if (typeof mid === 'string') p4bpMechanismsSeen.add(mid)
        }
      }
    }
    for (const sid of p4bpSourceIdSet) {
      if (!p4bpFindingSrcUnion.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${loaded.sources.filePath}#${sid}`,
          message: `Pass 4bp zero-unreferenced src-p905-* linkage violation: "${sid}" is not cited by any P9.05 synthesis_findings row`
        })
      }
    }

    // Guard 3: Cross-ring 3-mechanism link lock
    if (p4bpFindings.length > 0) {
      for (const reqMech of p4bpRequiredMechanisms) {
        if (!p4bpMechanismsSeen.has(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loaded.synthesis_findings.filePath,
            message: `Pass 4bp P9.05 mechanism-link violation: P9.05 findings must link "${reqMech}"`
          })
        }
      }
    }

    // Guard 4: 10-section monograph existence, size, encoding, hygiene & required anchors
    const p4bpMonographRel = 'content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md'
    const p4bpMonographAbs = join(rootDir, p4bpMonographRel)
    if (!existsSync(p4bpMonographAbs)) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: p4bpMonographRel,
        message: `Pass 4bp P9.05 monograph lock violation: missing "${p4bpMonographRel}"`
      })
    } else {
      const text = readFileSync(p4bpMonographAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 8000) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp P9.05 monograph size violation: "${p4bpMonographRel}" is under 8,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp P9.05 monograph portability violation: local file:// URI found in "${p4bpMonographRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp P9.05 monograph encoding violation: U+FFFD found in "${p4bpMonographRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bpMonographRel,
            message: `Pass 4bp P9.05 monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bpMonographRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp P9.05 monograph hygiene violation: bash-$-corrupted magnitude token in "${p4bpMonographRel}"`
        })
      }
      if (p4bpPopMythRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp anti-pop-science violation: banned pop-neuroscience cliché in "${p4bpMonographRel}"`
        })
      }
      if (p4bpGoldwaterRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp Goldwater-Rule violation: banned clinical label in "${p4bpMonographRel}"`
        })
      }
      if (p4bpAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: p4bpMonographRel,
          message: `Pass 4bp non-investment-advice violation: forbidden substring "investment advice" in "${p4bpMonographRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'Replicator',
        'Hopf',
        'Gaussian',
        'Perdomo',
        'Granovetter',
        'Falsification',
        'Pareto',
        'P9.06'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: p4bpMonographRel,
            message: `Pass 4bp P9.05 monograph anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    // Guard 5: Prerequisite table non-regression lock (7/7/7 balance + 10 circuits + 8 net off-BS deals)
    if (parsed.niche_construction_equilibria.length !== 21) {
      errors.push({
        pass: 'policy',
        table: 'niche_construction_equilibria',
        location: loaded.niche_construction_equilibria.filePath,
        message: `Pass 4bp P9.05 prerequisite non-regression violation: expected 21 niche_construction_equilibria rows, got ${parsed.niche_construction_equilibria.length}`
      })
    } else {
      const pEss = parsed.niche_construction_equilibria.filter(
        (r) => r.equilibrium_polarity === 'power_ess_lock_in'
      ).length
      const pCoop = parsed.niche_construction_equilibria.filter(
        (r) => r.equilibrium_polarity === 'cooperative_or_commons_equilibrium'
      ).length
      const pCont = parsed.niche_construction_equilibria.filter(
        (r) => r.equilibrium_polarity === 'contested_mixed_regime'
      ).length
      if (pEss !== 7 || pCoop !== 7 || pCont !== 7) {
        errors.push({
          pass: 'policy',
          table: 'niche_construction_equilibria',
          location: loaded.niche_construction_equilibria.filePath,
          message: `Pass 4bp P9.05 polarity balance violation: expected 7/7/7, got ${pEss}/${pCoop}/${pCont}`
        })
      }
    }
    if (parsed.neuromodulatory_loops.length !== 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bp P9.05 prerequisite non-regression violation: expected 10 neuromodulatory_loops rows, got ${parsed.neuromodulatory_loops.length}`
      })
    }
    const p4bpNetOffBsCount = parsed.structured_financing_deals.filter(
      (r) => r.include_in_net_off_bs_sum === true
    ).length
    if (p4bpNetOffBsCount !== 8) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loaded.structured_financing_deals.filePath,
        message: `Pass 4bp P9.05 anti-double-count violation: expected 8 structured_financing_deals with include_in_net_off_bs_sum === true, got ${p4bpNetOffBsCount}`
      })
    }

    // Guard 6: cross_ring_mechanisms backward-safe presence lock (structural_hypothesis pre-W3, upgraded post-W3)
    const p4bpMech = parsed.cross_ring_mechanisms.find((r) => r.id === 'mech-performative-niche-construction-power-ess')
    const p4bpAllowedStatuses = new Set(['structural_hypothesis', 'empirically_observed', 'partially_observed'])
    if (!p4bpMech || !p4bpAllowedStatuses.has(String(p4bpMech.empirical_status ?? ''))) {
      errors.push({
        pass: 'policy',
        table: 'cross_ring_mechanisms',
        location: loaded.cross_ring_mechanisms.filePath,
        message: `Pass 4bp P9.05 mechanism non-regression violation: mech-performative-niche-construction-power-ess missing or unexpected empirical_status="${String(p4bpMech?.empirical_status ?? 'missing')}"`
      })
    }
  }

  // Pass 4bq: Ring 3D P9.06 power_equilibria_and_coordination pre-registered forecasts, src-p906-* provenance,
  // Paper XII Finding #100 isolation, monograph hygiene & prerequisite non-regression (7 mechanical guards).
  const ring3dForecastDomain = 'power_equilibria_and_coordination'
  const ring3dForecasts = parsed.forecasts.filter((r) => r.forecast_domain === ring3dForecastDomain)
  if (ring3dForecasts.length > 0) {
    const p4bqPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bqGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4bqAdviceRe = /\binvestment advice\b/i
    const p4bqHexShaRe = /^[0-9a-f]{64}$/
    const p4bqForwardBuckets = ['2027_2028', '2029_2030', '2031_2035', '2036_2040_plus'] as const
    const p4bqQuarantinedMcRe = /\b(?:39163|38418)\b/

    const r3dPrereg = ring3dForecasts.filter((r) => r.forecaster_type === 'ai_research_preregistered')
    const r3dExternal = ring3dForecasts.filter((r) => r.forecaster_type !== 'ai_research_preregistered')
    const r3dExternalTypes = new Set(r3dExternal.map((r) => String(r.forecaster_type ?? '')))

    // Guard 1: Portfolio depth, 4 forward horizon buckets & >= 3 external forecaster_types
    if (r3dPrereg.length < 16) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loaded.forecasts.filePath,
        message: `Pass 4bq P9.06 portfolio violation: expected >= 16 ai_research_preregistered rows in ${ring3dForecastDomain}, got ${r3dPrereg.length}`
      })
    }
    for (const bucket of p4bqForwardBuckets) {
      if (!r3dPrereg.some((r) => r.horizon_bucket === bucket)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loaded.forecasts.filePath,
          message: `Pass 4bq P9.06 horizon coverage violation: forward bucket "${bucket}" requires >= 1 ai_research_preregistered row`
        })
      }
    }
    if (r3dExternal.length < 8 || r3dExternalTypes.size < 3) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loaded.forecasts.filePath,
        message: `Pass 4bq P9.06 external baseline violation: expected >= 8 external rows (got ${r3dExternal.length}) across >= 3 distinct forecaster_types (got ${r3dExternalTypes.size})`
      })
    }

    // Guard 2 & Guard 4 (preregistered): unique cluster, null issuer, linkage, strict band
    const r3dPreregClusters = new Map<string, string>()
    for (const row of r3dPrereg) {
      const fid = String(row.forecast_id ?? '?')
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const cluster = typeof row.question_cluster_id === 'string' ? row.question_cluster_id.trim() : ''
      if (!cluster) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message:
            'Pass 4bq P9.06 cluster violation: ai_research_preregistered row requires non-null question_cluster_id'
        })
      } else if (r3dPreregClusters.has(cluster)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 cluster violation: duplicate question_cluster_id "${cluster}" (also on "${r3dPreregClusters.get(cluster)}")`
        })
      } else {
        r3dPreregClusters.set(cluster, fid)
      }
      if (row.issuer_org_id !== null) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 preregistered issuer violation: "${fid}" ai_research_preregistered row requires issuer_org_id=null (got ${String(row.issuer_org_id)})`
        })
      }
      const linkedBlockers = Array.isArray(row.linked_blocker_ids) ? row.linked_blocker_ids : []
      const linkedRegimes = Array.isArray(row.linked_regime_ids) ? row.linked_regime_ids : []
      if (linkedBlockers.length < 1 || linkedRegimes.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 linkage violation: "${fid}" requires >= 1 linked_blocker_ids (got ${linkedBlockers.length}) and >= 1 linked_regime_ids (got ${linkedRegimes.length})`
        })
      }
      const pLow = typeof row.probability_low_0_to_1 === 'number' ? row.probability_low_0_to_1 : null
      const pMid = typeof row.probability_0_to_1 === 'number' ? row.probability_0_to_1 : Number.NaN
      const pHigh = typeof row.probability_high_0_to_1 === 'number' ? row.probability_high_0_to_1 : null
      if (pLow === null || pHigh === null || !(pLow < pMid && pMid < pHigh)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 probability band violation: "${fid}" requires strict low < prob < high (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
        })
      }
    }

    // External baselines linkage, band & paired clusters
    const p4bqAllowedNullBandIds = new Set(['fcst-mc-16005-iphone-search-2031', 'fcst-mc-6728-oss-imo-gold-2030'])
    const r3dPairedClusters = new Set<string>()
    for (const row of r3dExternal) {
      const fid = String(row.forecast_id ?? '?')
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const cluster = typeof row.question_cluster_id === 'string' ? row.question_cluster_id.trim() : ''
      if (!cluster) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message:
            'Pass 4bq P9.06 external cluster violation: external Ring 3D forecast row requires non-null question_cluster_id'
        })
      } else if (r3dPreregClusters.has(cluster)) {
        r3dPairedClusters.add(cluster)
      }
      const linkedBlockers = Array.isArray(row.linked_blocker_ids) ? row.linked_blocker_ids : []
      const linkedRegimes = Array.isArray(row.linked_regime_ids) ? row.linked_regime_ids : []
      if (linkedBlockers.length < 1 || linkedRegimes.length < 1) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 external linkage violation: "${fid}" requires >= 1 linked_blocker_ids (got ${linkedBlockers.length}) and >= 1 linked_regime_ids (got ${linkedRegimes.length})`
        })
      }
      const pLow = typeof row.probability_low_0_to_1 === 'number' ? row.probability_low_0_to_1 : null
      const pMid = typeof row.probability_0_to_1 === 'number' ? row.probability_0_to_1 : Number.NaN
      const pHigh = typeof row.probability_high_0_to_1 === 'number' ? row.probability_high_0_to_1 : null
      const isMetaculus = row.forecaster_type === 'metaculus_community'
      if ((pLow === null) !== (pHigh === null)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: loc,
          message: `Pass 4bq P9.06 external probability band violation: "${fid}" forbids partial one-sided band (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
        })
      } else if (pLow === null && pHigh === null) {
        if (!isMetaculus) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bq P9.06 external probability band violation: "${fid}" null band allowed only for forecaster_type="metaculus_community" (got "${String(row.forecaster_type)}")`
          })
        } else if (r3dExternal.length >= 8 && !p4bqAllowedNullBandIds.has(fid)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bq P9.06 external probability band violation: "${fid}" null band allowed only for continuous-CDF allowlisted Metaculus IDs`
          })
        }
      } else if (pLow !== null && pHigh !== null) {
        const validBand = isMetaculus ? pLow <= pMid && pMid <= pHigh && pLow < pHigh : pLow < pMid && pMid < pHigh
        if (!validBand) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bq P9.06 external probability band violation: "${fid}" invalid band (got low=${String(pLow)}, prob=${String(pMid)}, high=${String(pHigh)})`
          })
        }
      }
    }
    if (r3dPairedClusters.size < 4) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loaded.forecasts.filePath,
        message: `Pass 4bq P9.06 paired cluster violation: expected >= 4 paired preregistered-vs-external clusters, got ${r3dPairedClusters.size}`
      })
    }

    // Guard 3: Balanced retrospective calibration (>= 2 resolved 0 AND >= 2 resolved 1)
    const r3dResolved0 = ring3dForecasts.filter((r) => r.outcome_resolved === 0).length
    const r3dResolved1 = ring3dForecasts.filter((r) => r.outcome_resolved === 1).length
    if (r3dResolved0 < 2 || r3dResolved1 < 2) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: loaded.forecasts.filePath,
        message: `Pass 4bq P9.06 calibration balance violation: requires >= 2 outcome_resolved=0 (got ${r3dResolved0}) and >= 2 outcome_resolved=1 (got ${r3dResolved1})`
      })
    }

    // Guard 4 (prose hygiene, source isolation & WAF-403 quarantine across all Ring 3D forecasts)
    const r3dCitedSources = new Set<string>()
    for (const row of ring3dForecasts) {
      const fid = String(row.forecast_id ?? '?')
      const loc = `${loaded.forecasts.filePath}#${fid}`
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      if (sid) {
        r3dCitedSources.add(sid)
        if (!sid.startsWith('src-p906-')) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bq P9.06 source-isolation violation: "${fid}" cites non-src-p906-* source "${sid}"`
          })
        }
        if (p4bqQuarantinedMcRe.test(sid)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: loc,
            message: `Pass 4bq P9.06 quarantined source violation: "${fid}" must not cite WAF-403 Metaculus question (${sid})`
          })
        }
      }
      for (const field of [
        'question_text',
        'resolution_threshold',
        'resolution_criteria_summary',
        'rationale_and_anchor_summary',
        'counter_evidence_summary'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bqPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: `${loc}.${field}`,
            message: `Pass 4bq anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bqGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: `${loc}.${field}`,
            message: `Pass 4bq Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bqAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: `${loc}.${field}`,
            message: `Pass 4bq non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: `${loc}.${field}`,
            message: `Pass 4bq hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }

    // Guard 5: src-p906-* provenance, zero-dup/bare-root URL, non-synthetic SHA, Wave-2-safe storage & 100% linkage
    const p4bqSources = parsed.sources.filter(
      (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p906-')
    )
    if (p4bqSources.length < 38) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bq P9.06 source count violation: expected >= 38 src-p906-* rows, got ${p4bqSources.length}`
      })
    }
    const p4bqUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4bqUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4bqUrlOwners.set(url, arr)
    }

    // Guard 6: Paper XII Finding #100 (step_id === 'P9.06') isolation, cross-ring coverage & hygiene
    const p4bqFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P9.06')
    if (p4bqFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bq P9.06 Paper XII finding violation: missing synthesis_findings entry with step_id="P9.06"'
      })
    }
    const p4bqFindingSrcUnion = new Set<string>()
    for (const row of p4bqFindings) {
      const fid = String(row.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (row.finding_kind !== 'policy_or_macro_verdict') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.finding_kind`,
          message: `Pass 4bq P9.06 finding_kind violation: expected "policy_or_macro_verdict", got "${String(row.finding_kind)}"`
        })
      }
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []
      const nonP906 = srcIds.filter((s) => !s.startsWith('src-p906-'))
      if (nonP906.length > 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bq P9.06 source-isolation violation: finding cites non-src-p906-* source(s) ${JSON.stringify(nonP906)}`
        })
      }
      for (const sid of srcIds) {
        if (sid.startsWith('src-p906-')) p4bqFindingSrcUnion.add(sid)
      }
      const rings = Array.isArray(row.rings)
        ? new Set(row.rings.filter((v): v is string => typeof v === 'string'))
        : new Set<string>()
      const otherRings = [...rings].filter((r) => r !== '3D')
      if (!rings.has('3D') || otherRings.length < 2) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.rings`,
          message: `Pass 4bq P9.06 cross-ring violation: rings must include "3D" and >= 2 other distinct rings (got ${JSON.stringify([...rings])})`
        })
      }
      const paperIds = Array.isArray(row.paper_ids)
        ? row.paper_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (!paperIds.includes('paper_9') || !paperIds.includes('paper_12')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.paper_ids`,
          message: 'Pass 4bq P9.06 Paper XII linkage violation: paper_ids must include both "paper_9" and "paper_12"'
        })
      }
      const mechIds = Array.isArray(row.linked_mechanism_ids)
        ? row.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
        : []
      if (!mechIds.includes('mech-performative-niche-construction-power-ess')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.linked_mechanism_ids`,
          message:
            'Pass 4bq P9.06 mechanism-link violation: finding must link "mech-performative-niche-construction-power-ess"'
        })
      }
      const baseline = typeof row.baseline_or_prior_refuted === 'string' ? row.baseline_or_prior_refuted.trim() : ''
      if (baseline.length < 20) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.baseline_or_prior_refuted`,
          message: `Pass 4bq P9.06 baseline_or_prior_refuted violation: requires >= 20 chars (got ${baseline.length})`
        })
      }
      const counterEv =
        typeof row.counter_evidence_and_limits === 'string' ? row.counter_evidence_and_limits.trim() : ''
      if (counterEv.length < 120) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.counter_evidence_and_limits`,
          message: `Pass 4bq P9.06 counter-evidence length violation: requires >= 120 chars (got ${counterEv.length})`
        })
      }
      const falsify = typeof row.falsification_trigger === 'string' ? row.falsification_trigger.trim() : ''
      if (falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${loc}.falsification_trigger`,
          message: `Pass 4bq P9.06 falsification_trigger length violation: requires >= 80 chars (got ${falsify.length})`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof row[field] === 'string' ? row[field] : ''
        if (p4bqPopMythRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bq anti-pop-science violation: banned pop-neuroscience cliché detected in "${field}"`
          })
        }
        if (p4bqGoldwaterRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bq Goldwater-Rule violation: banned clinical label detected in "${field}"`
          })
        }
        if (p4bqAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bq non-investment-advice violation: forbidden substring "investment advice" in "${field}"`
          })
        }
        if (p4bdBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bq finding hygiene violation: bash-$-corrupted magnitude token detected in "${field}"`
          })
        }
      }
    }

    for (const row of p4bqSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4bqUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq P9.06 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bq P9.06 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq P9.06 provenance violation: invalid canonical_url "${url}"`
        })
      }
      if (row.content_sha256 === null) {
        let hostname = ''
        try {
          hostname = new URL(url).hostname
        } catch {
          hostname = ''
        }
        if (hostname === 'api.openalex.org') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bq P9.06 SHA-256 violation: "${sid}" on OpenAlex CC0 cannot have null content_sha256`
          })
        }
      } else if (typeof row.content_sha256 !== 'string' || !p4bqHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq P9.06 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bq P9.06 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bq P9.06 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const allowedMode =
        mode === 'structured_digest_only' || (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq P9.06 storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}"`
        })
      }
      if (
        typeof row.local_path !== 'string' ||
        row.local_path.trim().length === 0 ||
        !row.local_path.startsWith('content/sources/')
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq P9.06 local_path violation: "${sid}" requires a non-empty content/sources/... local_path`
        })
      }
      if (!r3dCitedSources.has(sid) && !p4bqFindingSrcUnion.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bq zero-unreferenced src-p906-* linkage violation: "${sid}" is not cited by any power_equilibria_and_coordination forecast or P9.06 finding`
        })
      }
    }

    // Guard 7: Monograph existence, size, encoding, hygiene, required anchors & prerequisite non-regression
    const p4bqMonographRel = 'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'
    const p4bqMonographAbs = join(rootDir, p4bqMonographRel)
    if (!existsSync(p4bqMonographAbs)) {
      errors.push({
        pass: 'policy',
        table: 'forecasts',
        location: p4bqMonographRel,
        message: `Pass 4bq P9.06 monograph lock violation: missing "${p4bqMonographRel}"`
      })
    } else {
      const text = readFileSync(p4bqMonographAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 8000) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq P9.06 monograph size violation: "${p4bqMonographRel}" is under 8,000 bytes`
        })
      }
      if (p4bdLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq P9.06 monograph portability violation: local file:// URI found in "${p4bqMonographRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq P9.06 monograph encoding violation: U+FFFD found in "${p4bqMonographRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: p4bqMonographRel,
            message: `Pass 4bq P9.06 monograph encoding violation: disallowed control char 0x${code.toString(16)} in "${p4bqMonographRel}"`
          })
          break
        }
      }
      if (p4bdBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq P9.06 monograph hygiene violation: bash-$-corrupted magnitude token in "${p4bqMonographRel}"`
        })
      }
      if (p4bqPopMythRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq anti-pop-science violation: banned pop-neuroscience cliché in "${p4bqMonographRel}"`
        })
      }
      if (p4bqGoldwaterRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq Goldwater-Rule violation: banned clinical label in "${p4bqMonographRel}"`
        })
      }
      if (p4bqAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'forecasts',
          location: p4bqMonographRel,
          message: `Pass 4bq non-investment-advice violation: forbidden substring "investment advice" in "${p4bqMonographRel}"`
        })
      }
      const lowerText = text.toLowerCase()
      for (const anchor of [
        'power_equilibria_and_coordination',
        'Brier',
        'Metaculus',
        'Open-Weight',
        'Treaty',
        'Counter-Evidence',
        'Falsification',
        'P9.05'
      ]) {
        if (!lowerText.includes(anchor.toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: p4bqMonographRel,
            message: `Pass 4bq P9.06 monograph anchor violation: missing required section anchor "${anchor}"`
          })
        }
      }
    }

    if (parsed.niche_construction_equilibria.length !== 21) {
      errors.push({
        pass: 'policy',
        table: 'niche_construction_equilibria',
        location: loaded.niche_construction_equilibria.filePath,
        message: `Pass 4bq P9.06 prerequisite non-regression violation: expected 21 niche_construction_equilibria rows, got ${parsed.niche_construction_equilibria.length}`
      })
    }
    if (parsed.neuromodulatory_loops.length !== 10) {
      errors.push({
        pass: 'policy',
        table: 'neuromodulatory_loops',
        location: loaded.neuromodulatory_loops.filePath,
        message: `Pass 4bq P9.06 prerequisite non-regression violation: expected 10 neuromodulatory_loops rows, got ${parsed.neuromodulatory_loops.length}`
      })
    }
    const p4bqNetOffBsCount = parsed.structured_financing_deals.filter(
      (r) => r.include_in_net_off_bs_sum === true
    ).length
    if (p4bqNetOffBsCount !== 8) {
      errors.push({
        pass: 'policy',
        table: 'structured_financing_deals',
        location: loaded.structured_financing_deals.filePath,
        message: `Pass 4bq P9.06 anti-double-count violation: expected 8 structured_financing_deals with include_in_net_off_bs_sum === true, got ${p4bqNetOffBsCount}`
      })
    }
  }

  // Pass 4br: Consolidated Phase 9 (Ring 3D — Paper IX) Wave 1-4 Spine, Dossier, Coupling & Universal Provenance Locks
  const p4brSources = parsed.sources.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p9'))
  if (
    p4brSources.length > 0 ||
    (parsed.neuromodulatory_loops.length >= 10 && parsed.niche_construction_equilibria.length >= 21)
  ) {
    const p4brLowerHexShaRe = /^[0-9a-f]{64}$/
    const p4brGenericHubPaths = new Set(['', '/', '/press', '/press/', '/investors', '/investors/'])
    const p4brWaf403NullIds = new Set(['src-p906-ca-sb53-2025', 'src-p906-mc-38597-us-gov-veto'])
    const p4brBioCulturalScales = new Set(['biological_primate', 'cultural_intergenerational'])
    const p4brStewardOrgIds = [
      'arxiv',
      'cern',
      'iaea',
      'ietf',
      'linux-foundation',
      'w3c',
      'wikimedia-foundation'
    ] as const
    const p4brLayer6SpofIds = new Set([
      'dexterous-tactile-hands',
      'ndfeb-rare-earth-magnets',
      'precision-robot-actuators'
    ])
    const p4brCoupledBlockers = new Set([
      'blk/liability-insurability-trust',
      'blk/geopolitical-chokepoint-shock',
      'blk/adversarial-agentic-security'
    ])
    const p4brPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4brGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4brAdviceRe = /\binvestment advice\b/i
    const p4brPaperX9697Re = /Paper X Finding #9[67]\b/
    const p4brEvolutionaryFiles = [
      'content/evolutionary-dynamics/README.md',
      'content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md',
      'content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md',
      'content/evolutionary-dynamics/performative-niche-construction-framework.md',
      'content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md',
      'content/evolutionary-dynamics/structural-non-moralism-frontier-ai-capital.md',
      'content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md',
      'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'
    ] as const

    // Guard 4: Universal src-p9* provenance, case-insensitive hub-URL & zero-synthetic-SHA lock
    // Note: local_path === null stays valid for non-src-p9* rows (pipeline.test.ts minimal fixtures & Phases 10-13).
    const p4brUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4brUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4brUrlOwners.set(url, arr)
    }
    for (const row of p4brSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4brUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4br Phase 9 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (p4brGenericHubPaths.has(parsedUrl.pathname.trim().toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4br Phase 9 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4br Phase 9 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      if (mode === 'metadata_only') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4br Phase 9 provenance violation: storage_mode="metadata_only" regression on "${sid}"`
        })
      } else if (
        mode !== 'structured_digest_only' &&
        !(mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      ) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4br Phase 9 provenance violation: disallowed storage_mode="${mode}" with license_spdx="${spdx}" on "${sid}"`
        })
      }
      if (row.content_sha256 !== null && row.content_sha256 !== undefined) {
        if (typeof row.content_sha256 !== 'string' || !p4brLowerHexShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4br Phase 9 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
          })
        } else {
          if (p4bdRepeatedShaRe.test(row.content_sha256)) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message: `Pass 4br Phase 9 repeated-char SHA violation on "${sid}"`
            })
          }
          const syntheticHash = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          if (row.content_sha256 === syntheticHash) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message:
                'Pass 4br Phase 9 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
            })
          }
        }
      }
    }

    // Guard 5: Honest-null SHA & 100% OpenAlex paper citation boundary (gated on >= 300 src-p9* sources)
    if (p4brSources.length >= 300) {
      for (const row of p4brSources) {
        const sid = String(row.source_id ?? '?')
        const loc = `${loaded.sources.filePath}#${sid}`
        if (row.content_sha256 === null && !p4brWaf403NullIds.has(sid)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4br Phase 9 honest-null SHA violation: non-whitelisted source "${sid}" cannot have null content_sha256`
          })
        }
        if (row.source_kind === 'paper' && (row.citation_count === null || row.citation_count === undefined)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4br Phase 9 honest-null citation violation: paper "${sid}" requires non-null OpenAlex citation_count`
          })
        }
      }
    }

    // Guards 1-3: Gated on full Ring 3D spine (neuromodulatory_loops >= 10 && niche_construction_equilibria >= 21)
    if (parsed.neuromodulatory_loops.length >= 10 && parsed.niche_construction_equilibria.length >= 21) {
      // Guard 1: Wave 1 Ring 3D Spine (15/15 inst. orgs, 6/6 bio/cultural [], 7/7 stewards, >=16 milestones)
      const referencedOrgs = new Set<string>()
      for (const c of parsed.niche_construction_equilibria) {
        const cid = String(c.case_id ?? '?')
        const scale = String(c.domain_scale ?? '')
        const orgs = Array.isArray(c.linked_org_ids)
          ? c.linked_org_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : []
        for (const oid of orgs) referencedOrgs.add(oid)
        if (p4brBioCulturalScales.has(scale)) {
          if (orgs.length > 0) {
            errors.push({
              pass: 'policy',
              table: 'niche_construction_equilibria',
              location: `${loaded.niche_construction_equilibria.filePath}#${cid}`,
              message: `Pass 4br Wave 1 spine violation: biological/cultural case "${cid}" must keep linked_org_ids empty (got ${JSON.stringify(orgs)})`
            })
          }
        } else if (orgs.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'niche_construction_equilibria',
            location: `${loaded.niche_construction_equilibria.filePath}#${cid}`,
            message: `Pass 4br Wave 1 spine violation: modern institutional case "${cid}" requires >= 1 linked_org_ids`
          })
        }
      }

      const sourceById = new Map<string, ParsedRow>()
      for (const s of parsed.sources) {
        if (typeof s.source_id === 'string') sourceById.set(s.source_id, s)
      }
      const figureIdSet = new Set(parsed.key_figures.map((r) => String(r.id ?? '')).filter(Boolean))
      const platformIdSet = new Set(parsed.robot_platforms.map((r) => String(r.id ?? '')).filter(Boolean))
      const embodiedIdSet = new Set(parsed.embodied_models.map((r) => String(r.id ?? '')).filter(Boolean))
      const longWaveIdSet = new Set(parsed.long_waves.map((r) => String(r.id ?? '')).filter(Boolean))
      const brainIdSet = new Set(parsed.brain_subsystems.map((r) => String(r.id ?? '')).filter(Boolean))

      const p4brMilestones = parsed.milestones.filter(
        (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p9')
      )
      if (p4brMilestones.length < 16) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: loaded.milestones.filePath,
          message: `Pass 4br Wave 1 milestones violation: expected >= 16 Ring 3D milestones, got ${p4brMilestones.length}`
        })
      }
      const p4brEpochs = new Set<string>()
      for (const m of p4brMilestones) {
        const eid = String(m.event_id ?? '?')
        if (typeof m.epoch_id === 'string' && m.epoch_id.length > 0) p4brEpochs.add(m.epoch_id)
        const src = sourceById.get(String(m.source_id ?? ''))
        if (!src || typeof src.content_sha256 !== 'string' || !p4brLowerHexShaRe.test(src.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: `${loaded.milestones.filePath}#${eid}`,
            message: `Pass 4br Wave 1 milestones provenance violation: "${eid}" requires SHA-verified source "${String(m.source_id ?? '')}"`
          })
        }
        const linked = Array.isArray(m.linked_entity_ids)
          ? m.linked_entity_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : []
        if (linked.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: `${loaded.milestones.filePath}#${eid}`,
            message: `Pass 4br Wave 1 milestones violation: Ring 3D milestone "${eid}" requires >= 1 linked_entity_ids`
          })
        }
        for (const id of linked) referencedOrgs.add(id)
        const bleed = linked.filter(
          (id) =>
            figureIdSet.has(id) ||
            platformIdSet.has(id) ||
            embodiedIdSet.has(id) ||
            p4brLayer6SpofIds.has(id) ||
            longWaveIdSet.has(id) ||
            brainIdSet.has(id)
        )
        if (bleed.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: `${loaded.milestones.filePath}#${eid}`,
            message: `Pass 4br Wave 1 milestones isolation violation: "${eid}" bleeds Phase 3-8 entity ID(s) ${JSON.stringify(bleed)}`
          })
        }
        for (const field of ['title', 'summary'] as const) {
          const val = typeof m[field] === 'string' ? m[field] : ''
          if (p4brPopMythRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'milestones',
              location: `${loaded.milestones.filePath}#${eid}.${field}`,
              message: `Pass 4br anti-pop-science violation: banned pop-neuroscience cliché detected in Ring 3D milestone "${eid}.${field}"`
            })
          }
          if (p4brGoldwaterRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'milestones',
              location: `${loaded.milestones.filePath}#${eid}.${field}`,
              message: `Pass 4br Goldwater-Rule violation: banned clinical label detected in Ring 3D milestone "${eid}.${field}"`
            })
          }
          if (p4brAdviceRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'milestones',
              location: `${loaded.milestones.filePath}#${eid}.${field}`,
              message: `Pass 4br non-investment-advice violation: forbidden substring "investment advice" in Ring 3D milestone "${eid}.${field}"`
            })
          }
          if (p4bdBashDollarRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'milestones',
              location: `${loaded.milestones.filePath}#${eid}.${field}`,
              message: `Pass 4br prose hygiene violation: bash-$-corrupted magnitude token detected in Ring 3D milestone "${eid}.${field}"`
            })
          }
        }
      }
      if (p4brEpochs.size < 5) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: loaded.milestones.filePath,
          message: `Pass 4br Wave 1 milestones epoch violation: expected 5/5 distinct epochs, got ${p4brEpochs.size}`
        })
      }

      const orgById = new Map<string, ParsedRow>()
      for (const row of parsed.orgs) {
        if (typeof row.id === 'string') orgById.set(row.id, row)
      }
      for (const orgId of p4brStewardOrgIds) {
        const org = orgById.get(orgId)
        if (!org) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4br Wave 1 steward org violation: missing org "${orgId}"`
          })
          continue
        }
        const urls = Array.isArray(org.official_urls)
          ? org.official_urls.filter((u): u is string => typeof u === 'string')
          : []
        if (!urls.some((u) => /^https:\/\/\S+/i.test(u))) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4br Wave 1 steward org violation: org "${orgId}" lacks an https:// official_urls entry`
          })
        }
        if (!referencedOrgs.has(orgId)) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4br Wave 1 steward org violation: org "${orgId}" is unreferenced in Ring 3D equilibria/milestones`
          })
        }
      }

      // Guard 2: Wave 3/4 Ring 3D Dossiers, Catalog (10/10 + 21/21 Anchors) & Master Index Parity
      const loopIds = parsed.neuromodulatory_loops.map((r) => String(r.id ?? '')).filter(Boolean)
      const caseIds = parsed.niche_construction_equilibria.map((r) => String(r.case_id ?? '')).filter(Boolean)
      for (const relPath of p4brEvolutionaryFiles) {
        const absPath = join(rootDir, relPath)
        if (!existsSync(absPath)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier violation: missing "${relPath}"`
          })
          continue
        }
        const text = readFileSync(absPath, 'utf-8')
        if (Buffer.byteLength(text, 'utf-8') < 10_000) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier violation: "${relPath}" is under 10,000 bytes`
          })
        }
        if (
          !/strictly academic|neurobiolog|anti-pop-science|compliance/i.test(text) ||
          !/goldwater|accountability|non-moralism|non-investment-advice|portfolio guidance/i.test(text)
        ) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier violation: "${relPath}" missing scope or accountability/Goldwater restraint banner`
          })
        }
        if (p4bdLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier portability violation: local file:// URI in "${relPath}"`
          })
        }
        if (text.includes('\uFFFD')) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier encoding violation: U+FFFD in "${relPath}"`
          })
        }
        for (let i = 0; i < text.length; i += 1) {
          const code = text.charCodeAt(i)
          if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
            errors.push({
              pass: 'policy',
              table: 'neuromodulatory_loops',
              location: relPath,
              message: `Pass 4br Wave 3 dossier encoding violation: control char 0x${code.toString(16)} in "${relPath}"`
            })
            break
          }
        }
        if (p4bdBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier hygiene violation: bash-$-corrupted token in "${relPath}"`
          })
        }
        if (p4brGoldwaterRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier Goldwater-Rule violation: banned clinical label in "${relPath}"`
          })
        }
        if (p4brAdviceRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier non-investment-advice violation: banned phrase in "${relPath}"`
          })
        }
        const popCheckText = relPath.endsWith('neuromodulatory-loops-and-equilibria-catalog.md')
          ? text
              .split('\n')
              .filter((line) => !line.trimStart().startsWith('- **Popular Myth Corrected**:'))
              .join('\n')
          : text
        if (p4brPopMythRe.test(popCheckText)) {
          errors.push({
            pass: 'policy',
            table: 'neuromodulatory_loops',
            location: relPath,
            message: `Pass 4br Wave 3 dossier anti-pop-science violation: affirmative myth cliché in "${relPath}"`
          })
        }
        if (relPath.endsWith('neuromodulatory-loops-and-equilibria-catalog.md')) {
          for (const lid of loopIds) {
            if (!text.includes(`{#${lid}}`)) {
              errors.push({
                pass: 'policy',
                table: 'neuromodulatory_loops',
                location: relPath,
                message: `Pass 4br Wave 3 catalog anchor violation: missing "{#${lid}}" in "${relPath}"`
              })
            }
          }
          for (const cid of caseIds) {
            if (!text.includes(`{#${cid}}`)) {
              errors.push({
                pass: 'policy',
                table: 'niche_construction_equilibria',
                location: relPath,
                message: `Pass 4br Wave 3 catalog anchor violation: missing "{#${cid}}" in "${relPath}"`
              })
            }
          }
        }
        if (relPath.endsWith('content/evolutionary-dynamics/README.md')) {
          for (const sibling of p4brEvolutionaryFiles.slice(1)) {
            const base = sibling.split('/').pop() ?? ''
            if (!text.includes(base)) {
              errors.push({
                pass: 'policy',
                table: 'neuromodulatory_loops',
                location: relPath,
                message: `Pass 4br Wave 3 index parity violation: README missing link to "${base}"`
              })
            }
          }
          if (!text.includes('../audits/phase9-coverage-inventory.md')) {
            errors.push({
              pass: 'policy',
              table: 'neuromodulatory_loops',
              location: relPath,
              message: 'Pass 4br Wave 3 index parity violation: README missing phase9-coverage-inventory.md link'
            })
          }
          for (const m of p4brMilestones) {
            const eid = String(m.event_id ?? '')
            if (eid && !text.includes(eid)) {
              errors.push({
                pass: 'policy',
                table: 'milestones',
                location: relPath,
                message: `Pass 4br Wave 3 index parity violation: README missing milestone "${eid}"`
              })
            }
          }
        }
        if (
          (relPath.endsWith('performative-niche-construction-framework.md') ||
            relPath.endsWith('power-ess-vs-cooperative-equilibria.md')) &&
          p4brPaperX9697Re.test(text)
        ) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: relPath,
            message: `Pass 4br Wave 3 Paper XII label violation: stale "Paper X Finding #96/#97" in "${relPath}"`
          })
        }
        if (
          relPath.endsWith('preregistered-power-equilibria-forecasts.md') &&
          (text.includes('Handoff to Convergence Wave 4') || text.includes('Immediate Next Gate — Convergence Wave 4'))
        ) {
          errors.push({
            pass: 'policy',
            table: 'forecasts',
            location: relPath,
            message: 'Pass 4br Wave 4 handoff violation: stale Convergence Wave 4 handoff text remains in P9.06'
          })
        }
      }

      // Guard 3: Paper XII P9.01-P9.06 Hygiene, mech-performative-niche-construction-power-ess & Non-Ring-2 Blocker Isolation
      for (const stepId of ['P9.01', 'P9.02', 'P9.03', 'P9.04', 'P9.05', 'P9.06'] as const) {
        const matches = parsed.synthesis_findings.filter((r) => r.step_id === stepId)
        if (matches.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loaded.synthesis_findings.filePath}#${stepId}`,
            message: `Pass 4br Wave 3 findings violation: missing Paper XII finding for "${stepId}"`
          })
          continue
        }
        for (const f of matches) {
          const fid = String(f.finding_id ?? '?')
          const srcIds = Array.isArray(f.source_ids)
            ? f.source_ids.filter((v): v is string => typeof v === 'string')
            : []
          const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
          const counterEv =
            typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
          const trigger = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
          if (srcIds.length === 0 || baseline.length === 0 || counterEv.length === 0 || trigger.length === 0) {
            errors.push({
              pass: 'policy',
              table: 'synthesis_findings',
              location: `${loaded.synthesis_findings.filePath}#${fid}`,
              message: `Pass 4br Wave 3 findings violation: "${fid}" missing source_ids, baseline_or_prior_refuted, counter_evidence_and_limits, or falsification_trigger`
            })
          }
          for (const field of [
            'title',
            'headline_claim',
            'quantitative_effect_summary',
            'baseline_or_prior_refuted',
            'counter_evidence_and_limits',
            'falsification_trigger'
          ] as const) {
            const val = typeof f[field] === 'string' ? f[field] : ''
            const checkPopMyth = !(stepId === 'P9.01' && field === 'baseline_or_prior_refuted')
            if (
              p4bdBashDollarRe.test(val) ||
              (checkPopMyth && p4brPopMythRe.test(val)) ||
              p4brGoldwaterRe.test(val) ||
              p4brAdviceRe.test(val)
            ) {
              errors.push({
                pass: 'policy',
                table: 'synthesis_findings',
                location: `${loaded.synthesis_findings.filePath}#${fid}.${field}`,
                message: `Pass 4br Wave 3 findings hygiene violation: bash-dollar, pop-myth, Goldwater, or banned advice phrase in "${field}"`
              })
            }
          }
        }
      }

      const p4brMech = parsed.cross_ring_mechanisms.find(
        (r) => r.id === 'mech-performative-niche-construction-power-ess'
      )
      if (!p4brMech) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: loaded.cross_ring_mechanisms.filePath,
          message: 'Pass 4br Wave 3 mechanism violation: missing mech-performative-niche-construction-power-ess'
        })
      } else {
        const mSrcs = Array.isArray(p4brMech.source_ids)
          ? p4brMech.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const mBlks = Array.isArray(p4brMech.linked_blocker_ids)
          ? p4brMech.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
          : []
        const mP9 = mSrcs.filter((s) => s.startsWith('src-p9'))
        const mBanned = mSrcs.filter((s) => p4brWaf403NullIds.has(s))
        const mElast =
          typeof p4brMech.quantified_elasticity_or_threshold === 'string'
            ? p4brMech.quantified_elasticity_or_threshold.trim()
            : ''
        const mCounter =
          typeof p4brMech.counter_mechanism_notes === 'string' ? p4brMech.counter_mechanism_notes.trim() : ''
        if (
          p4brMech.empirical_status !== 'empirically_observed' ||
          mBlks.length < 4 ||
          mP9.length < 18 ||
          mElast.length === 0 ||
          mCounter.length === 0 ||
          mBanned.length > 0
        ) {
          errors.push({
            pass: 'policy',
            table: 'cross_ring_mechanisms',
            location: `${loaded.cross_ring_mechanisms.filePath}#mech-performative-niche-construction-power-ess`,
            message: `Pass 4br Wave 3 mechanism violation: status=${String(p4brMech.empirical_status)}, blockers=${mBlks.length}, p9=${mP9.length}, banned=${JSON.stringify(mBanned)}`
          })
        }
      }

      for (const blkId of p4brCoupledBlockers) {
        const blk = parsed.blockers.find((r) => r.id === blkId)
        if (!blk) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${blkId}`,
            message: `Pass 4br Wave 3 blocker violation: missing "${blkId}"`
          })
          continue
        }
        const bSrcs = Array.isArray(blk.source_ids)
          ? blk.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const bP9 = bSrcs.filter((s) => s.startsWith('src-p9'))
        const bBanned = bSrcs.filter((s) => p4brWaf403NullIds.has(s))
        if (bP9.length < 8 || bBanned.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${blkId}`,
            message: `Pass 4br Wave 3 blocker coupling violation: "${blkId}" requires >= 8 src-p9* (got ${bP9.length}) and 0 WAF-403 IDs (got ${JSON.stringify(bBanned)})`
          })
        }
      }
      for (const blk of parsed.blockers) {
        const bid = String(blk.id ?? '?')
        if (p4brCoupledBlockers.has(bid)) continue
        const bSrcs = Array.isArray(blk.source_ids)
          ? blk.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        const bleed = bSrcs.filter((s) => s.startsWith('src-p9'))
        if (bleed.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${bid}`,
            message: `Pass 4br Wave 3 blocker isolation violation: non-coupled blocker "${bid}" (ring "${String(blk.ring ?? '')}") bleeds src-p9* ID(s) ${JSON.stringify(bleed)}`
          })
        }
      }
    }
  }

  // Pass 4bs: P10.01 Ring 2C Pre-Web, Desktop & Video Game Annual Software Release Census (6 mechanical guards)
  const p4bsSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1001-')
  )
  const p4bsSeries = parsed.software_supply_series.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1001-')
  )
  const p4bsFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.01')
  if (parsed.software_supply_series.length > 0 || p4bsSources.length > 0 || p4bsFindings.length > 0) {
    const p4bsHexShaRe = /^[0-9a-f]{64}$/
    const p4bsRepeatedShaRe = /^(.)\1{63}$/
    const p4bsBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bsLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4bsAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4bsRequiredRegistries = ['wikidata', 'internet_archive', 'steam', 'other_open_registry'] as const
    const p4bsRequiredSegments = [
      'b2b_web_saas',
      'desktop_creative_os_devtools',
      'games_drm_storefronts',
      'oss_local_first'
    ] as const
    const p4bsRequiredEras = ['pre_ai', 'ai_era', 'spanning'] as const
    const p4bsReservedPhase11Registries = new Set(['product_hunt', 'yc_directory'])
    const isP4bsSnapshot = (metricName: string): boolean =>
      metricName.endsWith('_cumulative') || metricName.includes('_median_') || metricName.endsWith('_share_pct')

    // Guard 1: Multi-frame coverage (>= 450 src-p1001-* rows, 4 registries, 4 segments, 3 eras, 1948-2026)
    const p4bsRegistriesSeen = new Set<string>()
    const p4bsSegmentsSeen = new Set<string>()
    const p4bsErasSeen = new Set<string>()
    let p4bsMinYear = Number.POSITIVE_INFINITY
    let p4bsMaxYear = Number.NEGATIVE_INFINITY
    if (p4bsSeries.length < 450) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bs coverage violation: expected >= 450 src-p1001-* software_supply_series rows, got ${p4bsSeries.length}`
      })
    }

    // Guard 2 & 3: Era boundaries, bilateral caveats (>= 40 chars), uniqueness & prose hygiene
    const p4bsCompositeKeys = new Set<string>()
    const p4bsCitedIds = new Set<string>()
    for (const row of p4bsSeries) {
      const recId = String(row.record_id ?? '?')
      const registry = String(row.registry_source ?? '')
      const segment = String(row.segment ?? '')
      const era = String(row.era_class ?? '')
      const period = String(row.period ?? '')
      const metric = String(row.metric_name ?? '')
      const sourceId = String(row.source_id ?? '')
      const samplingNotes = typeof row.sampling_frame_notes === 'string' ? row.sampling_frame_notes.trim() : ''
      const caveat = typeof row.left_truncation_caveat === 'string' ? row.left_truncation_caveat.trim() : ''
      const loc = `${loaded.software_supply_series.filePath}#${recId}`

      p4bsRegistriesSeen.add(registry)
      p4bsSegmentsSeen.add(segment)
      p4bsErasSeen.add(era)
      if (sourceId) p4bsCitedIds.add(sourceId)
      if (p4bsReservedPhase11Registries.has(registry)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.registry_source`,
          message: `Pass 4bs Phase 11 reservation violation: reserved registry_source "${registry}" is forbidden on src-p1001-* supply rows`
        })
      }

      const yearInt = Number.parseInt(period.slice(0, 4), 10)
      if (Number.isInteger(yearInt)) {
        if (yearInt < p4bsMinYear) p4bsMinYear = yearInt
        if (yearInt > p4bsMaxYear) p4bsMaxYear = yearInt
        const snapshot = isP4bsSnapshot(metric)
        const expectedEra = snapshot ? 'spanning' : yearInt <= 2022 ? 'pre_ai' : 'ai_era'
        if (era !== expectedEra) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: loc,
            message: `Pass 4bs era_class boundary violation: "${recId}" (${metric}, period=${period}) has era_class="${era}", expected "${expectedEra}"`
          })
        }
      }

      if (samplingNotes.length < 40) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.sampling_frame_notes`,
          message: `Pass 4bs sampling_frame_notes violation: expected >= 40 chars, got ${samplingNotes.length}`
        })
      }
      if (caveat.length < 40) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.left_truncation_caveat`,
          message: `Pass 4bs left_truncation_caveat violation: expected >= 40 chars, got ${caveat.length}`
        })
      }

      const compositeKey = `${registry}|${segment}|${metric}|${period}`
      if (p4bsCompositeKeys.has(compositeKey)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loc,
          message: `Pass 4bs duplicate key violation: duplicate (registry_source, segment, metric_name, period) "${compositeKey}"`
        })
      } else {
        p4bsCompositeKeys.add(compositeKey)
      }

      for (const [field, text] of [
        ['sampling_frame_notes', samplingNotes],
        ['left_truncation_caveat', caveat]
      ] as const) {
        if (p4bsAdviceRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bs non-investment-advice violation: banned advice phrase in "${field}"`
          })
        }
        if (p4bsBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bs prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
        if (p4bsLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bs portability violation: local file:// URI in "${field}"`
          })
        }
      }
    }

    for (const req of p4bsRequiredRegistries) {
      if (!p4bsRegistriesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bs coverage violation: missing required registry_source "${req}"`
        })
      }
    }
    for (const req of p4bsRequiredSegments) {
      if (!p4bsSegmentsSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bs coverage violation: missing required segment "${req}"`
        })
      }
    }
    for (const req of p4bsRequiredEras) {
      if (!p4bsErasSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bs coverage violation: missing required era_class "${req}"`
        })
      }
    }
    if (p4bsMinYear > 1948 || p4bsMaxYear < 2026) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bs span violation: expected 1948..2026 span, got ${p4bsMinYear}..${p4bsMaxYear}`
      })
    }

    // Guard 6: Paper XII Finding #101 lock (strictly src-p1001-* source isolation)
    if (p4bsFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P10.01`,
        message: 'Pass 4bs Finding #101 violation: missing synthesis_findings entry for step_id="P10.01"'
      })
    }
    for (const f of p4bsFindings) {
      const fid = String(f.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcs = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcs.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bs Finding #101 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcs) {
        if (!sid.startsWith('src-p1001-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loc,
            message: `Pass 4bs Finding #101 isolation violation: non-src-p1001-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4bsCitedIds.add(sid)
        }
      }
      const counterEv = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const trigger = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || trigger.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bs Finding #101 violation: "${fid}" missing counter_evidence_and_limits or falsification_trigger`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (p4bsAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bs Finding #101 non-investment-advice violation in "${field}"`
          })
        }
        if (p4bsBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bs Finding #101 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 4: src-p1001-* provenance, zero dup/bare-root URLs, non-synthetic SHA, Wave-2-safe storage_mode & 100% linkage
    if (p4bsSources.length < 26) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bs source count violation: expected >= 26 src-p1001-* sources, got ${p4bsSources.length}`
      })
    }
    const p4bsUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4bsUrlCounts.set(u, (p4bsUrlCounts.get(u) ?? 0) + 1)
    }
    for (const row of p4bsSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4bsUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bs duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/' && parsedUrl.search.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bs bare-root URL violation: "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bs invalid canonical_url violation: "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bsHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bs SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bsRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bs repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bs zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bs storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4bsCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bs zero-unreferenced src-p1001-* linkage violation: "${sid}" is not cited in software_supply_series or Finding #101`
        })
      }
    }

    // Guard 5: Ring 2C P10.01 dossier lock (>= 2,500B, clean encoding/hygiene/advice/portability)
    const p4bsDossierRel = 'content/software/preweb-desktop-and-games-supply-census.md'
    const p4bsDossierAbs = join(rootDir, p4bsDossierRel)
    if (!existsSync(p4bsDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: p4bsDossierRel,
        message: `Pass 4bs dossier lock violation: missing "${p4bsDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bsDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 2500) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4bsDossierRel,
          message: `Pass 4bs dossier size violation: "${p4bsDossierRel}" is under 2,500 bytes`
        })
      }
      if (p4bsLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4bsDossierRel,
          message: `Pass 4bs dossier portability violation: local file:// URI in "${p4bsDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4bsDossierRel,
          message: `Pass 4bs dossier encoding violation: U+FFFD in "${p4bsDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: p4bsDossierRel,
            message: `Pass 4bs dossier encoding violation: control char 0x${code.toString(16)} in "${p4bsDossierRel}"`
          })
          break
        }
      }
      if (p4bsBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4bsDossierRel,
          message: `Pass 4bs dossier prose hygiene violation: bash-$-corrupted token in "${p4bsDossierRel}"`
        })
      }
      if (p4bsAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4bsDossierRel,
          message: `Pass 4bs dossier non-investment-advice violation: banned advice phrase in "${p4bsDossierRel}"`
        })
      }
    }
  }

  // Pass 4bt: P10.02 Ring 2C OSS, Package Registry & Mobile/Web App Store Annual Supply Series (6 mechanical guards)
  const p4btSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1002-')
  )
  const p4btSeries = parsed.software_supply_series.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1002-')
  )
  const p4btFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.02')
  if (p4btSources.length > 0 || p4btSeries.length > 0 || p4btFindings.length > 0) {
    const p4btHexShaRe = /^[0-9a-f]{64}$/
    const p4btRepeatedShaRe = /^(.)\1{63}$/
    const p4btBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4btLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4btAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4btRequiredRegistries = [
      'github',
      'npm',
      'pypi',
      'cargo',
      'rubygems',
      'debian_oss',
      'apple_app_store',
      'google_play',
      'chrome_web_store',
      'other_open_registry'
    ] as const
    const p4btRequiredSegments = ['oss_local_first', 'b2b_web_saas', 'games_drm_storefronts'] as const
    const p4btRequiredEras = ['pre_ai', 'ai_era', 'spanning'] as const
    const p4btReservedPhase11Registries = new Set(['product_hunt', 'yc_directory'])
    const isP4btSnapshot = (metricName: string): boolean =>
      metricName.endsWith('_cumulative') || metricName.includes('_median_') || metricName.endsWith('_share_pct')

    // Guard 1: Ecosystem coverage (>= 260 src-p1002-* rows, 10 registries, 3 segments, 3 eras, 1991-2026)
    const p4btRegistriesSeen = new Set<string>()
    const p4btSegmentsSeen = new Set<string>()
    const p4btErasSeen = new Set<string>()
    let p4btMinYear = Number.POSITIVE_INFINITY
    let p4btMaxYear = Number.NEGATIVE_INFINITY
    if (p4btSeries.length < 260) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bt coverage violation: expected >= 260 src-p1002-* software_supply_series rows, got ${p4btSeries.length}`
      })
    }

    // Global composite-key uniqueness across ENTIRE software_supply_series table (P10.01 + P10.02)
    const p4btGlobalKeys = new Set<string>()
    const p4btGlobalDupReported = new Set<string>()
    for (const row of parsed.software_supply_series) {
      const compositeKey = `${String(row.registry_source ?? '')}|${String(row.segment ?? '')}|${String(row.metric_name ?? '')}|${String(row.period ?? '')}`
      if (p4btGlobalKeys.has(compositeKey)) {
        if (!p4btGlobalDupReported.has(compositeKey)) {
          p4btGlobalDupReported.add(compositeKey)
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loaded.software_supply_series.filePath}#${String(row.record_id ?? '?')}`,
            message: `Pass 4bt global duplicate key violation: duplicate (registry_source, segment, metric_name, period) "${compositeKey}"`
          })
        }
      } else {
        p4btGlobalKeys.add(compositeKey)
      }
    }

    // Guard 2 & 3: Era boundaries, bilateral caveats (>= 40 chars) & prose/non-investment-advice hygiene
    const p4btCitedIds = new Set<string>()
    for (const row of p4btSeries) {
      const recId = String(row.record_id ?? '?')
      const registry = String(row.registry_source ?? '')
      const segment = String(row.segment ?? '')
      const era = String(row.era_class ?? '')
      const period = String(row.period ?? '')
      const metric = String(row.metric_name ?? '')
      const sourceId = String(row.source_id ?? '')
      const samplingNotes = typeof row.sampling_frame_notes === 'string' ? row.sampling_frame_notes.trim() : ''
      const caveat = typeof row.left_truncation_caveat === 'string' ? row.left_truncation_caveat.trim() : ''
      const loc = `${loaded.software_supply_series.filePath}#${recId}`

      p4btRegistriesSeen.add(registry)
      p4btSegmentsSeen.add(segment)
      p4btErasSeen.add(era)
      if (sourceId) p4btCitedIds.add(sourceId)
      if (p4btReservedPhase11Registries.has(registry)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.registry_source`,
          message: `Pass 4bt Phase 11 reservation violation: reserved registry_source "${registry}" is forbidden on src-p1002-* supply rows`
        })
      }

      const yearInt = Number.parseInt(period.slice(0, 4), 10)
      if (Number.isInteger(yearInt)) {
        if (yearInt < p4btMinYear) p4btMinYear = yearInt
        if (yearInt > p4btMaxYear) p4btMaxYear = yearInt
        const snapshot = isP4btSnapshot(metric)
        const expectedEra = snapshot ? 'spanning' : yearInt <= 2022 ? 'pre_ai' : 'ai_era'
        if (era !== expectedEra) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: loc,
            message: `Pass 4bt era_class boundary violation: "${recId}" (${metric}, period=${period}) has era_class="${era}", expected "${expectedEra}"`
          })
        }
      }

      if (samplingNotes.length < 40) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.sampling_frame_notes`,
          message: `Pass 4bt sampling_frame_notes violation: expected >= 40 chars, got ${samplingNotes.length}`
        })
      }
      if (caveat.length < 40) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: `${loc}.left_truncation_caveat`,
          message: `Pass 4bt left_truncation_caveat violation: expected >= 40 chars, got ${caveat.length}`
        })
      }

      for (const [field, text] of [
        ['sampling_frame_notes', samplingNotes],
        ['left_truncation_caveat', caveat]
      ] as const) {
        if (p4btAdviceRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bt non-investment-advice violation: banned advice phrase in "${field}"`
          })
        }
        if (p4btBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bt prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
        if (p4btLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: `${loc}.${field}`,
            message: `Pass 4bt portability violation: local file:// URI in "${field}"`
          })
        }
      }
    }

    for (const req of p4btRequiredRegistries) {
      if (!p4btRegistriesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bt coverage violation: missing required registry_source "${req}"`
        })
      }
    }
    for (const req of p4btRequiredSegments) {
      if (!p4btSegmentsSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bt coverage violation: missing required segment "${req}"`
        })
      }
    }
    for (const req of p4btRequiredEras) {
      if (!p4btErasSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: loaded.software_supply_series.filePath,
          message: `Pass 4bt coverage violation: missing required era_class "${req}"`
        })
      }
    }
    if (p4btMinYear > 1991 || p4btMaxYear < 2026) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bt span violation: expected 1991..2026 span, got ${p4btMinYear}..${p4btMaxYear}`
      })
    }

    // Guard 6: Paper XII Finding #102 lock (strictly src-p1002-* source isolation)
    if (p4btFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P10.02`,
        message: 'Pass 4bt Finding #102 violation: missing synthesis_findings entry for step_id="P10.02"'
      })
    }
    for (const f of p4btFindings) {
      const fid = String(f.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcs = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcs.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bt Finding #102 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcs) {
        if (!sid.startsWith('src-p1002-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loc,
            message: `Pass 4bt Finding #102 isolation violation: non-src-p1002-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4btCitedIds.add(sid)
        }
      }
      const counterEv = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const trigger = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || trigger.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bt Finding #102 violation: "${fid}" missing counter_evidence_and_limits or falsification_trigger`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (p4btAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bt Finding #102 non-investment-advice violation in "${field}"`
          })
        }
        if (p4btBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bt Finding #102 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 4: src-p1002-* provenance, zero dup/strict bare-root URLs (pathname === '/'), non-synthetic SHA, Wave-2-safe storage_mode & 100% linkage
    if (p4btSources.length < 49) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bt source count violation: expected >= 49 src-p1002-* sources, got ${p4btSources.length}`
      })
    }
    const p4btUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4btUrlCounts.set(u, (p4btUrlCounts.get(u) ?? 0) + 1)
    }
    for (const row of p4btSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4btUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bt duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bt bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bt invalid canonical_url violation: "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4btHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bt SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4btRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bt repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bt zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bt storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4btCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bt zero-unreferenced src-p1002-* linkage violation: "${sid}" is not cited in software_supply_series or Finding #102`
        })
      }
    }

    // Guard 5: Ring 2C P10.02 dossier lock (>= 3,000B, clean encoding/hygiene/advice/portability)
    const p4btDossierRel = 'content/software/oss-packages-and-app-stores-supply-census.md'
    const p4btDossierAbs = join(rootDir, p4btDossierRel)
    if (!existsSync(p4btDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: p4btDossierRel,
        message: `Pass 4bt dossier lock violation: missing "${p4btDossierRel}"`
      })
    } else {
      const text = readFileSync(p4btDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 3000) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4btDossierRel,
          message: `Pass 4bt dossier size violation: "${p4btDossierRel}" is under 3,000 bytes`
        })
      }
      if (p4btLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4btDossierRel,
          message: `Pass 4bt dossier portability violation: local file:// URI in "${p4btDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4btDossierRel,
          message: `Pass 4bt dossier encoding violation: U+FFFD in "${p4btDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'software_supply_series',
            location: p4btDossierRel,
            message: `Pass 4bt dossier encoding violation: control char 0x${code.toString(16)} in "${p4btDossierRel}"`
          })
          break
        }
      }
      if (p4btBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4btDossierRel,
          message: `Pass 4bt dossier prose hygiene violation: bash-$-corrupted token in "${p4btDossierRel}"`
        })
      }
      if (p4btAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_supply_series',
          location: p4btDossierRel,
          message: `Pass 4bt dossier non-investment-advice violation: banned advice phrase in "${p4btDossierRel}"`
        })
      }
    }
  }

  // Pass 4bu: P10.03 Ring 2C Cohort 1 — Mainframe, Desktop OS, Creative & DevTools (6 mechanical guards)
  const p4buCohort = parsed.software_product_cohort.filter((r) => r.segment === 'desktop_creative_os_devtools')
  const p4buSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1003-')
  )
  const p4buFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.03')
  if (p4buCohort.length > 0 || p4buSources.length > 0 || p4buFindings.length > 0) {
    const p4buHexShaRe = /^[0-9a-f]{64}$/
    const p4buRepeatedShaRe = /^(.)\1{63}$/
    const p4buBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4buLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4buAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4buRequiredStatuses = ['active', 'acquired', 'zombie', 'sunset', 'failed_bankrupt'] as const
    const p4buRequiredTiers = ['offline_perpetual', 'drm_tethered', 'cloud_revocable'] as const
    const p4buRequiredEras = ['pre_ai', 'spanning', 'ai_era'] as const
    const p4buPreAiAcquiredIds = new Set(['next-nextstep', 'metrowerks-codewarrior'])

    const p4buStatusesSeen = new Set<string>()
    const p4buTiersSeen = new Set<string>()
    const p4buErasSeen = new Set<string>()
    const p4buCitedIds = new Set<string>()
    let p4buMinYear = Number.POSITIVE_INFINITY
    let p4buMaxYear = Number.NEGATIVE_INFINITY
    let p4buTerminalDeaths = 0
    let p4buDistressedOrDead = 0
    let p4buPerpToSub = 0

    // Guard 1: Cohort coverage, anti-survivorship balance, vendor FK & >= 2 src-p1003-* citations
    if (p4buCohort.length < 80) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bu coverage violation: expected >= 80 desktop_creative_os_devtools cohort rows, got ${p4buCohort.length}`
      })
    }

    for (const row of p4buCohort) {
      const pid = String(row.product_id ?? '?')
      const loc = `${loaded.software_product_cohort.filePath}#${pid}`
      const releaseYr = typeof row.release_year === 'number' ? row.release_year : Number.NaN
      const era = String(row.era_class ?? '')
      const status = String(row.lifecycle_status ?? '')
      const revTier = String(row.ownership_revocability_tier ?? '')
      const initMon = String(row.initial_monetization_model ?? '')
      const currMon = String(row.current_monetization_model ?? '')
      const vendorOrgId = typeof row.vendor_org_id === 'string' && row.vendor_org_id.trim().length > 0
      const exitYr = typeof row.failure_or_exit_year === 'number' ? row.failure_or_exit_year : null
      const failureMech = typeof row.failure_mechanism === 'string' ? row.failure_mechanism.trim() : ''
      const shiftYr = typeof row.pricing_shift_year === 'number' ? row.pricing_shift_year : null
      const shiftSummary = typeof row.pricing_shift_summary === 'string' ? row.pricing_shift_summary.trim() : ''
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []

      p4buStatusesSeen.add(status)
      p4buTiersSeen.add(revTier)
      p4buErasSeen.add(era)
      if (Number.isInteger(releaseYr)) {
        if (releaseYr < p4buMinYear) p4buMinYear = releaseYr
        if (releaseYr > p4buMaxYear) p4buMaxYear = releaseYr
      }
      if (!vendorOrgId) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.vendor_org_id`,
          message: `Pass 4bu vendor FK violation: "${pid}" requires non-null vendor_org_id`
        })
      }

      const p1003Refs = srcIds.filter((s) => s.startsWith('src-p1003-'))
      if (p1003Refs.length < 2) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.source_ids`,
          message: `Pass 4bu citation density violation: "${pid}" requires >= 2 src-p1003-* citations, got ${p1003Refs.length}`
        })
      }
      if (new Set(srcIds).size !== srcIds.length) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.source_ids`,
          message: `Pass 4bu duplicate source_ids violation: "${pid}" contains duplicate source_ids`
        })
      }
      for (const sid of p1003Refs) p4buCitedIds.add(sid)

      if (status === 'sunset' || status === 'failed_bankrupt') {
        p4buTerminalDeaths += 1
        p4buDistressedOrDead += 1
      } else if (status === 'zombie') {
        p4buDistressedOrDead += 1
      }

      if (shiftYr !== null) {
        if (shiftSummary.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_summary`,
            message: `Pass 4bu pricing shift violation: "${pid}" requires pricing_shift_summary >= 40 chars when pricing_shift_year is set`
          })
        }
        if (Number.isInteger(releaseYr) && shiftYr < releaseYr) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_year`,
            message: `Pass 4bu pricing shift violation: "${pid}" pricing_shift_year (${shiftYr}) precedes release_year (${releaseYr})`
          })
        }
      } else if (row.pricing_shift_summary !== null && row.pricing_shift_summary !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.pricing_shift_summary`,
          message: `Pass 4bu pricing shift violation: "${pid}" sets pricing_shift_summary without pricing_shift_year`
        })
      }
      if (initMon === 'perpetual_owned' && (currMon === 'seat_subscription' || currMon === 'annual_license_key')) {
        p4buPerpToSub += 1
        if (shiftYr === null || shiftSummary.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_summary`,
            message: `Pass 4bu monetization pivot violation: "${pid}" (${initMon} -> ${currMon}) requires non-null pricing_shift_year and pricing_shift_summary >= 40 chars`
          })
        }
      }

      // Guard 2: Mechanical era_class, exit-year, and failure_mechanism integrity
      if (Number.isInteger(releaseYr)) {
        const expectedEra =
          releaseYr >= 2023
            ? 'ai_era'
            : ((status === 'sunset' || status === 'failed_bankrupt') && exitYr !== null && exitYr <= 2022) ||
                (status === 'acquired' && p4buPreAiAcquiredIds.has(pid))
              ? 'pre_ai'
              : 'spanning'
        if (era !== expectedEra) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.era_class`,
            message: `Pass 4bu era_class violation: "${pid}" (release=${releaseYr}, status=${status}, exit=${String(exitYr)}) has era_class="${era}", expected "${expectedEra}"`
          })
        }
      }
      if (status === 'sunset' || status === 'failed_bankrupt') {
        if (exitYr === null || failureMech.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: loc,
            message: `Pass 4bu exit integrity violation: "${pid}" (${status}) requires non-null failure_or_exit_year and failure_mechanism >= 40 chars`
          })
        }
      } else if (status === 'acquired') {
        if (exitYr === null) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_or_exit_year`,
            message: `Pass 4bu exit integrity violation: "${pid}" (acquired) requires non-null failure_or_exit_year`
          })
        }
      } else if (status === 'active' || status === 'zombie') {
        if (exitYr !== null) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_or_exit_year`,
            message: `Pass 4bu exit integrity violation: "${pid}" (${status}) must keep failure_or_exit_year null`
          })
        }
        if (status === 'active' && row.failure_mechanism !== null && row.failure_mechanism !== undefined) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_mechanism`,
            message: `Pass 4bu exit integrity violation: "${pid}" (active) must keep failure_mechanism null`
          })
        }
        if (status === 'zombie' && failureMech.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_mechanism`,
            message: `Pass 4bu exit integrity violation: "${pid}" (zombie) requires failure_mechanism >= 40 chars`
          })
        }
      }

      // Guard 3: Non-investment-advice & prose hygiene
      for (const [field, text] of [
        ['name', typeof row.name === 'string' ? row.name : ''],
        ['business_category', typeof row.business_category === 'string' ? row.business_category : ''],
        ['pricing_shift_summary', shiftSummary],
        ['failure_mechanism', failureMech]
      ] as const) {
        if (!text) continue
        if (p4buAdviceRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bu non-investment-advice violation: banned advice phrase in "${field}"`
          })
        }
        if (p4buBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bu prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
        if (p4buLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bu portability violation: local file:// URI in "${field}"`
          })
        }
      }
    }

    for (const req of p4buRequiredStatuses) {
      if (!p4buStatusesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bu coverage violation: missing required lifecycle_status "${req}"`
        })
      }
    }
    for (const req of p4buRequiredTiers) {
      if (!p4buTiersSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bu coverage violation: missing required ownership_revocability_tier "${req}"`
        })
      }
    }
    for (const req of p4buRequiredEras) {
      if (!p4buErasSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bu coverage violation: missing required era_class "${req}"`
        })
      }
    }
    if (p4buCohort.length > 0) {
      const terminalShare = p4buTerminalDeaths / p4buCohort.length
      const distressedShare = p4buDistressedOrDead / p4buCohort.length
      if (terminalShare < 0.3) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bu anti-survivorship violation: terminal death share ${(terminalShare * 100).toFixed(1)}% is below 30.0%`
        })
      }
      if (distressedShare < 0.45) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bu anti-survivorship violation: distressed/dead share ${(distressedShare * 100).toFixed(1)}% is below 45.0%`
        })
      }
    }
    if (p4buMinYear > 1957 || p4buMaxYear < 2025) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bu span violation: expected 1957..2025 span, got ${p4buMinYear}..${p4buMaxYear}`
      })
    }
    if (p4buPerpToSub < 10) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bu monetization pivot violation: expected >= 10 perpetual_owned -> subscription/annual shifts, got ${p4buPerpToSub}`
      })
    }

    // Guard 6: Paper XII Finding #103 lock (strictly src-p1003-* source isolation)
    if (p4buFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: `${loaded.synthesis_findings.filePath}#P10.03`,
        message: 'Pass 4bu Finding #103 violation: missing synthesis_findings entry for step_id="P10.03"'
      })
    }
    for (const f of p4buFindings) {
      const fid = String(f.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcs = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcs.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bu Finding #103 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcs) {
        if (!sid.startsWith('src-p1003-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loc,
            message: `Pass 4bu Finding #103 isolation violation: non-src-p1003-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4buCitedIds.add(sid)
        }
      }
      const counterEv = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const trigger = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (counterEv.length === 0 || trigger.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4bu Finding #103 violation: "${fid}" missing counter_evidence_and_limits or falsification_trigger`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (p4buAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bu Finding #103 non-investment-advice violation in "${field}"`
          })
        }
        if (p4buBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4bu Finding #103 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 4: src-p1003-* provenance, zero dup/bare-root URLs, non-synthetic SHA, Wave-2-safe storage_mode & 100% linkage
    if (p4buSources.length < 58) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bu source count violation: expected >= 58 src-p1003-* sources, got ${p4buSources.length}`
      })
    }
    const p4buUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4buUrlCounts.set(u, (p4buUrlCounts.get(u) ?? 0) + 1)
    }
    for (const row of p4buSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4buUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bu duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bu bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bu invalid canonical_url violation: "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4buHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bu SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4buRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bu repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bu zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bu storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4buCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bu zero-unreferenced src-p1003-* linkage violation: "${sid}" is not cited in software_product_cohort or Finding #103`
        })
      }
    }

    // Guard 5: Ring 2C P10.03 dossier lock (>= 4,000B, clean encoding/hygiene/advice/portability)
    const p4buDossierRel = 'content/software/preweb-desktop-software-cohort.md'
    const p4buDossierAbs = join(rootDir, p4buDossierRel)
    if (!existsSync(p4buDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: p4buDossierRel,
        message: `Pass 4bu dossier lock violation: missing "${p4buDossierRel}"`
      })
    } else {
      const text = readFileSync(p4buDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 4000) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4buDossierRel,
          message: `Pass 4bu dossier size violation: "${p4buDossierRel}" is under 4,000 bytes`
        })
      }
      if (p4buLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4buDossierRel,
          message: `Pass 4bu dossier portability violation: local file:// URI in "${p4buDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4buDossierRel,
          message: `Pass 4bu dossier encoding violation: U+FFFD in "${p4buDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: p4buDossierRel,
            message: `Pass 4bu dossier encoding violation: control char 0x${code.toString(16)} in "${p4buDossierRel}"`
          })
          break
        }
      }
      if (p4buBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4buDossierRel,
          message: `Pass 4bu dossier prose hygiene violation: bash-$-corrupted token in "${p4buDossierRel}"`
        })
      }
      if (p4buAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4buDossierRel,
          message: `Pass 4bu dossier non-investment-advice violation: banned advice phrase in "${p4buDossierRel}"`
        })
      }
    }
  }

  // Pass 4bv: P10.04 Ring 2C Cohort 2 — Web SaaS, Mobile & 2022-2026+ AI-Era Products (6 mechanical guards)
  const p4bvCohort = parsed.software_product_cohort.filter((r) => r.segment === 'b2b_web_saas')
  const p4bvSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1004-')
  )
  const p4bvFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.04')
  if (p4bvCohort.length > 0 || p4bvSources.length > 0 || p4bvFindings.length > 0) {
    const p4bvHexShaRe = /^[0-9a-f]{64}$/
    const p4bvRepeatedShaRe = /^(.)\1{63}$/
    const p4bvBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bvLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4bvAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4bvRequiredStatuses = ['active', 'acquired', 'zombie', 'sunset', 'failed_bankrupt'] as const
    const p4bvRequiredEras = ['pre_ai', 'spanning', 'ai_era'] as const
    const p4bvRequiredSurfaces = ['web_saas', 'mobile_app_store', 'ai_native_agent'] as const

    const p4bvStatusesSeen = new Set<string>()
    const p4bvErasSeen = new Set<string>()
    const p4bvSurfacesSeen = new Set<string>()
    const p4bvCitedIds = new Set<string>()
    let p4bvMinYear = Number.POSITIVE_INFINITY
    let p4bvMaxYear = Number.NEGATIVE_INFINITY
    let p4bvTerminalDeaths = 0
    let p4bvDistressedOrDead = 0
    let p4bvCloudRevocable = 0
    let p4bvOfflinePerpetual = 0
    let p4bvAiEraCount = 0
    let p4bvPricingShifts = 0
    let p4bvSeatToUsageOrOutcome = 0
    let p4bvOutcomeBased = 0

    // Guard 1: Cohort 2 coverage, ownership shift, anti-survivorship balance, FK & >= 2 src-p1004-* citations
    if (p4bvCohort.length < 100) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv coverage violation: expected >= 100 b2b_web_saas cohort rows, got ${p4bvCohort.length}`
      })
    }

    for (const row of p4bvCohort) {
      const pid = String(row.product_id ?? '?')
      const loc = `${loaded.software_product_cohort.filePath}#${pid}`
      const releaseYr = typeof row.release_year === 'number' ? row.release_year : Number.NaN
      const era = String(row.era_class ?? '')
      const status = String(row.lifecycle_status ?? '')
      const revTier = String(row.ownership_revocability_tier ?? '')
      const currDist = String(row.current_distribution_model ?? '')
      const initMon = String(row.initial_monetization_model ?? '')
      const currMon = String(row.current_monetization_model ?? '')
      const vendorOrgId = typeof row.vendor_org_id === 'string' && row.vendor_org_id.trim().length > 0
      const exitYr = typeof row.failure_or_exit_year === 'number' ? row.failure_or_exit_year : null
      const failureMech = typeof row.failure_mechanism === 'string' ? row.failure_mechanism.trim() : ''
      const shiftYr = typeof row.pricing_shift_year === 'number' ? row.pricing_shift_year : null
      const shiftSummary = typeof row.pricing_shift_summary === 'string' ? row.pricing_shift_summary.trim() : ''
      const srcIds = Array.isArray(row.source_ids)
        ? row.source_ids.filter((v): v is string => typeof v === 'string')
        : []

      p4bvStatusesSeen.add(status)
      p4bvErasSeen.add(era)
      p4bvSurfacesSeen.add(currDist)
      if (era === 'ai_era') p4bvAiEraCount += 1
      if (revTier === 'cloud_revocable') p4bvCloudRevocable += 1
      if (revTier === 'offline_perpetual') p4bvOfflinePerpetual += 1
      if (Number.isInteger(releaseYr)) {
        if (releaseYr < p4bvMinYear) p4bvMinYear = releaseYr
        if (releaseYr > p4bvMaxYear) p4bvMaxYear = releaseYr
      }
      if (!vendorOrgId) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.vendor_org_id`,
          message: `Pass 4bv vendor FK violation: "${pid}" requires non-null vendor_org_id`
        })
      }

      const p1004Refs = srcIds.filter((s) => s.startsWith('src-p1004-'))
      if (p1004Refs.length < 2) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.source_ids`,
          message: `Pass 4bv citation density violation: "${pid}" requires >= 2 src-p1004-* citations, got ${p1004Refs.length}`
        })
      }
      if (new Set(srcIds).size !== srcIds.length) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.source_ids`,
          message: `Pass 4bv duplicate source_ids violation: "${pid}" contains duplicate source_ids`
        })
      }
      for (const sid of p1004Refs) p4bvCitedIds.add(sid)

      if (status === 'sunset' || status === 'failed_bankrupt') {
        p4bvTerminalDeaths += 1
        p4bvDistressedOrDead += 1
      } else if (status === 'zombie') {
        p4bvDistressedOrDead += 1
      }

      if (shiftYr !== null) {
        p4bvPricingShifts += 1
        if (shiftSummary.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_summary`,
            message: `Pass 4bv pricing shift violation: "${pid}" requires pricing_shift_summary >= 40 chars when pricing_shift_year is set`
          })
        }
        if (Number.isInteger(releaseYr) && shiftYr < releaseYr) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_year`,
            message: `Pass 4bv pricing shift violation: "${pid}" pricing_shift_year (${shiftYr}) precedes release_year (${releaseYr})`
          })
        }
      } else if (row.pricing_shift_summary !== null && row.pricing_shift_summary !== undefined) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: `${loc}.pricing_shift_summary`,
          message: `Pass 4bv pricing shift violation: "${pid}" sets pricing_shift_summary without pricing_shift_year`
        })
      }
      if (
        initMon === 'seat_subscription' &&
        (currMon === 'usage_or_credit_consumption' || currMon === 'outcome_based')
      ) {
        p4bvSeatToUsageOrOutcome += 1
      }
      if (currMon === 'outcome_based') p4bvOutcomeBased += 1

      // Guard 2: Mechanical uniform era_class, exit-year, and failure_mechanism integrity
      if (Number.isInteger(releaseYr)) {
        const expectedEra =
          releaseYr >= 2023
            ? 'ai_era'
            : (status === 'sunset' || status === 'failed_bankrupt') && exitYr !== null && exitYr <= 2022
              ? 'pre_ai'
              : 'spanning'
        if (era !== expectedEra) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.era_class`,
            message: `Pass 4bv era_class violation: "${pid}" (release=${releaseYr}, status=${status}, exit=${String(exitYr)}) has era_class="${era}", expected "${expectedEra}"`
          })
        }
      }
      if (status === 'sunset' || status === 'failed_bankrupt') {
        if (exitYr === null || failureMech.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: loc,
            message: `Pass 4bv exit integrity violation: "${pid}" (${status}) requires non-null failure_or_exit_year and failure_mechanism >= 40 chars`
          })
        }
      } else if (status === 'acquired') {
        if (exitYr === null) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_or_exit_year`,
            message: `Pass 4bv exit integrity violation: "${pid}" (acquired) requires non-null failure_or_exit_year`
          })
        }
      } else if (status === 'active' || status === 'zombie') {
        if (exitYr !== null) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_or_exit_year`,
            message: `Pass 4bv exit integrity violation: "${pid}" (${status}) must keep failure_or_exit_year null`
          })
        }
        if (status === 'active' && row.failure_mechanism !== null && row.failure_mechanism !== undefined) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_mechanism`,
            message: `Pass 4bv exit integrity violation: "${pid}" (active) must keep failure_mechanism null`
          })
        }
        if (status === 'zombie' && failureMech.length < 40) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.failure_mechanism`,
            message: `Pass 4bv exit integrity violation: "${pid}" (zombie) requires failure_mechanism >= 40 chars`
          })
        }
      }

      // Guard 3: Non-investment-advice & prose hygiene across Cohort 2 text fields
      const textFields = [
        ['name', row.name],
        ['business_category', row.business_category],
        ['pricing_shift_summary', row.pricing_shift_summary],
        ['failure_mechanism', row.failure_mechanism]
      ] as const
      for (const [field, val] of textFields) {
        if (typeof val !== 'string') continue
        if (p4bvAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bv non-investment-advice violation: banned advice phrase in "${field}"`
          })
        }
        if (p4bvBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bv prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
        if (p4bvLocalUriRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.${field}`,
            message: `Pass 4bv portability violation: local file:// URI in "${field}"`
          })
        }
      }
    }

    for (const req of p4bvRequiredStatuses) {
      if (!p4bvStatusesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv coverage violation: missing required lifecycle_status "${req}"`
        })
      }
    }
    for (const req of p4bvRequiredEras) {
      if (!p4bvErasSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv coverage violation: missing required era_class "${req}"`
        })
      }
    }
    for (const req of p4bvRequiredSurfaces) {
      if (!p4bvSurfacesSeen.has(req)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv coverage violation: missing required current_distribution_model "${req}"`
        })
      }
    }
    if (p4bvCohort.length > 0) {
      const terminalShare = p4bvTerminalDeaths / p4bvCohort.length
      const distressedShare = p4bvDistressedOrDead / p4bvCohort.length
      const cloudShare = p4bvCloudRevocable / p4bvCohort.length
      if (terminalShare < 0.3) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv anti-survivorship violation: terminal death share ${(terminalShare * 100).toFixed(1)}% is below 30.0%`
        })
      }
      if (distressedShare < 0.45) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv anti-survivorship violation: distressed/dead share ${(distressedShare * 100).toFixed(1)}% is below 45.0%`
        })
      }
      if (cloudShare < 0.85) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bv revocability shift violation: cloud_revocable share ${(cloudShare * 100).toFixed(1)}% is below 85.0%`
        })
      }
    }
    if (p4bvOfflinePerpetual > 0) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv honest ownership coding violation: expected 0 offline_perpetual rows in b2b_web_saas, got ${p4bvOfflinePerpetual}`
      })
    }
    if (p4bvAiEraCount < 15) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv coverage violation: expected >= 15 ai_era rows, got ${p4bvAiEraCount}`
      })
    }
    if (p4bvMinYear > 1994 || p4bvMaxYear < 2025) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv span violation: expected 1994..2025 span, got ${p4bvMinYear}..${p4bvMaxYear}`
      })
    }
    if (p4bvPricingShifts < 25) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv pricing shift violation: expected >= 25 pricing shifts, got ${p4bvPricingShifts}`
      })
    }
    if (p4bvSeatToUsageOrOutcome < 6) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv monetization shift violation: expected >= 6 seat_subscription -> usage/outcome pivots, got ${p4bvSeatToUsageOrOutcome}`
      })
    }
    if (p4bvOutcomeBased < 2) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bv monetization shift violation: expected >= 2 outcome_based rows, got ${p4bvOutcomeBased}`
      })
    }

    // Guard 6: Paper XII Finding #104 lock (src-p1004-* isolation + counter-evidence + falsification)
    if (p4bvFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bv Finding #104 violation: missing synthesis_findings entry for step_id="P10.04"'
      })
    }
    for (const f of p4bvFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4bv Finding #104 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        if (!sid.startsWith('src-p1004-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4bv Finding #104 isolation violation: non-src-p1004-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4bvCitedIds.add(sid)
        }
      }
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (counter.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4bv Finding #104 violation: "${fid}" missing counter_evidence_and_limits or falsification_trigger`
        })
      }
      for (const [field, val] of [
        ['title', f.title],
        ['headline_claim', f.headline_claim],
        ['quantitative_effect_summary', f.quantitative_effect_summary],
        ['counter_evidence_and_limits', f.counter_evidence_and_limits],
        ['falsification_trigger', f.falsification_trigger]
      ] as const) {
        if (typeof val !== 'string') continue
        if (p4bvAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bv Finding #104 non-investment-advice violation in "${field}"`
          })
        }
        if (p4bvBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bv Finding #104 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 4: >= 108 src-p1004-* provenance, zero dup URL, zero bare-root URL, non-synthetic SHA, 100% linkage
    if (p4bvSources.length < 108) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bv source count violation: expected >= 108 src-p1004-* sources, got ${p4bvSources.length}`
      })
    }
    const p4bvUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4bvUrlCounts.set(u, (p4bvUrlCounts.get(u) ?? 0) + 1)
    }
    for (const row of p4bvSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4bvUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bv duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bv bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bv invalid canonical_url violation: "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bvHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bv SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bvRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bv repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bv zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bv storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4bvCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bv zero-unreferenced src-p1004-* linkage violation: "${sid}" is not cited in software_product_cohort or Finding #104`
        })
      }
    }

    // Guard 5: Ring 2C P10.04 dossier lock (>= 4,000B, clean encoding/hygiene/advice/portability)
    const p4bvDossierRel = 'content/software/web-saas-mobile-ai-cohort.md'
    const p4bvDossierAbs = join(rootDir, p4bvDossierRel)
    if (!existsSync(p4bvDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: p4bvDossierRel,
        message: `Pass 4bv dossier lock violation: missing "${p4bvDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bvDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 4000) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bvDossierRel,
          message: `Pass 4bv dossier size violation: "${p4bvDossierRel}" is under 4,000 bytes`
        })
      }
      if (p4bvLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bvDossierRel,
          message: `Pass 4bv dossier portability violation: local file:// URI in "${p4bvDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bvDossierRel,
          message: `Pass 4bv dossier encoding violation: U+FFFD in "${p4bvDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: p4bvDossierRel,
            message: `Pass 4bv dossier encoding violation: control char 0x${code.toString(16)} in "${p4bvDossierRel}"`
          })
          break
        }
      }
      if (p4bvBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bvDossierRel,
          message: `Pass 4bv dossier prose hygiene violation: bash-$-corrupted token in "${p4bvDossierRel}"`
        })
      }
      if (p4bvAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bvDossierRel,
          message: `Pass 4bv dossier non-investment-advice violation: banned advice phrase in "${p4bvDossierRel}"`
        })
      }
    }
  }

  // Pass 4bw: P10.05 Ring 2C Cohort 3 — Video Games, Digital Storefronts & Local-First/OSS Counter-Cohort (6 mechanical guards)
  const p4bwGames = parsed.software_product_cohort.filter((r) => r.segment === 'games_drm_storefronts')
  const p4bwOss = parsed.software_product_cohort.filter((r) => r.segment === 'oss_local_first')
  const p4bwCohort = [...p4bwGames, ...p4bwOss]
  const p4bwSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1005-')
  )
  const p4bwFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.05')
  if (p4bwCohort.length > 0 || p4bwSources.length > 0 || p4bwFindings.length > 0) {
    const p4bwHexShaRe = /^[0-9a-f]{64}$/
    const p4bwRepeatedShaRe = /^(.)\1{63}$/
    const p4bwBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bwLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4bwAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4bwRequiredSegments = [
      'desktop_creative_os_devtools',
      'b2b_web_saas',
      'games_drm_storefronts',
      'oss_local_first'
    ] as const
    const p4bwRequiredStatuses = ['active', 'acquired', 'zombie', 'sunset', 'failed_bankrupt'] as const
    const p4bwRequiredEras = ['pre_ai', 'spanning', 'ai_era'] as const
    const p4bwRequiredTiers = ['offline_perpetual', 'drm_tethered', 'cloud_revocable'] as const

    const p4bwAllSegments = new Set(parsed.software_product_cohort.map((r) => String(r.segment ?? '')))
    const p4bwCitedIds = new Set<string>()

    // Guard 1: Dual-segment coverage, total 240..310 across 4/4 segments, revocability honesty & anti-survivorship
    if (parsed.software_product_cohort.length < 240 || parsed.software_product_cohort.length > 310) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bw total cohort range violation: expected 240..310 total rows, got ${parsed.software_product_cohort.length}`
      })
    }
    for (const seg of p4bwRequiredSegments) {
      if (!p4bwAllSegments.has(seg)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: loaded.software_product_cohort.filePath,
          message: `Pass 4bw segment coverage violation: missing required segment "${seg}"`
        })
      }
    }
    if (p4bwGames.length < 35) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bw coverage violation: expected >= 35 games_drm_storefronts rows, got ${p4bwGames.length}`
      })
    }
    if (p4bwOss.length < 35) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bw coverage violation: expected >= 35 oss_local_first rows, got ${p4bwOss.length}`
      })
    }

    const inspectP4bwSegment = (
      segName: 'games_drm_storefronts' | 'oss_local_first',
      rows: Record<string, unknown>[]
    ) => {
      const statusesSeen = new Set<string>()
      const erasSeen = new Set<string>()
      const tiersSeen = new Set<string>()
      let terminalDeaths = 0
      let nonActive = 0
      let cloudRevocable = 0
      let offlinePerpetual = 0

      for (const row of rows) {
        const pid = String(row.product_id ?? '?')
        const loc = `${loaded.software_product_cohort.filePath}#${pid}`
        const releaseYr = typeof row.release_year === 'number' ? row.release_year : Number.NaN
        const era = String(row.era_class ?? '')
        const status = String(row.lifecycle_status ?? '')
        const revTier = String(row.ownership_revocability_tier ?? '')
        const vendorOrgId = typeof row.vendor_org_id === 'string' && row.vendor_org_id.trim().length > 0
        const exitYr = typeof row.failure_or_exit_year === 'number' ? row.failure_or_exit_year : null
        const failureMech = typeof row.failure_mechanism === 'string' ? row.failure_mechanism.trim() : ''
        const shiftYr = typeof row.pricing_shift_year === 'number' ? row.pricing_shift_year : null
        const shiftSummary = typeof row.pricing_shift_summary === 'string' ? row.pricing_shift_summary.trim() : ''
        const srcIds = Array.isArray(row.source_ids)
          ? row.source_ids.filter((v): v is string => typeof v === 'string')
          : []

        statusesSeen.add(status)
        erasSeen.add(era)
        tiersSeen.add(revTier)
        if (status === 'sunset' || status === 'failed_bankrupt') terminalDeaths += 1
        if (status !== 'active') nonActive += 1
        if (revTier === 'cloud_revocable') cloudRevocable += 1
        if (revTier === 'offline_perpetual') offlinePerpetual += 1

        if (!vendorOrgId) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.vendor_org_id`,
            message: `Pass 4bw vendor FK violation: "${pid}" requires non-null vendor_org_id`
          })
        }

        const p1005Refs = srcIds.filter((s) => s.startsWith('src-p1005-'))
        if (p1005Refs.length < 2) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.source_ids`,
            message: `Pass 4bw citation density violation: "${pid}" requires >= 2 src-p1005-* citations, got ${p1005Refs.length}`
          })
        }
        if (new Set(srcIds).size !== srcIds.length) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.source_ids`,
            message: `Pass 4bw duplicate source_ids violation: "${pid}" contains duplicate source_ids`
          })
        }
        for (const sid of p1005Refs) p4bwCitedIds.add(sid)

        if (shiftYr !== null) {
          if (shiftSummary.length < 40) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.pricing_shift_summary`,
              message: `Pass 4bw pricing shift violation: "${pid}" requires pricing_shift_summary >= 40 chars when pricing_shift_year is set`
            })
          }
          if (Number.isInteger(releaseYr) && shiftYr < releaseYr) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.pricing_shift_year`,
              message: `Pass 4bw pricing shift violation: "${pid}" pricing_shift_year (${shiftYr}) precedes release_year (${releaseYr})`
            })
          }
        } else if (row.pricing_shift_summary !== null && row.pricing_shift_summary !== undefined) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: `${loc}.pricing_shift_summary`,
            message: `Pass 4bw pricing shift violation: "${pid}" sets pricing_shift_summary without pricing_shift_year`
          })
        }

        // Guard 2: Mechanical uniform era_class, exit-year, and failure_mechanism integrity
        if (Number.isInteger(releaseYr)) {
          const expectedEra =
            releaseYr >= 2023
              ? 'ai_era'
              : (status === 'sunset' || status === 'failed_bankrupt') && exitYr !== null && exitYr <= 2022
                ? 'pre_ai'
                : 'spanning'
          if (era !== expectedEra) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.era_class`,
              message: `Pass 4bw era_class violation: "${pid}" (release=${releaseYr}, status=${status}, exit=${String(exitYr)}) has era_class="${era}", expected "${expectedEra}"`
            })
          }
        }
        if (status === 'sunset' || status === 'failed_bankrupt') {
          if (exitYr === null || failureMech.length < 40) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loc,
              message: `Pass 4bw exit integrity violation: "${pid}" (${status}) requires non-null failure_or_exit_year and failure_mechanism >= 40 chars`
            })
          }
        } else if (status === 'acquired') {
          if (exitYr === null) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.failure_or_exit_year`,
              message: `Pass 4bw exit integrity violation: "${pid}" (acquired) requires non-null failure_or_exit_year`
            })
          }
        } else if (status === 'active' || status === 'zombie') {
          if (exitYr !== null) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.failure_or_exit_year`,
              message: `Pass 4bw exit integrity violation: "${pid}" (${status}) must keep failure_or_exit_year null`
            })
          }
          if (status === 'active' && row.failure_mechanism !== null && row.failure_mechanism !== undefined) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.failure_mechanism`,
              message: `Pass 4bw exit integrity violation: "${pid}" (active) must keep failure_mechanism null`
            })
          }
          if (status === 'zombie' && failureMech.length < 40) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.failure_mechanism`,
              message: `Pass 4bw exit integrity violation: "${pid}" (zombie) requires failure_mechanism >= 40 chars`
            })
          }
        }

        // Guard 3: Non-investment-advice & prose hygiene across Cohort 3 text fields
        const textFields = [
          ['name', row.name],
          ['business_category', row.business_category],
          ['pricing_shift_summary', row.pricing_shift_summary],
          ['failure_mechanism', row.failure_mechanism]
        ] as const
        for (const [field, val] of textFields) {
          if (typeof val !== 'string') continue
          if (p4bwAdviceRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.${field}`,
              message: `Pass 4bw non-investment-advice violation: banned advice phrase in "${field}"`
            })
          }
          if (p4bwBashDollarRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.${field}`,
              message: `Pass 4bw prose hygiene violation: bash-$-corrupted token in "${field}"`
            })
          }
          if (p4bwLocalUriRe.test(val)) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: `${loc}.${field}`,
              message: `Pass 4bw portability violation: local file:// URI in "${field}"`
            })
          }
        }
      }

      for (const req of p4bwRequiredStatuses) {
        if (!statusesSeen.has(req)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: loaded.software_product_cohort.filePath,
            message: `Pass 4bw coverage violation: segment "${segName}" missing required lifecycle_status "${req}"`
          })
        }
      }
      for (const req of p4bwRequiredEras) {
        if (!erasSeen.has(req)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: loaded.software_product_cohort.filePath,
            message: `Pass 4bw coverage violation: segment "${segName}" missing required era_class "${req}"`
          })
        }
      }

      if (rows.length > 0) {
        if (segName === 'games_drm_storefronts') {
          for (const req of p4bwRequiredTiers) {
            if (!tiersSeen.has(req)) {
              errors.push({
                pass: 'policy',
                table: 'software_product_cohort',
                location: loaded.software_product_cohort.filePath,
                message: `Pass 4bw revocability coverage violation: games_drm_storefronts missing "${req}"`
              })
            }
          }
          const terminalShare = terminalDeaths / rows.length
          if (terminalShare < 0.35) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loaded.software_product_cohort.filePath,
              message: `Pass 4bw anti-survivorship violation: games_drm_storefronts terminal death share ${(terminalShare * 100).toFixed(1)}% is below 35.0%`
            })
          }
        } else {
          if (cloudRevocable > 0) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loaded.software_product_cohort.filePath,
              message: `Pass 4bw honest ownership coding violation: expected 0 cloud_revocable rows in oss_local_first, got ${cloudRevocable}`
            })
          }
          const offlineShare = offlinePerpetual / rows.length
          if (offlineShare < 0.85) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loaded.software_product_cohort.filePath,
              message: `Pass 4bw revocability violation: oss_local_first offline_perpetual share ${(offlineShare * 100).toFixed(1)}% is below 85.0%`
            })
          }
          const terminalShare = terminalDeaths / rows.length
          if (terminalShare < 0.2) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loaded.software_product_cohort.filePath,
              message: `Pass 4bw anti-survivorship violation: oss_local_first terminal death share ${(terminalShare * 100).toFixed(1)}% is below 20.0%`
            })
          }
          const nonActiveShare = nonActive / rows.length
          if (nonActiveShare < 0.35) {
            errors.push({
              pass: 'policy',
              table: 'software_product_cohort',
              location: loaded.software_product_cohort.filePath,
              message: `Pass 4bw anti-survivorship violation: oss_local_first non-active share ${(nonActiveShare * 100).toFixed(1)}% is below 35.0%`
            })
          }
        }
      }
    }

    inspectP4bwSegment('games_drm_storefronts', p4bwGames)
    inspectP4bwSegment('oss_local_first', p4bwOss)

    // Guard 6: Paper XII Finding #105 lock (src-p1005-* isolation + counter-evidence + falsification)
    if (p4bwFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bw Finding #105 violation: missing synthesis_findings entry for step_id="P10.05"'
      })
    }
    for (const f of p4bwFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4bw Finding #105 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        if (!sid.startsWith('src-p1005-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4bw Finding #105 isolation violation: non-src-p1005-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4bwCitedIds.add(sid)
        }
      }
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (counter.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4bw Finding #105 violation: "${fid}" missing counter_evidence_and_limits or falsification_trigger`
        })
      }
      for (const [field, val] of [
        ['title', f.title],
        ['headline_claim', f.headline_claim],
        ['quantitative_effect_summary', f.quantitative_effect_summary],
        ['counter_evidence_and_limits', f.counter_evidence_and_limits],
        ['falsification_trigger', f.falsification_trigger]
      ] as const) {
        if (typeof val !== 'string') continue
        if (p4bwAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bw Finding #105 non-investment-advice violation in "${field}"`
          })
        }
        if (p4bwBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bw Finding #105 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 4: >= 98 src-p1005-* provenance, zero dup URL, zero bare-root URL, non-synthetic SHA, 100% linkage
    if (p4bwSources.length < 98) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bw source count violation: expected >= 98 src-p1005-* sources, got ${p4bwSources.length}`
      })
    }
    const p4bwUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4bwUrlCounts.set(u, (p4bwUrlCounts.get(u) ?? 0) + 1)
    }
    for (const row of p4bwSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4bwUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bw duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bw bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bw invalid canonical_url violation: "${url}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4bwHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bw SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4bwRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bw repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bw zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bw storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4bwCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bw zero-unreferenced src-p1005-* linkage violation: "${sid}" is not cited in software_product_cohort or Finding #105`
        })
      }
    }

    // Guard 5: Ring 2C P10.05 dossier lock (>= 4,000B, clean encoding/hygiene/advice/portability)
    const p4bwDossierRel = 'content/software/games-drm-and-local-first-cohort.md'
    const p4bwDossierAbs = join(rootDir, p4bwDossierRel)
    if (!existsSync(p4bwDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: p4bwDossierRel,
        message: `Pass 4bw dossier lock violation: missing "${p4bwDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bwDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 4000) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bwDossierRel,
          message: `Pass 4bw dossier size violation: "${p4bwDossierRel}" is under 4,000 bytes`
        })
      }
      if (p4bwLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bwDossierRel,
          message: `Pass 4bw dossier portability violation: local file:// URI in "${p4bwDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bwDossierRel,
          message: `Pass 4bw dossier encoding violation: U+FFFD in "${p4bwDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'software_product_cohort',
            location: p4bwDossierRel,
            message: `Pass 4bw dossier encoding violation: control char 0x${code.toString(16)} in "${p4bwDossierRel}"`
          })
          break
        }
      }
      if (p4bwBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bwDossierRel,
          message: `Pass 4bw dossier prose hygiene violation: bash-$-corrupted token in "${p4bwDossierRel}"`
        })
      }
      if (p4bwAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'software_product_cohort',
          location: p4bwDossierRel,
          message: `Pass 4bw dossier non-investment-advice violation: banned advice phrase in "${p4bwDossierRel}"`
        })
      }
    }
  }

  // Pass 4bx: Ring 2C P10.06 Software Monetization & Perpetual-to-Subscription Switch Forensics (6 guards)
  const p4bxSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1006-')
  )
  const p4bxFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.06')
  if (p4bxSources.length > 0 || p4bxFindings.length > 0) {
    const p4bxHexShaRe = /^[0-9a-f]{64}$/
    const p4bxRepeatedShaRe = /^(.)\1{63}$/
    const p4bxBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bxLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4bxAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4bxSecArchiveRe = /^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/\d+\//
    const p4bxRequiredMechs = [
      'mech-digital-ownership-erosion-sovereign-software-backlash',
      'mech-marginal-code-collapse-saas-oversupply-loop'
    ] as const
    const p4bxRequiredAnchors = [
      'IBM',
      'Creative Cloud',
      'Office 365',
      'Autodesk',
      'Broadcom',
      'Unity',
      'Counter-Evidence',
      'Falsification'
    ] as const

    const p4bxCitedIds = new Set<string>()
    const p4bxUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4bxUrlCounts.set(u, (p4bxUrlCounts.get(u) ?? 0) + 1)
    }

    // Guard 2 & Guard 3: Paper XII Finding #106 isolation, epistemic hygiene & mechanism links
    if (p4bxFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bx Finding #106 violation: missing synthesis_findings entry for step_id="P10.06"'
      })
    }
    for (const f of p4bxFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4bx Finding #106 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        if (!sid.startsWith('src-p1006-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4bx Finding #106 isolation violation: non-src-p1006-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4bxCitedIds.add(sid)
        }
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (baseline.length < 20 || counter.length < 120 || falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4bx Finding #106 depth violation: "${fid}" requires baseline>=20 (${baseline.length}), counter>=120 (${counter.length}), falsification>=80 (${falsify.length})`
        })
      }
      const fMechs = new Set(
        Array.isArray(f.linked_mechanism_ids)
          ? f.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
          : []
      )
      for (const reqMech of p4bxRequiredMechs) {
        if (!fMechs.has(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_mechanism_ids`,
            message: `Pass 4bx Finding #106 mechanism link violation: missing "${reqMech}"`
          })
        }
      }
      for (const [field, val] of [
        ['title', f.title],
        ['headline_claim', f.headline_claim],
        ['quantitative_effect_summary', f.quantitative_effect_summary],
        ['baseline_or_prior_refuted', f.baseline_or_prior_refuted],
        ['counter_evidence_and_limits', f.counter_evidence_and_limits],
        ['falsification_trigger', f.falsification_trigger]
      ] as const) {
        if (typeof val !== 'string') continue
        if (p4bxAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bx Finding #106 non-investment-advice violation in "${field}"`
          })
        }
        if (p4bxBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bx Finding #106 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 1: >= 63 src-p1006-* provenance, zero dup/bare-root/companyfacts URL, valid non-synthetic SHA, 100% linkage
    if (p4bxSources.length < 63) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bx source count violation: expected >= 63 src-p1006-* sources, got ${p4bxSources.length}`
      })
    }
    let p4bxSecValid = 0
    for (const row of p4bxSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4bxUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      if (url.includes('data.sec.gov/api/xbrl/companyfacts/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx P11.01 companyfacts reservation violation: "${url}" must stay reserved for P11.01`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bx bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx invalid canonical_url violation: "${url}"`
        })
      }
      let hasValidSha = false
      if (typeof row.content_sha256 !== 'string' || !p4bxHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else if (p4bxRepeatedShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx repeated-char SHA violation on "${sid}"`
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bx zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        } else {
          hasValidSha = true
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4bxCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bx zero-unreferenced src-p1006-* linkage violation: "${sid}" is not cited in Finding #106`
        })
      }
      if (sid.startsWith('src-p1006-sec-') && p4bxSecArchiveRe.test(url) && hasValidSha) {
        p4bxSecValid += 1
      }
    }

    // Guard 6: >= 16 immutable historical SEC EDGAR archive filings with valid SHA-256
    if (p4bxSecValid < 16) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bx SEC primary filing integrity violation: expected >= 16 valid immutable archive filings, got ${p4bxSecValid}`
      })
    }

    // Guard 4: Dossier lock (>= 6,000B, required anchors, clean encoding/hygiene/advice/portability)
    const p4bxDossierRel = 'content/software/monetization-and-subscription-transitions.md'
    const p4bxDossierAbs = join(rootDir, p4bxDossierRel)
    if (!existsSync(p4bxDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: p4bxDossierRel,
        message: `Pass 4bx dossier lock violation: missing "${p4bxDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bxDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bxDossierRel,
          message: `Pass 4bx dossier size violation: "${p4bxDossierRel}" is under 6,000 bytes`
        })
      }
      for (const anchor of p4bxRequiredAnchors) {
        if (!text.includes(anchor)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4bxDossierRel,
            message: `Pass 4bx dossier anchor violation: "${p4bxDossierRel}" missing required anchor "${anchor}"`
          })
        }
      }
      if (p4bxLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bxDossierRel,
          message: `Pass 4bx dossier portability violation: local file:// URI in "${p4bxDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bxDossierRel,
          message: `Pass 4bx dossier encoding violation: U+FFFD in "${p4bxDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4bxDossierRel,
            message: `Pass 4bx dossier encoding violation: control char 0x${code.toString(16)} in "${p4bxDossierRel}"`
          })
          break
        }
      }
      if (p4bxBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bxDossierRel,
          message: `Pass 4bx dossier prose hygiene violation: bash-$-corrupted token in "${p4bxDossierRel}"`
        })
      }
      if (p4bxAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bxDossierRel,
          message: `Pass 4bx dossier non-investment-advice violation: banned advice phrase in "${p4bxDossierRel}"`
        })
      }
    }

    // Guard 5: Prerequisite non-regression lock
    if (parsed.software_product_cohort.length < 296) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bx prerequisite regression: expected >= 296 software_product_cohort rows, got ${parsed.software_product_cohort.length}`
      })
    }
    if (parsed.software_supply_series.length < 1004) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bx prerequisite regression: expected >= 1004 software_supply_series rows, got ${parsed.software_supply_series.length}`
      })
    }
    if (parsed.orgs.length < 559) {
      errors.push({
        pass: 'policy',
        table: 'orgs',
        location: loaded.orgs.filePath,
        message: `Pass 4bx prerequisite regression: expected >= 559 orgs rows, got ${parsed.orgs.length}`
      })
    }
  }

  // Pass 4by: Ring 2C P10.07 Digital Ownership Revocation, Account Bans & Statutory Counter-Movements (6 guards)
  const p4bySources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1007-')
  )
  const p4byEvents = parsed.policy_social_events.filter((r) => r.category === 'digital_ownership_consumer_law')
  const p4byFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.07')
  if (p4bySources.length > 0 || p4byEvents.length > 0 || p4byFindings.length > 0) {
    const p4byHexShaRe = /^[0-9a-f]{64}$/
    const p4byRepeatedShaRe = /^(.)\1{63}$/
    const p4byBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4byLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4byAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4byOfficialLawHostRe =
      /leginfo\.legislature\.ca\.gov|publications\.europa\.eu|register\.eci\.ec\.europa\.eu|ec\.europa\.eu|citizens-initiative\.europa\.eu|cdn\.ca9\.uscourts\.gov|law\.justia\.com|law\.cornell\.edu|federalregister\.gov|petition\.parliament\.uk|legislation\.gov\.uk|accc\.gov\.au/i
    const p4byRequiredMechs = ['mech-digital-ownership-erosion-sovereign-software-backlash'] as const
    const p4byRequiredBlockers = ['blk/liability-insurability-trust'] as const
    const p4byRequiredAnchors = [
      'Steam',
      'Xbox',
      'PlayStation',
      'Ubisoft',
      'Adobe',
      'Stop Killing Games',
      'AB 2426',
      '2019/770',
      'Counter-Evidence',
      'Falsification'
    ] as const

    const p4byCitedIds = new Set<string>()
    const p4byFindingCitedIds = new Set<string>()
    const p4byUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4byUrlCounts.set(u, (p4byUrlCounts.get(u) ?? 0) + 1)
    }

    // Guard 2: >= 31 digital_ownership_consumer_law events (13 EULA/shutdown + 18 statutory/judicial), strict src-p1007-* isolation
    if (p4byEvents.length < 31) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4by event count violation: expected >= 31 digital_ownership_consumer_law events, got ${p4byEvents.length}`
      })
    }
    let p4byEulaCount = 0
    let p4byStatuteCount = 0
    for (const ev of p4byEvents) {
      const evId = String(ev.event_id ?? '?')
      const evLoc = `${loaded.policy_social_events.filePath}#${evId}`
      const sid = typeof ev.source_id === 'string' ? ev.source_id : ''
      if (!sid.startsWith('src-p1007-')) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.source_id`,
          message: `Pass 4by policy event isolation violation: non-src-p1007-* source_id "${sid}" bleeds across adapters`
        })
      } else {
        p4byCitedIds.add(sid)
      }
      if (ev.content_modality !== 'infrastructure_non_ip') {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.content_modality`,
          message: `Pass 4by modality isolation violation: expected "infrastructure_non_ip", got "${String(ev.content_modality)}"`
        })
      }
      if (ev.friction_domain === 'digital_ownership_eula_revocation') p4byEulaCount += 1
      else if (ev.friction_domain === 'digital_ownership_statutory_law') p4byStatuteCount += 1
      for (const physCol of [
        'hazard_class',
        'bilateral_theater',
        'monetary_impact_usd_m',
        'capacity_mw',
        'power_source_type'
      ] as const) {
        if (ev[physCol] !== null && ev[physCol] !== undefined) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: `${evLoc}.${physCol}`,
            message: `Pass 4by physical/geo column violation: "${evId}.${physCol}" must remain null on digital_ownership_consumer_law events`
          })
        }
      }
      const evSummary = typeof ev.summary === 'string' ? ev.summary.trim() : ''
      if (evSummary.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.summary`,
          message: `Pass 4by summary length violation: "${evId}" expected >= 80 chars, got ${evSummary.length}`
        })
      }
      if (p4byLocalUriRe.test(evSummary)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.summary`,
          message: `Pass 4by portability violation: local file:// URI in "${evId}.summary"`
        })
      }
      if (p4byAdviceRe.test(evSummary)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.summary`,
          message: `Pass 4by non-investment-advice violation: banned advice phrase in "${evId}.summary"`
        })
      }
      if (p4byBashDollarRe.test(evSummary)) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: `${evLoc}.summary`,
          message: `Pass 4by prose hygiene violation: bash-$-corrupted token in "${evId}.summary"`
        })
      }
    }
    if (p4byEulaCount < 13 || p4byStatuteCount < 18) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4by event balance violation: expected >= 13 EULA/shutdown (${p4byEulaCount}) and >= 18 statutory/judicial (${p4byStatuteCount})`
      })
    }

    // Guard 3: Paper XII Finding #107 isolation, depth, mechanism/blocker links, hygiene & non-investment-advice
    if (p4byFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4by Finding #107 violation: missing synthesis_findings entry for step_id="P10.07"'
      })
    }
    for (const f of p4byFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (f.finding_kind !== 'policy_or_macro_verdict') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.finding_kind`,
          message: `Pass 4by Finding #107 kind violation: expected "policy_or_macro_verdict", got "${String(f.finding_kind)}"`
        })
      }
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4by Finding #107 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        if (!sid.startsWith('src-p1007-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4by Finding #107 isolation violation: non-src-p1007-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4byCitedIds.add(sid)
          p4byFindingCitedIds.add(sid)
        }
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (baseline.length < 20 || counter.length < 120 || falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4by Finding #107 depth violation: "${fid}" requires baseline>=20 (${baseline.length}), counter>=120 (${counter.length}), falsification>=80 (${falsify.length})`
        })
      }
      const fMechs = new Set(
        Array.isArray(f.linked_mechanism_ids)
          ? f.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
          : []
      )
      for (const reqMech of p4byRequiredMechs) {
        if (!fMechs.has(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_mechanism_ids`,
            message: `Pass 4by Finding #107 mechanism link violation: missing "${reqMech}"`
          })
        }
      }
      const fBlockers = new Set(
        Array.isArray(f.linked_blocker_ids)
          ? f.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
          : []
      )
      for (const reqBlk of p4byRequiredBlockers) {
        if (!fBlockers.has(reqBlk)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_blocker_ids`,
            message: `Pass 4by Finding #107 blocker link violation: missing "${reqBlk}"`
          })
        }
      }
      for (const [field, val] of [
        ['title', f.title],
        ['headline_claim', f.headline_claim],
        ['quantitative_effect_summary', f.quantitative_effect_summary],
        ['baseline_or_prior_refuted', f.baseline_or_prior_refuted],
        ['counter_evidence_and_limits', f.counter_evidence_and_limits],
        ['falsification_trigger', f.falsification_trigger]
      ] as const) {
        if (typeof val !== 'string') continue
        if (p4byAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4by Finding #107 non-investment-advice violation in "${field}"`
          })
        }
        if (p4byBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4by Finding #107 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 1 & Guard 6: >= 79 src-p1007-* provenance, zero dup/bare-root/eur-lex/companyfacts URLs, SHA, 100% linkage, >= 20 official law primaries
    if (p4bySources.length < 79) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4by source count violation: expected >= 79 src-p1007-* sources, got ${p4bySources.length}`
      })
    }
    let p4byOfficialLawValid = 0
    for (const row of p4bySources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4byUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      if (url.includes('eur-lex.europa.eu')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by EUR-Lex WAF-202 ban violation: "${url}" must use publications.europa.eu CELLAR REST API`
        })
      }
      if (url.includes('data.sec.gov/api/xbrl/companyfacts/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by P11.01 companyfacts reservation violation: "${url}" must stay reserved for P11.01`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4by bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by invalid canonical_url violation: "${url}"`
        })
      }
      let hasValidSha = false
      if (typeof row.content_sha256 !== 'string' || !p4byHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else if (p4byRepeatedShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by repeated-char SHA violation on "${sid}"`
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4by zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        } else {
          hasValidSha = true
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4byCitedIds.has(sid) || !p4byFindingCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4by zero-unreferenced src-p1007-* linkage violation: "${sid}" is not cited in Finding #107`
        })
      }
      const kind = String(row.source_kind ?? '')
      if ((kind === 'policy_doc' || kind === 'court_docket') && hasValidSha && p4byOfficialLawHostRe.test(url)) {
        p4byOfficialLawValid += 1
      }
    }
    if (p4byOfficialLawValid < 20) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4by official statutory/judicial provenance floor violation: expected >= 20 official law primaries with valid SHA-256, got ${p4byOfficialLawValid}`
      })
    }

    // Guard 4: Dossier lock (>= 6,000B, required anchors, clean encoding/hygiene/advice/portability)
    const p4byDossierRel = 'content/software/digital-ownership-revocation-and-law.md'
    const p4byDossierAbs = join(rootDir, p4byDossierRel)
    if (!existsSync(p4byDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: p4byDossierRel,
        message: `Pass 4by dossier lock violation: missing "${p4byDossierRel}"`
      })
    } else {
      const text = readFileSync(p4byDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4byDossierRel,
          message: `Pass 4by dossier size violation: "${p4byDossierRel}" is under 6,000 bytes`
        })
      }
      for (const anchor of p4byRequiredAnchors) {
        if (!text.includes(anchor)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4byDossierRel,
            message: `Pass 4by dossier anchor violation: "${p4byDossierRel}" missing required anchor "${anchor}"`
          })
        }
      }
      if (p4byLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4byDossierRel,
          message: `Pass 4by dossier portability violation: local file:// URI in "${p4byDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4byDossierRel,
          message: `Pass 4by dossier encoding violation: U+FFFD in "${p4byDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4byDossierRel,
            message: `Pass 4by dossier encoding violation: control char 0x${code.toString(16)} in "${p4byDossierRel}"`
          })
          break
        }
      }
      if (p4byBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4byDossierRel,
          message: `Pass 4by dossier prose hygiene violation: bash-$-corrupted token in "${p4byDossierRel}"`
        })
      }
      if (p4byAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4byDossierRel,
          message: `Pass 4by dossier non-investment-advice violation: banned advice phrase in "${p4byDossierRel}"`
        })
      }
    }

    // Guard 5: Prerequisite & Phase 4 policy non-regression lock
    if (parsed.software_product_cohort.length < 296) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4by prerequisite regression: expected >= 296 software_product_cohort rows, got ${parsed.software_product_cohort.length}`
      })
    }
    if (parsed.software_supply_series.length < 1004) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4by prerequisite regression: expected >= 1004 software_supply_series rows, got ${parsed.software_supply_series.length}`
      })
    }
    if (parsed.orgs.length < 559) {
      errors.push({
        pass: 'policy',
        table: 'orgs',
        location: loaded.orgs.filePath,
        message: `Pass 4by prerequisite regression: expected >= 559 orgs rows, got ${parsed.orgs.length}`
      })
    }
    const nonRing2cEvents = parsed.policy_social_events.filter(
      (r) => r.category !== 'digital_ownership_consumer_law'
    ).length
    if (nonRing2cEvents !== 185) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4by non-regression violation: expected exactly 185 non-digital_ownership_consumer_law policy_social_events, got ${nonRing2cEvents}`
      })
    }
  }

  // Pass 4bz: Ring 2C P10.08 55-Year Software Development, Deployment & Release-Cycle Compression (6 guards)
  const p4bzSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1008-')
  )
  const p4bzFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.08')
  if (p4bzSources.length > 0 || p4bzFindings.length > 0) {
    const p4bzHexShaRe = /^[0-9a-f]{64}$/
    const p4bzRepeatedShaRe = /^(.)\1{63}$/
    const p4bzBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4bzLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4bzAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4bzOpenAlexRe = /^https:\/\/api\.openalex\.org\/works\/W\d+$/
    const p4bzWaybackGitClearRe = /^https:\/\/web\.archive\.org\/web\/\d+id_\/https?:\/\/[^/]*gitclear\.com\//i
    const p4bzRequiredMechs = [
      'mech-marginal-code-collapse-saas-oversupply-loop',
      'mech-digital-ownership-erosion-sovereign-software-backlash'
    ] as const
    const p4bzRequiredBlockers = ['blk/verification-gap'] as const
    const p4bzRequiredAnchors = [
      'Waterfall',
      'Agile',
      'Continuous Delivery',
      'DORA',
      'METR',
      'GitClear',
      'Vibe',
      'Counter-Evidence',
      'Falsification'
    ] as const

    const p4bzFindingCitedIds = new Set<string>()
    const p4bzUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4bzUrlCounts.set(u, (p4bzUrlCounts.get(u) ?? 0) + 1)
    }

    // Guard 2 & Guard 3: Paper XII Finding #108 isolation, depth, mechanism/blocker links, hygiene & non-investment-advice
    if (p4bzFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4bz Finding #108 violation: missing synthesis_findings entry for step_id="P10.08"'
      })
    }
    for (const f of p4bzFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (f.finding_kind !== 'cross_ring_paradox') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.finding_kind`,
          message: `Pass 4bz Finding #108 kind violation: expected "cross_ring_paradox", got "${String(f.finding_kind)}"`
        })
      }
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4bz Finding #108 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        if (!sid.startsWith('src-p1008-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4bz Finding #108 isolation violation: non-src-p1008-* citation "${sid}" bleeds across adapters`
          })
        } else {
          p4bzFindingCitedIds.add(sid)
        }
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (baseline.length < 20 || counter.length < 120 || falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4bz Finding #108 depth violation: "${fid}" requires baseline>=20 (${baseline.length}), counter>=120 (${counter.length}), falsification>=80 (${falsify.length})`
        })
      }
      const fMechs = new Set(
        Array.isArray(f.linked_mechanism_ids)
          ? f.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
          : []
      )
      for (const reqMech of p4bzRequiredMechs) {
        if (!fMechs.has(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_mechanism_ids`,
            message: `Pass 4bz Finding #108 mechanism link violation: missing "${reqMech}"`
          })
        }
      }
      const fBlockers = new Set(
        Array.isArray(f.linked_blocker_ids)
          ? f.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
          : []
      )
      for (const reqBlk of p4bzRequiredBlockers) {
        if (!fBlockers.has(reqBlk)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_blocker_ids`,
            message: `Pass 4bz Finding #108 blocker link violation: missing "${reqBlk}"`
          })
        }
      }
      for (const [field, val] of [
        ['title', f.title],
        ['headline_claim', f.headline_claim],
        ['quantitative_effect_summary', f.quantitative_effect_summary],
        ['baseline_or_prior_refuted', f.baseline_or_prior_refuted],
        ['counter_evidence_and_limits', f.counter_evidence_and_limits],
        ['falsification_trigger', f.falsification_trigger]
      ] as const) {
        if (typeof val !== 'string') continue
        if (p4bzAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bz Finding #108 non-investment-advice violation in "${field}"`
          })
        }
        if (p4bzBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4bz Finding #108 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 1 & Guard 6: >= 90 src-p1008-* provenance, zero dup/bare-root/companyfacts/live-gitclear URLs, SHA, 100% linkage, group floors
    if (p4bzSources.length < 90) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bz source count violation: expected >= 90 src-p1008-* sources, got ${p4bzSources.length}`
      })
    }
    let p4bzOpenAlexValid = 0
    let p4bzPdfValid = 0
    let p4bzWaybackGitClearValid = 0
    let p4bzMediaWikiValid = 0
    for (const row of p4bzSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if ((p4bzUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      if (url.includes('data.sec.gov/api/xbrl/companyfacts/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz P11.01 companyfacts reservation violation: "${url}" must stay reserved for P11.01`
        })
      }
      if (url.toLowerCase().includes('gitclear.com') && !url.startsWith('https://web.archive.org/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz live gitclear.com Cloudflare-403 ban violation: "${url}" must use Wayback id_ snapshot`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4bz bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz invalid canonical_url violation: "${url}"`
        })
      }
      let hasValidSha = false
      if (typeof row.content_sha256 !== 'string' || !p4bzHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else if (p4bzRepeatedShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz repeated-char SHA violation on "${sid}"`
        })
      } else {
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4bz zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        } else {
          hasValidSha = true
        }
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      const allowedMode =
        (mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')) ||
        (mode === 'full_markdown_snapshot' &&
          PERMISSIVE_SNAPSHOT_SET.has(spdx) &&
          localPath.startsWith('content/sources/open-cards/'))
      if (!allowedMode) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" with license_spdx="${spdx}" and local_path="${localPath}"`
        })
      }
      if (!p4bzFindingCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4bz zero-unreferenced src-p1008-* linkage violation: "${sid}" is not cited in Finding #108`
        })
      }
      if (hasValidSha) {
        if (sid.startsWith('src-p1008-oa-') && spdx === 'CC0-1.0' && p4bzOpenAlexRe.test(url)) p4bzOpenAlexValid += 1
        if (sid.startsWith('src-p1008-pdf-') && url.toLowerCase().endsWith('.pdf')) p4bzPdfValid += 1
        if (sid.startsWith('src-p1008-wb-') && p4bzWaybackGitClearRe.test(url)) p4bzWaybackGitClearValid += 1
        if (
          sid.startsWith('src-p1008-mw-') &&
          spdx === 'CC-BY-SA-4.0' &&
          url.startsWith('https://en.wikipedia.org/w/api.php?')
        ) {
          p4bzMediaWikiValid += 1
        }
      }
    }
    if (p4bzOpenAlexValid < 52 || p4bzPdfValid < 2 || p4bzWaybackGitClearValid < 2 || p4bzMediaWikiValid < 2) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4bz group provenance floor violation: oa=${p4bzOpenAlexValid} (min 52), pdf=${p4bzPdfValid} (min 2), wb_gitclear=${p4bzWaybackGitClearValid} (min 2), mw=${p4bzMediaWikiValid} (min 2)`
      })
    }

    // Guard 4: Dossier lock (>= 6,000B, required anchors, clean encoding/hygiene/advice/portability)
    const p4bzDossierRel = 'content/software/release-cycle-compression-1969-2026.md'
    const p4bzDossierAbs = join(rootDir, p4bzDossierRel)
    if (!existsSync(p4bzDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: p4bzDossierRel,
        message: `Pass 4bz dossier lock violation: missing "${p4bzDossierRel}"`
      })
    } else {
      const text = readFileSync(p4bzDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 6000) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bzDossierRel,
          message: `Pass 4bz dossier size violation: "${p4bzDossierRel}" is under 6,000 bytes`
        })
      }
      for (const anchor of p4bzRequiredAnchors) {
        if (!text.includes(anchor)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4bzDossierRel,
            message: `Pass 4bz dossier anchor violation: "${p4bzDossierRel}" missing required anchor "${anchor}"`
          })
        }
      }
      if (p4bzLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bzDossierRel,
          message: `Pass 4bz dossier portability violation: local file:// URI in "${p4bzDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bzDossierRel,
          message: `Pass 4bz dossier encoding violation: U+FFFD in "${p4bzDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4bzDossierRel,
            message: `Pass 4bz dossier encoding violation: control char 0x${code.toString(16)} in "${p4bzDossierRel}"`
          })
          break
        }
      }
      if (p4bzBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bzDossierRel,
          message: `Pass 4bz dossier prose hygiene violation: bash-$-corrupted token in "${p4bzDossierRel}"`
        })
      }
      if (p4bzAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4bzDossierRel,
          message: `Pass 4bz dossier non-investment-advice violation: banned advice phrase in "${p4bzDossierRel}"`
        })
      }
    }

    // Guard 5: Prerequisite non-regression lock
    if (parsed.software_product_cohort.length < 296) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 296 software_product_cohort rows, got ${parsed.software_product_cohort.length}`
      })
    }
    if (parsed.software_supply_series.length < 1004) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 1004 software_supply_series rows, got ${parsed.software_supply_series.length}`
      })
    }
    if (parsed.orgs.length < 559) {
      errors.push({
        pass: 'policy',
        table: 'orgs',
        location: loaded.orgs.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 559 orgs rows, got ${parsed.orgs.length}`
      })
    }
    if (parsed.policy_social_events.length < 216) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 216 policy_social_events rows, got ${parsed.policy_social_events.length}`
      })
    }
    const p4bzNonRing2cEvents = parsed.policy_social_events.filter(
      (r) => r.category !== 'digital_ownership_consumer_law'
    ).length
    if (p4bzNonRing2cEvents !== 185) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4bz non-regression violation: expected exactly 185 non-digital_ownership_consumer_law policy_social_events, got ${p4bzNonRing2cEvents}`
      })
    }
    if (parsed.real_world_rcts.length < 71) {
      errors.push({
        pass: 'policy',
        table: 'real_world_rcts',
        location: loaded.real_world_rcts.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 71 real_world_rcts rows, got ${parsed.real_world_rcts.length}`
      })
    }
    if (parsed.pricing_perf.length < 2893) {
      errors.push({
        pass: 'policy',
        table: 'pricing_perf',
        location: loaded.pricing_perf.filePath,
        message: `Pass 4bz prerequisite regression: expected >= 2893 pricing_perf rows, got ${parsed.pricing_perf.length}`
      })
    }
  }

  // Pass 4ca: Ring 2C P10.09 75-Year Software Survival Curves, Hazard Rates & Ownership-Revocability Regimes (6 guards)
  const p4caSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1009-oa-')
  )
  const p4caFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.09')
  if (p4caSources.length > 0 || p4caFindings.length > 0) {
    const p4caHexShaRe = /^[0-9a-f]{64}$/
    const p4caRepeatedShaRe = /^(.)\1{63}$/
    const p4caBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4caLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4caAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4caOpenAlexRe = /^https:\/\/api\.openalex\.org\/works\/W\d+$/
    const p4caRequiredMechs = [
      'mech-marginal-code-collapse-saas-oversupply-loop',
      'mech-digital-ownership-erosion-sovereign-software-backlash'
    ] as const
    const p4caRequiredBlockers = ['blk/verification-gap', 'blk/liability-insurability-trust'] as const
    const p4caRequiredAnchors = [
      'Kaplan-Meier',
      'Mantel-Byar',
      'Aalen-Johansen',
      'Cox',
      'Left-Truncation',
      'Ratchet',
      'Counter-Evidence',
      'Falsification',
      'P10.10'
    ] as const

    const p4caFindingCitedIds = new Set<string>()
    const p4caUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4caUrlCounts.set(u, (p4caUrlCounts.get(u) ?? 0) + 1)
    }

    // Guard 2 & Guard 3: Paper XII Finding #109 isolation, depth, mechanism/blocker links, hygiene & non-investment-advice
    if (p4caFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4ca Finding #109 violation: missing synthesis_findings entry for step_id="P10.09"'
      })
    }
    for (const f of p4caFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (f.finding_kind !== 'empirical_law') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.finding_kind`,
          message: `Pass 4ca Finding #109 kind violation: expected "empirical_law", got "${String(f.finding_kind)}"`
        })
      }
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4ca Finding #109 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        p4caFindingCitedIds.add(sid)
        if (!sid.startsWith('src-p1009-oa-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4ca Finding #109 isolation violation: non-src-p1009-oa-* citation "${sid}" bleeds across adapters`
          })
        }
      }
      const paperIds = Array.isArray(f.paper_ids) ? f.paper_ids.filter((v): v is string => typeof v === 'string') : []
      if (!paperIds.includes('paper_12')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.paper_ids`,
          message: `Pass 4ca Finding #109 paper_ids violation: "${fid}" missing "paper_12"`
        })
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted : ''
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger : ''
      if (baseline.length < 20 || counter.length < 120 || falsify.length < 80) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4ca Finding #109 depth violation: "${fid}" requires baseline>=20 (${baseline.length}), counter>=120 (${counter.length}), falsification>=80 (${falsify.length})`
        })
      }
      const mechIds = Array.isArray(f.linked_mechanism_ids)
        ? f.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
        : []
      for (const reqMech of p4caRequiredMechs) {
        if (!mechIds.includes(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_mechanism_ids`,
            message: `Pass 4ca Finding #109 mechanism link violation: missing "${reqMech}"`
          })
        }
      }
      const blkIds = Array.isArray(f.linked_blocker_ids)
        ? f.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
        : []
      for (const reqBlk of p4caRequiredBlockers) {
        if (!blkIds.includes(reqBlk)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_blocker_ids`,
            message: `Pass 4ca Finding #109 blocker link violation: missing "${reqBlk}"`
          })
        }
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (p4caAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4ca Finding #109 non-investment-advice violation in "${field}"`
          })
        }
        if (p4caBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4ca Finding #109 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 1: src-p1009-oa-* provenance, OpenAlex URL, companyfacts ban, non-synthetic SHA & 40/40 linkage
    if (p4caSources.length < 40) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4ca source count violation: expected >= 40 src-p1009-oa-* sources, got ${p4caSources.length}`
      })
    }
    for (const s of p4caSources) {
      const sid = String(s.source_id ?? '?')
      const sLoc = `${loaded.sources.filePath}#${sid}`
      const url = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if ((p4caUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4ca duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      if (url.includes('data.sec.gov/api/xbrl/companyfacts/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4ca P11.01 companyfacts reservation violation: "${url}" must stay reserved for P11.01`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/' || parsedUrl.pathname.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: `${sLoc}.canonical_url`,
            message: `Pass 4ca bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4ca invalid canonical_url violation: "${url}"`
        })
      }
      if (!p4caOpenAlexRe.test(url)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4ca OpenAlex URL lock violation: "${sid}" must match https://api.openalex.org/works/W<id>, got "${url}"`
        })
      }
      const spdx = typeof s.license_spdx === 'string' ? s.license_spdx : ''
      if (spdx !== 'CC0-1.0') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.license_spdx`,
          message: `Pass 4ca license lock violation: "${sid}" expected CC0-1.0, got "${spdx}"`
        })
      }
      const sha = typeof s.content_sha256 === 'string' ? s.content_sha256 : ''
      if (!p4caHexShaRe.test(sha)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.content_sha256`,
          message: `Pass 4ca SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else if (p4caRepeatedShaRe.test(sha)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.content_sha256`,
          message: `Pass 4ca repeated-char SHA violation on "${sid}"`
        })
      } else {
        const synthCandidate = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: url,
              source_kind: s.source_kind,
              title: s.title,
              authors_or_org: s.authors_or_org,
              published_at: s.published_at
            })
          )
          .digest('hex')
        if (sha === synthCandidate) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: `${sLoc}.content_sha256`,
            message:
              'Pass 4ca zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = typeof s.storage_mode === 'string' ? s.storage_mode : ''
      const localPath = typeof s.local_path === 'string' ? s.local_path : ''
      const modeOk = mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')
      if (!modeOk) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.storage_mode`,
          message: `Pass 4ca storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" and local_path="${localPath}"`
        })
      }
      if (!p4caFindingCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: sLoc,
          message: `Pass 4ca zero-unreferenced src-p1009-oa-* linkage violation: "${sid}" is not cited in Finding #109`
        })
      }
    }

    // Guard 4: 10-section monograph lock
    const p4caDossierRel = 'content/software/software-survival-and-ownership-regimes.md'
    const p4caDossierAbs = join(rootDir, p4caDossierRel)
    if (!existsSync(p4caDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: p4caDossierRel,
        message: `Pass 4ca dossier lock violation: missing "${p4caDossierRel}"`
      })
    } else {
      const text = readFileSync(p4caDossierAbs, 'utf-8')
      const byteLen = Buffer.byteLength(text, 'utf-8')
      if (byteLen < 8_000) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4caDossierRel,
          message: `Pass 4ca dossier size violation: "${p4caDossierRel}" is ${byteLen} bytes (min 8,000 bytes)`
        })
      }
      for (const anchor of p4caRequiredAnchors) {
        if (!text.includes(anchor)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4caDossierRel,
            message: `Pass 4ca dossier anchor violation: "${p4caDossierRel}" missing required anchor "${anchor}"`
          })
        }
      }
      if (p4caLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4caDossierRel,
          message: `Pass 4ca dossier portability violation: local file:// URI in "${p4caDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4caDossierRel,
          message: `Pass 4ca dossier encoding violation: U+FFFD in "${p4caDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4caDossierRel,
            message: `Pass 4ca dossier encoding violation: control char 0x${code.toString(16)} in "${p4caDossierRel}"`
          })
          break
        }
      }
      if (p4caBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4caDossierRel,
          message: `Pass 4ca dossier prose hygiene violation: bash-$-corrupted token in "${p4caDossierRel}"`
        })
      }
      if (p4caAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4caDossierRel,
          message: `Pass 4ca dossier non-investment-advice violation: banned advice phrase in "${p4caDossierRel}"`
        })
      }
    }

    // Guard 5: Prerequisite non-regression lock
    if (parsed.software_product_cohort.length < 296) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4ca prerequisite regression: expected >= 296 software_product_cohort rows, got ${parsed.software_product_cohort.length}`
      })
    }
    if (parsed.software_supply_series.length < 1004) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4ca prerequisite regression: expected >= 1004 software_supply_series rows, got ${parsed.software_supply_series.length}`
      })
    }
    if (parsed.policy_social_events.length < 216) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4ca prerequisite regression: expected >= 216 policy_social_events rows, got ${parsed.policy_social_events.length}`
      })
    }
    const p4caNonRing2cEvents = parsed.policy_social_events.filter(
      (r) => r.category !== 'digital_ownership_consumer_law'
    ).length
    if (p4caNonRing2cEvents !== 185) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4ca non-regression violation: expected exactly 185 non-digital_ownership_consumer_law policy_social_events, got ${p4caNonRing2cEvents}`
      })
    }
    if (parsed.orgs.length < 559) {
      errors.push({
        pass: 'policy',
        table: 'orgs',
        location: loaded.orgs.filePath,
        message: `Pass 4ca prerequisite regression: expected >= 559 orgs rows, got ${parsed.orgs.length}`
      })
    }

    // Guard 6: cross_ring_mechanisms non-regression lock (backward-safe for post-P10.10/W3 status upgrades)
    for (const reqMech of p4caRequiredMechs) {
      const found = parsed.cross_ring_mechanisms.some((m) => m.id === reqMech)
      if (!found) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#${reqMech}`,
          message: `Pass 4ca cross_ring_mechanisms regression: missing required mechanism "${reqMech}"`
        })
      }
    }
  }

  // Pass 4cb: Ring 2C P10.10 Historical Laws of Software Longevity & Pre-AI to AI-Era Structural Continuity (6 guards)
  const p4cbSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1010-oa-')
  )
  const p4cbFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P10.10')
  if (p4cbSources.length > 0 || p4cbFindings.length > 0) {
    const p4cbHexShaRe = /^[0-9a-f]{64}$/
    const p4cbRepeatedShaRe = /^(.)\1{63}$/
    const p4cbBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4cbLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4cbAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4cbOpenAlexRe = /^https:\/\/api\.openalex\.org\/works\/W\d+$/
    const p4cbRequiredMechs = [
      'mech-marginal-code-collapse-saas-oversupply-loop',
      'mech-digital-ownership-erosion-sovereign-software-backlash'
    ] as const
    const p4cbRequiredBlockers = [
      'blk/verification-gap',
      'blk/liability-insurability-trust',
      'blk/static-data-exhaustion'
    ] as const
    const p4cbRequiredPapers = ['paper_10', 'paper_11', 'paper_12'] as const
    const p4cbRequiredRings = ['2C', '2D'] as const
    const p4cbRequiredAnchors = [
      'pooledSoftwareLongevityLawScore',
      'Platform Shift',
      'Rent-Seeking',
      'Lock-In',
      'Revocability',
      'Verification',
      'Counter-Example',
      'Falsification',
      'Paper XI',
      'Paper XII'
    ] as const
    const p4cbRequiredSteps = [
      'P10.01',
      'P10.02',
      'P10.03',
      'P10.04',
      'P10.05',
      'P10.06',
      'P10.07',
      'P10.08',
      'P10.09',
      'P10.10'
    ] as const

    const p4cbFindingCitedIds = new Set<string>()
    const p4cbUrlCounts = new Map<string, number>()
    for (const s of parsed.sources) {
      const u = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if (u) p4cbUrlCounts.set(u, (p4cbUrlCounts.get(u) ?? 0) + 1)
    }

    // Guard 2 & Guard 3: Paper XII Finding #110 completeness, isolation, depth, mechanism/blocker links & hygiene
    if (p4cbFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4cb Finding #110 violation: missing synthesis_findings entry for step_id="P10.10"'
      })
    }
    for (const f of p4cbFindings) {
      const fid = String(f.finding_id ?? '?')
      const fLoc = `${loaded.synthesis_findings.filePath}#${fid}`
      if (f.finding_kind !== 'empirical_law') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.finding_kind`,
          message: `Pass 4cb Finding #110 kind violation: expected "empirical_law", got "${String(f.finding_kind)}"`
        })
      }
      const fSrcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (fSrcIds.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: `${fLoc}.source_ids`,
          message: `Pass 4cb Finding #110 violation: "${fid}" has empty source_ids`
        })
      }
      for (const sid of fSrcIds) {
        p4cbFindingCitedIds.add(sid)
        if (!sid.startsWith('src-p1010-oa-')) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.source_ids`,
            message: `Pass 4cb Finding #110 isolation violation: non-src-p1010-oa-* citation "${sid}" bleeds across adapters`
          })
        }
      }
      const paperIds = Array.isArray(f.paper_ids) ? f.paper_ids.filter((v): v is string => typeof v === 'string') : []
      for (const reqPaper of p4cbRequiredPapers) {
        if (!paperIds.includes(reqPaper)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.paper_ids`,
            message: `Pass 4cb Finding #110 paper_ids violation: "${fid}" missing "${reqPaper}"`
          })
        }
      }
      const rings = Array.isArray(f.rings) ? f.rings.filter((v): v is string => typeof v === 'string') : []
      for (const reqRing of p4cbRequiredRings) {
        if (!rings.includes(reqRing)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.rings`,
            message: `Pass 4cb Finding #110 rings violation: "${fid}" missing "${reqRing}"`
          })
        }
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted : ''
      const counter = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger : ''
      if (baseline.length < 20 || counter.length < 150 || falsify.length < 100) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: fLoc,
          message: `Pass 4cb Finding #110 depth violation: "${fid}" requires baseline>=20 (${baseline.length}), counter>=150 (${counter.length}), falsification>=100 (${falsify.length})`
        })
      }
      const mechIds = Array.isArray(f.linked_mechanism_ids)
        ? f.linked_mechanism_ids.filter((v): v is string => typeof v === 'string')
        : []
      for (const reqMech of p4cbRequiredMechs) {
        if (!mechIds.includes(reqMech)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_mechanism_ids`,
            message: `Pass 4cb Finding #110 mechanism link violation: missing "${reqMech}"`
          })
        }
      }
      const blkIds = Array.isArray(f.linked_blocker_ids)
        ? f.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
        : []
      for (const reqBlk of p4cbRequiredBlockers) {
        if (!blkIds.includes(reqBlk)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.linked_blocker_ids`,
            message: `Pass 4cb Finding #110 blocker link violation: missing "${reqBlk}"`
          })
        }
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (p4cbAdviceRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4cb Finding #110 non-investment-advice violation in "${field}"`
          })
        }
        if (p4cbBashDollarRe.test(val)) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${fLoc}.${field}`,
            message: `Pass 4cb Finding #110 prose hygiene violation: bash-$-corrupted token in "${field}"`
          })
        }
      }
    }

    // Guard 1: src-p1010-oa-* provenance, OpenAlex URL, companyfacts ban, non-synthetic SHA & 40/40 linkage
    if (p4cbSources.length < 40) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4cb source count violation: expected >= 40 src-p1010-oa-* sources, got ${p4cbSources.length}`
      })
    }
    for (const s of p4cbSources) {
      const sid = String(s.source_id ?? '?')
      const sLoc = `${loaded.sources.filePath}#${sid}`
      const url = typeof s.canonical_url === 'string' ? s.canonical_url : ''
      if ((p4cbUrlCounts.get(url) ?? 0) > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4cb duplicate canonical_url violation: "${url}" appears more than once in sources`
        })
      }
      if (url.includes('data.sec.gov/api/xbrl/companyfacts/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4cb P11.01 companyfacts reservation violation: "${url}" must stay reserved for P11.01`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/' || parsedUrl.pathname.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: `${sLoc}.canonical_url`,
            message: `Pass 4cb bare-root URL violation: "${url}" has pathname="/"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4cb invalid canonical_url violation: "${url}"`
        })
      }
      if (!p4cbOpenAlexRe.test(url)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.canonical_url`,
          message: `Pass 4cb OpenAlex URL lock violation: "${sid}" must match https://api.openalex.org/works/W<id>, got "${url}"`
        })
      }
      const spdx = typeof s.license_spdx === 'string' ? s.license_spdx : ''
      if (spdx !== 'CC0-1.0') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.license_spdx`,
          message: `Pass 4cb license lock violation: "${sid}" expected CC0-1.0, got "${spdx}"`
        })
      }
      const sha = typeof s.content_sha256 === 'string' ? s.content_sha256 : ''
      if (!p4cbHexShaRe.test(sha)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.content_sha256`,
          message: `Pass 4cb SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else if (p4cbRepeatedShaRe.test(sha)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.content_sha256`,
          message: `Pass 4cb repeated-char SHA violation on "${sid}"`
        })
      } else {
        const synthCandidate = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: url,
              source_kind: s.source_kind,
              title: s.title,
              authors_or_org: s.authors_or_org,
              published_at: s.published_at
            })
          )
          .digest('hex')
        if (sha === synthCandidate) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: `${sLoc}.content_sha256`,
            message:
              'Pass 4cb zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      const mode = typeof s.storage_mode === 'string' ? s.storage_mode : ''
      const localPath = typeof s.local_path === 'string' ? s.local_path : ''
      const modeOk = mode === 'structured_digest_only' && localPath.startsWith('content/sources/digests/')
      if (!modeOk) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: `${sLoc}.storage_mode`,
          message: `Pass 4cb storage_mode violation: "${sid}" has disallowed storage_mode="${mode}" and local_path="${localPath}"`
        })
      }
      if (!p4cbFindingCitedIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: sLoc,
          message: `Pass 4cb zero-unreferenced src-p1010-oa-* linkage violation: "${sid}" is not cited in Finding #110`
        })
      }
    }

    // Guard 4: 10-section capstone monograph lock
    const p4cbDossierRel = 'content/software/historical-laws-of-software-longevity.md'
    const p4cbDossierAbs = join(rootDir, p4cbDossierRel)
    if (!existsSync(p4cbDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: p4cbDossierRel,
        message: `Pass 4cb monograph lock violation: missing "${p4cbDossierRel}"`
      })
    } else {
      const text = readFileSync(p4cbDossierAbs, 'utf-8')
      const byteLen = Buffer.byteLength(text, 'utf-8')
      if (byteLen < 10_000) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4cbDossierRel,
          message: `Pass 4cb monograph size violation: "${p4cbDossierRel}" is ${byteLen} bytes (min 10,000 bytes)`
        })
      }
      for (const anchor of p4cbRequiredAnchors) {
        if (!text.includes(anchor)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4cbDossierRel,
            message: `Pass 4cb monograph anchor violation: "${p4cbDossierRel}" missing required anchor "${anchor}"`
          })
        }
      }
      if (p4cbLocalUriRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4cbDossierRel,
          message: `Pass 4cb monograph portability violation: local file:// URI in "${p4cbDossierRel}"`
        })
      }
      if (text.includes('\uFFFD')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4cbDossierRel,
          message: `Pass 4cb monograph encoding violation: U+FFFD in "${p4cbDossierRel}"`
        })
      }
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: p4cbDossierRel,
            message: `Pass 4cb monograph encoding violation: control char 0x${code.toString(16)} in "${p4cbDossierRel}"`
          })
          break
        }
      }
      if (p4cbBashDollarRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4cbDossierRel,
          message: `Pass 4cb monograph prose hygiene violation: bash-$-corrupted token in "${p4cbDossierRel}"`
        })
      }
      if (p4cbAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: p4cbDossierRel,
          message: `Pass 4cb monograph non-investment-advice violation: banned advice phrase in "${p4cbDossierRel}"`
        })
      }
    }

    // Guard 5: Full Phase 10 (P10.01-P10.09) prerequisite & completeness non-regression lock
    if (parsed.software_supply_series.length < 1004) {
      errors.push({
        pass: 'policy',
        table: 'software_supply_series',
        location: loaded.software_supply_series.filePath,
        message: `Pass 4cb prerequisite regression: expected >= 1004 software_supply_series rows, got ${parsed.software_supply_series.length}`
      })
    }
    if (parsed.software_product_cohort.length < 296) {
      errors.push({
        pass: 'policy',
        table: 'software_product_cohort',
        location: loaded.software_product_cohort.filePath,
        message: `Pass 4cb prerequisite regression: expected >= 296 software_product_cohort rows, got ${parsed.software_product_cohort.length}`
      })
    }
    if (parsed.policy_social_events.length < 216) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4cb prerequisite regression: expected >= 216 policy_social_events rows, got ${parsed.policy_social_events.length}`
      })
    }
    const p4cbNonRing2cEvents = parsed.policy_social_events.filter(
      (r) => r.category !== 'digital_ownership_consumer_law'
    ).length
    if (p4cbNonRing2cEvents !== 185) {
      errors.push({
        pass: 'policy',
        table: 'policy_social_events',
        location: loaded.policy_social_events.filePath,
        message: `Pass 4cb non-regression violation: expected exactly 185 non-digital_ownership_consumer_law policy_social_events, got ${p4cbNonRing2cEvents}`
      })
    }
    if (parsed.orgs.length < 559) {
      errors.push({
        pass: 'policy',
        table: 'orgs',
        location: loaded.orgs.filePath,
        message: `Pass 4cb prerequisite regression: expected >= 559 orgs rows, got ${parsed.orgs.length}`
      })
    }
    const p4cbPresentSteps = new Set(parsed.synthesis_findings.map((r) => String(r.step_id ?? '')))
    for (const reqStep of p4cbRequiredSteps) {
      if (!p4cbPresentSteps.has(reqStep)) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loaded.synthesis_findings.filePath,
          message: `Pass 4cb prerequisite regression: missing synthesis_findings entry for step_id="${reqStep}"`
        })
      }
    }
    const p4cbAllP10Sources = parsed.sources.filter(
      (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p10')
    ).length
    if (p4cbAllP10Sources < 651) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4cb prerequisite regression: expected >= 651 src-p10* sources, got ${p4cbAllP10Sources}`
      })
    }

    // Guard 6: cross_ring_mechanisms presence lock (backward-safe for post-Wave-3 status upgrades)
    for (const reqMech of p4cbRequiredMechs) {
      const found = parsed.cross_ring_mechanisms.some((m) => m.id === reqMech)
      if (!found) {
        errors.push({
          pass: 'policy',
          table: 'cross_ring_mechanisms',
          location: `${loaded.cross_ring_mechanisms.filePath}#${reqMech}`,
          message: `Pass 4cb cross_ring_mechanisms regression: missing required mechanism "${reqMech}"`
        })
      }
    }
  }

  // Pass 4cc: Consolidated Phase 10 (Ring 2C — Paper X) Wave 1-4 Spine, Dossier, Coupling & Universal Provenance Locks
  const p4ccSources = parsed.sources.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p10'))
  if (
    p4ccSources.length > 0 ||
    (parsed.software_product_cohort.length >= 296 && parsed.software_supply_series.length >= 1004)
  ) {
    const p4ccLowerHexShaRe = /^[0-9a-f]{64}$/
    const p4ccRepeatedShaRe = /^(.)\1{63}$/
    const p4ccBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4ccLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4ccAdviceRe =
      /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
    const p4ccPaper8Re = /\bPaper VIII\b/
    const p4ccGenericHubPaths = new Set(['', '/', '/press', '/press/', '/investors', '/investors/'])
    const p4ccOpenCardIds = new Set(Object.keys(PHASE10_VERBATIM_OPEN_CARD_URLS))
    const p4ccPreDoiNullCitationIds = new Set([
      'src-p1008-doc-conway-1968-committees',
      'src-p1008-pdf-royce-1970-waterfall'
    ])
    const p4ccStewardOrgIds = [
      'accc',
      'cjeu',
      'french-cour-de-cassation',
      'internet-archive',
      'software-heritage',
      'uk-cma',
      'uk-parliament',
      'us-copyright-office',
      'us-courts-ca2',
      'us-courts-ca9'
    ] as const
    const p4ccLayer6SpofIds = new Set([
      'dexterous-tactile-hands',
      'ndfeb-rare-earth-magnets',
      'precision-robot-actuators'
    ])
    const p4ccMechMarginalId = 'mech-marginal-code-collapse-saas-oversupply-loop'
    const p4ccMechOwnershipId = 'mech-digital-ownership-erosion-sovereign-software-backlash'
    const p4ccCoupledBlockers = new Set([
      'blk/liability-insurability-trust',
      'blk/static-data-exhaustion',
      'blk/verification-gap'
    ])
    const p4ccRequiredSteps = Array.from({ length: 10 }, (_, idx) => `P10.${String(idx + 1).padStart(2, '0')}`)
    const p4ccSoftwareFiles = [
      'content/software/README.md',
      'content/software/product-cohort-and-ownership-events-catalog.md',
      'content/software/preweb-desktop-and-games-supply-census.md',
      'content/software/oss-packages-and-app-stores-supply-census.md',
      'content/software/preweb-desktop-software-cohort.md',
      'content/software/web-saas-mobile-ai-cohort.md',
      'content/software/games-drm-and-local-first-cohort.md',
      'content/software/monetization-and-subscription-transitions.md',
      'content/software/digital-ownership-revocation-and-law.md',
      'content/software/release-cycle-compression-1969-2026.md',
      'content/software/software-survival-and-ownership-regimes.md',
      'content/software/historical-laws-of-software-longevity.md'
    ] as const

    const p4ccHasCtrlChar = (text: string): boolean => {
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          return true
        }
      }
      return false
    }

    const p4ccSourceById = new Map<string, ParsedRow>()
    const p4ccUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const sid = typeof row.source_id === 'string' ? row.source_id : ''
      if (sid) p4ccSourceById.set(sid, row)
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4ccUrlOwners.get(url) ?? []
      arr.push(sid || '?')
      p4ccUrlOwners.set(url, arr)
    }

    // Guard 4: Universal src-p10* provenance, open-card/digest split, hub-URL, SHA & lockstep license fixes
    // Note: local_path === null stays valid for non-src-p10* rows (pipeline.test.ts:395 & Phases 11-13).
    for (const row of p4ccSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4ccUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (p4ccGenericHubPaths.has(parsedUrl.pathname.trim().toLowerCase())) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cc Phase 10 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const mode = String(row.storage_mode ?? '')
      const spdx = String(row.license_spdx ?? '')
      const localPath = typeof row.local_path === 'string' ? row.local_path : ''
      if (mode === 'metadata_only') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 provenance violation: storage_mode="metadata_only" regression on "${sid}"`
        })
      } else if (p4ccOpenCardIds.has(sid)) {
        if (
          mode !== 'full_markdown_snapshot' ||
          !PERMISSIVE_SNAPSHOT_SET.has(spdx) ||
          !localPath.startsWith('content/sources/open-cards/')
        ) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cc Phase 10 open-card split violation on "${sid}": mode="${mode}", spdx="${spdx}", local_path="${localPath}"`
          })
        }
      } else if (mode !== 'structured_digest_only' || !localPath.startsWith('content/sources/digests/')) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 digest split violation on "${sid}": mode="${mode}", local_path="${localPath}"`
        })
      }
      const expectedSpdx = Object.hasOwn(PHASE10_LICENSE_OVERRIDES, sid) ? PHASE10_LICENSE_OVERRIDES[sid] : undefined
      if (expectedSpdx !== undefined && spdx !== expectedSpdx) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 license regression on "${sid}": expected "${expectedSpdx}", got "${spdx}"`
        })
      }
      if (spdx === 'All-Rights-Reserved-Metadata-Only') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cc Phase 10 license downgrade violation on "${sid}": fallback "All-Rights-Reserved-Metadata-Only" is forbidden on Phase 10 sources`
        })
      }
      if (row.content_sha256 !== null && row.content_sha256 !== undefined) {
        if (typeof row.content_sha256 !== 'string' || !p4ccLowerHexShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cc Phase 10 SHA-256 format violation: "${sid}" requires lowercase 64-hex content_sha256`
          })
        } else {
          if (p4ccRepeatedShaRe.test(row.content_sha256)) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message: `Pass 4cc Phase 10 repeated-char SHA violation on "${sid}"`
            })
          }
          const syntheticHash = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          if (row.content_sha256 === syntheticHash) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: loc,
              message:
                'Pass 4cc Phase 10 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
            })
          }
        }
      }
    }

    // Guard 5: Zero-null SHA & 253/255 OpenAlex citation boundary (gated on >= 600 src-p10* sources)
    if (p4ccSources.length >= 600) {
      for (const row of p4ccSources) {
        const sid = String(row.source_id ?? '?')
        const loc = `${loaded.sources.filePath}#${sid}`
        if (row.content_sha256 === null || row.content_sha256 === undefined) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cc Phase 10 zero-null SHA violation: "${sid}" cannot have null content_sha256`
          })
        }
        if (
          row.source_kind === 'paper' &&
          (row.citation_count === null || row.citation_count === undefined) &&
          !p4ccPreDoiNullCitationIds.has(sid)
        ) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cc Phase 10 OpenAlex citation violation: non-whitelisted paper "${sid}" requires non-null citation_count`
          })
        }
      }
    }

    // Guards 1-3: Gated on full Ring 2C spine (software_product_cohort >= 296 && software_supply_series >= 1004)
    if (parsed.software_product_cohort.length >= 296 && parsed.software_supply_series.length >= 1004) {
      // Guard 1: Wave 1 Ring 2C spine (10/10 stewards, 31/31 policy events, >=16 milestones across 5/5 epochs & 10/10 steps)
      const p4ccReferencedOrgs = new Set<string>()
      const p4ccPolicyEvents = parsed.policy_social_events.filter(
        (ev) => ev.category === 'digital_ownership_consumer_law'
      )
      if (p4ccPolicyEvents.length < 31) {
        errors.push({
          pass: 'policy',
          table: 'policy_social_events',
          location: loaded.policy_social_events.filePath,
          message: `Pass 4cc Wave 1 policy event violation: expected >= 31 digital_ownership_consumer_law rows, got ${p4ccPolicyEvents.length}`
        })
      }
      for (const ev of p4ccPolicyEvents) {
        const eid = String(ev.event_id ?? '?')
        const orgs = Array.isArray(ev.linked_org_ids)
          ? ev.linked_org_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : []
        if (orgs.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'policy_social_events',
            location: `${loaded.policy_social_events.filePath}#${eid}`,
            message: `Pass 4cc Wave 1 policy event violation: "${eid}" requires >= 1 linked_org_ids`
          })
        }
        for (const oid of orgs) {
          p4ccReferencedOrgs.add(oid)
          if (oid.startsWith('other-')) {
            errors.push({
              pass: 'policy',
              table: 'policy_social_events',
              location: `${loaded.policy_social_events.filePath}#${eid}`,
              message: `Pass 4cc Wave 1 placeholder org violation: "${eid}" references placeholder "${oid}"`
            })
          }
        }
      }

      const p4ccMilestones = parsed.milestones.filter(
        (m) => typeof m.source_id === 'string' && m.source_id.startsWith('src-p10')
      )
      if (p4ccMilestones.length < 16) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: loaded.milestones.filePath,
          message: `Pass 4cc Wave 1 milestones violation: expected >= 16 Ring 2C milestones, got ${p4ccMilestones.length}`
        })
      }
      const p4ccEpochs = new Set<string>()
      const p4ccStepPrefixesPresent = new Set<string>()
      const p4ccFigureIds = new Set(parsed.key_figures.map((x) => String(x.id ?? '')))
      const p4ccPlatformIds = new Set(parsed.robot_platforms.map((x) => String(x.id ?? '')))
      const p4ccEmbodiedIds = new Set(parsed.embodied_models.map((x) => String(x.id ?? '')))
      const p4ccLongWaveIds = new Set(parsed.long_waves.map((x) => String(x.id ?? '')))
      const p4ccBrainIds = new Set(parsed.brain_subsystems.map((x) => String(x.id ?? '')))
      const p4ccLoopIds = new Set(parsed.neuromodulatory_loops.map((x) => String(x.id ?? '')))
      const p4ccCaseIds = new Set(parsed.niche_construction_equilibria.map((x) => String(x.case_id ?? '')))

      for (const m of p4ccMilestones) {
        const eid = String(m.event_id ?? '?')
        const mLoc = `${loaded.milestones.filePath}#${eid}`
        const sid = String(m.source_id ?? '')
        const mSrc = p4ccSourceById.get(sid)
        if (!mSrc || typeof mSrc.content_sha256 !== 'string' || !p4ccLowerHexShaRe.test(mSrc.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: mLoc,
            message: `Pass 4cc Wave 1 milestones provenance violation: "${eid}" requires SHA-verified source "${sid}"`
          })
        }
        const matchPrefix = sid.match(/^(src-p10\d{2}-)/)
        if (matchPrefix?.[1]) p4ccStepPrefixesPresent.add(matchPrefix[1])
        if (typeof m.epoch_id === 'string' && m.epoch_id.length > 0) p4ccEpochs.add(m.epoch_id)
        const linked = Array.isArray(m.linked_entity_ids)
          ? m.linked_entity_ids.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : []
        if (linked.length === 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: mLoc,
            message: `Pass 4cc Wave 1 milestones violation: "${eid}" requires >= 1 linked_entity_ids`
          })
        }
        const bleed = linked.filter(
          (id) =>
            p4ccFigureIds.has(id) ||
            p4ccPlatformIds.has(id) ||
            p4ccEmbodiedIds.has(id) ||
            p4ccLayer6SpofIds.has(id) ||
            p4ccLongWaveIds.has(id) ||
            p4ccBrainIds.has(id) ||
            p4ccLoopIds.has(id) ||
            p4ccCaseIds.has(id)
        )
        if (bleed.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: mLoc,
            message: `Pass 4cc Wave 1 milestones isolation violation: "${eid}" bleeds Phase 2-9 entity ID(s) ${JSON.stringify(bleed)}`
          })
        }
        for (const id of linked) p4ccReferencedOrgs.add(id)
        for (const field of ['title', 'summary'] as const) {
          const val = typeof m[field] === 'string' ? m[field] : ''
          if (
            p4ccAdviceRe.test(val) ||
            p4ccBashDollarRe.test(val) ||
            p4ccLocalUriRe.test(val) ||
            val.includes('\uFFFD') ||
            p4ccHasCtrlChar(val)
          ) {
            errors.push({
              pass: 'policy',
              table: 'milestones',
              location: `${mLoc}.${field}`,
              message: `Pass 4cc Wave 1 milestones hygiene violation in "${eid}.${field}"`
            })
          }
        }
      }
      if (p4ccEpochs.size < 5) {
        errors.push({
          pass: 'policy',
          table: 'milestones',
          location: loaded.milestones.filePath,
          message: `Pass 4cc Wave 1 milestones epoch violation: expected 5/5 distinct epochs, got ${p4ccEpochs.size}`
        })
      }
      for (let i = 1; i <= 10; i += 1) {
        const prefix = `src-p10${String(i).padStart(2, '0')}-`
        if (!p4ccStepPrefixesPresent.has(prefix)) {
          errors.push({
            pass: 'policy',
            table: 'milestones',
            location: loaded.milestones.filePath,
            message: `Pass 4cc Wave 1 milestones step violation: missing milestone anchored to "${prefix}*"`
          })
        }
      }

      const p4ccOrgById = new Map(parsed.orgs.map((o) => [String(o.id ?? ''), o]))
      for (const orgId of p4ccStewardOrgIds) {
        const org = p4ccOrgById.get(orgId)
        if (!org) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4cc Wave 1 steward org violation: missing org "${orgId}"`
          })
          continue
        }
        const urls = Array.isArray(org.official_urls)
          ? org.official_urls.filter((u): u is string => typeof u === 'string')
          : []
        if (!urls.some((u) => /^https:\/\/\S+/i.test(u))) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4cc Wave 1 steward org violation: "${orgId}" lacks an https:// official_urls entry`
          })
        }
        if (!p4ccReferencedOrgs.has(orgId)) {
          errors.push({
            pass: 'policy',
            table: 'orgs',
            location: `${loaded.orgs.filePath}#${orgId}`,
            message: `Pass 4cc Wave 1 steward org violation: "${orgId}" is unreferenced in Ring 2C events/milestones`
          })
        }
      }

      // Guard 2: Wave 3/4 Ring 2C dossiers (12 files), catalog anchors (296+31) & master index parity
      const p4ccCohortIds = parsed.software_product_cohort.map((c) => String(c.product_id ?? ''))
      const p4ccEventIds = p4ccPolicyEvents.map((e) => String(e.event_id ?? ''))
      const p4ccMsEventIds = p4ccMilestones.map((m) => String(m.event_id ?? ''))
      for (const relPath of p4ccSoftwareFiles) {
        const absPath = join(rootDir, relPath)
        if (!existsSync(absPath)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier violation: missing "${relPath}"`
          })
          continue
        }
        const text = readFileSync(absPath, 'utf-8')
        if (Buffer.byteLength(text, 'utf-8') < 10_000) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier violation: "${relPath}" is under 10,000 bytes`
          })
        }
        if (
          !/academic|reproducible/i.test(text) ||
          !/non-investment-advice|never investment advice|never financial|constitutes financial or investment advice/i.test(
            text
          )
        ) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier violation: "${relPath}" missing compliance banner`
          })
        }
        if (p4ccLocalUriRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier portability violation: local file:// URI in "${relPath}"`
          })
        }
        if (text.includes('\uFFFD') || p4ccHasCtrlChar(text)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier encoding violation: U+FFFD or control char in "${relPath}"`
          })
        }
        if (p4ccBashDollarRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier hygiene violation: bash-$-corrupted token in "${relPath}"`
          })
        }
        if (p4ccAdviceRe.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier non-investment-advice violation: banned phrase in "${relPath}"`
          })
        }
        if (p4ccPaper8Re.test(text)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: relPath,
            message: `Pass 4cc Wave 3 dossier label violation: stale "Paper VIII" in "${relPath}"`
          })
        }
        if (relPath.endsWith('/product-cohort-and-ownership-events-catalog.md')) {
          for (const pid of p4ccCohortIds) {
            if (!text.includes(`{#${pid}}`)) {
              errors.push({
                pass: 'policy',
                table: 'software_product_cohort',
                location: relPath,
                message: `Pass 4cc Wave 3 catalog anchor violation: missing "{#${pid}}" in "${relPath}"`
              })
              break
            }
          }
          for (const eid of p4ccEventIds) {
            if (!text.includes(`{#${eid}}`)) {
              errors.push({
                pass: 'policy',
                table: 'policy_social_events',
                location: relPath,
                message: `Pass 4cc Wave 3 catalog anchor violation: missing "{#${eid}}" in "${relPath}"`
              })
              break
            }
          }
        }
        if (relPath.endsWith('/README.md')) {
          for (const sib of p4ccSoftwareFiles) {
            if (sib.endsWith('/README.md')) continue
            const base = sib.split('/').pop() ?? sib
            if (!text.includes(base)) {
              errors.push({
                pass: 'policy',
                table: 'sources',
                location: relPath,
                message: `Pass 4cc Wave 3 index parity violation: README missing link to "${base}"`
              })
            }
          }
          if (!text.includes('../audits/phase10-coverage-inventory.md')) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: relPath,
              message: 'Pass 4cc Wave 3 index parity violation: README missing phase10-coverage-inventory.md link'
            })
          }
          if (text.includes('Post-Wave 1–3')) {
            errors.push({
              pass: 'policy',
              table: 'sources',
              location: relPath,
              message:
                'Pass 4cc Wave 4 index banner violation: stale "Post-Wave 1–3" remains in content/software/README.md'
            })
          }
          for (const eid of p4ccMsEventIds) {
            if (!text.includes(eid)) {
              errors.push({
                pass: 'policy',
                table: 'milestones',
                location: relPath,
                message: `Pass 4cc Wave 3 index parity violation: README missing milestone "${eid}"`
              })
            }
          }
        }
      }

      // Guard 3: Paper XII P10.01-P10.10 hygiene, forward-safe Ring 2C->2D mechanisms & non-Ring-2 blocker isolation
      for (const stepId of p4ccRequiredSteps) {
        const hit = parsed.synthesis_findings.find((f) => f.step_id === stepId)
        if (!hit) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: loaded.synthesis_findings.filePath,
            message: `Pass 4cc Wave 3 findings violation: missing Paper XII finding for "${stepId}"`
          })
          continue
        }
        const fid = String(hit.finding_id ?? stepId)
        const sIds = Array.isArray(hit.source_ids)
          ? hit.source_ids.filter((v): v is string => typeof v === 'string')
          : []
        if (
          sIds.length === 0 ||
          !sIds.every((sid) => sid.startsWith('src-p10')) ||
          typeof hit.baseline_or_prior_refuted !== 'string' ||
          hit.baseline_or_prior_refuted.trim().length === 0 ||
          typeof hit.counter_evidence_and_limits !== 'string' ||
          hit.counter_evidence_and_limits.trim().length === 0 ||
          typeof hit.falsification_trigger !== 'string' ||
          hit.falsification_trigger.trim().length === 0
        ) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loaded.synthesis_findings.filePath}#${fid}`,
            message: `Pass 4cc Wave 3 findings violation: "${fid}" missing src-p10* isolation, baseline, counter-evidence, or falsification trigger`
          })
        }
        for (const field of [
          'title',
          'headline_claim',
          'quantitative_effect_summary',
          'baseline_or_prior_refuted',
          'counter_evidence_and_limits',
          'falsification_trigger'
        ] as const) {
          const val = typeof hit[field] === 'string' ? hit[field] : ''
          if (
            p4ccBashDollarRe.test(val) ||
            p4ccAdviceRe.test(val) ||
            p4ccLocalUriRe.test(val) ||
            p4ccHasCtrlChar(val)
          ) {
            errors.push({
              pass: 'policy',
              table: 'synthesis_findings',
              location: `${loaded.synthesis_findings.filePath}#${fid}.${field}`,
              message: `Pass 4cc Wave 3 findings hygiene violation in "${fid}.${field}"`
            })
          }
        }
      }

      const p4ccRing2dPopulated = parsed.saas_market_panel.length > 0 && parsed.post_ai_archetypes.length > 0
      for (const reqMechId of [p4ccMechMarginalId, p4ccMechOwnershipId] as const) {
        const mech = parsed.cross_ring_mechanisms.find((m) => m.id === reqMechId)
        if (!mech) {
          errors.push({
            pass: 'policy',
            table: 'cross_ring_mechanisms',
            location: `${loaded.cross_ring_mechanisms.filePath}#${reqMechId}`,
            message: `Pass 4cc Wave 3 mechanism violation: missing "${reqMechId}"`
          })
          continue
        }
        const mStatus = String(mech.empirical_status ?? '')
        const mStatusOk = p4ccRing2dPopulated
          ? mStatus === 'partially_observed' || mStatus === 'empirically_observed'
          : mStatus === 'partially_observed'
        const mBlks = Array.isArray(mech.linked_blocker_ids)
          ? mech.linked_blocker_ids.filter((v): v is string => typeof v === 'string')
          : []
        const mBlkOk =
          reqMechId === p4ccMechMarginalId
            ? mBlks.length >= 3 && mBlks.includes('blk/static-data-exhaustion')
            : mBlks.length >= 1
        const mP10 = Array.isArray(mech.source_ids)
          ? mech.source_ids.filter((v): v is string => typeof v === 'string' && v.startsWith('src-p10'))
          : []
        const mShasOk = mP10.every((sid) => {
          const src = p4ccSourceById.get(sid)
          return src && typeof src.content_sha256 === 'string' && p4ccLowerHexShaRe.test(src.content_sha256)
        })
        if (!mStatusOk || !mBlkOk || mP10.length < 18 || !mShasOk) {
          errors.push({
            pass: 'policy',
            table: 'cross_ring_mechanisms',
            location: `${loaded.cross_ring_mechanisms.filePath}#${reqMechId}`,
            message: `Pass 4cc Wave 3 mechanism violation: "${reqMechId}" status=${mStatus}, blockers=${mBlks.length}, p10=${mP10.length}, shasOk=${mShasOk}`
          })
        }
      }

      for (const blk of parsed.blockers) {
        const bid = String(blk.id ?? '')
        const bP10 = Array.isArray(blk.source_ids)
          ? blk.source_ids.filter((v): v is string => typeof v === 'string' && v.startsWith('src-p10'))
          : []
        if (p4ccCoupledBlockers.has(bid)) {
          const bRing = String(blk.ring ?? '')
          const bShasOk = bP10.every((sid) => {
            const src = p4ccSourceById.get(sid)
            return src && typeof src.content_sha256 === 'string' && p4ccLowerHexShaRe.test(src.content_sha256)
          })
          if (bRing === '2' || bP10.length < 8 || !bShasOk) {
            errors.push({
              pass: 'policy',
              table: 'blockers',
              location: `${loaded.blockers.filePath}#${bid}`,
              message: `Pass 4cc Wave 3 blocker coupling violation: "${bid}" ring="${bRing}", p10=${bP10.length}, shasOk=${bShasOk}`
            })
          }
        } else if (bP10.length > 0) {
          errors.push({
            pass: 'policy',
            table: 'blockers',
            location: `${loaded.blockers.filePath}#${bid}`,
            message: `Pass 4cc Wave 3 blocker isolation violation: non-coupled blocker "${bid}" (ring "${String(blk.ring ?? '')}") bleeds src-p10* ID(s) ${JSON.stringify(bP10)}`
          })
        }
      }
    }
  }

  // Pass 4cd: Ring 2D P11.01 Audited SEC EDGAR Public SaaS Financial Panel (6 forward-safe mechanical guards)
  const p4cdSaasSecRows = parsed.saas_market_panel.filter(
    (r) => typeof r.snapshot_id === 'string' && r.snapshot_id.startsWith('saas-sec-')
  )
  const p4cdSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1101-')
  )
  const p4cdFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P11.01')
  if (p4cdSaasSecRows.length > 0 || p4cdSources.length > 0 || p4cdFindings.length > 0) {
    const p4cdLowerHexShaRe = /^[0-9a-f]{64}$/
    const p4cdRepeatedShaRe = /^(.)\1{63}$/
    const p4cdBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4cdLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4cdAdviceRe =
      /\b(?:buy rating|strong buy|price target|sell recommendation|outperform rating|underperform rating|invest in)\b/i
    const p4cdCikRe = /^\d{10}$/
    const p4cdHasCtrlChar = (text: string): boolean => {
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          return true
        }
      }
      return false
    }

    const p4cdRequiredTickers = [
      'CRM',
      'ADBE',
      'WDAY',
      'NOW',
      'TEAM',
      'HUBS',
      'SNOW',
      'DDOG',
      'SHOP',
      'ZM',
      'DOCU',
      'ASAN',
      'GTLB',
      'DUOL',
      'CHGG'
    ] as const
    const p4cdExitedOrgIds = ['hashicorp', 'splunk', 'new-relic', 'zendesk'] as const
    const p4cdOrgById = new Map(parsed.orgs.map((o) => [String(o.id ?? ''), o]))

    // Guard 1: Panel breadth, bellwether tickers, exited controls, segments, eras & org/CIK FK integrity
    const p4cdOrgIds = new Set<string>()
    const p4cdTickers = new Set<string>()
    const p4cdSegments = new Set<string>()
    const p4cdEras = new Set<string>()
    let p4cdAnnualCount = 0
    let p4cdQuarterly2026Count = 0
    const p4cdPanelSourceIds = new Set<string>()

    for (const row of p4cdSaasSecRows) {
      const sid = String(row.snapshot_id ?? '?')
      const loc = `${loaded.saas_market_panel.filePath}#${sid}`
      const orgId = typeof row.org_id === 'string' ? row.org_id : ''
      if (!orgId) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loc,
          message: `Pass 4cd P11.01 org/CIK violation: "${sid}" requires non-null org_id`
        })
      } else {
        p4cdOrgIds.add(orgId)
        const org = p4cdOrgById.get(orgId)
        const cik = org && typeof org.sec_cik === 'string' ? org.sec_cik : ''
        if (!org || !p4cdCikRe.test(cik)) {
          errors.push({
            pass: 'policy',
            table: 'saas_market_panel',
            location: loc,
            message: `Pass 4cd P11.01 org/CIK violation: "${sid}" org_id="${orgId}" lacks a verified 10-digit sec_cik`
          })
        }
      }
      if (typeof row.ticker_or_cohort === 'string') p4cdTickers.add(row.ticker_or_cohort)
      if (typeof row.segment === 'string') p4cdSegments.add(row.segment)
      if (typeof row.era_class === 'string') p4cdEras.add(row.era_class)
      const periodKind = row.period_kind
      const period = typeof row.period === 'string' ? row.period : ''
      if (periodKind === 'annual' && /^20(?:19|2[0-6])$/.test(period)) p4cdAnnualCount += 1
      if (periodKind === 'quarterly' && period.startsWith('2026-')) p4cdQuarterly2026Count += 1

      // Guard 2: Accounting invariants, P11.02 separation & src-p1101-* source binding
      const srcId = typeof row.source_id === 'string' ? row.source_id : ''
      if (!srcId.startsWith('src-p1101-')) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loc,
          message: `Pass 4cd P11.01 source-isolation violation: "${sid}" must cite src-p1101-*, got "${srcId}"`
        })
      } else {
        p4cdPanelSourceIds.add(srcId)
      }
      const yoy = typeof row.yoy_growth_pct === 'number' ? row.yoy_growth_pct : null
      const fcf = typeof row.fcf_margin_pct === 'number' ? row.fcf_margin_pct : null
      const r40 = typeof row.rule_of_40_pct === 'number' ? row.rule_of_40_pct : null
      if (yoy !== null && fcf !== null) {
        if (r40 === null || Math.abs(r40 - (yoy + fcf)) > 0.05) {
          errors.push({
            pass: 'policy',
            table: 'saas_market_panel',
            location: `${loc}.rule_of_40_pct`,
            message: `Pass 4cd P11.01 Rule-of-40 math violation: "${sid}" expected ~${(yoy + fcf).toFixed(2)}, got ${String(r40)}`
          })
        }
      } else if (r40 !== null) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.rule_of_40_pct`,
          message: `Pass 4cd P11.01 Rule-of-40 nullability violation: "${sid}" must keep rule_of_40_pct null when YoY or FCF margin is null`
        })
      }
      const op = typeof row.operating_margin_pct === 'number' ? row.operating_margin_pct : null
      const gm = typeof row.gross_margin_pct === 'number' ? row.gross_margin_pct : null
      if (op !== null && gm !== null && op > gm + 0.05) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.operating_margin_pct`,
          message: `Pass 4cd P11.01 margin ordering violation: "${sid}" operating_margin_pct (${op}) > gross_margin_pct (${gm}) + 0.05`
        })
      }
      if (
        row.net_dollar_retention_pct !== null ||
        row.cac_payback_months !== null ||
        row.ev_ntm_revenue_multiple !== null
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loc,
          message: `Pass 4cd P11.01 P11.02-separation violation: "${sid}" must keep NDR, CAC payback, and EV/NTM multiples null`
        })
      }

      // Guard 4 (panel prose hygiene & non-investment-advice)
      const notes = typeof row.ai_pricing_shift_notes === 'string' ? row.ai_pricing_shift_notes : ''
      if (
        p4cdAdviceRe.test(notes) ||
        p4cdLocalUriRe.test(notes) ||
        p4cdBashDollarRe.test(notes) ||
        notes.includes('\uFFFD') ||
        p4cdHasCtrlChar(notes)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.ai_pricing_shift_notes`,
          message: `Pass 4cd P11.01 prose/advice hygiene violation in "${sid}.ai_pricing_shift_notes"`
        })
      }
    }

    // Tuple uniqueness across ALL saas_market_panel rows (forward-safe for P11.02 appends)
    const p4cdTuples = new Map<string, string>()
    for (const row of parsed.saas_market_panel) {
      const sid = String(row.snapshot_id ?? '?')
      const key = `${typeof row.org_id === 'string' && row.org_id ? row.org_id : String(row.ticker_or_cohort ?? '')}|${String(row.period ?? '')}|${String(row.period_kind ?? '')}`
      const prev = p4cdTuples.get(key)
      if (prev) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loaded.saas_market_panel.filePath}#${sid}`,
          message: `Pass 4cd P11.01 tuple uniqueness violation: duplicate (org_id, period, period_kind) key "${key}" shared with "${prev}"`
        })
      } else {
        p4cdTuples.set(key, sid)
      }
    }

    if (p4cdOrgIds.size < 35) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4cd P11.01 breadth violation: expected >= 35 distinct issuers, got ${p4cdOrgIds.size}`
      })
    }
    for (const ticker of p4cdRequiredTickers) {
      if (!p4cdTickers.has(ticker)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loaded.saas_market_panel.filePath,
          message: `Pass 4cd P11.01 bellwether violation: missing roadmap-named ticker "${ticker}"`
        })
      }
    }
    if (p4cdAnnualCount < 275) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4cd P11.01 annual coverage violation: expected >= 275 annual 2019-2026 rows, got ${p4cdAnnualCount}`
      })
    }
    if (p4cdQuarterly2026Count < 90) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4cd P11.01 quarterly bridge violation: expected >= 90 standalone 2026 10-Q rows, got ${p4cdQuarterly2026Count}`
      })
    }
    const p4cdExitedPresent = p4cdExitedOrgIds.filter((id) => p4cdOrgIds.has(id)).length
    if (p4cdExitedPresent < 4) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4cd P11.01 anti-survivorship violation: expected 4/4 exited controls, got ${p4cdExitedPresent}`
      })
    }
    for (const seg of ['b2b_web_saas', 'desktop_creative_os_devtools'] as const) {
      if (!p4cdSegments.has(seg)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loaded.saas_market_panel.filePath,
          message: `Pass 4cd P11.01 segment coverage violation: missing segment "${seg}"`
        })
      }
    }
    for (const era of ['pre_ai', 'spanning', 'ai_era'] as const) {
      if (!p4cdEras.has(era)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loaded.saas_market_panel.filePath,
          message: `Pass 4cd P11.01 era coverage violation: missing era_class "${era}"`
        })
      }
    }

    // Guard 3: src-p1101-* provenance, Wave-2-safe storage mode & zero-unreferenced linkage
    if (p4cdSources.length < 41) {
      errors.push({
        pass: 'policy',
        table: 'sources',
        location: loaded.sources.filePath,
        message: `Pass 4cd P11.01 source count violation: expected >= 41 src-p1101-* rows, got ${p4cdSources.length}`
      })
    }
    const p4cdUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4cdUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4cdUrlOwners.set(url, arr)
    }
    const p4cdFindingSourceIds = new Set<string>()
    for (const f of p4cdFindings) {
      if (Array.isArray(f.source_ids)) {
        for (const sid of f.source_ids) {
          if (typeof sid === 'string') p4cdFindingSourceIds.add(sid)
        }
      }
    }
    for (const row of p4cdSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4cdUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        if (new URL(url).pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cd P11.01 provenance violation: bare-root canonical_url "${url}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const spdx = String(row.license_spdx ?? '')
      const mode = String(row.storage_mode ?? '')
      if (spdx !== 'Public-Domain') {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 license violation: "${sid}" expected Public-Domain, got "${spdx}"`
        })
      }
      const modeOk =
        mode === 'metadata_only' ||
        mode === 'structured_digest_only' ||
        (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!modeOk) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 storage_mode violation: "${sid}" has disallowed mode="${mode}" for license_spdx="${spdx}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4cdLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4cdRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4cd P11.01 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4cd P11.01 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (sid.startsWith('src-p1101-sec-cf-') && !p4cdPanelSourceIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 unreferenced source violation: "${sid}" is not cited by saas_market_panel`
        })
      }
      if (!p4cdPanelSourceIds.has(sid) && !p4cdFindingSourceIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4cd P11.01 unreferenced source violation: "${sid}" is not cited by saas_market_panel or P11.01 synthesis_findings`
        })
      }
    }

    // Guard 5: Dossier completeness, disclaimer & portability
    const p4cdDossierRel = 'content/software/sec-edgar-public-saas-panel.md'
    const p4cdDossierAbs = join(rootDir, p4cdDossierRel)
    if (!existsSync(p4cdDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: p4cdDossierRel,
        message: `Pass 4cd P11.01 dossier lock violation: missing "${p4cdDossierRel}"`
      })
    } else {
      const text = readFileSync(p4cdDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 4500) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 dossier size violation: "${p4cdDossierRel}" is under 4,500 bytes`
        })
      }
      if (!text.includes('v_saas_market_panel')) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 dossier anchor violation: "${p4cdDossierRel}" must reference v_saas_market_panel`
        })
      }
      if (!/non-investment-advice|never investment advice|never financial|not investment advice/i.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 dossier compliance violation: "${p4cdDossierRel}" missing non-investment-advice disclaimer`
        })
      }
      if (!/counter-evidence/i.test(text) || !/zirp|interest[- ]rate|macro/i.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 dossier rigor violation: "${p4cdDossierRel}" missing counter-evidence / macro-confounder section`
        })
      }
      if (p4cdAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 non-investment-advice violation: banned phrase in "${p4cdDossierRel}"`
        })
      }
      if (
        p4cdLocalUriRe.test(text) ||
        p4cdBashDollarRe.test(text) ||
        text.includes('\uFFFD') ||
        p4cdHasCtrlChar(text)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4cdDossierRel,
          message: `Pass 4cd P11.01 dossier hygiene/portability violation in "${p4cdDossierRel}"`
        })
      }
    }

    // Guard 6: Paper XII Finding #111 isolation & hygiene
    if (p4cdFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4cd P11.01 Paper XII finding violation: missing synthesis_findings entry with step_id="P11.01"'
      })
    }
    for (const f of p4cdFindings) {
      const fid = String(f.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const pIds = Array.isArray(f.paper_ids) ? f.paper_ids.filter((v): v is string => typeof v === 'string') : []
      const srcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (f.evidence_tier !== 'E1_DISCLOSED_EXACT') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4cd P11.01 finding tier violation: "${fid}" expected E1_DISCLOSED_EXACT, got "${String(f.evidence_tier ?? '')}"`
        })
      }
      if (!pIds.includes('paper_11') || !pIds.includes('paper_12')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4cd P11.01 finding paper_ids violation: "${fid}" must include paper_11 and paper_12`
        })
      }
      if (srcIds.length === 0 || !srcIds.every((s) => s.startsWith('src-p1101-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4cd P11.01 finding source-isolation violation: "${fid}" must cite non-empty src-p1101-* sources only`
        })
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
      const counterEv = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (baseline.length === 0 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4cd P11.01 finding completeness violation: "${fid}" requires non-empty baseline_or_prior_refuted, counter_evidence_and_limits, and falsification_trigger`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (
          p4cdAdviceRe.test(val) ||
          p4cdLocalUriRe.test(val) ||
          p4cdBashDollarRe.test(val) ||
          val.includes('\uFFFD') ||
          p4cdHasCtrlChar(val)
        ) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4cd P11.01 finding prose/advice hygiene violation in "${fid}.${field}"`
          })
        }
      }
    }
  }

  // Pass 4ce: Ring 2D P11.02 SaaS Retention, Valuation Multiples, CAC Payback & AI Pricing Pivots (6 mechanical guards)
  const p4ceBenchRows = parsed.saas_market_panel.filter(
    (r) => typeof r.snapshot_id === 'string' && r.snapshot_id.startsWith('saas-bench-')
  )
  const p4ceSources = parsed.sources.filter(
    (r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1102-')
  )
  const p4ceFindings = parsed.synthesis_findings.filter((r) => r.step_id === 'P11.02')
  if (p4ceBenchRows.length > 0 || p4ceSources.length > 0 || p4ceFindings.length > 0) {
    const p4ceLowerHexShaRe = /^[0-9a-f]{64}$/
    const p4ceRepeatedShaRe = /^(.)\1{63}$/
    const p4ceBannedWafHostRe = /^(?:helpx\.adobe\.com|www\.servicenow\.com|www\.key\.com)$/i
    const p4ceBashDollarRe = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
    const p4ceLocalUriRe = /file:\/\/\/(?:Users|home)\//i
    const p4ceAdviceRe =
      /\b(?:buy rating|strong buy|price target|sell recommendation|outperform rating|underperform rating|invest in)\b/i
    const p4ceHasCtrlChar = (text: string): boolean => {
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31)) {
          return true
        }
      }
      return false
    }

    // Guard 1 & 2: Breadth, required cohorts/pivots, method-tag integrity & zero NDR fabrication
    const p4ceBvpPeriods = new Set<string>()
    let p4ceHasKeybanc = false
    let p4ceHasBenchmarkit = false
    const p4ceExactNdrOrgs = new Set<string>()
    let p4ceExactNdrRows = 0
    const p4cePivotOrgs = new Set<string>()
    let p4cePivotRows = 0
    const p4cePanelSourceIds = new Set<string>()

    for (const row of p4ceBenchRows) {
      const sid = String(row.snapshot_id ?? '?')
      const loc = `${loaded.saas_market_panel.filePath}#${sid}`
      if (row.period_kind !== 'benchmark_cohort' || row.filing_type !== 'earnings_or_benchmark') {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loc,
          message: `Pass 4ce P11.02 period/filing violation: "${sid}" must use period_kind="benchmark_cohort" and filing_type="earnings_or_benchmark"`
        })
      }
      const srcId = typeof row.source_id === 'string' ? row.source_id : ''
      if (!srcId.startsWith('src-p1102-')) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loc,
          message: `Pass 4ce P11.02 source-isolation violation: "${sid}" must cite src-p1102-*, got "${srcId}"`
        })
      } else {
        p4cePanelSourceIds.add(srcId)
      }

      const cohort = typeof row.ticker_or_cohort === 'string' ? row.ticker_or_cohort : ''
      const period = typeof row.period === 'string' ? row.period : ''
      if (cohort === 'BVP-EMCLOUD' && /^202[1-6]-\d{2}$/.test(period)) p4ceBvpPeriods.add(period)
      if (cohort === 'KEYBANC-SAPPHIRE-PRIVATE-SAAS') p4ceHasKeybanc = true
      if (cohort === 'BENCHMARKIT-PRIVATE-SAAS') p4ceHasBenchmarkit = true

      const ndr = row.net_dollar_retention_pct
      const ndrStatus = row.ndr_disclosure_status
      if (ndr !== null) {
        if (ndrStatus !== 'exact_disclosed' && ndrStatus !== 'cohort_survey_median') {
          errors.push({
            pass: 'policy',
            table: 'saas_market_panel',
            location: `${loc}.net_dollar_retention_pct`,
            message: `Pass 4ce P11.02 NDR fabrication guard violation: "${sid}" has non-null NDR (${String(ndr)}) with ndr_disclosure_status="${String(ndrStatus)}"`
          })
        } else if (ndrStatus === 'exact_disclosed' && typeof row.org_id === 'string') {
          p4ceExactNdrOrgs.add(row.org_id)
          p4ceExactNdrRows += 1
        }
      }

      if (
        row.cac_payback_months !== null &&
        (row.cac_payback_method === null || row.cac_payback_method === undefined)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.cac_payback_method`,
          message: `Pass 4ce P11.02 method-tag violation: "${sid}" has non-null cac_payback_months without cac_payback_method`
        })
      }
      if (
        row.ev_ntm_revenue_multiple !== null &&
        (row.ev_multiple_basis === null || row.ev_multiple_basis === undefined)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.ev_multiple_basis`,
          message: `Pass 4ce P11.02 method-tag violation: "${sid}" has non-null ev_ntm_revenue_multiple without ev_multiple_basis`
        })
      }

      if (sid.startsWith('saas-bench-pivot-')) {
        p4cePivotRows += 1
        if (typeof row.org_id === 'string') p4cePivotOrgs.add(row.org_id)
      }

      // Guard 4: prose hygiene & non-investment-advice on notes
      const notes = typeof row.ai_pricing_shift_notes === 'string' ? row.ai_pricing_shift_notes : ''
      if (
        p4ceAdviceRe.test(notes) ||
        p4ceLocalUriRe.test(notes) ||
        p4ceBashDollarRe.test(notes) ||
        notes.includes('\uFFFD') ||
        p4ceHasCtrlChar(notes)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: `${loc}.ai_pricing_shift_notes`,
          message: `Pass 4ce P11.02 prose/advice hygiene violation in "${sid}.ai_pricing_shift_notes"`
        })
      }
    }

    if (p4ceBvpPeriods.size < 8) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4ce P11.02 cohort coverage violation: expected >= 8 BVP-EMCLOUD periods spanning 2021-2026, got ${p4ceBvpPeriods.size}`
      })
    }
    if (!p4ceHasKeybanc || !p4ceHasBenchmarkit) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message:
          'Pass 4ce P11.02 cohort coverage violation: requires KEYBANC-SAPPHIRE-PRIVATE-SAAS and BENCHMARKIT-PRIVATE-SAAS cohorts'
      })
    }
    if (p4ceExactNdrOrgs.size < 15 || p4ceExactNdrRows < 45) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4ce P11.02 NDR coverage violation: expected >= 15 exact_disclosed issuers and >= 45 rows, got ${p4ceExactNdrOrgs.size} issuers / ${p4ceExactNdrRows} rows`
      })
    }
    if (p4cePivotRows < 10) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: loaded.saas_market_panel.filePath,
        message: `Pass 4ce P11.02 pricing-pivot coverage violation: expected >= 10 saas-bench-pivot-* rows, got ${p4cePivotRows}`
      })
    }
    for (const reqOrg of ['salesforce', 'intercom', 'zendesk'] as const) {
      if (!p4cePivotOrgs.has(reqOrg)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: loaded.saas_market_panel.filePath,
          message: `Pass 4ce P11.02 pricing-pivot violation: missing required pivot org "${reqOrg}"`
        })
      }
    }

    // Guard 3: src-p1102-* provenance, zero-collision, WAF-403 ban & 100% linkage
    const p4ceUrlOwners = new Map<string, string[]>()
    for (const row of parsed.sources) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (!url) continue
      const arr = p4ceUrlOwners.get(url) ?? []
      arr.push(String(row.source_id ?? '?'))
      p4ceUrlOwners.set(url, arr)
    }
    const p4ceFindingSourceIds = new Set<string>()
    for (const f of p4ceFindings) {
      if (Array.isArray(f.source_ids)) {
        for (const sid of f.source_ids) {
          if (typeof sid === 'string') p4ceFindingSourceIds.add(sid)
        }
      }
    }
    for (const row of p4ceSources) {
      const sid = String(row.source_id ?? '?')
      const loc = `${loaded.sources.filePath}#${sid}`
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      const owners = p4ceUrlOwners.get(url) ?? []
      if (owners.length > 1) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ce P11.02 provenance violation: duplicate canonical_url "${url}" shared by ${owners.join(', ')}`
        })
      }
      try {
        const parsedUrl = new URL(url)
        if (parsedUrl.pathname === '/') {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4ce P11.02 provenance violation: bare-root canonical_url "${url}"`
          })
        }
        if (p4ceBannedWafHostRe.test(parsedUrl.hostname)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4ce P11.02 WAF-403 host ban violation: "${parsedUrl.hostname}" is disallowed on "${sid}"`
          })
        }
      } catch {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ce P11.02 provenance violation: invalid canonical_url "${url}"`
        })
      }
      const spdx = String(row.license_spdx ?? '')
      const mode = String(row.storage_mode ?? '')
      const modeOk =
        mode === 'metadata_only' ||
        mode === 'structured_digest_only' ||
        (mode === 'full_markdown_snapshot' && PERMISSIVE_SNAPSHOT_SET.has(spdx))
      if (!modeOk) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ce P11.02 storage_mode violation: "${sid}" has disallowed mode="${mode}" for license_spdx="${spdx}"`
        })
      }
      if (typeof row.content_sha256 !== 'string' || !p4ceLowerHexShaRe.test(row.content_sha256)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ce P11.02 SHA-256 format violation on "${sid}": expected lowercase 64-hex content_sha256`
        })
      } else {
        if (p4ceRepeatedShaRe.test(row.content_sha256)) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message: `Pass 4ce P11.02 repeated-char SHA violation on "${sid}"`
          })
        }
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        if (row.content_sha256 === syntheticHash) {
          errors.push({
            pass: 'policy',
            table: 'sources',
            location: loc,
            message:
              'Pass 4ce P11.02 zero-synthetic-JSON-SHA guard violation: content_sha256 matches synthetic JSON.stringify metadata hash'
          })
        }
      }
      if (!p4cePanelSourceIds.has(sid) && !p4ceFindingSourceIds.has(sid)) {
        errors.push({
          pass: 'policy',
          table: 'sources',
          location: loc,
          message: `Pass 4ce P11.02 unreferenced source violation: "${sid}" is not cited by saas_market_panel or P11.02 synthesis_findings`
        })
      }
    }

    // Guard 5: Dossier completeness, disclaimer & portability
    const p4ceDossierRel = 'content/software/saas-retention-valuation-and-pricing-pivots.md'
    const p4ceDossierAbs = join(rootDir, p4ceDossierRel)
    if (!existsSync(p4ceDossierAbs)) {
      errors.push({
        pass: 'policy',
        table: 'saas_market_panel',
        location: p4ceDossierRel,
        message: `Pass 4ce P11.02 dossier lock violation: missing "${p4ceDossierRel}"`
      })
    } else {
      const text = readFileSync(p4ceDossierAbs, 'utf-8')
      if (Buffer.byteLength(text, 'utf-8') < 5500) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 dossier size violation: "${p4ceDossierRel}" is under 5,500 bytes`
        })
      }
      if (!text.includes('v_saas_benchmarks_and_pivots')) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 dossier anchor violation: "${p4ceDossierRel}" must reference v_saas_benchmarks_and_pivots`
        })
      }
      if (!/non-investment-advice|never investment advice|never financial|not investment advice/i.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 dossier compliance violation: "${p4ceDossierRel}" missing non-investment-advice disclaimer`
        })
      }
      if (
        !/retirement|retired_from_10k/i.test(text) ||
        !/gaap_implied_gm_adjusted/i.test(text) ||
        !/survey_new_arr_median/i.test(text) ||
        !/counter-evidence/i.test(text)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 dossier rigor violation: "${p4ceDossierRel}" must cover NDR retirement audit, dual CAC definitions, and counter-evidence`
        })
      }
      if (p4ceAdviceRe.test(text)) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 non-investment-advice violation: banned phrase in "${p4ceDossierRel}"`
        })
      }
      if (
        p4ceLocalUriRe.test(text) ||
        p4ceBashDollarRe.test(text) ||
        text.includes('\uFFFD') ||
        p4ceHasCtrlChar(text)
      ) {
        errors.push({
          pass: 'policy',
          table: 'saas_market_panel',
          location: p4ceDossierRel,
          message: `Pass 4ce P11.02 dossier hygiene/portability violation in "${p4ceDossierRel}"`
        })
      }
    }

    // Guard 6: Paper XII Finding #112 isolation & hygiene
    if (p4ceFindings.length === 0) {
      errors.push({
        pass: 'policy',
        table: 'synthesis_findings',
        location: loaded.synthesis_findings.filePath,
        message: 'Pass 4ce P11.02 Paper XII finding violation: missing synthesis_findings entry with step_id="P11.02"'
      })
    }
    for (const f of p4ceFindings) {
      const fid = String(f.finding_id ?? '?')
      const loc = `${loaded.synthesis_findings.filePath}#${fid}`
      const pIds = Array.isArray(f.paper_ids) ? f.paper_ids.filter((v): v is string => typeof v === 'string') : []
      const srcIds = Array.isArray(f.source_ids) ? f.source_ids.filter((v): v is string => typeof v === 'string') : []
      if (f.evidence_tier !== 'E1_DISCLOSED_EXACT') {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ce P11.02 finding tier violation: "${fid}" expected E1_DISCLOSED_EXACT, got "${String(f.evidence_tier ?? '')}"`
        })
      }
      if (!pIds.includes('paper_11') || !pIds.includes('paper_12')) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ce P11.02 finding paper_ids violation: "${fid}" must include paper_11 and paper_12`
        })
      }
      if (srcIds.length === 0 || !srcIds.every((s) => s.startsWith('src-p1102-'))) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ce P11.02 finding source-isolation violation: "${fid}" must cite non-empty src-p1102-* sources only`
        })
      }
      const baseline = typeof f.baseline_or_prior_refuted === 'string' ? f.baseline_or_prior_refuted.trim() : ''
      const counterEv = typeof f.counter_evidence_and_limits === 'string' ? f.counter_evidence_and_limits.trim() : ''
      const falsify = typeof f.falsification_trigger === 'string' ? f.falsification_trigger.trim() : ''
      if (baseline.length === 0 || counterEv.length === 0 || falsify.length === 0) {
        errors.push({
          pass: 'policy',
          table: 'synthesis_findings',
          location: loc,
          message: `Pass 4ce P11.02 finding completeness violation: "${fid}" requires non-empty baseline_or_prior_refuted, counter_evidence_and_limits, and falsification_trigger`
        })
      }
      for (const field of [
        'title',
        'headline_claim',
        'quantitative_effect_summary',
        'baseline_or_prior_refuted',
        'counter_evidence_and_limits',
        'falsification_trigger'
      ] as const) {
        const val = typeof f[field] === 'string' ? f[field] : ''
        if (
          p4ceAdviceRe.test(val) ||
          p4ceLocalUriRe.test(val) ||
          p4ceBashDollarRe.test(val) ||
          val.includes('\uFFFD') ||
          p4ceHasCtrlChar(val)
        ) {
          errors.push({
            pass: 'policy',
            table: 'synthesis_findings',
            location: `${loc}.${field}`,
            message: `Pass 4ce P11.02 finding prose/advice hygiene violation in "${fid}.${field}"`
          })
        }
      }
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
