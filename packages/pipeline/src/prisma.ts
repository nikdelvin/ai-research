import { execFileSync } from 'node:child_process'
import { type PrismaScreeningLog, PrismaScreeningLogSchema } from '@ai-research/schema'

export const PRISMA_EXCLUSION_REASONS = [
  'out_of_timeframe',
  'below_notability_threshold',
  'derivative_finetune',
  'unverifiable_source',
  'duplicate_checkpoint',
  'insufficient_harness_metadata',
  'schema_validation_failed',
  'unresolved_entity',
  'unmapped_provider_sku',
  'missing_pricing',
  'non_llm_mode',
  'corrupt_upstream_price',
  'variant_or_rolling_alias',
  'dynamic_pricing_sentinel',
  'non_permissive_license'
] as const

export type PrismaExclusionReason = (typeof PRISMA_EXCLUSION_REASONS)[number] | (string & {})

export interface PrismaTrackerOptions {
  readonly sweepId: string
  readonly paperId: PrismaScreeningLog['paper_id']
  readonly databasesQueried: readonly string[]
  readonly searchQueryExact: string
  readonly rootDir?: string
  readonly gitSha?: string
  readonly executedAt?: string
}

export interface PrismaFinalized {
  readonly log: PrismaScreeningLog
  readonly warnings: readonly string[]
}

const FALLBACK_GIT_SHA = 'nogit00'

export const resolveGitSha = (rootDir: string): string => {
  try {
    const out = execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
    return out.length >= 7 ? out : FALLBACK_GIT_SHA
  } catch {
    return FALLBACK_GIT_SHA
  }
}

export const buildPrismaLog = (input: PrismaScreeningLog): PrismaFinalized => {
  const log = PrismaScreeningLogSchema.parse(input)
  const warnings: string[] = []
  const expectedScreened = log.n_identified - log.n_deduplicated
  if (expectedScreened !== log.n_screened) {
    warnings.push(
      `PRISMA funnel mismatch: n_identified (${log.n_identified}) - n_deduplicated (${log.n_deduplicated}) = ${expectedScreened}, but n_screened = ${log.n_screened}`
    )
  }
  const totalExcluded = Object.values(log.n_excluded_by_reason).reduce((acc, n) => acc + n, 0)
  const expectedIncluded = log.n_screened - totalExcluded
  if (expectedIncluded !== log.n_included) {
    warnings.push(
      `PRISMA screening mismatch: n_screened (${log.n_screened}) - total_excluded (${totalExcluded}) = ${expectedIncluded}, but n_included = ${log.n_included}`
    )
  }
  return { log, warnings }
}

/**
 * Stateful PRISMA-AI screening collector emitting Zod-validated `PrismaScreeningLog` records.
 */
export class PrismaTracker {
  private readonly sweepId: string
  private readonly paperId: PrismaScreeningLog['paper_id']
  private readonly databases: Set<string>
  private searchQueryExact: string
  private readonly gitSha: string
  private readonly executedAt: string
  private identified = 0
  private deduplicated = 0
  private screened = 0
  private included = 0
  private readonly excludedByReason: Record<string, number> = {}

  constructor(options: PrismaTrackerOptions) {
    this.sweepId = options.sweepId
    this.paperId = options.paperId
    this.databases = new Set(options.databasesQueried)
    this.searchQueryExact = options.searchQueryExact
    this.gitSha = options.gitSha ?? (options.rootDir ? resolveGitSha(options.rootDir) : FALLBACK_GIT_SHA)
    this.executedAt = options.executedAt ?? new Date().toISOString()
  }

  addDatabase(name: string): void {
    const trimmed = name.trim()
    if (trimmed.length > 0) this.databases.add(trimmed)
  }

  setSearchQuery(query: string): void {
    const trimmed = query.trim()
    if (trimmed.length > 0) this.searchQueryExact = trimmed
  }

  recordIdentified(count = 1): void {
    this.identified += Math.max(0, Math.trunc(count))
  }

  recordDeduplicated(count = 1): void {
    this.deduplicated += Math.max(0, Math.trunc(count))
  }

  recordScreened(count = 1): void {
    this.screened += Math.max(0, Math.trunc(count))
  }

  recordExcluded(reason: PrismaExclusionReason, count = 1): void {
    const n = Math.max(0, Math.trunc(count))
    if (n === 0) return
    this.excludedByReason[reason] = (this.excludedByReason[reason] ?? 0) + n
  }

  recordIncluded(count = 1): void {
    this.included += Math.max(0, Math.trunc(count))
  }

  finalize(): PrismaFinalized {
    const sortedExcluded: Record<string, number> = {}
    for (const key of Object.keys(this.excludedByReason).sort()) {
      const count = this.excludedByReason[key]
      if (count !== undefined && count > 0) {
        sortedExcluded[key] = count
      }
    }
    return buildPrismaLog({
      sweep_id: this.sweepId,
      paper_id: this.paperId,
      executed_at: this.executedAt,
      databases_queried: Array.from(this.databases),
      search_query_exact: this.searchQueryExact,
      n_identified: this.identified,
      n_deduplicated: this.deduplicated,
      n_screened: this.screened,
      n_excluded_by_reason: sortedExcluded,
      n_included: this.included,
      git_sha: this.gitSha
    })
  }
}
