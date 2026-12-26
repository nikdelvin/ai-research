import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  ADAPTER_REGISTRY,
  type CacheMode,
  EXTRACTION_PRESETS,
  extractFileToStaging,
  getAdapterById,
  isExtractionPresetId,
  type LlmProviderPreference,
  listAdapters,
  mergeStagedRun,
  resolveLlmProvider,
  runAdapter,
  type SyncAdapter
} from '@ai-research/pipeline'
import { DATASET_MANIFEST } from '@ai-research/schema'
import { buildDatabase } from './db-builder.ts'
import { buildModelCoverageInventory, writeModelInventoryArtifacts } from './model-inventory.ts'
import { exportParquet } from './parquet-exporter.ts'
import { analyzeRing1a } from './ring1a-analysis.ts'
import { analyzeFields } from './ring1b-field-analysis.ts'
import { buildRing1bCoverageInventory, writeRing1bInventoryArtifacts } from './ring1b-inventory.ts'
import { validateDataset } from './validator.ts'

const rootDir = resolve(import.meta.dir, '../../..')
const dbPath = join(rootDir, 'dist', 'ai-research.sqlite')

const printUsage = (): void => {
  console.log(`ai-research CLI (Phase 3)

Usage:
  bun run validate                                              Validate all YAML/JSONL registries, FKs, and governance policies
  bun run sync --list                                           List registered ingestion adapters and .env readiness
  bun run sync <adapter|--all> [--refresh|--offline] [--dry-run] [--run-id <id>]
                                                                Run ingestion adapter(s) into staging/<run-id>/ with PRISMA log
  bun run extract --list-presets                                List LLM-assisted staging extraction presets and .env readiness
  bun run extract --input <file> --preset <id> --source-id <id> [--provider auto|gemini|openrouter] [--model <id>] [--dry-run] [--offline]
                                                                Run optional Zod-constrained LLM extraction into staging/<run-id>/
  bun run merge <run-id> [--apply] [--no-prisma]                Preview (dry-run) or atomically merge staging/<run-id>/ into data/
  bun run build:db                                              Compile SQLite (FTS5), JSON views, JSON Schemas, and croissant.json
  bun run export:parquet                                        Export populated tables to dist/parquet/*.parquet (pure-TS)
  bun run query "<sql>" [--json]                                Run read-only SQL query against dist/ai-research.sqlite
  bun run search "<fts>" [--limit N]                            Full-text search across all indexed entities
  bun run analyze:ring1a [--json]                               Run reproducible Ring 1A P2.15 statistical validation suite
  bun run analyze:fields [--json]                               Run reproducible Ring 1B P3.11 28-field token triangulation & OLS suite
  bun run inventory:models [--json] [--write] [--html <path>]   Generate 5-state epistemic 1,199-model coverage inventory & gap audit
  bun run inventory:ring1b [--json] [--write] [--html <path>]   Generate 5-domain Ring 1B epistemic coverage inventory & HTML explorer
  bun run stats                                                 Print entity counts by ring and artifact health`)
}

const requireDb = (): Database => {
  if (!existsSync(dbPath)) {
    console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
    process.exit(1)
  }
  return new Database(dbPath, { readonly: true })
}

