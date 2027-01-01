import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import { parseOpenAlexHistoryWork } from '../src/adapters/software-cohort-desktop.ts'
import {
  BANNED_P1009_TRAP_DOIS,
  EXCLUDED_CANONICAL_P1009_URLS,
  SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID,
  SOFTWARE_SURVIVAL_WORKS
} from '../src/adapters/software-survival-methodology.ts'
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

describe('software-survival-methodology adapter (P10.09, #79)', () => {
  test('registers 40 unique DOI-locked OpenAlex CC0 specs (10 per pillar P1-P4) with zero traps or collisions', () => {
    expect(SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID).toBe('software-survival-methodology-sources')
    expect(SOFTWARE_SURVIVAL_WORKS.length).toBe(40)

    const adapter = getAdapterById('software-survival-methodology')
    expect(adapter).toBeDefined()
    expect(adapter?.providerId).toBe(SOFTWARE_SURVIVAL_METHODOLOGY_PROVIDER_ID)
    expect(adapter?.ring).toBe('2C')
    expect(adapter?.paperId).toBe('paper_10')
    expect(adapter?.requiredEnvVars).toEqual([])

    const ids = new Set(SOFTWARE_SURVIVAL_WORKS.map((w) => w.source_id))
    const urls = new Set(SOFTWARE_SURVIVAL_WORKS.map((w) => w.url))
    const slugs = new Set(SOFTWARE_SURVIVAL_WORKS.map((w) => w.slug))
    const dois = new Set(SOFTWARE_SURVIVAL_WORKS.map((w) => w.expectedDoi.toLowerCase()))
    expect(ids.size).toBe(40)
    expect(urls.size).toBe(40)
    expect(slugs.size).toBe(40)
    expect(dois.size).toBe(40)

    for (const pillar of ['P1', 'P2', 'P3', 'P4'] as const) {
      expect(SOFTWARE_SURVIVAL_WORKS.filter((w) => w.pillar === pillar).length).toBe(10)
    }

    const excludedSet = new Set(EXCLUDED_CANONICAL_P1009_URLS)
    expect(excludedSet.size).toBe(4)
    const bannedDois = new Set(BANNED_P1009_TRAP_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(5)

    const nonP1009Urls = new Set(
      readCanonicalSources()
        .filter((r) => typeof r.source_id === 'string' && !r.source_id.startsWith('src-p1009-'))
        .map((r) => r.canonical_url)
        .filter((u): u is string => typeof u === 'string')
    )

    for (const spec of SOFTWARE_SURVIVAL_WORKS) {
      expect(spec.source_id.startsWith('src-p1009-oa-')).toBe(true)
      expect(spec.url).toMatch(/^https:\/\/api\.openalex\.org\/works\/W\d+$/)
      expect(spec.url).not.toContain('data.sec.gov/api/xbrl/companyfacts/')
      expect(spec.slug.startsWith('p1009-oa-')).toBe(true)
      expect(excludedSet.has(spec.url)).toBe(false)
      expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      expect(nonP1009Urls.has(spec.url)).toBe(false)
    }
  })

  test('parseOpenAlexHistoryWork preserves 1958-1999 historical dates and rejects DOI mismatches', () => {
    const sampleSpec = {
      source_id: 'src-p1009-oa-kaplan-meier-1958',
      group: 'openalex' as const,
      source_kind: 'paper' as const,
      url: 'https://api.openalex.org/works/W3041047318',
      license_spdx: 'CC0-1.0',
      title: 'Nonparametric Estimation from Incomplete Observations',
      authors_or_org: 'Edward L. Kaplan, Paul Meier',
      fallbackPublishedAt: '1958-06-01',
      slug: 'p1009-oa-w3041047318',
      extension: 'json' as const,
      httpProviderId: 'software-survival-methodology',
      expectedDoi: '10.1080/01621459.1958.10501452'
    }
    const sha = 'a1b2c3d4'.repeat(8)
    const valid = parseOpenAlexHistoryWork(
      sampleSpec,
      JSON.stringify({
        doi: 'https://doi.org/10.1080/01621459.1958.10501452',
        title: 'Nonparametric Estimation from Incomplete Observations',
        publication_date: '1958-06-01',
        cited_by_count: 52956,
        authorships: [{ author: { display_name: 'Edward L. Kaplan' } }, { author: { display_name: 'Paul Meier' } }],
        counts_by_year: [{ year: 2025, cited_by_count: 1500 }]
      }),
      '2026-12-30T13:20:00Z',
      sha
    )
    expect(PrimarySourceSchema.safeParse(valid).success).toBe(true)
    expect(valid.published_at).toBe('1958-06-01')
    expect(valid.storage_mode).toBe('metadata_only')
    expect(valid.license_spdx).toBe('CC0-1.0')
    expect(valid.local_path).toBeNull()

    expect(() =>
      parseOpenAlexHistoryWork(
        sampleSpec,
        JSON.stringify({
          doi: 'https://doi.org/10.1007/s10664-019-09686-w',
          title: 'Wrong paper'
        }),
        '2026-12-30T13:20:00Z',
        sha
      )
    ).toThrow(/DOI mismatch/)
  })

  test('offline replay yields 0 diffs and 0 conflicts once raw cache exists', async () => {
    const cacheDir = resolve(REPO_ROOT, '.cache/raw/software-survival-methodology')
    if (!existsSync(cacheDir)) return

    const adapter = getAdapterById('software-survival-methodology')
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
