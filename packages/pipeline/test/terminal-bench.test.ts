import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { EvalObservation } from '@ai-research/schema'
import { createTerminalBenchAdapter, mergeStagedRun, parseTerminalBench1DataTs, runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeTempWorkspace = (): string => {
  const tmp = mkdtempSync(join(tmpdir(), 'ai-research-tbench-'))
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  return tmp
}

const SYNTHETIC_TB1_TS = `
export enum IntegrationMethod { API = "API", Install = "Install" }
const rawLaunchLeaderboardData: LeaderboardEntry[] = [
  {
    agent: "Terminus 1",
    model: "o3",
    agentOrganization: "Stanford",
    modelOrganization: "OpenAI",
    date: "2027-01-15",
    accuracy: 0.3024,
    stderr: 0.00896,
    integrationMethod: IntegrationMethod.API,
    agentUrl: "/terminus",
    verified: true,
  },
];
const rawLiveLeaderboardData: LeaderboardEntry[] = [
  {
    agent: "Warp",
    model: "claude-4-sonnet",
    agentOrganization: "Warp",
    modelOrganization: "Anthropic",
    date: "2027-01-15",
    accuracy: 0.52,
    stderr: 0.015,
    integrationMethod: IntegrationMethod.Install,
    agentUrl: "https://warp.dev",
    verified: true,
  },
  {
    agent: "Abacus AI Desktop",
    model: ["gpt-5-mini", "claude-sonnet-4-5"],
    agentOrganization: "Abacus.AI",
    modelOrganization: ["OpenAI", "Anthropic"],
    date: "2025-11-08",
    accuracy: 0.6225,
    stderr: 0.0092,
    integrationMethod: IntegrationMethod.Install,
    agentUrl: "https://desktop.abacus.ai/",
    verified: false,
  },
  ...rawLaunchLeaderboardData,
];
`

const HARBOR_RESPONSES: Readonly<Record<string, unknown>> = {
  'terminal-bench/terminal-bench-2::2-0': {
    rows: [
      {
        id: '11111111-aaaa-4444-8888-000000000001',
        status: 'display',
        n_trials: 0,
        metadata: {
          date: '2026-02-10',
          verified: false,
          agent_display: { label: 'NexAU-AHE', url: 'https://example.org' },
          agent_version: '0.4.2',
          model_display: 'GPT-5.3-Codex',
          model_org: 'OpenAI',
          model_names: ['gpt-5.3-codex']
        },
        metrics: { accuracy: 78.5, accuracy_ci95_half_width: 2.1 }
      },
      {
        id: '11111111-aaaa-4444-8888-000000000002',
        status: 'display',
        n_trials: 0,
        metadata: {
          date: '2026-02-11',
          verified: true,
          agent_display: { label: 'Terminus 2', url: 'https://example.org' },
          agent_version: 'unknown',
          model_display: 'GPT-5.3-Codex',
          model_org: 'OpenAI',
          model_names: ['gpt-5.3-codex']
        },
        metrics: { accuracy: 69.2, accuracy_ci95_half_width: 2.0 }
      },
      {
        id: '11111111-aaaa-4444-8888-000000000003',
        status: 'display',
        n_trials: 0,
        metadata: {
          date: '2026-02-12',
          verified: false,
          agent_display: { label: 'MultiAgent', url: 'https://example.org' },
          model_display: 'Multiple',
          model_org: 'Multiple',
          model_names: ['gpt-5.2', 'claude-opus-4-6']
        },
        metrics: { accuracy: 81.0 }
      }
    ]
  },
  'terminal-bench/terminal-bench::4-1-0': {
    rows: [
      {
        id: '9ab09ca7-525a-4724-8d34-ba3510f13591',
        status: 'display',
        n_trials: 330,
        metadata: {
          date: '2026-11-17',
          is_router: true,
          agent_display: { label: 'GitHub Copilot' },
          model_display: { label: 'Copilot Fusion' },
          model_org: { label: 'GitHub' },
          reasoning_effort: 'max'
        },
        metrics: { accuracy: 71.21, n_trials: 330, total_cost_usd: 1987.33, total_tokens: 3316652076 }
      },
      {
        id: '22222222-bbbb-4444-8888-000000000001',
        status: 'display',
        n_trials: 330,
        metadata: {
          date: '2026-11-03',
          agent_display: { label: 'Claude Code' },
          model_display: { label: 'Opus 5.5' },
          model_org: { label: 'Anthropic' },
          reasoning_effort: 'max'
        },
        metrics: {
          accuracy: 65.76,
          accuracy_ci95_half_width: 3.11,
          n_trials: 330,
          total_cost_usd: 3300.0,
          total_tokens: 3300000000
        }
      },
      {
        id: '22222222-bbbb-4444-8888-000000000002',
        status: 'display',
        n_trials: 330,
        metadata: {
          date: '2026-11-03',
          agent_display: { label: 'Codex' },
          model_display: { label: 'GPT-6 Astra' },
          model_org: { label: 'OpenAI' },
          reasoning_effort: 'xhigh'
        },
        metrics: {
          accuracy: 59.7,
          accuracy_ci95_half_width: 2.72,
          n_trials: 330,
          total_cost_usd: 660.0,
          total_tokens: 660000000
        }
      }
    ]
  }
}

describe('@ai-research/pipeline terminal-bench adapter', () => {
  let server: ReturnType<typeof Bun.serve>
  let baseUrl = ''

  beforeAll(() => {
    server = Bun.serve({
      port: 0,
      async fetch(req) {
        const url = new URL(req.url)
        if (url.pathname === '/data.ts') {
          return new Response(SYNTHETIC_TB1_TS, { headers: { 'Content-Type': 'text/plain' } })
        }
        if (url.pathname === '/leaderboard-read' && req.method === 'POST') {
          const body = (await req.json()) as { package: string; name: string }
          const payload = HARBOR_RESPONSES[`${body.package}::${body.name}`] ?? { rows: [] }
          return Response.json(payload)
        }
        return new Response('not found', { status: 404 })
      }
    })
    baseUrl = `http://127.0.0.1:${server.port}`
  })

  afterAll(() => {
    server.stop(true)
  })

  test('parses Terminal-Bench 1.0 data.ts without eval and deduplicates spread entries', () => {
    const parsed = parseTerminalBench1DataTs(SYNTHETIC_TB1_TS)
    expect(parsed.length).toBe(3)
    expect(parsed.map((e) => e.agent)).toEqual(['Warp', 'Abacus AI Desktop', 'Terminus 1'])
    expect(parsed[1]?.model).toEqual(['gpt-5-mini', 'claude-sonnet-4-5'])
  })

  test('ingests TB 1.0 + Harbor Hub 2.0/4.1 with orthogonal reasoning_effort, cost/tokens per trial, router/multi-model exclusions, and 0-diff offline replay', async () => {
    const tmp = makeTempWorkspace()
    try {
      const adapter = createTerminalBenchAdapter({
        tb1DataTsUrl: `${baseUrl}/data.ts`,
        harborLeaderboardReadUrl: `${baseUrl}/leaderboard-read`,
        harborSuites: [
          {
            version: '2.0',
            packageName: 'terminal-bench/terminal-bench-2',
            leaderboardName: '2-0',
            canonicalUrl: 'https://www.tbench.ai/?version=2.0'
          },
          {
            version: '4.1',
            packageName: 'terminal-bench/terminal-bench',
            leaderboardName: '4-1-0',
            canonicalUrl: 'https://www.tbench.ai/?version=4.1'
          }
        ]
      })
      const now = new Date('2027-01-15T12:00:00Z')

      const run1 = await runAdapter(adapter, {
        rootDir: tmp,
        nowFn: () => now,
        runId: 'tbench_test_1'
      })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return

      expect(run1.staged.manifest.status).toBe('ready')
      expect(run1.staged.manifest.prismaWarnings).toEqual([])

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      expect(evalDiff).toBeDefined()
      expect(evalDiff?.schemaErrors.length).toBe(0)
      expect(evalDiff?.conflicts.length).toBe(0)
      // 9 raw rows -> 3 excluded (TB 1.0 multi-model, TB 2.0 multi-model, TB 4.1 Copilot Fusion router) -> 6 included
      expect(evalDiff?.added.length).toBe(6)

      const added = (evalDiff?.added ?? []) as EvalObservation[]
      const tb1Terminus = added.find((e) => e.benchmark_version === '1.0' && e.harness_name === 'Terminus 1')
      expect(tb1Terminus?.model_id).toBe('openai/o3')
      expect(tb1Terminus?.score).toBe(30.24)
      expect(tb1Terminus?.source_type).toBe('independent')
      expect(tb1Terminus?.ci_low).toBeLessThan(30.24)
      expect(tb1Terminus?.ci_high).toBeGreaterThan(30.24)

      const tb1Warp = added.find((e) => e.benchmark_version === '1.0' && e.harness_name === 'Warp')
      expect(tb1Warp?.model_id).toBe('anthropic/claude-4-sonnet')
      expect(tb1Warp?.source_type).toBe('reproduced')

      const tb2Self = added.find((e) => e.benchmark_version === '2.0' && e.harness_name === 'NexAU-AHE')
      expect(tb2Self?.model_id).toBe('openai/gpt-5.3-codex')
      expect(tb2Self?.source_type).toBe('self_reported')
      expect(tb2Self?.harness_version).toBe('0.4.2')

      const tb41Opus = added.find((e) => e.benchmark_version === '4.1' && e.harness_name === 'Claude Code')
      expect(tb41Opus?.model_id).toBe('anthropic/claude-opus-5.5')
      expect(tb41Opus?.elicitation_mode).toBe('agent_scaffold')
      expect(tb41Opus?.reasoning_effort).toBe('max')
      expect(tb41Opus?.inference_cost_usd_per_task).toBe(10)
      expect(tb41Opus?.inference_tokens_per_task).toBe(10000000)
      expect(tb41Opus?.source_type).toBe('independent')

      const tb41Gpt = added.find((e) => e.benchmark_version === '4.1' && e.harness_name === 'Codex')
      expect(tb41Gpt?.model_id).toBe('openai/gpt-6-astra')
      expect(tb41Gpt?.reasoning_effort).toBe('xhigh')
      expect(tb41Gpt?.inference_cost_usd_per_task).toBe(2)
      expect(tb41Gpt?.inference_tokens_per_task).toBe(2000000)

      // Merge and verify exact 0-diff offline replay
      const merged = mergeStagedRun(tmp, 'tbench_test_1', { apply: true })
      expect(merged.ok).toBe(true)

      const run2 = await runAdapter(adapter, {
        rootDir: tmp,
        mode: 'offline',
        dryRun: true,
        nowFn: () => now,
        runId: 'tbench_test_2'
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
