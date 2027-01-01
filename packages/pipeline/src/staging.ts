import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import {
  DATASET_MANIFEST,
  type DatasetEntrySpec,
  type DatasetTableName,
  isPermissiveSnapshotLicense,
  type PrismaScreeningLog,
  PrismaScreeningLogSchema
} from '@ai-research/schema'
import type { UnresolvedAliasEntry } from './alias-resolver.ts'
import type { RecordedCacheArtifact } from './http-cache.ts'

export type TableWritePolicy = 'append_only' | 'upsert'

/**
 * Table-aware write policy across all 67 registered canonical tables:
 * - `append_only`: Immutable historical observations, financial filings, macro series, and audit/synthesis ledgers.
 * - `upsert`: Curated registries, automated sub-provider directories, cross-ring mechanisms, and mutable facility statuses.
 */
export const TABLE_WRITE_POLICY: Readonly<Record<DatasetTableName, TableWritePolicy>> = {
  // Registries & directories (upsert allowed with field-level diff)
  eras: 'upsert',
  orgs: 'upsert',
  providers: 'upsert',
  fields: 'upsert',
  blockers: 'upsert',
  regimes: 'upsert',
  benchmarks: 'upsert',
  families: 'upsert',
  models: 'upsert',
  models_tier2: 'upsert',
  aliases: 'upsert',
  sources: 'upsert',
  training_sources: 'upsert',
  open_corpora: 'upsert',
  core_data_providers: 'upsert',
  scolary_tools: 'upsert',
  openalex_field_stats: 'upsert',
  common_crawl_stats: 'upsert',
  historical_bubbles: 'upsert',
  long_waves: 'upsert',
  supply_chokepoints: 'upsert',
  data_centers: 'upsert',
  robot_platforms: 'upsert',
  occupation_exposure: 'upsert',
  embodied_models: 'upsert',
  software_product_cohort: 'upsert',
  post_ai_archetypes: 'upsert',
  key_figures: 'upsert',
  brain_subsystems: 'upsert',
  neuromodulatory_loops: 'upsert',
  cross_ring_mechanisms: 'upsert',
  methodology_decisions: 'upsert',

  // Immutable historical observations, corporate/macro time-series, and epistemic audits (append_only)
  evals: 'append_only',
  composites: 'append_only',
  pricing_perf: 'append_only',
  compute: 'append_only',
  milestones: 'append_only',
  real_world_rcts: 'append_only',
  open_corpus_mixes: 'append_only',
  usage_evidence: 'append_only',
  field_token_stock: 'append_only',
  chip_supply: 'append_only',
  corporate_financials: 'append_only',
  equity_valuations: 'append_only',
  structured_financing_deals: 'append_only',
  policy_social_events: 'append_only',
  macro_labor_series: 'append_only',
  robotics_deployments: 'append_only',
  software_supply_series: 'append_only',
  saas_market_panel: 'append_only',
  sovereign_macro: 'append_only',
  demographics_fiscal: 'append_only',
  metascience_tfp: 'append_only',
  defense_budgets: 'append_only',
  sociology_indicators: 'append_only',
  figure_relationships: 'append_only',
  figure_stance_shifts: 'append_only',
  human_ai_bandwidth: 'append_only',
  niche_construction_equilibria: 'append_only',
  claim_audits: 'append_only',
  security_audits: 'append_only',
  forecasts: 'append_only',
  prisma_logs: 'append_only',
  synthesis_findings: 'append_only',
  methodology_sessions: 'append_only',
  methodology_phase_metrics: 'append_only',
  methodology_quality_audits: 'append_only'
}

export type CanonicalRow = Readonly<Record<string, unknown>>

export interface FieldDiff {
  readonly field: string
  readonly before: unknown
  readonly after: unknown
}

export interface StagedRowUpdate {
  readonly key: string
  readonly row: CanonicalRow
  readonly diffs: readonly FieldDiff[]
}

export interface StagedConflict {
  readonly table: DatasetTableName
  readonly key: string
  readonly reason: 'append_only_mutation' | 'cross_tier_model_collision' | 'duplicate_batch_key_conflict'
  readonly message: string
  readonly diffs?: readonly FieldDiff[]
}

export interface StagedSchemaError {
  readonly table: DatasetTableName
  readonly index: number
  readonly message: string
}

export interface TableDiffResult {
  readonly table: DatasetTableName
  readonly policy: TableWritePolicy
  readonly added: readonly CanonicalRow[]
  readonly updated: readonly StagedRowUpdate[]
  readonly unchangedCount: number
  readonly conflicts: readonly StagedConflict[]
  readonly schemaErrors: readonly StagedSchemaError[]
}

export interface TableManifestSummary {
  readonly table: DatasetTableName
  readonly policy: TableWritePolicy
  readonly stagedFile: string | null
  readonly added: number
  readonly updated: number
  readonly unchanged: number
  readonly conflicts: number
  readonly schemaErrors: number
}

