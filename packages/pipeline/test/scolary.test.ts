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
  createScolaryAdapter,
  decodeAstroTupleValue,
  extractScolaryCategoryTools,
  parseArxivMonthlySubmissionsCsv,
  parseGenBankReleaseNotes,
  runAdapter,
  sanitizeScolarySlugId
} from '../src/index.ts'
import { mergeStagedRun } from '../src/staging.ts'

const REPO_ROOT = join(import.meta.dir, '..', '..', '..')

const buildMockCategoryHtml = (tools: readonly Record<string, unknown>[]): string => {
  const encode = (v: unknown): unknown => {
    if (v === null || v === undefined) return [0]
    if (Array.isArray(v)) return [1, v.map(encode)]
    if (typeof v === 'object') {
      const obj: Record<string, unknown> = {}
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) obj[k] = encode(val)
      return [0, obj]
    }
    return [0, v]
  }
  const propsJson = JSON.stringify({ tools: encode(tools) }).replace(/"/g, '&quot;')
  return `<!doctype html><html><body><astro-island component-url="/_astro/Tools.js" props="${propsJson}"></astro-island></body></html>`
}

describe('P3.03 Scolary Astro decoder & preprint/bio-bank harvester', () => {
  test('decodes Astro typed tuples ([0, val], [1, arr], [0]=null), arXiv monthly CSV, and GenBank gbrel.txt', () => {
    expect(
      decodeAstroTupleValue([
        1,
        [
          [
            0,
            {
              slug: [0, 'base-(bielefeld)'],
              isFree: [0, true],
              fieldOfScience: [0]
            }
          ]
        ]
      ])
    ).toEqual([{ slug: 'base-(bielefeld)', isFree: true, fieldOfScience: null }])

    expect(sanitizeScolarySlugId('base-(bielefeld-academic-search-engine)')).toBe(
      'base-bielefeld-academic-search-engine'
    )

    const csv = 'month,submissions,historical_delta\n2026-11-01,40000,0\n2026-12-01,41457,0\n'
    expect(parseArxivMonthlySubmissionsCsv(csv)).toEqual({
      totalSubmissions: 81_457,
      monthsCount: 2,
      latestMonth: '2026-12-01',
      latestMonthSubmissions: 41_457
    })

    const gbrel = `GBREL.TXT          Genetic Sequence Data Bank
                          December 15 2026
                NCBI-GenBank Flat File Release 275.0
  270832765 sequences,  9988035330566 bases, for traditional GenBank records
 6898588046 sequences, 57753470381215 bases, for set-based (WGS/TSA/TLS) records`
    expect(parseGenBankReleaseNotes(gbrel)).toEqual({
      releaseVersion: '275.0',
      releaseDateLabel: 'December 15 2026',
      traditionalSequences: 270_832_765,
      traditionalBases: 9_988_035_330_566,
      wgsSequences: 6_898_588_046,
      wgsBases: 57_753_470_381_215
    })

    const html = buildMockCategoryHtml([
      {
        slug: 'academia.edu',
        name: 'Academia.edu',
        description: 'Commercial\u00a0network for academics.',
        category: 'publishing',
        categoryName: 'Publishing',
        isFree: true,
        isOpenSource: false,
        fieldOfScience: null
      }
    ])
    const extracted = extractScolaryCategoryTools(html)
    expect(extracted).toHaveLength(1)
    expect(extracted[0]?.description).toBe('Commercial network for academics.')
    expect(extracted[0]?.fieldOfScience).toBeNull()
  })

  test('deduplicates Scolary categories, refreshes 6 training_sources & 5 bio/preprint token rows, and replays with 0 diffs', async () => {
    const tmpRoot = mkdtempSync(join(tmpdir(), 'ai-research-scolary-test-'))
    try {
      mkdirSync(join(tmpRoot, 'data', 'registries'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmpRoot, 'data', 'corpora', 'directories'), { recursive: true })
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
      writeFileSync(join(tmpRoot, 'data', 'corpora', 'directories', 'scolary-tools.jsonl'), '')
      writeFileSync(join(tmpRoot, 'data', 'audits', 'prisma-logs.jsonl'), '')

      const planningHtml = buildMockCategoryHtml([
        {
          slug: 'alltrials',
          name: 'AllTrials',
          description: 'Preregistration of clinical trials',
          category: 'exploring',
          categoryName: 'Exploring',
          isFree: true,
          isOpenSource: false,
          fieldOfScience: 'Health'
        }
      ])
      const exploringHtml = buildMockCategoryHtml([
        {
          slug: 'alltrials',
          name: 'AllTrials',
          description: 'Preregistration of clinical trials',
          category: 'exploring',
          categoryName: 'Exploring',
          isFree: true,
          isOpenSource: false,
          fieldOfScience: 'Health'
        },
        {
          slug: 'base-(bielefeld-academic-search-engine)',
          name: 'BASE',
          description: 'Academic search engine.',
          category: 'exploring',
          categoryName: 'Exploring',
          isFree: true,
          isOpenSource: true,
          fieldOfScience: null
        }
      ])

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        if (url.endsWith('/category/planning'))
          return new Response(planningHtml, { headers: { 'content-type': 'text/html' } })
        if (url.endsWith('/category/exploring'))
          return new Response(exploringHtml, { headers: { 'content-type': 'text/html' } })
        if (url.includes('get_monthly_submissions'))
          return new Response('month,submissions,historical_delta\n2026-12-01,3300000,0\n')
        if (url.includes('db=pubmed')) return Response.json({ esearchresult: { count: '41640000' } })
        if (url.includes('db=pmc') && url.includes('open+access'))
          return Response.json({ esearchresult: { count: '8500000' } })
        if (url.includes('db=pmc')) return Response.json({ esearchresult: { count: '12900000' } })
        if (url.includes('/details/biorxiv/'))
          return Response.json({ messages: [{ count_new_papers: '367500', total: '505000' }] })
        if (url.includes('/details/medrxiv/'))
          return Response.json({ messages: [{ count_new_papers: '94600', total: '117500' }] })
        if (url.includes('S4393918830')) return Response.json({ works_count: 13_800 })
        if (url.includes('S4210172589')) return Response.json({ meta: { count: 910_000 } })
        if (url.includes('zenodo.org') && url.includes('type=publication'))
          return Response.json({ hits: { total: 5_390_000 } })
        if (url.includes('zenodo.org')) return Response.json({ hits: { total: 8_190_000 } })
        if (url.includes('archives-ouvertes.fr')) return Response.json({ response: { numFound: 4_800_000 } })
        if (url.includes('doaj.org')) return Response.json({ total: 14_250_000 })
        if (url.includes('openaire.eu')) return Response.json({ response: { header: { total: { $: 242_790_000 } } } })
        if (url.includes('rcsb.org')) return Response.json(['1A00', '1A01', '1A02'])
        if (url.includes('uniprot.org')) {
          return Response.json({
            facets: [
              {
                name: 'reviewed',
                values: [
                  { value: 'true', count: 576_000 },
                  { value: 'false', count: 153_600_000 }
                ]
              }
            ],
            results: []
          })
        }
        if (url.includes('gbrel.txt')) {
          return new Response(
            'Genetic Sequence Data Bank\nDecember 15 2026\nNCBI-GenBank Flat File Release 275.0\n270000000 sequences, 10000000000000 bases, for traditional GenBank records\n6800000000 sequences, 57000000000000 bases, for set-based (WGS/TSA/TLS) records\n'
          )
        }
        return new Response('Not found', { status: 404 })
      }

      const adapter = createScolaryAdapter({ categories: ['planning', 'exploring'] })
      const res = await runAdapter(adapter, {
        rootDir: tmpRoot,
        mode: 'refresh',
        fetchFn: mockFetch,
        nowFn: () => new Date('2026-12-25T19:15:00Z'),
        sleepFn: async () => {}
      })

      expect(res.status).toBe('completed')
      if (res.status !== 'completed') return
      expect(res.staged.manifest.status).toBe('ready')
      expect(res.staged.manifest.prismaWarnings).toHaveLength(0)

      const scolaryDiff = res.staged.tableDiffs.find((d) => d.table === 'scolary_tools')
      const stockDiff = res.staged.tableDiffs.find((d) => d.table === 'field_token_stock')
      const srcDiff = res.staged.tableDiffs.find((d) => d.table === 'sources')
      const trainDiff = res.staged.tableDiffs.find((d) => d.table === 'training_sources')

      // 3 raw entries across 2 categories -> 1 deduped -> 2 unique tools
      expect(scolaryDiff?.added.length).toBe(2)
      expect(stockDiff?.added.length).toBe(5)
      expect(srcDiff?.added.length).toBe(2)
      expect(trainDiff?.updated.length).toBe(6)

      const tools = (scolaryDiff?.added ?? []) as readonly SubProviderRecord[]
      for (const t of tools) expect(SubProviderRecordSchema.safeParse(t).success).toBe(true)
      for (const s of stockDiff?.added ?? []) expect(FieldTokenStockObservationSchema.safeParse(s).success).toBe(true)
      for (const s of srcDiff?.added ?? []) expect(PrimarySourceSchema.safeParse(s).success).toBe(true)

      const baseTool = tools.find((t) => t.record_id === 'scolary-base-bielefeld-academic-search-engine')
      expect(baseTool?.is_open_source).toBe(true)
      expect(baseTool?.description).toBe('Academic search engine.')

      // Verify experimental bio-sequence row strictly excludes synthetic AlphaFold predictions
      const bioStock = (stockDiff?.added ?? []).find(
        (r) => (r as { source_id: string }).source_id === 'src/bio-sequence-banks'
      ) as {
        doc_count: number
        tokens_low: number
        tokens_mid: number
        tokens_high: number
      }
      expect(bioStock.doc_count).toBe(270_000_000 + 154_176_000 + 3)
      expect(bioStock.tokens_low).toBeLessThan(bioStock.tokens_mid)
      expect(bioStock.tokens_mid).toBeLessThan(bioStock.tokens_high)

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
