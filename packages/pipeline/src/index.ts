import type { DatasetTableName, PrismaScreeningLog, RingCode } from '@ai-research/schema'
import { aiMicroSaaSOversupplyAdapter } from './adapters/ai-micro-saas-oversupply.ts'
import { arcPrizeAdapter } from './adapters/arc-prize.ts'
import { artificialAnalysisAdapter } from './adapters/artificial-analysis.ts'
import { arxivAdapter } from './adapters/arxiv.ts'
import { bibliographicMetaAdapter } from './adapters/bibliographic-meta.ts'
import { browsergymAdapter } from './adapters/browsergym.ts'
import { buildVsBuyMoatsAdapter } from './adapters/build-vs-buy-moats.ts'
import { cloudflareRadarAdapter } from './adapters/cloudflare-radar.ts'
import { cognitionBandwidthAdapter } from './adapters/cognition-bandwidth.ts'
import { cognitionForecastsAdapter } from './adapters/cognition-forecasts.ts'
import { cognitionGenomicRecyclingAdapter } from './adapters/cognition-genomic-recycling.ts'
import { cognitionMoravecTheoryAdapter } from './adapters/cognition-moravec-theory.ts'
import { cognitionProstheticsAdapter } from './adapters/cognition-prosthetics.ts'
import { cognitionSubsystemsAdapter } from './adapters/cognition-subsystems.ts'
import { commonCrawlAdapter } from './adapters/common-crawl.ts'
import { coreProvidersAdapter } from './adapters/core-providers.ts'
import { dataProvenanceAdapter } from './adapters/data-provenance.ts'
import { embodiedVlaAdapter } from './adapters/embodied-vla.ts'
import { energyGridAdapter } from './adapters/energy-grid.ts'
import { epochBenchmarksAdapter } from './adapters/epoch-benchmarks.ts'
import { epochChipsalesAdapter } from './adapters/epoch-chipsales.ts'
import { epochDatacentersAdapter } from './adapters/epoch-datacenters.ts'
import { epochModelsAdapter } from './adapters/epoch-models.ts'
import { equityCyclesAdapter } from './adapters/equity-cycles.ts'
import { evalevalEeeAdapter } from './adapters/evaleval-eee.ts'
import { evolutionaryAccountabilityAuditAdapter } from './adapters/evolutionary-accountability-audit.ts'
import { evolutionaryEquilibriaLedgerAdapter } from './adapters/evolutionary-equilibria-ledger.ts'
import { evolutionaryForecastsAdapter } from './adapters/evolutionary-forecasts.ts'
import { evolutionaryNeuromodulationAdapter } from './adapters/evolutionary-neuromodulation.ts'
import { evolutionaryNicheFrameworkAdapter } from './adapters/evolutionary-niche-framework.ts'
import { evolutionaryReplicatorTheoryAdapter } from './adapters/evolutionary-replicator-theory.ts'
import { fredBlsAdapter } from './adapters/fred-bls.ts'
import { frontierSuitesAdapter } from './adapters/frontier-suites.ts'
import { gpuSpotPricesAdapter } from './adapters/gpu-spot-prices.ts'
import { hfCardsAdapter } from './adapters/hf-cards.ts'
import { hfOpenLlmAdapter } from './adapters/hf-open-llm.ts'
import { jstMaddisonImfAdapter } from './adapters/jst-maddison-imf.ts'
import { laborUnemploymentAdapter } from './adapters/labor-unemployment.ts'
import { litellmHistoryAdapter } from './adapters/litellm-history.ts'
import { lmarenaAdapter } from './adapters/lmarena.ts'
import { localFirstSovereignResurgenceAdapter } from './adapters/local-first-sovereign-resurgence.ts'
import { metascienceMineralsAdapter } from './adapters/metascience-minerals.ts'
import { metrAdapter } from './adapters/metr.ts'
import { modelCardsAdapter } from './adapters/model-cards.ts'
import { modelEnrichmentAdapter } from './adapters/model-enrichment.ts'
import { modelsDevAdapter } from './adapters/models-dev.ts'
import { onetOewsAdapter } from './adapters/onet-oews.ts'
import { openCorporaCardsAdapter } from './adapters/open-corpora-cards.ts'
import { openAlexAdapter } from './adapters/openalex.ts'
import { openRouterAdapter } from './adapters/openrouter.ts'
import { osworldAdapter } from './adapters/osworld.ts'
import { paperEvalsAdapter } from './adapters/paper-evals.ts'
import { phase4CardsAdapter } from './adapters/phase4-cards.ts'
import { phase5CardsAdapter } from './adapters/phase5-cards.ts'
import { phase6CardsAdapter } from './adapters/phase6-cards.ts'
import { phase7CardsAdapter } from './adapters/phase7-cards.ts'
import { phase8CardsAdapter } from './adapters/phase8-cards.ts'
import { phase9CardsAdapter } from './adapters/phase9-cards.ts'
import { phase10CardsAdapter } from './adapters/phase10-cards.ts'
import { phase11CardsAdapter } from './adapters/phase11-cards.ts'
import { platformTimingFrameworkAdapter } from './adapters/platform-timing-framework.ts'
import { postAiArchetypesAdapter } from './adapters/post-ai-archetypes.ts'
import { ring1bCardsAdapter } from './adapters/ring1b-cards.ts'
import { roboticsDeploymentsAdapter } from './adapters/robotics-deployments.ts'
import { roboticsEconometricsAdapter } from './adapters/robotics-econometrics.ts'
import { roboticsSpofClaimsAdapter } from './adapters/robotics-spof-claims.ts'
import { roboticsTcoAdapter } from './adapters/robotics-tco.ts'
import { saasBenchmarksPivotsAdapter } from './adapters/saas-benchmarks-pivots.ts'
import { saasEdgarPanelAdapter } from './adapters/saas-edgar-panel.ts'
import { saasEquilibriumMethodologyAdapter } from './adapters/saas-equilibrium-methodology.ts'
import { scolaryAdapter } from './adapters/scolary.ts'
import { screenspotProAdapter } from './adapters/screenspot-pro.ts'
import { secEdgarAdapter } from './adapters/sec-edgar.ts'
import { sipriDefenseAdapter } from './adapters/sipri-defense.ts'
import { softwareCensusEcosystemsAdapter } from './adapters/software-census-ecosystems.ts'
import { softwareCensusPrewebAdapter } from './adapters/software-census-preweb.ts'
import { softwareCohortDesktopAdapter } from './adapters/software-cohort-desktop.ts'
import { softwareCohortGamesOssAdapter } from './adapters/software-cohort-games-oss.ts'
import { softwareCohortWebAiAdapter } from './adapters/software-cohort-web-ai.ts'
import { softwareHeritageAdapter } from './adapters/software-heritage.ts'
import { softwareLongevityLawsAdapter } from './adapters/software-longevity-laws.ts'
import { softwareMonetizationForensicsAdapter } from './adapters/software-monetization-forensics.ts'
import { softwareOwnershipRevocationAdapter } from './adapters/software-ownership-revocation.ts'
import { softwareReleaseCyclesAdapter } from './adapters/software-release-cycles.ts'
import { softwareSaasForecastsAdapter } from './adapters/software-saas-forecasts.ts'
import { softwareSurvivalMethodologyAdapter } from './adapters/software-survival-methodology.ts'
import { stackExchangeAdapter } from './adapters/stack-exchange.ts'
import { stanfordHelmAdapter } from './adapters/stanford-helm.ts'
import { swebenchAdapter } from './adapters/swebench.ts'
import { terminalBenchAdapter } from './adapters/terminal-bench.ts'
import { unOecdAdapter } from './adapters/un-oecd.ts'
import { AliasResolver } from './alias-resolver.ts'
import { type CacheMode, HttpCacheClient, type HttpCacheClientOptions, sanitizeSlug } from './http-cache.ts'
import { PrismaTracker, resolveGitSha } from './prisma.ts'
import { RateLimiter } from './rate-limiter.ts'
import {
  preserveCanonicalSourceEnrichments,
  type StagedFileArtifact,
  type StageRunResult,
  stageRun
} from './staging.ts'

