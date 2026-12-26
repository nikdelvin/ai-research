import type {
  FieldTokenStockObservation,
  PrimarySource,
  SociologyIndicator,
  TrainingDataSource
} from '@ai-research/schema'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const SWH_COUNTERS_URL = 'https://archive.softwareheritage.org/api/1/stat/counters/'
export const GITHUB_SEARCH_REPOS_URL = 'https://api.github.com/search/repositories'
export const NPM_REGISTRY_URL = 'https://replicate.npmjs.com/'
export const CRATES_SUMMARY_URL = 'https://crates.io/api/v1/summary'
export const SWH_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

/**
 * BigCode / The Stack v2 empirical effective code-token yields per raw deduplicated SWH blob
 * (accounting for ~80-85% binaries, minified bundles, lockfiles, and non-code assets in SWH).
 */
export const SWH_EFFECTIVE_TOKENS_PER_BLOB_LOW = 50
export const SWH_EFFECTIVE_TOKENS_PER_BLOB_MID = 150
export const SWH_EFFECTIVE_TOKENS_PER_BLOB_HIGH = 310

/** Calibrated non-binary public code token yields per GitHub public repository (low / mid / high). */
export const GITHUB_TOKENS_PER_PUBLIC_REPO_LOW = 3_500
export const GITHUB_TOKENS_PER_PUBLIC_REPO_MID = 13_000
export const GITHUB_TOKENS_PER_PUBLIC_REPO_HIGH = 39_000

export const GITHUB_DEFAULT_ANNUAL_YEARS: readonly number[] = [
  2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026
]

export interface SwhCountersPayload {
  readonly content?: number
  readonly directory?: number
  readonly origin?: number
  readonly origin_visit?: number
  readonly person?: number
  readonly release?: number
  readonly revision?: number
  readonly skipped_content?: number
  readonly snapshot?: number
}

interface GitHubSearchResponse {
  readonly total_count?: number
  readonly incomplete_results?: boolean
}

interface NpmRegistryResponse {
  readonly doc_count?: number
}

interface CratesSummaryResponse {
  readonly num_crates?: number
  readonly num_downloads?: number
}

const nonNegInt = (val: unknown): number =>
  typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.round(val) : 0

const GITHUB_QUARTER_RANGES: readonly { readonly suffix: string; readonly start: string; readonly end: string }[] = [
  { suffix: 'q1', start: '01-01', end: '03-31' },
  { suffix: 'q2', start: '04-01', end: '06-30' },
  { suffix: 'q3', start: '07-01', end: '09-30' },
  { suffix: 'q4', start: '10-01', end: '12-31' }
]

export interface SoftwareHeritageAdapterOptions {
  readonly swhCountersUrl?: string
  readonly githubSearchUrl?: string
  readonly npmRegistryUrl?: string
  readonly cratesSummaryUrl?: string
  readonly githubAnnualYears?: readonly number[]
  readonly idPrefix?: string
}

