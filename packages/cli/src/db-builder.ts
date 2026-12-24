import { Database } from 'bun:sqlite'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildCroissantMetadata, type CroissantFileEntry, DATASET_MANIFEST, emitJsonSchemas } from '@ai-research/schema'
import { type ParsedRow, validateDataset } from './validator.ts'

export interface BuildDbResult {
  readonly dbPath: string
  readonly schemasWritten: number
  readonly viewsWritten: readonly string[]
  readonly croissantPath: string
  readonly ftsIndexedRows: number
  readonly totalRows: number
}

type SqliteBindable = string | number | null

const toSqliteValue = (val: unknown): SqliteBindable => {
  if (val === null || val === undefined) return null
  if (typeof val === 'string') return val
  if (typeof val === 'number') return val
  if (typeof val === 'boolean') return val ? 1 : 0
  return JSON.stringify(val)
}

const inferColumnSqlType = (rows: readonly ParsedRow[], col: string): 'INTEGER' | 'REAL' | 'TEXT' => {
  let sawNumber = false
  let sawFloat = false
  let sawBool = false
  for (const r of rows) {
    const v = r[col]
    if (v === null || v === undefined) continue
    if (typeof v === 'boolean') {
      sawBool = true
      continue
    }
    if (typeof v === 'number') {
      sawNumber = true
      if (!Number.isInteger(v)) sawFloat = true
      continue
    }
    return 'TEXT'
  }
  if (sawNumber) return sawFloat ? 'REAL' : 'INTEGER'
  if (sawBool) return 'INTEGER'
  return 'TEXT'
}

const collectColumns = (rows: readonly ParsedRow[], primaryKey: string | null): string[] => {
  const cols = new Set<string>()
  if (primaryKey !== null) cols.add(primaryKey)
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      cols.add(key)
    }
  }
  if (cols.size === 0) cols.add('id')
  return [...cols]
}

const ANALYTICAL_VIEWS_SQL: readonly { readonly name: string; readonly sql: string }[] = [
  {
    name: 'v_model_lineage',
    sql: `
      CREATE VIEW v_model_lineage AS
      SELECT
        m.id,
        m.name,
        m.release_date,
        m.tier,
        m.openness_level,
        m.modality_class,
        m.params_total_b,
        m.params_active_b,
        m.context_window_tokens,
        o.name AS org_name,
        o.country_iso2 AS org_country,
        f.name AS family_name,
        f.architecture_lineage,
        e.name AS era_name,
        p.name AS parent_model_name
      FROM models m
      LEFT JOIN orgs o ON o.id = m.org_id
      LEFT JOIN families f ON f.id = m.family_id
      LEFT JOIN eras e ON e.id = m.era_id
      LEFT JOIN models p ON p.id = m.parent_model_id
      ORDER BY m.release_date ASC
    `
  },
  {
    name: 'v_field_capability_matrix',
    sql: `
      CREATE VIEW v_field_capability_matrix AS
      SELECT
        f.id,
        f.name,
        f.parent_group,
        f.openalex_field_id,
        f.formalization_score_1_5,
        f.rlvr_verifiability_score_1_5,
        f.wet_lab_physical_dependency_1_5,
        (f.formalization_score_1_5 + f.rlvr_verifiability_score_1_5 - f.wet_lab_physical_dependency_1_5) AS digital_readiness_delta,
        (SELECT COUNT(*) FROM benchmarks b WHERE instr(b.field_ids, '"' || f.id || '"') > 0) AS linked_benchmarks,
        (SELECT COUNT(*) FROM training_sources s WHERE instr(s.primary_field_ids, '"' || f.id || '"') > 0) AS linked_training_sources,
        (SELECT COUNT(*) FROM blockers bl WHERE instr(bl.affected_field_ids, '"' || f.id || '"') > 0) AS linked_blockers
      FROM fields f
      ORDER BY f.rlvr_verifiability_score_1_5 DESC, f.formalization_score_1_5 DESC, f.name ASC
    `
  },
  {
    name: 'v_benchmark_catalog',
    sql: `
      CREATE VIEW v_benchmark_catalog AS
      SELECT
        id,
        name,
        domain,
        introduced_date,
        metric_unit,
        saturation_status,
        contamination_risk,
        field_ids,
        blocker_ids,
        upstream_url
      FROM benchmarks
      ORDER BY domain ASC, introduced_date ASC
    `
  },
  {
    name: 'v_corpus_universe',
    sql: `
      CREATE VIEW v_corpus_universe AS
      SELECT
        id,
        name,
        data_wave,
        source_class,
        legal_access_tier,
        doc_count_est,
        tokens_low,
        tokens_mid,
        tokens_high,
        pre_2022_cleanroom_available,
        synthetic_contamination_pct_est,
        primary_field_ids
      FROM training_sources
      ORDER BY data_wave ASC, source_class ASC, name ASC
    `
  },
  {
    name: 'v_provider_catalog',
    sql: `
      CREATE VIEW v_provider_catalog AS
      SELECT
        id,
        name,
        tier,
        ring,
        auth_mode,
        format,
        license_spdx,
        refresh_cadence,
        endpoint_or_url
      FROM providers
      ORDER BY tier ASC, ring ASC, id ASC
    `
  }
]

