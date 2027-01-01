import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1107_URL_SUBSTRINGS,
  BANNED_P1107_WRONG_DOIS,
  createPlatformTimingFrameworkAdapter,
  EXCLUDED_CANONICAL_P1107_URLS,
  evaluateBottleneckReadinessGates,
  PLATFORM_TIMING_SOURCES,
  parseTimingPrimaryDocProof,
  parseTimingSecFilingSignals,
  parseWaybackCasualtySnapshot,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P11.07 platform-timing-framework adapter invariants & pure parsers', () => {
  test('declares 67 unique non-bare-root zero-collision src-p1107-* specs free of banned traps, dead 404s, dupes & wrong DOIs', () => {
    expect(PLATFORM_TIMING_SOURCES.length).toBe(67)
    expect(new Set(PLATFORM_TIMING_SOURCES.map((s) => s.source_id)).size).toBe(67)
    expect(new Set(PLATFORM_TIMING_SOURCES.map((s) => s.url)).size).toBe(67)
    expect(new Set(PLATFORM_TIMING_SOURCES.map((s) => s.slug)).size).toBe(67)

    const sec = PLATFORM_TIMING_SOURCES.filter((s) => s.group === 'sec_edgar')
    const wb = PLATFORM_TIMING_SOURCES.filter((s) => s.group === 'wayback_casualty')
    const docs = PLATFORM_TIMING_SOURCES.filter((s) => s.group === 'primary_doc')
    const oa = PLATFORM_TIMING_SOURCES.filter((s) => s.group === 'openalex')
    expect(sec.length).toBe(3)
    expect(wb.length).toBe(3)
    expect(docs.length).toBe(26)
    expect(docs.length + wb.length).toBe(29)
    expect(oa.length).toBe(35)

    const bannedDois = new Set(BANNED_P1107_WRONG_DOIS.map((d) => d.toLowerCase()))
    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1107_URLS)
    expect(bannedDois.size).toBe(12)
    expect(excludedUrls.size).toBe(37)

    for (const spec of PLATFORM_TIMING_SOURCES) {
      expect(spec.source_id.startsWith('src-p1107-')).toBe(true)
      expect(spec.slug.startsWith('p1107-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(excludedUrls.has(spec.url)).toBe(false)
      for (const bad of BANNED_P1107_URL_SUBSTRINGS) {
        expect(spec.url.toLowerCase().includes(bad.toLowerCase())).toBe(false)
      }
      if (spec.expectedDoi) {
        expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      }
      if (spec.group === 'wayback_casualty') {
        expect(/\/web\/\d{14}id_\//.test(spec.url)).toBe(true)
      }
      expect(
        PrimarySourceSchema.safeParse({
          source_id: spec.source_id,
          source_kind: spec.source_kind,
          title: spec.title,
          authors_or_org: spec.authors_or_org,
          published_at: spec.fallbackPublishedAt,
          captured_at: '2026-12-31T00:00:00.000Z',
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

    const existing = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1107Urls = new Set(
      existing.filter((r) => !r.source_id.startsWith('src-p1107-')).map((r) => r.canonical_url)
    )
    for (const spec of PLATFORM_TIMING_SOURCES) {
      expect(nonP1107Urls.has(spec.url)).toBe(false)
    }
  })

  test('pure parsers validate SEC signals, reject WAF/SI stubs, verify Wayback id_ snapshots, and run 3-gate evaluator', () => {
    const fordHtml = `<html><head><title>Ford Q3 2022 10-Q</title></head><body>Ford recorded an impairment on its Argo AI investment of $2.7 billion. ${'filing '.repeat(4000)}</body></html>`
    const secParsed = parseTimingSecFilingSignals(fordHtml, 'Argo AI', 5_000)
    expect(secParsed.expectedTokenMatched).toBe(true)
    expect(secParsed.mentionsImpairment).toBe(true)
    expect(secParsed.mentionsArgo27B).toBe(true)
    expect(() => parseTimingSecFilingSignals(fordHtml, 'MissingEntityToken', 5_000)).toThrow()

    const validDoc = `<html><head><title>AWS S3</title></head><body>${'storage '.repeat(80)}</body></html>`
    expect(parseTimingPrimaryDocProof(validDoc, { url: 'https://aws.amazon.com/blogs/aws/amazon_s3/' }).title).toBe(
      'AWS S3'
    )
    expect(() =>
      parseTimingPrimaryDocProof(
        `<html><head><title>Access Denied</title></head><body>You don't have permission Reference #18.abc ${'x'.repeat(250)}</body></html>`,
        { url: 'https://example.org/doc' }
      )
    ).toThrow()
    expect(() =>
      parseTimingPrimaryDocProof(
        `<html><head><title>NIST</title></head><body>Super Intelligence (SI, formerly known as artificial intelligence or AI) ${'x'.repeat(250)}</body></html>`,
        { url: 'https://www.nist.gov/caisi' }
      )
    ).toThrow()
    expect(() => parseTimingPrimaryDocProof('<html></html>', { url: 'https://example.org/empty' })).toThrow()
    expect(() =>
      parseTimingPrimaryDocProof(
        `<html><head><title>Core ML | Apple Developer Documentation</title><script>${'x'.repeat(18_000)}</script></head><body><noscript>This page requires JavaScript. Please turn on JavaScript in your browser and refresh the page to view its content.</noscript></body></html>`,
        { url: 'https://developer.apple.com/documentation/coreml' }
      )
    ).toThrow(/JS-only shell/i)
    expect(() =>
      parseTimingPrimaryDocProof(
        `<html><head><title>Sparse Doc</title></head><body><p>Sparse body.</p>${'<!-- pad -->'.repeat(60)}</body></html>`,
        { url: 'https://example.org/sparse' }
      )
    ).toThrow(/visible text too short/i)
    expect(
      parseTimingPrimaryDocProof(
        `<!-- {"title": "Core ML"} -->\n# Core ML\n\nIntegrate machine learning models into your app on device. ${'Core ML unified model representation details. '.repeat(20)}`,
        {
          url: 'https://developer.apple.com/documentation/coreml.md',
          requiredSubstrings: ['Core ML', 'machine learning models']
        }
      ).bytes
    ).toBeGreaterThan(500)

    const kiteWb = `<html><head><title>Kite is saying farewell</title></head><body>After years of building AI code completion, Kite is saying farewell. ${'note '.repeat(120)}</body></html>`
    const wbParsed = parseWaybackCasualtySnapshot(kiteWb, {
      source_id: 'src-p1107-kite-shutdown-2022-wb',
      url: 'https://web.archive.org/web/20221117093651id_/https://www.kite.com/blog/product/kite-is-saying-farewell/'
    })
    expect(wbParsed.mentionsShutdownSignal).toBe(true)
    expect(() =>
      parseWaybackCasualtySnapshot(kiteWb, {
        source_id: 'bad-wb',
        url: 'https://web.archive.org/web/20221117093651/https://www.kite.com/blog/product/kite-is-saying-farewell/'
      })
    ).toThrow()

    const readyNow = evaluateBottleneckReadinessGates({
      unlockProbByHorizon: 0.72,
      runwaySurvivesDigestion: true,
      timeCompressionMoatMonths: 36
    })
    expect(readyNow.classification).toBe('ready_now_2026_2028')
    expect(readyNow.pooledPlatformTimingScore).toBeNull()

    const buildNow = evaluateBottleneckReadinessGates({
      unlockProbByHorizon: 0.42,
      runwaySurvivesDigestion: true,
      timeCompressionMoatMonths: 48
    })
    expect(buildNow.classification).toBe('build_now_for_2028_2031')
    expect(buildNow.pooledPlatformTimingScore).toBeNull()

    const longHorizon = evaluateBottleneckReadinessGates({
      unlockProbByHorizon: 0.64,
      runwaySurvivesDigestion: true,
      timeCompressionMoatMonths: 60,
      isPhysicalHardwareHorizon: true
    })
    expect(longHorizon.classification).toBe('long_horizon_2030_2035')

    const quarantine = evaluateBottleneckReadinessGates({
      unlockProbByHorizon: 0.14,
      runwaySurvivesDigestion: true,
      timeCompressionMoatMonths: 36
    })
    expect(quarantine.classification).toBe('premature_quarantine')
    expect(
      evaluateBottleneckReadinessGates({
        unlockProbByHorizon: 0.9,
        runwaySurvivesDigestion: true,
        timeCompressionMoatMonths: 6,
        isNegativeControl: true
      }).classification
    ).toBe('premature_quarantine')
  })

  test('supports deterministic 0-diff mocked fetch replay', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p1107-cache-'))
    const tmpStage = mkdtempSync(join(tmpdir(), 'p1107-stage-'))
    try {
      const adapter = createPlatformTimingFrameworkAdapter()
      const specByUrl = new Map(PLATFORM_TIMING_SOURCES.map((s) => [s.url, s]))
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
              counts_by_year: [{ year: 2025, cited_by_count: 10 }]
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        const repeat = spec.group === 'sec_edgar' ? 8000 : 120
        const token = spec.expectedToken ?? 'farewell'
        const markers = (spec.requiredSubstrings ?? []).join(' ')
        return new Response(
          `<html><head><title>${spec.title}</title></head><body>${token} ${markers} ${'content '.repeat(repeat)}</body></html>`,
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
    } finally {
      rmSync(tmpCache, { recursive: true, force: true })
      rmSync(tmpStage, { recursive: true, force: true })
    }
  }, 30_000)

  test('supports deterministic 0-diff offline replay when canonical src-p1107-* is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1107-sec-workday-10k-fy2026"')) return
    const adapter = createPlatformTimingFrameworkAdapter()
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
