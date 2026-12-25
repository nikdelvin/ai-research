import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  computeBlended3To1Usd,
  createOpenRouterAdapter,
  mapOpenRouterPrefixToOrg,
  mergeStagedRun,
  parseOpenRouterPricing,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('OpenRouter pricing & prefix helpers', () => {
  test('converts per-token pricing to $/M tokens, computes 3:1 blended price, and guards "-1" sentinels', () => {
    const std = parseOpenRouterPricing({
      prompt: '0.000003',
      completion: '0.000015',
      input_cache_read: '0.0000003'
    })
    expect(std.isDynamicSentinel).toBe(false)
    expect(std.priceInputPerMUsd).toBe(3)
    expect(std.priceOutputPerMUsd).toBe(15)
    expect(std.priceCachedInputPerMUsd).toBe(0.3)
    expect(std.blended3To1Usd).toBe(6)

    const sentinel = parseOpenRouterPricing({ prompt: '-1', completion: '-1' })
    expect(sentinel.isDynamicSentinel).toBe(true)
    expect(sentinel.priceInputPerMUsd).toBeNull()
    expect(sentinel.priceOutputPerMUsd).toBeNull()
    expect(sentinel.blended3To1Usd).toBeNull()

    expect(computeBlended3To1Usd(0.04, 0.16)).toBe(0.07)
    expect(mapOpenRouterPrefixToOrg('google/gemini-4-neon')).toBe('google-deepmind')
    expect(mapOpenRouterPrefixToOrg('qwen/qwen4-max')).toBe('alibaba-qwen')
    expect(mapOpenRouterPrefixToOrg('z-ai/glm-5.4')).toBe('zhipu-ai')
    expect(mapOpenRouterPrefixToOrg('unknown-lab/foo-1')).toBe('other-industry')
  })

  test('runs end-to-end against fixture OpenRouter API: filters variants/routers, backfills null context_window_tokens, emits HF aliases, and merges cleanly', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-openrouter-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/pricing-perf.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }
    // Ensure fixture backfill target starts with null context_window_tokens even after live P2.04 merge
    const tmpTier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
    const resetTier2 = readFileSync(tmpTier2Path, 'utf-8')
      .split('\n')
      .map((line) => {
        if (!line.includes('"id":"google-deepmind/gemini-4-neon"')) return line
        const obj = JSON.parse(line) as Record<string, unknown>
        obj.context_window_tokens = null
        return JSON.stringify(obj)
      })
      .join('\n')
    writeFileSync(tmpTier2Path, resetTier2, 'utf-8')

    const fixturePayload = {
      data: [
        // 1. Tier-1 alias match (deepseek/deepseek-chat -> deepseek/deepseek-v3)
        {
          id: 'deepseek/deepseek-chat',
          hugging_face_id: 'deepseek-ai/DeepSeek-V3',
          is_open_weight: true,
          name: 'DeepSeek: DeepSeek V3',
          created: 1735171200,
          context_length: 128000,
          architecture: { input_modalities: ['text'], output_modalities: ['text'] },
          pricing: { prompt: '0.00000027', completion: '0.0000011', input_cache_read: '0.00000007' }
        },
        // 2. Existing Epoch Tier-2 match via same-org prefix normalization -> backfills null context_window_tokens
        {
          id: 'google/gemini-4-neon',
          hugging_face_id: null,
          is_open_weight: false,
          name: 'Google: Gemini 4 Neon',
          created: 1794960000,
          context_length: 1048576,
          architecture: { input_modalities: ['text', 'image', 'file'], output_modalities: ['text'] },
          pricing: { prompt: '0.000003', completion: '0.000015', input_cache_read: '0.0000003' }
        },
        // 3. Genuinely new API model -> auto-minted + emits openrouter & huggingface-hub aliases
        {
          id: 'tencent/hy4.1-flash-fixture',
          hugging_face_id: 'tencent/Hy4.1-flash-fixture',
          is_open_weight: true,
          name: 'Tencent: Hy4.1 Flash Fixture',
          created: 1798084902,
          context_length: 1048576,
          architecture: { input_modalities: ['text', 'image', 'file'], output_modalities: ['text'] },
          pricing: { prompt: '0.00000004', completion: '0.00000016', input_cache_read: '0.000000002' },
          reasoning: { default_enabled: true, supported_efforts: ['high', 'none'] }
        },
        // 4. Excluded variants, rolling ~ alias, and -1 router sentinel
        {
          id: 'google/gemini-4-neon:batch',
          name: 'Batch Variant',
          created: 1794960000,
          context_length: 1048576,
          pricing: { prompt: '0.0000015', completion: '0.0000075' }
        },
        {
          id: '~google/gemini-neon-latest',
          name: 'Rolling Alias',
          created: 1794960000,
          context_length: 1048576,
          pricing: { prompt: '0.000003', completion: '0.000015' }
        },
        {
          id: 'openrouter/auto',
          name: 'Auto Router',
          created: 1700000000,
          context_length: 2000000,
          pricing: { prompt: '-1', completion: '-1' }
        }
      ]
    }

    const srv = Bun.serve({
      port: 0,
      fetch() {
        return Response.json(fixturePayload)
      }
    })

    try {
      const adapter = createOpenRouterAdapter({ modelsUrl: `http://127.0.0.1:${srv.port}/models` })
      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T213000Z_openrouter-fixture',
        nowFn: () => new Date('2026-12-24T21:30:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      expect(run.staged.manifest.prismaWarnings.length).toBe(0)
      const modelsSummary = run.staged.manifest.tables.find((t) => t.table === 'models_tier2')
      const pricingSummary = run.staged.manifest.tables.find((t) => t.table === 'pricing_perf')
      expect(modelsSummary?.added).toBe(1) // tencent/hy4.1-flash-fixture
      expect(modelsSummary?.updated).toBe(1) // google-deepmind/gemini-4-neon context_window_tokens backfill
      expect(pricingSummary?.added).toBe(3)

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const pricingText = readFileSync(join(tmp, 'data/observations/pricing-perf.jsonl'), 'utf-8')
      expect(pricingText).toContain('"model_id":"deepseek/deepseek-v3"')
      expect(pricingText).toContain('"model_id":"google-deepmind/gemini-4-neon"')
      expect(pricingText).toContain('"blended_3to1_usd":6')
      expect(pricingText).toContain('"model_id":"tencent/hy4.1-flash-fixture"')
      expect(pricingText).not.toContain('openrouter/auto')

      const aliasesText = readFileSync(join(tmp, 'data/registries/aliases.yaml'), 'utf-8')
      expect(aliasesText).toContain('tencent/Hy4.1-flash-fixture')

      const tier2Text = readFileSync(join(tmp, 'data/registries/models-tier2.jsonl'), 'utf-8')
      const neonLine = tier2Text.split('\n').find((l) => l.includes('"id":"google-deepmind/gemini-4-neon"'))
      expect(neonLine).toBeDefined()
      expect(JSON.parse(neonLine as string).context_window_tokens).toBe(1048576)
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
