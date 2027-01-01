import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import { parseOpenAlexHistoryWork } from '../src/adapters/software-cohort-desktop.ts'
import {
  BANNED_P1010_TRAP_DOIS,
  EXCLUDED_CANONICAL_P1010_URLS,
  SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID,
  SOFTWARE_LONGEVITY_WORKS
} from '../src/adapters/software-longevity-laws.ts'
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

describe('software-longevity-laws adapter (P10.10, #80)', () => {
  test('registers 40 unique DOI-locked OpenAlex CC0 specs (10 per pillar P1-P4) with zero traps or collisions', () => {
    expect(SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID).toBe('software-longevity-laws-sources')
    expect(SOFTWARE_LONGEVITY_WORKS.length).toBe(40)

    const adapter = getAdapterById('software-longevity-laws')
    expect(adapter).toBeDefined()
    expect(adapter?.providerId).toBe(SOFTWARE_LONGEVITY_LAWS_PROVIDER_ID)
    expect(adapter?.ring).toBe('2C')
    expect(adapter?.paperId).toBe('paper_10')
    expect(adapter?.requiredEnvVars).toEqual([])

    const ids = new Set(SOFTWARE_LONGEVITY_WORKS.map((w) => w.source_id))
    const urls = new Set(SOFTWARE_LONGEVITY_WORKS.map((w) => w.url))
    const slugs = new Set(SOFTWARE_LONGEVITY_WORKS.map((w) => w.slug))
    const dois = new Set(SOFTWARE_LONGEVITY_WORKS.map((w) => w.expectedDoi.toLowerCase()))
    expect(ids.size).toBe(40)
    expect(urls.size).toBe(40)
    expect(slugs.size).toBe(40)
    expect(dois.size).toBe(40)

    for (const pillar of ['P1', 'P2', 'P3', 'P4'] as const) {
      expect(SOFTWARE_LONGEVITY_WORKS.filter((w) => w.pillar === pillar).length).toBe(10)
    }

    const excludedSet = new Set(EXCLUDED_CANONICAL_P1010_URLS)
    expect(excludedSet.size).toBe(7)
    const bannedDois = new Set(BANNED_P1010_TRAP_DOIS.map((d) => d.toLowerCase()))
    expect(bannedDois.size).toBe(11)

    const nonP1010Urls = new Set(
      readCanonicalSources()
        .filter((r) => typeof r.source_id === 'string' && !r.source_id.startsWith('src-p1010-'))
        .map((r) => r.canonical_url)
        .filter((u): u is string => typeof u === 'string')
    )

    for (const spec of SOFTWARE_LONGEVITY_WORKS) {
      expect(spec.source_id.startsWith('src-p1010-oa-')).toBe(true)
      expect(spec.url).toMatch(/^https:\/\/api\.openalex\.org\/works\/W\d+$/)
      expect(spec.url).not.toContain('data.sec.gov/api/xbrl/companyfacts/')
      expect(spec.slug.startsWith('p1010-oa-')).toBe(true)
      expect(excludedSet.has(spec.url)).toBe(false)
      expect(bannedDois.has(spec.expectedDoi.toLowerCase())).toBe(false)
      expect(nonP1010Urls.has(spec.url)).toBe(false)
    }
  })

  test('parseOpenAlexHistoryWork preserves 1985-1999 historical dates and rejects DOI mismatches', () => {
    const sampleSpec = {
      source_id: 'src-p1010-oa-tushman-anderson-1986',
      group: 'openalex' as const,
      source_kind: 'paper' as const,
      url: 'https://api.openalex.org/works/W2099670044',
      license_spdx: 'CC0-1.0',
      title: 'Technological Discontinuities and Organizational Environments',
      authors_or_org: 'Michael L. Tushman, Philip Anderson',
      fallbackPublishedAt: '1986-09-01',
      slug: 'p1010-oa-w2099670044',
      extension: 'json' as const,
      httpProviderId: 'software-longevity-laws',
      expectedDoi: '10.2307/2392832'
    }
    const sha = 'b1c2d3e4'.repeat(8)
    const valid = parseOpenAlexHistoryWork(
      sampleSpec,
      JSON.stringify({
        doi: 'https://doi.org/10.2307/2392832',
        title: 'Technological Discontinuities and Organizational Environments',
        publication_date: '1986-09-01',
        cited_by_count: 7683,
        authorships: [
          { author: { display_name: 'Michael L. Tushman' } },
          { author: { display_name: 'Philip Anderson' } }
        ],
        counts_by_year: [{ year: 2025, cited_by_count: 120 }]
      }),
      '2026-12-30T13:55:00Z',
      sha
    )
    expect(PrimarySourceSchema.safeParse(valid).success).toBe(true)
    expect(valid.published_at).toBe('1986-09-01')
    expect(valid.storage_mode).toBe('metadata_only')
    expect(valid.license_spdx).toBe('CC0-1.0')
    expect(valid.local_path).toBeNull()

    expect(() =>
      parseOpenAlexHistoryWork(
        sampleSpec,
        JSON.stringify({
          doi: 'https://doi.org/10.1093/oxfordjournals.jleo.a036865',
          title: 'Wrong paper'
        }),
        '2026-12-30T13:55:00Z',
        sha
      )
    ).toThrow(/DOI mismatch/)
  })

  test('offline replay yields 0 diffs and 0 conflicts once raw cache exists', async () => {
    const cacheDir = resolve(REPO_ROOT, '.cache/raw/software-longevity-laws')
    if (!existsSync(cacheDir)) return

    const adapter = getAdapterById('software-longevity-laws')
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