export interface StagedFileArtifact {
  readonly relativePath: string
  readonly content: Uint8Array | string
  readonly sha256: string
}

export interface StagedFileManifestEntry {
  readonly relativePath: string
  readonly stagedFile: string
  readonly sha256: string
  readonly bytes: number
}

export type StagedRunStatus = 'ready' | 'has_conflicts' | 'has_errors'

export interface StagedRunManifest {
  readonly runId: string
  readonly adapterId: string
  readonly providerId: string
  readonly createdAt: string
  readonly gitSha: string
  readonly status: StagedRunStatus
  readonly stagingDir: string
  readonly prismaWarnings: readonly string[]
  readonly cacheArtifacts: readonly RecordedCacheArtifact[]
  readonly unresolvedAliasCount: number
  readonly tables: readonly TableManifestSummary[]
  readonly stagedFiles?: readonly StagedFileManifestEntry[]
}

export interface StageRunInput {
  readonly rootDir: string
  readonly runId: string
  readonly adapterId: string
  readonly providerId: string
  readonly tables: Partial<Readonly<Record<DatasetTableName, readonly unknown[]>>>
  readonly stagedFiles?: readonly StagedFileArtifact[]
  readonly prismaLog: PrismaScreeningLog
  readonly prismaWarnings?: readonly string[]
  readonly cacheArtifacts?: readonly RecordedCacheArtifact[]
  readonly unresolvedAliases?: readonly UnresolvedAliasEntry[]
  readonly dryRun?: boolean
  readonly createdAt?: string
  readonly stagingBaseDir?: string
}

export interface StageRunResult {
  readonly manifest: StagedRunManifest
  readonly reportMarkdown: string
  readonly tableDiffs: readonly TableDiffResult[]
  readonly writtenFiles: readonly string[]
}

export interface MergeTablePlan {
  readonly table: DatasetTableName
  readonly filePath: string
  readonly policy: TableWritePolicy
  readonly added: number
  readonly updated: number
  readonly skippedUnchanged: number
}

export interface MergeValidationReport {
  readonly ok: boolean
  readonly errors: readonly {
    readonly pass: string
    readonly table: string
    readonly location: string
    readonly message: string
  }[]
}

export interface MergeStagedRunOptions {
  readonly apply: boolean
  readonly includePrismaLog?: boolean
  readonly stagingBaseDir?: string
  readonly validateAfter?: (rootDir: string) => MergeValidationReport
}

export interface MergeRunResult {
  readonly ok: boolean
  readonly applied: boolean
  readonly rolledBack: boolean
  readonly runId: string
  readonly plans: readonly MergeTablePlan[]
  readonly prismaAction: 'added' | 'skipped_unchanged' | 'omitted'
  readonly errors: readonly string[]
}

const MANIFEST_BY_TABLE: ReadonlyMap<DatasetTableName, DatasetEntrySpec> = new Map(
  DATASET_MANIFEST.map((spec) => [spec.table, spec])
)

export const getManifestSpec = (table: DatasetTableName): DatasetEntrySpec => {
  const spec = MANIFEST_BY_TABLE.get(table)
  if (!spec) {
    throw new Error(`Unknown dataset table "${table}"`)
  }
  return spec
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const normalizeForJson = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(normalizeForJson)
  }
  if (isRecord(value)) {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value).sort()) {
      const val = value[key]
      if (val !== undefined) {
        out[key] = normalizeForJson(val)
      }
    }
    return out
  }
  return value
}

export const canonicalStringify = (value: unknown): string => JSON.stringify(normalizeForJson(value))

const REPEATED_CHAR_SHA_RE = /^([0-9a-f])\1{63}$/i

const isSyntheticOrPlaceholderSha = (sha: string, row: Record<string, unknown>): boolean => {
  if (REPEATED_CHAR_SHA_RE.test(sha)) return true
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
  return sha.toLowerCase() === syntheticHash
}

/**
 * Preserves downstream source-artifact enrichments (`local_path`, upgraded `storage_mode` + snapshot SHA,
 * non-fallback `license_spdx`, OpenAlex `citation_count`/`citation_velocity_per_yr`, and `wayback_url`) when a raw
 * dataset adapter re-emits a `metadata_only` `PrimarySource` row already enriched by `ring1b-cards`, `model-cards`,
 * `phase6-cards`, `phase7-cards`, `phase8-cards`, `phase9-cards`, `phase10-cards`, `phase11-cards`, or `arxiv`.
 */
