import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createModelsDevAdapter, mergeStagedRun, runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('models-dev catalog adapter', () => {
  test('filters to 19 curated providers, reconciles canonical_model_id across first-party & inference clouds, backfills null context, and skips unmapped SKUs', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-models-dev-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/pricing-perf.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    // Ensure fixture backfill target starts with null context_window_tokens
    const tmpTier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
    const resetTier2 = readFileSync(tmpTier2Path, 'utf-8')
      .split('\n')
      .map((line) => {
        if (!line.includes('"id":"openai/gpt-5.2"')) return line
        const obj = JSON.parse(line) as Record<string, unknown>
        obj.context_window_tokens = null
        return JSON.stringify(obj)
      })
      .join('\n')
    writeFileSync(tmpTier2Path, resetTier2, 'utf-8')

    const fixtureCatalog = {
      providers: {
        openai: {
          id: 'openai',
          name: 'OpenAI',
          models: {
            'gpt-5.2': {
              id: 'gpt-5.2',
              canonical_model_id: 'openai/gpt-5.2',
              cost: { input: 1.75, output: 14, cache_read: 0.175 },
              limit: { context: 400000, output: 128000 }
            },
            'gpt-5.2-2025-12-11': {
              id: 'gpt-5.2-2025-12-11',
              canonical_model_id: 'openai/gpt-5.2',
              cost: { input: 1.75, output: 14, cache_read: 0.175 },
              limit: { context: 400000, output: 128000 }
            },
            'nonexistent-sku-999': {
              id: 'nonexistent-sku-999',
              cost: { input: 1, output: 2 },
              limit: { context: 128000 }
            }
          }
        },
        'fireworks-ai': {
          id: 'fireworks-ai',
          name: 'Fireworks AI',
          models: {
            'accounts/fireworks/routers/deepseek-latest': {
              id: 'accounts/fireworks/routers/deepseek-latest',
              canonical_model_id: 'deepseek/deepseek-v4.1-flash',
              cost: { input: 0.9, output: 3.6, cache_read: 0.09 },
              limit: { context: 1048576 }
            },
            'accounts/fireworks/models/deepseek-v4p1-flash': {
              id: 'accounts/fireworks/models/deepseek-v4p1-flash',
              canonical_model_id: 'deepseek/deepseek-v4.1-flash',
              cost: { input: 0.3, output: 1.2, cache_read: 0.03 },
              limit: { context: 1048576 }
            }
          }
        },
        alibaba: {
          id: 'alibaba',
          name: 'Alibaba',
          models: {
            'glm-5.3-prime': {
              id: 'glm-5.3-prime',
              canonical_model_id: 'zhipuai/glm-5.3',
              cost: { input: 2.8, output: 8.8 },
              limit: { context: 1000000 }
            },
            'ZHIPU/GLM-5.3': {
              id: 'ZHIPU/GLM-5.3',
              canonical_model_id: 'zhipuai/glm-5.3',
              cost: { input: 1.4, output: 4.4 },
              limit: { context: 1000000 }
            }
          }
        },
        mistral: {
          id: 'mistral',
          name: 'Mistral',
          models: {
            'ministral-8b-2512': {
              id: 'ministral-8b-2512',
              canonical_model_id: 'mistral/ministral-3-8b-instruct-2512',
              cost: { input: 0.15, output: 0.15 },
              limit: { context: 262144 }
            },
            'ministral-8b-latest': {
              id: 'ministral-8b-latest',
              canonical_model_id: 'mistral/ministral-3-8b-instruct-2512',
              cost: { input: 0.15, output: 0.15 },
              limit: { context: 262144 }
            }
          }
        },
        groq: {
          id: 'groq',
          name: 'Groq',
          models: {
            'whisper-large-v3': {
              id: 'whisper-large-v3',
              canonical_model_id: 'openai/whisper-large-v3',
              limit: { context: 448 }
            }
          }
        },
        // Uncurated proxy reseller — MUST be ignored
        cheapllm: {
          id: 'cheapllm',
          name: 'CheapLLM Proxy',
          models: {
            'gpt-5.2': {
              id: 'gpt-5.2',
              canonical_model_id: 'openai/gpt-5.2',
              cost: { input: 0.01, output: 0.02 }
            }
          }
        }
      },
      models: {}
    }

    const srv = Bun.serve({
      port: 0,
      fetch() {
        return Response.json(fixtureCatalog)
      }
    })

    try {
      const adapter = createModelsDevAdapter({ catalogUrl: `http://127.0.0.1:${srv.port}/catalog.json` })
      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T214000Z_models-dev-fixture',
        nowFn: () => new Date('2026-12-24T21:40:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      expect(run.staged.manifest.prismaWarnings.length).toBe(0)
      expect(run.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.added).toBe(4)
      expect(run.staged.manifest.tables.find((t) => t.table === 'models_tier2')?.updated).toBe(1)
      expect(run.staged.manifest.tables.find((t) => t.table === 'models_tier2')?.added).toBe(0)

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const pricingRows = readFileSync(join(tmp, 'data/observations/pricing-perf.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const fwRow = pricingRows.find((r) => r.provider_host === 'models-dev:fireworks-ai')
      const aliRow = pricingRows.find((r) => r.provider_host === 'models-dev:alibaba')
      const mistralRows = pricingRows.filter((r) => r.provider_host === 'models-dev:mistral')
      expect(pricingRows.some((r) => r.provider_host === 'models-dev:openai')).toBe(true)
      expect(fwRow?.model_id).toBe('deepseek/deepseek-v4.1-flash')
      expect(fwRow?.price_input_per_m_usd).toBe(0.3)
      expect(aliRow?.model_id).toBe('zhipu-ai/glm-5.3')
      expect(aliRow?.price_input_per_m_usd).toBe(1.4)
      expect(mistralRows.map((r) => r.model_id)).toEqual(['mistral-ai/ministral-8b-2512'])
      expect(pricingRows.some((r) => String(r.provider_host).includes('cheapllm'))).toBe(false)

      // Verify exact Run-2 replay idempotency (same row count unchanged, zero additions)
      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2026-12-24T21:40:00Z')
      })
      expect(replay.status).toBe('completed')
      if (replay.status === 'completed') {
        expect(replay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.added).toBe(0)
        expect(replay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.unchanged).toBe(4)
      }

      const tier2Text = readFileSync(join(tmp, 'data/registries/models-tier2.jsonl'), 'utf-8')
      const gpt52Line = tier2Text.split('\n').find((l) => l.includes('"id":"openai/gpt-5.2"'))
      expect(gpt52Line).toBeDefined()
      expect(JSON.parse(gpt52Line as string).context_window_tokens).toBe(400000)
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
