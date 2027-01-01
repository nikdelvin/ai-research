import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1008_WRONG_DOIS,
  buildSoftwareReleaseCyclesAdapter,
  EXCLUDED_CANONICAL_P1008_URLS,
  P1008_MW_BATCH1_TITLES,
  P1008_MW_BATCH2_TITLES,
  parseOpenAlexHistoryWork,
  parsePdfHeaderProof,
  parseWikipediaBatchTitles,
  runAdapter,
  SOFTWARE_RELEASE_CYCLES_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.08 software-release-cycles adapter invariants & offline replay', () => {
  test('declares 90 unique non-bare-root src-p1008-* specs with valid schemas, zero collisions, zero companyfacts, zero live gitclear.com, zero excluded URLs, and zero banned DOIs', () => {
    expect(SOFTWARE_RELEASE_CYCLES_SOURCES.length).toBe(90)
    const ids = new Set(SOFTWARE_RELEASE_CYCLES_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_RELEASE_CYCLES_SOURCES.map((s) => s.url))
    const slugs = new Set(SOFTWARE_RELEASE_CYCLES_SOURCES.map((s) => s.slug))
    expect(ids.size).toBe(90)
    expect(urls.size).toBe(90)
    expect(slugs.size).toBe(90)

    const oa = SOFTWARE_RELEASE_CYCLES_SOURCES.filter((s) => s.group === 'openalex')
    const pdfs = SOFTWARE_RELEASE_CYCLES_SOURCES.filter((s) => s.group === 'pdf')
    const waybacks = SOFTWARE_RELEASE_CYCLES_SOURCES.filter((s) => s.group === 'wayback')
    const mws = SOFTWARE_RELEASE_CYCLES_SOURCES.filter((s) => s.group === 'mediawiki')
    const docs = SOFTWARE_RELEASE_CYCLES_SOURCES.filter((s) => s.group === 'primary_doc')
    expect(oa.length).toBe(52)
    expect(pdfs.length).toBe(2)
    expect(waybacks.length).toBe(2)
    expect(mws.length).toBe(2)
    expect(docs.length).toBe(32)

    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1008_URLS)
    expect(excludedUrls.size).toBe(13)
    const bannedDois = new Set(BANNED_P1008_WRONG_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(4)

    for (const spec of SOFTWARE_RELEASE_CYCLES_SOURCES) {
      expect(spec.source_id.startsWith('src-p1008-')).toBe(true)
      expect(spec.slug.startsWith('p1008-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(spec.url.includes('data.sec.gov/api/xbrl/companyfacts/')).toBe(false)
      if (spec.url.includes('gitclear.com')) {
        expect(spec.url.startsWith('https://web.archive.org/')).toBe(true)
      }
      expect(excludedUrls.has(spec.url)).toBe(false)
      if (spec.expectedDoi) {
        expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      }
      expect(
        PrimarySourceSchema.safeParse({
          source_id: spec.source_id,
          source_kind: spec.source_kind,
          title: spec.title,
          authors_or_org: spec.authors_or_org,
          published_at: spec.fallbackPublishedAt,
          captured_at: '2026-12-30T13:00:00Z',
          canonical_url: spec.url,
          wayback_url: null,
          license_spdx: spec.license_spdx,
          storage_mode: 'metadata_only',
          content_sha256: 'a'.repeat(64),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }).success
      ).toBe(true)
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1008Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1008-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_RELEASE_CYCLES_SOURCES) {
      expect(nonP1008Urls.has(spec.url)).toBe(false)
    }
  })

  test('validates parseOpenAlexHistoryWork historical >= 1900-01-01 preservation and DOI-mismatch rejection', () => {
    const parnas = SOFTWARE_RELEASE_CYCLES_SOURCES.find((s) => s.source_id === 'src-p1008-oa-parnas-1972-modules')
    expect(parnas).toBeDefined()
    if (!parnas) return

    const ok = parseOpenAlexHistoryWork(
      {
        source_id: parnas.source_id,
        group: 'openalex',
        source_kind: parnas.source_kind,
        url: parnas.url,
        license_spdx: parnas.license_spdx,
        title: parnas.title,
        authors_or_org: parnas.authors_or_org,
        fallbackPublishedAt: parnas.fallbackPublishedAt,
        slug: parnas.slug,
        extension: 'json',
        httpProviderId: parnas.httpProviderId,
        expectedDoi: parnas.expectedDoi
      },
      JSON.stringify({
        doi: 'https://doi.org/10.1145/361598.361623',
        title: parnas.title,
        publication_date: '1972-12-01',
        cited_by_count: 5952,
        authorships: [{ author: { display_name: 'David Lorge Parnas' } }],
        counts_by_year: [{ year: 2025, cited_by_count: 140 }]
      }),
      '2026-12-30T13:00:00Z',
      'a'.repeat(64)
    )
    expect(ok.published_at).toBe('1972-12-01')
    expect(ok.license_spdx).toBe('CC0-1.0')
    expect(ok.citation_count).toBe(5952)

    expect(() =>
      parseOpenAlexHistoryWork(
        {
          source_id: parnas.source_id,
          group: 'openalex',
          source_kind: parnas.source_kind,
          url: parnas.url,
          license_spdx: parnas.license_spdx,
          title: parnas.title,
          authors_or_org: parnas.authors_or_org,
          fallbackPublishedAt: parnas.fallbackPublishedAt,
          slug: parnas.slug,
          extension: 'json',
          httpProviderId: parnas.httpProviderId,
          expectedDoi: parnas.expectedDoi
        },
        JSON.stringify({
          doi: 'https://doi.org/10.1145/363347.363387',
          title: 'Wrong paper',
          publication_date: '1968-01-01'
        }),
        '2026-12-30T13:00:00Z',
        'b'.repeat(64)
      )
    ).toThrow(/DOI mismatch/)

    for (const yr of ['1972', '1980', '1986', '1987', '1992', '1997', '1998', '1999']) {
      expect(
        SOFTWARE_RELEASE_CYCLES_SOURCES.some(
          (s) => s.group === 'openalex' && s.fallbackPublishedAt.startsWith(`${yr}-`)
        )
      ).toBe(true)
    }
  })

  test('validates parsePdfHeaderProof and formatversion=2 parseWikipediaBatchTitles guards', () => {
    const validPdf = new Uint8Array(55_000)
    validPdf.set(new TextEncoder().encode('%PDF-1.4\n'), 0)
    expect(parsePdfHeaderProof(validPdf, 50_000).bytes).toBe(55_000)
    expect(() => parsePdfHeaderProof(new Uint8Array(1000), 50_000)).toThrow(/too small/)
    const badMagic = new Uint8Array(55_000)
    badMagic.set(new TextEncoder().encode('<html'), 0)
    expect(() => parsePdfHeaderProof(badMagic, 50_000)).toThrow(/magic header/)

    const validMw = JSON.stringify({
      query: {
        pages: P1008_MW_BATCH1_TITLES.map((t, i) => ({
          pageid: i + 1,
          title: t.replace(/_/g, ' '),
          revisions: [{ timestamp: '2026-12-30T00:00:00Z', size: 12000 }]
        }))
      }
    })
    expect(parseWikipediaBatchTitles(validMw, P1008_MW_BATCH1_TITLES).verifiedTitles.length).toBe(6)
    expect(() =>
      parseWikipediaBatchTitles(
        JSON.stringify({
          query: {
            redirects: [{ from: 'Google Chrome version history', to: 'Google Chrome' }],
            pages: []
          }
        }),
        P1008_MW_BATCH2_TITLES
      )
    ).toThrow(/redirect/)
    expect(() =>
      parseWikipediaBatchTitles(
        JSON.stringify({
          query: {
            pages: [{ title: 'Google Chrome version history', missing: true }]
          }
        }),
        P1008_MW_BATCH2_TITLES
      )
    ).toThrow(/missing/)
    expect(() =>
      parseWikipediaBatchTitles(
        JSON.stringify({
          query: {
            pages: [{ pageid: 1, title: 'Waterfall model', pageprops: { disambiguation: '' } }]
          }
        }),
        P1008_MW_BATCH1_TITLES
      )
    ).toThrow(/disambiguation/)
  })

  test('supports deterministic 0-diff offline replay via mocked fetchFn', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p1008-cache-'))
    const tmpStage = mkdtempSync(join(tmpdir(), 'p1008-stage-'))
    try {
      const adapter = buildSoftwareReleaseCyclesAdapter()
      const specByUrl = new Map(SOFTWARE_RELEASE_CYCLES_SOURCES.map((s) => [s.url, s]))
      const fetchFn = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const spec = specByUrl.get(url)
        if (!spec) return new Response('Not found', { status: 404 })
        if (spec.group === 'openalex') {
          return new Response(
            JSON.stringify({
              doi: `https://doi.org/${spec.expectedDoi ?? ''}`,
              title: spec.title,
              publication_date: spec.fallbackPublishedAt,
              cited_by_count: 100,
              authorships: [{ author: { display_name: spec.authors_or_org } }],
              counts_by_year: [{ year: 2025, cited_by_count: 20 }]
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        if (spec.group === 'pdf') {
          const buf = new Uint8Array(55_000)
          buf.set(new TextEncoder().encode('%PDF-1.4\n'), 0)
          return new Response(buf, { status: 200, headers: { 'content-type': 'application/pdf' } })
        }
        if (spec.group === 'mediawiki') {
          const titles = spec.expectedTitles ?? []
          return new Response(
            JSON.stringify({
              query: {
                pages: titles.map((t, i) => ({
                  pageid: i + 100,
                  title: t.replace(/_/g, ' '),
                  revisions: [{ timestamp: '2026-12-30T00:00:00Z', size: 15000 }]
                }))
              }
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        return new Response(
          `<html><head><title>${spec.title}</title></head><body>${'content '.repeat(100)}</body></html>`,
          { status: 200, headers: { 'content-type': 'text/html' } }
        )
      }

      const run1 = await runAdapter(adapter, {
        rootDir: REPO_ROOT,
        cacheDir: tmpCache,
        stagingBaseDir: tmpStage,
        mode: 'refresh',
        dryRun: true,
        fetchFn
      })
      const run2 = await runAdapter(adapter, {
        rootDir: REPO_ROOT,
        cacheDir: tmpCache,
        stagingBaseDir: tmpStage,
        mode: 'offline',
        dryRun: true
      })
      expect(run1.status).toBe('completed')
      expect(run2.status).toBe('completed')
      if (run1.status !== 'completed' || run2.status !== 'completed') return
      const s1 = run1.staged.manifest.tables.find((t) => t.table === 'sources')
      const s2 = run2.staged.manifest.tables.find((t) => t.table === 'sources')
      expect(s1?.conflicts).toBe(0)
      expect(s1?.schemaErrors).toBe(0)
      expect(s2?.conflicts).toBe(0)
      expect(s2?.schemaErrors).toBe(0)
      expect(run1.staged.manifest.tables.length).toBe(1)
    } finally {
      rmSync(tmpCache, { recursive: true, force: true })
      rmSync(tmpStage, { recursive: true, force: true })
    }
  }, 30_000)

  test('supports deterministic 0-diff offline replay when canonical src-p1008-* is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1008-oa-parnas-1972-modules"')) return
    const adapter = buildSoftwareReleaseCyclesAdapter()
    const run1 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    const run2 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    expect(run1.status).toBe('completed')
    expect(run2.status).toBe('completed')
    if (run1.status !== 'completed' || run2.status !== 'completed') return
    for (const r of [run1, run2]) {
      const s = r.staged.manifest.tables.find((x) => x.table === 'sources')
      expect(s?.added).toBe(0)
      expect(s?.updated).toBe(0)
      expect(s?.conflicts).toBe(0)
      expect(s?.schemaErrors).toBe(0)
    }
  }, 30_000)
})
