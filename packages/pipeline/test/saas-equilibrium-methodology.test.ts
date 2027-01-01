import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_P1108_TRAP_DOIS,
  EXCLUDED_CANONICAL_P1108_URLS,
  SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID,
  SAAS_EQUILIBRIUM_WORKS
} from '../src/adapters/saas-equilibrium-methodology.ts'
import { parseOpenAlexHistoryWork } from '../src/adapters/software-cohort-desktop.ts'
import { getAdapterById, runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const readCanonicalSources = (): Array<{ source_id?: string; canonical_url?: string }> => {
  const path = resolve(REPO_ROOT, 'data/observations/sources.jsonl')
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf-8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as { source_id?: string; canonical_url?: string })
}

describe('saas-equilibrium-methodology adapter (P11.08, #89)', () => {
  test('registers 40 unique DOI-locked OpenAlex CC0 specs (10 per pillar P1-P4) with zero traps or collisions', () => {
    expect(SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID).toBe('saas-equilibrium-methodology-sources')
    expect(SAAS_EQUILIBRIUM_WORKS.length).toBe(40)

    const adapter = getAdapterById('saas-equilibrium-methodology')
    expect(adapter).toBeDefined()
    expect(adapter?.providerId).toBe(SAAS_EQUILIBRIUM_METHODOLOGY_PROVIDER_ID)
    expect(adapter?.ring).toBe('2D')
    expect(adapter?.paperId).toBe('paper_11')
    expect(adapter?.requiredEnvVars).toEqual([])

    const ids = new Set(SAAS_EQUILIBRIUM_WORKS.map((w) => w.source_id))
    const urls = new Set(SAAS_EQUILIBRIUM_WORKS.map((w) => w.url))
    const slugs = new Set(SAAS_EQUILIBRIUM_WORKS.map((w) => w.slug))
    const dois = new Set(SAAS_EQUILIBRIUM_WORKS.map((w) => w.expectedDoi.toLowerCase()))
    expect(ids.size).toBe(40)
    expect(urls.size).toBe(40)
    expect(slugs.size).toBe(40)
    expect(dois.size).toBe(40)

    for (const pillar of ['P1', 'P2', 'P3', 'P4'] as const) {
      expect(SAAS_EQUILIBRIUM_WORKS.filter((w) => w.pillar === pillar).length).toBe(10)
    }

    const excludedSet = new Set(EXCLUDED_CANONICAL_P1108_URLS)
    expect(excludedSet.size).toBe(15)
    const bannedDois = new Set(BANNED_P1108_TRAP_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(12)

    const nonP1108Urls = new Set(
      readCanonicalSources()
        .filter((r) => typeof r.source_id === 'string' && !r.source_id.startsWith('src-p1108-'))
        .map((r) => r.canonical_url)
        .filter((u): u is string => typeof u === 'string')
    )

    for (const spec of SAAS_EQUILIBRIUM_WORKS) {
      expect(spec.source_id.startsWith('src-p1108-oa-')).toBe(true)
      expect(spec.url).toMatch(/^https:\/\/api\.openalex\.org\/works\/W\d+$/)
      expect(spec.slug.startsWith('p1108-oa-')).toBe(true)
      expect(excludedSet.has(spec.url)).toBe(false)
      expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      expect(nonP1108Urls.has(spec.url)).toBe(false)
    }

    const edelman = SAAS_EQUILIBRIUM_WORKS.find((w) => w.openAlexId === 'W3122305203')
    expect(edelman?.expectedDoi).toBe('10.1257/000282807780323523')
    const ellison = SAAS_EQUILIBRIUM_WORKS.find((w) => w.openAlexId === 'W2100850991')
    expect(ellison?.expectedDoi).toBe('10.1093/qje/120.2.585')
  })

  test('parseOpenAlexHistoryWork preserves 1904-1999 historical dates and rejects DOI mismatches', () => {
    const sampleSpec = {
      source_id: 'src-p1108-oa-spearman-1904',
      group: 'openalex' as const,
      source_kind: 'paper' as const,
      url: 'https://api.openalex.org/works/W2078483536',
      license_spdx: 'CC0-1.0',
      title: 'The Proof and Measurement of Association between Two Things',
      authors_or_org: 'Charles Edward Spearman',
      fallbackPublishedAt: '1904-01-01',
      slug: 'p1108-oa-w2078483536',
      extension: 'json' as const,
      httpProviderId: 'saas-equilibrium-methodology',
      expectedDoi: '10.2307/1412159'
    }
    const sha = 'a1b2c3d4'.repeat(8)
    const valid = parseOpenAlexHistoryWork(
      sampleSpec,
      JSON.stringify({
        doi: 'https://doi.org/10.2307/1412159',
        title: 'The Proof and Measurement of Association between Two Things',
        publication_date: '1904-01-01',
        cited_by_count: 11887,
        authorships: [{ author: { display_name: 'Charles Edward Spearman' } }],
        counts_by_year: [{ year: 2025, cited_by_count: 400 }]
      }),
      '2026-12-31T00:00:00Z',
      sha
    )
    expect(PrimarySourceSchema.safeParse(valid).success).toBe(true)
    expect(valid.published_at).toBe('1904-01-01')
    expect(valid.storage_mode).toBe('metadata_only')
    expect(valid.license_spdx).toBe('CC0-1.0')
    expect(valid.local_path).toBeNull()

    expect(() =>
      parseOpenAlexHistoryWork(
        sampleSpec,
        JSON.stringify({
          doi: 'https://doi.org/10.1016/s0377-2217(97)00169-0',
          title: 'Wrong paper U-line balancing'
        }),
        '2026-12-31T00:00:00Z',
        sha
      )
    ).toThrow(/DOI mismatch/)
  })

  test('offline replay yields 0 diffs and 0 conflicts once raw cache exists', async () => {
    const cacheDir = resolve(REPO_ROOT, '.cache/raw/saas-equilibrium-methodology')
    if (!existsSync(cacheDir)) return

    const adapter = getAdapterById('saas-equilibrium-methodology')
    expect(adapter).toBeDefined()
    if (!adapter) return

    const res = await runAdapter(adapter, {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true
    })
    expect(res.status).toBe('completed')
    if (res.status !== 'completed') return

    const srcSummary = res.staged.manifest.tables.find((t) => t.table === 'sources')
    expect(srcSummary).toBeDefined()
    expect(srcSummary?.unchanged).toBe(40)
    expect(srcSummary?.added).toBe(0)
    expect(srcSummary?.updated).toBe(0)
    expect(srcSummary?.conflicts).toBe(0)
  }, 30_000)
})
