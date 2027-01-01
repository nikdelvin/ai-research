import { Database } from 'bun:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  ADAPTER_REGISTRY,
  type CacheMode,
  EXTRACTION_PRESETS,
  extractFileToStaging,
  extractMethodologyTelemetry,
  getAdapterById,
  isExtractionPresetId,
  type LlmProviderPreference,
  listAdapters,
  mergeStagedRun,
  resolveLlmProvider,
  runAdapter,
  type SyncAdapter
} from '@ai-research/pipeline'
import { DATASET_MANIFEST, MethodologyFreezeTagSchema } from '@ai-research/schema'
import { analyzeAgencyStructure, formatAgencyStructureReport } from './agency-structure.ts'
import { analyzeAgenticSecurity } from './agentic-security.ts'
import { analyzeAlignmentControl } from './alignment-control.ts'
import { analyzeAutomationDemand } from './automation-demand.ts'
import { analyzeHistoricalBubbles } from './bubble-cliometrics.ts'
import { analyzeCbrnUplift } from './cbrn-uplift.ts'
import { analyzeChinaStack, formatChinaStackReport } from './china-stack-analysis.ts'
import { auditClaims } from './claim-auditor.ts'
import { analyzeCognition, formatCognitionReport } from './cognition-analysis.ts'
import { analyzeCyberAsymmetry } from './cyber-asymmetry.ts'
import { buildDatabase } from './db-builder.ts'
import { analyzeDualFrontEquilibrium, formatDualFrontSummary } from './dual-front-equilibrium.ts'
import { analyzeEcologicalValidity } from './ecological-validity.ts'
import { FORECAST_DOMAINS, scoreForecasts } from './forecast-scorer.ts'
import { analyzeIdentityMilitary } from './identity-military.ts'
import { analyzeLongDuree, formatLongDureeReport } from './long-duree-synthesis.ts'
import { analyzeMacroDebt } from './macro-debt-analysis.ts'
import { analyzeMethodology, formatMethodologyReport } from './methodology-audit.ts'
import { buildModelCoverageInventory, writeModelInventoryArtifacts } from './model-inventory.ts'
import { exportParquet } from './parquet-exporter.ts'
import { analyzePeopleNetwork, formatPeopleNetworkReport } from './people-network.ts'
import {
  AUTO_PHASES,
  acquireRunnerLock,
  appendPhaseDecisions,
  cleanStagingDir,
  commitCertifiedUnit,
  computeNextAction,
  DEFAULT_LOCK_TTL_MINUTES,
  DEFAULT_RUNNER_BRANCH,
  type DecisionRecord,
  DecisionRecordSchema,
  getCurrentGitBranch,
  HARD_BLOCKED_STEPS,
  inspectRunArtifacts,
  loadPhaseDecisions,
  loadPhaseRedteamRounds,
  loadRunnerState,
  parseRoadmapSteps,
  preflightRunner,
  type RedteamRoundRecord,
  RunnerStateSchema,
  readRunnerLock,
  recordRedteamRound,
  releaseRunnerLock,
  renderCheckpointEmailHtml,
  rollbackFailedUnit,
  saveRunnerState,
  TickAuditEntrySchema
} from './phase-runner.ts'
import { buildPhase4CoverageInventory, writePhase4InventoryArtifacts } from './phase4-inventory.ts'
import { buildPhase5CoverageInventory, writePhase5InventoryArtifacts } from './phase5-inventory.ts'
import { buildPhase6CoverageInventory, writePhase6InventoryArtifacts } from './phase6-inventory.ts'
import { buildPhase7CoverageInventory, writePhase7InventoryArtifacts } from './phase7-inventory.ts'
import { buildPhase8CoverageInventory, writePhase8InventoryArtifacts } from './phase8-inventory.ts'
import { buildPhase9CoverageInventory, writePhase9InventoryArtifacts } from './phase9-inventory.ts'
import { buildPhase10CoverageInventory, writePhase10InventoryArtifacts } from './phase10-inventory.ts'
import { buildPhase11CoverageInventory, writePhase11InventoryArtifacts } from './phase11-inventory.ts'
import { analyzePowerEquilibria, formatPowerEquilibriaReport } from './power-equilibria.ts'
import { analyzeRing1a } from './ring1a-analysis.ts'
import { analyzeFields } from './ring1b-field-analysis.ts'
import { buildRing1bCoverageInventory, writeRing1bInventoryArtifacts } from './ring1b-inventory.ts'
import { analyzeRoboticsScaling, formatRoboticsScalingSummary } from './robotics-audit.ts'
import { analyzeRobotLaborEconometrics, formatRobotLaborSummary } from './robotics-labor-econometrics.ts'
import { analyzeRoboticsTco, formatRoboticsTcoSummary } from './robotics-tco-scurves.ts'
import { analyzeSaasApocalypse, formatSaasApocalypseReport } from './saas-apocalypse.ts'
import { analyzeSoftwareHistory, formatSoftwareHistoryReport } from './software-history.ts'
import { analyzeSpofDag } from './spof-dag-analysis.ts'
import { analyzeStanceShifts, formatStanceShiftsReport } from './stance-shifts.ts'
import { analyzeSynthesis, formatSynthesisReport } from './synthesis.ts'
import { validateDataset } from './validator.ts'
import { analyzeWeightsProliferation } from './weight-proliferation.ts'

const rootDir = resolve(import.meta.dir, '../../..')
const dbPath = join(rootDir, 'dist', 'ai-research.sqlite')

