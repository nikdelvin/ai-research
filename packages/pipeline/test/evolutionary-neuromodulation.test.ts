import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  EvolutionaryConservationSchema,
  NeuromodulatorClassSchema,
  NeuromodulatoryDriveSchema
} from '@ai-research/schema'
import {
  buildNeuromodulatoryLoops,
  EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS,
  evolutionaryNeuromodulationAdapter,
  mergeStagedRun,
  parseOpenAlexEvolutionaryWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS)[number]): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: `https://doi.org/${spec.expectedDoi}`,
    title: spec.fallbackTitle,
    publication_date: spec.fallbackPublishedAt,
    publication_year: Number(spec.fallbackPublishedAt.slice(0, 4)),
    cited_by_count: 1000,
    counts_by_year: [
      { year: 2024, cited_by_count: 100 },
      { year: 2025, cited_by_count: 120 }
    ],
    authorships: [{ author: { display_name: spec.fallbackAuthors } }],
    primary_location: { source: { display_name: 'Mock Journal' } }
  })

describe('P9.01 evolutionary-neuromodulation adapter & pure helpers', () => {
  test('parseOpenAlexEvolutionaryWork verifies expectedDoi (incl. Moncrieff FOCUS reprint) and preserves 1974-1998 dates', () => {
    const solomon = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.find(
      (s) => s.source_id === 'src-p901-solomon-corbit-1974'
    )
    const raleigh = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.find((s) => s.source_id === 'src-p901-raleigh-1991')
    const schultz = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.find((s) => s.source_id === 'src-p901-schultz-1997')
    const mcewen = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.find((s) => s.source_id === 'src-p901-mcewen-1998')
    const moncrieff = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.find((s) => s.source_id === 'src-p901-moncrieff-2022')
    expect(solomon).toBeDefined()
    expect(raleigh).toBeDefined()
    expect(schultz).toBeDefined()
    expect(mcewen).toBeDefined()
    expect(moncrieff).toBeDefined()
    if (!solomon || !raleigh || !schultz || !mcewen || !moncrieff) return

    const sha = 'a'.repeat(64)
    expect(
      parseOpenAlexEvolutionaryWork(solomon, makeMockWork(solomon), '2026-12-30T00:00:00Z', sha).published_at
    ).toBe('1974-03-01')
    expect(
      parseOpenAlexEvolutionaryWork(raleigh, makeMockWork(raleigh), '2026-12-30T00:00:00Z', sha).published_at
    ).toBe('1991-09-01')
    expect(
      parseOpenAlexEvolutionaryWork(schultz, makeMockWork(schultz), '2026-12-30T00:00:00Z', sha).published_at
    ).toBe('1997-03-14')
    expect(parseOpenAlexEvolutionaryWork(mcewen, makeMockWork(mcewen), '2026-12-30T00:00:00Z', sha).published_at).toBe(
      '1998-01-15'
    )
    expect(moncrieff.expectedDoi).toBe('10.1176/appi.focus.26024112')
    expect(
      parseOpenAlexEvolutionaryWork(moncrieff, makeMockWork(moncrieff), '2026-12-30T00:00:00Z', sha).published_at
    ).toBe('2022-07-20')

    const wrongDoiJson = JSON.stringify({
      id: `https://openalex.org/${moncrieff.openAlexId}`,
      doi: 'https://doi.org/10.9999/wrong-paper',
      title: 'Wrong Paper',
      publication_date: '2022-07-20'
    })
    expect(() => parseOpenAlexEvolutionaryWork(moncrieff, wrongDoiJson, '2026-12-30T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const missingDoiJson = JSON.stringify({
      id: `https://openalex.org/${solomon.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '1974-03-01'
    })
    expect(() => parseOpenAlexEvolutionaryWork(solomon, missingDoiJson, '2026-12-30T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )
  })

  test('buildNeuromodulatoryLoops emits 10 schema-valid rows covering 7/7 classes, 4/4 conservation tiers, and 56/56 sources', () => {
    const rows = buildNeuromodulatoryLoops()
    expect(rows.length).toBe(10)
    expect(EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.length).toBe(56)

    const seenClasses = new Set<string>()
    const conservationCounts = new Map<string, number>()
    const citedSources = new Set<string>()

    for (const row of rows) {
      const parsed = NeuromodulatoryDriveSchema.safeParse(row)
      expect(parsed.success).toBe(true)
      seenClasses.add(row.primary_neuromodulator_class)
      conservationCounts.set(
        row.evolutionary_conservation_level,
        (conservationCounts.get(row.evolutionary_conservation_level) ?? 0) + 1
      )
      expect(row.popular_myth_corrected.trim().length).toBeGreaterThanOrEqual(80)
      expect(row.prosocial_or_balancing_counter_mechanism.trim().length).toBeGreaterThanOrEqual(80)
      for (const sid of row.source_ids) {
        expect(sid.startsWith('src-p901-')).toBe(true)
        citedSources.add(sid)
      }
    }

    expect(seenClasses.size).toBe(NeuromodulatorClassSchema.options.length)
    expect(conservationCounts.size).toBe(EvolutionaryConservationSchema.options.length)
    expect(conservationCounts.get('pan_bilaterian')).toBe(2)
    expect(conservationCounts.get('vertebrate_conserved')).toBe(5)
    expect(conservationCounts.get('mammalian_conserved')).toBe(1)
    expect(conservationCounts.get('primate_expanded')).toBe(2)

    const specIds = new Set(EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.map((s) => s.source_id))
    expect(specIds.size).toBe(56)
    const unreferenced = [...specIds].filter((id) => !citedSources.has(id))
    expect(unreferenced).toEqual([])
  })

  test('0 canonical_url collisions against non-p901 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP901Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p901-')) continue
      if (row.canonical_url) existingNonP901Urls.add(row.canonical_url)
    }
    const collisions = EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP901Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('empty-stub [] YAML merge produces valid YAML and second runAdapter replay yields 0 diffs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p901-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'evolutionary-dynamics'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'evolutionary-dynamics', 'neuromodulatory-loops.yaml'), '[]\n', 'utf-8')
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        EVOLUTIONARY_NEUROMODULATION_SOURCE_SPECS.map((s) => [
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
      const fixedNow = () => new Date('2026-12-30T12:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(evolutionaryNeuromodulationAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p901-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p901-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const mergedYaml = readFileSync(join(tmp, 'data', 'evolutionary-dynamics', 'neuromodulatory-loops.yaml'), 'utf-8')
      expect(mergedYaml.startsWith('[]')).toBe(false)
      const parsedYaml = Bun.YAML.parse(mergedYaml) as unknown[]
      expect(Array.isArray(parsedYaml)).toBe(true)
      expect(parsedYaml.length).toBe(10)
      expect(existsSync(join(tmp, 'data', 'observations', 'sources.jsonl'))).toBe(true)

      const run2 = await runAdapter(evolutionaryNeuromodulationAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p901-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      const loopDiff = run2.staged.tableDiffs.find((d) => d.table === 'neuromodulatory_loops')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(56)

      expect(loopDiff?.added.length ?? 0).toBe(0)
      expect(loopDiff?.updated.length ?? 0).toBe(0)
      expect(loopDiff?.conflicts.length ?? 0).toBe(0)
      expect(loopDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(loopDiff?.unchangedCount).toBe(10)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
