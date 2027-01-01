import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PostAiArchetypeClassSchema, PostAiProductArchetypeSchema, PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1106_EXACT_URLS,
  BANNED_P1106_URL_SUBSTRINGS,
  BANNED_P1106_WRONG_DOIS,
  computeCodeInsulationScore,
  createPostAiArchetypesAdapter,
  EXCLUDED_CANONICAL_P1106_URLS,
  POST_AI_ARCHETYPE_SOURCES,
  POST_AI_ARCHETYPE_SPECS,
  parseArchetypePrimaryDocProof,
  parseFederalRegisterDocument,
  parseSec10kGovernanceSignals,
  runAdapter,
  validateArchetypeMatrixInvariants
} from '../src/index.ts'

const REPO_ROOT = join(import.meta.dir, '../../..')

const loadCohortStatusMap = (): Map<string, string> => {
  const lines = readFileSync(join(REPO_ROOT, 'data/software/product-cohort.jsonl'), 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0)
  const map = new Map<string, string>()
  for (const line of lines) {
    const row = JSON.parse(line) as { product_id: string; lifecycle_status: string }
    map.set(row.product_id, row.lifecycle_status)
  }
  return map
}

const loadBlockerIds = (): Set<string> => {
  const parsed = Bun.YAML.parse(readFileSync(join(REPO_ROOT, 'data/registries/blockers.yaml'), 'utf-8')) as {
    id: string
  }[]
  return new Set(parsed.map((b) => b.id))
}

