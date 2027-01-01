import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1105_EXACT_URLS,
  BANNED_P1105_URL_SUBSTRINGS,
  BANNED_P1105_WRONG_DOIS,
  computeRooflineDecodeBound,
  createLocalFirstSovereignResurgenceAdapter,
  EXCLUDED_CANONICAL_P1105_URLS,
  LOCAL_FIRST_SOVEREIGN_SOURCES,
  parseGitHubRepoTelemetry,
  parseN8nLicenseAndFunding,
  parseOllamaPricingAndCloud,
  parsePerpetualAndAffinityDisclosures,
  parseSupabaseSelfHostingGaps,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

describe('P11.05 local-first-sovereign-resurgence adapter invariants & pure parsers', () => {
  test('declares 81 unique non-bare-root zero-collision src-p1105-* specs free of banned WAF hosts, stubs, duplicates & wrong DOIs', () => {
    expect(LOCAL_FIRST_SOVEREIGN_SOURCES.length).toBe(81)
    expect(new Set(LOCAL_FIRST_SOVEREIGN_SOURCES.map((s) => s.source_id)).size).toBe(81)
    expect(new Set(LOCAL_FIRST_SOVEREIGN_SOURCES.map((s) => s.url)).size).toBe(81)
    expect(new Set(LOCAL_FIRST_SOVEREIGN_SOURCES.map((s) => s.slug)).size).toBe(81)

    const gh = LOCAL_FIRST_SOVEREIGN_SOURCES.filter((s) => s.group === 'github_repo')
    const docs = LOCAL_FIRST_SOVEREIGN_SOURCES.filter((s) => s.group === 'primary_doc')
    const oa = LOCAL_FIRST_SOVEREIGN_SOURCES.filter((s) => s.group === 'openalex')
    expect(gh.length).toBe(15)
    expect(docs.length).toBe(34)
    expect(oa.length).toBe(32)

    const bannedDois = new Set(BANNED_P1105_WRONG_DOIS.map((d) => d.toLowerCase()))
    const bannedExact = new Set(BANNED_P1105_EXACT_URLS)
    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1105_URLS)
    expect(bannedDois.size).toBe(7)
    expect(bannedExact.size).toBe(4)
    expect(excludedUrls.size).toBe(31)

    for (const spec of LOCAL_FIRST_SOVEREIGN_SOURCES) {
      expect(spec.source_id.startsWith('src-p1105-')).toBe(true)
      expect(spec.slug.startsWith('p1105-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(bannedExact.has(spec.url)).toBe(false)
      expect(excludedUrls.has(spec.url)).toBe(false)
      for (const bad of BANNED_P1105_URL_SUBSTRINGS) {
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
    const nonP1105Urls = new Set(
      existing.filter((r) => !r.source_id.startsWith('src-p1105-')).map((r) => r.canonical_url)
    )
    for (const spec of LOCAL_FIRST_SOVEREIGN_SOURCES) {
      expect(nonP1105Urls.has(spec.url)).toBe(false)
    }
  })

  test('pure parsers extract GitHub telemetry, Ollama cloud tiers, Supabase gaps, n8n fair-code, perpetual/Affinity disclosures & Roofline bounds', () => {
    const ghMit = parseGitHubRepoTelemetry(
      JSON.stringify({
        full_name: 'ollama/ollama',
        stargazers_count: 191957,
        forks_count: 16500,
        license: { spdx_id: 'MIT' },
        created_at: '2023-06-26T19:39:32Z',
        pushed_at: '2026-12-30T18:00:00Z'
      })
    )
    expect(ghMit.fullName).toBe('ollama/ollama')
    expect(ghMit.stargazersCount).toBe(191957)
    expect(ghMit.licenseSovereignty).toBe('osi_permissive')

    const ghAgpl = parseGitHubRepoTelemetry(
      JSON.stringify({
        full_name: 'logseq/logseq',
        stargazers_count: 46106,
        forks_count: 2800,
        license: { spdx_id: 'AGPL-3.0' }
      })
    )
    expect(ghAgpl.licenseSovereignty).toBe('osi_copyleft')

    const ghCustom = parseGitHubRepoTelemetry(
      JSON.stringify({
        full_name: 'n8n-io/n8n',
        stargazers_count: 216068,
        forks_count: 62055,
        license: { spdx_id: 'NOASSERTION' }
      })
    )
    expect(ghCustom.licenseSovereignty).toBe('non_osi_or_custom')

    const ollama = parseOllamaPricingAndCloud(
      '<p>Free local open models. Cloud models: Pro $20/mo ($16.67/mo billed annually at $200/yr) includes $60 credits. Max tier available.</p>'
    )
    expect(ollama.hasFreeLocalTier).toBe(true)
    expect(ollama.proMonthlyUsd).toBe(20)
    expect(ollama.proAnnualMonthlyUsd).toBe(16.67)
    expect(ollama.proAnnualUsd).toBe(200)
    expect(ollama.hasMaxTier).toBe(true)
    expect(ollama.usageCreditUsd).toBe(60)
    expect(ollama.mentionsCloudModels).toBe(true)

    const supa = parseSupabaseSelfHostingGaps(
      '<p>Self-hosting with Docker excludes branching, managed backups, PITR, vector buckets, ETL, and the Management API.</p>'
    )
    expect(supa.mentionsDocker).toBe(true)
    expect(supa.excludedFeatures).toEqual(['branching', 'backups', 'PITR', 'vector', 'ETL', 'Management API'])

    const n8n = parseN8nLicenseAndFunding(
      '<p>n8n Community license (Sustainable Use License, fair-code). Raised $180 million Series C at a $2.5 billion valuation.</p>'
    )
    expect(n8n.mentionsCommunityLicense).toBe(true)
    expect(n8n.mentionsSustainableUse).toBe(true)
    expect(n8n.mentionsFairCode).toBe(true)
    expect(n8n.seriesCUsdM).toBe(180)
    expect(n8n.valuationUsdB).toBe(2.5)

    const perp = parsePerpetualAndAffinityDisclosures(
      '<p>REAPER $60 discounted / $225 commercial. Cloud-exit savings top ten million. Obsidian Sync $4 to $5. JetBrains AI Free, AI Pro, AI Ultimate, AI Enterprise. All-new Affinity free with Canva account and AI features.</p>'
    )
    expect(perp.reaperDiscountedUsd).toBe(60)
    expect(perp.reaperCommercialUsd).toBe(225)
    expect(perp.cloudExitSavingsUsdM).toBe(10)
    expect(perp.obsidianSyncLowUsd).toBe(4)
    expect(perp.obsidianSyncHighUsd).toBe(5)
    expect(perp.mentionsJetBrainsAiCloudTiers).toBe(true)
    expect(perp.mentionsCanvaAffinityFreeWithProAi).toBe(true)

    // Apple M3 Ultra (800 GB/s) decoding 32B dense at ~0.55 bytes/param (Q4_K_M)
    const tokPerSec = computeRooflineDecodeBound(800, 32, 0.5)
    expect(tokPerSec).toBeCloseTo(50, 6)
    expect(() => computeRooflineDecodeBound(0, 32, 0.5)).toThrow()
    expect(() => computeRooflineDecodeBound(800, -1, 0.5)).toThrow()
  })

  test('supports deterministic 0-diff mocked fetch replay', async () => {
    const tmpCache = mkdtempSync(join(tmpdir(), 'p1105-cache-'))
    const tmpStage = mkdtempSync(join(tmpdir(), 'p1105-stage-'))
    try {
      const adapter = createLocalFirstSovereignResurgenceAdapter()
      const specByUrl = new Map(LOCAL_FIRST_SOVEREIGN_SOURCES.map((s) => [s.url, s]))
      const fetchFn = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const spec = specByUrl.get(url)
        if (!spec) return new Response('Not found', { status: 404 })
        if (spec.group === 'github_repo') {
          return new Response(
            JSON.stringify({
              full_name: spec.slug,
              stargazers_count: 1000,
              forks_count: 100,
              license: { spdx_id: 'MIT' },
              created_at: '2022-01-01T00:00:00Z',
              pushed_at: '2026-12-30T00:00:00Z'
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          )
        }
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
        if (spec.extension === 'md') {
          return new Response(`# FSL-1.1-ALv2\n${'license clause '.repeat(120)}`, {
            status: 200,
            headers: { 'content-type': 'text/markdown' }
          })
        }
        const reqs = (spec.requiredSubstrings ?? []).join(' ')
        return new Response(
          `<html><head><title>${spec.title}</title></head><body>${reqs} ${'documentation '.repeat(1200)}</body></html>`,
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

  test('supports deterministic 0-diff offline replay when canonical src-p1105-* is populated', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1105-gh-ollama"')) return
    const adapter = createLocalFirstSovereignResurgenceAdapter()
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