export const preserveCanonicalSourceEnrichments = (
  rootDir: string,
  incoming: readonly unknown[]
): readonly unknown[] => {
  const existingRows = loadCanonicalTable(rootDir, 'sources')
  if (existingRows.length === 0) return incoming
  const existingById = new Map<string, CanonicalRow>()
  for (const row of existingRows) {
    if (typeof row.source_id === 'string') existingById.set(row.source_id, row)
  }

  return incoming.map((item) => {
    if (!isRecord(item) || typeof item.source_id !== 'string') return item
    const prev = existingById.get(item.source_id)
    if (!prev) return item
    const next: Record<string, unknown> = { ...item }
    if (
      next.storage_mode === 'metadata_only' &&
      typeof prev.storage_mode === 'string' &&
      prev.storage_mode !== 'metadata_only'
    ) {
      next.storage_mode = prev.storage_mode
      if (typeof prev.local_path === 'string' && next.local_path === null) {
        next.local_path = prev.local_path
      }
      if (
        typeof prev.content_sha256 === 'string' &&
        (prev.storage_mode === 'full_markdown_snapshot' || next.content_sha256 === null)
      ) {
        next.content_sha256 = prev.content_sha256
      }
    } else if (next.local_path === null && typeof prev.local_path === 'string') {
      next.local_path = prev.local_path
      if (prev.storage_mode === 'full_markdown_snapshot') {
        next.storage_mode = prev.storage_mode
      }
      if (
        typeof prev.content_sha256 === 'string' &&
        (prev.storage_mode === 'full_markdown_snapshot' || next.content_sha256 === null)
      ) {
        next.content_sha256 = prev.content_sha256
      }
    }
    if (next.content_sha256 === null && typeof prev.content_sha256 === 'string') {
      next.content_sha256 = prev.content_sha256
    }
    if (typeof prev.license_spdx === 'string' && typeof next.license_spdx === 'string') {
      const incomingIsFallback = next.license_spdx === 'All-Rights-Reserved-Metadata-Only'
      const prevIsNonFallback = prev.license_spdx !== 'All-Rights-Reserved-Metadata-Only'
      const snapshotDowngrade =
        next.storage_mode === 'full_markdown_snapshot' &&
        !isPermissiveSnapshotLicense(next.license_spdx) &&
        isPermissiveSnapshotLicense(prev.license_spdx)
      if ((incomingIsFallback && prevIsNonFallback) || snapshotDowngrade) {
        next.license_spdx = prev.license_spdx
      }
    }
    if (next.citation_count === null && typeof prev.citation_count === 'number') {
      next.citation_count = prev.citation_count
    }
    if (next.citation_velocity_per_yr === null && typeof prev.citation_velocity_per_yr === 'number') {
      next.citation_velocity_per_yr = prev.citation_velocity_per_yr
    }
    if (next.wayback_url === null && typeof prev.wayback_url === 'string') {
      next.wayback_url = prev.wayback_url
    }
    if (typeof next.canonical_url === 'string' && typeof prev.canonical_url === 'string') {
      try {
        const nextPath = new URL(next.canonical_url).pathname
        const prevPath = new URL(prev.canonical_url).pathname
        if (isGenericHubPath(nextPath) && !isGenericHubPath(prevPath)) {
          next.canonical_url = prev.canonical_url
        }
      } catch {
        // Ignore malformed URLs; downstream schema validation handles them
      }
    }
    if (
      typeof next.content_sha256 === 'string' &&
      (isSyntheticOrPlaceholderSha(next.content_sha256, item) ||
        isSyntheticOrPlaceholderSha(next.content_sha256, next)) &&
      (typeof prev.content_sha256 === 'string' || prev.content_sha256 === null)
    ) {
      next.content_sha256 = prev.content_sha256
    }
    return next
  })
}

const GENERIC_HUB_PATHS = new Set(['', '/', '/press', '/press/', '/investors', '/investors/'])

const isGenericHubPath = (pathname: string): boolean => GENERIC_HUB_PATHS.has(pathname.trim().toLowerCase())

export const extractRowKey = (spec: DatasetEntrySpec, row: CanonicalRow): string | null => {
  if (spec.table === 'aliases') {
    const entityType = row.entity_type
    const providerId = row.provider_id
    const externalId = row.external_id
    if (typeof entityType === 'string' && typeof providerId === 'string' && typeof externalId === 'string') {
      return `${entityType}::${providerId}::${externalId}`
    }
    return null
  }
  if (spec.primaryKey !== null) {
    const val = row[spec.primaryKey]
    return typeof val === 'string' ? val : null
  }
  return null
}

export const computeFieldDiffs = (before: CanonicalRow, after: CanonicalRow): FieldDiff[] => {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)])
  const diffs: FieldDiff[] = []
  for (const field of Array.from(keys).sort()) {
    const prev = before[field]
    const next = after[field]
    if (canonicalStringify(prev) !== canonicalStringify(next)) {
      diffs.push({ field, before: prev ?? null, after: next ?? null })
    }
  }
  return diffs
}