export interface SyncContext {
  readonly rootDir: string
  readonly runId: string
  readonly http: HttpCacheClient
  readonly rateLimiter: RateLimiter
  readonly aliases: AliasResolver
  readonly prisma: PrismaTracker
  readonly env: Readonly<Record<string, string | undefined>>
  readonly signal?: AbortSignal
  readonly mode?: CacheMode
  readonly now?: Date
}

export interface AdapterRunOutput {
  readonly tables: Partial<Readonly<Record<DatasetTableName, readonly unknown[]>>>
  readonly stagedFiles?: readonly StagedFileArtifact[]
  readonly searchQueryExact?: string
  readonly databasesQueried?: readonly string[]
}

export interface SyncAdapter {
  readonly id: string
  readonly providerId: string
  readonly description: string
  readonly ring: RingCode
  readonly paperId: PrismaScreeningLog['paper_id']
  readonly requiredEnvVars?: readonly string[]
  readonly optionalEnvVars?: readonly string[]
  readonly run: (ctx: SyncContext) => Promise<AdapterRunOutput>
}

export interface RunAdapterOptions {
  readonly rootDir: string
  readonly mode?: CacheMode
  readonly dryRun?: boolean
  readonly runId?: string
  readonly stagingBaseDir?: string
  readonly cacheDir?: string
  readonly env?: Readonly<Record<string, string | undefined>>
  readonly fetchFn?: HttpCacheClientOptions['fetchFn']
  readonly nowFn?: () => Date
  readonly sleepFn?: HttpCacheClientOptions['sleepFn']
  readonly signal?: AbortSignal
}

