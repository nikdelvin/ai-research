import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { HumanAiBandwidthBenchmarkSchema, PrimarySourceSchema } from '@ai-research/schema'
import {
  buildCognitiveProstheticRctRows,
  COGNITION_PROSTHETICS_SOURCE_SPECS,
  cognitionProstheticsAdapter,
  mergeStagedRun,
  parseOpenAlexProstheticsWork,
  QUARANTINED_P804_SOURCE_IDS,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof COGNITION_PROSTHETICS_SOURCE_SPECS)[number]): string =>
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

describe('P8.04 cognition-prosthetics adapter & pure helpers', () => {
  test('parseOpenAlexProstheticsWork rejects wrong/null DOI (incl. auction trap) and preserves pre-2017 dates', () => {
    const expectedDates: readonly [string, string][] = [
      ['src-p804-bainbridge-1983', '1983-11-01'],
      ['src-p804-wegner-1987', '1987-01-01'],
      ['src-p804-endsley-1995', '1995-03-01'],
      ['src-p804-parasuraman-riley-1997', '1997-06-01'],
      ['src-p804-clark-chalmers-1998', '1998-01-01'],
      ['src-p804-skitka-1999', '1999-11-01'],
      ['src-p804-kruger-dunning-1999', '1999-12-01']
    ]
    const sha = 'a'.repeat(64)

    for (const [sid, pubDate] of expectedDates) {
      const spec = COGNITION_PROSTHETICS_SOURCE_SPECS.find((s) => s.source_id === sid)
      expect(spec).toBeDefined()
      if (!spec) return
      const parsed = parseOpenAlexProstheticsWork(spec, makeMockWork(spec), '2026-12-29T00:00:00Z', sha)
      expect(PrimarySourceSchema.safeParse(parsed).success).toBe(true)
      expect(parsed.published_at).toBe(pubDate)
      expect(parsed.storage_mode).toBe('metadata_only')
      expect(parsed.license_spdx).toBe('CC0-1.0')
    }

    const fugener = COGNITION_PROSTHETICS_SOURCE_SPECS.find((s) => s.source_id === 'src-p804-fugener-2021')
    expect(fugener).toBeDefined()
    if (!fugener) return

    const trapDoiJson = JSON.stringify({
      id: `https://openalex.org/${fugener.openAlexId}`,
      doi: 'https://doi.org/10.1287/isre.2021.1018',
      title: 'Competing Combinatorial Auctions',
      publication_date: '2021-09-01'
    })
    expect(() => parseOpenAlexProstheticsWork(fugener, trapDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const nullDoiJson = JSON.stringify({
      id: `https://openalex.org/${fugener.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '2021-09-01'
    })
    expect(() => parseOpenAlexProstheticsWork(fugener, nullDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )
  })

  test('48 unique src-p804-* specs exclude verified DOI/ID traps and catalog 4 quarantined IDs', () => {
    expect(COGNITION_PROSTHETICS_SOURCE_SPECS.length).toBe(48)
    const ids = new Set(COGNITION_PROSTHETICS_SOURCE_SPECS.map((s) => s.source_id))
    const oaIds = new Set(COGNITION_PROSTHETICS_SOURCE_SPECS.map((s) => s.openAlexId))
    const dois = new Set(COGNITION_PROSTHETICS_SOURCE_SPECS.map((s) => s.expectedDoi.toLowerCase()))

    expect(ids.size).toBe(48)
    expect(oaIds.size).toBe(48)
    expect(dois.size).toBe(48)
    for (const sid of ids) {
      expect(sid.startsWith('src-p804-')).toBe(true)
    }
    expect(dois.has('10.1287/isre.2021.1018')).toBe(false)
    expect(oaIds.has('W7126424358')).toBe(false)
    expect(oaIds.has('W4413342787')).toBe(false)
    expect(dois.has('10.25300/misq/2021/16553')).toBe(true)
    expect(oaIds.has('W7124228484')).toBe(true)
    expect(oaIds.has('W4411627694')).toBe(true)
    for (const qId of QUARANTINED_P804_SOURCE_IDS) {
      expect(ids.has(qId)).toBe(true)
    }
  })

  test('0 canonical_url collisions against non-p804 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP804Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p804-')) continue
      if (row.canonical_url) existingNonP804Urls.add(row.canonical_url)
    }
    const collisions = COGNITION_PROSTHETICS_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP804Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('buildCognitiveProstheticRctRows emits 18 balanced schema-valid rows (9+ / 9-, 0 quarantined, valid subsystem FKs)', () => {
    const rows = buildCognitiveProstheticRctRows()
    expect(rows.length).toBe(18)

    const quarantined = new Set<string>(QUARANTINED_P804_SOURCE_IDS)
    const specIds = new Set(COGNITION_PROSTHETICS_SOURCE_SPECS.map((s) => s.source_id))
    const brainYaml = readFileSync(join(REPO_ROOT, 'data', 'cognition', 'brain-subsystems.yaml'), 'utf-8')
    const validSubsystems = new Set<string>()
    for (const match of brainYaml.matchAll(/^- id:\s*([a-z0-9-]+)/gm)) {
      if (match[1]) validSubsystems.add(match[1])
    }

    let pos = 0
    let neg = 0
    for (const row of rows) {
      expect(HumanAiBandwidthBenchmarkSchema.safeParse(row).success).toBe(true)
      expect(row.channel_category).toBe('cognitive_prosthetic_rct')
      expect(row.human_metric_unit).toBe('effect_pct')
      expect(row.ai_comparator_model_id).toBeNull()
      expect(row.ai_metric_value).toBeNull()
      expect(row.ai_metric_unit).toBeNull()
      expect(row.silicon_to_human_ratio).toBeNull()
      expect(row.counter_evidence_and_limits.trim().length).toBeGreaterThanOrEqual(100)
      expect(specIds.has(row.source_id)).toBe(true)
      expect(quarantined.has(row.source_id)).toBe(false)
      if (row.independent_source_id) {
        expect(specIds.has(row.independent_source_id)).toBe(true)
        expect(quarantined.has(row.independent_source_id)).toBe(false)
      }
      if (row.subsystem_id) expect(validSubsystems.has(row.subsystem_id)).toBe(true)
      if (row.human_ci_or_range_low !== null && row.human_ci_or_range_high !== null) {
        expect(row.human_metric_value).toBeGreaterThanOrEqual(row.human_ci_or_range_low)
        expect(row.human_metric_value).toBeLessThanOrEqual(row.human_ci_or_range_high)
      }
      if (row.human_metric_value > 0) pos += 1
      if (row.human_metric_value < 0) neg += 1
    }

    expect(pos).toBe(9)
    expect(neg).toBe(9)
    const budzyn = rows.find((r) => r.obs_id === 'rct-budzyn-2025-colonoscopy-deskilling')
    expect(budzyn?.evidence_tier).toBe('E4_EMPIRICAL_FORENSIC')
  })

  test('first run merges 48 sources + 18 RCT rows and offline replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p804-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'cognition'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        COGNITION_PROSTHETICS_SOURCE_SPECS.map((s) => [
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
      const fixedNow = () => new Date('2026-12-29T17:50:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionProstheticsAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p804-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p804-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const run2 = await runAdapter(cognitionProstheticsAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p804-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      const bwDiff = run2.staged.tableDiffs.find((d) => d.table === 'human_ai_bandwidth')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(48)

      expect(bwDiff?.added.length ?? 0).toBe(0)
      expect(bwDiff?.updated.length ?? 0).toBe(0)
      expect(bwDiff?.conflicts.length ?? 0).toBe(0)
      expect(bwDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(bwDiff?.unchangedCount).toBe(18)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