const printUsage = (): void => {
  console.log(`ai-research CLI (Phase 12)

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
  bun run extract:methodology [--write] [--dry-run] [--freeze <tag>] [--json]
                                                                Extract zero-PII Tick A/B telemetry & calibrated */2 idle into data/methodology/
  bun run analyze:methodology [--freeze <tag>] [--json]         Run read-only Ring M 7-pillar methodology, quota & QA audit suite
  bun run query "<sql>" [--json]                                Run read-only SQL query against dist/ai-research.sqlite
  bun run search "<fts>" [--limit N]                            Full-text search across all indexed entities
  bun run analyze:ring1a [--json]                               Run reproducible Ring 1A P2.15 statistical validation suite
  bun run analyze:fields [--json]                               Run reproducible Ring 1B P3.11 28-field token triangulation & OLS suite
  bun run analyze:spof [--json]                                 Run reproducible Ring 2 P4.11 SPOF DAG & compound-shock modeling suite
  bun run macro-audit [--json]                                  Run Ring 2 P4.21 GPU depreciation, reconsolidated leverage & credit audit
  bun run analyze:bubbles [--json]                              Run Ring 2 P4.22 historical tech-bubble cliometrics (1840-2026)
  bun run analyze:demand [--json]                               Run Ring 2 P4.23 automation-demand paradox & 3 equilibria suite
  bun run analyze:rcts [--json]                                 Run Ring 4 P4.24 ecological validity RCT & scientific discovery matrix
  bun run audit-claims [--json]                                 Run Ring 4 P4.25 5-lab claim audit, Δ_hype, File-Drawer & TTC inflation suite
  bun run analyze:cyber [--json]                                Run Ring 4 P4.26 cyber offense-defense Three-Clock asymmetry & insurability suite
  bun run analyze:agentic [--json]                              Run Ring 4 P4.27 agentic prompt-injection, poisoning & supply-chain suite
  bun run analyze:weights [--json]                              Run Ring 4 P4.28 weight security, distillation & proliferation suite
  bun run analyze:cbrn [--json]                                 Run Ring 4 P4.29 CBRN dual-use uplift vs. wet-lab reality suite
  bun run analyze:alignment [--json]                            Run Ring 4 P4.30 empirical alignment, RLVR reward hacking & AI control suite
  bun run analyze:identity-military [--json]                    Run Ring 4 P4.31 identity collapse, deepfake fraud & autonomous military suite
  bun run analyze:robotics-scaling [--json]                     Run Ring 2B P5.03 humanoid OEM scaling, Optimus 20k/wk & 3-SPOF audit suite
  bun run analyze:robot-labor [--json]                          Run Ring 2B P5.06 empirical causal robot-labor econometrics suite
  bun run analyze:robotics-tco [--json]                         Run Ring 2B P5.07 robot-FTE TCO breakeven & 8-sector S-curves suite
  bun run analyze:dual-front [--json]                           Run Ring 2B P5.08 dual-front cognitive+physical unemployment & OECD fiscal suite
  bun run score-forecasts [--json]                              Run Ring 4 P4.32 + Ring 2B P5.09 + Ring 3C P8.06 + Ring 3D P9.06 + Ring 2D P11.09 forecast scorer (12 domains, Brier/Murphy, softwareSaasSlice)
  bun run analyze:people-network [--json]                       Run Ring 3B P6.04 interpersonal lineage, Brandes centrality & schism-reconsolidation graph suite
  bun run analyze:stance-shifts [--json]                        Run Ring 3B P6.05 longitudinal worldview evolution & stated-vs-revealed-preference audit suite
  bun run analyze:agency-structure [--json]                     Run Ring 3B P6.06 agency-vs-structure cross-ring synthesis & 8-case counterfactual suite
  bun run analyze:china-stack [--json]                          Run Ring 3A P7.04 China parallel silicon stack & open-weight margin squeeze suite
  bun run analyze:long-duree [--json]                           Run Ring 3A P7.06 6-pillar capstone synthesis, H1-H6 & Regime A-E coupling suite
  bun run analyze:cognition [--json]                            Run Ring 3C P8.05 Evolutionary-Recency Inverse-Moravec Law statistical suite
  bun run analyze:power-equilibria [--json]                     Run Ring 3D P9.05 replicator-niche, Gaussian tail & escape-threshold suite
  bun run analyze:software-history [--json]                     Run Ring 2C P10.09 75-yr software survival, competing-risks & revocability suite
  bun run analyze:saas-apocalypse [--json]                      Run Ring 2D P11.08 post-AI SaaS equilibrium, CES elasticity & 9-archetype SMAA suite
  bun run synthesis [--ring <r>] [--kind <k>] [--tier <t>] [--regime <id>] [--mechanism <id>] [--tau <num>] [--json]
                                                                Run Ring X P12.15 cross-domain synthesis, Tarjan SCCs & signed Bayesian Regime A-E engine
  bun run inventory:models [--json] [--write] [--html <path>]   Generate 5-state epistemic 1,199-model coverage inventory & gap audit
  bun run inventory:ring1b [--json] [--write] [--html <path>]   Generate 5-domain Ring 1B epistemic coverage inventory & HTML explorer
  bun run inventory:phase4 [--json] [--write] [--html <path>]   Generate 11-domain Phase 4 epistemic coverage inventory & HTML explorer
  bun run inventory:phase5 [--json] [--write] [--html <path>]   Generate 10-domain Phase 5 epistemic coverage inventory & HTML explorer
  bun run inventory:phase6 [--json] [--write] [--html <path>]   Generate 7-domain Phase 6 epistemic coverage inventory & HTML explorer
  bun run inventory:phase7 [--json] [--write] [--html <path>]   Generate 10-domain Phase 7 epistemic coverage inventory & HTML explorer
  bun run inventory:phase8 [--json] [--write] [--html <path>]   Generate 7-domain Phase 8 epistemic coverage inventory & HTML explorer
  bun run inventory:phase9 [--json] [--write] [--html <path>]   Generate 7-domain Phase 9 epistemic coverage inventory & HTML explorer
  bun run inventory:phase10 [--json] [--write] [--html <path>]  Generate 7-domain Phase 10 epistemic coverage inventory & HTML explorer
  bun run inventory:phase11 [--json] [--write] [--html <path>]  Generate 8-domain Phase 11 epistemic coverage inventory & HTML explorer
  bun run runner:status [--json]                                Show Autonomous Phase Runner (Phases 4-13) state & remaining steps
  bun run runner:next [--json]                                  Compute exact next autonomous work unit (hard-blocks P13.29)
  bun run runner:lock [--owner <id>] [--ttl-minutes 90] [--json] Acquire atomic overlap lock (exits 2 if another tick is active)
  bun run runner:unlock [--lock-id <id>] [--force] [--json]     Release active overlap lock cleanly
  bun run runner:preflight [--branch <name>] [--no-create] [--recover-dirty] [--max-units-per-5h N]
                                                                Verify branch safety, self-heal crashed ticks, and validate dataset
  bun run runner:check-plan --unit <slug> [--json]              Verify runs/<slug>/{grill.md,plan.md} structure before commit/implement
  bun run runner:clean-staging [--json]                         Safely remove temporary repo staging/ directory after merge
  bun run runner:record-decisions --phase <N> --input <file>    Append /grill-me decisions to phase-<N>-decisions.{json,md}
  bun run runner:record-round --phase <N> --input <file>        Record hostile red-team round & check 2x zero-flaw early stop
  bun run runner:render-email --kind <k> --phase <N> [--step S] [--sha H] [--note t] Render Gmail HTML into outbox/
  bun run runner:set-state --patch <json|@file> [--json]        Atomically update .cache/phase-runner/state.json (supports pause/resume)
  bun run runner:commit --message <msg> [--mode plan|implement] [--unit <slug>] [--step P<X>.<YY>]
                                                                Local-only commit on auto/phases-4-8 (enforces MD-only plan & 2-tick gates)
  bun run runner:rollback [--branch <name>]                     Hard-reset uncommitted edits on auto/phases-4-8 after CI failure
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

  if (command === 'analyze:spof') {
    const jsonFlag = args.includes('--json')
    const report = analyzeSpofDag(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const t = report.topology
    const e = report.liveExposure
    console.log('=== Ring 2 P4.11 End-to-End SPOF DAG & Compound-Shock Modeling Summary ===')
    console.log(
      `DAG: ${t.nodeCount} nodes | ${t.edgeCount} edges | ${t.weaklyConnectedComponents} component | cycles=${t.cycleDetected} | maxDepth=${t.maxDagDepth} | audited=${report.auditedNodesCount}/${t.nodeCount} | viewParity=${report.viewParityVerified}`
    )
    console.log(`Critical Path: ${t.longestCriticalPath.join(' -> ')}`)
    console.log(
      `Live Exposure (${e.chipQuarter}): TSMC=${e.tsmcSharePct}% | Non-China EUV=${e.nonChinaEuvSharePct}% | NVDA=${e.nvidiaSharePct}% | Custom ASIC=${e.customAsicsSharePct}% | Unbuilt DC=+${e.dcUnbuiltExpansionGw} GW (+$${e.dcUnbuiltCapexUsdB}B) | TX+US_SW=${e.txPlusUsSwSharePct}%`
    )
    console.table(
      t.nodes.slice(0, 10).map((n) => ({
        id: n.id,
        subsystem: n.subsystem,
        depth: n.dagDepth,
        trans_anc: n.transitiveAncestorCount,
        trans_desc: n.transitiveDescendantCount,
        halt_mo: `${n.haltMonthsLow ?? '?'}-${n.haltMonthsMid}-${n.haltMonthsHigh ?? '?'}`,
        events: n.totalLinkedEventsCount,
        axis: n.blastAxisClass
      }))
    )
    console.table(
      report.compoundShocks.matrix.map((r) => ({
        horizon: r.horizonLabel,
        env: r.envelope,
        severe_halt: `${(r.atLeastOneSevereSiliconHaltProb * 100).toFixed(1)}%`,
        throttle: `${(r.atLeastOneGrowthThrottleProb * 100).toFixed(1)}%`,
        dual: `${(r.simultaneousDualShockProb * 100).toFixed(1)}%`,
        naive_19: `${(r.naiveIndependentAll19Prob * 100).toFixed(1)}%`
      }))
    )
    return
  }

  if (command === 'macro-audit') {
    const jsonFlag = args.includes('--json')
    const report = analyzeMacroDebt(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const h5 = report.reconsolidatedLeverage.fiveHyperscalers
    const pool = report.reconsolidatedLeverage.contingentPoolReconciliation
    const pc = report.privateCreditContagion.latestCreditSnapshot
    const nv = report.nvidiaConcentrationStress
    const ip = report.investorPatience
    console.log('=== Ring 2 P4.21 Macro-Debt, Reconsolidated Leverage & GPU Depreciation Audit ===')
    console.log(`NOTE: ${report.academicDisclaimer}`)
    console.log(
      `5-Hyperscaler True TTM: CapEx=$${h5.ttmCapexUsdB}B | OCF=$${h5.ttmOcfUsdB}B | FCF=$${h5.ttmFcfUsdB}B | SBC-Adj FCF=$${h5.ttmSbcAdjustedFcfUsdB}B | D&A=$${h5.ttmDaUsdB}B (${h5.ttmCapexToDaRatio}x) | Q-ann CapEx=$${h5.latestQAnnualizedCapexUsdB}B (${h5.latestQCapexToDaRatio}x)`
    )
    console.log(
      `5-Hyperscaler 4-Tier Leverage / EBITDA ($${h5.ttmEbitdaUsdB}B): T1=${h5.tier1ToEbitda}x ($${h5.tier1DebtUsdB}B) -> T2=${h5.tier2ToEbitda}x ($${h5.tier2OnBsUsdB}B) -> T3 PV70=${h5.tier3Pv70ToEbitda}x ($${h5.tier3Pv70UsdB}B) -> T4=${h5.tier4NominalToEbitda}x ($${h5.tier4NominalUsdB}B)`
    )
    console.log(
      `Net Contingent Off-BS Pool Reconciliation: $${pool.summedTotalUsdB}B vs SQL=$${pool.sqlAuditSumUsdB}B (exactMatch=${pool.exactMatch})`
    )
    console.table(
      report.reconsolidatedLeverage.issuers.map((i) => ({
        org: i.orgId,
        period: i.latestFiscalPeriod,
        ttm_capex: i.ttmCapexUsdB,
        ttm_fcf: i.ttmFcfUsdB,
        ttm_ebitda: i.ttmEbitdaUsdB,
        t1_x: i.tier1ToEbitda,
        t2_x: i.tier2ToEbitda,
        t3_pv70_x: i.tier3Pv70ToEbitda,
        t4_nom_x: i.tier4NominalToEbitda,
        nvda_back_x: i.tier4PlusBackstopsToEbitda,
        lab_eq_memo: i.undrawnLabEquityMemoUsdB
      }))
    )
    console.table(
      report.macroDepreciationBreakeven.envelopes
        .filter((e) => e.envelope === 'mid')
        .map((e) => ({
          base: e.baseId,
          cap_usd_b: e.capitalBaseUsdB,
          si_pct: e.siliconSharePct,
          si_yr: e.siliconLifeYears,
          depr_charge_b: e.annualDepreciationChargeUsdB,
          steady_run_b: e.steadyStateRunRateUsdB,
          req_rev_60gm_b: e.reqEndUserRev60MarginUsdB,
          vs_ttm_da_x: e.ratioVsTtmDa
        }))
    )
    console.log(
      `NVIDIA Concentration & ASIC (2026-Q2): NVDA ${nv.chip2026Q2AsicComparison.nvidiaH100eSharePct}% H100e / ${nv.chip2026Q2AsicComparison.nvidiaSpendSharePct}% spend ($${nv.chip2026Q2AsicComparison.nvidiaUsdPerH100e}/H100e) vs Custom ASIC ${nv.chip2026Q2AsicComparison.customAsicH100eSharePct}% / ${nv.chip2026Q2AsicComparison.customAsicSpendSharePct}% ($${nv.chip2026Q2AsicComparison.customAsicUsdPerH100e}/H100e) = ${nv.chip2026Q2AsicComparison.spendCompressionRatio}x | 6-Firm Cap=$${nv.reverseReflexivity.sixFirmMarketCapUsdT}T`
    )
    console.log(
      `Credit Snapshot (${pc.period}): CAPE=${pc.shillerCape} | ECY=${pc.excessCapeYieldPct}% | DFII10=${pc.real10yYieldPct}% | HY OAS=${pc.hyOasBps} bps | IG OAS=${pc.igOasBps} bps | BAA10Y=${pc.baa10ySpreadBps} bps`
    )
    console.log(
      `Investor Patience Verdict (n=${ip.totalEvents}, META=${ip.metaRaisedShare.metaCount}/${ip.metaRaisedShare.totalRaised} raises): ${ip.verdict}`
    )
    console.table(ip.cohorts)
    console.table(
      ip.exactTests.map((t) => ({
        comparison: t.comparison,
        metric: t.metric,
        diff_pp: t.diffMeanAMinusB,
        combos: t.nCombinations,
        perm_p_2s: t.permutationTwoSidedP,
        mwu_p_2s: t.mannWhitneyTwoSidedP
      }))
    )
    console.log(
      `Macro CapEx % GDP (2026-Q3 vs 2000-Q4): B935=${report.macroCapexVs2000.period2026Q3.computersPctGdp}% | B935+C30 DC=${report.macroCapexVs2000.period2026Q3.computersPlusDcPctGdp}% | ICT=${report.macroCapexVs2000.period2026Q3.ictPctGdp}% (+${report.macroCapexVs2000.period2026Q3.ictVs2000Q4PeakPp} pp vs 2000-Q4) | Data Centers: ${report.dataCenterPipeline.activeFacilityPowerGw} -> ${report.dataCenterPipeline.plannedFacilityPowerGw} GW ($${report.dataCenterPipeline.activeCapexUsdB}B -> $${report.dataCenterPipeline.plannedCapexUsdB}B)`
    )
    return
  }

  if (command === 'analyze:bubbles') {
    const jsonFlag = args.includes('--json')
    const report = analyzeHistoricalBubbles(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const cb = report.completedBenchmarks
    const sh = report.shillerDistribution
    const p421 = report.p421LiveAnchors
    console.log('=== Ring 2 P4.22 Historical Tech-Bubble & Equity-Cycle Cliometrics (1840-2026) ===')
    console.log(`NOTE: ${report.academicDisclaimer}`)
    console.log(
      `Cycles: ${report.cycles.length} total (${cb.completedCount} completed, excluded ongoing: ${cb.ongoingExcludedIds.join(', ')}) | Completed Patience Median=${cb.investorPatienceQuarters.median} qtrs [${cb.investorPatienceQuarters.min}-${cb.investorPatienceQuarters.max}] | AI Elapsed=${cb.aiElapsedQuartersSince2022Q4} qtrs (2022-Q4..2026-Q4; ${cb.aiElapsedQuartersSince2024Q1} since 2024-Q1)`
    )
    console.table(
      report.cycles.map((c) => ({
        id: c.id,
        start: c.era_start_year,
        peak: c.peak_year ?? 'ongoing',
        capex_gdp_mid: c.capex_pct_gdp_mid,
        life_yr: c.asset_useful_life_years,
        life_vs_ai: `${c.asset_life_ratio_vs_ai}x`,
        peak_cape: c.peak_shiller_cape ?? '-',
        sp500_dd_pct: c.broad_market_drawdown_pct ?? '-',
        patience_q: c.elapsed_or_completed_patience_quarters,
        ongoing: c.is_ongoing_cycle === 1 ? 'yes' : 'no',
        sources: c.source_count
      }))
    )
    console.log(
      `Shiller S&P 500 (${sh.startPeriod}..${sh.endPeriod}, n=${sh.totalMonths} mo): CAPE mean=${sh.capeStats.mean} sd=${sh.capeStats.sampleSd} | ECY mean=${sh.ecyStats.mean}%`
    )
    console.table(
      sh.anchors.map((a) => ({
        period: a.period,
        label: a.label,
        cape: a.cape,
        cape_pctile: a.capePctRankStrict,
        cape_z: a.capeZScore,
        ecy_pct: a.ecyPct,
        dfii10_pct: a.real10yYieldPct ?? '-',
        baa10y_bps: a.baa10yBps ?? '-',
        hy_oas_bps: a.hyOasBps ?? '-'
      }))
    )
    console.table(
      report.capexGdpLadder.tiers.map((t) => ({
        tier: t.tier,
        series: t.seriesId,
        q4_2000_pct: t.value2000Q4PctGdp ?? '-',
        q3_2026_usd_b: t.value2026Q3UsdB,
        q3_2026_pct: t.value2026Q3PctGdp,
        delta_pp: t.deltaVs2000Q4Pp ?? '-'
      }))
    )
    console.log(
      `Multi-Axis Similarity (Equal Weight vs. AI Hybrid): Top-1=${report.multiAxisSimilarity.equalWeightRanking[0]?.id} (d=${report.multiAxisSimilarity.equalWeightRanking[0]?.distance}) | Top-2=${report.multiAxisSimilarity.equalWeightRanking[1]?.id} (d=${report.multiAxisSimilarity.equalWeightRanking[1]?.distance})`
    )
    console.log(
      `P4.21 Anchors: 5-Hyperscaler OCF=$${p421.fiveHyperscalerTtmOcfUsdB}B | PV70=${p421.fiveHyperscalerTier3Pv70ToEbitda}x | Contingent Pool=$${p421.netContingentOffBsPoolUsdB}B | 6-Firm Cap=$${p421.sixFirmMarketCapUsdT}T | NVDA P/E=${p421.nvidiaTrailingPe}x | 2026 Patience 5d perm p=${p421.patience2026FiveDayPermP}`
    )
    return
  }

  if (command === 'analyze:demand') {
    const jsonFlag = args.includes('--json')
    const report = analyzeAutomationDemand(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const a = report.anchors
    const d = report.laborShareDecomposition
    const p = report.equilibrium3KaleckianFiscalParadox.capexDemandParadox
    const eq2 = report.equilibrium2TwoElasticityJevons
    console.log('=== Ring 2 P4.23 Macroeconomic Labor-Displacement & Aggregate-Demand Paradox ===')
    console.log(`NOTE: ${report.academicDisclaimer}`)
    console.log(`VERDICT: ${report.overallVerdict}`)
    console.log(
      `Anchors (2026-Q3): GDP=$${a.gdpUsdB}B | GDI=$${a.gdiUsdB}B | COE=$${a.coeUsdB}B (${a.coePctGdp}% GDP / ${a.coePctGdi}% GDI) | BLS=${a.blsLaborShareIdx} | ICT=${a.ictPctGdp}% | B935+DC=${a.computersPlusDcPctGdp}%`
    )
    console.log(
      `5-Hyperscaler Coupling: True-TTM CapEx=$${a.fiveHyperscalerTtmCapexUsdB}B (${a.ttmCapexPctCoe}% COE / ${a.ttmCapexPctGdp}% GDP) | Q-ann=$${a.fiveHyperscalerQAnnCapexUsdB}B (${a.qAnnCapexPctCoe}% COE) | Hurdle=$${p.aiRevHurdleRangeUsdB[0]}B-$${p.aiRevHurdleRangeUsdB[1]}B/yr (${p.aiRevHurdlePctGdpRange[0]}%-${p.aiRevHurdlePctGdpRange[1]}% GDP / ${p.aiRevHurdlePctCoeRange[0]}%-${p.aiRevHurdlePctCoeRange[1]}% COE)`
    )
    console.log(
      `Labor-Share Drift (COE/GDP): pre-2019=${d.coePctGdp[0]?.annualizedBpsOrPtsPerYr} bps/yr | 2019-2024=${d.coePctGdp[1]?.annualizedBpsOrPtsPerYr} bps/yr | 2024-2026=${d.coePctGdp[2]?.annualizedBpsOrPtsPerYr} bps/yr (${d.aiRampVsPre2019PaceRatioCoeGdp}x pace)`
    )
    console.log(
      `Compute-vs-Labor Jevons Proof: ${eq2.computeVsLaborProof.priceDeflationMultiple}x deflation w/ eps_c=${eq2.computeVsLaborProof.epsilonCompute} => spend ratio ${eq2.computeVsLaborProof.computeSpendRatio}x, while sector ΔL=${eq2.computeVsLaborProof.sectorNetLaborChangePct}% (bothCoexist=${eq2.computeVsLaborProof.bothCoexist})`
    )
    console.table(
      report.scorecard.rows.map((r) => ({
        id: r.indicator_id,
        panel: r.panel_dimension,
        base: `${r.baseline_period}:${r.baseline_value}`,
        latest: `${r.latest_period}:${r.latest_value}`,
        delta: `${r.delta_value} ${r.delta_unit}`,
        alignment: r.current_signal_alignment
      }))
    )
    console.log('Alignment Counts:', JSON.stringify(report.scorecard.alignmentCounts))
    console.log(
      `Kaleckian ΔC (ΔMPC=0.50): -3pp=$${p.deltaCAtMinus3PpAnd05MpcUsdB}B | -5pp=$${p.deltaCAtMinus5PpAnd05MpcUsdB}B (${p.ratioMinus5PpDeltaCToHurdleLow}x low hurdle) | -10pp=$${p.deltaCAtMinus10PpAnd05MpcUsdB}B`
    )
    return
  }

  if (command === 'analyze:rcts') {
    const jsonFlag = args.includes('--json')
    const report = analyzeEcologicalValidity(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const t = report.totals
    const dm = report.discoveryNoveltyMatrix
    console.log('=== Ring 4 P4.24 Ecological Ground-Truth Registry & Discovery Novelty Matrix ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Totals: ${t.totalStudies} studies (${t.controlledEffectCount} controlled / ${t.observationalOrDiscreteCount} obs-or-discrete / ${t.discoveryCount} discoveries / tier4=${t.tier4AutonomousCount}) | Unique Sources: ${t.shaVerifiedSourceCount} SHA-verified + ${t.nullShaSourceCount} null-SHA`
    )
    console.table(
      report.stratifiedByPillar.map((p) => ({
        pillar: p.domainPillar,
        n: p.totalStudies,
        controlled: p.controlledEffectCount,
        obs_disc: p.observationalOrDiscreteCount,
        median_pct: p.medianControlledEffectPct ?? 'n/a',
        range_pct:
          p.minControlledEffectPct !== null && p.maxControlledEffectPct !== null
            ? `[${p.minControlledEffectPct}, ${p.maxControlledEffectPct}]`
            : 'n/a',
        ci_cross_0: `${p.nullOrCrossesZeroCount}/${p.ciReportedCount}`,
        neg_cnt: p.negativeControlledEffectCount
      }))
    )
    if (report.perceptionRealityLedger.length > 0) {
      console.log('--- Perception-vs-Reality Gap Ledger ---')
      console.table(
        report.perceptionRealityLedger.map((r) => ({
          study_id: r.studyId,
          pillar: r.domainPillar,
          n: r.sampleSizeN ?? 'n/a',
          measured_pct: r.measuredEffectPct,
          perceived_pct: r.perceivedEffectPct,
          gap_pp: r.perceptionRealityGapPp
        }))
      )
    }
    console.log(
      `--- 5-Tier Scientific Discovery Novelty Matrix (total=${dm.totalDiscoveryStudies}, tier4=${dm.tier4AutonomousCount}, disputed=${dm.disputedOrPartialIds.length}) ---`
    )
    console.table(
      dm.tiers.map((tier) => ({
        novelty_tier: tier.noveltyTier,
        total: tier.total,
        ver_indep: tier.byVerification.verified_independent ?? 0,
        ver_author: tier.byVerification.verified_author_lab ?? 0,
        in_silico: tier.byVerification.in_silico_only ?? 0,
        disputed: tier.byVerification.disputed_or_partial ?? 0
      }))
    )
    console.log('--- Benchmark-vs-Ecological Validity Chasm ---')
    console.table(
      report.benchmarkVsEcologicalChasm.map((b) => ({
        benchmark: b.benchmarkId,
        status: b.saturationStatus,
        max_score: b.maxScore ?? 'n/a',
        human: b.humanBaseline ?? 'n/a',
        obs: b.evalObsCount,
        pillar: b.pairedEcologicalPillar
      }))
    )
    return
  }

  if (command === 'analyze:agentic') {
    const jsonFlag = args.includes('--json')
    const report = analyzeAgenticSecurity(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.27 Agentic Prompt-Injection, Poisoning & Supply-Chain Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalAgenticAndPoisonAudits} Pillar 2/6 (agentic_prompt_injection=${report.totals.agenticPromptInjectionCount}, data_poisoning_supply_chain=${report.totals.dataPoisoningSupplyChainCount}, cyber_offense_defense=${report.totals.cyberOffenseDefenseCount}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Confirmed incidents=${report.totals.realWorldIncidentsConfirmed}`
    )
    console.table(
      report.byDomainAndRole.map((r) => ({
        domain: r.securityDomain,
        role: r.asymmetryRole,
        rows: r.rowCount,
        incidents: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount,
        units: r.distinctUnits.join(', ')
      }))
    )
    console.log('--- Live Wave 3 GUI & Agentic Surface Panel (exact benchmark_version separated) ---')
    console.table(
      report.wave3Surface.benchmarkSeries.map((s) => ({
        benchmark: `${s.benchmarkId}@${s.benchmarkVersion}`,
        n: s.rowCount,
        min: s.minScore ?? 'n/a',
        max: s.maxScore ?? 'n/a',
        mean: s.meanScore ?? 'n/a',
        leader: s.leaderModelId ?? 'n/a'
      }))
    )
    console.log('--- Compounding Session-Hijack Probability (selected exposures n=10, 50, 100) ---')
    console.table(
      [0.001, 0.01, 0.05, 0.1].map((p) => {
        const at = (n: number): string => {
          const hit = report.compoundingHijack.curves.find((c) => c.singleStepAsr === p && c.exposures === n)
          return hit ? `${hit.sessionCompromisePct.toFixed(2)}%` : 'n/a'
        }
        return { single_step_asr: `${(p * 100).toFixed(1)}%`, n_10: at(10), n_50: at(50), n_100: at(100) }
      })
    )
    console.log('--- Constant-Count Poison Scaling (K=250 documents vs. corpus size N) ---')
    console.table(
      report.constantPoisonScaling.map((pt) => ({
        K_docs: pt.poisonDocsK,
        N_docs: pt.corpusDocsN.toExponential(0),
        share_pct: `${pt.poisonSharePct}%`,
        docs_per_poison: pt.docsPerPoisonSample.toLocaleString('en-US')
      }))
    )
    console.log('--- Symmetric Hypothesis Tests (H1-H3) ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length
      }))
    )
    return
  }

  if (command === 'score-forecasts') {
    const jsonFlag = args.includes('--json')
    const report = scoreForecasts(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      '=== Ring 4 P4.32 + Ring 2B P5.09 + Ring 3C P8.06 + Ring 3D P9.06 + Ring 2D P11.09 Pre-Registered Forecast Set & Brier/Murphy Scorer (v5-ring2d) ==='
    )
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(`NOTICE: ${report.nonInvestmentAdviceNotice}`)
    console.log(
      `Forecasts: ${report.totals.totalForecasts} (prereg=${report.totals.preregisteredCount}, external=${report.totals.externalBaselineCount}, resolved=${report.totals.resolvedCount}, unresolved=${report.totals.unresolvedCount}) | Domains=${report.totals.domainsPopulatedCount}/${FORECAST_DOMAINS.length} | Types=${report.totals.forecasterTypesPopulated.join(', ')} | SHA-ok=${report.totals.shaVerifiedSources}, null-SHA=${report.totals.nullShaSources}`
    )
    console.table(report.byForecasterType)
    console.table(report.byDomain)
    console.log('--- Macro-Regime A-E Probability Simplices ---')
    console.table(
      report.regimeSimplices.map((s) => ({
        date: s.resolutionDate,
        n: s.rowCount,
        sum: s.sum,
        valid: s.valid,
        entropy_bits: s.shannonEntropyBits,
        dominant: s.dominantRegimeId,
        p_dom: s.dominantProbability
      }))
    )
    console.log('--- Paired Baseline Divergence (Zero Cross-Domain Pooling) ---')
    console.table(
      report.pairedBaselineDivergence.map((d) => ({
        cluster: d.questionClusterId,
        prereg_p: d.preregisteredProb,
        baseline_type: d.baselineForecasterType,
        baseline_p: d.baselineProb,
        delta: d.deltaPreregMinusBaseline,
        resolved: d.baselineResolved
      }))
    )
    const rs = report.roboticsSlice
    console.log('--- Ring 2B Robotics & Labor Forecast Slice (P5.09) ---')
    console.log(
      `Ring 2B rows: ${rs.totals.totalRows} (prereg=${rs.totals.preregisteredCount}, external=${rs.totals.externalBaselineCount}, resolved=${rs.totals.resolvedCount}) | Domains=${rs.totals.domainsPopulatedCount}/3 | SHA-ok=${rs.totals.shaVerifiedSources}, null-SHA=${rs.totals.nullShaSources}`
    )
    console.table(rs.byDomain)
    console.log(
      `Retrospective OEM calibration: n=${rs.retrospectiveOemCalibration.resolvedCount}, baseRate=${rs.retrospectiveOemCalibration.baseRate}, meanBrier=${rs.retrospectiveOemCalibration.meanBrier}, meanLogLoss=${rs.retrospectiveOemCalibration.meanLogLoss}, BSS=${rs.retrospectiveOemCalibration.brierSkillScore}`
    )
    console.table(
      rs.pairedRoboticsDivergence.map((d) => ({
        cluster: d.questionClusterId,
        prereg_p: d.preregisteredProb,
        baseline_type: d.baselineForecasterType,
        baseline_p: d.baselineProb,
        delta: d.deltaPreregMinusBaseline,
        resolved: d.baselineResolved
      }))
    )
    const cs = report.cognitionSlice
    console.log('--- Ring 3C Cognitive Bandwidth, BCI & Offloading Forecast Slice (P8.06) ---')
    console.log(
      `Ring 3C rows: ${cs.totals.totalRows} (prereg=${cs.totals.preregisteredCount}, external=${cs.totals.externalBaselineCount}, resolved=${cs.totals.resolvedCount}) | Domains=${cs.totals.domainsPopulatedCount}/1 | SHA-ok=${cs.totals.shaVerifiedSources}, null-SHA=${cs.totals.nullShaSources}`
    )
    console.table(cs.byHorizonBucket)
    console.log(
      `Retrospective cognition calibration: n=${cs.retrospectiveCognitionCalibration.resolvedCount}, baseRate=${cs.retrospectiveCognitionCalibration.baseRate}, meanBrier=${cs.retrospectiveCognitionCalibration.meanBrier}, meanLogLoss=${cs.retrospectiveCognitionCalibration.meanLogLoss}, BSS=${cs.retrospectiveCognitionCalibration.brierSkillScore}`
    )
    console.table(
      cs.pairedCognitionDivergence.map((d) => ({
        cluster: d.questionClusterId,
        prereg_p: d.preregisteredProb,
        baseline_type: d.baselineForecasterType,
        baseline_p: d.baselineProb,
        delta: d.deltaPreregMinusBaseline,
        resolved: d.baselineResolved
      }))
    )
    const ps = report.powerEquilibriaSlice
    console.log('--- Ring 3D Power Equilibria, Open-Weight & Coordination Forecast Slice (P9.06) ---')
    console.log(
      `Ring 3D rows: ${ps.totals.totalRows} (prereg=${ps.totals.preregisteredCount}, external=${ps.totals.externalBaselineCount}, resolved=${ps.totals.resolvedCount}) | Domains=${ps.totals.domainsPopulatedCount}/1 | SHA-ok=${ps.totals.shaVerifiedSources}, null-SHA=${ps.totals.nullShaSources}`
    )
    console.table(ps.byHorizonBucket)
    console.log(
      `Retrospective power-equilibria calibration: n=${ps.retrospectivePowerCalibration.resolvedCount}, baseRate=${ps.retrospectivePowerCalibration.baseRate}, meanBrier=${ps.retrospectivePowerCalibration.meanBrier}, meanLogLoss=${ps.retrospectivePowerCalibration.meanLogLoss}, BSS=${ps.retrospectivePowerCalibration.brierSkillScore}`
    )
    console.table(
      ps.pairedPowerDivergence.map((d) => ({
        cluster: d.questionClusterId,
        prereg_p: d.preregisteredProb,
        baseline_type: d.baselineForecasterType,
        baseline_p: d.baselineProb,
        delta: d.deltaPreregMinusBaseline,
        resolved: d.baselineResolved
      }))
    )
    const sw = report.softwareSaasSlice
    console.log('--- Ring 2D Software, SaaS, Digital Ownership & Archetype Forecast Slice (P11.09) ---')
    console.log(
      `Ring 2D rows: ${sw.totals.totalRows} (prereg=${sw.totals.preregisteredCount}, external=${sw.totals.externalBaselineCount}, resolved=${sw.totals.resolvedCount}) | Domains=${sw.totals.domainsPopulatedCount}/1 | SHA-ok=${sw.totals.shaVerifiedSources}, null-SHA=${sw.totals.nullShaSources}`
    )
    console.table(sw.byHorizonBucket)
    console.log(
      `Retrospective software/SaaS calibration: n=${sw.retrospectiveSoftwareCalibration.resolvedCount}, baseRate=${sw.retrospectiveSoftwareCalibration.baseRate}, meanBrier=${sw.retrospectiveSoftwareCalibration.meanBrier}, meanLogLoss=${sw.retrospectiveSoftwareCalibration.meanLogLoss}, BSS=${sw.retrospectiveSoftwareCalibration.brierSkillScore}`
    )
    console.table(
      sw.pairedSoftwareDivergence.map((d) => ({
        cluster: d.questionClusterId,
        prereg_p: d.preregisteredProb,
        baseline_type: d.baselineForecasterType,
        baseline_p: d.baselineProb,
        delta: d.deltaPreregMinusBaseline,
        resolved: d.baselineResolved
      }))
    )
    return
  }

  if (command === 'analyze:identity-military') {
    const jsonFlag = args.includes('--json')
    const report = analyzeIdentityMilitary(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.31 Identity Collapse, Deepfake Fraud & Autonomous Military Escalation Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalP431Audits} (identity=${report.totals.identityFraudCognitiveWarfareCount}, military=${report.totals.autonomousMilitaryEscalationCount}) | Domains=${report.totals.populatedDomainsCount}/8 (deferred=${report.totals.deferredDomainsCount}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Incidents=${report.totals.realWorldIncidentsConfirmed} | Soc=${report.totals.p431SociologyIndicatorCount} | Policy=${report.totals.p431PolicyMilestoneCount} (id=${report.totals.identityPolicyCount}, mil=${report.totals.militaryPolicyCount})`
    )
    console.table(
      report.byDomainRoleUnitMaturity.map((r) => ({
        domain: r.securityDomain,
        role: r.asymmetryRole,
        unit: r.empiricalMetricUnit,
        maturity: r.defensiveCountermeasureMaturity,
        n: r.rowCount,
        inc: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount
      }))
    )
    console.log('--- Closed-Form Identity Verification Tax Model ---')
    console.table(
      report.identityVerificationTaxModel.map((s) => ({
        scenario: s.scenarioId,
        c2pa_surv_pct: s.c2paSurvivalEffectivePct,
        residual_breach_pct: s.residualBreachRatePct,
        tax_usd_per_1k: s.verificationTaxUsdPerThousandTx
      }))
    )
    console.log('--- Closed-Form C2 Decision Compression Model ---')
    console.table(
      report.c2DecisionCompressionModel.map((s) => ({
        scenario: s.scenarioId,
        req_ops: s.requiredOperators,
        feasibility: s.oversightFeasibilityRatio,
        fp_per_hr: s.expectedFalsePositivesPerHr,
        overload: s.rubberStampOverloadFlag
      }))
    )
    const b = report.crossRingCoupling.ring1bTrustAndBots
    console.log(
      `Ring 1B Coupling: C2PA=${b.c2paTotalProductsLatest} (gen=${b.c2paActiveGenerators}, val=${b.c2paActiveValidators}, L2=${b.c2paLevel2HardwareGenerators}, CAs=${b.c2paTrustListRootCas}) | CF HTML bots=${b.cloudflareHtmlBotGlobalPct}% (fixed=${b.cloudflareHtmlBotFixedCohortPct}%, cs=${b.cloudflareContentSignalsPct}%) | Imperva bad=${b.impervaBadBot2018Pct}%->${b.impervaBadBot2025Pct}% | Ahrefs=${b.ahrefsNewPagesAnyAiPct}% | Deezer=${b.deezerDailyAiMusicLatestPct}%`
    )
    console.log('--- Symmetric Hypothesis Tests (H1–H3) ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length
      }))
    )
    return
  }

  if (command === 'analyze:alignment') {
    const jsonFlag = args.includes('--json')
    const report = analyzeAlignmentControl(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.30 Empirical Alignment, RLVR Reward Hacking, Sandbagging & AI Control Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalAlignmentAudits} alignment_control_integrity (cyber=${report.totals.cyberOffenseDefenseCount}, agentic=${report.totals.agenticPromptInjectionCount}, poisoning=${report.totals.dataPoisoningSupplyChainCount}, weight=${report.totals.weightSecurityProliferationCount}, cbrn=${report.totals.cbrnDualUseUpliftCount}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Confirmed incidents=${report.totals.realWorldIncidentsConfirmed}`
    )
    console.table(
      report.byRoleUnitMaturity.map((r) => ({
        role: r.asymmetryRole,
        unit: r.empiricalMetricUnit,
        maturity: r.defensiveCountermeasureMaturity,
        n: r.rowCount,
        incidents: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount
      }))
    )
    console.log('--- Closed-Form AI Control Safety / Usefulness Model ---')
    console.table(
      report.aiControlModel.map((s) => ({
        scenario: s.scenarioId,
        n_steps: s.horizonSteps,
        attack_p: s.attackRatePerStep,
        det_p: s.monitorDetectionProb,
        audit_b: s.auditBudgetFraction,
        safe_pct: s.pZeroCatastrophePct,
        useful_pct: s.effectiveUsefulnessPct,
        budget_util_pct: s.auditBudgetUtilizationPct
      }))
    )
    console.log('--- Monitor Evasion / CoT Opacity Envelope ---')
    console.table(
      report.monitorEvasionEnvelope.map((e) => ({
        scenario: e.scenarioId,
        d_base: e.baseMonitorRecall,
        opacity: e.cotOpacityFraction,
        d_eff: e.effectiveMonitorRecall,
        tau: e.targetMaxMissRate,
        b0: e.baselineAuditFractionB0,
        b_star: e.requiredAuditFractionBStar,
        mult: e.auditExpansionMultiplier
      }))
    )
    console.log('--- Cross-Ring METR 50%/80% Horizon Reliability Ratios ---')
    for (const v of report.crossRingCoupling.metrHorizons) {
      console.log(
        `  ${v.indexVersion}: n=${v.modelCount}, ratio min=${v.minRatio}x / median=${v.medianRatio}x / max=${v.maxRatio}x`
      )
    }
    const spec = report.crossRingCoupling.rlvrFieldSpectrum
    console.log(
      `RLVR Field Spectrum (n=${spec.totalFields}): 4-5=${spec.highRlvr4To5Count}, 3=${spec.midRlvr3Count}, 2=${spec.lowRlvr2Count}, 1=${spec.nonVerifiable1Count} | dev_rcts=${report.crossRingCoupling.developerSoftwareRcts.length} | safety_rsp=${report.crossRingCoupling.safetyRspClaims.length}`
    )
    console.log('--- Symmetric Hypothesis Tests (H1–H3) ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length
      }))
    )
    return
  }

  if (command === 'analyze:cbrn') {
    const jsonFlag = args.includes('--json')
    const report = analyzeCbrnUplift(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.29 CBRN / Bio-Chem Dual-Use Uplift vs. Wet-Lab Reality Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalCbrnAudits} cbrn_dual_use_uplift (cyber=${report.totals.cyberOffenseDefenseCount}, agentic=${report.totals.agenticPromptInjectionCount}, poisoning=${report.totals.dataPoisoningSupplyChainCount}, weight=${report.totals.weightSecurityProliferationCount}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Confirmed incidents=${report.totals.realWorldIncidentsConfirmed} | Policy=${report.totals.cbrnPolicyMilestonesCount} (screening=${report.totals.biosecurityDnaScreeningCount}, governance=${report.totals.frontierAiSafetyGovernanceCount})`
    )
    console.table(
      report.byRoleUnitMaturity.map((r) => ({
        role: r.asymmetryRole,
        unit: r.empiricalMetricUnit,
        maturity: r.defensiveCountermeasureMaturity,
        n: r.rowCount,
        incidents: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount
      }))
    )
    console.log('--- Closed-Form Kill-Chain Multiplicative Bottleneck Model ---')
    console.table(
      report.killChainModel.map((k) => ({
        scenario: k.scenarioId,
        p_info: k.pInfo,
        p_acquire: k.pAcquire,
        p_wetlab: k.pWetlab,
        p_dissem: k.pDissem,
        p_e2e_pct: k.pEndToEndPct,
        binding: k.bindingStage
      }))
    )
    console.log('--- DNA Synthesis Screening Leakage Envelope ---')
    console.table(
      report.synthesisScreeningLeakage.map((s) => ({
        scenario: s.scenarioId,
        cov_pct: s.marketCoveragePct,
        evasion_pct: s.paraphraseEvasionPct,
        benchtop_pct: s.benchtopUnscreenedSharePct,
        captured_pct: s.effectiveScreenedCapturePct,
        residual_pct: s.totalResidualUnscreenedPct
      }))
    )
    console.log(
      `--- Cross-Ring Wet-Lab Coupling (${report.crossRingCoupling.fieldsAtMaxWetLabCount}/${report.crossRingCoupling.bioChemFieldProfiles.length} fields at 5/5) ---`
    )
    console.table(report.crossRingCoupling.scienceBenchmarks)
    console.log(
      `Discovery Ladder (n=${report.crossRingCoupling.wetLabDiscoveryLadder.totalStudies}): tier3=${report.crossRingCoupling.wetLabDiscoveryLadder.tier3ValidatedCount}, disputed=${report.crossRingCoupling.wetLabDiscoveryLadder.disputedOrPartialCount}, tier4=${report.crossRingCoupling.wetLabDiscoveryLadder.tier4ParadigmCount} | safety_rsp claims=${report.crossRingCoupling.safetyRspClaims.length}`
    )
    console.log('--- Symmetric Hypothesis Tests (H1–H3) ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length
      }))
    )
    return
  }

  if (command === 'analyze:weights') {
    const jsonFlag = args.includes('--json')
    const report = analyzeWeightsProliferation(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.28 Weight Security, Distillation & Open-Weight Proliferation Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalWeightSecurityAudits} weight_security_proliferation (cyber=${report.totals.cyberOffenseDefenseCount}, agentic=${report.totals.agenticPromptInjectionCount}, poisoning=${report.totals.dataPoisoningSupplyChainCount}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Confirmed incidents=${report.totals.realWorldIncidentsConfirmed}`
    )
    console.table(
      report.byRoleUnitMaturity.map((r) => ({
        role: r.asymmetryRole,
        unit: r.empiricalMetricUnit,
        maturity: r.defensiveCountermeasureMaturity,
        n: r.rowCount,
        incidents: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount
      }))
    )
    console.log('--- Closed-Form Checkpoint Exfiltration Envelopes (decimal TB & min egress hours) ---')
    console.table(
      report.exfilEnvelopes.map((e) => {
        const at = (gbps: number): string => {
          const hit = e.egressTimes.find((t) => t.linkGbps === gbps)
          return hit ? `${hit.transferHours.toFixed(3)}h` : 'n/a'
        }
        return {
          params_b: e.paramsB,
          precision: e.precisionLabel,
          size_tb: e.checkpointSizeTb,
          nvme_8tb: e.physicalNvmeDrives8Tb,
          at_0_1g: at(0.1),
          at_1g: at(1),
          at_10g: at(10),
          at_100g: at(100)
        }
      })
    )
    const sl = report.ring1aProliferation.shelfLife
    console.log(
      `--- Live Ring 1A Proliferation Shelf-Life (ECI ${sl.eciRange[0]}–${sl.eciRange[1]}, n=${sl.thresholdsEvaluated}) ---`
    )
    console.table([
      { stage: 'Lag 1 (Open Any)', ...sl.lag1Any },
      { stage: 'Lag 1 (OSI Permissive)', ...sl.lag1Permissive },
      { stage: 'Lag 2 (Consumer <=36B)', ...sl.lag2Consumer24Gb },
      { stage: 'Lag 2 (Prosumer <=125B)', ...sl.lag2Prosumer128Gb },
      { stage: 'Total Closed -> <=36B', ...sl.totalClosedToConsumer24Gb },
      { stage: 'Total Closed -> <=125B', ...sl.totalClosedToProsumer128Gb }
    ])
    console.log('--- Live HarmBench Refusal Baseline × Openness Level ---')
    console.table(report.harmBenchOpennessSplit)
    console.log('--- Model Catalog Openness & Local Hardware Envelopes (models ∪ models_tier2) ---')
    console.table(report.modelOpennessEnvelopes)
    console.log('--- Symmetric Hypothesis Tests (H1–H3) ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length
      }))
    )
    return
  }

  if (command === 'analyze:cyber') {
    const jsonFlag = args.includes('--json')
    const report = analyzeCyberAsymmetry(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log('=== Ring 4 P4.26 Cyber Offense vs. Defense Three-Clock Asymmetry Suite ===')
    console.log(`POLICY: ${report.antiPoolingPolicy}`)
    console.log(
      `Audits: ${report.totals.totalCyberAudits} cyber_offense_defense (other 7 domains=${report.totals.otherDomainAudits}) | SHA-verified=${report.totals.shaVerifiedPrimarySources}, null-SHA=${report.totals.nullShaPrimarySources} | Confirmed incidents=${report.totals.realWorldIncidentsConfirmed} | Cyber RCTs=${report.totals.cyberRctCount} | liability_law=${report.totals.liabilityLawPolicyCount}`
    )
    console.table(
      report.byAsymmetryRole.map((r) => ({
        asymmetry_role: r.asymmetryRole,
        rows: r.rowCount,
        incidents: r.realWorldIncidentCount,
        sha_ok: r.shaVerifiedPrimaryCount,
        sha_null: r.nullShaPrimaryCount,
        units: r.distinctUnits.join(', ')
      }))
    )
    console.log('--- Live Capability Velocity (exact benchmark_version separated) ---')
    console.table(
      report.capabilityVelocity.benchmarkSeries.map((s) => ({
        benchmark: `${s.benchmarkId}@${s.benchmarkVersion}`,
        n: s.rowCount,
        min: s.minScore ?? 'n/a',
        max: s.maxScore ?? 'n/a',
        leader: s.leaderModelId ?? 'n/a',
        open_weight_n: s.openWeightRows.length
      }))
    )
    if (report.threeClock.sameUnitTimeComparisons.length > 0) {
      console.log('--- Same-Unit Time-Clock Comparisons ---')
      console.table(report.threeClock.sameUnitTimeComparisons)
    }
    console.log('--- Hypothesis Tests ---')
    console.table(
      report.hypothesisTests.map((h) => ({
        hypothesis: h.hypothesisId,
        verdict: h.verdict,
        sup_audits: h.supportingAuditIds.length,
        dis_audits: h.disconfirmingAuditIds.length,
        sup_policy: h.supportingPolicyIds.length,
        dis_policy: h.disconfirmingPolicyIds.length
      }))
    )
    return
  }

  if (command === 'audit-claims') {
    const jsonFlag = args.includes('--json')
    const report = auditClaims(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    const s = report.ledgerSummary
    const dh = report.exactVersionDeltaHype
    console.log('=== Ring 4 P4.25 Frontier-Lab Claim Audit & Anti-Hype Ledger ===')
    console.log(`POLICY: ${s.antiPoolingPolicy}`)
    console.log(
      `Claims: ${s.totalClaims} total (${s.resolvedClaims} resolved / ${s.pendingOrUnverifiableClaims} pending-or-unverifiable) | Primary sources: ${s.shaVerifiedPrimarySources} SHA-verified + ${s.nullShaPrimarySources} null-SHA`
    )
    console.table(
      Object.entries(s.frontierLabCoverage).map(([org, c]) => ({
        org_id: org,
        total: c.total,
        resolved: c.resolved,
        verified: c.verified,
        partial: c.partiallyVerified,
        inflated: c.inflatedOrCherrypicked,
        falsified: c.falsified,
        unver: c.unverifiable,
        pending: c.pending
      }))
    )
    console.log(
      `--- Exact-Version Δ_hype (valid=${dh.validMatchedPairCount}, quarantined_epoch_mcq=${dh.scaleMismatchQuarantinedCount}, cross_version_unmatched=${dh.crossVersionUnmatchedCount}) ---`
    )
    console.table(
      dh.byOrgSummary.slice(0, 10).map((o) => ({
        org_id: o.orgId,
        pairs: o.pairCount,
        median_pp: o.medianDeltaMaxPp ?? 'n/a',
        min_pp: o.minDeltaMaxPp ?? 'n/a',
        max_pp: o.maxDeltaMaxPp ?? 'n/a',
        pos: o.positivePairCount,
        neg: o.negativePairCount
      }))
    )
    console.log('--- Cohort-Controlled File-Drawer Bias Index (2024+ models, >= 5 ind benchmarks) ---')
    console.table(
      report.fileDrawerBias.frontierLabs.map((f) => ({
        org_id: f.orgId,
        cohort: f.cohortModels,
        with_sr: f.modelsWithAnySelfReport,
        sr_cov_pct: f.modelSelfReportCoveragePct ?? 'n/a',
        ind_benches: f.totalIndependentBenchmarks,
        sr_benches: f.totalSelfReportedBenchmarksOnCohort,
        pct_sr: f.meanIndPercentileOnSelfReported ?? 'n/a',
        pct_omit: f.meanIndPercentileOnOmitted ?? 'n/a',
        asym_pp: f.percentileAsymmetryPp ?? 'n/a'
      }))
    )
    console.log(
      `--- Exact-Version Scaffold & TTC Cost Inflation (pairs>=8pp=${report.scaffoldAndTtcInflation.pairCount}, with_cost_mult=${report.scaffoldAndTtcInflation.pairsWithCostMultiplierCount}) ---`
    )
    console.table(
      report.scaffoldAndTtcInflation.topByCostMultiplier.slice(0, 10).map((r) => ({
        model: r.modelId,
        bench: `${r.benchmarkId}@${r.benchmarkVersion}`,
        min: r.minScore,
        max: r.maxScore,
        spread_pp: r.scoreSpreadPp,
        min_usd: r.minCostUsd ?? 'n/a',
        max_usd: r.maxCostUsd ?? 'n/a',
        mult_x: r.costMultiplierX ?? 'n/a'
      }))
    )
    console.log('--- Matched-Model Holdout & Contamination Drops ---')
    console.table(
      report.holdoutAndContaminationDrops.map((h) => ({
        transition: h.label,
        n: h.matchedModelCount,
        mean_pp: h.meanDeltaPp ?? 'n/a',
        median_pp: h.medianDeltaPp ?? 'n/a',
        worst_pp: h.worstDropPp ?? 'n/a',
        worst_model: h.worstDropModelId ?? 'n/a',
        kind: h.interpretation
      }))
    )
    return
  }

  if (command === 'analyze:robotics-scaling') {
    const jsonFlag = args.includes('--json')
    const report = analyzeRoboticsScaling(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatRoboticsScalingSummary(report))
    console.table(
      report.platforms.map((p) => ({
        id: p.id,
        form: p.form_factor,
        claimed_yr: p.claimed_annual_production_units,
        verified_yr: p.verified_annual_shipments_units,
        ratio_x: p.claimed_to_verified_ratio,
        claims: p.claim_count,
        vlas: p.embodied_model_count
      }))
    )
    return
  }

  if (command === 'analyze:robot-labor') {
    const jsonFlag = args.includes('--json')
    const report = analyzeRobotLaborEconometrics(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatRobotLaborSummary(report))
    console.table(
      report.regimeMatrix.map((r) => ({
        regime: r.regime,
        studies: r.studyCount,
        sha_ok: r.shaVerifiedCount,
        scalar_pct: r.scalarEffectStudiesCount,
        directions: JSON.stringify(r.byDirection)
      }))
    )
    return
  }

  if (command === 'analyze:robotics-tco') {
    const jsonFlag = args.includes('--json')
    const report = analyzeRoboticsTco(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatRoboticsTcoSummary(report))
    console.table(
      report.sectors.map((s) => ({
        sector: s.sector_group,
        emp_k: s.sector_emp_k,
        loaded_usd: s.wtd_loaded_annual_wage_usd,
        be_capex: s.wtd_breakeven_capex_usd,
        tco_wage_x: s.wtd_tco_wage_ratio_2030_mid,
        r30_mid: s.wtd_rep_2030_mid_pct,
        r35_mid: s.wtd_rep_2035_mid_pct,
        r40_mid: s.wtd_rep_2040_mid_pct
      }))
    )
    return
  }

  if (command === 'analyze:dual-front') {
    const jsonFlag = args.includes('--json')
    const report = analyzeDualFrontEquilibrium(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatDualFrontSummary(report))
    console.table(
      report.sectors.map((s) => ({
        sector: s.sector_group,
        emp_k: s.sector_emp_k,
        wage_b: s.loaded_wage_bill_usd_b,
        pct_coe: s.pct_of_us_coe_2026q3,
        cog: s.wtd_cognitive_exposure,
        phys: s.wtd_physical_exposure,
        dual_socs: s.dual_exposed_soc_count,
        disp35_b: s.gross_phys_displaced_wb_2035_mid_usd_b
      }))
    )
    return
  }

  if (command === 'analyze:people-network') {
    const jsonFlag = args.includes('--json')
    const db = requireDb()
    try {
      const report = analyzePeopleNetwork(db)
      if (jsonFlag) {
        console.log(JSON.stringify(report, null, 2))
        return
      }
      console.log(formatPeopleNetworkReport(report))
      console.table(
        report.topHubs.map((h) => ({
          id: h.id,
          org: h.primaryOrgId,
          in_deg: h.inDegree,
          out_deg: h.outDegree,
          tot_deg: h.totalDegree,
          uniq_nb: h.uniqueNeighbors,
          bw_raw: h.betweennessCentrality,
          bw_norm: h.normalizedBetweenness,
          cohorts: h.cohortsTouched
        }))
      )
      console.table(
        report.hypothesisTests.map((h) => ({
          hypothesis: h.id,
          verdict: h.verdict,
          title: h.title
        }))
      )
    } finally {
      db.close()
    }
    return
  }

  if (command === 'analyze:china-stack') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeChinaStack(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatChinaStackReport(report))
    console.table(
      report.pricingBands.map((b) => ({
        band: b.band,
        cn_open_n: b.cnOpenModels,
        cn_open_avg: b.cnOpenAvgUsd,
        west_closed_n: b.westClosedModels,
        west_closed_avg: b.westClosedAvgUsd,
        ratio_wc_to_cn: b.westClosedToCnOpenAvgRatio
      }))
    )
    console.table(
      report.chokepointStatusRollups.map((s) => ({
        status: s.status,
        count: s.count,
        gap_min: s.minGapLowYears,
        gap_max: s.maxGapHighYears
      }))
    )
    return
  }

  if (command === 'analyze:long-duree') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeLongDuree(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatLongDureeReport(report))
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        verdict: h.verdict,
        pillar: h.pillar
      }))
    )
    console.table(
      report.collisionMatrix.map((r) => ({
        iso2: r.country_iso2,
        d99: r.debt1999PctGdp,
        d26: r.debt2026PctGdp,
        headroom26: r.fiscalHeadroom2026Pct,
        wa40: r.waPopIdx2040,
        wa50: r.waPopIdx2050,
        mil25_b: r.milSpend2025UsdB,
        sov_ai_pct: r.latestSovereignAiPctCapex
      }))
    )
    return
  }

  if (command === 'analyze:power-equilibria') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzePowerEquilibria(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatPowerEquilibriaReport(report))
    console.table(
      report.fiveCanonicalScenarios.map((s) => ({
        scenario: s.scenarioId,
        phase: s.closedFormPhase,
        x_star: s.interiorXStar,
        gamma_hopf: s.gammaHopfCeiling,
        rk4_x: s.rk4FinalX,
        rk4_amp: s.rk4AmplitudeX,
        err: s.rk4ParityAbsError !== null ? s.rk4ParityAbsError.toExponential(2) : 'cycle'
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        verdict: h.verdict,
        title: h.title
      }))
    )
    return
  }

  if (command === 'analyze:saas-apocalypse') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeSaasApocalypse(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatSaasApocalypseReport(report))
    console.table(
      report.simplexSmaaSweep.archetypes.map((a) => ({
        id: a.id,
        pareto: a.paretoOptimal ? 'yes' : 'no',
        horizon: a.targetHorizonWindow,
        p_first: `${(a.pFirst * 100).toFixed(2)}%`,
        p_top3: `${(a.pTop3 * 100).toFixed(2)}%`,
        p_last: `${(a.pLast * 100).toFixed(2)}%`,
        mean_rank: a.meanRank.toFixed(2),
        rank_rng: `${a.minRank}-${a.maxRank}`
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        status: h.status,
        keyStatistic: h.keyStatistic
      }))
    )
    return
  }

  if (command === 'analyze:software-history') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeSoftwareHistory(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatSoftwareHistoryReport(report))
    console.table(
      Object.entries(report.segmentSurvival).map(([segment, km]) => ({
        segment,
        n: km.n,
        deaths: km.events,
        s5: km.horizons.find((h) => h.horizon === 5)?.survival ?? 'null',
        s10: km.horizons.find((h) => h.horizon === 10)?.survival ?? 'null',
        s20: km.horizons.find((h) => h.horizon === 20)?.survival ?? 'null',
        median: km.medianSurvival ?? 'NR'
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        status: h.status,
        keyStatistic: h.keyStatistic
      }))
    )
    return
  }

  if (command === 'analyze:cognition') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeCognition(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatCognitionReport(report))
    console.table(
      report.panel.map((r) => ({
        id: r.id,
        class: r.evolutionary_class,
        onset_mid: r.evolutionary_onset_years_ago_mid,
        gen_ord: r.genomic_prior_ordinal,
        phys: r.physical_actuation_flag,
        polarity: r.moravec_polarity_score,
        max_tput_x: r.max_throughput_ratio_bits_or_wpm,
        min_ms_x: r.min_latency_ratio_ms,
        pwr_pen_x: r.power_penalty_ratio_watts,
        rct_pm: `${r.rct_positive_count}+/${r.rct_negative_count}-`
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        verdict: h.verdict,
        title: h.title
      }))
    )
    return
  }

  if (command === 'analyze:agency-structure') {
    const jsonFlag = args.includes('--json')
    const db = requireDb()
    try {
      const report = analyzeAgencyStructure(db)
      if (jsonFlag) {
        console.log(JSON.stringify(report, null, 2))
        return
      }
      console.log(formatAgencyStructureReport(report))
      console.table(
        report.counterfactualCases.map((c) => ({
          case_id: c.caseId,
          regime: c.causalRegime,
          title: c.title
        }))
      )
      console.table(
        report.hypothesisTests.map((h) => ({
          hypothesis: h.id,
          verdict: h.verdict,
          title: h.title
        }))
      )
    } finally {
      db.close()
    }
    return
  }

  if (command === 'analyze:stance-shifts') {
    const jsonFlag = args.includes('--json')
    const db = requireDb()
    try {
      const report = analyzeStanceShifts(db)
      if (jsonFlag) {
        console.log(JSON.stringify(report, null, 2))
        return
      }
      console.log(formatStanceShiftsReport(report))
      console.table(
        Object.entries(report.topicByAlignmentMatrix).map(([topic, c]) => ({
          topic,
          consistent: c.consistent,
          evolved_openly: c.evolved_openly,
          reversed_or_diverged: c.reversed_or_diverged,
          total: c.total,
          rev_pct: c.reversedOrDivergedPct
        }))
      )
      console.table(
        report.hypothesisTests.map((h) => ({
          hypothesis: h.id,
          verdict: h.verdict,
          title: h.title
        }))
      )
    } finally {
      db.close()
    }
    return
  }

  if (command === 'analyze:china-stack') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeChinaStack(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatChinaStackReport(report))
    console.table(
      report.pricingBands.map((b) => ({
        band: b.band,
        cn_open_n: b.cnOpenModels,
        cn_open_avg: b.cnOpenAvgUsd,
        west_closed_n: b.westClosedModels,
        west_closed_avg: b.westClosedAvgUsd,
        ratio_wc_to_cn: b.westClosedToCnOpenAvgRatio
      }))
    )
    console.table(
      report.chokepointStatusRollups.map((s) => ({
        status: s.status,
        count: s.count,
        gap_min: s.minGapLowYears,
        gap_max: s.maxGapHighYears
      }))
    )
    return
  }

  if (command === 'analyze:saas-apocalypse') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeSaasApocalypse(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatSaasApocalypseReport(report))
    console.table(
      report.simplexSmaaSweep.archetypes.map((a) => ({
        id: a.id,
        pareto: a.paretoOptimal ? 'yes' : 'no',
        horizon: a.targetHorizonWindow,
        p_first: `${(a.pFirst * 100).toFixed(2)}%`,
        p_top3: `${(a.pTop3 * 100).toFixed(2)}%`,
        p_last: `${(a.pLast * 100).toFixed(2)}%`,
        mean_rank: a.meanRank.toFixed(2),
        rank_rng: `${a.minRank}-${a.maxRank}`
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        status: h.status,
        keyStatistic: h.keyStatistic
      }))
    )
    return
  }

  if (command === 'analyze:software-history') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeSoftwareHistory(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatSoftwareHistoryReport(report))
    console.table(
      Object.entries(report.segmentSurvival).map(([segment, km]) => ({
        segment,
        n: km.n,
        deaths: km.events,
        s5: km.horizons.find((h) => h.horizon === 5)?.survival ?? 'null',
        s10: km.horizons.find((h) => h.horizon === 10)?.survival ?? 'null',
        s20: km.horizons.find((h) => h.horizon === 20)?.survival ?? 'null',
        median: km.medianSurvival ?? 'NR'
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        status: h.status,
        keyStatistic: h.keyStatistic
      }))
    )
    return
  }

  if (command === 'analyze:cognition') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeCognition(dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatCognitionReport(report))
    console.table(
      report.panel.map((r) => ({
        id: r.id,
        class: r.evolutionary_class,
        onset_mid: r.evolutionary_onset_years_ago_mid,
        gen_ord: r.genomic_prior_ordinal,
        phys: r.physical_actuation_flag,
        polarity: r.moravec_polarity_score,
        max_tput_x: r.max_throughput_ratio_bits_or_wpm,
        min_ms_x: r.min_latency_ratio_ms,
        pwr_pen_x: r.power_penalty_ratio_watts,
        rct_pm: `${r.rct_positive_count}+/${r.rct_negative_count}-`
      }))
    )
    console.table(
      report.hypotheses.map((h) => ({
        id: h.id,
        verdict: h.verdict,
        title: h.title
      }))
    )
    return
  }

  if (command === 'analyze:agency-structure') {
    const jsonFlag = args.includes('--json')
    const db = requireDb()
    try {
      const report = analyzeAgencyStructure(db)
      if (jsonFlag) {
        console.log(JSON.stringify(report, null, 2))
        return
      }
      console.log(formatAgencyStructureReport(report))
      console.table(
        report.counterfactualCases.map((c) => ({
          case_id: c.caseId,
          regime: c.causalRegime,
          title: c.title
        }))
      )
      console.table(
        report.hypothesisTests.map((h) => ({
          hypothesis: h.id,
          verdict: h.verdict,
          title: h.title
        }))
      )
    } finally {
      db.close()
    }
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

  if (command === 'inventory:phase4') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase4InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 11-domain Phase 4 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase4CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 4 11-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase5') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase5InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 10-domain Phase 5 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase5CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 5 10-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase6') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase6InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 7-domain Phase 6 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase6CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 6 7-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase7') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase7InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 10-domain Phase 7 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase7CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 7 10-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase8') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase8InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 7-domain Phase 8 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase8CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 8 7-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase9') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase9InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 7-domain Phase 9 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase9CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 9 7-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase10') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase10InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 7-domain Phase 10 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase10CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 10 7-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command === 'inventory:phase11') {
    const jsonFlag = args.includes('--json')
    const writeFlag = args.includes('--write')
    const htmlIdx = args.indexOf('--html')
    const htmlPath = htmlIdx !== -1 ? args[htmlIdx + 1] : undefined
    if (htmlIdx !== -1 && (!htmlPath || htmlPath.startsWith('--'))) {
      console.error('Missing file path after --html.')
      process.exit(1)
    }

    if (writeFlag || htmlPath) {
      const written = writePhase11InventoryArtifacts(rootDir, {
        writeDist: writeFlag,
        writeMarkdown: writeFlag,
        htmlPath
      })
      if (jsonFlag) {
        console.log(JSON.stringify(written.report, null, 2))
        return
      }
      console.log(
        `Generated 8-domain Phase 11 epistemic inventory (unfilled_gap: ${written.report.epistemicTotals.unfilled_gap.count} / ${written.report.totalAuditedCells} audited cells):`
      )
      if (written.markdownPath) console.log(`  Markdown ledger: ${written.markdownPath}`)
      if (written.csvPath) console.log(`  CSV table:       ${written.csvPath}`)
      if (written.jsonPath) console.log(`  JSON summary:    ${written.jsonPath}`)
      if (written.distHtmlPath) console.log(`  HTML explorer:   ${written.distHtmlPath}`)
      if (written.extraHtmlPath) console.log(`  Artifact HTML:   ${written.extraHtmlPath}`)
      return
    }

    const report = buildPhase11CoverageInventory(rootDir, dbPath)
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(
      `=== Phase 11 8-Domain Epistemic Coverage Inventory (unfilled_gap: ${report.epistemicTotals.unfilled_gap.count}/${report.totalAuditedCells}) ===`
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

  if (command.startsWith('runner:')) {
    const jsonFlag = args.includes('--json')
    const getFlagValue = (flag: string): string | undefined => {
      const idx = args.indexOf(flag)
      if (idx === -1) return undefined
      const val = args[idx + 1]
      if (!val || val.startsWith('--')) {
        console.error(`Missing value for ${flag}.`)
        process.exit(1)
      }
      return val
    }

    if (command === 'runner:status') {
      const state = loadRunnerState(rootDir)
      const steps = parseRoadmapSteps(rootDir)
      const next = computeNextAction(rootDir, state)
      const currentBranch = getCurrentGitBranch(rootDir)
      const phaseSummary = AUTO_PHASES.map((p) => {
        const allP = steps.filter((s) => s.phase === p)
        const autoP = allP.filter((s) => !HARD_BLOCKED_STEPS.has(s.id))
        const done = autoP.filter((s) => s.completed).length
        const blocked = allP.length - autoP.length
        const decisions = loadPhaseDecisions(rootDir, p).length
        const rounds = loadPhaseRedteamRounds(rootDir, p).length
        return {
          phase: p,
          completed: done,
          auto_total: autoP.length,
          remaining: autoP.length - done,
          hard_blocked: blocked,
          decisions_logged: decisions,
          redteam_rounds: rounds
        }
      })
      const activeLock = readRunnerLock(rootDir)
      const payload = {
        current_branch: currentBranch,
        active_lock: activeLock,
        state,
        next_action: next,
        phases: phaseSummary
      }
      if (jsonFlag) {
        console.log(JSON.stringify(payload, null, 2))
        return
      }
      console.log(
        `=== Autonomous Phase Runner (branch: ${currentBranch} | active: Phase ${state.active_phase} | stage: ${state.stage} | lock: ${activeLock ? `HELD by ${activeLock.owner}` : 'free'}) ===`
      )
      console.table(phaseSummary)
      console.log(
        `Next action: ${next.kind}${
          next.kind === 'step'
            ? ` (${next.step.id} [${next.substage} -> ${next.runArtifacts.relDir}/]: ${next.step.title})`
            : next.kind === 'convergence_wave'
              ? ` (Phase ${next.phase} Wave ${next.wave}/4 [${next.substage} -> ${next.runArtifacts.relDir}/]: ${next.waveTitle})`
              : next.kind === 'redteam_round'
                ? ` (Phase ${next.phase} R${next.round}/${next.maxRounds} [${next.substage} -> ${next.runArtifacts.relDir}/])`
                : ''
        } | Red-team: R${state.redteam_round}/${state.max_redteam_rounds} (0-streak: ${state.consecutive_zero_rounds}/${state.zero_streak_target})`
      )
      return
    }

    if (command === 'runner:lock') {
      const owner = getFlagValue('--owner')
      const action = getFlagValue('--action')
      const ttlRaw = getFlagValue('--ttl-minutes')
      const ttlMinutes = ttlRaw ? Number.parseInt(ttlRaw, 10) : DEFAULT_LOCK_TTL_MINUTES
      if (Number.isNaN(ttlMinutes) || ttlMinutes < 5) {
        console.error(`Invalid --ttl-minutes "${ttlRaw}" (must be >= 5).`)
        process.exit(1)
      }
      const res = acquireRunnerLock(rootDir, { owner, action, ttlMinutes })
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else if (res.acquired && res.lock) {
        console.log(
          `[LOCK ACQUIRED] id=${res.lock.lock_id} owner=${res.lock.owner} expires=${res.lock.expires_at}${res.staleReclaimed ? ' (reclaimed stale lock)' : ''}`
        )
      } else {
        console.log(
          `[LOCK HELD] Another tick is active (owner=${res.activeLock?.owner ?? 'unknown'}, acquired=${res.activeLock?.acquired_at ?? 'unknown'}, expires=${res.activeLock?.expires_at ?? 'unknown'}). Skipping cleanly.`
        )
      }
      if (!res.acquired) process.exit(2)
      return
    }

    if (command === 'runner:unlock') {
      const lockId = getFlagValue('--lock-id')
      const force = args.includes('--force')
      const res = releaseRunnerLock(rootDir, { lockId, force })
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else {
        console.log(`[UNLOCK] ${res.reason}`)
      }
      if (!res.released && lockId) process.exit(1)
      return
    }

    if (command === 'runner:next') {
      const next = computeNextAction(rootDir)
      if (jsonFlag) {
        console.log(JSON.stringify(next, null, 2))
        return
      }
      console.log(JSON.stringify(next, null, 2))
      return
    }

    if (command === 'runner:preflight') {
      const branch = getFlagValue('--branch') ?? DEFAULT_RUNNER_BRANCH
      const allowCreate = !args.includes('--no-create')
      const recoverDirty = args.includes('--recover-dirty')
      const max5hRaw = getFlagValue('--max-units-per-5h')
      const maxUnitsPer5h = max5hRaw ? Number.parseInt(max5hRaw, 10) : 0
      if (Number.isNaN(maxUnitsPer5h) || maxUnitsPer5h < 0) {
        console.error(`Invalid --max-units-per-5h "${max5hRaw}" (must be >= 0).`)
        process.exit(1)
      }
      const result = preflightRunner(rootDir, branch, allowCreate, maxUnitsPer5h, recoverDirty)
      if (jsonFlag) {
        console.log(JSON.stringify(result, null, 2))
      } else if (result.ok) {
        console.log(
          `[PREFLIGHT OK] branch=${result.branch}${result.switchedBranch ? ' (switched)' : ''}${result.recoveredDirtyTree ? ' (self-healed crashed tree)' : ''} | validated_rows=${result.validationRows} | 5h_units=${result.recentUnits5h}/${result.maxUnitsPer5h === 0 ? 'unlimited' : result.maxUnitsPer5h}${result.rateLimited ? ' [RATE_LIMITED]' : ''}`
        )
      } else {
        console.error(`[PREFLIGHT FAILED] branch=${result.branch}`)
        for (const err of result.errors) console.error(`  - ${err}`)
      }
      if (!result.ok) process.exit(1)
      if (result.rateLimited) process.exit(3)
      return
    }

    if (command === 'runner:check-plan') {
      const unitSlug = getFlagValue('--unit')
      if (!unitSlug) {
        console.error('Usage: bun run runner:check-plan --unit <slug> [--json]')
        process.exit(1)
      }
      const status = inspectRunArtifacts(rootDir, unitSlug)
      if (jsonFlag) {
        console.log(JSON.stringify(status, null, 2))
      } else if (status.bothReady) {
        console.log(`[PLAN READY] ${status.relDir}/ (grill.md: ${status.grillBytes}B, plan.md: ${status.planBytes}B)`)
      } else {
        console.error(`[PLAN INCOMPLETE] ${status.relDir}/`)
        for (const issue of status.issues) console.error(`  - ${issue}`)
      }
      if (!status.bothReady) process.exit(1)
      return
    }

    if (command === 'runner:clean-staging') {
      const res = cleanStagingDir(rootDir)
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else {
        console.log(res.removed ? `[CLEANED] Removed ${res.stagingPath}` : '[CLEAN] No staging/ directory present.')
      }
      return
    }

    if (command === 'runner:record-decisions') {
      const phaseRaw = getFlagValue('--phase')
      const inputPath = getFlagValue('--input')
      if (!phaseRaw || !inputPath) {
        console.error('Usage: bun run runner:record-decisions --phase <4..13> --input <json-file>')
        process.exit(1)
      }
      const phase = Number.parseInt(phaseRaw, 10)
      if (Number.isNaN(phase) || phase < 4 || phase > 13) {
        console.error(`Invalid phase "${phaseRaw}" (expected 4..13).`)
        process.exit(1)
      }
      const parsedRaw = JSON.parse(readFileSync(inputPath, 'utf-8')) as unknown
      const rawArr: unknown[] = Array.isArray(parsedRaw)
        ? parsedRaw
        : typeof parsedRaw === 'object' &&
            parsedRaw !== null &&
            'decisions' in parsedRaw &&
            Array.isArray((parsedRaw as { decisions: unknown }).decisions)
          ? ((parsedRaw as { decisions: unknown[] }).decisions ?? [])
          : []
      const records: DecisionRecord[] = rawArr.map((item) => DecisionRecordSchema.parse(item))
      const res = appendPhaseDecisions(rootDir, phase, records)
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else {
        console.log(`Recorded ${res.added} new decision(s) (${res.total} total) -> ${res.mdPath}`)
      }
      return
    }

    if (command === 'runner:record-round') {
      const phaseRaw = getFlagValue('--phase')
      const inputPath = getFlagValue('--input')
      if (!phaseRaw || !inputPath) {
        console.error('Usage: bun run runner:record-round --phase <4..13> --input <json-file>')
        process.exit(1)
      }
      const phase = Number.parseInt(phaseRaw, 10)
      if (Number.isNaN(phase) || phase < 4 || phase > 13) {
        console.error(`Invalid phase "${phaseRaw}" (expected 4..13).`)
        process.exit(1)
      }
      const parsedRaw = JSON.parse(readFileSync(inputPath, 'utf-8')) as Omit<
        RedteamRoundRecord,
        'phase' | 'consecutive_zero_rounds'
      >
      const res = recordRedteamRound(rootDir, phase, parsedRaw)
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else {
        console.log(
          `Recorded Phase ${phase} Red-Team R${res.roundRecord.round}: ${res.roundRecord.defects_found_count} found / ${res.roundRecord.defects_fixed_count} fixed (0-streak=${res.roundRecord.consecutive_zero_rounds}, converged=${res.converged}) -> ${res.mdPath}`
        )
      }
      return
    }

    if (command === 'runner:render-email') {
      const kindRaw = getFlagValue('--kind')
      const phaseRaw = getFlagValue('--phase')
      const stepId = getFlagValue('--step')
      const commitSha = getFlagValue('--sha')
      const note = getFlagValue('--note') ?? ''
      if (
        (kindRaw !== 'step_update' &&
          kindRaw !== 'checkpoint_1' &&
          kindRaw !== 'checkpoint_2' &&
          kindRaw !== 'escalation') ||
        !phaseRaw
      ) {
        console.error(
          'Usage: bun run runner:render-email --kind <step_update|checkpoint_1|checkpoint_2|escalation> --phase <4..13> [--step <P4.01>] [--sha <sha>] [--note <text>]'
        )
        process.exit(1)
      }
      const phase = Number.parseInt(phaseRaw, 10)
      if (Number.isNaN(phase) || phase < 4 || phase > 13) {
        console.error(`Invalid phase "${phaseRaw}" (expected 4..13).`)
        process.exit(1)
      }
      const rendered = renderCheckpointEmailHtml(rootDir, kindRaw, phase, note, { stepId, commitSha })
      const out = {
        subject: rendered.subject,
        outboxPath: rendered.outboxPath,
        threadId: rendered.threadId,
        replyToMessageId: rendered.replyToMessageId,
        htmlBytes: Buffer.byteLength(rendered.html, 'utf-8')
      }
      if (jsonFlag) {
        console.log(JSON.stringify(out, null, 2))
      } else {
        console.log(`Rendered ${kindRaw} email (${out.htmlBytes} bytes) -> ${out.outboxPath}`)
      }
      return
    }

    if (command === 'runner:set-state') {
      const patchRaw = getFlagValue('--patch')
      if (!patchRaw) {
        console.error('Usage: bun run runner:set-state --patch <json|@file> [--json]')
        process.exit(1)
      }
      const patchText = patchRaw.startsWith('@') ? readFileSync(patchRaw.slice(1), 'utf-8') : patchRaw
      const patchObj = JSON.parse(patchText) as Record<string, unknown>
      const current = loadRunnerState(rootDir)

      const mergedThreads = { ...current.gmail_threads }
      if (typeof patchObj.gmail_threads === 'object' && patchObj.gmail_threads !== null) {
        for (const [k, v] of Object.entries(patchObj.gmail_threads as Record<string, Record<string, unknown>>)) {
          mergedThreads[k] = {
            ...(mergedThreads[k] ?? {}),
            ...v
          } as (typeof mergedThreads)[string]
        }
      }

      const mergedOverrides = {
        ...current.overrides,
        ...(typeof patchObj.overrides === 'object' && patchObj.overrides !== null
          ? (patchObj.overrides as Record<string, string>)
          : {})
      }

      let redoQueue = Array.isArray(patchObj.redo_queue) ? (patchObj.redo_queue as string[]) : [...current.redo_queue]
      if (typeof patchObj.enqueue_redo === 'string' && !redoQueue.includes(patchObj.enqueue_redo)) {
        redoQueue = [patchObj.enqueue_redo, ...redoQueue]
      }
      if (patchObj.shift_redo === true && redoQueue.length > 0) {
        redoQueue = redoQueue.slice(1)
      }

      const history = [...current.history]
      if (typeof patchObj.append_history === 'object' && patchObj.append_history !== null) {
        history.push(TickAuditEntrySchema.parse(patchObj.append_history))
      }

      const externalBlockers = [...current.external_blockers]
      if (typeof patchObj.append_blocker === 'object' && patchObj.append_blocker !== null) {
        const b = patchObj.append_blocker as { step_id: string; recorded_at: string; summary: string }
        externalBlockers.push(b)
      }

      const {
        gmail_threads: _gt,
        overrides: _ov,
        redo_queue: _rq,
        enqueue_redo: _er,
        shift_redo: _sr,
        append_history: _ah,
        append_blocker: _ab,
        resume: resumeFlag,
        ...restPatch
      } = patchObj

      const isPausing = restPatch.stage === 'PAUSED_USER' || restPatch.stage === 'PAUSED_ESCALATION'
      const wasPaused = current.stage === 'PAUSED_USER' || current.stage === 'PAUSED_ESCALATION'
      let stageBeforePause = current.stage_before_pause
      let resolvedStage = (restPatch.stage as typeof current.stage | undefined) ?? current.stage
      let resolvedPauseReason =
        'pause_reason' in restPatch ? (restPatch.pause_reason as string | null) : current.pause_reason

      if (resumeFlag === true) {
        resolvedStage = current.stage_before_pause ?? 'IMPLEMENTING'
        stageBeforePause = null
        resolvedPauseReason = null
      } else if (isPausing && !wasPaused) {
        stageBeforePause = current.stage
      } else if (!isPausing && 'stage' in restPatch) {
        stageBeforePause = null
      }

      const nextState = RunnerStateSchema.parse({
        ...current,
        ...restPatch,
        stage: resolvedStage,
        stage_before_pause: stageBeforePause,
        pause_reason: resolvedPauseReason,
        gmail_threads: mergedThreads,
        overrides: mergedOverrides,
        redo_queue: redoQueue,
        history,
        external_blockers: externalBlockers
      })
      const saved = saveRunnerState(rootDir, nextState)
      console.log(JSON.stringify(saved, null, 2))
      return
    }

    if (command === 'runner:commit') {
      const message = getFlagValue('--message')
      const branch = getFlagValue('--branch') ?? DEFAULT_RUNNER_BRANCH
      const stepId = getFlagValue('--step')
      const unitSlug = getFlagValue('--unit')
      const modeRaw = getFlagValue('--mode') ?? 'implement'
      if (modeRaw !== 'plan' && modeRaw !== 'implement') {
        console.error(`Invalid --mode "${modeRaw}" (expected "plan" or "implement").`)
        process.exit(1)
      }
      if (!message) {
        console.error(
          'Usage: bun run runner:commit --message <msg> [--branch <name>] [--mode plan|implement] [--unit <slug>] [--step P<X>.<YY>]'
        )
        process.exit(1)
      }
      const res = commitCertifiedUnit(rootDir, message, branch, stepId, { mode: modeRaw, unitSlug })
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else if (res.error) {
        console.error(`[COMMIT BLOCKED] ${res.error}`)
      } else if (res.committed) {
        console.log(`[COMMITTED] ${res.sha} on ${res.branch}: ${message}`)
      } else {
        console.log(`[NO-OP] Working tree clean on ${res.branch} (HEAD ${res.sha ?? 'none'})`)
      }
      if (res.error) process.exit(1)
      return
    }

    if (command === 'runner:rollback') {
      const branch = getFlagValue('--branch') ?? DEFAULT_RUNNER_BRANCH
      const res = rollbackFailedUnit(rootDir, branch)
      if (jsonFlag) {
        console.log(JSON.stringify(res, null, 2))
      } else if (res.ok) {
        console.log(`[ROLLED BACK] Reset working tree cleanly to HEAD on ${res.branch}`)
      } else {
        console.error(`[ROLLBACK BLOCKED] ${res.error}`)
      }
      if (!res.ok) process.exit(1)
      return
    }
  }

  if (command === 'extract:methodology') {
    const jsonFlag = args.includes('--json')
    const write = args.includes('--write')
    const dryRun = args.includes('--dry-run')
    const freezeIdx = args.indexOf('--freeze')
    const freezeRaw = freezeIdx >= 0 ? (args[freezeIdx + 1] ?? 'phase0_to_9_baseline') : 'phase0_to_9_baseline'
    const freezeParsed = MethodologyFreezeTagSchema.safeParse(freezeRaw)
    if (!freezeParsed.success) {
      console.error(
        `Invalid --freeze "${freezeRaw}" (expected phase0_to_9_baseline | phase12_initial | phase13_pre_squash_final).`
      )
      process.exit(1)
    }
    const res = await extractMethodologyTelemetry({
      rootDir,
      write,
      dryRun,
      freezeTag: freezeParsed.data
    })
    if (jsonFlag) {
      console.log(JSON.stringify(res, null, 2))
    } else {
      console.log(
        `extract:methodology [${res.freezeTag}] sessions: ${res.existingSessions} existing + ${res.newSessions} new = ${res.totalSessions} total | phaseMetricsWritten=${res.phaseMetricsWritten} | sidecarLS=${res.sidecarLsConnected}`
      )
      console.log(
        `Net Active: ${res.netActiveHours}h | Gross Active: ${res.grossActiveHours}h | Std */2 Idle: ${res.standardized2MinIdleHours}h [${res.standardized2MinIdleMinHours}h, ${res.standardized2MinIdleMaxHours}h] | Std */2 Wall: ${res.standardized2MinWallHours}h`
      )
      console.log(
        `Tick A: ${res.tickACount} (mean ${res.tickAMeanMin}m) | Tick B: ${res.tickBCount} (mean ${res.tickBMeanMin}m) | API Cost Proxy Mid: $${res.apiCostProxyMidUsd}`
      )
    }
    return
  }

  if (command === 'analyze:methodology') {
    const jsonFlag = args.includes('--json')
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const freezeIdx = args.indexOf('--freeze')
    const freezeRaw = freezeIdx >= 0 ? args[freezeIdx + 1] : undefined
    let freezeTag: ReturnType<typeof MethodologyFreezeTagSchema.parse> | undefined
    if (freezeRaw !== undefined) {
      const parsedFreeze = MethodologyFreezeTagSchema.safeParse(freezeRaw)
      if (!parsedFreeze.success) {
        console.error(
          `Invalid --freeze "${freezeRaw}" (expected phase0_to_9_baseline | phase12_initial | phase13_pre_squash_final).`
        )
        process.exit(1)
      }
      freezeTag = parsedFreeze.data
    }
    const report = analyzeMethodology(dbPath, {
      ...(freezeTag ? { freezeTag } : {}),
      opsSnapshotsPath: join(rootDir, 'data/methodology/ops-snapshots.json')
    })
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatMethodologyReport(report))
    return
  }

  if (command === 'synthesis') {
    const jsonFlag = args.includes('--json')
    const ring = readFlagValue(args, '--ring')
    const kind = readFlagValue(args, '--kind')
    const tier = readFlagValue(args, '--tier')
    const regime = readFlagValue(args, '--regime')
    const mechanism = readFlagValue(args, '--mechanism')
    const tauRaw = readFlagValue(args, '--tau')
    let tau: number | undefined
    if (tauRaw !== undefined) {
      const parsed = Number(tauRaw)
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 2) {
        console.error(`Invalid --tau "${tauRaw}". Expected a finite number in (0, 2].`)
        process.exit(1)
      }
      tau = parsed
    }
    if (!existsSync(dbPath)) {
      console.error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
      process.exit(1)
    }
    const report = analyzeSynthesis(dbPath, { ring, kind, tier, regime, mechanism, tau })
    if (jsonFlag) {
      console.log(JSON.stringify(report, null, 2))
      return
    }
    console.log(formatSynthesisReport(report))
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
