import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SoftwareProductCohortSchema } from '@ai-research/schema'
import {
  buildSoftwareCohortDesktopAdapter,
  classifyCohortEra,
  extractPrimaryDocProof,
  parseOpenAlexHistoryWork,
  parseSecSubmissionsJson,
  parseWikipediaBatchTitles,
  runAdapter,
  SOFTWARE_COHORT_DESKTOP_PRODUCTS,
  SOFTWARE_COHORT_DESKTOP_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.03 software-cohort-desktop adapter parsers & invariants', () => {
  test('declares 58 unique non-bare-root src-p1003-* specs with zero collisions vs canonical non-P10.03 sources', () => {
    expect(SOFTWARE_COHORT_DESKTOP_SOURCES.length).toBe(58)
    const ids = new Set(SOFTWARE_COHORT_DESKTOP_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_COHORT_DESKTOP_SOURCES.map((s) => s.url))
    expect(ids.size).toBe(58)
    expect(urls.size).toBe(58)

    for (const spec of SOFTWARE_COHORT_DESKTOP_SOURCES) {
      expect(spec.source_id.startsWith('src-p1003-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1003Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1003-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_COHORT_DESKTOP_SOURCES) {
      expect(nonP1003Urls.has(spec.url)).toBe(false)
    }

    const wpBatch6 = SOFTWARE_COHORT_DESKTOP_SOURCES.find((s) => s.source_id === 'src-p1003-wp-batch6-devtools-ai')
    expect(wpBatch6?.url).toContain('Visual_Caf%C3%A9')
    expect(wpBatch6?.url).not.toContain('%25C3%25A9')

    const wikiTitleCount = SOFTWARE_COHORT_DESKTOP_SOURCES.filter((s) => s.group === 'wikipedia_batch').reduce(
      (sum, s) => sum + (s.expectedTitles?.length ?? 0),
      0
    )
    expect(wikiTitleCount).toBe(91)
  })

  test('validates 96-product Cohort 1 anti-survivorship, FK, era_class, and 100% source-citation invariants', () => {
    expect(SOFTWARE_COHORT_DESKTOP_PRODUCTS.length).toBe(96)
    const orgs = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data/registries/orgs.yaml'), 'utf-8')) as {
      id: string
    }[]
    const orgIds = new Set(orgs.map((o) => o.id))
    const sourceIds = new Set(SOFTWARE_COHORT_DESKTOP_SOURCES.map((s) => s.source_id))
    const citedIds = new Set<string>()
    const productIds = new Set<string>()

    const lifecycleCounts = new Map<string, number>()
    const eraCounts = new Map<string, number>()
    const revCounts = new Map<string, number>()
    let perpToSub = 0

    for (const p of SOFTWARE_COHORT_DESKTOP_PRODUCTS) {
      expect(productIds.has(p.product_id)).toBe(false)
      productIds.add(p.product_id)
      expect(orgIds.has(p.vendor_org_id)).toBe(true)
      expect(p.source_ids.length).toBeGreaterThanOrEqual(2)
      expect(new Set(p.source_ids).size).toBe(p.source_ids.length)
      for (const sid of p.source_ids) {
        expect(sourceIds.has(sid)).toBe(true)
        citedIds.add(sid)
      }

      const era = classifyCohortEra(p.release_year, p.lifecycle_status, p.failure_or_exit_year, p.product_id)
      const parsed = SoftwareProductCohortSchema.safeParse({
        ...p,
        segment: 'desktop_creative_os_devtools',
        era_class: era
      })
      expect(parsed.success).toBe(true)

      lifecycleCounts.set(p.lifecycle_status, (lifecycleCounts.get(p.lifecycle_status) ?? 0) + 1)
      eraCounts.set(era, (eraCounts.get(era) ?? 0) + 1)
      revCounts.set(p.ownership_revocability_tier, (revCounts.get(p.ownership_revocability_tier) ?? 0) + 1)

      if (
        p.initial_monetization_model === 'perpetual_owned' &&
        (p.current_monetization_model === 'seat_subscription' || p.current_monetization_model === 'annual_license_key')
      ) {
        perpToSub += 1
        expect(p.pricing_shift_year).not.toBeNull()
        expect((p.pricing_shift_summary ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
      if (p.lifecycle_status === 'sunset' || p.lifecycle_status === 'failed_bankrupt') {
        expect(p.failure_or_exit_year).not.toBeNull()
        expect((p.failure_mechanism ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
      if (p.lifecycle_status === 'acquired') {
        expect(p.failure_or_exit_year).not.toBeNull()
      }
      if (p.lifecycle_status === 'active' || p.lifecycle_status === 'zombie') {
        expect(p.failure_or_exit_year).toBeNull()
      }
      if (p.lifecycle_status === 'zombie') {
        expect((p.failure_mechanism ?? '').trim().length).toBeGreaterThanOrEqual(40)
      }
    }

    expect(lifecycleCounts.get('active')).toBe(42)
    expect(lifecycleCounts.get('acquired')).toBe(8)
    expect(lifecycleCounts.get('zombie')).toBe(11)
    expect(lifecycleCounts.get('sunset')).toBe(26)
    expect(lifecycleCounts.get('failed_bankrupt')).toBe(9)
    expect(eraCounts.get('pre_ai')).toBe(34)
    expect(eraCounts.get('spanning')).toBe(57)
    expect(eraCounts.get('ai_era')).toBe(5)
    expect(revCounts.get('offline_perpetual')).toBe(35)
    expect(revCounts.get('drm_tethered')).toBe(40)
    expect(revCounts.get('cloud_revocable')).toBe(21)
    expect(perpToSub).toBe(23)
    expect(citedIds.size).toBe(58)
  })

  test('parses OpenAlex DOI-locked works, SEC submissions, Wikipedia batches, and HTML proofs', () => {
    const oaSpec = SOFTWARE_COHORT_DESKTOP_SOURCES[0]
    expect(oaSpec).toBeDefined()
    if (!oaSpec) return
    const validOa = parseOpenAlexHistoryWork(
      oaSpec,
      JSON.stringify({
        doi: 'https://doi.org/10.1111/1467-6451.00088',
        title: 'Technological Competition and the Structure of the Computer Industry',
        publication_date: '1999-03-01',
        cited_by_count: 678,
        authorships: [{ author: { display_name: 'Timothy F. Bresnahan' } }]
      }),
      '2026-12-30T09:00:00Z',
      'a'.repeat(64)
    )
    expect(validOa.citation_count).toBe(678)
    expect(validOa.storage_mode).toBe('metadata_only')
    expect(() =>
      parseOpenAlexHistoryWork(
        oaSpec,
        JSON.stringify({ doi: 'https://doi.org/10.1000/wrong', publication_date: '1999-03-01' }),
        '2026-12-30T09:00:00Z',
        'a'.repeat(64)
      )
    ).toThrow(/DOI mismatch/)

    const oldOa = parseOpenAlexHistoryWork(
      oaSpec,
      JSON.stringify({
        doi: 'https://doi.org/10.1111/1467-6451.00088',
        publication_date: '1899-01-01',
        cited_by_count: 10
      }),
      '2026-12-30T09:00:00Z',
      'a'.repeat(64)
    )
    expect(oldOa.published_at).toBe(oaSpec.fallbackPublishedAt)

    const sec = parseSecSubmissionsJson(
      JSON.stringify({
        cik: '0000796343',
        name: 'ADOBE INC.',
        tickers: ['ADBE'],
        filings: { recent: { form: ['10-K'] } }
      }),
      '0000796343'
    )
    expect(sec.name).toBe('ADOBE INC.')
    expect(() =>
      parseSecSubmissionsJson(
        JSON.stringify({ cik: '0000000001', name: 'WRONG', filings: { recent: { form: ['10-K'] } } }),
        '0000796343'
      )
    ).toThrow(/CIK mismatch/)

    const wiki = parseWikipediaBatchTitles(
      JSON.stringify({ query: { pages: { '1': { pageid: 10, title: 'VisiCalc' } } } }),
      ['VisiCalc']
    )
    expect(wiki.verifiedTitles).toEqual(['VisiCalc'])
    expect(() =>
      parseWikipediaBatchTitles(
        JSON.stringify({ query: { redirects: [{ from: 'A', to: 'B' }], pages: { '1': { pageid: 1, title: 'B' } } } }),
        ['B']
      )
    ).toThrow(/redirect/)
    expect(() =>
      parseWikipediaBatchTitles(
        JSON.stringify({
          query: { pages: { '1': { pageid: 1, title: 'Invision', pageprops: { disambiguation: '' } } } }
        }),
        ['Invision']
      )
    ).toThrow(/disambiguation/)

    expect(
      extractPrimaryDocProof(`<html><head><title>Official Notice</title></head><body>${'x'.repeat(220)}</body></html>`)
        .title
    ).toBe('Official Notice')
    expect(() =>
      extractPrimaryDocProof(`<html><head><title>Just a moment...</title></head><body>${'x'.repeat(220)}</body></html>`)
    ).toThrow(/anti-bot/)

    const apertureSpec = SOFTWARE_COHORT_DESKTOP_SOURCES.find((s) => s.source_id === 'src-p1003-apple-aperture-eol')
    expect(apertureSpec?.url).toBe('https://support.apple.com/en-us/100504')
    expect(apertureSpec?.url.includes('102561')).toBe(false)
    expect(
      extractPrimaryDocProof(
        `<html><head><title>Migrate your Aperture library</title><link rel="canonical" href="https://support.apple.com/en-us/100504" /></head><body>Aperture Photos macOS Catalina ${'x'.repeat(200)}</body></html>`,
        200,
        {
          sourceUrl: 'https://support.apple.com/en-us/100504',
          requiredSubstrings: ['Aperture', 'Photos', 'macOS Catalina'],
          forbiddenSubstrings: ['error 9', '4013'],
          rejectBareRootCanonical: true
        }
      ).title
    ).toContain('Aperture')
    expect(() =>
      extractPrimaryDocProof(
        `<html><head><title>iPhone restore</title></head><body>If you see error 9 or 4013 ${'x'.repeat(200)}</body></html>`,
        200,
        {
          requiredSubstrings: ['Aperture'],
          forbiddenSubstrings: ['error 9', '4013']
        }
      )
    ).toThrow(/missing required authenticity substring/)
    expect(() =>
      extractPrimaryDocProof(
        `<html><head><title>Aperture</title></head><body>Aperture Photos error 9 ${'x'.repeat(200)}</body></html>`,
        200,
        {
          requiredSubstrings: ['Aperture'],
          forbiddenSubstrings: ['error 9']
        }
      )
    ).toThrow(/forbidden wrong-article/)
    expect(() =>
      extractPrimaryDocProof(
        `<html><head><title>Adobe Newsroom</title><link rel="canonical" href="https://news.adobe.com/" /></head><body>${'x'.repeat(200)}</body></html>`,
        200,
        {
          sourceUrl: 'https://news.adobe.com/news/2013',
          rejectBareRootCanonical: true
        }
      )
    ).toThrow(/homepage\/index canonical/)
    expect(() =>
      extractPrimaryDocProof(
        `<html><head><title>SketchUp Blog</title><link rel="canonical" href="https://sketchup.trimble.com/en/blog" /></head><body>${'x'.repeat(200)}</body></html>`,
        200,
        {
          sourceUrl: 'https://blog.sketchup.com/article/old',
          rejectBareRootCanonical: true
        }
      )
    ).toThrow(/homepage\/index canonical/)
    expect(
      extractPrimaryDocProof(
        `<html><head><title>ONCE</title><link rel="canonical" href="https://once.com/" /></head><body>ONCE 37signals ${'x'.repeat(200)}</body></html>`,
        200,
        {
          sourceUrl: 'https://once.com/',
          requiredSubstrings: ['ONCE', '37signals'],
          rejectBareRootCanonical: false
        }
      ).title
    ).toBe('ONCE')

    expect(classifyCohortEra(2023, 'active', null, 'cursor-ide')).toBe('ai_era')
    expect(classifyCohortEra(1993, 'acquired', 1999, 'metrowerks-codewarrior')).toBe('pre_ai')
    expect(classifyCohortEra(2002, 'acquired', 2019, 'red-hat-enterprise-linux')).toBe('spanning')
    expect(classifyCohortEra(1989, 'acquired', 2019, 'lotus-notes')).toBe('spanning')
    expect(classifyCohortEra(2019, 'sunset', 2022, 'kite-ai-autocomplete')).toBe('pre_ai')
  })

  test('supports deterministic 0-diff offline replay when canonical cohort is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const cohortText = readFileSync(join(REPO_ROOT, 'data/software/product-cohort.jsonl'), 'utf-8').trim()
    if (cohortText.length === 0) return
    const adapter = buildSoftwareCohortDesktopAdapter()
    const run1 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    const run2 = await runAdapter(adapter, { rootDir: REPO_ROOT, mode: 'offline', dryRun: true })
    expect(run1.status).toBe('completed')
    expect(run2.status).toBe('completed')
    if (run1.status !== 'completed' || run2.status !== 'completed') return

    for (const table of ['sources', 'software_product_cohort'] as const) {
      const s1 = run1.staged.manifest.tables.find((x) => x.table === table)
      const s2 = run2.staged.manifest.tables.find((x) => x.table === table)
      expect(s1?.conflicts ?? 0).toBe(0)
      expect(s1?.schemaErrors ?? 0).toBe(0)
      expect(s2?.added ?? 0).toBe(0)
      expect(s2?.updated ?? 0).toBe(0)
      expect(s2?.conflicts ?? 0).toBe(0)
    }
  }, 30_000)
})