export const createSoftwareHeritageAdapter = (options: SoftwareHeritageAdapterOptions = {}): SyncAdapter => {
  const swhCountersUrl = options.swhCountersUrl ?? SWH_COUNTERS_URL
  const githubSearchUrl = options.githubSearchUrl ?? GITHUB_SEARCH_REPOS_URL
  const npmRegistryUrl = options.npmRegistryUrl ?? NPM_REGISTRY_URL
  const cratesSummaryUrl = options.cratesSummaryUrl ?? CRATES_SUMMARY_URL
  const githubAnnualYears = options.githubAnnualYears ?? GITHUB_DEFAULT_ANNUAL_YEARS
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'software-heritage',
    providerId: 'software-heritage',
    description:
      'Software Heritage Merkle-DAG Counters + GitHub 2017–2026 Public Repo Velocity + npm/crates.io Registry Scale',
    ring: '1B',
    paperId: 'paper_2',
    optionalEnvVars: ['GITHUB_TOKEN'],
    run: async (ctx: SyncContext) => {
      const baseHeaders = { 'User-Agent': SWH_USER_AGENT }
      const ghToken = ctx.env.GITHUB_TOKEN?.trim()
      const ghHeaders: Record<string, string> = {
        'User-Agent': SWH_USER_AGENT,
        Accept: 'application/vnd.github+json',
        ...(ghToken ? { Authorization: `Bearer ${ghToken}` } : {})
      }

      // 1. Live Software Heritage counters + npm & crates.io registries
      const [swhRes, npmRes, cratesRes] = await Promise.all([
        ctx.http.fetch({
          providerId: 'software-heritage',
          url: swhCountersUrl,
          slug: 'swh-stat-counters',
          extension: 'json',
          headers: baseHeaders,
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'software-heritage',
          url: npmRegistryUrl,
          slug: 'npm-registry-info',
          extension: 'json',
          headers: baseHeaders,
          signal: ctx.signal
        }),
        ctx.http.fetch({
          providerId: 'software-heritage',
          url: cratesSummaryUrl,
          slug: 'crates-io-summary',
          extension: 'json',
          headers: baseHeaders,
          signal: ctx.signal
        })
      ])

      const capturedAt = swhRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const swh = swhRes.json<SwhCountersPayload>()
      const swhBlobs = nonNegInt(swh.content)
      const swhOrigins = nonNegInt(swh.origin)
      const swhRevisions = nonNegInt(swh.revision)
      const npmPackages = nonNegInt(npmRes.json<NpmRegistryResponse>().doc_count)
      const cratesCount = nonNegInt(cratesRes.json<CratesSummaryResponse>().num_crates)

      // 2. GitHub total public repos + 2017-2026 annual creation velocity (sequential 6.5s pacing via github-search)
      // Whenever GitHub Search returns `incomplete_results: true` (Elasticsearch shard timeout on >45M matches),
      // partition the year into mutually exclusive quarters and reconstruct the exact all-time sum via `created:<startYear-01-01`.
      const ghTotalRes = await ctx.http.fetch({
        providerId: 'github-search',
        url: `${githubSearchUrl}?q=${encodeURIComponent('is:public')}&per_page=1`,
        slug: 'github-public-repos-total',
        extension: 'json',
        headers: ghHeaders,
        signal: ctx.signal
      })
      const ghTotalPayload = ghTotalRes.json<GitHubSearchResponse>()
      const ghRawPublicTotal = nonNegInt(ghTotalPayload.total_count)

      const ghAnnualCounts: { readonly year: number; readonly count: number }[] = []
      for (const yr of githubAnnualYears) {
        const res = await ctx.http.fetch({
          providerId: 'github-search',
          url: `${githubSearchUrl}?q=${encodeURIComponent(`created:${yr}-01-01..${yr}-12-31`)}&per_page=1`,
          slug: `github-repos-created-${yr}`,
          extension: 'json',
          headers: ghHeaders,
          signal: ctx.signal
        })
        const payload = res.json<GitHubSearchResponse>()
        let count = nonNegInt(payload.total_count)
        if (payload.incomplete_results === true) {
          let quarterSum = 0
          for (const q of GITHUB_QUARTER_RANGES) {
            const qRes = await ctx.http.fetch({
              providerId: 'github-search',
              url: `${githubSearchUrl}?q=${encodeURIComponent(`created:${yr}-${q.start}..${yr}-${q.end}`)}&per_page=1`,
              slug: `github-repos-created-${yr}-${q.suffix}`,
              extension: 'json',
              headers: ghHeaders,
              signal: ctx.signal
            })
            quarterSum += nonNegInt(qRes.json<GitHubSearchResponse>().total_count)
          }
          count = Math.max(count, quarterSum)
        }
        ghAnnualCounts.push({ year: yr, count })
      }

      let ghPublicTotal = ghRawPublicTotal
      const firstAnnualYear = githubAnnualYears[0]
      if (ghTotalPayload.incomplete_results === true && firstAnnualYear !== undefined) {
        const preRes = await ctx.http.fetch({
          providerId: 'github-search',
          url: `${githubSearchUrl}?q=${encodeURIComponent(`created:<${firstAnnualYear}-01-01`)}&per_page=1`,
          slug: `github-repos-created-pre-${firstAnnualYear}`,
          extension: 'json',
          headers: ghHeaders,
          signal: ctx.signal
        })
        const preCount = nonNegInt(preRes.json<GitHubSearchResponse>().total_count)
        const exactSum = preCount + ghAnnualCounts.reduce((acc, r) => acc + r.count, 0)
        ghPublicTotal = Math.max(ghRawPublicTotal, exactSum)
      }

      const swhSourceId = `${idPrefix}src-software-heritage-counters-${observedAt.slice(0, 4)}`
      const ghSourceId = `${idPrefix}src-github-public-scale-${observedAt.slice(0, 4)}`

      const sources: PrimarySource[] = [
        {
          source_id: swhSourceId,
          source_kind: 'dataset',
          title: `Software Heritage Merkle-DAG Archive Counters & Package Registries Snapshot (${observedAt})`,
          authors_or_org: 'Software Heritage (Inria / UNESCO), npm, crates.io',
          published_at: observedAt,
          captured_at: capturedAt,
          canonical_url: swhCountersUrl,
          wayback_url: null,
          license_spdx: 'Open-Archive-Stats',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(
            `swh::${observedAt}::blobs=${swhBlobs}:origins=${swhOrigins}:rev=${swhRevisions}:npm=${npmPackages}:crates=${cratesCount}`
          ),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: ghSourceId,
          source_kind: 'dataset',
          title: `GitHub Public Repository Scale & 2017–2026 Annual Creation Velocity (${observedAt})`,
          authors_or_org: 'GitHub Public Search API',
          published_at: observedAt,
          captured_at: capturedAt,
          canonical_url: 'https://github.com/about',
          wayback_url: null,
          license_spdx: 'Public-API-Metadata',
          storage_mode: 'metadata_only',
          content_sha256: sha256Hex(
            `github::${observedAt}::total=${ghPublicTotal}::${ghAnnualCounts.map((r) => `${r.year}:${r.count}`).join('|')}`
          ),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // 3. Emit calibrated code token-stock observations
      const swhTokLow = swhBlobs * SWH_EFFECTIVE_TOKENS_PER_BLOB_LOW
      const swhTokMid = swhBlobs * SWH_EFFECTIVE_TOKENS_PER_BLOB_MID
      const swhTokHigh = swhBlobs * SWH_EFFECTIVE_TOKENS_PER_BLOB_HIGH

      const ghTokLow = ghPublicTotal * GITHUB_TOKENS_PER_PUBLIC_REPO_LOW
      const ghTokMid = ghPublicTotal * GITHUB_TOKENS_PER_PUBLIC_REPO_MID
      const ghTokHigh = ghPublicTotal * GITHUB_TOKENS_PER_PUBLIC_REPO_HIGH

      const tokenStockRows: FieldTokenStockObservation[] = [
        {
          obs_id: `${idPrefix}fts-software-heritage-software-engineering-open-permissive-exact-dedup-${observedAt}`,
          field_id: 'field/software-engineering',
          source_id: 'src/software-heritage',
          observed_at: observedAt,
          access_bucket: 'open_permissive',
          dedup_state: 'exact_dedup',
          doc_count: swhBlobs,
          avg_tokens_per_doc_prior: SWH_EFFECTIVE_TOKENS_PER_BLOB_MID,
          tokens_low: swhTokLow,
          tokens_mid: swhTokMid,
          tokens_high: swhTokHigh,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: swhSourceId
        },
        {
          obs_id: `${idPrefix}fts-github-software-engineering-public-web-scraped-raw-${observedAt}`,
          field_id: 'field/software-engineering',
          source_id: 'src/github',
          observed_at: observedAt,
          access_bucket: 'public_web_scraped',
          dedup_state: 'raw',
          doc_count: ghPublicTotal,
          avg_tokens_per_doc_prior: GITHUB_TOKENS_PER_PUBLIC_REPO_MID,
          tokens_low: ghTokLow,
          tokens_mid: ghTokMid,
          tokens_high: ghTokHigh,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: ghSourceId
        }
      ]

      // 4. Emit GitHub 2017-2026 annual public repository creation velocity into `sociology_indicators`
      const sociologyRows: SociologyIndicator[] = ghAnnualCounts.map((r) => ({
        record_id: `${idPrefix}soc-github-public-repos-created-${r.year}`,
        country_iso2: 'GLOBAL',
        period: String(r.year),
        segment: 'github',
        metric_name: 'public_code_repos_created',
        value: r.count,
        unit: 'repos_per_year',
        source_id: ghSourceId
      }))

      // 5. Refresh `src/software-heritage` & `src/github` in `training_sources`
      const existingById = new Map<string, TrainingDataSource>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'training_sources')) {
        if (typeof row.id === 'string') existingById.set(row.id, row as unknown as TrainingDataSource)
      }
      const updatedTrainingSources: TrainingDataSource[] = []
      const prevSwh = existingById.get('src/software-heritage')
      if (prevSwh) {
        updatedTrainingSources.push({
          ...prevSwh,
          doc_count_est: swhBlobs,
          tokens_low: swhTokLow,
          tokens_mid: swhTokMid,
          tokens_high: swhTokHigh
        })
      }
      const prevGh = existingById.get('src/github')
      if (prevGh) {
        updatedTrainingSources.push({
          ...prevGh,
          doc_count_est: ghPublicTotal,
          tokens_low: ghTokLow,
          tokens_mid: ghTokMid,
          tokens_high: ghTokHigh
        })
      }

      const totalIncluded = tokenStockRows.length + sociologyRows.length
      ctx.prisma.recordIdentified(totalIncluded)
      ctx.prisma.recordScreened(totalIncluded)
      ctx.prisma.recordIncluded(totalIncluded)

      return {
        tables: {
          sources,
          field_token_stock: tokenStockRows,
          sociology_indicators: sociologyRows,
          ...(updatedTrainingSources.length > 0 ? { training_sources: updatedTrainingSources } : {})
        },
        databasesQueried: ['software-heritage', 'github-search', 'npm', 'crates-io'],
        searchQueryExact: `archive.softwareheritage.org/api/1/stat/counters/ + api.github.com/search/repositories (is:public & annual ${githubAnnualYears[0] ?? 2017}-${githubAnnualYears[githubAnnualYears.length - 1] ?? 2026}) + npm + crates.io`
      }
    }
  }
}

export const softwareHeritageAdapter: SyncAdapter = createSoftwareHeritageAdapter()
