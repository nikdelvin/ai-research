import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  BrainSubsystemModalitySchema,
  BrainSubsystemSpecSchema,
  EvolutionaryOriginBucketSchema,
  GenomicPriorSplitSchema,
  MoravecAdvantagePolaritySchema
} from '@ai-research/schema'
import {
  buildBrainSubsystems,
  COGNITION_SUBSYSTEMS_SOURCE_SPECS,
  cognitionSubsystemsAdapter,
  mergeStagedRun,
  parseOpenAlexCognitionWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeMockWork = (spec: (typeof COGNITION_SUBSYSTEMS_SOURCE_SPECS)[number]): string =>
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

describe('P8.01 cognition-subsystems adapter & pure helpers', () => {
  test('parseOpenAlexCognitionWork verifies expectedDoi and preserves pre-2017 historical dates', () => {
    const goodale = COGNITION_SUBSYSTEMS_SOURCE_SPECS.find((s) => s.source_id === 'src-p801-goodale-milner-1992')
    const thorpe = COGNITION_SUBSYSTEMS_SOURCE_SPECS.find((s) => s.source_id === 'src-p801-thorpe-1996')
    const attwell = COGNITION_SUBSYSTEMS_SOURCE_SPECS.find((s) => s.source_id === 'src-p801-attwell-laughlin-2001')
    expect(goodale).toBeDefined()
    expect(thorpe).toBeDefined()
    expect(attwell).toBeDefined()
    if (!goodale || !thorpe || !attwell) return

    const sha = 'a'.repeat(64)
    expect(parseOpenAlexCognitionWork(goodale, makeMockWork(goodale), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1992-01-01'
    )
    expect(parseOpenAlexCognitionWork(thorpe, makeMockWork(thorpe), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1996-06-01'
    )
    expect(parseOpenAlexCognitionWork(attwell, makeMockWork(attwell), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '2001-10-01'
    )

    const wrongDoiJson = JSON.stringify({
      id: `https://openalex.org/${goodale.openAlexId}`,
      doi: 'https://doi.org/10.9999/wrong-paper',
      title: 'Wrong Paper',
      publication_date: '1992-01-01'
    })
    expect(() => parseOpenAlexCognitionWork(goodale, wrongDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )

    const missingDoiJson = JSON.stringify({
      id: `https://openalex.org/${goodale.openAlexId}`,
      doi: null,
      title: 'Missing DOI',
      publication_date: '1992-01-01'
    })
    expect(() => parseOpenAlexCognitionWork(goodale, missingDoiJson, '2026-12-29T00:00:00Z', sha)).toThrow(
      /OpenAlex DOI mismatch/
    )
  })

  test('buildBrainSubsystems emits 12 schema-valid rows covering all taxonomy axes and 36/36 sources', () => {
    const rows = buildBrainSubsystems()
    expect(rows.length).toBe(12)
    expect(COGNITION_SUBSYSTEMS_SOURCE_SPECS.length).toBe(36)

    const seenModalities = new Set<string>()
    const seenBuckets = new Set<string>()
    const seenSplits = new Set<string>()
    const polarityCounts = new Map<string, number>()
    const citedSources = new Set<string>()
    let bwNulls = 0
    let metNulls = 0

    for (const row of rows) {
      const parsed = BrainSubsystemSpecSchema.safeParse(row)
      expect(parsed.success).toBe(true)
      seenModalities.add(row.modality_domain)
      seenBuckets.add(row.evolutionary_origin_bucket)
      seenSplits.add(row.genomic_prior_vs_lifetime_learning)
      polarityCounts.set(row.moravec_advantage_polarity, (polarityCounts.get(row.moravec_advantage_polarity) ?? 0) + 1)
      expect(row.evolutionary_onset_years_ago_low).toBeLessThan(row.evolutionary_onset_years_ago_high)
      expect(row.plasticity_and_counter_evidence_notes.trim().length).toBeGreaterThanOrEqual(80)
      if (row.effective_bandwidth_bits_per_sec_est === null) {
        bwNulls += 1
      } else {
        expect(row.effective_bandwidth_bits_per_sec_est).toBeLessThanOrEqual(1000)
      }
      if (row.metabolic_power_share_pct_est === null) metNulls += 1
      for (const sid of row.source_ids) {
        expect(sid.startsWith('src-p801-')).toBe(true)
        citedSources.add(sid)
      }
    }

    expect(seenModalities.size).toBe(BrainSubsystemModalitySchema.options.length)
    expect(seenBuckets.size).toBe(EvolutionaryOriginBucketSchema.options.length)
    expect(seenSplits.size).toBe(GenomicPriorSplitSchema.options.length)
    expect(polarityCounts.size).toBe(MoravecAdvantagePolaritySchema.options.length)
    expect(polarityCounts.get('human_dominant')).toBe(6)
    expect(polarityCounts.get('mixed_transitional')).toBe(3)
    expect(polarityCounts.get('silicon_dominant')).toBe(3)
    expect(bwNulls).toBe(6)
    expect(metNulls).toBe(6)

    const specIds = new Set(COGNITION_SUBSYSTEMS_SOURCE_SPECS.map((s) => s.source_id))
    expect(specIds.size).toBe(36)
    const unreferenced = [...specIds].filter((id) => !citedSources.has(id))
    expect(unreferenced).toEqual([])
  })

  test('0 canonical_url collisions against non-p801 canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP801Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p801-')) continue
      if (row.canonical_url) existingNonP801Urls.add(row.canonical_url)
    }
    const collisions = COGNITION_SUBSYSTEMS_SOURCE_SPECS.map(
      (s) => `https://api.openalex.org/works/${s.openAlexId}`
    ).filter((u) => existingNonP801Urls.has(u))
    expect(collisions).toEqual([])
  })

  test('empty-stub [] YAML merge produces valid YAML and second runAdapter replay yields 0 diffs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p801-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'cognition'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'cognition', 'brain-subsystems.yaml'), '[]\n', 'utf-8')
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map(
        COGNITION_SUBSYSTEMS_SOURCE_SPECS.map((s) => [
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
      const fixedNow = () => new Date('2026-12-29T12:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionSubsystemsAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p801-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p801-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const mergedYaml = readFileSync(join(tmp, 'data', 'cognition', 'brain-subsystems.yaml'), 'utf-8')
      expect(mergedYaml.startsWith('[]')).toBe(false)
      const parsedYaml = Bun.YAML.parse(mergedYaml) as unknown[]
      expect(Array.isArray(parsedYaml)).toBe(true)
      expect(parsedYaml.length).toBe(12)
      expect(existsSync(join(tmp, 'data', 'observations', 'sources.jsonl'))).toBe(true)

      const run2 = await runAdapter(cognitionSubsystemsAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p801-run-2',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      const srcDiff = run2.staged.tableDiffs.find((d) => d.table === 'sources')
      const subDiff = run2.staged.tableDiffs.find((d) => d.table === 'brain_subsystems')
      expect(srcDiff?.added.length ?? 0).toBe(0)
      expect(srcDiff?.updated.length ?? 0).toBe(0)
      expect(srcDiff?.conflicts.length ?? 0).toBe(0)
      expect(srcDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(srcDiff?.unchangedCount).toBe(36)

      expect(subDiff?.added.length ?? 0).toBe(0)
      expect(subDiff?.updated.length ?? 0).toBe(0)
      expect(subDiff?.conflicts.length ?? 0).toBe(0)
      expect(subDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(subDiff?.unchangedCount).toBe(12)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