export const buildDatabase = (rootDir: string, distDir = join(rootDir, 'dist')): BuildDbResult => {
  const report = validateDataset(rootDir)
  if (!report.ok) {
    const sample = report.errors
      .slice(0, 10)
      .map((e) => `  [${e.pass}] ${e.location}: ${e.message}`)
      .join('\n')
    throw new Error(`Cannot build DB: validation failed with ${report.errors.length} error(s):\n${sample}`)
  }

  mkdirSync(distDir, { recursive: true })
  const viewsDir = join(distDir, 'views')
  const schemasDir = join(distDir, 'schemas')
  mkdirSync(viewsDir, { recursive: true })

  const dbPath = join(distDir, 'ai-research.sqlite')
  const tmpPath = join(distDir, 'ai-research.tmp.sqlite')
  rmSync(tmpPath, { force: true })

  const db = new Database(tmpPath)
  let ftsIndexedRows = 0

  try {
    db.exec('PRAGMA journal_mode = OFF;')
    db.exec('PRAGMA synchronous = OFF;')
    db.exec('PRAGMA foreign_keys = ON;')

    db.exec(`
      CREATE VIRTUAL TABLE search_index USING fts5(
        entity_type,
        entity_id,
        title,
        body,
        tokenize = 'porter unicode61'
      );
    `)

    const insertFts = db.prepare('INSERT INTO search_index (entity_type, entity_id, title, body) VALUES (?, ?, ?, ?)')

    for (const spec of DATASET_MANIFEST) {
      const rows = report.parsed[spec.table]
      const cols = collectColumns(rows, spec.primaryKey)
      const colDefs = cols.map((col) => {
        const sqlType = inferColumnSqlType(rows, col)
        const pk = spec.primaryKey === col ? ' PRIMARY KEY' : ''
        return `"${col}" ${sqlType}${pk}`
      })
      db.exec(`CREATE TABLE "${spec.table}" (${colDefs.join(', ')});`)

      if (rows.length > 0) {
        const placeholders = cols.map(() => '?').join(', ')
        const quotedCols = cols.map((c) => `"${c}"`).join(', ')
        const stmt = db.prepare(`INSERT INTO "${spec.table}" (${quotedCols}) VALUES (${placeholders})`)

        const tx = db.transaction((batch: readonly ParsedRow[]) => {
          for (let i = 0; i < batch.length; i += 1) {
            const row = batch[i]
            if (!row) continue
            const values = cols.map((c) => toSqliteValue(row[c]))
            stmt.run(...values)

            if (spec.searchFields) {
              const entityId = spec.primaryKey !== null ? String(row[spec.primaryKey] ?? i) : `${spec.table}-${i}`
              const title = String(row[spec.searchFields.title] ?? entityId)
              const bodyParts = spec.searchFields.body
                .map((f) => row[f])
                .filter((v) => v !== null && v !== undefined)
                .map((v) => (typeof v === 'string' ? v : JSON.stringify(v)))
              insertFts.run(spec.table, entityId, title, bodyParts.join(' | '))
              ftsIndexedRows += 1
            }
          }
        })
        tx(rows)
      }
    }

    for (const view of ANALYTICAL_VIEWS_SQL) {
      db.exec(view.sql)
    }

    const integrityRow = db.query('PRAGMA integrity_check;').get() as { integrity_check?: string } | null
    if (integrityRow?.integrity_check !== 'ok') {
      throw new Error(`SQLite integrity_check failed: ${JSON.stringify(integrityRow)}`)
    }

    // Export static JSON view slices for Astro/React observatory
    const viewsWritten: string[] = []
    for (const view of ANALYTICAL_VIEWS_SQL) {
      const viewRows = db.query(`SELECT * FROM "${view.name}"`).all()
      const outPath = join(viewsDir, `${view.name}.json`)
      writeFileSync(outPath, `${JSON.stringify(viewRows, null, 2)}\n`, 'utf-8')
      viewsWritten.push(outPath)
    }

    const summaryPath = join(viewsDir, 'summary.json')
    writeFileSync(
      summaryPath,
      `${JSON.stringify(
        {
          generated_at: new Date().toISOString(),
          total_rows: report.totalRows,
          fts_indexed_rows: ftsIndexedRows,
          counts: report.counts
        },
        null,
        2
      )}\n`,
      'utf-8'
    )
    viewsWritten.push(summaryPath)

    // Emit Zod v4 JSON Schemas and MLCommons Croissant FAIR metadata
    const schemasWritten = emitJsonSchemas(schemasDir).length
    const croissantEntries: CroissantFileEntry[] = DATASET_MANIFEST.map((spec) => ({
      table: spec.table,
      filePath: spec.filePath,
      format: spec.format,
      rowCount: report.counts[spec.table],
      sha256: report.loaded[spec.table].sha256
    }))
    const croissantPath = join(distDir, 'croissant.json')
    writeFileSync(croissantPath, `${JSON.stringify(buildCroissantMetadata(croissantEntries), null, 2)}\n`, 'utf-8')

    db.close()
    renameSync(tmpPath, dbPath)

    return {
      dbPath,
      schemasWritten,
      viewsWritten,
      croissantPath,
      ftsIndexedRows,
      totalRows: report.totalRows
    }
  } catch (err) {
    db.close()
    rmSync(tmpPath, { force: true })
    throw err
  }
}
