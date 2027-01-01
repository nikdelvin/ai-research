import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { EvalObservation } from '@ai-research/schema'
import {
  createArcPrizeAdapter,
  mergeStagedRun,
  parseArcModelConfig,
  reconcileArcModel,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-arc-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

const FIXTURE_V1 = {
  version: 'v1',
  generatedAt: '2027-01-20T12:00:00.000Z',
  evaluations: [
    {
      datasetId: 'v1_Semi_Private',
      modelId: '2025_human_panel',
      modelDisplayName: 'Human Panel',
      modelType: null,
      modelGroup: 'Human',
      providerId: 'Human',
      score: 0.98,
      costPerTask: 17,
      display: true
    },
    {
      datasetId: 'v1_Semi_Private',
      modelId: 'o3-preview-low',
      modelDisplayName: 'o3 (Preview, Low) ¹',
      modelType: 'CoT + Synthesis',
      providerId: 'OpenAI',
      score: 0.757,
      costPerTask: 200,
      display: false
    },
    {
      datasetId: 'v1_Semi_Private',
      modelId: 'fixture-claude-3-7-thinking-16k',
      modelDisplayName: 'Claude Sonnet 3.7 (Thinking, 16K)',
      modelType: 'CoT',
      providerId: 'Anthropic',
      score: 0.256,
      costPerTask: 0.42345,
      display: true
    },
    {
      datasetId: 'v1_Semi_Private',
      modelId: 'fixture-johan-land-gpt-5-2-refine',
      modelDisplayName: 'GPT-5.2 (Refinement)',
      modelType: 'Refinement',
      providerId: 'johan_land',
      score: 0.945,
      costPerTask: 11.4,
      display: true
    }
  ]
}

const FIXTURE_V2 = {
  version: 'v2',
  generatedAt: '2027-01-20T12:00:00.000Z',
  evaluations: [
    {
      datasetId: 'v2_Private_Eval',
      modelId: 'fields-model-2026',
      modelDisplayName: 'Yi-Chia Chen @ Fields Model',
      modelType: 'Custom',
      modelGroup: 'Kaggle',
      providerId: 'ARC Prize 2026',
      score: 0.9125,
      costPerTask: 0.28,
      display: true
    },
    {
      datasetId: 'v2_Semi_Private',
      modelId: 'fixture-poetiq-gemini-3-pro',
      modelDisplayName: 'Gemini 3 Pro (Refinement)',
      modelType: 'Refinement',
      providerId: 'poetiq',
      score: 0.54,
      costPerTask: 30.568,
      display: true
    },
    {
      datasetId: 'v2_Semi_Private',
      modelId: 'fixture-gpt-4-1',
      modelDisplayName: 'GPT-4.1',
      modelType: 'Base LLM',
      providerId: 'OpenAI',
      score: 0.015,
      costPerTask: 0.012,
      display: true
    }
  ]
}

const FIXTURE_V3 = {
  version: 'v3',
  generatedAt: '2027-01-20T12:00:00.000Z',
  evaluations: [
    {
      datasetId: 'v3_Semi_Private',
      modelId: 'fixture-gpt-6-astra-max',
      modelDisplayName: 'GPT-6 Astra (Max)',
      modelType: 'CoT',
      providerId: 'OpenAI',
      score: 0.627,
      cost: 27046.12,
      display: true
    },
    {
      datasetId: 'v3_Semi_Private',
      modelId: 'fixture-gpt-6-astra-high-provider-adapter',
      modelDisplayName: 'GPT-6 Astra - Provider Adapter (High)',
      modelType: 'CoT',
      providerId: 'OpenAI',
      score: 0.99945,
      cost: 18816.63,
      display: true
    }
  ]
}

describe('@ai-research/pipeline arc-prize adapter', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/v1.json') return Response.json(FIXTURE_V1)
        if (path === '/v2.json') return Response.json(FIXTURE_V2)
        if (path === '/v3.json') return Response.json(FIXTURE_V3)
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('parses parenthetical effort, thinking token budgets, Refinement, and v3 Provider Adapter configs cleanly', () => {
    expect(
      parseArcModelConfig(
        {
          modelId: 'claude-opus-4-6-thinking-120K-high',
          modelDisplayName: 'Claude Opus 4.6 (120K, High)',
          modelType: 'CoT',
          providerId: 'Anthropic'
        },
        'v2'
      )
    ).toEqual({
      baseName: 'Claude Opus 4.6',
      isProviderAdapter: false,
      harnessName: 'arc-prize-standard',
      harnessVersion: 'ctx-120k',
      elicitationMode: 'ttc_high',
      reasoningEffort: 'high'
    })

    expect(
      parseArcModelConfig(
        {
          modelId: 'openai-gpt-6-astra-high-provider-adapter',
          modelDisplayName: 'GPT-6 Astra - Provider Adapter (High)',
          modelType: 'CoT',
          providerId: 'OpenAI'
        },
        'v3'
      )
    ).toEqual({
      baseName: 'GPT-6 Astra',
      isProviderAdapter: true,
      harnessName: 'arc-agi-3-provider-adapter',
      harnessVersion: null,
      elicitationMode: 'agent_scaffold',
      reasoningEffort: 'high'
    })
  })

  test('ingests v1/v2/v3 with strict cost unit separation, filters Human/hidden/Kaggle rows, preserves Refinement & Provider Adapter, and replays idempotently', async () => {
    const tmp = makeTempWorkspace()
    try {
      const adapter = createArcPrizeAdapter({
        suites: [
          {
            majorVersion: 'v1',
            benchmarkId: 'bench/arc-agi-1',
            defaultVersionTag: 'semi-private-v1',
            privateVersionTag: 'private-v1',
            title: 'ARC-AGI-1 Fixture',
            url: `${baseUrl}/v1.json`
          },
          {
            majorVersion: 'v2',
            benchmarkId: 'bench/arc-agi-2',
            defaultVersionTag: 'semi-private-v2',
            privateVersionTag: 'private-v2',
            title: 'ARC-AGI-2 Fixture',
            url: `${baseUrl}/v2.json`
          },
          {
            majorVersion: 'v3',
            benchmarkId: 'bench/arc-agi-3',
            defaultVersionTag: 'semi-private-v3',
            privateVersionTag: 'private-v3',
            title: 'ARC-AGI-3 Fixture',
            url: `${baseUrl}/v3.json`
          }
        ]
      })
      const now = new Date('2027-01-20T12:00:00Z')

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        nowFn: () => now,
        runId: 'arc_test_1'
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      expect(evalDiff).toBeDefined()
      expect(evalDiff?.schemaErrors.length).toBe(0)
      expect(evalDiff?.conflicts.length).toBe(0)
      // 9 raw -> 3 excluded (Human Panel, display=false o3-preview, Kaggle Fields Model) -> 6 included
      expect(evalDiff?.added.length).toBe(6)

      const added = (evalDiff?.added ?? []) as EvalObservation[]
      const claude37 = added.find((e) => e.model_id === 'anthropic/claude-3.7-sonnet')
      expect(claude37?.benchmark_id).toBe('bench/arc-agi-1')
      expect(claude37?.score).toBe(25.6)
      expect(claude37?.harness_version).toBe('thinking-16k')
      expect(claude37?.reasoning_effort).toBe('medium')
      expect(claude37?.inference_cost_usd_per_task).toBe(0.4235)
      expect(claude37?.inference_cost_usd_total).toBeNull()

      const refineGpt52 = added.find((e) => e.harness_name === 'arc-refinement-johan-land')
      expect(refineGpt52?.model_id).toBe('openai/gpt-5.2')
      expect(refineGpt52?.elicitation_mode).toBe('agent_scaffold')
      expect(refineGpt52?.inference_cost_usd_per_task).toBe(11.4)

      const refineGemini = added.find((e) => e.harness_name === 'arc-refinement-poetiq')
      expect(refineGemini?.model_id).toBe('google-deepmind/gemini-3-pro')
      expect(refineGemini?.inference_cost_usd_per_task).toBe(30.568)

      const baseGpt41 = added.find((e) => e.model_id === 'openai/gpt-4.1')
      expect(baseGpt41?.elicitation_mode).toBe('zero_shot')
      expect(baseGpt41?.inference_cost_usd_per_task).toBe(0.012)

      const v3Std = added.find((e) => e.harness_name === 'arc-agi-3-standard')
      expect(v3Std?.benchmark_id).toBe('bench/arc-agi-3')
      expect(v3Std?.score).toBe(62.7)
      expect(v3Std?.reasoning_effort).toBe('max')
      expect(v3Std?.inference_cost_usd_per_task).toBeNull()
      expect(v3Std?.inference_cost_usd_total).toBe(27046.12)

      const v3Adapter = added.find((e) => e.harness_name === 'arc-agi-3-provider-adapter')
      expect(v3Adapter?.score).toBe(99.95)
      expect(v3Adapter?.reasoning_effort).toBe('high')
      expect(v3Adapter?.inference_cost_usd_per_task).toBeNull()
      expect(v3Adapter?.inference_cost_usd_total).toBe(18816.63)

      // Merge and verify exact 0-diff offline replay
      const merged = mergeStagedRun(tmp, 'arc_test_1', { apply: true })
      expect(merged.ok).toBe(true)

      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'arc_test_2'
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

  test('reconcileArcModel routes deepseek_r1_0528-openrouter to may-2025 variant while keeping base R1 intact', () => {
    const canonicalModels = new Set(['deepseek/deepseek-r1', 'deepseek/deepseek-r1-may-2025'])
    const modelsByOrg = new Map([['deepseek', canonicalModels]])
    const stubCtx = {
      aliases: { lookup: () => ({ resolved: false, canonicalId: null }) }
    } as unknown as Parameters<typeof reconcileArcModel>[0]['ctx']

    expect(
      reconcileArcModel({
        baseName: 'DeepSeek R1',
        rawModelId: 'deepseek_r1_0528-openrouter',
        providerId: 'DeepSeek',
        modelType: 'CoT',
        ctx: stubCtx,
        canonicalModels,
        modelsByOrg
      })
    ).toBe('deepseek/deepseek-r1-may-2025')

    expect(
      reconcileArcModel({
        baseName: 'DeepSeek R1',
        rawModelId: 'R1',
        providerId: 'DeepSeek',
        modelType: 'CoT',
        ctx: stubCtx,
        canonicalModels,
        modelsByOrg
      })
    ).toBe('deepseek/deepseek-r1')
  })

  test('routes Grok 4 (Fast Reasoning) / grok-4-fast-reasoning strictly to xai/grok-4-fast while keeping flagship grok-4 intact (R6 D1)', () => {
    const parsedFast = parseArcModelConfig(
      {
        modelId: 'grok-4-fast-reasoning',
        modelDisplayName: 'Grok 4 (Fast Reasoning)',
        modelType: 'CoT',
        providerId: 'xAI'
      },
      'v2'
    )
    expect(parsedFast).toEqual({
      baseName: 'Grok 4 Fast',
      isProviderAdapter: false,
      harnessName: 'arc-prize-standard',
      harnessVersion: null,
      elicitationMode: 'cot',
      reasoningEffort: null
    })

    const canonicalModels = new Set(['xai/grok-4', 'xai/grok-4-fast'])
    const modelsByOrg = new Map([['xai', canonicalModels]])
    const stubCtx = {
      aliases: { lookup: () => ({ resolved: false, canonicalId: null }) }
    } as unknown as Parameters<typeof reconcileArcModel>[0]['ctx']

    expect(
      reconcileArcModel({
        baseName: parsedFast.baseName,
        rawModelId: 'grok-4-fast-reasoning',
        providerId: 'xAI',
        modelType: 'CoT',
        ctx: stubCtx,
        canonicalModels,
        modelsByOrg
      })
    ).toBe('xai/grok-4-fast')

    const parsedFlagship = parseArcModelConfig(
      {
        modelId: 'grok-4-0709',
        modelDisplayName: 'Grok 4 (Thinking)',
        modelType: 'CoT',
        providerId: 'xAI'
      },
      'v2'
    )
    expect(parsedFlagship.baseName).toBe('Grok 4')
    expect(
      reconcileArcModel({
        baseName: parsedFlagship.baseName,
        rawModelId: 'grok-4-0709',
        providerId: 'xAI',
        modelType: 'CoT',
        ctx: stubCtx,
        canonicalModels,
        modelsByOrg
      })
    ).toBe('xai/grok-4')
  })
})