export const loadCanonicalTable = (rootDir: string, table: DatasetTableName): CanonicalRow[] => {
  const spec = getManifestSpec(table)
  const fullPath = join(rootDir, spec.filePath)
  if (!existsSync(fullPath)) return []
  const content = readFileSync(fullPath, 'utf-8')
  if (content.trim().length === 0) return []

  if (spec.format === 'yaml') {
    const parsed: unknown = Bun.YAML.parse(content)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const res = spec.schema.safeParse(item)
      return res.success && isRecord(res.data) ? [res.data] : isRecord(item) ? [item] : []
    })
  }

  const rows: CanonicalRow[] = []
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    const parsed: unknown = JSON.parse(trimmed)
    const res = spec.schema.safeParse(parsed)
    if (res.success && isRecord(res.data)) {
      rows.push(res.data)
    } else if (isRecord(parsed)) {
      rows.push(parsed)
    }
  }
  return rows
}

const diffTableCandidates = (
  rootDir: string,
  table: DatasetTableName,
  rawCandidates: readonly unknown[],
  tier1ModelIds: ReadonlySet<string> | null
): TableDiffResult => {
  const spec = getManifestSpec(table)
  const policy = TABLE_WRITE_POLICY[table]
  const existingRows = loadCanonicalTable(rootDir, table)
  const existingByKey = new Map<string, CanonicalRow>()
  for (const row of existingRows) {
    const key = extractRowKey(spec, row)
    if (key !== null) existingByKey.set(key, row)
  }

  const added: CanonicalRow[] = []
  const updated: StagedRowUpdate[] = []
  const conflicts: StagedConflict[] = []
  const schemaErrors: StagedSchemaError[] = []
  let unchangedCount = 0

  const batchSeen = new Map<string, CanonicalRow>()

  for (let i = 0; i < rawCandidates.length; i += 1) {
    const raw = rawCandidates[i]
    const parsed = spec.schema.safeParse(raw)
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((iss) => `${iss.path.length > 0 ? iss.path.join('.') : '<root>'}: ${iss.message}`)
        .join('; ')
      schemaErrors.push({ table, index: i, message: msg })
      continue
    }
    if (!isRecord(parsed.data)) {
      schemaErrors.push({ table, index: i, message: 'Validated entity is not an object' })
      continue
    }

    const row: CanonicalRow = parsed.data
    const key = extractRowKey(spec, row)
    if (key === null) {
      added.push(row)
      continue
    }

    const priorInBatch = batchSeen.get(key)
    if (priorInBatch !== undefined) {
      if (canonicalStringify(priorInBatch) !== canonicalStringify(row)) {
        conflicts.push({
          table,
          key,
          reason: 'duplicate_batch_key_conflict',
          message: `Duplicate staged key "${key}" in ${table} with conflicting payloads`,
          diffs: computeFieldDiffs(priorInBatch, row)
        })
      }
      continue
    }
    batchSeen.set(key, row)

    if (table === 'models_tier2' && tier1ModelIds?.has(key)) {
      conflicts.push({
        table,
        key,
        reason: 'cross_tier_model_collision',
        message: `Tier-2 model "${key}" collides with an existing Tier-1 model in data/registries/models.yaml`
      })
      continue
    }

    const existing = existingByKey.get(key)
    if (!existing) {
      added.push(row)
      continue
    }

    // Preserve downstream-enriched bibliographic metadata on `sources` when an upstream adapter replays with null
    let effectiveRow = row
    if (table === 'sources') {
      const preserved: Record<string, unknown> = { ...row }
      for (const f of ['citation_count', 'citation_velocity_per_yr', 'local_path', 'wayback_url'] as const) {
        if (
          (preserved[f] === null || preserved[f] === undefined) &&
          existing[f] !== null &&
          existing[f] !== undefined
        ) {
          preserved[f] = existing[f]
        }
      }
      effectiveRow = preserved
    }

    if (canonicalStringify(existing) === canonicalStringify(effectiveRow)) {
      unchangedCount += 1
      continue
    }

    const diffs = computeFieldDiffs(existing, effectiveRow)
    if (policy === 'append_only') {
      conflicts.push({
        table,
        key,
        reason: 'append_only_mutation',
        message: `Append-only table "${table}" already contains key "${key}" with different payload (${diffs.map((d) => d.field).join(', ')}). Issue a new dated key instead of mutating history.`,
        diffs
      })
      continue
    }

    updated.push({ key, row: effectiveRow, diffs })
  }

  return { table, policy, added, updated, unchangedCount, conflicts, schemaErrors }
}

const formatInlineValue = (val: unknown): string => {
  const serialized = JSON.stringify(val)
  return serialized.length > 90 ? `${serialized.slice(0, 87)}...` : serialized
}

