import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  classifyEpochSourceType,
  createEpochBenchmarksAdapter,
  createZipBuffer,
  extractZipEntries,
  inferElicitationMode,
  inferEpochReasoningEffort,
  mergeStagedRun,
  runAdapter
} from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('Pure-TS ZIP extractor (zip.ts)', () => {
  test('round-trips Deflate-compressed multi-directory ZIP archives accurately', () => {
    const zipBytes = createZipBuffer({
      'README.md': 'Epoch AI CC BY 4.0',
      'epoch_capabilities_index/eci_scores.csv': 'Model,eci\nGPT-4,120.5\n'
    })
    const extracted = extractZipEntries(zipBytes)
    expect(extracted.size).toBe(2)
    expect(Buffer.from(extracted.get('README.md') ?? new Uint8Array()).toString('utf-8')).toBe('Epoch AI CC BY 4.0')
    expect(
      Buffer.from(extracted.get('epoch_capabilities_index/eci_scores.csv') ?? new Uint8Array()).toString('utf-8')
    ).toContain('GPT-4,120.5')
  })
})

describe('epoch-benchmarks classification and end-to-end ingestion', () => {
  test('classifies independent vs self_reported sources and extracts elicitation modes cleanly', () => {
    expect(classifyEpochSourceType('gpqa_diamond.csv', '')).toBe('independent')
    expect(classifyEpochSourceType('mmlu_external.csv', 'Stanford CRFM Leaderboard')).toBe('independent')
    expect(classifyEpochSourceType('arc_agi_external.csv', 'https://arcprize.org/leaderboard')).toBe('independent')
    expect(classifyEpochSourceType('mmlu_external.csv', 'Gemini 1.5 Report')).toBe('self_reported')
    expect(classifyEpochSourceType('gsm8k_external.csv', 'Phi-3 Technical Report')).toBe('self_reported')
    expect(classifyEpochSourceType('os_world_external.csv', 'Anthropic annoucement')).toBe('self_reported')
    expect(classifyEpochSourceType('cybench_external.csv', 'Grok 4 Model Card')).toBe('self_reported')

    expect(inferElicitationMode({ modelVersion: 'gpt-6.2-astra_xhigh' })).toBe('ttc_high')
    expect(inferEpochReasoningEffort({ modelVersion: 'gpt-6.2-astra_xhigh' })).toBe('xhigh')
    expect(inferElicitationMode({ modelVersion: 'claude-opus-5-6_max' })).toBe('ttc_max')
    expect(inferEpochReasoningEffort({ modelVersion: 'claude-opus-5-6_max' })).toBe('max')
    expect(inferElicitationMode({ modelVersion: 'gemini-3.1-pro_high' })).toBe('ttc_high')
    expect(inferEpochReasoningEffort({ modelVersion: 'gemini-3.1-pro_high' })).toBe('high')
    expect(inferElicitationMode({ modelVersion: 'o3_medium' })).toBe('ttc_med')
    expect(inferElicitationMode({ modelVersion: 'o3_low' })).toBe('ttc_low')
    expect(inferEpochReasoningEffort({ modelVersion: 'qwen3-max-2025-09-23' })).toBeNull()
    expect(inferEpochReasoningEffort({ modelVersion: 'mistral-medium-2505' })).toBeNull()
    expect(inferElicitationMode({ modelVersion: 'gpt-5.5', harnessOrAgent: 'NexAU-AHE' })).toBe('agent_scaffold')
    expect(inferElicitationMode({ modelVersion: 'nova-lite', shots: '5' })).toBe('few_shot')
    expect(inferElicitationMode({ modelVersion: 'plain-model' })).toBe('zero_shot')

    // Parenthesized thinking budgets (R10 D1)
    expect(inferEpochReasoningEffort({ modelVersion: 'gemini-2.5-flash-preview-04-17 (16K thinking)' })).toBe('medium')
    expect(inferElicitationMode({ modelVersion: 'gemini-2.5-flash-preview-04-17 (16K thinking)' })).toBe('ttc_med')
    expect(inferEpochReasoningEffort({ modelVersion: 'gemini-2.5-flash-preview-04-17 (24K thinking)' })).toBe('high')
    expect(inferElicitationMode({ modelVersion: 'gemini-2.5-flash-preview-04-17 (24K thinking)' })).toBe('ttc_high')
    expect(inferEpochReasoningEffort({ modelVersion: 'QwQ-32B (16K thinking)' })).toBe('medium')
    expect(inferElicitationMode({ modelVersion: 'QwQ-32B (16K thinking)' })).toBe('ttc_med')

    // Explicit thinking/reasoner/reasoning tokens and display_name metadata (R10 D1)
    expect(inferElicitationMode({ modelVersion: 'deepseek-reasoner', displayName: 'DeepSeek-V3.2 (Thinking)' })).toBe(
      'cot'
    )
    expect(inferElicitationMode({ modelVersion: 'seed-1.6', displayName: 'Doubao-Seed-1.6 (thinking)' })).toBe('cot')
    expect(
      inferElicitationMode({
        modelVersion: 'gemini-2.5-flash-lite-preview-06-17-thinking',
        displayName: 'gemini-2.5-flash-lite-preview-06-17 (Default thinking length)'
      })
    ).toBe('cot')
    expect(inferElicitationMode({ modelVersion: 'DeepSeek-V3.1_thinking' })).toBe('cot')
    expect(inferElicitationMode({ modelVersion: 'grok-4.20-0309-reasoning' })).toBe('cot')
    expect(inferElicitationMode({ modelVersion: 'gemini-2.5-deep-think-2025-08-01-webapp' })).toBe('cot')

    // Negative / unknown / explicit-none controls stay zero_shot (R10 D1)
    expect(
      inferElicitationMode({
        modelVersion: 'fireworks/deepseek-v3p2',
        displayName: 'DeepSeek-V3.2 (Thinking; Fireworks)',
        reasoningEffort: 'none'
      })
    ).toBe('zero_shot')
    expect(
      inferElicitationMode({
        modelVersion: 'claude-opus-4-6',
        displayName: 'Claude Opus 4.6 (no thinking)'
      })
    ).toBe('zero_shot')
    expect(
      inferElicitationMode({
        modelVersion: 'claude-3-7-sonnet-20250219_unknown',
        displayName: 'Claude 3.7 Sonnet (unknown thinking)'
      })
    ).toBe('zero_shot')
    expect(inferElicitationMode({ modelVersion: 'grok-4-1-fast-non-reasoning' })).toBe('zero_shot')
    expect(
      inferElicitationMode({ modelVersion: 'gpt-5.1-2025-11-13_none', displayName: 'GPT-5.1 (no thinking)' })
    ).toBe('zero_shot')
    expect(inferElicitationMode({ modelVersion: 'deepseek-chat', displayName: 'DeepSeek-V3.2 (no thinking)' })).toBe(
      'zero_shot'
    )
  })

  test('ingests fixture benchmark_data.zip: ECI composites, multi-effort Inspect AI runs, source_type split, and unmatched ECI model auto-minting', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-epoch-bench-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/evals.jsonl',
      'data/observations/composites.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    const fixtureZip = createZipBuffer({
      'benchmark_metadata.csv': [
        'benchmark,in_eci,source_file,score_column,scale,random_baseline,score_ceiling,release_date',
        'GPQA diamond,True,gpqa_diamond.csv,Best score (across scorers),1.0,0.25,1.0,2023-11-20',
        'MMLU,True,mmlu_external.csv,EM,1.0,0.25,1.0,2020-09-07',
        'Terminal Bench,True,terminalbench_external.csv,Accuracy mean,1.0,0.0,1.0,2025-05-19',
        'OSWorld,True,os_world_external.csv,Score,1.0,0.0,1.0,2024-04-11'
      ].join('\n'),
      'epoch_capabilities_index/eci_scores.csv': [
        'Model,Display name,eci,eci_ci_low,eci_ci_high,date,Organization,Country (of organization),Model accessibility,Accessibility group,model_versions',
        'GPT-6.1 Terra,GPT-6.1 Terra,168.4,164.1,172.8,2026-10-26,OpenAI,United States of America,API access,Closed weights,',
        'Fixture Frontier X,Fixture Frontier X,175.2,170.5,179.9,2026-12-20,Anthropic,United States of America,API access,Closed weights,'
      ].join('\n'),
      'model_metadata.csv': [
        'model_version,model_group,date,display_name,organization,country,accessibility,training_compute_flop',
        'gpt-6.1-terra_low,GPT-6.1 Terra,2026-10-26,GPT-6.1 Terra,OpenAI,US,API access,',
        'gpt-6.1-terra_max,GPT-6.1 Terra,2026-10-26,GPT-6.1 Terra,OpenAI,US,API access,',
        'fixture-frontier-x_max,Fixture Frontier X,2026-12-20,Fixture Frontier X,Anthropic,US,API access,'
      ].join('\n'),
      'gpqa_diamond.csv': [
        'Model version,mean_score,Best score (across scorers),Release date,Organization,stderr,Started at',
        'gpt-6.1-terra_low,0.78,0.78,2026-10-26,OpenAI,0.02,2026-11-01T10:00:00Z',
        'gpt-6.1-terra_max,0.91,0.91,2026-10-26,OpenAI,0.015,2026-11-01T12:00:00Z',
        'fixture-frontier-x_max,0.94,0.94,2026-12-20,Anthropic,0.012,2026-12-21T08:00:00Z'
      ].join('\n'),
      'mmlu_external.csv': [
        'Model version,EM,Release date,Organization,Shots,Source',
        'fixture-frontier-x_max,0.92,2026-12-20,Anthropic,5,Anthropic Technical Report'
      ].join('\n'),
      'terminalbench_external.csv': [
        'Model version,Agent,Accuracy mean,Accuracy SE,Release date,Organization,Run date,Source',
        'gpt-6.1-terra_max,NexAU-AHE,0.84,0.02,2026-10-26,OpenAI,2026-11-15,https://www.tbench.ai/leaderboard/terminal-bench/2.0'
      ].join('\n'),
      'epoch_capabilities_index/processed_data_for_eci.csv': [
        'model_id,benchmark_id,performance,benchmark,benchmark_release_date,model,model_version,Model,date,source',
        'm1,b1,0.91,GPQA diamond,2023-11-20,GPT-6.1 Terra,gpt-6.1-terra_max,GPT-6.1 Terra,2026-10-26,',
        'm2,b2,0.92,MMLU,2020-09-07,Fixture Frontier X,fixture-frontier-x_max,Fixture Frontier X,2026-12-20,Anthropic Technical Report',
        'm1,b3,0.84,Terminal Bench,2025-05-19,GPT-6.1 Terra,gpt-6.1-terra_max,GPT-6.1 Terra,2026-10-26,https://www.tbench.ai/leaderboard/terminal-bench/2.0',
        'm237,b41,0.05,OSWorld,2024-04-11,Qwen2.5-72B,Qwen2.5-VL-72B-Instruct,Qwen2.5-72B,2024-09-19,OS World Website'
      ].join('\n')
    })

    const srv = Bun.serve({
      port: 0,
      fetch() {
        return new Response(fixtureZip, { headers: { 'content-type': 'application/zip' } })
      }
    })

    try {
      const adapter = createEpochBenchmarksAdapter({ zipUrl: `http://127.0.0.1:${srv.port}/benchmark_data.zip` })
      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261224T210000Z_epoch-bench-fixture',
        nowFn: () => new Date('2026-12-24T21:00:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      expect(run.staged.manifest.status).toBe('ready')
      // GPT-6.1 Terra linked to Tier-1 openai/gpt-6.1-skydive; Fixture Frontier X auto-minted
      expect(run.staged.manifest.tables.find((t) => t.table === 'models_tier2')?.added).toBe(1)
      expect(run.staged.manifest.tables.find((t) => t.table === 'composites')?.added).toBe(2)
      // 3 GPQA multi-effort rows (deduplicated against processed_data_for_eci) + 1 MMLU + 1 Terminal-Bench + 1 OSWorld VLM override = 6 evals
      expect(run.staged.manifest.tables.find((t) => t.table === 'evals')?.added).toBe(6)

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)
      expect(merged.applied).toBe(true)

      const compositesText = readFileSync(join(tmp, 'data/observations/composites.jsonl'), 'utf-8')
      expect(compositesText).toContain('"model_id":"openai/gpt-6.1-terra"')
      expect(compositesText).toContain('"model_id":"anthropic/fixture-frontier-x"')
      expect(compositesText).toContain('"value":168.4')

      const evalsText = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
      expect(evalsText).toContain('"elicitation_mode":"ttc_low"')
      expect(evalsText).toContain('"reasoning_effort":"low"')
      expect(evalsText).toContain('"elicitation_mode":"ttc_max"')
      expect(evalsText).toContain('"reasoning_effort":"max"')
      expect(evalsText).toContain('"source_type":"self_reported"')
      expect(evalsText).toContain('"harness_name":"NexAU-AHE"')
      expect(evalsText).toContain('"model_id":"alibaba-qwen/qwen2.5-vl-72b-instruct"')
      expect(evalsText).toContain('"obs_id":"obs-epoch-osworld-verified-v1-qwen2-5-vl-72b-instruct"')
      expect(evalsText).toContain('"observed_at":"2025-02-01"')
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass A and Pass B honor epoch-benchmarks model_version aliases for Pro-tier variants (R8 D2)', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-epoch-pro-'))
    cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
    for (const rel of [
      'data/observations/evals.jsonl',
      'data/observations/composites.jsonl',
      'data/observations/sources.jsonl',
      'data/audits/prisma-logs.jsonl'
    ]) {
      writeFileSync(join(tmp, rel), '', 'utf-8')
    }

    const fixtureZip = createZipBuffer({
      'benchmark_metadata.csv': [
        'benchmark,in_eci,source_file,score_column,scale,random_baseline,score_ceiling,release_date',
        'GPQA diamond,True,gpqa_diamond.csv,Best score (across scorers),1.0,0.25,1.0,2023-11-20',
        'SimpleBench,True,simplebench_external.csv,Score,1.0,0.2,1.0,2024-11-01'
      ].join('\n'),
      'epoch_capabilities_index/eci_scores.csv':
        'Model,Display name,eci,eci_ci_low,eci_ci_high,date,Organization,Country (of organization),Model accessibility,Accessibility group,model_versions\n',
      'model_metadata.csv': [
        'model_version,model_group,date,display_name,organization,country,accessibility,training_compute_flop',
        'gpt-5.6-sol_promax,GPT-5.6 Sol,2026-07-09,GPT-5.6 Sol Pro,OpenAI,US,API access,',
        'gpt-5.6-sol_proxhigh,GPT-5.6 Sol,2026-07-09,GPT-5.6 Sol Pro,OpenAI,US,API access,',
        'gpt-6-astra_promax,GPT-6 Astra,2026-09-03,GPT-6 Astra Pro,OpenAI,US,API access,',
        'gpt-6.2-astra_promax,GPT-6.2 Astra,2026-11-17,GPT-6.2 Astra Pro,OpenAI,US,API access,'
      ].join('\n'),
      'gpqa_diamond.csv': [
        'Model version,mean_score,Best score (across scorers),Release date,Organization,stderr,Started at',
        'gpt-5.6-sol_promax,0.92,0.92,2026-07-09,OpenAI,0.01,2026-07-15T10:00:00Z'
      ].join('\n'),
      'simplebench_external.csv': [
        'Model version,Score,Release date,Organization,Source',
        'gpt-5.6-sol_proxhigh,0.6604,2026-07-09,OpenAI,https://simple-bench.com/',
        'gpt-6-astra_promax,0.838,2026-09-03,OpenAI,https://simple-bench.com/',
        'gpt-6.2-astra_promax,0.7504,2026-11-17,OpenAI,https://simple-bench.com/'
      ].join('\n'),
      'epoch_capabilities_index/processed_data_for_eci.csv': [
        'model_id,benchmark_id,performance,benchmark,benchmark_release_date,model,model_version,Model,date,source',
        'm1,b1,0.6604,SimpleBench,2024-11-01,GPT-5.6 Sol,gpt-5.6-sol_proxhigh,GPT-5.6 Sol,2026-07-09,https://simple-bench.com/',
        'm2,b1,0.838,SimpleBench,2024-11-01,GPT-6 Astra,gpt-6-astra_promax,GPT-6 Astra,2026-09-03,https://simple-bench.com/',
        'm3,b1,0.7504,SimpleBench,2024-11-01,GPT-6.2 Astra,gpt-6.2-astra_promax,GPT-6.2 Astra,2026-11-17,https://simple-bench.com/'
      ].join('\n')
    })

    const srv = Bun.serve({
      port: 0,
      fetch() {
        return new Response(fixtureZip, { headers: { 'content-type': 'application/zip' } })
      }
    })

    try {
      const adapter = createEpochBenchmarksAdapter({ zipUrl: `http://127.0.0.1:${srv.port}/benchmark_data.zip` })
      const run = await runAdapter(adapter, {
        rootDir: tmp,
        runId: '20261227T122000Z_epoch-pro-fixture',
        nowFn: () => new Date('2026-12-27T12:20:00Z')
      })
      expect(run.status).toBe('completed')
      if (run.status !== 'completed') return

      const merged = mergeStagedRun(tmp, run.runId, { apply: true })
      expect(merged.ok).toBe(true)

      const rows = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as { obs_id: string; model_id: string })
      const byObs = new Map(rows.map((r) => [r.obs_id, r.model_id]))
      expect(byObs.get('obs-epoch-gpqa-diamond-diamond-gpt-5-6-sol-promax')).toBe('openai/gpt-5.6-sol-pro')
      expect(byObs.get('obs-epoch-simplebench-v1-gpt-5-6-sol-proxhigh')).toBe('openai/gpt-5.6-sol-pro')
      expect(byObs.get('obs-epoch-simplebench-v1-gpt-6-astra-promax')).toBe('openai/gpt-6-astra-pro')
      expect(byObs.get('obs-epoch-simplebench-v1-gpt-6-2-astra-promax')).toBe('openai/gpt-6.2-astra-pro')
    } finally {
      srv.stop(true)
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('live offline epoch-benchmarks replay yields 0 diffs and 0 conflicts (R8 D2)', async () => {
    if (!existsSync(join(REPO_ROOT, '.cache', 'raw'))) return
    const adapter = createEpochBenchmarksAdapter()
    const run = await runAdapter(adapter, {
      rootDir: REPO_ROOT,
      mode: 'offline',
      dryRun: true,
      runId: '20261227T122100Z_epoch-bench-r8-replay'
    })
    expect(run.status).toBe('completed')
    if (run.status !== 'completed') return
    expect(run.staged.manifest.status).toBe('ready')
    expect(run.staged.manifest.stagedFiles?.length ?? 0).toBe(0)
    for (const tbl of run.staged.manifest.tables) {
      expect(tbl.added).toBe(0)
      expect(tbl.updated).toBe(0)
      expect(tbl.conflicts).toBe(0)
      expect(tbl.schemaErrors).toBe(0)
    }
  }, 30_000)
})
