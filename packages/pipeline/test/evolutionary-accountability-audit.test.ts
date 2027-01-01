import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PrimarySourceSchema } from '@ai-research/schema'
import {
  EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS,
  evolutionaryAccountabilityAuditAdapter,
  mergeStagedRun,
  parseOpenAlexAccountabilityWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS)[number]): string =>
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

describe('P9.04 evolutionary-accountability-audit adapter & pure helpers', () => {
  test('parseOpenAlexAccountabilityWork rejects wrong/null DOI (incl. 5 canonical redirects & 3 traps) and preserves 1937-1976 dates', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p904-coase-1937-firm', '1937-11-01'],
      ['src-p904-becker-1968-crime', '1968-03-01'],
      ['src-p904-frankfurt-1969', '1969-12-04'],
      ['src-p904-stigler-1971-regulation', '1971-01-01'],
      ['src-p904-posner-1974-regulation', '1974-01-01'],
      ['src-p904-peltzman-1976-regulation', '1976-08-01']
    ]
    const sha = 'b'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexAccountabilityWork(spec, makeMockWork(spec), '2026-12-30T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    // All 5 canonical redirects must reject their pre-redirect DOIs
    const redirectChecks: readonly [string, string][] = [
      ['src-p904-bebchuk-fried-2003', '10.1257/089533003769204362'],
      ['src-p904-morck-2005-entrenchment', '10.1257/002205105774431252'],
      ['src-p904-lund-pollman-2021', '10.2139/ssrn.3775846'],
      ['src-p904-shleifer-2004-ethics', '10.1257/0002828041301498'],
      ['src-p904-peltzman-1976-regulation', '10.1086/466865']
    ]
    for (const [sid, oldDoi] of redirectChecks) {
      const spec = EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const wrongJson = JSON.stringify({
        id: `https://openalex.org/${spec.openAlexId}`,
        doi: `https://doi.org/${oldDoi}`,
        title: spec.fallbackTitle,
        publication_date: spec.fallbackPublishedAt
      })
      expect(() => parseOpenAlexAccountabilityWork(spec, wrongJson, '2026-12-30T00:00:00Z', sha)).toThrow(
        /OpenAlex DOI mismatch/
      )
    }

    // All 3 caught wrong-paper DOI traps and null DOI must throw
    const coase = EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS[0]
    expect(coase).toBeDefined()
    if (!coase) return
    for (const badDoi of ['10.1093/acprof:oso/9780199915262.003.0002', '10.1002/bsl.803', '10.1038/nrn3556', null]) {
      const trapJson = JSON.stringify({
        id: `https://openalex.org/${coase.openAlexId}`,
        doi: badDoi ? `https://doi.org/${badDoi}` : null,
        title: 'Wrong Trap Paper',
        publication_date: '2010-01-01'
      })
      expect(() => parseOpenAlexAccountabilityWork(coase, trapJson, '2026-12-30T00:00:00Z', sha)).toThrow(
        /OpenAlex DOI mismatch/
      )
    }
  })

  test('48 unique src-p904-* specs exclude 3 DOI traps & Buckholtz 2012 while locking 5 canonical redirects', () => {
    expect(EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.length).toBe(48)
    const ids = new Set(EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))
    const slugs = new Set(EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map((s) => s.slug))

    expect(ids.size).toBe(48)
    expect(oaIds.size).toBe(48)
    expect(dois.size).toBe(48)
    expect(slugs.size).toBe(48)
    for (const sid of ids) {
      expect(sid.startsWith('src-p904-')).toBe(true)
    }

    // Banned wrong-paper DOI traps
    expect(dois.has('10.1093/acprof:oso/9780199915262.003.0002')).toBe(false)
    expect(dois.has('10.1002/bsl.803')).toBe(false)
    expect(dois.has('10.1038/nrn3556')).toBe(false)

    // Already-canonical duplicate excluded (Buckholtz & Marois 2012)
    expect(oaIds.has('W1978745469')).toBe(false)

    // 5 locked canonical OpenAlex DOI redirects
    expect(dois.has('10.1017/cbo9780511817410.026')).toBe(true)
    expect(dois.has('10.3386/w10692')).toBe(true)
    expect(dois.has('10.67929/ecgi-law-564-2021')).toBe(true)
    expect(dois.has('10.3386/w10269')).toBe(true)
    expect(dois.has('10.3386/w0133')).toBe(true)
  })

  test('0 canonical_url collisions against non-p904 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP904Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p904-')) continue
      if (row.canonical_url) existingNonP904Urls.add(row.canonical_url)
    }
    const collisions = EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP904Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('first run merges 48 sources and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p904-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        EVOLUTIONARY_ACCOUNTABILITY_AUDIT_SOURCE_SPECS.map((s) => [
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

      const run1 = await runAdapter(evolutionaryAccountabilityAuditAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p904-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p904-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(evolutionaryAccountabilityAuditAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p904-run-2',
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
