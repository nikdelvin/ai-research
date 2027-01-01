import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  BANNED_P1006_WRONG_DOIS,
  buildSoftwareMonetizationForensicsAdapter,
  EXCLUDED_CANONICAL_P1006_OA_IDS,
  parseEcPresscornerDocument,
  parseOpenAlexHistoryWork,
  parseSecFilingHtmlProof,
  runAdapter,
  SOFTWARE_MONETIZATION_FORENSICS_SOURCES
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P10.06 software-monetization-forensics adapter invariants & offline replay', () => {
  test('declares 63 unique non-bare-root src-p1006-* specs with zero collisions, zero companyfacts, zero canonical OA dupes, and zero wrong DOIs', () => {
    expect(SOFTWARE_MONETIZATION_FORENSICS_SOURCES.length).toBe(63)
    const ids = new Set(SOFTWARE_MONETIZATION_FORENSICS_SOURCES.map((s) => s.source_id))
    const urls = new Set(SOFTWARE_MONETIZATION_FORENSICS_SOURCES.map((s) => s.url))
    const slugs = new Set(SOFTWARE_MONETIZATION_FORENSICS_SOURCES.map((s) => s.slug))
    expect(ids.size).toBe(63)
    expect(urls.size).toBe(63)
    expect(slugs.size).toBe(63)

    const oa = SOFTWARE_MONETIZATION_FORENSICS_SOURCES.filter((s) => s.group === 'openalex')
    const sec = SOFTWARE_MONETIZATION_FORENSICS_SOURCES.filter((s) => s.group === 'sec_edgar')
    const docs = SOFTWARE_MONETIZATION_FORENSICS_SOURCES.filter(
      (s) => s.group === 'primary_doc' || s.group === 'wayback'
    )
    expect(oa.length).toBe(32)
    expect(sec.length).toBe(16)
    expect(docs.length).toBe(15)

    const bannedDois = new Set(BANNED_P1006_WRONG_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(8)
    expect(EXCLUDED_CANONICAL_P1006_OA_IDS.length).toBe(7)

    for (const spec of SOFTWARE_MONETIZATION_FORENSICS_SOURCES) {
      expect(spec.source_id.startsWith('src-p1006-')).toBe(true)
      expect(spec.slug.startsWith('p1006-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(spec.url.includes('data.sec.gov/api/xbrl/companyfacts/')).toBe(false)
      for (const exId of EXCLUDED_CANONICAL_P1006_OA_IDS) {
        expect(spec.url.includes(exId)).toBe(false)
      }
      if (spec.expectedDoi) {
        expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      }
    }

    for (const secSpec of sec) {
      expect(secSpec.url).toMatch(/^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/\d+\//)
      expect(secSpec.license_spdx).toBe('Public-Domain')
      expect(secSpec.httpProviderId).toBe('sec-edgar-cohort')
    }

    const srcLines = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1006Urls = new Set(
      srcLines.filter((r) => !r.source_id.startsWith('src-p1006-')).map((r) => r.canonical_url)
    )
    for (const spec of SOFTWARE_MONETIZATION_FORENSICS_SOURCES) {
      expect(nonP1006Urls.has(spec.url)).toBe(false)
    }
  })

  test('validates parseOpenAlexHistoryWork DOI lock and historical >= 1900-01-01 dates', () => {
    const coase = SOFTWARE_MONETIZATION_FORENSICS_SOURCES.find(
      (s) => s.source_id === 'src-p1006-oa-coase-1972-durability'
    )
    expect(coase).toBeDefined()
    if (!coase) return

    const ok = parseOpenAlexHistoryWork(
      coase,
      JSON.stringify({
        doi: 'https://doi.org/10.1086/466731',
        title: 'Durability and Monopoly',
        publication_date: '1972-04-01',
        cited_by_count: 1822,
        authorships: [{ author: { display_name: 'R. H. Coase' } }],
        counts_by_year: [{ year: 2025, cited_by_count: 100 }]
      }),
      '2026-12-30T11:00:00Z',
      'a'.repeat(64)
    )
    expect(ok.published_at).toBe('1972-04-01')
    expect(ok.license_spdx).toBe('CC0-1.0')
    expect(ok.citation_count).toBe(1822)

    expect(() =>
      parseOpenAlexHistoryWork(
        coase,
        JSON.stringify({
          doi: 'https://doi.org/10.1287/mnsc.1070.0743',
          title: 'Wrong paper',
          publication_date: '2007-01-01'
        }),
        '2026-12-30T11:00:00Z',
        'b'.repeat(64)
      )
    ).toThrow(/DOI mismatch/)

    for (const yr of ['1972', '1982', '1986', '1989', '1995', '1996', '1998', '1999']) {
      expect(
        SOFTWARE_MONETIZATION_FORENSICS_SOURCES.some(
          (s) => s.group === 'openalex' && s.fallbackPublishedAt.startsWith(`${yr}-`)
        )
      ).toBe(true)
    }
  })

  test('validates parseEcPresscornerDocument and parseSecFilingHtmlProof reject stubs and SPA shells', () => {
    const ecGood = JSON.stringify({
      docuLanguageResource: {
        reference: 'IP/23/3777',
        title: 'Commission clears acquisition of VMware by Broadcom',
        htmlContent: '<p>'.padEnd(600, 'x')
      }
    })
    expect(parseEcPresscornerDocument(ecGood).reference).toBe('IP/23/3777')
    expect(() => parseEcPresscornerDocument('<html><body><app-root></app-root></body></html>')).toThrow()
    expect(() => parseEcPresscornerDocument(JSON.stringify({ reference: 'IP/99/0000', pad: 'x'.repeat(600) }))).toThrow(
      /IP\/23\/3777/
    )

    const secGood = `<html><head><title>Form 10-K</title></head><body>${'Annual Report '.repeat(900)}</body></html>`
    expect(parseSecFilingHtmlProof(secGood).bytes).toBeGreaterThanOrEqual(10_000)
    expect(() => parseSecFilingHtmlProof('<html><title>Too small</title></html>')).toThrow(/too small/)
    expect(() =>
      parseSecFilingHtmlProof(
        `<html><head><title>SEC.gov | Request Rate Threshold Exceeded</title></head><body>${'x'.repeat(12_000)}</body></html>`
      )
    ).toThrow(/stub/)
  })

  test('supports deterministic 0-diff offline replay via mocked fetchFn', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p1006-cache-'))
    const tmpStage = mkdtempSync(join(tmpdir(), 'p1006-stage-'))
    try {
      const adapter = buildSoftwareMonetizationForensicsAdapter()
      const specByUrl = new Map(SOFTWARE_MONETIZATION_FORENSICS_SOURCES.map((s) => [s.url, s]))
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
        if (spec.group === 'sec_edgar') {
          return new Response(
            `<html><head><title>${spec.title}</title></head><body>${'10-K data '.repeat(1200)}</body></html>`,
            {
              status: 200,
              headers: { 'content-type': 'text/html' }
            }
          )
        }
        if (spec.source_id === 'src-p1006-ec-broadcom-vmware-api') {
          return new Response(JSON.stringify({ reference: 'IP/23/3777', body: 'x'.repeat(700) }), {
            status: 200,
            headers: { 'content-type': 'application/json' }
          })
        }
        return new Response(
          `<html><head><title>${spec.title}</title></head><body>${(spec.requiredSubstrings ?? []).join(' ')} ${'content '.repeat(100)}</body></html>`,
          {
            status: 200,
            headers: { 'content-type': 'text/html' }
          }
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

  test('supports deterministic 0-diff offline replay when canonical src-p1006-* is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1006-oa-coase-1972-durability"')) return
    const adapter = buildSoftwareMonetizationForensicsAdapter()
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