const renderStagingReport = (params: {
  readonly manifest: StagedRunManifest
  readonly tableDiffs: readonly TableDiffResult[]
  readonly prismaLog: PrismaScreeningLog
  readonly unresolvedAliases: readonly UnresolvedAliasEntry[]
}): string => {
  const { manifest, tableDiffs, prismaLog, unresolvedAliases } = params
  const lines: string[] = [
    `# Staging Review Report — \`${manifest.runId}\``,
    '',
    `- **Adapter**: \`${manifest.adapterId}\` (Provider: \`${manifest.providerId}\`)`,
    `- **Status**: \`${manifest.status}\``,
    `- **Created At**: \`${manifest.createdAt}\``,
    `- **Git SHA**: \`${manifest.gitSha}\``,
    `- **Unresolved Aliases**: \`${manifest.unresolvedAliasCount}\``,
    '',
    '## PRISMA-AI Screening Funnel',
    '',
    '| Stage | Count |',
    '| :--- | ---: |',
    `| Sweep ID | \`${prismaLog.sweep_id}\` |`,
    `| Paper Scope | \`${prismaLog.paper_id}\` |`,
    `| Databases Queried | ${prismaLog.databases_queried.join(', ')} |`,
    `| Identified | ${prismaLog.n_identified} |`,
    `| Deduplicated | ${prismaLog.n_deduplicated} |`,
    `| Screened | ${prismaLog.n_screened} |`,
    `| Included | ${prismaLog.n_included} |`
  ]

  const excludedEntries = Object.entries(prismaLog.n_excluded_by_reason)
  if (excludedEntries.length > 0) {
    lines.push('', '### Exclusions by Reason', '')
    for (const [reason, count] of excludedEntries) {
      lines.push(`- \`${reason}\`: ${count}`)
    }
  }

  if (manifest.prismaWarnings.length > 0) {
    lines.push('', '### PRISMA Accounting Warnings', '')
    for (const warning of manifest.prismaWarnings) {
      lines.push(`- WARNING: ${warning}`)
    }
  }

  lines.push('', '## Raw Cache Provenance', '')
  if (manifest.cacheArtifacts.length === 0) {
    lines.push('_No HTTP artifacts recorded for this run._')
  } else {
    lines.push('| File | HTTP | Cache Hit | Bytes | SHA-256 (prefix) | URL |')
    lines.push('| :--- | ---: | :---: | ---: | :--- | :--- |')
    for (const art of manifest.cacheArtifacts) {
      lines.push(
        `| \`${art.file_path}\` | ${art.status} | ${art.cache_hit ? 'yes' : 'no'} | ${art.bytes} | \`${art.sha256.slice(0, 16)}\` | ${art.url} |`
      )
    }
  }

  lines.push(
    '',
    '## Per-Table Diff Summary',
    '',
    '| Table | Policy | Added | Updated | Unchanged | Conflicts | Schema Errors |',
    '| :--- | :--- | ---: | ---: | ---: | ---: | ---: |'
  )
  for (const diff of tableDiffs) {
    lines.push(
      `| \`${diff.table}\` | \`${diff.policy}\` | ${diff.added.length} | ${diff.updated.length} | ${diff.unchangedCount} | ${diff.conflicts.length} | ${diff.schemaErrors.length} |`
    )
  }

  const allErrors = tableDiffs.flatMap((d) => d.schemaErrors)
  const allConflicts = tableDiffs.flatMap((d) => d.conflicts)

  if (allErrors.length > 0) {
    lines.push('', '## Schema Validation Errors (Blocks Merge)', '')
    for (const err of allErrors.slice(0, 50)) {
      lines.push(`- \`${err.table}[${err.index}]\`: ${err.message}`)
    }
  }

  if (allConflicts.length > 0) {
    lines.push('', '## Write-Policy & Key Conflicts (Blocks Merge)', '')
    for (const c of allConflicts.slice(0, 50)) {
      lines.push(`- \`${c.table}#${c.key}\` (\`${c.reason}\`): ${c.message}`)
    }
  }

  const allUpdates = tableDiffs.flatMap((d) => d.updated.map((u) => ({ table: d.table, ...u })))
  if (allUpdates.length > 0) {
    lines.push('', '## Field-Level Updates (Upsert Tables)', '')
    for (const upd of allUpdates.slice(0, 25)) {
      lines.push(`### \`${upd.table}#${upd.key}\``)
      for (const f of upd.diffs) {
        lines.push(`- \`${f.field}\`: \`${formatInlineValue(f.before)}\` -> \`${formatInlineValue(f.after)}\``)
      }
      lines.push('')
    }
  }

  const tablesWithAdditions = tableDiffs.filter((d) => d.added.length > 0)
  if (tablesWithAdditions.length > 0) {
    lines.push('', '## Sample Added Rows (Up to 5 Per Table)')
    for (const diff of tablesWithAdditions) {
      lines.push('', `### \`${diff.table}\` (+${diff.added.length})`, '', '```json')
      for (const row of diff.added.slice(0, 5)) {
        lines.push(JSON.stringify(row))
      }
      lines.push('```')
    }
  }

  if (unresolvedAliases.length > 0) {
    lines.push('', '## Unresolved External Identifiers (Review Before Mapping)', '')
    for (const entry of unresolvedAliases.slice(0, 50)) {
      const sugg =
        entry.suggestions.length > 0
          ? entry.suggestions.map((s) => `\`${s.canonicalId}\` (${s.score})`).join(', ')
          : '_none_'
      lines.push(
        `- \`${entry.entity_type}\` | provider \`${entry.provider_id}\` | external \`${entry.external_id}\` (x${entry.occurrences}) -> suggestions: ${sugg}`
      )
    }
  }

  lines.push(
    '',
    '## Merge Command',
    '',
    '```bash',
    `bun run merge ${manifest.runId}`,
    `bun run merge ${manifest.runId} --apply`,
    '```',
    ''
  )

  return lines.join('\n')
}