export type SyncRunResult =
  | {
      readonly status: 'skipped_missing_env'
      readonly adapterId: string
      readonly providerId: string
      readonly missingEnvVars: readonly string[]
    }
  | {
      readonly status: 'completed'
      readonly adapterId: string
      readonly providerId: string
      readonly runId: string
      readonly staged: StageRunResult
    }

export interface AdapterListing {
  readonly id: string
  readonly providerId: string
  readonly ring: SyncAdapter['ring']
  readonly description: string
  readonly ready: boolean
  readonly missingEnvVars: readonly string[]
}

/**
 * Canonical registry of production sync adapters (populated across P2.02 - P11.09).
 */
export const ADAPTER_REGISTRY: readonly SyncAdapter[] = [
  epochModelsAdapter,
  epochBenchmarksAdapter,
  openRouterAdapter,
  modelsDevAdapter,
  litellmHistoryAdapter,
  lmarenaAdapter,
  swebenchAdapter,
  terminalBenchAdapter,
  arcPrizeAdapter,
  osworldAdapter,
  browsergymAdapter,
  screenspotProAdapter,
  metrAdapter,
  evalevalEeeAdapter,
  frontierSuitesAdapter,
  hfCardsAdapter,
  arxivAdapter,
  modelCardsAdapter,
  modelEnrichmentAdapter,
  hfOpenLlmAdapter,
  stanfordHelmAdapter,
  paperEvalsAdapter,
  openAlexAdapter,
  coreProvidersAdapter,
  scolaryAdapter,
  softwareHeritageAdapter,
  stackExchangeAdapter,
  commonCrawlAdapter,
  dataProvenanceAdapter,
  cloudflareRadarAdapter,
  openCorporaCardsAdapter,
  bibliographicMetaAdapter,
  artificialAnalysisAdapter,
  ring1bCardsAdapter,
  phase4CardsAdapter,
  epochDatacentersAdapter,
  epochChipsalesAdapter,
  secEdgarAdapter,
  equityCyclesAdapter,
  gpuSpotPricesAdapter,
  energyGridAdapter,
  fredBlsAdapter,
  roboticsDeploymentsAdapter,
  embodiedVlaAdapter,
  roboticsSpofClaimsAdapter,
  laborUnemploymentAdapter,
  onetOewsAdapter,
  roboticsEconometricsAdapter,
  roboticsTcoAdapter,
  phase5CardsAdapter,
  phase6CardsAdapter,
  phase7CardsAdapter,
  phase8CardsAdapter,
  phase9CardsAdapter,
  phase10CardsAdapter,
  phase11CardsAdapter,
  jstMaddisonImfAdapter,
  unOecdAdapter,
  sipriDefenseAdapter,
  metascienceMineralsAdapter,
  cognitionSubsystemsAdapter,
  cognitionBandwidthAdapter,
  cognitionGenomicRecyclingAdapter,
  cognitionProstheticsAdapter,
  cognitionMoravecTheoryAdapter,
  cognitionForecastsAdapter,
  evolutionaryNeuromodulationAdapter,
  evolutionaryNicheFrameworkAdapter,
  evolutionaryEquilibriaLedgerAdapter,
  evolutionaryAccountabilityAuditAdapter,
  evolutionaryReplicatorTheoryAdapter,
  evolutionaryForecastsAdapter,
  softwareCensusPrewebAdapter,
  softwareCensusEcosystemsAdapter,
  softwareCohortDesktopAdapter,
  softwareCohortWebAiAdapter,
  softwareCohortGamesOssAdapter,
  softwareMonetizationForensicsAdapter,
  softwareOwnershipRevocationAdapter,
  softwareReleaseCyclesAdapter,
  softwareSurvivalMethodologyAdapter,
  softwareLongevityLawsAdapter,
  saasEdgarPanelAdapter,
  saasBenchmarksPivotsAdapter,
  aiMicroSaaSOversupplyAdapter,
  buildVsBuyMoatsAdapter,
  localFirstSovereignResurgenceAdapter,
  postAiArchetypesAdapter,
  platformTimingFrameworkAdapter,
  saasEquilibriumMethodologyAdapter,
  softwareSaasForecastsAdapter
]