const handleSyncCommand = async (args: readonly string[]): Promise<void> => {
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`Usage:
  bun run sync --list
  bun run sync <adapter|--all> [--refresh|--offline] [--dry-run] [--run-id <id>]`)
    return
  }

  if (args.includes('--list')) {
    const adapters = listAdapters()
    if (adapters.length === 0) {
      console.log('No sync adapters registered yet (Ring 1A adapters begin in P2.02: epoch-models).')
      return
    }
    console.table(
      adapters.map((a) => ({
        id: a.id,
        ring: a.ring,
        provider: a.providerId,
        ready: a.ready ? 'yes' : 'no',
        missing_env: a.missingEnvVars.join(', ') || '-',
        description: a.description
      }))
    )
    return
  }

  const refreshFlag = args.includes('--refresh')
  const offlineFlag = args.includes('--offline')
  if (refreshFlag && offlineFlag) {
    console.error('Cannot combine --refresh and --offline in the same sync run.')
    process.exit(1)
  }
  const mode: CacheMode = offlineFlag ? 'offline' : refreshFlag ? 'refresh' : 'cache-first-today'
  const dryRun = args.includes('--dry-run')
  const allFlag = args.includes('--all')

  const runIdIdx = args.indexOf('--run-id')
  const explicitRunId = runIdIdx !== -1 ? args[runIdIdx + 1] : undefined
  if (runIdIdx !== -1 && (!explicitRunId || explicitRunId.startsWith('--'))) {
    console.error('Missing value for --run-id.')
    process.exit(1)
  }
  if (allFlag && explicitRunId) {
    console.error('--run-id cannot be used together with --all.')
    process.exit(1)
  }

  const positional = args.filter((a, idx) => !a.startsWith('--') && (runIdIdx === -1 || idx !== runIdIdx + 1))

  let targets: readonly SyncAdapter[]
  if (allFlag) {
    targets = ADAPTER_REGISTRY
    if (targets.length === 0) {
      console.log('No sync adapters registered yet. Nothing to run.')
      return
    }
  } else {
    const adapterId = positional[0]
    if (!adapterId) {
      console.error('Specify an adapter ID, --all, or --list.')
      process.exit(1)
    }
    const found = getAdapterById(adapterId)
    if (!found) {
      const available = ADAPTER_REGISTRY.map((a) => a.id)
      console.error(
        `Unknown sync adapter "${adapterId}". ${available.length > 0 ? `Available: ${available.join(', ')}` : 'No adapters registered yet.'}`
      )
      process.exit(1)
    }
    targets = [found]
  }

  let hasFailure = false
  for (const adapter of targets) {
    const result = await runAdapter(adapter, {
      rootDir,
      mode,
      dryRun,
      runId: explicitRunId
    })

    if (result.status === 'skipped_missing_env') {
      console.log(`[SKIP] ${result.adapterId}: missing env var(s) ${result.missingEnvVars.join(', ')}`)
      continue
    }

    const { manifest } = result.staged
    console.log(
      `[${manifest.status.toUpperCase()}] ${result.adapterId} -> run "${result.runId}" (${dryRun ? 'dry-run' : manifest.stagingDir})`
    )
    if (manifest.tables.length > 0) {
      console.table(
        manifest.tables.map((t) => ({
          table: t.table,
          policy: t.policy,
          added: t.added,
          updated: t.updated,
          unchanged: t.unchanged,
          conflicts: t.conflicts,
          schema_errors: t.schemaErrors
        }))
      )
    }
    if (manifest.unresolvedAliasCount > 0) {
      console.log(`  Unresolved aliases: ${manifest.unresolvedAliasCount} (review unresolved-aliases.json)`)
    }
    if (!dryRun) {
      console.log(`  Review report: ${join(manifest.stagingDir, 'report.md')}`)
    }
    if (manifest.status !== 'ready') {
      hasFailure = true
    }
  }

  if (hasFailure) {
    console.error(
      'One or more sync runs had schema errors or write-policy conflicts. Inspect report.md before merging.'
    )
    process.exit(1)
  }
}

const readFlagValue = (args: readonly string[], flag: string): string | undefined => {
  const idx = args.indexOf(flag)
  if (idx === -1) return undefined
  const val = args[idx + 1]
  if (!val || val.startsWith('--')) {
    console.error(`Missing value for ${flag}.`)
    process.exit(1)
  }
  return val
}