export const stageRun = (input: StageRunInput): StageRunResult => {
  const stagingBase = input.stagingBaseDir ?? join(input.rootDir, 'staging')
  const runDir = join(stagingBase, input.runId)
  const relRunDir = relative(input.rootDir, runDir).split('\\').join('/')
  const tablesEntries = Object.entries(input.tables) as [DatasetTableName, readonly unknown[] | undefined][]

  const needsTier1Ids = tablesEntries.some(([t, rows]) => t === 'models_tier2' && (rows?.length ?? 0) > 0)
  const tier1ModelIds = needsTier1Ids
    ? new Set(
        loadCanonicalTable(input.rootDir, 'models')
          .map((r) => r.id)
          .filter((id): id is string => typeof id === 'string')
      )
    : null

  const tableDiffs: TableDiffResult[] = []
  for (const [table, rows] of tablesEntries) {
    if (!rows) continue
    tableDiffs.push(diffTableCandidates(input.rootDir, table, rows, tier1ModelIds))
  }

  const hasErrors = tableDiffs.some((d) => d.schemaErrors.length > 0)
  const hasConflicts = tableDiffs.some((d) => d.conflicts.length > 0)
  const status: StagedRunStatus = hasErrors ? 'has_errors' : hasConflicts ? 'has_conflicts' : 'ready'

  const unresolvedAliases = input.unresolvedAliases ?? []
  const tableSummaries: TableManifestSummary[] = tableDiffs.map((d) => {
    const actionableCount = d.added.length + d.updated.length
    return {
      table: d.table,
      policy: d.policy,
      stagedFile: actionableCount > 0 ? `tables/${d.table}.jsonl` : null,
      added: d.added.length,
      updated: d.updated.length,
      unchanged: d.unchangedCount,
      conflicts: d.conflicts.length,
      schemaErrors: d.schemaErrors.length
    }
  })

  const stagedFileInputs = input.stagedFiles ?? []
  const stagedFileManifest: StagedFileManifestEntry[] = stagedFileInputs.map((f) => {
    const cleanRel = f.relativePath.replace(/^\/+/, '').replace(/\\/g, '/')
    if (cleanRel.includes('..')) {
      throw new Error(`Unsafe stagedFile relativePath "${f.relativePath}"`)
    }
    const byteLen = typeof f.content === 'string' ? Buffer.byteLength(f.content, 'utf-8') : f.content.byteLength
    return {
      relativePath: cleanRel,
      stagedFile: `files/${cleanRel}`,
      sha256: f.sha256,
      bytes: byteLen
    }
  })

  const manifest: StagedRunManifest = {
    runId: input.runId,
    adapterId: input.adapterId,
    providerId: input.providerId,
    createdAt: input.createdAt ?? new Date().toISOString(),
    gitSha: input.prismaLog.git_sha,
    status,
    stagingDir: relRunDir,
    prismaWarnings: input.prismaWarnings ?? [],
    cacheArtifacts: input.cacheArtifacts ?? [],
    unresolvedAliasCount: unresolvedAliases.length,
    tables: tableSummaries,
    ...(stagedFileManifest.length > 0 ? { stagedFiles: stagedFileManifest } : {})
  }

  const reportMarkdown = renderStagingReport({
    manifest,
    tableDiffs,
    prismaLog: input.prismaLog,
    unresolvedAliases
  })

  const writtenFiles: string[] = []
  if (!input.dryRun) {
    mkdirSync(join(runDir, 'tables'), { recursive: true })

    const manifestPath = join(runDir, 'manifest.json')
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8')
    writtenFiles.push(manifestPath)

    const prismaPath = join(runDir, 'prisma-log.json')
    writeFileSync(prismaPath, `${JSON.stringify(input.prismaLog, null, 2)}\n`, 'utf-8')
    writtenFiles.push(prismaPath)

    const unresolvedPath = join(runDir, 'unresolved-aliases.json')
    writeFileSync(unresolvedPath, `${JSON.stringify(unresolvedAliases, null, 2)}\n`, 'utf-8')
    writtenFiles.push(unresolvedPath)

    const reportPath = join(runDir, 'report.md')
    writeFileSync(reportPath, reportMarkdown, 'utf-8')
    writtenFiles.push(reportPath)

    for (const diff of tableDiffs) {
      const actionable = [...diff.added, ...diff.updated.map((u) => u.row)]
      if (actionable.length === 0) continue
      const tableFile = join(runDir, 'tables', `${diff.table}.jsonl`)
      const body = `${actionable.map((r) => JSON.stringify(r)).join('\n')}\n`
      writeFileSync(tableFile, body, 'utf-8')
      writtenFiles.push(tableFile)
    }

    for (const fileArt of stagedFileInputs) {
      const cleanRel = fileArt.relativePath.replace(/^\/+/, '').replace(/\\/g, '/')
      const stagedPath = join(runDir, 'files', cleanRel)
      mkdirSync(dirname(stagedPath), { recursive: true })
      writeFileSync(stagedPath, fileArt.content)
      writtenFiles.push(stagedPath)
    }
  }

  return { manifest, reportMarkdown, tableDiffs, writtenFiles }
}

