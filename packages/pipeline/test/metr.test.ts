import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { CompositeIndexPoint, EvalObservation, RealWorldImpactStudy } from '@ai-research/schema'
import {
  createMetrAdapter,
  mergeStagedRun,
  normalizeMetrModelKey,
  runAdapter,
  verifyEarly2025RctCsv
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-metr-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

const FIXTURE_TH_1_0_YAML = `
benchmark_name: METR-Horizon-v1.0
results:
  gpt_5:
    benchmark_name: METR-Horizon-v1.0
    release_date: "2025-08-07"
    metrics:
      p50_horizon_length:
        estimate: 130.82
        ci_low: 67.70
        ci_high: 247.82
      p80_horizon_length:
        estimate: 32.98
        ci_low: 9.80
        ci_high: 92.69
  gpt_4_0125:
    benchmark_name: METR-Horizon-v1.0
    release_date: "2024-01-25"
    metrics:
      p50_horizon_length:
        estimate: 6.35
        ci_low: 3.27
        ci_high: 11.55
      p80_horizon_length:
        estimate: 1.91
        ci_low: 0.85
        ci_high: 4.70
`

const FIXTURE_TH_1_1_YAML = `
benchmark_name: METR-Horizon-v1.1
results:
  claude_mythos_preview_early_inspect:
    benchmark_name: METR-Horizon-v1.1
    release_date: "2026-04-07"
    metrics:
      p50_horizon_length:
        estimate: 1044.78
        ci_low: 508.88
        ci_high: 3304.26
      p80_horizon_length:
        estimate: 185.91
        ci_low: 97.30
        ci_high: 398.51
`

const FIXTURE_RUNS_1_0_JSONL = [
  JSON.stringify({
    task_id: 'ai_rd_fix_embedding/main',
    task_source: 'RE-Bench',
    model: 'claude_opus_4_5',
    alias: 'Claude Opus 4.5',
    score_cont: 0.8,
    score_binarized: 1,
    generation_cost: 40.0
  }),
  JSON.stringify({
    task_id: 'ai_rd_triton_cumsum/main',
    task_source: 'RE-Bench',
    model: 'claude_opus_4_5',
    alias: 'Claude Opus 4.5',
    score_cont: 0.9,
    score_binarized: 1,
    generation_cost: 44.0
  }),
  JSON.stringify({
    task_id: 'ai_rd_fix_embedding/main',
    task_source: 'RE-Bench',
    model: 'human',
    alias: 'human',
    score_cont: 0.72,
    score_binarized: 1,
    generation_cost: 0
  }),
  JSON.stringify({
    task_id: 'other_hcast_task',
    task_source: 'HCAST',
    model: 'claude_opus_4_5',
    alias: 'Claude Opus 4.5',
    score_cont: 1.0,
    score_binarized: 1,
    generation_cost: 5.0
  })
].join('\n')

const FIXTURE_RUNS_1_1_JSONL = [
  JSON.stringify({
    task_id: 'ai_rd_fix_embedding/main',
    task_source: 'RE-Bench',
    model: 'flamingo_2',
    alias: 'GPT-5.3-Codex',
    score_cont: 0.4,
    score_binarized: 0,
    generation_cost: 0
  }),
  JSON.stringify({
    task_id: 'ai_rd_triton_cumsum/main',
    task_source: 'RE-Bench',
    model: 'flamingo_2',
    alias: 'GPT-5.3-Codex',
    score_cont: 0.6,
    score_binarized: 1,
    generation_cost: 0
  })
].join('\n')

const FIXTURE_RCT_CSV = [
  'dev_id,issue_id,predicted_time_no_ai,predicted_time_ai_allowed,prior_task_exposure_1_to_5,external_resource_needs_1_to_3,ai_treatment,initial_implementation_time,post_review_implementation_time',
  '1,101,100,75,3,1,1.0,120.0,10.0',
  '1,102,100,80,3,1,0.0,100.0,0.0',
  '2,103,120,90,4,2,1.0,140.0,5.0',
  '2,104,120,96,4,2,0.0,115.0,5.0'
].join('\n')

describe('@ai-research/pipeline P2.11 METR Time Horizons, RE-Bench & Developer RCTs', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/th10.yaml') return new Response(FIXTURE_TH_1_0_YAML)
        if (path === '/th11.yaml') return new Response(FIXTURE_TH_1_1_YAML)
        if (path === '/runs10.jsonl') return new Response(FIXTURE_RUNS_1_0_JSONL)
        if (path === '/runs11.jsonl') return new Response(FIXTURE_RUNS_1_1_JSONL)
        if (path === '/rct.csv') return new Response(FIXTURE_RCT_CSV)
        if (path === '/feb2026') return new Response('<html><title>Uplift Update</title></html>')
        if (path === '/nov2026') return new Response('<html><title>Fixed Task Pilot</title></html>')
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('normalizes METR model keys and verifies Early-2025 RCT CSV statistics', () => {
    expect(normalizeMetrModelKey('claude_opus_4_6_inspect')).toBe('claude_opus_4_6')
    expect(normalizeMetrModelKey('Claude 3.5 Sonnet (New) (Inspect)')).toBe('Claude 3.5 Sonnet (New)')

    const rct = verifyEarly2025RctCsv(FIXTURE_RCT_CSV)
    expect(rct.taskCount).toBe(4)
    expect(rct.uniqueDevCount).toBe(2)
    expect(rct.aiAllowedCount).toBe(2)
    expect(rct.aiDisallowedCount).toBe(2)
    expect(rct.meanForecastSpeedupPct).toBeCloseTo(22.5, 1)
    expect(rct.unadjustedTimeRatioDeltaPct).toBeGreaterThan(15)
  })

  test('ingests TH v1.0/v1.1, RE-Bench runs (incl. flamingo_2 alias), and 4 RCTs with 0-diff offline replay', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-25T12:00:00Z')

    try {
      const adapter = createMetrAdapter({
        horizonV10Url: `${baseUrl}/th10.yaml`,
        horizonV11Url: `${baseUrl}/th11.yaml`,
        runsV10Url: `${baseUrl}/runs10.jsonl`,
        runsV11Url: `${baseUrl}/runs11.jsonl`,
        early2025RctCsvUrl: `${baseUrl}/rct.csv`,
        feb2026UpliftUrl: `${baseUrl}/feb2026`,
        nov2026PilotUrl: `${baseUrl}/nov2026`,
        idPrefix: 'fixture-'
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now, runId: 'metr_test_1' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const comps = (run1.staged.tableDiffs.find((d) => d.table === 'composites')?.added ?? []) as CompositeIndexPoint[]
      // 2 mapped models x 2 metrics (p50 + p80) = 4 composites; gpt_4_0125 cleanly excluded as unmapped
      expect(comps.length).toBe(4)
      expect(comps.find((c) => c.index_id === 'metr_horizon_50' && c.index_version === 'v1.0')?.value).toBe(130.82)
      expect(comps.find((c) => c.index_id === 'metr_horizon_80' && c.index_version === 'v1.1')?.value).toBe(185.91)

      const evals = (run1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      // 2 RE-Bench models (Opus 4.5 in v1.0, flamingo_2 -> GPT-5.3-Codex in v1.1); human excluded, HCAST ignored
      expect(evals.length).toBe(2)
      const opusReb = evals.find((e) => e.model_id === 'anthropic/claude-opus-4.5')
      expect(opusReb?.benchmark_version).toBe('th1.0-7tasks')
      expect(opusReb?.score).toBe(85)
      expect(opusReb?.inference_cost_usd_per_task).toBe(42)
      expect(opusReb?.ci_low).toBeLessThan(85)
      expect(opusReb?.ci_high).toBeGreaterThan(85)

      const codexReb = evals.find((e) => e.model_id === 'openai/gpt-5.3-codex')
      expect(codexReb?.benchmark_version).toBe('th1.1-5tasks')
      expect(codexReb?.score).toBe(50)
      expect(codexReb?.harness_name).toBe('METR Inspect AI')

      const rcts = (run1.staged.tableDiffs.find((d) => d.table === 'real_world_rcts')?.added ??
        []) as RealWorldImpactStudy[]
      expect(rcts.length).toBe(4)
      const earlyRct = rcts.find((r) => r.study_id.includes('early-2025'))
      expect(earlyRct?.measured_effect_pct).toBe(-18.8)
      expect(earlyRct?.perceived_effect_pct).toBe(20)
      expect(earlyRct?.sample_size_n).toBe(4)
      for (const r of rcts) {
        expect(r.domain_pillar).toBe('developer_software')
        expect(r.study_design).not.toBeNull()
        expect(r.novelty_tier).toBe('not_applicable')
        expect(r.control_baseline).not.toBeNull()
        expect(r.outcome_metric).not.toBeNull()
        expect(r.tool_or_model_evaluated).not.toBeNull()
        expect(r.physical_or_clinical_verified).toBe('not_applicable')
        expect(r.evidence_tier).toBe('E1_DISCLOSED_EXACT')
      }

      expect(mergeStagedRun(tmp, 'metr_test_1', { apply: true }).ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'metr_test_2'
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
