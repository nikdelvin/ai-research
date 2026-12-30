import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  BANNED_REPLICATOR_DOI_TRAPS,
  EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS,
  evolutionaryReplicatorTheoryAdapter,
  mergeStagedRun,
  parseOpenAlexReplicatorWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS)[number]): string =>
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

describe('P9.05 evolutionary-replicator-theory adapter & pure helpers', () => {
  test('parseOpenAlexReplicatorWork preserves 1970-1981 dates and rejects wrong/null/trap DOIs', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p905-price-1970', '1970-08-01'],
      ['src-p905-schelling-1971', '1971-07-01'],
      ['src-p905-lande-1976', '1976-06-01'],
      ['src-p905-granovetter-1978-threshold', '1978-05-01'],
      ['src-p905-taylor-jonker-1978', '1978-07-01'],
      ['src-p905-lazear-rosen-1981', '1981-10-01']
    ]
    const sha = 'c'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexReplicatorWork(spec, makeMockWork(spec), '2026-12-30T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
      expect(parsed.local_path).toBeNull()
    }

    const first = EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS[0]
    expect(first).toBeDefined()
    if (!first) return
    for (const badDoi of ['10.2307/1803469', '10.9999/wrong-doi', null]) {
      const trapJson = JSON.stringify({
        id: `https://openalex.org/${first.openAlexId}`,
        doi: badDoi ? `https://doi.org/${badDoi}` : null,
        title: 'Wrong or Trap Paper',
        publication_date: '1981-01-01'
      })
      expect(() => parseOpenAlexReplicatorWork(first, trapJson, '2026-12-30T00:00:00Z', sha)).toThrow(
        /OpenAlex DOI mismatch/
      )
    }
  })

  test('40 unique src-p905-* specs ban 10.2307/1803469 and have unique IDs/DOIs/slugs', () => {
    expect(EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.length).toBe(40)
    const ids = new Set(EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))
    const slugs = new Set(EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map((s) => s.slug))

    expect(ids.size).toBe(40)
    expect(oaIds.size).toBe(40)
    expect(dois.size).toBe(40)
    expect(slugs.size).toBe(40)
    for (const sid of ids) {
      expect(sid.startsWith('src-p905-')).toBe(true)
    }
    for (const trap of BANNED_REPLICATOR_DOI_TRAPS) {
      expect(dois.has(trap)).toBe(false)
    }
    expect(dois.has('10.2307/1803469')).toBe(false)
  })

  test('0 canonical_url collisions against non-p905 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP905Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p905-')) continue
      if (row.canonical_url) existingNonP905Urls.add(row.canonical_url)
    }
    const collisions = EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP905Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 40 sources with exact PRISMA log and offline replay yields 0 diffs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p905-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        EVOLUTIONARY_REPLICATOR_THEORY_SOURCE_SPECS.map((s) => [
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

      const run1 = await runAdapter(evolutionaryReplicatorTheoryAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p905-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      expect(run1.staged.manifest.prismaWarnings).toEqual([])
      const merged = mergeStagedRun(tmp, 'p905-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const prismaRows = readFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), 'utf-8')
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      expect(prismaRows.length).toBe(1)
      expect(prismaRows[0]?.n_identified).toBe(41)
      expect(prismaRows[0]?.n_screened).toBe(41)
      expect(prismaRows[0]?.n_excluded_by_reason).toEqual({ nonexistent_doi_404_trap: 1 })
      expect(prismaRows[0]?.n_included).toBe(40)

      const run2 = await runAdapter(evolutionaryReplicatorTheoryAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p905-run-2',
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
