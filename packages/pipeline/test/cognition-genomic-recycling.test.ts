import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS,
  cognitionGenomicRecyclingAdapter,
  mergeStagedRun,
  parseOpenAlexGenomicWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS)[number]): string =>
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

describe('P8.03 cognition-genomic-recycling adapter & pure helpers', () => {
  test('parseOpenAlexGenomicWork rejects wrong/null DOI and preserves pre-2017 historical dates', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p803-sperry-1963', '1963-10-01'],
      ['src-p803-hubel-wiesel-1970', '1970-02-01'],
      ['src-p803-schmandt-besserat-1978', '1978-06-01'],
      ['src-p803-meister-1991', '1991-05-17'],
      ['src-p803-sadato-1996', '1996-04-01']
    ]
    const sha = 'a'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexGenomicWork(spec, makeMockWork(spec), '2026-12-29T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    const shuvaev = COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.find((s) => s.source_id === 'src-p803-shuvaev-2024')
    expect(shuvaev).toBeDefined()
    if (!shuvaev) return

    const wrongDoiJson = JSON.stringify({
      id: `https://openalex.org/${shuvaev.openAlexId}`,
      doi: 'https://doi.org/10.1038/s41467-024-50828-6',
      title: 'Wrong Cyanobacteria Paper',
      publication_date: '2024-07-01'
    })
    expect(() => parseOpenAlexGenomicWork(shuvaev, wrongDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const nullDoiJson = JSON.stringify({
      id: `https://openalex.org/${shuvaev.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '2024-09-12'
    })
    expect(() => parseOpenAlexGenomicWork(shuvaev, nullDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )
  })

  test('40 unique src-p803-* specs exclude both verified DOI-collision traps', () => {
    expect(COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.length).toBe(40)
    const ids = new Set(COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))

    expect(ids.size).toBe(40)
    expect(oaIds.size).toBe(40)
    expect(dois.size).toBe(40)
    for (const sid of ids) {
      expect(sid.startsWith('src-p803-')).toBe(true)
    }
    expect(dois.has('10.1038/s41467-024-50828-6')).toBe(false)
    expect(dois.has('10.1038/s41467-020-16944-9')).toBe(false)
    expect(dois.has('10.1073/pnas.2409160121')).toBe(true)
    expect(dois.has('10.1016/j.neuron.2019.10.031')).toBe(true)
  })

  test('0 canonical_url collisions against non-p803 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP803Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p803-')) continue
      if (row.canonical_url) existingNonP803Urls.add(row.canonical_url)
    }
    const collisions = COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP803Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 40 sources and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p803-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        COGNITION_GENOMIC_RECYCLING_SOURCE_SPECS.map((s) => [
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
      const fixedNow = () => new Date('2026-12-29T17:20:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionGenomicRecyclingAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p803-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p803-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(cognitionGenomicRecyclingAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p803-run-2',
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
      expect(srcDiff?.unchangedCount).toBe(40)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
