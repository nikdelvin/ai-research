import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { EvalObservation } from '@ai-research/schema'
import {
  computePostCutoffScore,
  createFrontierSuitesAdapter,
  extractLiveBenchEffort,
  mergeStagedRun,
  parseFrontierRsiDataJs,
  parseKernelBenchArxivHtml,
  parseLcbModelEffort,
  parseLiveBenchSnapshot,
  parseLiveCodeBenchJson,
  parseMleBenchReadme,
  parsePaperBenchReadme,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-fs-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

const FIXTURE_LCB_V5 = JSON.stringify({
  models: [{ model_name: 'gpt-4o-2024-08-06', model_repr: 'GPT-4O-2024-08-06', release_date: 1682812800000 }],
  performances: [
    { question_id: 'q1', model: 'GPT-4O-2024-08-06', date: Date.parse('2024-05-01T00:00:00Z'), 'pass@1': 100 },
    { question_id: 'q2', model: 'GPT-4O-2024-08-06', date: Date.parse('2024-11-01T00:00:00Z'), 'pass@1': 0 }
  ]
})

const FIXTURE_LCB_V6 = JSON.stringify({
  models: [
    { model_name: 'gpt-4o-2024-08-06', model_repr: 'GPT-4O-2024-08-06', release_date: 1682812800000 },
    { model_name: 'o3__high', model_repr: 'O3 (High)', release_date: 1682812800000 }
  ],
  performances: [
    // 2 pre-cutoff problems (score 100%) + 2 post-cutoff problems (score 50%) for GPT-4o-2024-08-06
    { question_id: 'q1', model: 'GPT-4O-2024-08-06', date: Date.parse('2024-05-01T00:00:00Z'), 'pass@1': 100 },
    { question_id: 'q2', model: 'GPT-4O-2024-08-06', date: Date.parse('2024-06-01T00:00:00Z'), 'pass@1': 100 },
    { question_id: 'q3', model: 'GPT-4O-2024-08-06', date: Date.parse('2024-12-01T00:00:00Z'), 'pass@1': 100 },
    { question_id: 'q4', model: 'GPT-4O-2024-08-06', date: Date.parse('2025-03-01T00:00:00Z'), 'pass@1': 0 },
    { question_id: 'q3', model: 'O3 (High)', date: Date.parse('2024-12-01T00:00:00Z'), 'pass@1': 100 },
    { question_id: 'q4', model: 'O3 (High)', date: Date.parse('2025-03-01T00:00:00Z'), 'pass@1': 100 }
  ]
})

const FIXTURE_PAPERBENCH_MD = `# PaperBench
## Leaderboard
### PaperBench Results
| Agent | Score (%) | # runs | Date |
| --- | --- | --- | --- |
| IterativeAgent o1-high (36h limit) | 26.0 ± 0.3 | 3 | 2025-04-02 |
| BasicAgent claude-3.5-sonnet | 21.0 ± 0.8 | 3 | 2025-04-02 |

### PaperBench Code-Dev Results
| Agent | Score (%) | # runs | Date |
| --- | --- | --- | --- |
| IterativeAgent o1-high | 43.4 ± 0.8 | 3 | 2025-04-02 |

## Introduction
`

const FIXTURE_MLEBENCH_MD = `# MLE-bench
## Leaderboard
| Agent | LLM(s) used | Low == Lite (%) | Medium (%) | High (%) | All (%) | Running Time (hours) | Date | Source Code Available | Grading Reports Available |
|---|---|---|---|---|---|---|---|---|---|
| [Famou-Agent 2.0](https://example.com) | Gemini-3-Pro-Preview[^4] | 80.3 ± 1.52[^3] | 64.04 ± 2.32 | 42.22 ± 2.22 | 64.44 ± 1.18 | 24 | 2026-02-23 | X | ✓ |
| [AIDE](https://example.com) | o1-preview | 35.91 ± 1.86 | 8.45 ± 0.43 | 11.67 ± 1.27 | 17.12 ± 0.61 | 24 | 2024-10-08 | ✓ | ✓ |
| multi-agent | undisclosed | 50.0 ± 1.0 | 30.0 ± 1.0 | 20.0 ± 1.0 | 34.22 ± 0.89 | 36 | 2025-07-28 | X | ✓ |
| [R&D-Agent](https://example.com) | o3 + GPT-4.1 | 40.0 ± 1.0 | 25.0 ± 1.0 | 15.0 ± 1.0 | 30.22 ± 0.89 | 24 | 2025-08-15 | ✓ | ✓ |

### Additional Leaderboard Submissions
| Agent | LLM(s) used | Low == Lite (%) | Medium (%) | High (%) | All (%) | Running Time (hours) | Date | Notes | Grading Reports Available |
|---|---|---|---|---|---|---|---|---|---|
| [LoongFlow](https://example.com) | Gemini-3-Flash-Preview | 77.27 ± 0.0 | 63.15 ± 1.51 | 40.0 ± 0.0 | 62.66 ± 0.76 | 24 | 2026-02-09 | Test-set feedback | ✓ |
`

const FIXTURE_KERNELBENCH_HTML = `<html><body>
<table>
  <tr><th>fast_1 over:</th><th>PyTorch Eager</th><th>torch.compile</th></tr>
  <tr><th>KernelBench Level</th><th>1</th><th>2</th><th>3</th><th>1</th><th>2</th><th>3</th></tr>
  <tr><td>DeepSeek R1</td><td>12%</td><td>36%</td><td>2%</td><td>38%</td><td>37%</td><td>2%</td></tr>
</table>
<table>
  <tr><th>Method</th><th>Level 1</th><th>Level 2</th><th>Level 3</th></tr>
  <tr><th>Llama-3.1</th><th>DeepSeek</th><th>Deepseek</th><th>Llama-3.1</th><th>DeepSeek</th><th>Deepseek</th><th>Llama-3.1</th><th>DeepSeek</th><th>Deepseek</th></tr>
  <tr><th>70B</th><th>V3</th><th>R1</th><th>70B</th><th>V3</th><th>R1</th><th>70B</th><th>V3</th><th>R1</th></tr>
  <tr><td>Single Attempt (Baseline)</td><td>3%</td><td>6%</td><td>12%</td><td>0%</td><td>4%</td><td>36%</td><td>0%</td><td>8%</td><td>2%</td></tr>
  <tr><td>Iterative Refinement w G+E+P</td><td>7%</td><td>19%</td><td>43%</td><td>4%</td><td>6%</td><td>72%</td><td>2%</td><td>14%</td><td>18%</td></tr>
</table>
</body></html>`

const FIXTURE_FRSI_JS = `window.FRSI = ${JSON.stringify({
  categories: [{ id: 'pretrain' }, { id: 'kernels' }],
  models: {
    'Gemini 4 Neon': {
      lab: 'Google',
      release: '2026-11-15',
      cost: { total_usd: 2374.4 }
    }
  },
  tasks: [
    {
      id: 't1',
      category: 'pretrain',
      models: [
        {
          model: 'Gemini 4 Neon',
          harness: 'Antigravity CLI',
          effort: 'xhigh',
          avg: 0.4,
          trials: [{ reward: 0.3 }, { reward: 0.4 }, { reward: 0.5 }, { reward: 0.4 }]
        }
      ]
    },
    {
      id: 't2',
      category: 'kernels',
      models: [
        {
          model: 'Gemini 4 Neon',
          harness: 'Antigravity CLI',
          effort: 'xhigh',
          avg: 0.2,
          trials: [{ reward: 0.1 }, { reward: 0.2 }, { reward: 0.3 }, { reward: 0.2 }]
        }
      ]
    }
  ]
})};`

const FIXTURE_LB_CSV = `model,zebra_puzzle,code_generation
claude-opus-4-6-thinking-auto-high-effort,94.0,80.0
`

const FIXTURE_LB_CATS = JSON.stringify({
  Reasoning: ['zebra_puzzle'],
  Coding: ['code_generation']
})

describe('@ai-research/pipeline P2.13 Frontier Holdouts & AI R&D / RSI Suites adapter', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname
        if (path === '/lcb-v5.json') return new Response(FIXTURE_LCB_V5)
        if (path === '/lcb-v6.json') return new Response(FIXTURE_LCB_V6)
        if (path === '/paperbench.md') return new Response(FIXTURE_PAPERBENCH_MD)
        if (path === '/mlebench.md') return new Response(FIXTURE_MLEBENCH_MD)
        if (path === '/kernelbench.html') return new Response(FIXTURE_KERNELBENCH_HTML)
        if (path === '/frsi-data.js') return new Response(FIXTURE_FRSI_JS)
        if (path === '/lb/table_2026_06_25.csv') return new Response(FIXTURE_LB_CSV)
        if (path === '/lb/categories_2026_06_25.json') return new Response(FIXTURE_LB_CATS)
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('parses all 6 frontier suite formats cleanly and enforces exclusions', () => {
    expect(parseLcbModelEffort('O3-Mini-2025-01-31 (High)', 'o3-mini-2025-01-31__high')).toEqual({
      cleanedBaseModel: 'O3-Mini-2025-01-31',
      reasoningEffort: 'high'
    })
    expect(extractLiveBenchEffort('claude-opus-4-6-thinking-auto-high-effort')).toEqual({
      cleanedBaseModel: 'claude-opus-4-6',
      reasoningEffort: 'high'
    })

    const lcbV6 = parseLiveCodeBenchJson(FIXTURE_LCB_V6, 'v6')
    const gpt4o = lcbV6.find((x) => x.rawModelRepr === 'GPT-4O-2024-08-06')
    expect(gpt4o?.scoreAll).toBe(75)
    expect(computePostCutoffScore(gpt4o?.problemScoresByDate ?? [], '2024-08-06', 2)).toEqual({
      score: 50,
      count: 2
    })

    const pb = parsePaperBenchReadme(FIXTURE_PAPERBENCH_MD)
    expect(pb.length).toBe(3)
    expect(pb[0]?.reasoningEffort).toBe('high')
    expect(pb[2]?.benchmarkVersion).toBe('code-dev')

    const mle = parseMleBenchReadme(FIXTURE_MLEBENCH_MD)
    // Main table has 4 rows; LoongFlow (Additional Leaderboard Submissions / Test-set feedback) excluded
    expect(mle.length).toBe(4)
    expect(mle.filter((r) => r.excludedReason === null).length).toBe(2)
    expect(mle.find((r) => r.agentName === 'AIDE')?.sourceType).toBe('independent')
    expect(mle.find((r) => r.agentName === 'Famou-Agent 2.0')?.sourceType).toBe('self_reported')

    const kb = parseKernelBenchArxivHtml(FIXTURE_KERNELBENCH_HTML)
    expect(kb.length).toBe(15) // 6 single-attempt + 9 G+E+P
    expect(kb.find((x) => x.rawModel === 'DeepSeek R1' && x.benchmarkVersion === 'l2-eager-iter-gep')?.score).toBe(72)

    const rsi = parseFrontierRsiDataJs(FIXTURE_FRSI_JS)
    const overall = rsi.find((x) => x.benchmarkVersion === 'frontierrsi-overall')
    expect(overall?.score).toBe(30)
    expect(overall?.totalCostUsd).toBe(2374.4)
    expect(overall?.ciLow).not.toBeNull()
    expect(rsi.find((x) => x.benchmarkVersion === 'frontierrsi-pretrain')?.totalCostUsd).toBeNull()

    const lb = parseLiveBenchSnapshot(FIXTURE_LB_CSV, FIXTURE_LB_CATS, '2026-06-25')
    expect(lb.length).toBe(1)
    expect(lb[0]?.score).toBe(87)
  })

  test('runs end-to-end across all 6 suites, merges cleanly, and replays with 0 diffs', async () => {
    const tmp = makeTempWorkspace()
    const now = new Date('2027-01-26T12:00:00Z')

    try {
      const adapter = createFrontierSuitesAdapter({
        lcbV5Url: `${baseUrl}/lcb-v5.json`,
        lcbV6Url: `${baseUrl}/lcb-v6.json`,
        paperBenchUrl: `${baseUrl}/paperbench.md`,
        mleBenchUrl: `${baseUrl}/mlebench.md`,
        kernelBenchUrl: `${baseUrl}/kernelbench.html`,
        frontierRsiUrl: `${baseUrl}/frsi-data.js`,
        liveBenchBaseUrl: `${baseUrl}/lb`,
        liveBenchDates: ['2026-06-25'],
        minLcbPostCutoffProblems: 2,
        idPrefix: 'fixture-'
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, nowFn: () => now, runId: 'fs_test_1' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const evals = (run1.staged.tableDiffs.find((d) => d.table === 'evals')?.added ?? []) as EvalObservation[]
      const benches = new Set(evals.map((e) => e.benchmark_id))
      expect(benches).toEqual(
        new Set([
          'bench/livecodebench',
          'bench/paperbench',
          'bench/mle-bench',
          'bench/kernelbench',
          'bench/rsi-bench',
          'bench/livebench'
        ])
      )

      const postCutoff = evals.find(
        (e) => e.benchmark_id === 'bench/livecodebench' && e.benchmark_version === 'v6-post-cutoff'
      )
      expect(postCutoff?.model_id).toBe('openai/gpt-4o-aug-2024')
      expect(postCutoff?.score).toBe(50)

      const frsiOverall = evals.find(
        (e) => e.benchmark_id === 'bench/rsi-bench' && e.benchmark_version === 'frontierrsi-overall'
      )
      expect(frsiOverall?.model_id).toBe('google-deepmind/gemini-4-neon')
      expect(frsiOverall?.inference_cost_usd_total).toBe(2374.4)
      expect(frsiOverall?.reasoning_effort).toBe('xhigh')

      expect(mergeStagedRun(tmp, 'fs_test_1', { apply: true }).ok).toBe(true)

      const replay = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'fs_test_replay'
      })
      expect(replay.status).toBe('completed')
      if (replay.status !== 'completed') return
      for (const diff of replay.staged.tableDiffs) {
        expect(diff.added.length).toBe(0)
        expect(diff.updated.length).toBe(0)
        expect(diff.conflicts.length).toBe(0)
        expect(diff.schemaErrors.length).toBe(0)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
