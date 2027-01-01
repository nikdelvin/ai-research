import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type CommonCrawlCrawlStat,
  CommonCrawlCrawlStatSchema,
  FieldTokenStockObservationSchema,
  PrimarySourceSchema,
  type SociologyIndicator,
  SociologyIndicatorSchema
} from '@ai-research/schema'
import {
  aggregateDpiDataSummaries,
  CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID,
  CC_QUALITY_FILTERED_TOKENS_PER_URL_MID,
  createCommonCrawlAdapter,
  createDataProvenanceAdapter,
  parseCcCrawlerStatLines,
  parseConsentInCrisisHtml,
  runAdapter
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const seedTmpWorkspace = (tmpRoot: string): void => {
  mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'corpora', 'directories'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'geopolitics'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'audits'), { recursive: true })

  writeFileSync(join(tmpRoot, 'data', 'registries', 'aliases.yaml'), '[]\n')
  writeFileSync(
    join(tmpRoot, 'data', 'registries', 'fields.yaml'),
    readFileSync(join(REPO_ROOT, 'data', 'registries', 'fields.yaml'))
  )
  writeFileSync(
    join(tmpRoot, 'data', 'corpora', 'sources.yaml'),
    readFileSync(join(REPO_ROOT, 'data', 'corpora', 'sources.yaml'))
  )
  writeFileSync(join(tmpRoot, 'data', 'observations', 'sources.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'corpora', 'field-token-stock.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'corpora', 'directories', 'common-crawl-stats.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'geopolitics', 'sociology-indicators.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')
}

const SAMPLE_DPI_HTML = `
<html><body>
<p>Across the entire corpora, ~1% of C4, RefinedWeb, and Dolma tokens were restricted in mid 2023, as compared to 5-7% of tokens in April 2024.</p>
<p>This represents 28%+ of the most actively maintained, critical sources in C4, fully restricted from use. For Terms of Service crawling restrictions, a full 45% of C4 is now restricted.</p>
<p>For robots.txt, shows nearly 45% of all News website tokens are fully restricted in Head All , as compared to 3% in 2023.</p>
<p>OpenAI crawlers are restricted for 25.9% of tokens in Head C4 , followed by Anthropic and Common Crawl (13.3%), Google's AI crawler (9.8%), and more distantly Cohere (4.9%), Meta (4.1%), the Internet Archive (3.2%), and lastly Google Search's crawler (1.0%).</p>
<table>
  <tr><th>Organization</th><th>Rest. (%)</th></tr>
  <tr><td>OpenAI</td><td>91.5</td></tr>
  <tr><td>Common Crawl</td><td>83.4</td></tr>
  <tr><td>Anthropic</td><td>83.4</td></tr>
  <tr><td>Google Extended</td><td>72.0</td></tr>
  <tr><td>False Anthropic</td><td>61.6</td></tr>
  <tr><td>Cohere</td><td>52.3</td></tr>
  <tr><td>Meta</td><td>52.2</td></tr>
  <tr><td>Internet Archive</td><td>32.3</td></tr>
  <tr><td>Google Search</td><td>17.1</td></tr>
</table>
</body></html>
`

const SAMPLE_DPI_CSV = [
  'Unique Dataset Identifier,Modality,License Use (DataProvenance),Model Generated,Year Released',
  'ds1,Text,commercial,[],2021',
  "ds2,Text,non-commercial,['OpenAI GPT-4'],2023",
  "ds3,Text,unspecified,['OpenAI ChatGPT'],2023",
  'ds4,Video,academic-only,[],2023',
  'ds5,Speech,commercial,[],2021'
].join('\n')

describe('P3.05 Common Crawl Statistics & Data Provenance Initiative adapters', () => {
  test('parses Hadoop crawler stat lines, Consent-in-Crisis HTML Table 3, and DPI CSV cohorts cleanly', () => {
    const kv = parseCcCrawlerStatLines(
      [
        '["crawl_status", "fetcher:robots_denied_total", "CC-MAIN-2026-51"]\t198333076',
        '["crawl_status", "fetcher:access_denied", "CC-MAIN-2026-51"]\t1379291',
        '["crawl_status", "fetcher:bytes_downloaded_total", "CC-MAIN-2026-51"]\t477443435993438'
      ].join('\n')
    )
    expect(kv.get('fetcher:robots_denied_total')).toBe(198_333_076)
    expect(kv.get('fetcher:bytes_downloaded_total')).toBe(477_443_435_993_438)

    const parsed = parseConsentInCrisisHtml(SAMPLE_DPI_HTML)
    expect(parsed.conditionalOrgBlocksPct).toHaveLength(9)
    expect(parsed.conditionalOrgBlocksPct[0]).toEqual({ org: 'OpenAI', slug: 'openai', pct: 91.5 })
    expect(parsed.headC4CrawlerTokenBlocksPct.find((r) => r.slug === 'openai')?.pct).toBe(25.9)
    expect(parsed.headC4Robots2024Pct).toBe(28)
    expect(parsed.c4Tos2024Pct).toBe(45)
    expect(parsed.headNewsRobots2024Pct).toBe(45)

    const agg = aggregateDpiDataSummaries(SAMPLE_DPI_CSV, 2)
    expect(agg.totalDatasets).toBe(5)
    expect(agg.licenseCounts.commercial).toBe(2)
    expect(agg.modelGeneratedCount).toBe(2)
    expect(agg.byYear.find((y) => y.year === '2023')?.modelGeneratedPct).toBe(66.67)
  })

  test('common-crawl ingests monthly stats, cleanroom split, 3-row waterfall, and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-cc-test-'))
    try {
      seedTmpWorkspace(tmpRoot)

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.endsWith('/collinfo.json')) {
          return Response.json([
            { id: 'CC-MAIN-2026-51', from: '2026-12-01T07:48:56', to: '2026-12-14T08:38:56' },
            { id: 'CC-MAIN-2022-40', from: '2022-09-24T15:15:39', to: '2022-10-08T01:41:09' },
            { id: 'CC-MAIN-2012', from: '2012-01-27T17:41:51', to: '2012-06-05T06:28:50' }
          ])
        }
        if (url.endsWith('/plots/crawlsize/monthly.csv')) {
          return new Response(
            [
              'crawl,digest estim.,page,url',
              'CC-MAIN-2012,3472132880,3828539877,3597338329',
              'CC-MAIN-2022-40,2950000000,3150000000,3100000000',
              'CC-MAIN-2026-51,2329783496,2362232526,2345353286'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/crawlsize/cumulative.csv')) {
          return new Response(
            [
              'crawl,digest estim.,page,url estim.',
              'CC-MAIN-2012,7847769263,8490193179,6700436803',
              'CC-MAIN-2022-40,223169646311,243540134840,70741828607',
              'CC-MAIN-2026-51,324473262148,346573154272,106073418452'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/crawlsize/monthly_new.csv')) {
          return new Response(
            [
              'crawl,url estim. new',
              'CC-MAIN-2012,2875802047',
              'CC-MAIN-2022-40,1200000000',
              'CC-MAIN-2026-51,1000074538'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/crawlsize/domain.csv')) {
          return new Response(
            [
              'crawl,domain,host,tld,url',
              'CC-MAIN-2012,41205862,108312113,4533,3597338329',
              'CC-MAIN-2022-40,38000000,48000000,4600,3100000000',
              'CC-MAIN-2026-51,35559924,42713146,4690,2345353286'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/crawler/metrics.csv')) {
          return new Response(
            [
              'crawl,fetch denied,fetch failed,fetch list,fetch notmodified,fetch redirect,fetch skipped,fetch success,fetch total,pages released',
              'CC-MAIN-2022-40,116534535,154000000,3921032705,17270873,282644251,326159976,3185182948,4177803855,3150000000',
              'CC-MAIN-2026-51,199834915,193291346,3335564098,14574640,305532189,496774753,2375972161,3585980004,2362232526'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/crawler/fetch_status_percentage.csv')) {
          return new Response(
            [
              ',crawl,size,percentage,type',
              '1,CC-MAIN-2022-40,3185182948,76.24,success',
              '2,CC-MAIN-2022-40,116534535,2.79,denied',
              '3,CC-MAIN-2022-40,154000000,3.69,failed',
              '4,CC-MAIN-2022-40,326159976,7.81,skipped',
              '5,CC-MAIN-2026-51,2375972161,66.26,success',
              '6,CC-MAIN-2026-51,199834915,5.57,denied',
              '7,CC-MAIN-2026-51,193291346,5.39,failed',
              '8,CC-MAIN-2026-51,496774753,13.85,skipped'
            ].join('\n')
          )
        }
        if (url.endsWith('/plots/languages.csv')) {
          return new Response(
            [
              'crawl,primary_language,pages,urls,%pages/crawl',
              'CC-MAIN-2012,<unknown>,3828539877,3828539877,100.0000',
              'CC-MAIN-2022-40,eng,1400000000,1380000000,45.1000',
              'CC-MAIN-2022-40,zho,150000000,148000000,4.8000',
              'CC-MAIN-2026-51,eng,1000000000,990000000,42.3300',
              'CC-MAIN-2026-51,zho,104509818,104193032,4.4242'
            ].join('\n')
          )
        }
        if (url.endsWith('/stats/crawler/CC-MAIN-2022-40.json')) {
          return new Response('["crawl_status", "fetcher:bytes_downloaded", "CC-MAIN-2022-40"]\t420316789740924\n')
        }
        if (url.endsWith('/stats/crawler/CC-MAIN-2026-51.json')) {
          return new Response(
            '["crawl_status", "fetcher:bytes_downloaded_total", "CC-MAIN-2026-51"]\t477443435993438\n'
          )
        }
        return new Response('Not found', { status: 404 })
      }

      const adapter = createCommonCrawlAdapter()
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T20:20:00Z'),
        sleepFn: async () => {}
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      const ccRows = (res.staged.tableDiffs.find((d) => d.table === 'common_crawl_stats')?.added ??
        []) as readonly CommonCrawlCrawlStat[]
      const stockRows = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')?.added ?? []
      const socRows = (res.staged.tableDiffs.find((d) => d.table === 'sociology_indicators')?.added ??
        []) as readonly SociologyIndicator[]

      expect(ccRows).toHaveLength(3)
      expect(stockRows).toHaveLength(3)
      expect(socRows.length).toBe(6) // 2 annual denied + 2 annual skipped + 1 monthly 2026-12 denied + 1 monthly skipped
      for (const r of ccRows) expect(CommonCrawlCrawlStatSchema.safeParse(r).success).toBe(true)
      for (const r of stockRows) expect(FieldTokenStockObservationSchema.safeParse(r).success).toBe(true)
      for (const r of socRows) expect(SociologyIndicatorSchema.safeParse(r).success).toBe(true)

      const c2012 = ccRows.find((r) => r.crawl_id === 'CC-MAIN-2012')
      const c2022 = ccRows.find((r) => r.crawl_id === 'CC-MAIN-2022-40')
      const c2026 = ccRows.find((r) => r.crawl_id === 'CC-MAIN-2026-51')
      expect(c2012?.eng_share_pct).toBeNull()
      expect(c2022?.is_pre_2022_cleanroom).toBe(true)
      expect(c2026?.is_pre_2022_cleanroom).toBe(false)
      expect(c2026?.bytes_downloaded).toBe(477_443_435_993_438)

      const qfStock = stockRows.find((r) => (r as { dedup_state: string }).dedup_state === 'quality_filtered') as {
        tokens_mid: number
      }
      expect(qfStock.tokens_mid).toBe(106_073_418_452 * CC_QUALITY_FILTERED_TOKENS_PER_URL_MID)
      const exactStock = stockRows.find(
        (r) =>
          (r as { dedup_state: string; observed_at: string }).dedup_state === 'exact_dedup' &&
          (r as { observed_at: string }).observed_at === '2026-12-01'
      ) as { tokens_mid: number }
      expect(exactStock.tokens_mid).toBe(324_473_262_148 * CC_EXACT_DEDUP_TOKENS_PER_DIGEST_MID)

      const merged = mergeStagedRun(tmpRoot, res.runId, { apply: true })
      expect(merged.ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'offline',
        nowFn: () => new Date('2026-12-26T12:00:00Z'),
        sleepFn: async () => {},
        fetchFn: async () => {
          throw new Error('Offline replay must never perform network fetches')
        }
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const t of replay.staged.manifest.tables) {
        expect(t.added).toBe(0)
        expect(t.updated).toBe(0)
        expect(t.conflicts).toBe(0)
      }
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })

  test('data-provenance ingests Consent-in-Crisis attrition & DPI dataset audits and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-dpi-test-'))
    try {
      seedTmpWorkspace(tmpRoot)

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('2407.14933')) return new Response(SAMPLE_DPI_HTML)
        if (url.includes('data_summaries.csv')) return new Response(SAMPLE_DPI_CSV)
        return new Response('Not found', { status: 404 })
      }

      const adapter = createDataProvenanceAdapter({ minYearCohortCount: 2 })
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T20:25:00Z'),
        sleepFn: async () => {}
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      const srcRows = res.staged.tableDiffs.find((d) => d.table === 'sources')?.added ?? []
      const socRows = (res.staged.tableDiffs.find((d) => d.table === 'sociology_indicators')?.added ??
        []) as readonly SociologyIndicator[]
      expect(srcRows).toHaveLength(2)
      for (const s of srcRows) expect(PrimarySourceSchema.safeParse(s).success).toBe(true)
      for (const r of socRows) expect(SociologyIndicatorSchema.safeParse(r).success).toBe(true)

      expect(socRows.find((r) => r.record_id === 'soc-dpi-robots-cond-org-openai-2024-04')?.value).toBe(91.5)
      expect(socRows.find((r) => r.record_id === 'soc-dpi-tos-c4-full-2024-04')?.value).toBe(45)
      expect(socRows.find((r) => r.record_id === 'soc-dpi-datasets-all-restricted-or-unspecified')?.value).toBe(60)

      const merged = mergeStagedRun(tmpRoot, res.runId, { apply: true })
      expect(merged.ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'offline',
        nowFn: () => new Date('2026-12-26T12:00:00Z'),
        sleepFn: async () => {},
        fetchFn: async () => {
          throw new Error('Offline replay must never perform network fetches')
        }
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const t of replay.staged.manifest.tables) {
        expect(t.added).toBe(0)
        expect(t.updated).toBe(0)
        expect(t.conflicts).toBe(0)
      }
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
