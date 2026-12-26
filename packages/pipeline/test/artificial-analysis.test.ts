import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  ARTIFICIAL_ANALYSIS_ENV_KEY,
  ARTIFICIAL_ANALYSIS_FREE_MODELS_URL,
  artificialAnalysisAdapter,
  createArtificialAnalysisAdapter,
  listAdapters,
  mapArtificialAnalysisCreatorToOrg,
  mergeStagedRun,
  normalizeIntelligenceIndexVersion,
  parseArtificialAnalysisModel,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const walkFiles = (dir: string): string[] => {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      out.push(...walkFiles(full))
    } else {
      out.push(full)
    }
  }
  return out
}

describe('Artificial Analysis API v2 helpers & version pinning', () => {
  test('normalizes numeric and string intelligence_index_version strictly to ^v\\d+(\\.\\d+)*$', () => {
    expect(normalizeIntelligenceIndexVersion(5.1)).toBe('v5.1')
    expect(normalizeIntelligenceIndexVersion(5)).toBe('v5')
    expect(normalizeIntelligenceIndexVersion('5.1')).toBe('v5.1')
    expect(normalizeIntelligenceIndexVersion('v5.1')).toBe('v5.1')
    expect(normalizeIntelligenceIndexVersion('V5.2.0')).toBe('v5.2.0')
    expect(normalizeIntelligenceIndexVersion('latest')).toBeNull()
    expect(normalizeIntelligenceIndexVersion('')).toBeNull()
    expect(normalizeIntelligenceIndexVersion(null)).toBeNull()
  })

  test('parses both verified AA v2 schemas (performance_v3/input_price_per_million and performance/price_1m_*) and guards dirty cached prices', () => {
    const newer = parseArtificialAnalysisModel({
      id: 'aa-uuid-1',
      slug: 'claude-3-5-sonnet',
      model_creator: { slug: 'anthropic', name: 'Anthropic' },
      evaluations: { intelligence_index: 64.5 },
      pricing: { input_price_per_million: 3, output_price_per_million: 15, cache_read_price_per_million: 0.3 },
      performance_v3: { median_output_tokens_per_second: 82.4, median_time_to_first_token_seconds: 0.62 }
    })
    expect(newer).not.toBeNull()
    expect(newer?.intelligenceIndex).toBe(64.5)
    expect(newer?.priceInputPerMUsd).toBe(3)
    expect(newer?.priceOutputPerMUsd).toBe(15)
    expect(newer?.priceCachedInputPerMUsd).toBe(0.3)
    expect(newer?.blended3To1Usd).toBe(6)
    expect(newer?.throughputTokS).toBe(82.4)
    expect(newer?.ttftMs).toBe(620)

    const legacy = parseArtificialAnalysisModel({
      id: 'aa-uuid-2',
      slug: 'deepseek-v3',
      model_creator: { slug: 'deepseek', name: 'DeepSeek' },
      evaluations: { artificial_analysis_intelligence_index: 58.2 },
      pricing: { price_1m_input_tokens: 0.27, price_1m_output_tokens: 1.1, price_1m_cache_hit_tokens: 9.99 },
      performance: { median_output_tokens_per_second: 41.2, median_time_to_first_token_seconds: 0.85 }
    })
    expect(legacy?.intelligenceIndex).toBe(58.2)
    expect(legacy?.priceCachedInputPerMUsd).toBeNull()
    expect(legacy?.blended3To1Usd).toBe(0.4775)
    expect(legacy?.throughputTokS).toBe(41.2)
    expect(legacy?.ttftMs).toBe(850)

    expect(mapArtificialAnalysisCreatorToOrg('google')).toBe('google-deepmind')
    expect(mapArtificialAnalysisCreatorToOrg('alibaba-cloud')).toBe('alibaba-qwen')
    expect(mapArtificialAnalysisCreatorToOrg(null, 'Mistral AI')).toBe('mistral-ai')
  })

  test('gracefully skips with skipped_missing_env when ARTIFICIAL_ANALYSIS_API_KEY is unset', async () => {
    const listed = listAdapters({})
    const entry = listed.find((a) => a.id === 'artificial-analysis')
    expect(entry).toBeDefined()
    expect(entry?.ready).toBe(false)
    expect(entry?.missingEnvVars).toEqual([ARTIFICIAL_ANALYSIS_ENV_KEY])

    const res = await runAdapter(artificialAnalysisAdapter, {
      rootDir: REPO_ROOT,
      env: {},
      dryRun: true
    })
    expect(res.status).toBe('skipped_missing_env')
    if (res.status === 'skipped_missing_env') {
      expect(res.missingEnvVars).toEqual([ARTIFICIAL_ANALYSIS_ENV_KEY])
    }
  })
})

