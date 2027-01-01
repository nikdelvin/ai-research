import type {
  CommonCrawlCrawlStat,
  FieldTokenStockObservation,
  PrimarySource,
  SociologyIndicator,
  TrainingDataSource
} from '@ai-research/schema'
import { parseCsvObjects } from '../csv.ts'
import { sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const CC_COLLINFO_URL = 'https://index.commoncrawl.org/collinfo.json'
export const CC_STATS_RAW_BASE_URL = 'https://raw.githubusercontent.com/commoncrawl/cc-crawl-statistics/master'
export const CC_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

/** Pre-ChatGPT clean-room cutoff (excludes crawls starting on/after 2022-11-01; last clean crawl is CC-MAIN-2022-40). */
export const CC_CLEANROOM_CUTOFF_DATE = '2022-11-01'

/** Calibrated extracted text tokens per exact-dedup unique content digest (accounting for HTML/nav boilerplate strip). */
export const CC_EXACT_DEDUP_TOKENS_PER_DIGEST_LOW = 200
export const CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID = 500
export const CC_EXACT_DEDUP_TOKENS_PER_DIGEST_HIGH = 1_000

/** FineWeb / DCLM-calibrated multilingual training-ready tokens per cumulative unique URL. */
export const CC_QUALITY_FILTERED_TOKENS_PER_URL_LOW = 150
export const CC_QUALITY_FILTERED_TOKENS_PER_URL_MID = 350
export const CC_QUALITY_FILTERED_TOKENS_PER_URL_HIGH = 700

export interface CollInfoEntry {
  readonly id: string
  readonly name?: string
  readonly from?: string
  readonly to?: string
}

const nonNegInt = (raw: string | undefined): number => {
  if (!raw) return 0
  const n = Number(raw.trim())
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0
}

const optNonNegInt = (raw: string | undefined): number | null => {
  if (!raw || raw.trim().length === 0) return null
  const n = Number(raw.trim())
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null
}

const round2 = (n: number): number => Math.round(n * 100) / 100

const optPct = (raw: string | undefined): number | null => {
  if (!raw || raw.trim().length === 0) return null
  const n = Number(raw.trim())
  if (!Number.isFinite(n) || n < 0) return null
  return round2(Math.min(100, n))
}

const toIsoDate = (raw: string | undefined, fallbackCrawlId: string): string => {
  if (raw && /^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10)
  const yr = fallbackCrawlId.match(/^CC-MAIN-(\d{4})/)?.[1] ?? '2008'
  return `${yr}-01-01`
}

/**
 * Parses Common Crawl's tab-separated Hadoop stat JSON files (`stats/crawler/CC-MAIN-*.json`),
 * where each line is `["crawl_status", "<metric_key>", "<crawl_id>"]\t<integer>`.
 */
export const parseCcCrawlerStatLines = (text: string): ReadonlyMap<string, number> => {
  const out = new Map<string, number>()
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const tabIdx = line.indexOf('\t')
    if (tabIdx === -1) continue
    const keyPart = line.slice(0, tabIdx)
    const valPart = line.slice(tabIdx + 1).trim()
    const val = Number(valPart)
    if (!Number.isFinite(val)) continue
    try {
      const parsed = JSON.parse(keyPart) as unknown
      if (Array.isArray(parsed) && typeof parsed[1] === 'string') {
        out.set(parsed[1], Math.round(val))
      }
    } catch {
      // Ignore non-JSON commentary lines
    }
  }
  return out
}

export interface CommonCrawlAdapterOptions {
  readonly collinfoUrl?: string
  readonly statsRawBaseUrl?: string
  readonly auditedCrawlerSnapshots?: readonly string[]
  readonly idPrefix?: string
}