export const getAdapterById = (id: string): SyncAdapter | undefined => ADAPTER_REGISTRY.find((a) => a.id === id)

export const listAdapters = (env: Readonly<Record<string, string | undefined>> = process.env): AdapterListing[] =>
  ADAPTER_REGISTRY.map((adapter) => {
    const missing = (adapter.requiredEnvVars ?? []).filter((name) => {
      const val = env[name]
      return !val || val.trim().length === 0
    })
    return {
      id: adapter.id,
      providerId: adapter.providerId,
      ring: adapter.ring,
      description: adapter.description,
      ready: missing.length === 0,
      missingEnvVars: missing
    }
  })

export const formatRunId = (adapterId: string, now: Date = new Date()): string => {
  const iso = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')
  return `${iso}_${sanitizeSlug(adapterId)}`
}

export const runAdapter = async (adapter: SyncAdapter, options: RunAdapterOptions): Promise<SyncRunResult> => {
  const env = options.env ?? process.env
  const missingEnvVars = (adapter.requiredEnvVars ?? []).filter((name) => {
    const val = env[name]
    return !val || val.trim().length === 0
  })

  if (missingEnvVars.length > 0) {
    return {
      status: 'skipped_missing_env',
      adapterId: adapter.id,
      providerId: adapter.providerId,
      missingEnvVars
    }
  }

  const nowFn = options.nowFn ?? (() => new Date())
  const startedAt = nowFn()
  const runId = options.runId ?? formatRunId(adapter.id, startedAt)
  const sweepId = sanitizeSlug(`sweep-${runId}`, 80)

  const rateLimiter = new RateLimiter({
    nowFn: () => nowFn().getTime(),
    sleepFn: options.sleepFn
  })
  const http = new HttpCacheClient({
    rootDir: options.rootDir,
    cacheDir: options.cacheDir,
    defaultMode: options.mode ?? 'cache-first-today',
    rateLimiter,
    fetchFn: options.fetchFn,
    nowFn,
    sleepFn: options.sleepFn,
    env
  })
  const aliases = AliasResolver.fromRootDir(options.rootDir)
  const prisma = new PrismaTracker({
    sweepId,
    paperId: adapter.paperId,
    databasesQueried: [adapter.providerId],
    searchQueryExact: `adapter:${adapter.id}`,
    gitSha: resolveGitSha(options.rootDir),
    executedAt: startedAt.toISOString()
  })

  const output = await adapter.run({
    rootDir: options.rootDir,
    runId,
    http,
    rateLimiter,
    aliases,
    prisma,
    env,
    signal: options.signal,
    mode: options.mode ?? 'cache-first-today',
    now: startedAt
  })

  if (output.databasesQueried) {
    for (const db of output.databasesQueried) prisma.addDatabase(db)
  }
  if (output.searchQueryExact) {
    prisma.setSearchQuery(output.searchQueryExact)
  }

  const SOURCE_ENRICHMENT_ADAPTERS = new Set([
    'ring1b-cards',
    'phase4-cards',
    'phase5-cards',
    'phase6-cards',
    'phase7-cards',
    'phase8-cards',
    'phase9-cards',
    'phase10-cards',
    'phase11-cards',
    'model-cards',
    'hf-cards',
    'arxiv'
  ])
  const normalizedTables =
    output.tables.sources && !SOURCE_ENRICHMENT_ADAPTERS.has(adapter.id)
      ? {
          ...output.tables,
          sources: preserveCanonicalSourceEnrichments(options.rootDir, output.tables.sources)
        }
      : output.tables

  const finalizedPrisma = prisma.finalize()
  const staged = stageRun({
    rootDir: options.rootDir,
    runId,
    adapterId: adapter.id,
    providerId: adapter.providerId,
    tables: normalizedTables,
    stagedFiles: output.stagedFiles,
    prismaLog: finalizedPrisma.log,
    prismaWarnings: finalizedPrisma.warnings,
    cacheArtifacts: http.getRecordedArtifacts(),
    unresolvedAliases: aliases.getUnresolved(),
    dryRun: options.dryRun,
    createdAt: startedAt.toISOString(),
    stagingBaseDir: options.stagingBaseDir
  })

  return {
    status: 'completed',
    adapterId: adapter.id,
    providerId: adapter.providerId,
    runId,
    staged
  }
}

