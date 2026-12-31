import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  createLiteLlmHistoryAdapter,
  expandDateVariants,
  mergeStagedRun,
  perTokenToPerMUsd,
  rankLiteLlmSku,
  resolveDateWindowedPointer,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('litellm-history helpers', () => {
  test('converts per-token USD to USD/M tokens safely and rejects corrupt/negative values', () => {
    expect(perTokenToPerMUsd(0.00003)).toBe(30)
    expect(perTokenToPerMUsd(0.00000015)).toBe(0.15)
    expect(perTokenToPerMUsd(0)).toBe(0)
    expect(perTokenToPerMUsd(-0.0001)).toBeNull()
    expect(perTokenToPerMUsd(0.05)).toBeNull()
    expect(perTokenToPerMUsd(undefined)).toBeNull()
  })

  test('ranks standard base SKUs ahead of batch, priority, router, and dated variants', () => {
    expect(rankLiteLlmSku('gpt-4o-2024-08-06')[0]).toBeLessThan(rankLiteLlmSku('gpt-4o-2024-08-06:batch')[0])
    expect(rankLiteLlmSku('gpt-4o-2024-08-06')[0]).toBeLessThan(rankLiteLlmSku('openai/gpt-4o-priority')[0])
    expect(rankLiteLlmSku('accounts/fireworks/models/deepseek-v3')[0]).toBeLessThan(
      rankLiteLlmSku('accounts/fireworks/routers/deepseek-v3-spot')[0]
    )
  })

  test('expands API dates into Epoch month-year slug candidates and resolves date-windowed moving pointers', () => {
    expect(expandDateVariants('gpt-4o-2024-05-13')).toContain('gpt-4o-2024-05')
    expect(expandDateVariants('gpt-4o-2024-05-13')).toContain('gpt-4o-may-2024')
    expect(expandDateVariants('claude-3-5-sonnet-20241022')).toContain('claude-3-5-sonnet-october-2024')
    expect(expandDateVariants('mistral-large-2407')).toContain('mistral-large-jul-2024')

    expect(resolveDateWindowedPointer('deepseek', 'deepseek-chat', '2024-06-29')).toBe(
      'deepseek/deepseek-v2-moe-236b-may-2024'
    )
    expect(resolveDateWindowedPointer('deepseek', 'deepseek-chat', '2025-02-15')).toBe('deepseek/deepseek-v3')
    expect(resolveDateWindowedPointer('deepseek', 'deepseek-chat', '2025-06-28')).toBe('deepseek/deepseek-v3-mar-2025')
    expect(resolveDateWindowedPointer('deepseek', 'deepseek-reasoner', '2025-03-31')).toBe('deepseek/deepseek-r1')
    expect(resolveDateWindowedPointer('deepseek', 'deepseek-reasoner', '2025-06-28')).toBe(
      'deepseek/deepseek-r1-may-2025'
    )
  })
})

