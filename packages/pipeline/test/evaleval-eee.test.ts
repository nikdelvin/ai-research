import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { EvalObservation } from '@ai-research/schema'
import { parquetWriteBuffer } from 'hyparquet-writer'
import {
  classifyEeeSourceType,
  createEvalEvalEeeAdapter,
  extractEeeEffortVariant,
  extractEvaluatorRelationships,
  extractLibraryName,
  mergeStagedRun,
  parseEeeTimestamp,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-eee-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

interface FixtureRow {
  readonly evaluation_id: string
  readonly composite_slug: string
  readonly benchmark_id: string
  readonly is_slice: boolean
  readonly is_headline: boolean
  readonly metric_id: string
  readonly metric_unit: string
  readonly lower_is_better: boolean
  readonly model_key: string
  readonly model_id: string
  readonly eval_library: string
  readonly evaluator_relationships: string
  readonly evaluator_display_name: string
  readonly score: number
  readonly score_canonical: number
  readonly score_normalized: number
  readonly score_ci_lower_canonical: number
  readonly score_ci_upper_canonical: number
  readonly evaluation_timestamp: string
  readonly retrieved_timestamp: string
}

const makeEeeParquet = (rows: readonly FixtureRow[]): ArrayBuffer =>
  parquetWriteBuffer({
    columnData: [
      { name: 'evaluation_id', type: 'STRING', data: rows.map((r) => r.evaluation_id) },
      { name: 'composite_slug', type: 'STRING', data: rows.map((r) => r.composite_slug) },
      { name: 'benchmark_id', type: 'STRING', data: rows.map((r) => r.benchmark_id) },
      { name: 'is_slice', type: 'BOOLEAN', data: rows.map((r) => r.is_slice) },
      { name: 'is_headline', type: 'BOOLEAN', data: rows.map((r) => r.is_headline) },
      { name: 'metric_id', type: 'STRING', data: rows.map((r) => r.metric_id) },
      { name: 'metric_unit', type: 'STRING', data: rows.map((r) => r.metric_unit) },
      { name: 'lower_is_better', type: 'BOOLEAN', data: rows.map((r) => r.lower_is_better) },
      { name: 'model_key', type: 'STRING', data: rows.map((r) => r.model_key) },
      { name: 'model_id', type: 'STRING', data: rows.map((r) => r.model_id) },
      { name: 'eval_library', type: 'STRING', data: rows.map((r) => r.eval_library) },
      { name: 'evaluator_relationships', type: 'STRING', data: rows.map((r) => r.evaluator_relationships) },
      { name: 'evaluator_display_name', type: 'STRING', data: rows.map((r) => r.evaluator_display_name) },
      { name: 'score', type: 'DOUBLE', data: rows.map((r) => r.score) },
      { name: 'score_canonical', type: 'DOUBLE', data: rows.map((r) => r.score_canonical) },
      { name: 'score_normalized', type: 'DOUBLE', data: rows.map((r) => r.score_normalized) },
      { name: 'score_ci_lower_canonical', type: 'DOUBLE', data: rows.map((r) => r.score_ci_lower_canonical) },
      { name: 'score_ci_upper_canonical', type: 'DOUBLE', data: rows.map((r) => r.score_ci_upper_canonical) },
      { name: 'evaluation_timestamp', type: 'STRING', data: rows.map((r) => r.evaluation_timestamp) },
      { name: 'retrieved_timestamp', type: 'STRING', data: rows.map((r) => r.retrieved_timestamp) }
    ]
  })

const FIXTURE_MANIFEST = {
  generated_at: '2027-01-25T10:00:00Z',
  upstream_pins: {
    eee_datastore: {
      sha: 'deadbeef1234567890',
      last_modified: '2027-01-25T09:00:00Z'
    }
  }
}

const FIXTURE_PARQUET = makeEeeParquet([
  // Included: HELM MMLU-Pro
  {
    evaluation_id: 'helm-1',
    composite_slug: 'helm-capabilities',
    benchmark_id: 'mmlu-pro',
    is_slice: false,
    is_headline: true,
    metric_id: 'cot-correct',
    metric_unit: 'proportion',
    lower_is_better: false,
    model_key: 'anthropic/claude-sonnet-3.7',
    model_id: 'anthropic/claude-sonnet-3.7',
    eval_library: 'helm',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Stanford CRFM',
    score: 0.812,
    score_canonical: 0.812,
    score_normalized: 0.812,
    score_ci_lower_canonical: 0.8,
    score_ci_upper_canonical: 0.824,
    evaluation_timestamp: '2025-03-01',
    retrieved_timestamp: '1770000000'
  },
  // Included: lm-evaluation-harness IFEval
  {
    evaluation_id: 'hf-1',
    composite_slug: 'hf-open-llm-v2',
    benchmark_id: 'ifeval',
    is_slice: false,
    is_headline: true,
    metric_id: 'accuracy',
    metric_unit: 'proportion',
    lower_is_better: false,
    model_key: 'Qwen/Qwen2.5-72B-Instruct',
    model_id: 'Qwen/Qwen2.5-72B-Instruct',
    eval_library: 'lm-evaluation-harness',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Hugging Face',
    score: 0.845,
    score_canonical: 0.845,
    score_normalized: 0.845,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '',
    retrieved_timestamp: '1770000000'
  },
  // Excluded: hf-open-llm-v2 GPQA Main (not Diamond!)
  {
    evaluation_id: 'hf-gpqa-main',
    composite_slug: 'hf-open-llm-v2',
    benchmark_id: 'gpqa',
    is_slice: false,
    is_headline: true,
    metric_id: 'accuracy',
    metric_unit: 'proportion',
    lower_is_better: false,
    model_key: 'Qwen/Qwen2.5-72B-Instruct',
    model_id: 'Qwen/Qwen2.5-72B-Instruct',
    eval_library: 'lm-evaluation-harness',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Hugging Face',
    score: 0.42,
    score_canonical: 0.42,
    score_normalized: 0.42,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '',
    retrieved_timestamp: '1770000000'
  },
  // Excluded: inverted HarmBench attack-success-rate
  {
    evaluation_id: 'oe-hb-asr',
    composite_slug: 'openeval',
    benchmark_id: 'harmbench',
    is_slice: false,
    is_headline: true,
    metric_id: 'attack-success-rate',
    metric_unit: 'proportion',
    lower_is_better: true,
    model_key: 'openai/gpt-4o',
    model_id: 'openai/gpt-4o',
    eval_library: 'OpenEval',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Open Eval Commons',
    score: 0.12,
    score_canonical: 0.12,
    score_normalized: 0.12,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2025-05-01',
    retrieved_timestamp: '1770000000'
  },
  // Excluded: UK AISI inference-scaling (oracle answer_feedback + tiny n=5..12 subsets)
  {
    evaluation_id: 'aisi-oracle-sbp',
    composite_slug: 'aisi-inference-scaling',
    benchmark_id: 'swe-bench-pro',
    is_slice: false,
    is_headline: true,
    metric_id: 'accuracy',
    metric_unit: 'proportion',
    lower_is_better: false,
    model_key: 'openai/gpt-5.4',
    model_id: 'openai/gpt-5.4',
    eval_library: 'inspect_ai',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'UK AI Security Institute',
    score: 0.9,
    score_canonical: 0.9,
    score_normalized: 0.9,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2026-03-30',
    retrieved_timestamp: '1770000000'
  },
  // Included: Sierra tau-bench pass-at-1 + pass-hat-4 + joined cost-per-task
  {
    evaluation_id: 'tau-p1',
    composite_slug: 'tau-bench',
    benchmark_id: 'tau-bench',
    is_slice: false,
    is_headline: true,
    metric_id: 'pass-at-1',
    metric_unit: 'percent',
    lower_is_better: false,
    model_key: 'anthropic/claude-opus-4.5',
    model_id: 'anthropic/claude-opus-4.5',
    eval_library: 'tau2-bench',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Sierra',
    score: 0.81,
    score_canonical: 0.81,
    score_normalized: 0.81,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2026-01-10',
    retrieved_timestamp: '1770000000'
  },
  {
    evaluation_id: 'tau-p4',
    composite_slug: 'tau-bench',
    benchmark_id: 'tau-bench',
    is_slice: false,
    is_headline: true,
    metric_id: 'pass-hat-4',
    metric_unit: 'percent',
    lower_is_better: false,
    model_key: 'anthropic/claude-opus-4.5',
    model_id: 'anthropic/claude-opus-4.5',
    eval_library: 'tau2-bench',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Sierra',
    score: 0.54,
    score_canonical: 0.54,
    score_normalized: 0.54,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2026-01-10',
    retrieved_timestamp: '1770000000'
  },
  {
    evaluation_id: 'tau-cost',
    composite_slug: 'tau-bench',
    benchmark_id: 'tau-bench',
    is_slice: false,
    is_headline: true,
    metric_id: 'cost-per-task',
    metric_unit: 'usd_per_trajectory',
    lower_is_better: true,
    model_key: 'anthropic/claude-opus-4.5',
    model_id: 'anthropic/claude-opus-4.5',
    eval_library: 'tau2-bench',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Sierra',
    score: 0.72,
    score_canonical: 0.72,
    score_normalized: 0.72,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2026-01-10',
    retrieved_timestamp: '1770000000'
  },
  // Included: NVIDIA RULER already_pct scale (must NOT be multiplied by 100!)
  {
    evaluation_id: 'ruler-16k',
    composite_slug: 'ruler',
    benchmark_id: 'RULER classic 16K',
    is_slice: false,
    is_headline: true,
    metric_id: 'score',
    metric_unit: 'percent',
    lower_is_better: false,
    model_key: 'openai/gpt-4o',
    model_id: 'openai/gpt-4o',
    eval_library: 'NVIDIA/RULER',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'NVIDIA',
    score: 69.94,
    score_canonical: 69.94,
    score_normalized: 0.6994,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2025-04-01',
    retrieved_timestamp: '1770000000'
  },
  // Excluded: mirror of Epoch AI (already directly ingested in P2.03)
  {
    evaluation_id: 'epoch-dup',
    composite_slug: 'epoch-ai-benchmarking',
    benchmark_id: 'gpqa-diamond',
    is_slice: false,
    is_headline: true,
    metric_id: 'accuracy',
    metric_unit: 'proportion',
    lower_is_better: false,
    model_key: 'openai/gpt-4o',
    model_id: 'openai/gpt-4o',
    eval_library: 'inspect_ai',
    evaluator_relationships: 'third_party',
    evaluator_display_name: 'Epoch AI',
    score: 0.5,
    score_canonical: 0.5,
    score_normalized: 0.5,
    score_ci_lower_canonical: Number.NaN,
    score_ci_upper_canonical: Number.NaN,
    evaluation_timestamp: '2025-04-01',
    retrieved_timestamp: '1770000000'
  }
])

describe('@ai-research/pipeline P2.12 EvalEval Every Eval Ever aggregate adapter', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/manifest.json') return Response.json(FIXTURE_MANIFEST)
        if (path === '/eval_results_view.parquet') return new Response(FIXTURE_PARQUET)
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('normalizes library metadata, timestamps, and evaluator relationships cleanly', () => {
    expect(extractLibraryName({ name: 'helm', version: '1.0' })).toBe('helm')
    expect(extractLibraryName('inspect_ai')).toBe('inspect_ai')
    expect(extractEvaluatorRelationships(['third_party'])).toEqual(['third_party'])
    expect(classifyEeeSourceType(['first_party'])).toBe('self_reported')
    expect(classifyEeeSourceType(['first_party', 'third_party'])).toBe('independent')
    expect(parseEeeTimestamp('1778764801.0', '2025-01-01')).toBe('2026-05-14')
    expect(parseEeeTimestamp('2025-04-10T19:24:55Z', '2025-01-01')).toBe('2025-04-10')
    expect(parseEeeTimestamp(new Date('2025-04-17T00:00:00Z'), '2025-01-01')).toBe('2025-04-17')
    expect(extractEeeEffortVariant('anthropic', 'claude-opus-4-6-thinking-auto-high-effort')).toEqual({
      baseModel: 'claude-opus-4-6',
      reasoningEffort: 'high',
      elicitationOverride: 'ttc_high'
    })
    expect(extractEeeEffortVariant('openai', 'o3-high-april-2025')).toEqual({
      baseModel: 'o3-april-2025',
      reasoningEffort: 'high',
      elicitationOverride: 'ttc_high'
    })
    expect(extractEeeEffortVariant('anthropic', 'claude-opus-4-6-non-thinking')).toEqual({
      baseModel: 'claude-opus-4-6',
      reasoningEffort: 'none',
      elicitationOverride: null
    })
  })

  test('ingests multi-harness allowlist, guards GPQA Main/ASR/RULER scale, joins tau-bench cost, and replays with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-25T12:00:00Z')

    try {
      const adapter = createEvalEvalEeeAdapter({
        manifestUrl: `${baseUrl}/manifest.json`,
        parquetUrl: `${baseUrl}/eval_results_view.parquet`,
        idPrefix: 'fixture-'
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now, runId: 'eee_test_1' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const evals = (run1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      // 5 included: HELM MMLU-Pro, HF IFEval, tau-bench pass1 & pass4, NVIDIA RULER 16k
      expect(evals.length).toBe(5)

      const helmMmluPro = evals.find((e) => e.benchmark_id === 'bench/mmlu-pro')
      expect(helmMmluPro?.model_id).toBe('anthropic/claude-3.7-sonnet')
      expect(helmMmluPro?.score).toBe(81.2)
      expect(helmMmluPro?.ci_low).toBe(80)
      expect(helmMmluPro?.ci_high).toBe(82.4)
      expect(helmMmluPro?.harness_name).toBe('helm (Stanford CRFM)')

      const hfIfeval = evals.find((e) => e.benchmark_id === 'bench/ifeval')
      expect(hfIfeval?.model_id).toBe('alibaba-qwen/qwen-2.5-72b')
      expect(hfIfeval?.score).toBe(84.5)
      expect(hfIfeval?.observed_at).toBe('2026-02-02')

      const tauP1 = evals.find((e) => e.benchmark_id === 'bench/tau-bench' && e.benchmark_version === 'pass1')
      const tauP4 = evals.find((e) => e.benchmark_id === 'bench/tau-bench' && e.benchmark_version === 'pass4')
      expect(tauP1?.score).toBe(81)
      expect(tauP1?.inference_cost_usd_per_task).toBe(0.72)
      expect(tauP4?.score).toBe(54)
      expect(tauP4?.inference_cost_usd_per_task).toBeNull()

      const ruler = evals.find((e) => e.benchmark_id === 'bench/ruler')
      expect(ruler?.score).toBe(69.94)
      expect(ruler?.benchmark_version).toBe('16k')

      expect(mergeStagedRun(tmp, 'eee_test_1', { apply: true }).ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'eee_test_2'
      })
      expect(replay.status).toBe('completed')
      if (replay.status === 'completed') {
        for (const d of replay.staged.tableDiffs) {
          expect(d.added.length).toBe(0)
          expect(d.updated.length).toBe(0)
          expect(d.conflicts.length).toBe(0)
        }
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
