import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DATASET_MANIFEST } from '@ai-research/schema'
import { buildDatabase } from './db-builder.ts'
import { exportParquet } from './parquet-exporter.ts'
import { validateDataset } from './validator.ts'

const rootDir = resolve(import.meta.dir, '../../..')
const dbPath = join(rootDir, 'dist', 'ai-research.sqlite')

const printUsage = (): void => {
  console.log(`ai-research CLI (Phase 1)

Usage:
  bun run validate               Validate all YAML/JSONL registries, FKs, and governance policies
  bun run build:db               Compile SQLite (FTS5), JSON views, JSON Schemas, and croissant.json
  bun run export:parquet         Export populated tables to dist/parquet/*.parquet (pure-TS)
  bun run query "<sql>" [--json] Run read-only SQL query against dist/ai-research.sqlite
  bun run search "<fts>" [--limit N] Full-text search across all indexed entities
  bun run stats                  Print entity counts by ring and artifact health`)
}

const requireDb = (): Database => {
  if (!existsSync(dbPath)) {
    console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
    process.exit(1)
  }
  return new Database(dbPath, { readonly: true })
}

const main = (): void => {
  const [command, ...args] = process.argv.slice(2)

  if (!command || command === '--help' || command === '-h') {
    printUsage()
    return
  }

  if (command === 'validate') {
    const report = validateDataset(rootDir)
    if (!report.ok) {
      console.error(`Validation FAILED with ${report.errors.length} error(s):`)
      for (const issue of report.errors) {
        console.error(`  [${issue.pass}] ${issue.location} (${issue.table}): ${issue.message}`)
      }
      process.exit(1)
    }
    const populatedTables = Object.values(report.counts).filter((n) => n > 0).length
    console.log(
      `Validation PASSED: ${report.totalRows} canonical records across ${populatedTables} populated tables (${DATASET_MANIFEST.length} registered tables), 0 errors.`
    )
    return
  }

  if (command === 'build:db') {
    const result = buildDatabase(rootDir)
    console.log(`Built ${result.dbPath}`)
    console.log(`  Canonical rows:    ${result.totalRows}`)
    console.log(`  FTS5 indexed rows: ${result.ftsIndexedRows}`)
    console.log(`  JSON views:        ${result.viewsWritten.length}`)
    console.log(`  JSON Schemas:      ${result.schemasWritten}`)
    console.log(`  Croissant FAIR:    ${result.croissantPath}`)
    return
  }

  if (command === 'export:parquet') {
    const result = exportParquet(rootDir)
    const totalBytes = result.files.reduce((acc, f) => acc + f.bytes, 0)
    console.log(`Exported ${result.files.length} Parquet table(s) to ${result.outDir} (${totalBytes} bytes):`)
    for (const f of result.files) {
      console.log(`  ${f.table.padEnd(24)} ${String(f.rows).padStart(5)} rows  ${String(f.bytes).padStart(8)} bytes`)
    }
    return
  }

  if (command === 'query') {
    const jsonFlag = args.includes('--json')
    const sql = args.find((a) => !a.startsWith('--'))
    if (!sql) {
      console.error('Missing SQL query string.')
      process.exit(1)
    }
    const db = requireDb()
    try {
      const rows = db.query(sql).all()
      if (jsonFlag) {
        console.log(JSON.stringify(rows, null, 2))
      } else {
        console.table(rows)
      }
    } finally {
      db.close()
    }
    return
  }

  if (command === 'search') {
    const limitIdx = args.indexOf('--limit')
    const limitVal = limitIdx !== -1 ? Number(args[limitIdx + 1] ?? 20) : 20
    const queryText = args.find((a, idx) => !a.startsWith('--') && (limitIdx === -1 || idx !== limitIdx + 1))
    if (!queryText) {
      console.error('Missing search query text.')
      process.exit(1)
    }
    const db = requireDb()
    try {
      const rows = db
        .query(
          `SELECT entity_type, entity_id, title, snippet(search_index, 3, '[', ']', '...', 18) AS excerpt
           FROM search_index
           WHERE search_index MATCH ?
           ORDER BY rank
           LIMIT ?`
        )
        .all(queryText, Number.isFinite(limitVal) && limitVal > 0 ? limitVal : 20)
      console.table(rows)
    } finally {
      db.close()
    }
    return
  }

  if (command === 'stats') {
    const report = validateDataset(rootDir)
    if (!report.ok) {
      console.error(`Dataset has ${report.errors.length} validation error(s). Run "bun run validate" for details.`)
      process.exit(1)
    }
    const summaryRows = DATASET_MANIFEST.filter((s) => report.counts[s.table] > 0).map((s) => ({
      ring: s.ring,
      table: s.table,
      format: s.format,
      rows: report.counts[s.table],
      file: s.filePath
    }))
    console.table(summaryRows)
    console.log(`Total canonical records: ${report.totalRows} | SQLite built: ${existsSync(dbPath) ? 'yes' : 'no'}`)
    return
  }

  console.error(`Unknown command: "${command}"`)
  printUsage()
  process.exit(1)
}

main()