const writeTableRows = (
  fullPath: string,
  spec: DatasetEntrySpec,
  existingRawContent: string | null,
  mergedRows: readonly CanonicalRow[],
  addedRows: readonly CanonicalRow[],
  updatedCount: number
): void => {
  mkdirSync(dirname(fullPath), { recursive: true })

  if (spec.format === 'jsonl') {
    const content = mergedRows.length > 0 ? `${mergedRows.map((r) => JSON.stringify(r)).join('\n')}\n` : ''
    writeFileSync(fullPath, content, 'utf-8')
    return
  }

  // YAML format: preserve comments on pure append to existing non-empty list file (never append below a stub `[]`)
  const hasExistingRows = mergedRows.length > addedRows.length
  if (
    updatedCount === 0 &&
    addedRows.length > 0 &&
    hasExistingRows &&
    existingRawContent &&
    existingRawContent.trim().length > 0
  ) {
    const serializedAdditions = Bun.YAML.stringify(addedRows, null, 2).trimEnd()
    const base = existingRawContent.trimEnd()
    writeFileSync(fullPath, `${base}\n\n${serializedAdditions}\n`, 'utf-8')
    return
  }

  const serializedAll = mergedRows.length > 0 ? `${Bun.YAML.stringify(mergedRows, null, 2).trimEnd()}\n` : ''
  writeFileSync(fullPath, serializedAll, 'utf-8')
}