describe('Artificial Analysis API v2 end-to-end pagination, reconciliation, replay, and secret redaction', () => {
  test('ingests 2 paginated pages, reconciles canonical models without auto-minting, redacts API key from disk, replays offline, and merges cleanly', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-aa-v2-'))
    const secretKey = 'aa_live_test_secret_key_99887766'

    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      for (const rel of [
        'data/observations/composites.jsonl',
        'data/observations/pricing-perf.jsonl',
        'data/observations/sources.jsonl',
        'data/audits/prisma-logs.jsonl'
      ]) {
        writeFileSync(join(tmp, rel), '', 'utf-8')
      }

      const page1Payload = {
        tier: 'free',
        intelligence_index_version: 5.1,
        pagination: { page: 1, page_size: 2, total_pages: 2, has_more: true },
        data: [
          {
            id: 'aa-gpt-4o',
            name: 'GPT-4o',
            slug: 'gpt-4o',
            release_date: '2024-05-13',
            model_creator: { slug: 'openai', name: 'OpenAI' },
            evaluations: { intelligence_index: 54.3 },
            pricing: {
              input_price_per_million: 2.5,
              output_price_per_million: 10.0,
              cache_read_price_per_million: 1.25
            },
            performance_v3: { median_output_tokens_per_second: 112.5, median_time_to_first_token_seconds: 0.42 }
          },
          {
            id: 'aa-unmatched-mystery',
            name: 'Unmatched Lab Model 99',
            slug: 'unmatched-mystery-99b',
            release_date: '2026-01-01',
            model_creator: { slug: 'mystery-lab', name: 'Mystery Lab' },
            evaluations: { intelligence_index: 71.0 },
            pricing: { input_price_per_million: 1.0, output_price_per_million: 4.0 },
            performance_v3: { median_output_tokens_per_second: 90.0, median_time_to_first_token_seconds: 0.5 }
          }
        ]
      }

      const page2Payload = {
        tier: 'free',
        intelligence_index_version: 'v5.1',
        pagination: { page: 2, page_size: 2, total_pages: 2, has_more: false },
        data: [
          {
            id: 'aa-deepseek-v3',
            name: 'DeepSeek V3',
            slug: 'deepseek-v3',
            release_date: '2024-12-26',
            model_creator: { slug: 'deepseek', name: 'DeepSeek' },
            evaluations: { artificial_analysis_intelligence_index: 58.6 },
            pricing: { price_1m_input_tokens: 0.27, price_1m_output_tokens: 1.1, price_1m_cache_hit_tokens: 0.07 },
            performance: { median_output_tokens_per_second: 48.2, median_time_to_first_token_seconds: 0.91 }
          }
        ]
      }

      const requestedUrls: string[] = []
      const seenAuthHeaders: string[] = []
      let retryCount = 0

      const mockFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        requestedUrls.push(url)
        const headers = new Headers(init?.headers)
        seenAuthHeaders.push(headers.get('x-api-key') ?? '')

        // Exercise 429 Retry-After resilience on first attempt of page 2
        if (url.includes('page=2') && retryCount === 0) {
          retryCount += 1
          return new Response('Rate limited', { status: 429, headers: { 'Retry-After': '0' } })
        }

        const body = url.includes('page=2') ? page2Payload : page1Payload
        return new Response(JSON.stringify(body), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }

      const adapter = createArtificialAnalysisAdapter({ modelsUrl: ARTIFICIAL_ANALYSIS_FREE_MODELS_URL })
      const fixedNow = (): Date => new Date('2026-12-26T06:00:00Z')

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        env: { [ARTIFICIAL_ANALYSIS_ENV_KEY]: secretKey },
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => undefined
      })

      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      expect(requestedUrls).toEqual([
        ARTIFICIAL_ANALYSIS_FREE_MODELS_URL,
        `${ARTIFICIAL_ANALYSIS_FREE_MODELS_URL}?page=2`,
        `${ARTIFICIAL_ANALYSIS_FREE_MODELS_URL}?page=2`
      ])
      expect(seenAuthHeaders.every((h) => h === secretKey)).toBe(true)
      expect(run1.staged.manifest.status).toBe('ready')

      // Never auto-mints unmatched models into models_tier2
      const t2Summary = run1.staged.manifest.tables.find((t) => t.table === 'models_tier2')
      expect(t2Summary).toBeUndefined()

      const compDiff = run1.staged.tableDiffs.find((d) => d.table === 'composites')
      const priceDiff = run1.staged.tableDiffs.find((d) => d.table === 'pricing_perf')
      const aliasDiff = run1.staged.tableDiffs.find((d) => d.table === 'aliases')

      expect(compDiff?.added.length).toBe(2)
      expect(compDiff?.added.every((r) => r.index_id === 'aa_intelligence' && r.index_version === 'v5.1')).toBe(true)
      expect(priceDiff?.added.length).toBe(2)
      expect(priceDiff?.added.some((r) => r.throughput_tok_s === 112.5 && r.ttft_ms === 420)).toBe(true)
      expect(priceDiff?.added.some((r) => r.throughput_tok_s === 48.2 && r.ttft_ms === 910)).toBe(true)
      expect(aliasDiff?.added.length).toBe(2)
      expect(run1.staged.manifest.unresolvedAliasCount).toBe(1)

      // Zero secret leakage across every written file in .cache/raw and staging/
      for (const dir of [join(tmp, '.cache', 'raw'), join(tmp, 'staging')]) {
        for (const f of walkFiles(dir)) {
          const text = readFileSync(f, 'utf-8')
          expect(text.includes(secretKey)).toBe(false)
        }
      }

      // Deterministic offline replay makes zero network calls
      let offlineNetworkCalls = 0
      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        env: { [ARTIFICIAL_ANALYSIS_ENV_KEY]: secretKey },
        fetchFn: async () => {
          offlineNetworkCalls += 1
          throw new Error('Should not hit network in offline mode')
        },
        nowFn: fixedNow,
        dryRun: true
      })
      expect(offlineNetworkCalls).toBe(0)
      expect(run2.status).toBe('completed')
      if (run2.status === 'completed') {
        expect(run2.staged.tableDiffs.find((d) => d.table === 'composites')?.added.length).toBe(2)
        expect(run2.staged.tableDiffs.find((d) => d.table === 'pricing_perf')?.added.length).toBe(2)
      }

      // Merge dry-run + apply cleanly into isolated tmp data/
      const merged = mergeStagedRun(tmp, run1.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('throws clearly on conflicting intelligence_index_version across pages and propagates 401 auth errors', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-aa-err-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const adapter = createArtificialAnalysisAdapter()

      await expect(
        runAdapter(adapter, {
          rootDir: tmp,
          env: { [ARTIFICIAL_ANALYSIS_ENV_KEY]: 'bad-key' },
          fetchFn: async () => new Response('Unauthorized', { status: 401 }),
          dryRun: true
        })
      ).rejects.toThrow('HTTP 401')

      await expect(
        runAdapter(adapter, {
          rootDir: tmp,
          env: { [ARTIFICIAL_ANALYSIS_ENV_KEY]: 'good-key' },
          fetchFn: async (input) => {
            const url = typeof input === 'string' ? input : String(input)
            const body = url.includes('page=2')
              ? { intelligence_index_version: 5.2, pagination: { has_more: false }, data: [] }
              : { intelligence_index_version: 5.1, pagination: { has_more: true, total_pages: 2 }, data: [] }
            return new Response(JSON.stringify(body), { status: 200 })
          },
          dryRun: true
        })
      ).rejects.toThrow('conflicting intelligence_index_version')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
