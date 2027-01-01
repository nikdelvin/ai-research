import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1104_URL_SUBSTRINGS,
  BANNED_P1104_WRONG_DOIS,
  BUILD_VS_BUY_MOATS_SOURCES,
  createBuildVsBuyMoatsAdapter,
  EXCLUDED_CANONICAL_P1104_URLS,
  extractCheggFilingDisclosures,
  extractKlarna20fDisclosures,
  extractVeevaSalesforceMigration,
  parseFedRampMarketplaceStats,
  parseMenloBuildVsBuyStats,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P11.04 build-vs-buy-moats adapter invariants & pure parsers', () => {
  test('declares 64 unique non-bare-root zero-collision src-p1104-* specs free of banned hosts, 6-K wrappers, duplicates & wrong DOIs', () => {
    expect(BUILD_VS_BUY_MOATS_SOURCES.length).toBe(64)
    expect(new Set(BUILD_VS_BUY_MOATS_SOURCES.map((s) => s.source_id)).size).toBe(64)
    expect(new Set(BUILD_VS_BUY_MOATS_SOURCES.map((s) => s.url)).size).toBe(64)
    expect(new Set(BUILD_VS_BUY_MOATS_SOURCES.map((s) => s.slug)).size).toBe(64)

    const sec = BUILD_VS_BUY_MOATS_SOURCES.filter((s) => s.group === 'sec_edgar')
    const oa = BUILD_VS_BUY_MOATS_SOURCES.filter((s) => s.group === 'openalex')
    const reg = BUILD_VS_BUY_MOATS_SOURCES.filter(
      (s) =>
        s.group !== 'sec_edgar' && s.group !== 'openalex' && s.source_kind !== 'lab_blog' && s.source_kind !== 'dataset'
    )
    const fedramp = BUILD_VS_BUY_MOATS_SOURCES.filter((s) => s.group === 'fedramp_json')
    expect(sec.length).toBe(7)
    expect(oa.length).toBe(32)
    expect(reg.length + fedramp.length).toBe(17)

    const bannedDois = new Set(BANNED_P1104_WRONG_DOIS.map((d) => d.toLowerCase()))
    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1104_URLS)
    expect(bannedDois.size).toBe(8)
    expect(excludedUrls.size).toBe(10)

    for (const spec of BUILD_VS_BUY_MOATS_SOURCES) {
      expect(spec.source_id.startsWith('src-p1104-')).toBe(true)
      expect(spec.slug.startsWith('p1104-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(excludedUrls.has(spec.url)).toBe(false)
      for (const bad of BANNED_P1104_URL_SUBSTRINGS) {
        expect(spec.url.toLowerCase().includes(bad.toLowerCase())).toBe(false)
      }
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
    const nonP1104Urls = new Set(
      existing.filter((r) => !r.source_id.startsWith('src-p1104-')).map((r) => r.canonical_url)
    )
    for (const spec of BUILD_VS_BUY_MOATS_SOURCES) {
      expect(nonP1104Urls.has(spec.url)).toBe(false)
    }
  })

  test('pure parsers extract FedRAMP, Klarna 20-F, Chegg, Veeva, and Menlo disclosures accurately', () => {
    const fed = parseFedRampMarketplaceStats(
      JSON.stringify({
        data: {
          Products: [
            { name: 'Office 365 GCC', status: 'FedRAMP Authorized', impact_level: 'Moderate', authorizations: 88 },
            { name: 'CrowdStrike Falcon', status: 'FedRAMP Authorized', impact_level: 'High', authorizations: 33 },
            { name: 'Example Ready', status: 'FedRAMP Ready', impact_level: 'Moderate', authorizations: 0 }
          ]
        }
      })
    )
    expect(fed.total).toBe(3)
    expect(fed.authorizedCount).toBe(2)
    expect(fed.byImpact.Moderate).toBe(1)
    expect(fed.byImpact.High).toBe(1)
    expect(fed.bellwetherReuses['Microsoft 365 GCC']).toBe(88)
    expect(fed.bellwetherReuses.CrowdStrike).toBe(33)

    const klar = extractKlarna20fDisclosures(
      '<p>Full-time employees: 4,352 in 2023, 3,422 in 2024, and 2,831 in 2025. Revenue per employee rose from $344,000 to $1,240,000. Customer service and operations expense decreased by $37 million, or 15%, in 2024, and customer service and operations expense increased by $4 million, or 2%, in 2025. We rely on third-party software and cloud providers.</p>'
    )
    expect(klar.employees2023).toBe(4352)
    expect(klar.employees2024).toBe(3422)
    expect(klar.employees2025).toBe(2831)
    expect(klar.revenuePerEmployee2025Usd).toBe(1240000)
    expect(klar.customerServiceDelta2024UsdM).toBe(-37)
    expect(klar.customerServiceDelta2025UsdM).toBe(4)
    expect(klar.mentionsThirdPartyCloudRisk).toBe(true)

    const chgg = extractCheggFilingDisclosures(
      '<p>Chegg v. Google antitrust claim regarding AI Overviews. May 2025 Restructuring, October 2025 Restructuring, and July 2026 Restructuring plans. Item 5.03 1-for-10 reverse stock split effective December 2026.</p>'
    )
    expect(chgg.mentionsCheggVsGoogle).toBe(true)
    expect(chgg.mentionsAiOverviews).toBe(true)
    expect(chgg.restructuringPlans).toEqual(['May 2025', 'October 2025', 'July 2026'])
    expect(chgg.splitRatio).toBe('1-for-10')

    const veev = extractVeevaSalesforceMigration(
      '<p>Risk Factors: wind-down of Salesforce platform and migration to Vault CRM; seats capped at 150% of our existing seats after September 1, 2025; we may lose customers.</p>'
    )
    expect(veev.mentionsVaultCrm).toBe(true)
    expect(veev.mentionsSalesforceWindDown).toBe(true)
    expect(veev.mentionsSeatCapDate).toBe('2025-09-01')
    expect(veev.seatCapPct).toBe(150)
    expect(veev.mentionsCompetitiveLossRisk).toBe(true)

    const menlo = parseMenloBuildVsBuyStats(
      '<p>Enterprise generative AI spend hit $37 billion in 2025. Internal builds fell from 47% to 24%, while 76% are now purchased. 47% of AI deals reach production versus 25% for traditional legacy SaaS.</p>'
    )
    expect(menlo.buildPct2024).toBe(47)
    expect(menlo.buildPct2025).toBe(24)
    expect(menlo.buyPct2025).toBe(76)
    expect(menlo.enterpriseGenAiSpend2025UsdB).toBe(37)
    expect(menlo.aiConversionPct).toBe(47)
    expect(menlo.legacySaasConversionPct).toBe(25)
  })

  test('supports deterministic 0-diff mocked fetch replay', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p1104-cache-'))
    const tmpStage = mkdtempSync(join(tmpdir(), 'p1104-stage-'))
    try {
      const adapter = createBuildVsBuyMoatsAdapter()
      const specByUrl = new Map(BUILD_VS_BUY_MOATS_SOURCES.map((s) => [s.url, s]))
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
        if (spec.group === 'fedramp_json') {
          return new Response(
            JSON.stringify({
              data: {
                Products: [
                  { name: 'Office 365 GCC', status: 'FedRAMP Authorized', impact_level: 'Moderate', authorizations: 88 }
                ]
              }
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        if (spec.group === 'pdf') {
          const buf = new Uint8Array(55_000)
          buf.set(new TextEncoder().encode('%PDF-1.6\n'), 0)
          return new Response(buf, { status: 200, headers: { 'content-type': 'application/pdf' } })
        }
        if (spec.group === 'federal_register') {
          return new Response(JSON.stringify({ document_number: '2024-30983', title: spec.title }), {
            status: 200,
            headers: { 'content-type': 'application/json' }
          })
        }
        if (spec.group === 'ec_presscorner') {
          return new Response(
            JSON.stringify({ reference: spec.expectedRef, title: spec.title, filler: 'x'.repeat(600) }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
        if (spec.group === 'cellar_xhtml') {
          const body = `<html><head><title>${spec.title}</title></head><body>Regulation (EU) 2022/2554 on digital operational resilience ${'clause '.repeat(10000)}</body></html>`
          return new Response(body, { status: 200, headers: { 'content-type': 'application/xhtml+xml' } })
        }
        const repeat = spec.group === 'sec_edgar' ? 8000 : 120
        return new Response(
          `<html><head><title>${spec.title}</title></head><body>${'disclosure '.repeat(repeat)}</body></html>`,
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
    } finally {
      rmSync(tmpCache, { recursive: true, force: true })
      rmSync(tmpStage, { recursive: true, force: true })
    }
  }, 30_000)

  test('supports deterministic 0-diff offline replay when canonical src-p1104-* is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1104-sec-klar-20f-2025"')) return
    const adapter = createBuildVsBuyMoatsAdapter()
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
