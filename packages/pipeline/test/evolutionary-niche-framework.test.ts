import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS,
  evolutionaryNicheFrameworkAdapter,
  mergeStagedRun,
  parseOpenAlexNicheFrameworkWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS)[number]): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: `https://doi.org/${spec.expectedDoi}`,
    title: spec.fallbackTitle,
    publication_date: spec.fallbackPublishedAt,
    publication_year: Number(spec.fallbackPublishedAt.slice(0, 4)),
    cited_by_count: 500,
    counts_by_year: [
      { year: 2024, cited_by_count: 50 },
      { year: 2025, cited_by_count: 60 }
    ],
    authorships: [{ author: { display_name: spec.fallbackAuthors } }],
    primary_location: { source: { display_name: 'Mock Journal' } }
  })

describe('P9.02 evolutionary-niche-framework adapter & pure helpers', () => {
  test('parseOpenAlexNicheFrameworkWork rejects wrong/null DOI (incl. Hardt 2022 & Brown 2022 trap) and preserves 1948-1988 dates', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p902-merton-1948', '1948-01-01'],
      ['src-p902-lucas-1976', '1976-01-01'],
      ['src-p902-campbell-1979', '1979-01-01'],
      ['src-p902-dimaggio-powell-1983', '1983-04-01'],
      ['src-p902-rogers-1988', '1988-12-01']
    ]
    const sha = 'a'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexNicheFrameworkWork(spec, makeMockWork(spec), '2026-12-30T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    const hardt = EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.find((s) => s.source_id === 'src-p902-hardt-2022-power')
    expect(hardt).toBeDefined()
    if (!hardt) return
    const hardtOk = parseOpenAlexNicheFrameworkWork(hardt, makeMockWork(hardt), '2026-12-30T00:00:00Z', sha)
    expect(hardtOk.published_at).toBe('2022-01-01')

    const hardtWrongDoi = JSON.stringify({
      id: `https://openalex.org/${hardt.openAlexId}`,
      doi: 'https://doi.org/10.48550/arxiv.2203.17232',
      title: 'Performative Power (arXiv alias instead of canonical NeurIPS DOI)',
      publication_date: '2022-01-01'
    })
    expect(() => parseOpenAlexNicheFrameworkWork(hardt, hardtWrongDoi, '2026-12-30T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const brown = EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.find((s) => s.source_id === 'src-p902-brown-2022')
    expect(brown).toBeDefined()
    if (!brown) return
    const brownTrapJson = JSON.stringify({
      id: `https://openalex.org/${brown.openAlexId}`,
      doi: 'https://doi.org/10.48550/arxiv.2011.01885',
      title: 'Wrong Nuclear Physics Paper',
      publication_date: '2020-11-01'
    })
    expect(() => parseOpenAlexNicheFrameworkWork(brown, brownTrapJson, '2026-12-30T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const nullDoiJson = JSON.stringify({
      id: `https://openalex.org/${brown.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '2022-05-03'
    })
    expect(() => parseOpenAlexNicheFrameworkWork(brown, nullDoiJson, '2026-12-30T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )
  })

  test('48 unique src-p902-* specs exclude all 3 verified DOI-collision traps and lock canonical DOIs', () => {
    expect(EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.length).toBe(48)
    const ids = new Set(EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))

    expect(ids.size).toBe(48)
    expect(oaIds.size).toBe(48)
    expect(dois.size).toBe(48)
    for (const sid of ids) {
      expect(sid.startsWith('src-p902-')).toBe(true)
    }

    // Caught wrong-paper traps MUST be absent
    expect(dois.has('10.48550/arxiv.2011.01885')).toBe(false)
    expect(dois.has('10.1016/j.jtbi.2008.11.022')).toBe(false)
    expect(dois.has('10.1093/oxfordjournals.jleo.a036865')).toBe(false)

    // Verified replacements & Hardt 2022 canonical NeurIPS DOI MUST be locked
    expect(dois.has('10.48550/arxiv.2011.03885')).toBe(true)
    expect(dois.has('10.1016/j.evolhumbehav.2009.02.003')).toBe(true)
    expect(dois.has('10.1093/oxfordjournals.jleo.a036867')).toBe(true)
    expect(dois.has('10.52202/068431-1669')).toBe(true)
  })

  test('0 canonical_url collisions against non-p902 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP902Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p902-')) continue
      if (row.canonical_url) existingNonP902Urls.add(row.canonical_url)
    }
    const collisions = EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP902Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 48 sources and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p902-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        EVOLUTIONARY_NICHE_FRAMEWORK_SOURCE_SPECS.map((s) => [
          `https://api.openalex.org/works/${s.openAlexId}`,
          makeMockWork(s)
        ])
      )
      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const body = byUrl.get(url)
        if (!body) return new Response('Not Found', { status: 404 })
        return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
      const fixedNow = () => new Date('2026-12-30T00:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(evolutionaryNicheFrameworkAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p902-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p902-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(evolutionaryNicheFrameworkAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p902-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(48)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