export const createCommonCrawlAdapter = (options: CommonCrawlAdapterOptions = {}): SyncAdapter => {
  const collinfoUrl = options.collinfoUrl ?? CC_COLLINFO_URL
  const statsRawBaseUrl = (options.statsRawBaseUrl ?? CC_STATS_RAW_BASE_URL).replace(/\/+$/, '')
  const auditedCrawlerSnapshots = options.auditedCrawlerSnapshots ?? ['CC-MAIN-2022-40', 'CC-MAIN-2026-51']
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'common-crawl',
    providerId: 'common-crawl',
    description:
      'Common Crawl Monthly Archive Statistics (131 crawls: pages, digests, URLs, domains, languages, live robots.txt denied/skipped rates, and 3-tier token waterfall)',
    ring: '1B',
    paperId: 'paper_2',
    run: async (ctx: SyncContext) => {
      const headers = { 'User-Agent': CC_USER_AGENT }

      // 1. Fetch all 8 core zero-auth Common Crawl stat tables + collinfo in parallel
      const [collRes, monthlyRes, cumulRes, monthlyNewRes, domainRes, metricsRes, fetchPctRes, langRes] =
        await Promise.all([
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: collinfoUrl,
            slug: 'cc-collinfo',
            extension: 'json',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawlsize/monthly.csv`,
            slug: 'cc-crawlsize-monthly',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawlsize/cumulative.csv`,
            slug: 'cc-crawlsize-cumulative',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawlsize/monthly_new.csv`,
            slug: 'cc-crawlsize-monthly-new',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawlsize/domain.csv`,
            slug: 'cc-crawlsize-domain',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawler/metrics.csv`,
            slug: 'cc-crawler-metrics',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/crawler/fetch_status_percentage.csv`,
            slug: 'cc-crawler-fetch-status-pct',
            extension: 'csv',
            headers,
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'common-crawl',
            url: `${statsRawBaseUrl}/plots/languages.csv`,
            slug: 'cc-languages',
            extension: 'csv',
            headers,
            signal: ctx.signal
          })
        ])

      // 2. Fetch audited per-crawl Hadoop stat files for exact bytes_downloaded & robots_denied vs HTTP 403 verification
      const auditedBytesByCrawl = new Map<string, number>()
      const auditedRobotsDigest: string[] = []
      for (const snapId of auditedCrawlerSnapshots) {
        const snapRes = await ctx.http.fetch({
          providerId: 'common-crawl',
          url: `${statsRawBaseUrl}/stats/crawler/${snapId}.json`,
          slug: `cc-crawler-stats-${snapId.toLowerCase()}`,
          extension: 'json',
          headers,
          signal: ctx.signal
        })
        const kv = parseCcCrawlerStatLines(snapRes.text())
        const bytesDown = kv.get('fetcher:bytes_downloaded_total') ?? kv.get('fetcher:bytes_downloaded') ?? null
        if (bytesDown !== null && bytesDown >= 0) auditedBytesByCrawl.set(snapId, bytesDown)
        const robDenied = kv.get('fetcher:robots_denied_total') ?? kv.get('fetcher:robots_denied') ?? 0
        const http403 = kv.get('fetcher:access_denied') ?? 0
        auditedRobotsDigest.push(`${snapId}:rob=${robDenied}/403=${http403}/bytes=${bytesDown ?? 0}`)
      }

      const capturedAt = monthlyRes.fetchedAt
      const observedAt = capturedAt.slice(0, 10)
      const sourceId = `${idPrefix}src-common-crawl-statistics-${observedAt.slice(0, 4)}`

      // 3. Index collinfo + CSV tables by crawl_id
      const collMap = new Map<string, CollInfoEntry>()
      for (const entry of collRes.json<CollInfoEntry[]>()) {
        if (entry.id) collMap.set(entry.id, entry)
      }

      const cumulMap = new Map<string, Record<string, string>>()
      for (const row of parseCsvObjects(cumulRes.text())) {
        const cid = row.crawl?.trim()
        if (cid) cumulMap.set(cid, row)
      }

      const newUrlsMap = new Map<string, number>()
      for (const row of parseCsvObjects(monthlyNewRes.text())) {
        const cid = row.crawl?.trim()
        const v = optNonNegInt(row['url estim. new'])
        if (cid && v !== null) newUrlsMap.set(cid, v)
      }

      const domainMap = new Map<string, Record<string, string>>()
      for (const row of parseCsvObjects(domainRes.text())) {
        const cid = row.crawl?.trim()
        if (cid) domainMap.set(cid, row)
      }

      const metricsMap = new Map<string, Record<string, string>>()
      for (const row of parseCsvObjects(metricsRes.text())) {
        const cid = row.crawl?.trim()
        if (cid) metricsMap.set(cid, row)
      }

      const fetchPctMap = new Map<string, Record<string, number>>()
      for (const row of parseCsvObjects(fetchPctRes.text())) {
        const cid = row.crawl?.trim()
        const typ = row.type?.trim()
        const pct = optPct(row.percentage)
        if (!cid || !typ || pct === null) continue
        const bucket = fetchPctMap.get(cid) ?? {}
        bucket[typ] = pct
        fetchPctMap.set(cid, bucket)
      }

      // Languages: ignore `<unknown>` when counting detected languages; retain top-7 ISO 639-3 shares
      const langMap = new Map<string, { readonly shares: Record<string, number>; detectedCount: number }>()
      for (const row of parseCsvObjects(langRes.text())) {
        const cid = row.crawl?.trim()
        const lang = row.primary_language?.trim()
        const pct = optPct(row['%pages/crawl'])
        if (!cid || !lang || pct === null) continue
        let bucket = langMap.get(cid)
        if (!bucket) {
          bucket = { shares: {}, detectedCount: 0 }
          langMap.set(cid, bucket)
        }
        if (lang !== '<unknown>') {
          bucket.detectedCount += 1
          if (['eng', 'zho', 'rus', 'deu', 'jpn', 'spa', 'fra'].includes(lang)) {
            bucket.shares[lang] = pct
          }
        }
      }

      // 4. Assemble canonical `common_crawl_stats` rows
      const crawlRows: CommonCrawlCrawlStat[] = []
      for (const mRow of parseCsvObjects(monthlyRes.text())) {
        const crawlId = mRow.crawl?.trim()
        if (!crawlId) continue
        const coll = collMap.get(crawlId)
        const crawlDate = toIsoDate(coll?.from, crawlId)
        const crawlEndDate = coll?.to && /^\d{4}-\d{2}-\d{2}/.test(coll.to) ? coll.to.slice(0, 10) : null
        const cRow = cumulMap.get(crawlId)
        const dRow = domainMap.get(crawlId)
        const met = metricsMap.get(crawlId)
        const fp = fetchPctMap.get(crawlId)
        const lg = langMap.get(crawlId)
        const hasLang = lg !== undefined && lg.detectedCount > 0

        const pages = nonNegInt(mRow.page)
        const uniqueUrls = nonNegInt(mRow.url)
        const uniqueDigests = nonNegInt(mRow['digest estim.'])
        const cumulPages = Math.max(pages, nonNegInt(cRow?.page))
        const cumulUrls = nonNegInt(cRow?.['url estim.'])
        const cumulDigests = nonNegInt(cRow?.['digest estim.'])

        crawlRows.push({
          record_id: `${idPrefix}cc-stat-${crawlId.replace(/^CC-MAIN-/i, '').toLowerCase()}`,
          crawl_id: crawlId,
          crawl_date: crawlDate,
          crawl_end_date: crawlEndDate,
          is_pre_2022_cleanroom: crawlDate < CC_CLEANROOM_CUTOFF_DATE,
          pages,
          unique_urls: uniqueUrls,
          unique_digests: uniqueDigests,
          new_urls: newUrlsMap.get(crawlId) ?? null,
          cumul_pages: cumulPages,
          cumul_urls: cumulUrls,
          cumul_digests: cumulDigests,
          domains: nonNegInt(dRow?.domain),
          hosts: nonNegInt(dRow?.host),
          tlds: nonNegInt(dRow?.tld),
          fetch_total: optNonNegInt(met?.['fetch total']),
          fetch_list: optNonNegInt(met?.['fetch list']),
          fetch_success: optNonNegInt(met?.['fetch success']),
          fetch_denied: optNonNegInt(met?.['fetch denied']),
          fetch_failed: optNonNegInt(met?.['fetch failed']),
          fetch_skipped: optNonNegInt(met?.['fetch skipped']),
          fetch_redirect: optNonNegInt(met?.['fetch redirect']),
          fetch_notmodified: optNonNegInt(met?.['fetch notmodified']),
          fetch_success_pct: fp?.success ?? null,
          fetch_denied_pct: fp?.denied ?? null,
          fetch_failed_pct: fp?.failed ?? null,
          fetch_skipped_pct: fp?.skipped ?? null,
          bytes_downloaded: auditedBytesByCrawl.get(crawlId) ?? null,
          eng_share_pct: hasLang ? (lg.shares.eng ?? 0) : null,
          zho_share_pct: hasLang ? (lg.shares.zho ?? 0) : null,
          rus_share_pct: hasLang ? (lg.shares.rus ?? 0) : null,
          deu_share_pct: hasLang ? (lg.shares.deu ?? 0) : null,
          jpn_share_pct: hasLang ? (lg.shares.jpn ?? 0) : null,
          spa_share_pct: hasLang ? (lg.shares.spa ?? 0) : null,
          fra_share_pct: hasLang ? (lg.shares.fra ?? 0) : null,
          languages_detected_count: lg ? lg.detectedCount : null,
          source_id: sourceId,
          captured_at: capturedAt
        })
      }

      crawlRows.sort((a, b) =>
        a.crawl_date !== b.crawl_date ? a.crawl_date.localeCompare(b.crawl_date) : a.crawl_id.localeCompare(b.crawl_id)
      )

      const latest = crawlRows[crawlRows.length - 1]
      if (!latest) {
        throw new Error('common-crawl adapter parsed 0 crawls from plots/crawlsize/monthly.csv')
      }
      const cleanroomRows = crawlRows.filter((r) => r.is_pre_2022_cleanroom)
      const cleanroomLatest = cleanroomRows[cleanroomRows.length - 1]

      // 5. Emit 3-row Common Crawl token-stock waterfall into `field_token_stock`
      const exactLow = latest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_LOW
      const exactMid = latest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID
      const exactHigh = latest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_HIGH

      const qfLow = latest.cumul_urls * CC_QUALITY_FILTERED_TOKENS_PER_URL_LOW
      const qfMid = latest.cumul_urls * CC_QUALITY_FILTERED_TOKENS_PER_URL_MID
      const qfHigh = latest.cumul_urls * CC_QUALITY_FILTERED_TOKENS_PER_URL_HIGH

      const tokenStockRows: FieldTokenStockObservation[] = [
        {
          obs_id: `${idPrefix}fts-common-crawl-general-multidisciplinary-exact-dedup-${latest.crawl_date}`,
          field_id: 'field/general-multidisciplinary',
          source_id: 'src/common-crawl',
          observed_at: latest.crawl_date,
          access_bucket: 'public_web_scraped',
          dedup_state: 'exact_dedup',
          doc_count: latest.cumul_digests,
          avg_tokens_per_doc_prior: CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID,
          tokens_low: exactLow,
          tokens_mid: exactMid,
          tokens_high: exactHigh,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: sourceId
        },
        {
          obs_id: `${idPrefix}fts-common-crawl-general-multidisciplinary-quality-filtered-${latest.crawl_date}`,
          field_id: 'field/general-multidisciplinary',
          source_id: 'src/common-crawl',
          observed_at: latest.crawl_date,
          access_bucket: 'public_web_scraped',
          dedup_state: 'quality_filtered',
          doc_count: latest.cumul_urls,
          avg_tokens_per_doc_prior: CC_QUALITY_FILTERED_TOKENS_PER_URL_MID,
          tokens_low: qfLow,
          tokens_mid: qfMid,
          tokens_high: qfHigh,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: sourceId
        }
      ]

      if (cleanroomLatest && cleanroomLatest.crawl_id !== latest.crawl_id) {
        tokenStockRows.push({
          obs_id: `${idPrefix}fts-common-crawl-cleanroom-exact-dedup-${cleanroomLatest.crawl_date}`,
          field_id: 'field/general-multidisciplinary',
          source_id: 'src/common-crawl',
          observed_at: cleanroomLatest.crawl_date,
          access_bucket: 'public_web_scraped',
          dedup_state: 'exact_dedup',
          doc_count: cleanroomLatest.cumul_digests,
          avg_tokens_per_doc_prior: CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID,
          tokens_low: cleanroomLatest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_LOW,
          tokens_mid: cleanroomLatest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID,
          tokens_high: cleanroomLatest.cumul_digests * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_HIGH,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: sourceId
        })
      }

      // 6. Emit annual (2016..latest) + monthly (2025-2026) CCBot fetch denied & skipped series into `sociology_indicators`
      const sociologyRows: SociologyIndicator[] = []
      const annualDenied = new Map<string, number[]>()
      const annualSkipped = new Map<string, number[]>()
      const monthlyDenied = new Map<string, number[]>()
      const monthlySkipped = new Map<string, number[]>()

      for (const r of crawlRows) {
        const yr = r.crawl_date.slice(0, 4)
        const ym = r.crawl_date.slice(0, 7)
        if (r.fetch_denied_pct !== null) {
          const a = annualDenied.get(yr) ?? []
          a.push(r.fetch_denied_pct)
          annualDenied.set(yr, a)
          if (yr >= '2025') {
            const m = monthlyDenied.get(ym) ?? []
            m.push(r.fetch_denied_pct)
            monthlyDenied.set(ym, m)
          }
        }
        if (r.fetch_skipped_pct !== null) {
          const a = annualSkipped.get(yr) ?? []
          a.push(r.fetch_skipped_pct)
          annualSkipped.set(yr, a)
          if (yr >= '2025') {
            const m = monthlySkipped.get(ym) ?? []
            m.push(r.fetch_skipped_pct)
            monthlySkipped.set(ym, m)
          }
        }
      }

      const avg = (arr: readonly number[]): number => round2(arr.reduce((s, x) => s + x, 0) / Math.max(1, arr.length))

      for (const yr of [...annualDenied.keys()].sort()) {
        const vals = annualDenied.get(yr) ?? []
        sociologyRows.push({
          record_id: `${idPrefix}soc-cc-fetch-denied-annual-${yr}`,
          country_iso2: 'GLOBAL',
          period: yr,
          segment: 'common-crawl-ccbot',
          metric_name: 'cc_fetch_denied_pct',
          value: avg(vals),
          unit: 'pct_fetches_robots_or_403',
          source_id: sourceId
        })
      }
      for (const yr of [...annualSkipped.keys()].sort()) {
        const vals = annualSkipped.get(yr) ?? []
        sociologyRows.push({
          record_id: `${idPrefix}soc-cc-fetch-skipped-annual-${yr}`,
          country_iso2: 'GLOBAL',
          period: yr,
          segment: 'common-crawl-ccbot',
          metric_name: 'cc_fetch_skipped_pct',
          value: avg(vals),
          unit: 'pct_fetches_skipped_host_limits',
          source_id: sourceId
        })
      }
      for (const ym of [...monthlyDenied.keys()].sort()) {
        const vals = monthlyDenied.get(ym) ?? []
        sociologyRows.push({
          record_id: `${idPrefix}soc-cc-fetch-denied-${ym}`,
          country_iso2: 'GLOBAL',
          period: ym,
          segment: 'common-crawl-ccbot',
          metric_name: 'cc_fetch_denied_pct',
          value: avg(vals),
          unit: 'pct_fetches_robots_or_403',
          source_id: sourceId
        })
      }
      for (const ym of [...monthlySkipped.keys()].sort()) {
        const vals = monthlySkipped.get(ym) ?? []
        sociologyRows.push({
          record_id: `${idPrefix}soc-cc-fetch-skipped-${ym}`,
          country_iso2: 'GLOBAL',
          period: ym,
          segment: 'common-crawl-ccbot',
          metric_name: 'cc_fetch_skipped_pct',
          value: avg(vals),
          unit: 'pct_fetches_skipped_host_limits',
          source_id: sourceId
        })
      }

      // 7. Refresh `src/common-crawl` in `training_sources` (spanning quality-filtered low to exact-dedup mid/high)
      const updatedTrainingSources: TrainingDataSource[] = []
      const existingCc = loadCanonicalTable(ctx.rootDir, 'training_sources').find((r) => r.id === 'src/common-crawl') as
        | TrainingDataSource
        | undefined
      if (existingCc) {
        updatedTrainingSources.push({
          ...existingCc,
          doc_count_est: latest.cumul_pages,
          tokens_low: qfLow,
          tokens_mid: exactMid,
          tokens_high: exactHigh
        })
      }

      // 8. Canonical PrimarySource
      const primarySource: PrimarySource = {
        source_id: sourceId,
        source_kind: 'dataset',
        title: `Common Crawl Monthly Archive & Crawler Fetch Statistics (${crawlRows[0]?.crawl_id ?? 'CC-MAIN-2008-2009'} to ${latest.crawl_id})`,
        authors_or_org: 'Common Crawl Foundation (cc-crawl-statistics)',
        published_at: latest.crawl_date,
        captured_at: capturedAt,
        canonical_url: 'https://commoncrawl.github.io/cc-crawl-statistics/',
        wayback_url: null,
        license_spdx: 'Apache-2.0',
        storage_mode: 'metadata_only',
        content_sha256: sha256Hex(
          `cc::${latest.crawl_id}::n=${crawlRows.length}::pages=${latest.cumul_pages}::dig=${latest.cumul_digests}::urls=${latest.cumul_urls}::${auditedRobotsDigest.join('|')}`
        ),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }

      const totalIncluded = crawlRows.length + tokenStockRows.length + sociologyRows.length
      ctx.prisma.recordIdentified(totalIncluded)
      ctx.prisma.recordScreened(totalIncluded)
      ctx.prisma.recordIncluded(totalIncluded)

      return {
        tables: {
          sources: [primarySource],
          common_crawl_stats: crawlRows,
          field_token_stock: tokenStockRows,
          sociology_indicators: sociologyRows,
          ...(updatedTrainingSources.length > 0 ? { training_sources: updatedTrainingSources } : {})
        },
        databasesQueried: ['common-crawl'],
        searchQueryExact: `commoncrawl/cc-crawl-statistics plots/{crawlsize,crawler,languages}.csv + index.commoncrawl.org/collinfo.json (${crawlRows.length} crawls through ${latest.crawl_id})`
      }
    }
  }
}

export const commonCrawlAdapter: SyncAdapter = createCommonCrawlAdapter()
