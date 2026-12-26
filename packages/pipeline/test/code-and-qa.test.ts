import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  FieldTokenStockObservationSchema,
  PrimarySourceSchema,
  type SociologyIndicator,
  SociologyIndicatorSchema
} from '@ai-research/schema'
import {
  buildAnnualWindows,
  buildMonthlyWindows,
  buildQuarterlyWindows,
  createSoftwareHeritageAdapter,
  createStackExchangeAdapter,
  runAdapter,
  SWH_EFFECTIVE_TOKENS_PER_BLOB_MID
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const seedTmpWorkspace = (tmpRoot: string): void => {
  mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
  mkdirSync(join(tmpRoot, 'data', 'corpora'), { recursive: true })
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
  writeFileSync(join(tmpRoot, 'data', 'geopolitics', 'sociology-indicators.jsonl'), '')
  writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')
}

describe('P3.04 Software Heritage, GitHub Scale & Stack Exchange Q&A Collapse adapters', () => {
  test('software-heritage calibrates BigCode blob yields, ingests GitHub annual repos with Bearer isolation, and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-swh-test-'))
    try {
      seedTmpWorkspace(tmpRoot)
      const ghHeadersCaptured: Record<string, string>[] = []

      const mockFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.includes('softwareheritage.org')) {
          return Response.json({
            content: 32_200_000_000,
            origin: 468_600_000,
            revision: 6_565_000_000,
            directory: 25_000_000_000
          })
        }
        if (url.includes('npmjs.com')) return Response.json({ doc_count: 4_773_537 })
        if (url.includes('crates.io')) return Response.json({ num_crates: 424_491, num_downloads: 659_000_000_000 })
        if (url.includes('api.github.com')) {
          const hdrs: Record<string, string> = {}
          if (init?.headers && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
            for (const [k, v] of Object.entries(init.headers)) hdrs[k.toLowerCase()] = String(v)
          }
          ghHeadersCaptured.push(hdrs)
          if (url.includes('is%3Apublic')) {
            return Response.json({ total_count: 308_600_000, incomplete_results: true })
          }
          if (url.includes('created%3A%3C2024-01-01')) {
            return Response.json({ total_count: 200_000_000, incomplete_results: false })
          }
          if (url.includes('2025-01-01..2025-12-31')) {
            return Response.json({ total_count: 57_600_000, incomplete_results: true })
          }
          if (url.includes('2025-')) return Response.json({ total_count: 15_000_000, incomplete_results: false })
          if (url.includes('2026')) return Response.json({ total_count: 80_960_000, incomplete_results: false })
          return Response.json({ total_count: 30_000_000, incomplete_results: false })
        }
        return new Response('Not found', { status: 404 })
      }

      const adapter = createSoftwareHeritageAdapter({ githubAnnualYears: [2024, 2025, 2026] })
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T20:00:00Z'),
        sleepFn: async () => {},
        env: { GITHUB_TOKEN: 'gh-secret-never-in-url' }
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      // 1 total + 3 annual + 4 quarterly drill-down for 2025 (incomplete_results) + 1 pre-2024 = 9 calls
      expect(ghHeadersCaptured.length).toBe(9)
      expect(ghHeadersCaptured.every((h) => h.authorization === 'Bearer gh-secret-never-in-url')).toBe(true)
      for (const art of res.staged.manifest.cacheArtifacts) {
        expect(art.url).not.toContain('gh-secret')
      }

      const stockDiff = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')
      const socDiff = res.staged.tableDiffs.find((d) => d.table === 'sociology_indicators')
      const trainDiff = res.staged.tableDiffs.find((d) => d.table === 'training_sources')
      expect(stockDiff?.added.length).toBe(2)
      expect(socDiff?.added.length).toBe(3)
      expect(trainDiff?.updated.length).toBe(2)

      // Exact 2025 quarterly sum (4 x 15M = 60M > 57.6M) and exact all-time sum (200M + 30M + 60M + 80.96M = 370.96M)
      const gh2025Row = (socDiff?.added ?? []).find((r) => (r as { period: string }).period === '2025') as {
        value: number
      }
      expect(gh2025Row.value).toBe(60_000_000)
      const ghRow = (stockDiff?.added ?? []).find((r) => (r as { source_id: string }).source_id === 'src/github') as {
        doc_count: number
      }
      expect(ghRow.doc_count).toBe(370_960_000)

      for (const r of stockDiff?.added ?? []) expect(FieldTokenStockObservationSchema.safeParse(r).success).toBe(true)
      for (const r of socDiff?.added ?? []) expect(SociologyIndicatorSchema.safeParse(r).success).toBe(true)

      const swhRow = (stockDiff?.added ?? []).find(
        (r) => (r as { source_id: string }).source_id === 'src/software-heritage'
      ) as {
        doc_count: number
        tokens_mid: number
      }
      expect(swhRow.doc_count).toBe(32_200_000_000)
      expect(swhRow.tokens_mid).toBe(32_200_000_000 * SWH_EFFECTIVE_TOKENS_PER_BLOB_MID)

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

  test('stack-exchange builds exact date windows, normalizes 2022 collapse indices, and replays with 0 diffs', async () => {
    expect(buildMonthlyWindows(2015, 1, 2026, 11)).toHaveLength(143)
    expect(buildQuarterlyWindows(2015, 2026, 3)).toHaveLength(47)
    expect(buildAnnualWindows(2015, 2026)).toHaveLength(12)

    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-se-test-'))
    try {
      seedTmpWorkspace(tmpRoot)

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const u = new URL(typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url)
        const site = u.searchParams.get('site') ?? ''
        if (u.pathname.endsWith('/info')) {
          return Response.json({
            items: [{ total_questions: 24_250_000, total_answers: 36_100_000, total_users: 31_800_000 }]
          })
        }
        const fromSec = Number(u.searchParams.get('fromdate') ?? '0')
        const fromYr = new Date(fromSec * 1000).getUTCFullYear()
        if (u.pathname.endsWith('/answers')) {
          return Response.json({ total: fromYr === 2022 ? 300_000 : 2_000 })
        }
        if (site === 'stackoverflow') {
          return Response.json({ total: fromYr === 2022 ? 100_000 : 1_000 })
        }
        if (site === 'math') {
          return Response.json({ total: fromYr === 2022 ? 100_000 : 8_000 })
        }
        return Response.json({ total: 500 })
      }

      const adapter = createStackExchangeAdapter({
        startYear: 2022,
        endYear: 2023,
        endCompleteMonth: 11,
        siblingSites: [{ apiSite: 'math', segment: 'math.stackexchange' }],
        includeLate2026MonthlyAnswers: false
      })
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T20:05:00Z'),
        sleepFn: async () => {}
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      const socDiff = res.staged.tableDiffs.find((d) => d.table === 'sociology_indicators')
      const stockDiff = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')
      const srcDiff = res.staged.tableDiffs.find((d) => d.table === 'sources')
      const rows = (socDiff?.added ?? []) as readonly SociologyIndicator[]

      for (const r of rows) expect(SociologyIndicatorSchema.safeParse(r).success).toBe(true)
      expect(FieldTokenStockObservationSchema.safeParse(stockDiff?.added[0]).success).toBe(true)
      expect(PrimarySourceSchema.safeParse(srcDiff?.added[0]).success).toBe(true)

      const baseIdx = rows.find((r) => r.record_id === 'soc-se-so-q-index-2022-10')
      const collapsedIdx = rows.find((r) => r.record_id === 'soc-se-so-q-index-2023-11')
      const mathCollapsedIdx = rows.find((r) => r.record_id === 'soc-se-math-q-index-2023')
      expect(baseIdx?.value).toBe(100)
      expect(collapsedIdx?.value).toBe(1)
      expect(mathCollapsedIdx?.value).toBe(8)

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