describe('litellm-history adapter end-to-end', () => {
  test('ingests multi-quarter rectangular panel, filters non-LLM/uncurated providers, maps moving pointers without static aliases, and replays idempotently', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-litellm-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/pricing-perf.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    const fixturesBySha: Record<string, Record<string, unknown>> = {
      sha2023q4: {
        sample_spec: { input_cost_per_token: 0 },
        'gpt-4-0314': {
          litellm_provider: 'openai',
          mode: 'chat',
          input_cost_per_token: 0.00003,
          output_cost_per_token: 0.00006
        },
        'text-embedding-ada-002': {
          litellm_provider: 'openai',
          mode: 'embedding',
          input_cost_per_token: 0.0000001,
          output_cost_per_token: 0
        },
        'bedrock/anthropic.claude-v2': {
          litellm_provider: 'bedrock',
          mode: 'chat',
          input_cost_per_token: 0.000008,
          output_cost_per_token: 0.000024
        }
      },
      sha2025q1: {
        'gpt-4-0314': {
          litellm_provider: 'openai',
          mode: 'chat',
          input_cost_per_token: 0.00003,
          output_cost_per_token: 0.00006
        },
        'gpt-4o-2024-08-06': {
          litellm_provider: 'openai',
          mode: 'chat',
          input_cost_per_token: 0.0000025,
          output_cost_per_token: 0.00001,
          cache_read_input_token_cost: 0.00000125
        },
        'gpt-4o-2024-08-06:batch': {
          litellm_provider: 'openai',
          mode: 'chat',
          input_cost_per_token: 0.00000125,
          output_cost_per_token: 0.000005
        },
        'deepseek/deepseek-chat': {
          litellm_provider: 'deepseek',
          mode: 'chat',
          input_cost_per_token: 0.00000027,
          output_cost_per_token: 0.0000011,
          cache_read_input_token_cost: 0.00000007
        }
      },
      sha2025q2: {
        'deepseek/deepseek-chat': {
          litellm_provider: 'deepseek',
          mode: 'chat',
          input_cost_per_token: 0.00000027,
          output_cost_per_token: 0.0000011
        },
        'claude-3-5-sonnet-20241022': {
          litellm_provider: 'anthropic',
          mode: 'chat',
          input_cost_per_token: 0.000003,
          output_cost_per_token: 0.000015,
          cache_read_input_token_cost: 0.0000003
        },
        'mistral/mistral-large-latest': {
          litellm_provider: 'mistral',
          mode: 'chat',
          input_cost_per_token: 0.0000007,
          output_cost_per_token: 0.0000021
        },
        'perplexity/openai/gpt-4o-2024-08-06': {
          litellm_provider: 'perplexity',
          mode: 'chat',
          input_cost_per_token: 0.0000025,
          output_cost_per_token: 0.00001
        },
        'unmapped-future-xyz': {
          litellm_provider: 'openai',
          mode: 'chat',
          input_cost_per_token: 0.000001,
          output_cost_per_token: 0.000002
        }
      }
    }

    const srv = Bun.serve({
      port: 0,
      fetch(req) {
        const parts = new URL(req.url).pathname.split('/').filter(Boolean)
        const sha = parts[0] ?? ''
        const payload = fixturesBySha[sha]
        if (!payload) return new Response('not found', { status: 404 })
        return Response.json(payload)
      }
    })

    try {
      const adapter = createLiteLlmHistoryAdapter({
        rawBaseUrl: `http://127.0.0.1:${srv.port}`,
        discoverFuture: false,
        snapshots: [
          { quarter: '2023-Q4', date: '2023-12-30', sha: 'sha2023q4' },
          { quarter: '2025-Q1', date: '2025-03-20', sha: 'sha2025q1' },
          { quarter: '2025-Q2', date: '2025-06-28', sha: 'sha2025q2' }
        ]
      })

      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T221000Z_litellm-fixture',
        nowFn: () => new Date('2026-12-24T22:10:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      expect(run.staged.manifest.prismaWarnings.length).toBe(0)
      expect(run.staged.manifest.tables.find((t) => t.table === 'sources')?.added).toBe(3)
      // 2023-Q4: gpt-4-0314 (1) + 2025-Q1: gpt-4-0314, gpt-4o-aug-2024, deepseek-v3 (3) + 2025-Q2: deepseek-v3-mar-2025, claude-3.5-sonnet-october-2024 (2) = 6
      expect(run.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.added).toBe(6)

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const pricingRows = readFileSync(join(tmp, 'data/observations/pricing-perf.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      expect(pricingRows.length).toBe(6)
      // Rectangular panel keeps gpt-4-0314 in BOTH 2023-Q4 and 2025-Q1
      expect(pricingRows.filter((r) => r.model_id === 'openai/gpt-4-0314').length).toBe(2)
      // Standard gpt-4o beats :batch variant
      const gpt4oRow = pricingRows.find((r) => r.model_id === 'openai/gpt-4o-aug-2024')
      expect(gpt4oRow?.price_input_per_m_usd).toBe(2.5)
      expect(gpt4oRow?.price_cached_input_per_m_usd).toBe(1.25)
      // Date-windowed deepseek-chat resolves to v3 in 2025-Q1 and v3-mar-2025 in 2025-Q2
      expect(pricingRows.some((r) => r.model_id === 'deepseek/deepseek-v3' && r.observed_at === '2025-03-20')).toBe(
        true
      )
      expect(
        pricingRows.some((r) => r.model_id === 'deepseek/deepseek-v3-mar-2025' && r.observed_at === '2025-06-28')
      ).toBe(true)
      // Bedrock, embeddings, rolling -latest aliases, and Perplexity 3rd-party passthroughs excluded
      expect(pricingRows.some((r) => String(r.provider_host).includes('bedrock'))).toBe(false)
      expect(pricingRows.some((r) => String(r.provider_host) === 'litellm:perplexity')).toBe(false)
      expect(pricingRows.some((r) => r.model_id === 'mistral-ai/mistral-large')).toBe(false)

      // Moving pointer deepseek-chat MUST NOT be written as a static alias
      const aliasYaml = readFileSync(join(tmp, 'data/registries/aliases.yaml'), 'utf-8')
      expect(aliasYaml).not.toContain('deepseek:deepseek/deepseek-chat')
      expect(aliasYaml).toContain('openai:gpt-4-0314')

      // Exact offline replay idempotency (including future wall-clock dates past lastPinned)
      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2026-12-24T22:10:00Z')
      })
      expect(replay.status).toBe('completed')
      if (replay.status === 'completed') {
        expect(replay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.added).toBe(0)
        expect(replay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.unchanged).toBe(6)
        expect(replay.staged.manifest.tables.find((t) => t.table === 'sources')?.unchanged).toBe(3)
      }

      const futureAdapter = createLiteLlmHistoryAdapter({
        rawBaseUrl: `http://127.0.0.1:${srv.port}`,
        discoverFuture: true,
        snapshots: [
          { quarter: '2023-Q4', date: '2023-12-30', sha: 'sha2023q4' },
          { quarter: '2025-Q1', date: '2025-03-20', sha: 'sha2025q1' },
          { quarter: '2025-Q2', date: '2025-06-28', sha: 'sha2025q2' }
        ]
      })
      for (const futureIso of ['2026-12-31T12:00:00Z', '2027-04-01T12:00:00Z']) {
        const futureReplay = await runAdapter(futureAdapter, {
          rootDir: tmp,
          mode: 'offline',
          dryRun: true,
          nowFn: () => new Date(futureIso)
        })
        expect(futureReplay.status).toBe('completed')
        if (futureReplay.status === 'completed') {
          expect(futureReplay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.added).toBe(0)
          expect(futureReplay.staged.manifest.tables.find((t) => t.table === 'pricing_perf')?.updated).toBe(0)
          expect(futureReplay.staged.manifest.tables.find((t) => t.table === 'sources')?.updated).toBe(0)
          expect(futureReplay.staged.manifest.tables.find((t) => t.table === 'sources')?.unchanged).toBe(3)
        }
      }
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