const handleExtractCommand = async (args: readonly string[]): Promise<void> => {
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`Usage:
  bun run extract --list-presets
  bun run extract --input <file> --preset <system_card|sec_footnote|usage_evidence|claim_audit> --source-id <id> [--provider auto|gemini|openrouter] [--model <id>] [--run-id <id>] [--dry-run] [--refresh|--offline]`)
    return
  }

  if (args.includes('--list-presets')) {
    const autoProv = resolveLlmProvider('auto')
    console.table(
      Object.values(EXTRACTION_PRESETS).map((p) => ({
        preset: p.id,
        paper: p.paperId,
        tables: p.targetTables.join(', '),
        ready: autoProv.ok ? `yes (${autoProv.provider})` : 'no',
        missing_env: autoProv.ok ? '-' : autoProv.missingEnvVars.join(' or '),
        guards: p.epistemicGuards.join('; ')
      }))
    )
    return
  }

  const inputPathRaw = readFlagValue(args, '--input')
  const presetRaw = readFlagValue(args, '--preset')
  const sourceId = readFlagValue(args, '--source-id')
  const providerRaw = readFlagValue(args, '--provider') ?? 'auto'
  const model = readFlagValue(args, '--model')
  const runId = readFlagValue(args, '--run-id')

  if (!inputPathRaw || !presetRaw || !sourceId) {
    console.error('Missing required flag(s): --input <file>, --preset <id>, and --source-id <id> are required.')
    process.exit(1)
  }
  if (!isExtractionPresetId(presetRaw)) {
    console.error(`Unknown extraction preset "${presetRaw}". Available: ${Object.keys(EXTRACTION_PRESETS).join(', ')}`)
    process.exit(1)
  }
  if (providerRaw !== 'auto' && providerRaw !== 'gemini' && providerRaw !== 'openrouter') {
    console.error(`Invalid --provider "${providerRaw}". Expected: auto, gemini, or openrouter.`)
    process.exit(1)
  }

  const refreshFlag = args.includes('--refresh')
  const offlineFlag = args.includes('--offline')
  if (refreshFlag && offlineFlag) {
    console.error('Cannot combine --refresh and --offline in the same extract run.')
    process.exit(1)
  }
  const mode: CacheMode = offlineFlag ? 'offline' : refreshFlag ? 'refresh' : 'cache-first-today'
  const dryRun = args.includes('--dry-run')

  const resolvedInput = resolve(rootDir, inputPathRaw)
  if (!existsSync(resolvedInput)) {
    console.error(`Input file not found: ${resolvedInput}`)
    process.exit(1)
  }

  const result = await extractFileToStaging(resolvedInput, {
    rootDir,
    preset: presetRaw,
    sourceId,
    inputLabel: inputPathRaw,
    provider: providerRaw as LlmProviderPreference,
    model,
    runId,
    mode,
    dryRun
  })

  if (result.status === 'skipped_missing_env') {
    console.log(`[SKIP] llm-staging (${result.preset}): missing env var(s) ${result.missingEnvVars.join(' or ')}`)
    return
  }

  const { manifest } = result.staged
  console.log(
    `[${manifest.status.toUpperCase()}] llm-staging:${result.preset} (${result.provider}/${result.model}) -> run "${result.runId}" (${dryRun ? 'dry-run' : manifest.stagingDir})`
  )
  console.log(
    `  Grounding: ${result.audit.totals.extracted} extracted (${result.audit.totals.groundedExact} exact, ${result.audit.totals.groundedNormalized} normalized, ${result.audit.totals.ungroundedNeedsReview} ungrounded) | Clamps: ${result.audit.totals.clampedCount} | Contamination rejected: ${result.audit.totals.rejectedContamination}`
  )
  if (!dryRun && result.auditPath) {
    console.log(`  Review report: ${join(manifest.stagingDir, 'report.md')}`)
    console.log(`  Grounding audit: ${result.auditPath}`)
  }
  if (manifest.status !== 'ready') {
    console.error('Extraction staging run had schema errors or conflicts. Inspect report.md before merging.')
    process.exit(1)
  }
}

const handleMergeCommand = (args: readonly string[]): void => {
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`Usage:
  bun run merge <run-id> [--apply] [--no-prisma]`)
    return
  }

  const apply = args.includes('--apply')
  const includePrismaLog = !args.includes('--no-prisma')
  const runId = args.find((a) => !a.startsWith('--'))
  if (!runId) {
    console.error('Missing <run-id> argument.')
    process.exit(1)
  }

  const result = mergeStagedRun(rootDir, runId, {
    apply,
    includePrismaLog,
    validateAfter: (dir) => validateDataset(dir)
  })

  if (result.plans.length > 0) {
    console.table(
      result.plans.map((p) => ({
        table: p.table,
        policy: p.policy,
        added: p.added,
        updated: p.updated,
        skipped_unchanged: p.skippedUnchanged,
        file: p.filePath
      }))
    )
  }
  console.log(`PRISMA screening log action: ${result.prismaAction}`)

  if (!result.ok) {
    console.error(`Merge FAILED for "${runId}" (${result.errors.length} error(s)):`)
    for (const err of result.errors) {
      console.error(`  ${err}`)
    }
    if (result.rolledBack) {
      console.error('All canonical data/ files were atomically rolled back to their pre-merge state.')
    }
    process.exit(1)
  }

  if (!result.applied) {
    console.log(`Dry-run PASSED for "${runId}". Re-run with --apply to write into canonical data/.`)
    return
  }

  console.log(`Merge APPLIED and validated cleanly for "${runId}". Run "bun run build:db" to refresh SQLite/Parquet.`)
}

