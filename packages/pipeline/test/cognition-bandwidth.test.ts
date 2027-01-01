import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  BandwidthChannelCategorySchema,
  BandwidthMetricUnitSchema,
  HumanAiBandwidthBenchmarkSchema
} from '@ai-research/schema'
import {
  buildHumanAiBandwidthRows,
  COGNITION_BANDWIDTH_GITHUB_SPECS,
  COGNITION_BANDWIDTH_OPENALEX_SPECS,
  cognitionBandwidthAdapter,
  mergeStagedRun,
  parseDeepSeekOpenInfraMetrics,
  parseMlperfLoadgenConf,
  parseMlperfV60Metrics,
  parseOpenAlexBandwidthWork,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const MOCK_MLPERF_JSON = JSON.stringify([
  {
    ID: '6.0-0078',
    Model: 'deepseek-r1',
    Scenario: 'Interactive',
    'Total Accelerators': 72,
    Performance_Result: 250634,
    Performance_Units: 'Tokens/s',
    Notes: 'NVIDIA GB300 NVL72, 1400W TGP Per GPU',
    has_power: false
  },
  {
    ID: '6.0-0078',
    Model: 'llama3.1-405b',
    Scenario: 'Interactive',
    'Total Accelerators': 72,
    Performance_Result: 18365.4,
    Performance_Units: 'Tokens/s',
    Notes: 'NVIDIA GB300 NVL72, 1400W TGP Per GPU',
    has_power: false
  },
  {
    ID: '6.0-0078',
    Model: 'gpt-oss-120b',
    Scenario: 'Interactive',
    'Total Accelerators': 72,
    Performance_Result: 677199,
    Performance_Units: 'Tokens/s',
    Notes: 'NVIDIA GB300 NVL72, 1400W TGP Per GPU',
    has_power: false
  }
])

const MOCK_LOADGEN_CONF = [
  '# mock mlperf.conf',
  'deepseek-r1-interactive.Server.ttft_latency = 1500',
  'llama3_1-405b-interactive.Server.ttft_latency = 4500',
  'gpt-oss-120b-interactive.Server.tpot_latency = 15',
  'llama3_1-8b-interactive.Server.tpot_latency = 30'
].join('\n')

const MOCK_DEEPSEEK_MD = [
  '- Total input tokens: 608B, of which 342B tokens (56.3%) hit the on-disk KV cache.',
  '- Total output tokens: 168B. The average output speed was 20–22 tokens per second.',
  '- Each H800 node delivers an average throughput of ~73.7k tokens/s input (including cache hits) during prefilling or ~14.8k tokens/s output during decoding.'
].join('\n')

const makeMockOpenAlex = (spec: (typeof COGNITION_BANDWIDTH_OPENALEX_SPECS)[number]): string =>
  JSON.stringify({
    id: `https://openalex.org/${spec.openAlexId}`,
    doi: spec.expectedDoi !== null ? `https://doi.org/${spec.expectedDoi}` : null,
    title: spec.fallbackTitle,
    publication_date: spec.fallbackPublishedAt,
    publication_year: Number(spec.fallbackPublishedAt.slice(0, 4)),
    cited_by_count: 500,
    counts_by_year: [
      { year: 2024, cited_by_count: 40 },
      { year: 2025, cited_by_count: 50 }
    ],
    authorships: [{ author: { display_name: spec.fallbackAuthors } }],
    primary_location: { source: { display_name: 'Mock Journal' } }
  })

describe('P8.02 cognition-bandwidth adapter & pure helpers', () => {
  test('parseOpenAlexBandwidthWork enforces expectedDoi or DOI-less title match and preserves 1951-1969 dates', () => {
    const shannon = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-shannon-1951')
    const brown = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-brown-1992')
    const hick = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-hick-1952')
    const fitts = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-fitts-1954')
    const miller = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-miller-1956')
    const foulke = COGNITION_BANDWIDTH_OPENALEX_SPECS.find((s) => s.source_id === 'src-p802-foulke-sticht-1969')
    expect(shannon && brown && hick && fitts && miller && foulke).toBeTruthy()
    if (!shannon || !brown || !hick || !fitts || !miller || !foulke) return

    const sha = 'b'.repeat(64)
    expect(
      parseOpenAlexBandwidthWork(shannon, makeMockOpenAlex(shannon), '2026-12-29T00:00:00Z', sha).published_at
    ).toBe('1951-01-01')
    expect(parseOpenAlexBandwidthWork(hick, makeMockOpenAlex(hick), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1952-03-01'
    )
    expect(parseOpenAlexBandwidthWork(fitts, makeMockOpenAlex(fitts), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1954-01-01'
    )
    expect(parseOpenAlexBandwidthWork(miller, makeMockOpenAlex(miller), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1956-03-01'
    )
    expect(parseOpenAlexBandwidthWork(foulke, makeMockOpenAlex(foulke), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1969-07-01'
    )
    expect(parseOpenAlexBandwidthWork(brown, makeMockOpenAlex(brown), '2026-12-29T00:00:00Z', sha).published_at).toBe(
      '1992-03-01'
    )

    expect(() =>
      parseOpenAlexBandwidthWork(
        shannon,
        JSON.stringify({
          id: 'https://openalex.org/W2079145130',
          doi: 'https://doi.org/10.9999/wrong',
          title: 'Wrong'
        }),
        '2026-12-29T00:00:00Z',
        sha
      )
    ).toThrow(/OpenAlex DOI mismatch/)

    expect(() =>
      parseOpenAlexBandwidthWork(
        brown,
        JSON.stringify({
          id: 'https://openalex.org/W2149741699',
          doi: null,
          title: 'Completely unrelated paper title',
          publication_date: '1992-03-01'
        }),
        '2026-12-29T00:00:00Z',
        sha
      )
    ).toThrow(/OpenAlex title mismatch/)
  })

  test('MLPerf v6.0, loadgen/mlperf.conf, and DeepSeek Day 6 parsers extract exact metrics and reject missing keys', () => {
    const mlperf = parseMlperfV60Metrics(MOCK_MLPERF_JSON)
    expect(mlperf.totalAccelerators).toBe(72)
    expect(mlperf.tgpWattsPerGpu).toBe(1400)
    expect(mlperf.hasPower).toBe(false)
    expect(mlperf.deepseekR1GpuTokS).toBeCloseTo(250634 / 72, 4)
    expect(mlperf.llama405bGpuTokS).toBeCloseTo(18365.4 / 72, 4)
    expect(mlperf.gptOss120bGpuTokS).toBeCloseTo(677199 / 72, 4)
    expect(() => parseMlperfV60Metrics('[]')).toThrow(/missing model/)

    const loadgen = parseMlperfLoadgenConf(MOCK_LOADGEN_CONF)
    expect(loadgen.deepseekR1InteractiveTtftMs).toBe(1500)
    expect(loadgen.llama405bInteractiveTtftMs).toBe(4500)
    expect(loadgen.gptOss120bInteractiveTpotMs).toBe(15)
    expect(loadgen.llama8bInteractiveTpotMs).toBe(30)
    expect(() => parseMlperfLoadgenConf('unrelated = 1')).toThrow(/missing positive numeric key/)

    const ds = parseDeepSeekOpenInfraMetrics(MOCK_DEEPSEEK_MD)
    expect(ds.outputSpeedMidTokS).toBe(21)
    expect(ds.kvCacheHitPct).toBeCloseTo(56.3, 4)
    expect(ds.nodePrefillTotalTokS).toBe(73700)
    expect(ds.nodePrefillUncachedTokS).toBeCloseTo(32206.9, 1)
    expect(ds.nodeDecodeTokS).toBe(14800)
    expect(() => parseDeepSeekOpenInfraMetrics('empty markdown')).toThrow(/missing average output speed/)
  })

  test('buildHumanAiBandwidthRows emits 41 schema-valid rows covering 10/11 categories, 5/6 units, ratio parity, and 32/32 adapter sources', () => {
    const rows = buildHumanAiBandwidthRows({
      mlperf: parseMlperfV60Metrics(MOCK_MLPERF_JSON),
      loadgen: parseMlperfLoadgenConf(MOCK_LOADGEN_CONF),
      deepseek: parseDeepSeekOpenInfraMetrics(MOCK_DEEPSEEK_MD)
    })
    expect(rows.length).toBe(41)
    expect(COGNITION_BANDWIDTH_OPENALEX_SPECS.length).toBe(29)
    expect(COGNITION_BANDWIDTH_GITHUB_SPECS.length).toBe(3)

    const cats = new Set<string>()
    const units = new Set<string>()
    const citedAdapterIds = new Set<string>()
    let paired = 0
    let humanOnly = 0

    for (const row of rows) {
      expect(HumanAiBandwidthBenchmarkSchema.safeParse(row).success).toBe(true)
      cats.add(row.channel_category)
      units.add(row.human_metric_unit)
      expect(row.counter_evidence_and_limits.trim().length).toBeGreaterThanOrEqual(80)
      if (row.source_id.startsWith('src-p802-') || row.source_id.startsWith('src-p8w1-')) {
        citedAdapterIds.add(row.source_id)
      }
      if (row.independent_source_id?.startsWith('src-p802-') || row.independent_source_id?.startsWith('src-p8w1-')) {
        citedAdapterIds.add(row.independent_source_id)
      }

      if (row.ai_metric_value === null) {
        humanOnly += 1
        expect(row.ai_comparator_model_id).toBeNull()
        expect(row.ai_metric_unit).toBeNull()
        expect(row.silicon_to_human_ratio).toBeNull()
      } else {
        paired += 1
        expect(row.ai_comparator_model_id).not.toBeNull()
        expect(row.ai_metric_unit).toBe(row.human_metric_unit)
        expect(row.silicon_to_human_ratio).not.toBeNull()
        const expected =
          row.human_metric_unit === 'ms'
            ? row.human_metric_value / row.ai_metric_value
            : row.ai_metric_value / row.human_metric_value
        const relErr = Math.abs((row.silicon_to_human_ratio ?? 0) - expected) / expected
        expect(relErr).toBeLessThanOrEqual(0.02)
      }
    }

    expect(cats.size).toBe(BandwidthChannelCategorySchema.options.length - 1)
    expect(cats.has('cognitive_prosthetic_rct')).toBe(false)
    expect(units.size).toBe(BandwidthMetricUnitSchema.options.length - 1)
    expect(units.has('effect_pct')).toBe(false)
    expect(paired).toBe(16)
    expect(humanOnly).toBe(25)

    const allSpecIds = [
      ...COGNITION_BANDWIDTH_OPENALEX_SPECS.map((s) => s.source_id),
      ...COGNITION_BANDWIDTH_GITHUB_SPECS.map((s) => s.source_id)
    ]
    expect(new Set(allSpecIds).size).toBe(32)
    expect(allSpecIds.filter((id) => !citedAdapterIds.has(id))).toEqual([])
  })

  test('0 canonical_url collisions against non-adapter canonical sources.jsonl rows', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const existingNonP802Urls = new Set<string>()
    for (const line of readFileSync(srcPath, 'utf-8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const row = JSON.parse(trimmed) as { source_id?: string; canonical_url?: string }
      if (row.source_id?.startsWith('src-p802-') || row.source_id?.startsWith('src-p8w1-')) continue
      if (row.canonical_url) existingNonP802Urls.add(row.canonical_url)
    }
    const candidateUrls = [
      ...COGNITION_BANDWIDTH_OPENALEX_SPECS.map((s) => `https://api.openalex.org/works/${s.openAlexId}`),
      ...COGNITION_BANDWIDTH_GITHUB_SPECS.map((s) => s.url)
    ]
    expect(candidateUrls.filter((u) => existingNonP802Urls.has(u))).toEqual([])
  })

  test('full runAdapter + merge + offline dry-run replay yields 0 diffs and 0 conflicts', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p802-replay-'))
    try {
      mkdirSync(join(tmp, 'data', 'cognition'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'observations'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'audits'), { recursive: true })
      mkdirSync(join(tmp, 'data', 'registries'), { recursive: true })
      writeFileSync(join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'audits', 'prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(join(tmp, 'data', 'registries', 'aliases.yaml'), '[]\n', 'utf-8')

      const byUrl = new Map<string, string>()
      for (const s of COGNITION_BANDWIDTH_OPENALEX_SPECS) {
        byUrl.set(`https://api.openalex.org/works/${s.openAlexId}`, makeMockOpenAlex(s))
      }
      byUrl.set(
        'https://raw.githubusercontent.com/mlcommons/inference_results_v6.0/main/summary_results.json',
        MOCK_MLPERF_JSON
      )
      byUrl.set('https://raw.githubusercontent.com/mlcommons/inference/master/loadgen/mlperf.conf', MOCK_LOADGEN_CONF)
      byUrl.set(
        'https://raw.githubusercontent.com/deepseek-ai/open-infra-index/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md',
        MOCK_DEEPSEEK_MD
      )

      const mockFetch = async (input: string | URL | Request): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
        const body = byUrl.get(url)
        if (!body) return new Response('Not Found', { status: 404 })
        return new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain' } })
      }
      const fixedNow = () => new Date('2026-12-29T16:00:00Z')
      const stagingDir = join(tmp, 'staging')
      const cacheDir = join(tmp, 'cache')

      const run1 = await runAdapter(cognitionBandwidthAdapter, {
        rootDir: tmp,
        mode: 'refresh',
        runId: 'p802-run-1',
        stagingBaseDir: stagingDir,
        cacheDir,
        fetchFn: mockFetch,
        nowFn: fixedNow,
        sleepFn: async () => {}
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      const merged = mergeStagedRun(tmp, 'p802-run-1', { apply: true, stagingBaseDir: stagingDir })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)
      expect(existsSync(join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl'))).toBe(true)

      const run2 = await runAdapter(cognitionBandwidthAdapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        runId: 'p802-run-2',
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
      expect(srcDiff?.unchangedCount).toBe(32)

      expect(bwDiff?.added.length ?? 0).toBe(0)
      expect(bwDiff?.updated.length ?? 0).toBe(0)
      expect(bwDiff?.conflicts.length ?? 0).toBe(0)
      expect(bwDiff?.schemaErrors.length ?? 0).toBe(0)
      expect(bwDiff?.unchangedCount).toBe(41)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