describe('P11.06 post-ai-archetypes adapter invariants & pure parsers', () => {
  test('declares 9 calibrated archetypes covering 9/9 classes, 1 dominated control, 54 balanced analogs & 100% source union', () => {
    const cohortStatusById = loadCohortStatusMap()
    const blockerIds = loadBlockerIds()

    validateArchetypeMatrixInvariants(POST_AI_ARCHETYPE_SPECS, cohortStatusById)
    expect(POST_AI_ARCHETYPE_SPECS.length).toBe(9)
    expect(new Set(POST_AI_ARCHETYPE_SPECS.map((a) => a.archetype_class)).size).toBe(
      PostAiArchetypeClassSchema.options.length
    )

    const horizons = { '2026_2028': 0, '2028_2031': 0, '2030_2035': 0 }
    const linkedBlockers = new Set<string>()
    const linkedRings = new Set<string>()
    const usedSources = new Set<string>()

    for (const arch of POST_AI_ARCHETYPE_SPECS) {
      expect(PostAiProductArchetypeSchema.safeParse(arch).success).toBe(true)
      horizons[arch.target_horizon_window] += 1
      expect(arch.empirical_analog_product_ids.length).toBe(6)
      for (const b of arch.linked_blocker_ids) {
        expect(blockerIds.has(b)).toBe(true)
        linkedBlockers.add(b)
      }
      for (const r of arch.linked_rings) {
        linkedRings.add(r)
      }
      for (const sid of arch.source_ids) {
        usedSources.add(sid)
      }
    }

    expect(horizons).toEqual({ '2026_2028': 5, '2028_2031': 3, '2030_2035': 1 })
    expect(linkedBlockers.size).toBe(12)
    expect(linkedRings.size).toBe(10)

    const declaredSources = new Set(POST_AI_ARCHETYPE_SOURCES.map((s) => s.source_id))
    expect(usedSources.size).toBe(declaredSources.size)
    for (const sid of declaredSources) {
      expect(usedSources.has(sid)).toBe(true)
    }

    const neg = POST_AI_ARCHETYPE_SPECS.find((a) => a.is_negative_control)
    expect(neg?.archetype_class).toBe('thin_ai_wrapper_crud_control')
    expect(computeCodeInsulationScore(neg?.code_commoditization_exposure_1_5 ?? 0)).toBe(1)

    const activePeersInControl = (neg?.empirical_analog_product_ids ?? []).filter(
      (id) => cohortStatusById.get(id) === 'active'
    )
    expect(activePeersInControl).toEqual(['stackblitz-bolt-new'])
  })

  test('declares 67 unique non-bare-root zero-collision src-p1106-* specs free of banned WAF/stub/FR/DOI traps', () => {
    expect(POST_AI_ARCHETYPE_SOURCES.length).toBe(67)
    expect(new Set(POST_AI_ARCHETYPE_SOURCES.map((s) => s.source_id)).size).toBe(67)
    expect(new Set(POST_AI_ARCHETYPE_SOURCES.map((s) => s.url)).size).toBe(67)
    expect(new Set(POST_AI_ARCHETYPE_SOURCES.map((s) => s.slug)).size).toBe(67)

    const sec = POST_AI_ARCHETYPE_SOURCES.filter((s) => s.group === 'sec_edgar')
    const fr = POST_AI_ARCHETYPE_SOURCES.filter((s) => s.group === 'federal_register')
    const docs = POST_AI_ARCHETYPE_SOURCES.filter((s) => s.group === 'primary_doc')
    const oa = POST_AI_ARCHETYPE_SOURCES.filter((s) => s.group === 'openalex')
    expect(sec.length).toBe(3)
    expect(fr.length).toBe(2)
    expect(docs.length).toBe(29)
    expect(oa.length).toBe(33)

    const bannedDois = new Set(BANNED_P1106_WRONG_DOIS.map((d) => d.toLowerCase()))
    const bannedExact = new Set(BANNED_P1106_EXACT_URLS)
    const excludedUrls = new Set(EXCLUDED_CANONICAL_P1106_URLS)
    expect(bannedDois.size).toBe(4)
    expect(excludedUrls.size).toBe(35)

    const existing = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string })
    const nonP1106Urls = new Set(
      existing.filter((r) => !r.source_id.startsWith('src-p1106-')).map((r) => r.canonical_url)
    )

    for (const spec of POST_AI_ARCHETYPE_SOURCES) {
      expect(spec.source_id.startsWith('src-p1106-')).toBe(true)
      expect(spec.slug.startsWith('p1106-')).toBe(true)
      expect(new URL(spec.url).pathname).not.toBe('/')
      expect(bannedExact.has(spec.url)).toBe(false)
      expect(excludedUrls.has(spec.url)).toBe(false)
      expect(nonP1106Urls.has(spec.url)).toBe(false)
      for (const bad of BANNED_P1106_URL_SUBSTRINGS) {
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
  })

  test('pure parsers enforce authenticity and reject traps, stubs, and invalid insulation inputs', () => {
    const fr = parseFederalRegisterDocument(
      JSON.stringify({
        document_number: '2023-12340',
        title: 'Interagency Guidance on Third-Party Relationships: Risk Management',
        publication_date: '2023-06-09',
        agencies: [{ name: 'Federal Deposit Insurance Corporation' }]
      }),
      '2023-12340'
    )
    expect(fr.documentNumber).toBe('2023-12340')
    expect(fr.publicationDate).toBe('2023-06-09')
    expect(() =>
      parseFederalRegisterDocument(
        JSON.stringify({
          document_number: '2024-21208',
          title: 'Major Disaster Declaration Notice',
          publication_date: '2024-09-18',
          agencies: [{ name: 'Federal Emergency Management Agency' }]
        })
      )
    ).toThrow(/disaster-declaration trap/i)

    const padding = 'x'.repeat(60_000)
    const sec = parseSec10kGovernanceSignals(
      `<html><head><title>Reddit 10-K</title></head><body>FORM 10-K December 31, 2025 data licensing artificial intelligence ${padding}</body></html>`
    )
    expect(sec.hasForm10kMarker).toBe(true)
    expect(sec.hasFy2025Marker).toBe(true)
    expect(sec.mentionsDataLicensingOrApi).toBe(true)
    expect(sec.mentionsAiRiskFactor).toBe(true)
    expect(() => parseSec10kGovernanceSignals(`<html><body>no filing header ${padding}</body></html>`)).toThrow(
      /missing Form 10-K/i
    )

    expect(() =>
      parseArchetypePrimaryDocProof(
        `<html><head><title>Access Denied</title></head><body>errors.edgesuite.net ${'a'.repeat(2000)}</body></html>`,
        {
          source_id: 'src-p1106-test',
          url: 'https://example.com/doc',
          minBytes: 1000
        }
      )
    ).toThrow(/anti-bot|Access Denied/i)
    expect(() =>
      parseArchetypePrimaryDocProof(
        `<html><title>FDA</title><body>super-intelligence-enabled-medical-devices</body></html>`,
        {
          source_id: 'src-p1106-test',
          url: 'https://www.fda.gov/regulatory-information/doc',
          minBytes: 100
        }
      )
    ).toThrow(/SI-rebranded/i)
    expect(() =>
      parseArchetypePrimaryDocProof('<html><script>window.location="https://www.airbnb.ae/"</script></html>', {
        source_id: 'src-p1106-test',
        url: 'https://example.com/doc',
        minBytes: 1000
      })
    ).toThrow(/geo-redirect/i)
    expect(() =>
      parseArchetypePrimaryDocProof(
        `<html><head><title>Apple silicon | Apple Developer Documentation</title><script>${'x'.repeat(18_000)}</script></head><body><noscript>This page requires JavaScript. Please turn on JavaScript in your browser and refresh the page to view its content. Automated tools and assistive tools: A Markdown version of the page content is available: View Markdown</noscript></body></html>`,
        {
          source_id: 'src-p1106-apple-silicon-dev',
          url: 'https://developer.apple.com/documentation/apple-silicon',
          minBytes: 1000
        }
      )
    ).toThrow(/JS-only shell/i)
    expect(() =>
      parseArchetypePrimaryDocProof(
        `<html><head><title>Sparse Doc</title></head><body><p>Too short visible text.</p>${'<!-- pad -->'.repeat(150)}</body></html>`,
        {
          source_id: 'src-p1106-test-sparse',
          url: 'https://example.com/sparse',
          minBytes: 1000
        }
      )
    ).toThrow(/low-content shell/i)
    expect(
      parseArchetypePrimaryDocProof(
        `<!-- {"title": "Apple silicon"} -->\n# Apple silicon\n\nBuild native arm64 apps for Macs with Apple silicon. ${'Architecture and platform coupling details. '.repeat(25)}`,
        {
          source_id: 'src-p1106-apple-silicon-dev',
          url: 'https://developer.apple.com/documentation/apple-silicon.md',
          minBytes: 1000,
          requiredSubstrings: ['Apple silicon', 'arm64']
        }
      ).bytes
    ).toBeGreaterThan(1000)

    expect(computeCodeInsulationScore(1)).toBe(5)
    expect(computeCodeInsulationScore(3)).toBe(3)
    expect(computeCodeInsulationScore(5)).toBe(1)
    expect(() => computeCodeInsulationScore(0)).toThrow()
    expect(() => computeCodeInsulationScore(2.5)).toThrow()

    const survivorOnly = POST_AI_ARCHETYPE_SPECS.map((a, i) =>
      i === 0
        ? {
            ...a,
            empirical_analog_product_ids: [
              'sierra-cx-agent',
              'intercom-fin',
              'harvey-legal-ai',
              'okta-identity',
              'stripe-payments',
              'reddit-platform'
            ]
          }
        : a
    )
    expect(() => validateArchetypeMatrixInvariants(survivorOnly, loadCohortStatusMap())).toThrow()
  })

  test('Phase 11 Red-Team R3 (D2): P11.06/P11.07 dossiers cite official .md Apple Developer Documentation endpoints', () => {
    const unsuffixedAppleDocRe = /developer\.apple\.com\/documentation\/(?:apple-silicon|coreml)(?!\.md)\b/i
    const matrix = readFileSync(join(REPO_ROOT, 'content/software/post-ai-product-archetype-matrix.md'), 'utf-8')
    const timing = readFileSync(join(REPO_ROOT, 'content/software/build-now-for-2030-timing-framework.md'), 'utf-8')

    expect(unsuffixedAppleDocRe.test(matrix)).toBe(false)
    expect(unsuffixedAppleDocRe.test(timing)).toBe(false)
    expect(matrix).toContain('developer.apple.com/documentation/apple-silicon.md')
    expect(timing).toContain('developer.apple.com/documentation/coreml.md')
  })

  test('offline replay produces 0 diffs against canonical data when cached', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const srcText = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
    if (!srcText.includes('"src-p1106-sec-reddit-10k-fy2025"')) return
    const tmpStaging = mkdtempSync(join(tmpdir(), 'ai-research-p1106-replay-'))
    try {
      const adapter = createPostAiArchetypesAdapter()
      const res = await runAdapter(adapter, {
        rootDir: REPO_ROOT,
        mode: 'offline',
        dryRun: true,
        stagingBaseDir: tmpStaging
      })
      expect(res.status).toBe('completed')
      if (res.status === 'completed') {
        const s = res.staged.manifest.tables.find((t) => t.table === 'sources')
        const a = res.staged.manifest.tables.find((t) => t.table === 'post_ai_archetypes')
        expect(s?.added).toBe(0)
        expect(s?.updated).toBe(0)
        expect(s?.conflicts).toBe(0)
        expect(s?.schemaErrors).toBe(0)
        expect(a?.added).toBe(0)
        expect(a?.updated).toBe(0)
        expect(a?.conflicts).toBe(0)
        expect(a?.schemaErrors).toBe(0)
        expect(res.staged.manifest.stagedFiles?.length ?? 0).toBe(0)
      }
    } finally {
      rmSync(tmpStaging, { recursive: true, force: true })
    }
  }, 60_000)
})
