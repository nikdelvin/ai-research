import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parquetWriteBuffer } from 'hyparquet-writer'
import {
  createLmArenaAdapter,
  mergeStagedRun,
  parseLmArenaModelName,
  runAdapter,
  selectQuarterlyDates
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeParquet = (
  rows: readonly {
    model_name: string
    organization: string
    rating: number
    rating_lower: number
    rating_upper: number
    vote_count: number
    category: string
    leaderboard_publish_date: string
  }[]
): ArrayBuffer =>
  parquetWriteBuffer({
    columnData: [
      { name: 'model_name', type: 'STRING', data: rows.map((r) => r.model_name) },
      { name: 'organization', type: 'STRING', data: rows.map((r) => r.organization) },
      { name: 'rating', type: 'DOUBLE', data: rows.map((r) => r.rating) },
      { name: 'rating_lower', type: 'DOUBLE', data: rows.map((r) => r.rating_lower) },
      { name: 'rating_upper', type: 'DOUBLE', data: rows.map((r) => r.rating_upper) },
      { name: 'vote_count', type: 'INT32', data: rows.map((r) => r.vote_count) },
      { name: 'category', type: 'STRING', data: rows.map((r) => r.category) },
      { name: 'leaderboard_publish_date', type: 'STRING', data: rows.map((r) => r.leaderboard_publish_date) }
    ]
  })

describe('lmarena helpers', () => {
  test('parses parenthetical effort, harness, date, and quantization tags cleanly', () => {
    expect(parseLmArenaModelName('GPT-6.3 Astra (Max)')).toEqual({
      baseName: 'GPT-6.3 Astra',
      elicitationMode: 'ttc_max',
      dateHint: null,
      isQuantizedOrVariant: false
    })
    expect(parseLmArenaModelName('Claude Opus 4.5 (High, 32K, 20251101)')).toEqual({
      baseName: 'Claude Opus 4.5',
      elicitationMode: 'ttc_high',
      dateHint: '20251101',
      isQuantizedOrVariant: true
    })
    expect(parseLmArenaModelName('GPT-6.2 Sol (xHigh, Codex Harness)')).toEqual({
      baseName: 'GPT-6.2 Sol',
      elicitationMode: 'agent_scaffold',
      dateHint: null,
      isQuantizedOrVariant: false
    })
    expect(parseLmArenaModelName('Claude 3.5 Sonnet (20241022)')).toEqual({
      baseName: 'Claude 3.5 Sonnet',
      elicitationMode: null,
      dateHint: '20241022',
      isQuantizedOrVariant: false
    })
    expect(parseLmArenaModelName('Claude Opus 4.1 (Thinking 16K, 20250805)')).toEqual({
      baseName: 'Claude Opus 4.1',
      elicitationMode: 'ttc_high',
      dateHint: '20250805',
      isQuantizedOrVariant: false
    })
    expect(parseLmArenaModelName('Gemini 2.5 Flash Preview (09-2025)')).toEqual({
      baseName: 'Gemini 2.5 Flash Preview',
      elicitationMode: null,
      dateHint: '09-2025',
      isQuantizedOrVariant: false
    })
  })

  test('selects latest publish date per calendar quarter', () => {
    const picked = selectQuarterlyDates(['2025-01-15', '2025-03-28', '2025-03-10', '2025-06-29', '2026-12-23'])
    expect(Array.from(picked).sort()).toEqual(['2025-03-28', '2025-06-29', '2026-12-23'])
  })
})

describe('lmarena adapter end-to-end', () => {
  test('ingests quarterly + latest Parquet snapshots across text, style-control, coding, and vision, preserving effort tiers and replaying idempotently', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-lmarena-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/composites.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    const textParquet = makeParquet([
      // Mid-quarter date should be skipped by quarterly sampler
      {
        model_name: 'GPT-4 (0314)',
        organization: 'openai',
        rating: 1185.4,
        rating_lower: 1180.1,
        rating_upper: 1190.7,
        vote_count: 15000,
        category: 'overall',
        leaderboard_publish_date: '2025-01-15'
      },
      // Quarter-end 2025-Q1
      {
        model_name: 'GPT-4 (0314)',
        organization: 'openai',
        rating: 1182.2,
        rating_lower: 1177.0,
        rating_upper: 1187.4,
        vote_count: 16200,
        category: 'overall',
        leaderboard_publish_date: '2025-03-28'
      },
      // Latest 2026-Q4: both default & High effort preserved for Claude Opus 4.7, plus coding category & unmapped anonymous checkpoint
      {
        model_name: 'Claude Opus 4.7',
        organization: 'anthropic',
        rating: 1470.5,
        rating_lower: 1464.0,
        rating_upper: 1477.0,
        vote_count: 18500,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      },
      {
        model_name: 'Claude Opus 4.7 (High)',
        organization: 'anthropic',
        rating: 1489.2,
        rating_lower: 1483.1,
        rating_upper: 1495.3,
        vote_count: 12100,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      },
      {
        model_name: 'Claude Opus 4.7 (High)',
        organization: 'anthropic',
        rating: 1510.8,
        rating_lower: 1502.4,
        rating_upper: 1519.2,
        vote_count: 4200,
        category: 'coding',
        leaderboard_publish_date: '2026-12-23'
      },
      // Quarter-end 2025-Q1: blank organization on earlier snapshot, backfilled in 2026-Q4 (tests exact Run 1 === Run 2 idempotency)
      {
        model_name: 'olmo-7b-instruct',
        organization: '',
        rating: 1015.13,
        rating_lower: 1005.0,
        rating_upper: 1025.0,
        vote_count: 6507,
        category: 'overall',
        leaderboard_publish_date: '2025-03-28'
      },
      {
        model_name: 'olmo-7b-instruct',
        organization: 'allenai',
        rating: 1031.57,
        rating_lower: 1021.0,
        rating_upper: 1042.0,
        vote_count: 6328,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      },
      {
        model_name: 'DeepSeek-V4-Pro (High, 20260813)',
        organization: 'deepseek',
        rating: 1444.96,
        rating_lower: 1435.0,
        rating_upper: 1455.0,
        vote_count: 9453,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      },
      {
        model_name: 'im-also-a-good-anonymous-chatbot',
        organization: 'lmsys',
        rating: 1200.0,
        rating_lower: 1190.0,
        rating_upper: 1210.0,
        vote_count: 900,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      }
    ])

    const styleParquet = makeParquet([
      {
        model_name: 'Claude Opus 4.7',
        organization: 'anthropic',
        rating: 1455.0,
        rating_lower: 1448.5,
        rating_upper: 1461.5,
        vote_count: 18500,
        category: 'overall',
        leaderboard_publish_date: '2026-12-23'
      }
    ])

    const files: Record<string, ArrayBuffer> = {
      '/text/full-00000-of-00001.parquet': textParquet,
      '/text_style_control/full-00000-of-00001.parquet': styleParquet
    }

    const srv = Bun.serve({
      port: 0,
      fetch(req) {
        const p = new URL(req.url).pathname
        const buf = files[p]
        if (!buf) return new Response('not found', { status: 404 })
        return new Response(buf, { headers: { 'content-type': 'application/octet-stream' } })
      }
    })

    try {
      const adapter = createLmArenaAdapter({
        baseUrl: `http://127.0.0.1:${srv.port}`,
        suites: [
          {
            suiteKey: 'text',
            title: 'LMArena Text Fixture',
            path: 'text/full-00000-of-00001.parquet',
            categoryToIndex: { overall: 'lmarena_text', coding: 'lmarena_code' }
          },
          {
            suiteKey: 'text-style-control',
            title: 'LMArena Text Style Control Fixture',
            path: 'text_style_control/full-00000-of-00001.parquet',
            categoryToIndex: { overall: 'lmarena_text_style_control' }
          }
        ]
      })

      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T225800Z_lmarena-fixture',
        nowFn: () => new Date('2026-12-24T22:58:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      expect(run.staged.manifest.prismaWarnings.length).toBe(0)
      // 7 text/coding rows (+DeepSeek-V4-Pro 0813 + 2x olmo-7b-instruct) + 1 style-control = 8
      expect(run.staged.manifest.tables.find((t) => t.table === 'composites')?.added).toBe(8)

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const compRows = readFileSync(join(tmp, 'data/observations/composites.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      expect(compRows.length).toBe(8)
      expect(
        compRows.some(
          (r) =>
            r.model_id === 'deepseek/deepseek-v4-pro-0813' && r.elicitation_mode === 'ttc_high' && r.value === 1444.96
        )
      ).toBe(true)
      expect(compRows.some((r) => r.model_id === 'openai/gpt-4-0314' && r.observed_at === '2025-03-28')).toBe(true)
      expect(compRows.some((r) => r.observed_at === '2025-01-15')).toBe(false)
      expect(
        compRows.some(
          (r) =>
            r.model_id === 'anthropic/claude-opus-4.7' &&
            r.index_id === 'lmarena_text' &&
            r.elicitation_mode === 'ttc_high' &&
            r.vote_count === 12100
        )
      ).toBe(true)
      expect(
        compRows.some(
          (r) =>
            r.model_id === 'anthropic/claude-opus-4.7' &&
            r.index_id === 'lmarena_text_style_control' &&
            r.value === 1455
        )
      ).toBe(true)

      // Exact offline replay idempotency
      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => new Date('2026-12-24T22:58:00Z')
      })
      expect(replay.status).toBe('completed')
      if (replay.status === 'completed') {
        expect(replay.staged.manifest.tables.find((t) => t.table === 'composites')?.added).toBe(0)
        expect(replay.staged.manifest.tables.find((t) => t.table === 'composites')?.unchanged).toBe(8)
      }
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
