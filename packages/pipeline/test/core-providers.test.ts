import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  FieldTokenStockObservationSchema,
  PrimarySourceSchema,
  type SubProviderRecord,
  SubProviderRecordSchema
} from '@ai-research/schema'
import {
  CORE_PUBLISHED_FREE_FULLTEXT_CORPUS,
  CORE_TOKENS_PER_DOC_MID,
  createCoreProvidersAdapter,
  decodeHtmlEntities,
  runAdapter,
  sanitizeCoreCoords,
  sha256Hex
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const buildMockCoreHtml = (): string => {
  const payload = {
    props: {
      pageProps: {
        initialState: {
          dataProviders: {
            data: [
              {
                id: 144,
                openDoarId: null,
                name: 'arXiv.org e-Print Archive',
                normalizedName: 'arXiv.org e-Print Archive',
                urlHomepage: 'https://arxiv.org',
                rorId: null,
                institutionName: 'arXiv.org e-Print Archive',
                dataProviderLocation: { countryCode: 'US', latitude: 42.444, longitude: -76.483 }
              },
              {
                id: 150,
                openDoarId: 267,
                name: 'PubMed Central',
                normalizedName: 'PubMed Central',
                urlHomepage: 'https://www.ncbi.nlm.nih.gov/pmc/',
                rorId: 'https://ror.org/02meqm098',
                institutionName: 'National Center for Biotechnology Information',
                dataProviderLocation: { countryCode: 'US', latitude: 38.995, longitude: -77.099 }
              },
              {
                id: 3116,
                openDoarId: null,
                name: 'Redalyc. Red de Revistas Cientificas de Am&eacute;rica Latina &amp; el Caribe',
                normalizedName: 'Redalyc',
                urlHomepage: 'https://www.redalyc.org',
                rorId: null,
                institutionName: '',
                dataProviderLocation: { countryCode: 'MX', latitude: 0, longitude: 0 }
              },
              {
                id: 22159,
                openDoarId: null,
                name: 'Akademik Platform Dergisi',
                normalizedName: 'Akademik Platform Dergisi',
                urlHomepage: 'https://dergipark.org.tr/api/public/oai/apjhls/',
                rorId: null,
                institutionName: null,
                dataProviderLocation: { countryCode: 'TR', latitude: 120.5, longitude: 29.0 }
              },
              {
                id: 50001,
                openDoarId: 1234,
                name: 'University Institutional Repository',
                normalizedName: 'University Institutional Repository',
                urlHomepage: 'https://repo.example.edu',
                rorId: 'https://ror.org/000000001',
                institutionName: 'Example University',
                dataProviderLocation: { countryCode: 'GB', latitude: 51.5074, longitude: -0.1278 }
              },
              // Duplicate ID should be deduplicated cleanly by PRISMA
              {
                id: 144,
                openDoarId: null,
                name: 'arXiv duplicate',
                normalizedName: 'arXiv duplicate'
              }
            ]
          }
        }
      }
    }
  }
  return `<!doctype html><html><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(payload)}</script></body></html>`
}

describe('P3.02 CORE 16,260 data providers adapter', () => {
  test('decodes HTML entities and sanitizes Null-Island (0,0) and out-of-range coordinates', () => {
    expect(decodeHtmlEntities('Am&eacute;rica &amp; Espa&ntilde;a &#x2013; Test')).toBe('América & España – Test')
    expect(sanitizeCoreCoords(0, 0)).toEqual({
      latitude: null,
      longitude: null,
      droppedNullIsland: true,
      droppedOutOfBounds: false
    })
    expect(sanitizeCoreCoords(95.1, 10.2)).toEqual({
      latitude: null,
      longitude: null,
      droppedNullIsland: false,
      droppedOutOfBounds: true
    })
    expect(sanitizeCoreCoords(42.444, -76.483)).toEqual({
      latitude: 42.444,
      longitude: -76.483,
      droppedNullIsland: false,
      droppedOutOfBounds: false
    })
  })

  test('extracts __NEXT_DATA__, enriches API v3 /stats with Bearer header isolation, merges cleanly, and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-core-test-'))
    try {
      mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'corpora', 'directories'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmpRoot, '.cache', 'raw', 'core-ac-uk', '2026-12-24'), { recursive: true })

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
      writeFileSync(join(tmpRoot, 'data', 'corpora', 'directories', 'core-data-providers.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')

      const html = buildMockCoreHtml()
      const htmlPath = join(tmpRoot, '.cache', 'raw', 'core-ac-uk', '2026-12-24', 'data-providers-next-data.html')
      writeFileSync(htmlPath, html, 'utf-8')
      writeFileSync(
        htmlPath.replace(/\.html$/, '.meta.json'),
        JSON.stringify({
          url: 'https://core.ac.uk/data-providers',
          fetched_at: '2026-12-24T05:52:00Z',
          sha256: sha256Hex(html)
        })
      )

      const capturedHeaders: Record<string, string>[] = []
      const mockFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const hdrObj: Record<string, string> = {}
        if (init?.headers && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
          for (const [k, v] of Object.entries(init.headers)) hdrObj[k.toLowerCase()] = String(v)
        }
        capturedHeaders.push(hdrObj)
        if (urlStr.endsWith('/data-providers/144/stats')) {
          return Response.json({ id: 144, countMetadata: 3_255_956, countFullText: 3_235_663, countDoi: 1_346_793 })
        }
        if (urlStr.endsWith('/data-providers/150/stats')) {
          return Response.json({ id: 150, countMetadata: 9_645_405, countFullText: 8_288_682, countDoi: 9_252_502 })
        }
        return new Response('Rate limited', { status: 429 })
      }

      // Include two trailing hub IDs (324, 160) to verify immediate break on first 429 (324 hits 429 -> 160 is never called)
      const adapter = createCoreProvidersAdapter({ hubIds: [144, 150, 324, 160] })
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T11:15:00Z'),
        sleepFn: async () => {},
        env: { CORE_API_KEY: 'core-secret-never-in-url' }
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      // Verify Bearer header isolation AND immediate 429 early-break (only 144, 150, 324 fetched; 160 skipped)
      expect(capturedHeaders.length).toBe(3)
      expect(capturedHeaders.every((h) => h.authorization === 'Bearer core-secret-never-in-url')).toBe(true)
      for (const art of res.staged.manifest.cacheArtifacts) {
        expect(art.url).not.toContain('core-secret')
      }

      const provDiff = res.staged.tableDiffs.find((d) => d.table === 'core_data_providers')
      const stockDiff = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')
      const srcDiff = res.staged.tableDiffs.find((d) => d.table === 'sources')

      expect(provDiff?.added.length).toBe(5)
      expect(stockDiff?.added.length).toBe(1)
      expect(srcDiff?.added.length).toBe(1)

      const rows = (provDiff?.added ?? []) as readonly SubProviderRecord[]
      for (const r of rows) {
        expect(SubProviderRecordSchema.safeParse(r).success).toBe(true)
      }
      expect(FieldTokenStockObservationSchema.safeParse(stockDiff?.added[0]).success).toBe(true)
      expect(PrimarySourceSchema.safeParse(srcDiff?.added[0]).success).toBe(true)

      // Verify enriched hub stats, HTML entity decoding, Null-Island & OOB geo stripping, and categories
      const arxiv = rows.find((r) => r.external_id === '144')
      expect(arxiv?.metadata_count).toBe(3_255_956)
      expect(arxiv?.fulltext_count).toBe(3_235_663)
      expect(arxiv?.doi_count).toBe(1_346_793)
      expect(arxiv?.category).toBe('global_or_subject_hub')

      const redalyc = rows.find((r) => r.external_id === '3116')
      expect(redalyc?.name).toBe('Redalyc. Red de Revistas Cientificas de América Latina & el Caribe')
      expect(redalyc?.latitude).toBeNull()
      expect(redalyc?.longitude).toBeNull()
      expect(redalyc?.institution_name).toBeNull()

      const dergi = rows.find((r) => r.external_id === '22159')
      expect(dergi?.category).toBe('journal_or_ojs_portal')
      expect(dergi?.latitude).toBeNull()
      expect(dergi?.longitude).toBeNull()

      const uni = rows.find((r) => r.external_id === '50001')
      expect(uni?.category).toBe('institutional_repository')
      expect(uni?.latitude).toBe(51.5074)

      // Verify token stock aggregate anchor
      const stockRow = stockDiff?.added[0] as { doc_count: number; tokens_mid: number }
      expect(stockRow.doc_count).toBe(CORE_PUBLISHED_FREE_FULLTEXT_CORPUS)
      expect(stockRow.tokens_mid).toBe(CORE_PUBLISHED_FREE_FULLTEXT_CORPUS * CORE_TOKENS_PER_DOC_MID)

      // Merge and confirm exact 0-diff offline replay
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
      expect(replay.staged.manifest.status).toBe('ready')
      for (const t of replay.staged.manifest.tables) {
        expect(t.added).toBe(0)
        expect(t.updated).toBe(0)
        expect(t.conflicts).toBe(0)
        expect(t.schemaErrors).toBe(0)
      }
    } finally {
      rmSync(tmpRoot, { recursive: true, force: true })
    }
  })
})