const main = async (): Promise<void> => {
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

  if (command === 'sync') {
    await handleSyncCommand(args)
    return
  }

  if (command === 'extract') {
    await handleExtractCommand(args)
    return
  }

  if (command === 'merge') {
    handleMergeCommand(args)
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

  if (command === 'analyze:ring1a') {
    const jsonFlag = args.includes('--json')
    const report = analyzeRing1a(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 1A P2.15 Statistical Validation Summary ===')
    const brk = report.epochDiscontinuities.eciFrontierBreakAtO1
    if (brk) {
      const dw = report.epochDiscontinuities.eciFrontierDurbinWatson
      console.log(
        `ECI Frontier Chow Break (o1 2024-09-12): pre=${brk.pre.slope.toFixed(2)} -> post=${brk.post.slope.toFixed(2)} ECI/yr (${brk.slopeRatio.toFixed(2)}x), F(${brk.df1},${brk.df2})=${brk.fStat.toFixed(2)}, p=${brk.pValue.toExponential(2)}, DW=${dw ?? 'n/a'}`
      )
    }
    const qa = report.epochDiscontinuities.eciFrontierQuandtAndrews
    if (qa) {
      console.log(
        `Quandt-Andrews Sup-F Sweep (m=${qa.nTested}): peak=${qa.peakBreak.label}, supF=${qa.supF}, p_bonf<=${qa.bonferroniUpperBoundP.toExponential(2)}`
      )
    }
    const qqa = report.epochDiscontinuities.eciQuarterlyClosedQuandtAndrews
    if (qqa) {
      console.log(
        `Quarterly Non-Running-Max QA Sweep (m=${qqa.nTested}): peak=${qqa.peakBreak.label}, supF=${qqa.supF}, p_bonf<=${qqa.bonferroniUpperBoundP.toExponential(2)}`
      )
    }
    console.table(
      report.epochDiscontinuities.metrHorizons.map((m) => ({
        index: `${m.indexId} (${m.version})`,
        n: m.nFitted,
        doubling_days: m.doublingDays,
        doubling_mo: m.doublingMonths,
        r2: m.r2,
        pre_o1_days: m.preO1DoublingDays,
        post_o1_days: m.postO1DoublingDays
      }))
    )
    console.table(
      report.proliferationLag.thresholds.map((t) => ({
        eci: t.thresholdEci,
        closed: t.closedDate,
        open_any: t.openAnyDate,
        lag1_mo: t.lag1AnyMonths,
        lag1_osi_mo: t.lag1PermissiveMonths,
        lag2_24gb_mo: t.lag2Consumer24GbMonths,
        lag2_128gb_mo: t.lag2Prosumer128GbMonths
      }))
    )
    console.table(report.fourFactorGrowth.costForConstantCapability)
    console.log(
      `Bio Baseline: max tokens=${report.biologicalBaseline.sampleEfficiencyByYear.at(-1)?.maxTokensT ?? 'n/a'}T | max power=${report.biologicalBaseline.peakTrainingPowerByYear.at(-1)?.maxPowerMw ?? 'n/a'} MW | Terminal-Bench median tokens=${report.biologicalBaseline.inferenceEnergyProxy.tokensMedian ?? 'n/a'}`
    )
    return
  }

  if (command === 'analyze:fields') {
    const jsonFlag = args.includes('--json')
    const report = analyzeFields(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 1B P3.11 28-Field Token Budget & Top-5 Hypothesis Validation ===')
    const g = report.globalReconciliation
    console.log(
      `Global Non-Overlapping Wave 1 (28 fields): ${g.wave1NonOverlapping28FieldsLowT}T / ${g.wave1NonOverlapping28FieldsMidT}T / ${g.wave1NonOverlapping28FieldsHighT}T (Open: ${g.wave1OpenMidT}T = ${g.wave1OpenSharePct}%, Non-Open: ${g.wave1NonOpenMidT}T)`
    )
    console.log(
      `Wave 1 + First-Party Silos (${g.firstPartyPlatformSilosMidT}T): ${g.combinedWave1PlusSilosMidT}T vs. Epoch AI Envelope ${g.epochAiEnvelopeMidT}T (${g.epochAiEnvelopeLowT}T-${g.epochAiEnvelopeHighT}T)`
    )
    console.table(report.top5VsNonTop5)
    console.table(report.partialVarianceDecompositions)
    console.log('Counter-Evidence Diagnostics:', JSON.stringify(report.counterEvidence, null, 2))
    return
  }

  if (command === 'inventory:models') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writeModelInventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated full ${written.report.totalModels}-model coverage inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildModelCoverageInventory(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Complete ${report.totalModels}-Model Coverage & 5-State Epistemic Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
    )
    console.table(
      report.epistemicByColumn.map((col) => ({
        column: col.column,
        populated: `${col.populated.count} (${col.populated.pct.toFixed(1)}%)`,
        not_applicable: col.not_applicable.count,
        undisclosed_proprietary: col.undisclosed_proprietary.count,
        unreported: col.unreported.count,
        unfilled_gap: col.unfilled_gap.count
      }))
    )
    console.table(
      Object.entries(report.provenanceGrades).map(([grade, s]) => ({
        provenance_grade: grade,
        models: s.count,
        pct: `${s.pct.toFixed(1)}%`
      }))
    )
    return
  }

  if (command === 'inventory:ring1b') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writeRing1bInventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 5-domain Ring 1B epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildRing1bCoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Ring 1B 5-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
    )
    console.table(
      report.domains.map((d) => ({
        domain: d.domain,
        entities: d.entityCount,
        cells: d.totalCells,
        populated: d.counts.populated,
        not_applicable: d.counts.not_applicable,
        undisclosed_prop: d.counts.undisclosed_proprietary,
        unreported: d.counts.unreported,
        unfilled_gap: d.counts.unfilled_gap
      }))
    )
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

await main()
