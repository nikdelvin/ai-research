import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  COGNITION_MORAVEC_THEORY_SOURCE_SPECS,
  cognitionMoravecTheoryAdapter,
  mergeStagedRun,
  parseOpenAlexMoravecWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof COGNITION_MORAVEC_THEORY_SOURCE_SPECS)[number]): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: spec.expectedDoi ? `https://doi.org/${spec.expectedDoi}` : null,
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

describe('P8.05 cognition-moravec-theory adapter & pure helpers', () => {
  test('parseOpenAlexMoravecWork enforces DOI lock, DOI-less title lock on Moravec 1998, and >=1900 dates', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p805-shannon-1948', '1948-07-01'],
      ['src-p805-landauer-1961', '1961-07-01'],
      ['src-p805-newell-simon-1976', '1976-03-01'],
      ['src-p805-moravec-1980', '1980-01-01'],
      ['src-p805-fodor-1983', '1983-04-06'],
      ['src-p805-brooks-1990', '1990-06-01'],
      ['src-p805-brooks-1991', '1991-01-01'],
      ['src-p805-moravec-1998', '1998-01-01']
    ]
    const sha = 'a'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexMoravecWork(spec, makeMockWork(spec), '2026-12-29T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.canonical_url).toBe(`https://api.openalex.org/works/${spec.openAlexId}`)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    const chollet = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.find((s) => s.source_id === 'src-p805-chollet-2019')
    expect(chollet).toBeDefined()
    if (!chollet) return

    const wrongDoiJson = JSON.stringify({
      id: `https://openalex.org/${chollet.openAlexId}`,
      doi: 'https://doi.org/10.48550/arxiv.2409.14496',
      title: 'Wrong Gurevich 2024 Paper',
      publication_date: '2024-09-22'
    })
    expect(() => parseOpenAlexMoravecWork(chollet, wrongDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const nullDoiJson = JSON.stringify({
      id: `https://openalex.org/${chollet.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '2019-11-05'
    })
    expect(() => parseOpenAlexMoravecWork(chollet, nullDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const moravec1998 = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.find((s) => s.source_id === 'src-p805-moravec-1998')
    expect(moravec1998).toBeDefined()
    if (!moravec1998) return

    const wrongTitleJson = JSON.stringify({
      id: `https://openalex.org/${moravec1998.openAlexId}`,
      doi: null,
      title: 'Unrelated Book Review in Leonardo',
      publication_date: '1998-01-01'
    })
    expect(() => parseOpenAlexMoravecWork(moravec1998, wrongTitleJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex title mismatch/
    )
  })

  test('32 unique src-p805-* specs (31 DOI-locked + 1 DOI-less title-locked) exclude verified traps and duplicates', () => {
    expect(COGNITION_MORAVEC_THEORY_SOURCE_SPECS.length).toBe(32)
    const ids = new Set(COGNITION_MORAVEC_THEORY_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(COGNITION_MORAVEC_THEORY_SOURCE_SPECS.map((s) => s.openAlexId))
    const nonNullDois = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.filter((s) => s.expectedDoi !== null).map((s) =>
      (s.expectedDoi ?? '').toLowerCase()
    )
    const nullDoiSpecs = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.filter((s) => s.expectedDoi === null)

    expect(ids.size).toBe(32)
    expect(oaIds.size).toBe(32)
    expect(nonNullDois.length).toBe(31)
    expect(new Set(nonNullDois).size).toBe(31)
    expect(nullDoiSpecs.length).toBe(1)
    expect(nullDoiSpecs[0]?.source_id).toBe('src-p805-moravec-1998')

    for (const sid of ids) {
      expect(sid.startsWith('src-p805-')).toBe(true)
    }

    const doiSet = new Set(nonNullDois)
    expect(doiSet.has('10.2307/j.ctv1pnc1k7')).toBe(false)
    expect(doiSet.has('10.2307/1575314')).toBe(false)
    expect(doiSet.has('10.48550/arxiv.2409.14496')).toBe(false)
    expect(doiSet.has('10.48550/arxiv.1911.01547')).toBe(true)
    expect(oaIds.has('W2949025125')).toBe(false)
    expect(oaIds.has('W2075187489')).toBe(false)
  })

  test('0 canonical_url collisions against non-p805 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP805Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p805-')) continue
      if (row.canonical_url) existingNonP805Urls.add(row.canonical_url)
    }
    const collisions = COGNITION_MORAVEC_THEORY_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP805Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 32 sources and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p805-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        COGNITION_MORAVEC_THEORY_SOURCE_SPECS.map((s) => [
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
      const fixedNow = () => new Date('2026-12-29T18:30:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionMoravecTheoryAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p805-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p805-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(cognitionMoravecTheoryAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p805-run-2',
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
      expect(srcDiff?.unchangedCount).toBe(32)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
