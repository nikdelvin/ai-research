import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { EvalObservation } from '@ai-research/schema'
import {
  classifySweBenchAttribution,
  classifySweBenchSourceType,
  createSweBenchAdapter,
  mergeStagedRun,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-swebench-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

const SYNTHETIC_SWEBENCH_JSON = {
  leaderboards: [
    {
      name: 'Verified',
      results: [
        {
          name: 'mini-SWE-agent + Claude 4.5 Opus',
          folder: '20270115_fixture_mini_claude-4-5-opus',
          resolved: 74.4,
          date: '2027-01-15',
          agent: 'mini-SWE-agent',
          model_display: 'Claude 4.5 Opus',
          model_org: 'Anthropic',
          reasoning_effort: 'high',
          checked: true,
          instance_cost: 0.723456,
          'mini-swe-agent_version': '2.0.0a0',
          tags: ['Model: claude-opus-4-5-20251101', 'System: Attempts - 1'],
          per_instance_details: {
            'django__django-13658': { resolved: true, raw_prompt: 'MUST_NEVER_LEAK' }
          }
        },
        {
          name: 'Sonar Foundation Agent + Claude 4.5 Opus',
          folder: '20270115_fixture_sonar_claude-4-5-opus',
          resolved: 79.2,
          date: '2027-01-15',
          agent: 'Sonar Foundation Agent',
          model_display: 'Claude 4.5 Opus',
          model_org: 'Anthropic',
          reasoning_effort: null,
          checked: false,
          instance_cost: null,
          tags: ['Model: claude-opus-4-5', 'System: Attempts - 2+']
        },
        {
          name: 'Checked External Agent + Claude 4.5 Opus',
          folder: '20270115_fixture_checked_claude-4-5-opus',
          resolved: 76.8,
          date: '2027-01-15',
          agent: 'OpenHands',
          model_display: 'Claude 4.5 Opus',
          model_org: 'Anthropic',
          reasoning_effort: 'medium',
          checked: true,
          instance_cost: null,
          tags: ['Model: claude-opus-4-5-20251101', 'System: Attempts - 1']
        },
        {
          name: 'Black-Box Proprietary Agent',
          folder: '20270115_fixture_rovo_undisclosed',
          resolved: 68.0,
          date: '2027-01-15',
          agent: 'Rovo Dev',
          model_display: 'Undisclosed',
          model_org: null,
          checked: false,
          tags: ['Org: Atlassian']
        },
        {
          name: 'Multi-Model Ensemble',
          folder: '20270115_fixture_ensemble_multi',
          resolved: 75.5,
          date: '2027-01-15',
          agent: 'ExpeRepair-v1.0',
          model_display: 'Claude 4 Sonnet',
          model_org: 'Anthropic',
          checked: false,
          tags: ['Model: claude-4-sonnet-20250514', 'Model: o3-mini', 'System: Attempts - 2+']
        }
      ]
    },
    {
      name: 'Multilingual',
      results: [
        {
          name: 'Gemini 3 Flash',
          folder: '20270115_fixture_mini_gemini-3-flash',
          resolved: 72.7,
          date: '2027-01-15',
          agent: 'mini-SWE-agent',
          model_display: 'Gemini 3 Flash',
          model_org: 'Google DeepMind',
          reasoning_effort: null,
          checked: true,
          instance_cost: 0.351835,
          'mini-swe-agent_version': '2.0.0a0',
          tags: ['Model: gemini-3-flash']
        }
      ]
    },
    {
      name: 'Multimodal',
      results: [
        {
          name: 'GUIRepair + o3',
          folder: '20270115_fixture_guirepair_o3',
          resolved: 35.98,
          date: '2027-01-15',
          agent: 'GUIRepair',
          model_display: 'o3',
          model_org: 'OpenAI',
          checked: true,
          tags: ['Model: o3-2025-04-16']
        }
      ]
    }
  ]
}

describe('@ai-research/pipeline swebench adapter', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const url = new URL(req.url)
        if (url.pathname === '/leaderboards.json') {
          return Response.json(SYNTHETIC_SWEBENCH_JSON)
        }
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('classifies attribution and 3-tier source_type deterministically', () => {
    expect(classifySweBenchAttribution({ model_display: 'Undisclosed', tags: [] })).toEqual({
      kind: 'exclude',
      reason: 'undisclosed_base_model'
    })
    expect(
      classifySweBenchAttribution({
        model_display: 'Claude 4 Sonnet',
        tags: ['Model: claude-4-sonnet', 'Model: o3-mini']
      })
    ).toEqual({
      kind: 'exclude',
      reason: 'multi_model_ensemble'
    })
    expect(classifySweBenchAttribution({ model_display: 'Qwen2.5 (7B + 72B)', tags: ['Model: Qwen 2.5'] })).toEqual({
      kind: 'exclude',
      reason: 'multi_model_ensemble'
    })
    expect(
      classifySweBenchAttribution({
        agent: 'Skywork-SWE-32B',
        model_display: 'Qwen2.5 Coder 32B Instruct',
        tags: ['Model: Qwen2.5-Coder-32B-Instruct']
      })
    ).toEqual({
      kind: 'exclude',
      reason: 'derivative_finetune'
    })

    expect(classifySweBenchSourceType({ agent: 'mini-SWE-agent', checked: true })).toBe('independent')
    expect(classifySweBenchSourceType({ agent: 'OpenHands', checked: true })).toBe('reproduced')
    expect(classifySweBenchSourceType({ agent: 'Sonar', checked: false })).toBe('self_reported')
  })

  test('ingests splits, strips per_instance_details, preserves multi-harness observations, and replays with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    try {
      const adapter = createSweBenchAdapter({ leaderboardsUrl: `${baseUrl}/leaderboards.json` })
      const now = new Date('2027-01-15T12:00:00Z')

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        nowFn: () => now,
        runId: 'swebench_test_1'
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      expect(evalDiff).toBeDefined()
      expect(evalDiff?.schemaErrors.length).toBe(0)
      expect(evalDiff?.conflicts.length).toBe(0)
      // 7 raw rows -> 2 excluded (undisclosed + multi-tag ensemble) -> 5 included
      expect(evalDiff?.added.length).toBe(5)

      const addedEvals = (evalDiff?.added ?? []) as EvalObservation[]
      const miniOpus = addedEvals.find(
        (e) => e.harness_name === 'mini-SWE-agent' && e.benchmark_id === 'bench/swe-bench-verified'
      )
      expect(miniOpus?.model_id).toBe('anthropic/claude-opus-4.5')
      expect(miniOpus?.elicitation_mode).toBe('agent_scaffold')
      expect(miniOpus?.reasoning_effort).toBe('high')
      expect(miniOpus?.harness_version).toBe('mini-2.0.0a0')
      expect(miniOpus?.inference_cost_usd_per_task).toBe(0.7235)
      expect(miniOpus?.source_type).toBe('independent')
      // Anti-contamination: per_instance_details never present on output row
      expect('per_instance_details' in (miniOpus as Record<string, unknown>)).toBe(false)

      const sonarOpus = addedEvals.find((e) => e.harness_name === 'Sonar Foundation Agent')
      expect(sonarOpus?.source_type).toBe('self_reported')
      expect(sonarOpus?.harness_version).toBe('attempts-2plus')
      expect(sonarOpus?.reasoning_effort).toBeNull()

      const openHandsOpus = addedEvals.find((e) => e.harness_name === 'OpenHands')
      expect(openHandsOpus?.source_type).toBe('reproduced')
      expect(openHandsOpus?.reasoning_effort).toBe('medium')

      const multilingual = addedEvals.find((e) => e.benchmark_id === 'bench/swe-bench-multilingual')
      expect(multilingual?.model_id).toBe('google-deepmind/gemini-3-flash')
      expect(multilingual?.inference_cost_usd_per_task).toBe(0.3518)

      const multimodal = addedEvals.find((e) => e.benchmark_id === 'bench/swe-bench-multimodal')
      expect(multimodal?.model_id).toBe('openai/o3')

      // Merge into temp workspace and verify exact 0-diff offline replay
      const merged = mergeStagedRun(tmp, 'swebench_test_1', { apply: true })
      expect(merged.ok).toBe(true)

      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'swebench_test_2'
      })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return

      for (const diff of run2.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
        expect(diff.conflicts.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