export const mergeStagedRun = (rootDir: string, runId: string, options: MergeStagedRunOptions): MergeRunResult => {
  const stagingBase = options.stagingBaseDir ?? join(rootDir, 'staging')
  const runDir = join(stagingBase, runId)
  const manifestPath = join(runDir, 'manifest.json')
  if (!existsSync(manifestPath)) {
    return {
      ok: false,
      applied: false,
      rolledBack: false,
      runId,
      plans: [],
      prismaAction: 'omitted',
      errors: [`Staging manifest not found at ${manifestPath}`]
    }
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as StagedRunManifest
  if (manifest.status !== 'ready') {
    return {
      ok: false,
      applied: false,
      rolledBack: false,
      runId,
      plans: [],
      prismaAction: 'omitted',
      errors: [
        `Refusing to merge run "${runId}" because staging status is "${manifest.status}". Inspect report.md first.`
      ]
    }
  }

  const errors: string[] = []
  const plans: MergeTablePlan[] = []
  const stagedPayloads = new Map<DatasetTableName, CanonicalRow[]>()

  for (const summary of manifest.tables) {
    if (!summary.stagedFile) continue
    const tableFile = join(runDir, summary.stagedFile)
    if (!existsSync(tableFile)) {
      errors.push(`Missing staged table file: ${tableFile}`)
      continue
    }
    const rows: CanonicalRow[] = []
    for (const line of readFileSync(tableFile, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (trimmed.length === 0) continue
      const parsed: unknown = JSON.parse(trimmed)
      if (isRecord(parsed)) rows.push(parsed)
    }
    stagedPayloads.set(summary.table, rows)
  }

  const includePrismaLog = options.includePrismaLog ?? true
  let prismaLog: PrismaScreeningLog | null = null
  let prismaAction: MergeRunResult['prismaAction'] = 'omitted'

  if (includePrismaLog) {
    const prismaPath = join(runDir, 'prisma-log.json')
    if (existsSync(prismaPath)) {
      const parsed = PrismaScreeningLogSchema.safeParse(JSON.parse(readFileSync(prismaPath, 'utf-8')))
      if (!parsed.success) {
        errors.push(`Invalid prisma-log.json: ${parsed.error.message}`)
      } else {
        prismaLog = parsed.data
      }
    }
  }

  // Re-diff against live canonical data/ to prevent stale merges
  const tier1ModelIds = stagedPayloads.has('models_tier2')
    ? new Set(
        loadCanonicalTable(rootDir, 'models')
          .map((r) => r.id)
          .filter((id): id is string => typeof id === 'string')
      )
    : null

  const liveDiffs: TableDiffResult[] = []
  for (const [table, rows] of stagedPayloads.entries()) {
    const diff = diffTableCandidates(rootDir, table, rows, tier1ModelIds)
    liveDiffs.push(diff)
    for (const err of diff.schemaErrors) {
      errors.push(`[schema] ${err.table}[${err.index}]: ${err.message}`)
    }
    for (const conflict of diff.conflicts) {
      errors.push(`[conflict] ${conflict.table}#${conflict.key}: ${conflict.message}`)
    }
    const spec = getManifestSpec(table)
    plans.push({
      table,
      filePath: spec.filePath,
      policy: diff.policy,
      added: diff.added.length,
      updated: diff.updated.length,
      skippedUnchanged: diff.unchangedCount
    })
  }

  if (prismaLog) {
    const prismaDiff = diffTableCandidates(rootDir, 'prisma_logs', [prismaLog], null)
    for (const conflict of prismaDiff.conflicts) {
      errors.push(`[conflict] prisma_logs#${conflict.key}: ${conflict.message}`)
    }
    prismaAction = prismaDiff.added.length > 0 ? 'added' : 'skipped_unchanged'
  }

  // Verify any staged snapshot files exist before merge
  const stagedFilesToCopy: { readonly srcPath: string; readonly destRel: string }[] = []
  for (const sf of manifest.stagedFiles ?? []) {
    if (sf.relativePath.includes('..') || sf.relativePath.startsWith('/')) {
      errors.push(`Unsafe stagedFile path in manifest: ${sf.relativePath}`)
      continue
    }
    const srcPath = join(runDir, sf.stagedFile)
    if (!existsSync(srcPath)) {
      errors.push(`Missing staged snapshot file: ${srcPath}`)
      continue
    }
    stagedFilesToCopy.push({ srcPath, destRel: sf.relativePath })
  }

  if (errors.length > 0) {
    return { ok: false, applied: false, rolledBack: false, runId, plans, prismaAction, errors }
  }

  if (!options.apply) {
    return { ok: true, applied: false, rolledBack: false, runId, plans, prismaAction, errors: [] }
  }

  // Apply atomically with full in-memory backup + rollback on post-merge validation failure
  const backups = new Map<string, Uint8Array | null>()
  const snapshotFile = (fullPath: string): string | null => {
    if (backups.has(fullPath)) {
      const existing = backups.get(fullPath)
      return existing ? Buffer.from(existing).toString('utf-8') : null
    }
    if (!existsSync(fullPath)) {
      backups.set(fullPath, null)
      return null
    }
    const bytes = readFileSync(fullPath)
    backups.set(fullPath, bytes)
    return bytes.toString('utf-8')
  }

  const rollback = (): void => {
    for (const [fullPath, original] of backups.entries()) {
      if (original === null) {
        rmSync(fullPath, { force: true })
      } else {
        mkdirSync(dirname(fullPath), { recursive: true })
        writeFileSync(fullPath, original)
      }
    }
  }

  try {
    for (const sf of stagedFilesToCopy) {
      const destPath = join(rootDir, sf.destRel)
      snapshotFile(destPath)
      mkdirSync(dirname(destPath), { recursive: true })
      writeFileSync(destPath, readFileSync(sf.srcPath))
    }
    for (const diff of liveDiffs) {
      if (diff.added.length === 0 && diff.updated.length === 0) continue
      const spec = getManifestSpec(diff.table)
      const fullPath = join(rootDir, spec.filePath)
      const originalRaw = snapshotFile(fullPath)
      const existingRows = loadCanonicalTable(rootDir, diff.table)

      const updatesByKey = new Map<string, CanonicalRow>(diff.updated.map((u) => [u.key, u.row]))
      const mergedRows: CanonicalRow[] = existingRows.map((row) => {
        const key = extractRowKey(spec, row)
        if (key !== null && updatesByKey.has(key)) {
          return updatesByKey.get(key) as CanonicalRow
        }
        return row
      })
      for (const addedRow of diff.added) {
        mergedRows.push(addedRow)
      }

      writeTableRows(fullPath, spec, originalRaw, mergedRows, diff.added, diff.updated.length)
    }

    if (prismaLog && prismaAction === 'added') {
      const prismaSpec = getManifestSpec('prisma_logs')
      const prismaFile = join(rootDir, prismaSpec.filePath)
      const originalRaw = snapshotFile(prismaFile)
      const existingPrisma = loadCanonicalTable(rootDir, 'prisma_logs')
      writeTableRows(prismaFile, prismaSpec, originalRaw, [...existingPrisma, prismaLog], [prismaLog], 0)
    }

    if (options.validateAfter) {
      const report = options.validateAfter(rootDir)
      if (!report.ok) {
        rollback()
        return {
          ok: false,
          applied: false,
          rolledBack: true,
          runId,
          plans,
          prismaAction,
          errors: report.errors.map((e) => `[${e.pass}] ${e.location} (${e.table}): ${e.message}`)
        }
      }
    }

    return { ok: true, applied: true, rolledBack: false, runId, plans, prismaAction, errors: [] }
  } catch (err) {
    rollback()
    const msg = err instanceof Error ? err.message : String(err)
    return {
      ok: false,
      applied: false,
      rolledBack: true,
      runId,
      plans,
      prismaAction,
      errors: [`Unexpected merge failure (rolled back): ${msg}`]
    }
  }
}