export * from './adapters/ai-micro-saas-oversupply.ts'
export * from './adapters/arc-prize.ts'
export * from './adapters/artificial-analysis.ts'
export * from './adapters/arxiv.ts'
export * from './adapters/bibliographic-meta.ts'
export * from './adapters/browsergym.ts'
export * from './adapters/build-vs-buy-moats.ts'
export * from './adapters/cloudflare-radar.ts'
export * from './adapters/cognition-bandwidth.ts'
export * from './adapters/cognition-forecasts.ts'
export * from './adapters/cognition-genomic-recycling.ts'
export * from './adapters/cognition-moravec-theory.ts'
export * from './adapters/cognition-prosthetics.ts'
export * from './adapters/cognition-subsystems.ts'
export * from './adapters/common-crawl.ts'
export * from './adapters/core-providers.ts'
export * from './adapters/data-provenance.ts'
export * from './adapters/embodied-vla.ts'
export * from './adapters/energy-grid.ts'
export * from './adapters/enrichment-registry.ts'
export * from './adapters/epoch-benchmarks.ts'
export * from './adapters/epoch-chipsales.ts'
export * from './adapters/epoch-datacenters.ts'
export * from './adapters/epoch-models.ts'
export * from './adapters/equity-cycles.ts'
export * from './adapters/evaleval-eee.ts'
export * from './adapters/evolutionary-accountability-audit.ts'
export * from './adapters/evolutionary-equilibria-ledger.ts'
export * from './adapters/evolutionary-neuromodulation.ts'
export * from './adapters/evolutionary-niche-framework.ts'
export * from './adapters/evolutionary-replicator-theory.ts'
export * from './adapters/fred-bls.ts'
export * from './adapters/frontier-suites.ts'
export * from './adapters/gpu-spot-prices.ts'
export * from './adapters/hf-cards.ts'
export * from './adapters/hf-discovery.ts'
export * from './adapters/hf-open-llm.ts'
export * from './adapters/jst-maddison-imf.ts'
export * from './adapters/labor-unemployment.ts'
export * from './adapters/litellm-history.ts'
export * from './adapters/lmarena.ts'
export * from './adapters/local-first-sovereign-resurgence.ts'
export * from './adapters/metascience-minerals.ts'
export * from './adapters/metr.ts'
export * from './adapters/model-cards.ts'
export * from './adapters/model-enrichment.ts'
export * from './adapters/models-dev.ts'
export * from './adapters/onet-oews.ts'
export * from './adapters/open-corpora-cards.ts'
export * from './adapters/openalex.ts'
export * from './adapters/openrouter.ts'
export * from './adapters/osworld.ts'
export * from './adapters/paper-evals.ts'
export * from './adapters/phase4-cards.ts'
export * from './adapters/phase5-cards.ts'
export * from './adapters/phase6-cards.ts'
export * from './adapters/phase7-cards.ts'
export * from './adapters/phase8-cards.ts'
export * from './adapters/phase9-cards.ts'
export * from './adapters/phase10-cards.ts'
export * from './adapters/phase11-cards.ts'
export * from './adapters/platform-timing-framework.ts'
export * from './adapters/post-ai-archetypes.ts'
export * from './adapters/ring1b-cards.ts'
export * from './adapters/robotics-deployments.ts'
export * from './adapters/robotics-econometrics.ts'
export * from './adapters/robotics-spof-claims.ts'
export * from './adapters/robotics-tco.ts'
export * from './adapters/saas-benchmarks-pivots.ts'
export * from './adapters/saas-edgar-panel.ts'
export * from './adapters/saas-equilibrium-methodology.ts'
export * from './adapters/scolary.ts'
export * from './adapters/screenspot-pro.ts'
export * from './adapters/sec-edgar.ts'
export * from './adapters/sipri-defense.ts'
export * from './adapters/software-census-ecosystems.ts'
export * from './adapters/software-census-preweb.ts'
export * from './adapters/software-cohort-desktop.ts'
export * from './adapters/software-cohort-games-oss.ts'
export * from './adapters/software-cohort-web-ai.ts'
export * from './adapters/software-heritage.ts'
export * from './adapters/software-longevity-laws.ts'
export * from './adapters/software-monetization-forensics.ts'
export * from './adapters/software-ownership-revocation.ts'
export * from './adapters/software-release-cycles.ts'
export * from './adapters/software-saas-forecasts.ts'
export * from './adapters/software-survival-methodology.ts'
export * from './adapters/stack-exchange.ts'
export * from './adapters/stanford-helm.ts'
export * from './adapters/swebench.ts'
export * from './adapters/terminal-bench.ts'
export * from './adapters/un-oecd.ts'
export * from './alias-resolver.ts'
export * from './csv.ts'
export * from './extractors/llm-staging.ts'
export * from './http-cache.ts'
export * from './methodology-telemetry.ts'
export * from './prisma.ts'
export * from './rate-limiter.ts'
export * from './staging.ts'
export * from './xlsx.ts'
export * from './zip.ts'
