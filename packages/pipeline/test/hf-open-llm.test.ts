import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  createHfOpenLlmAdapter,
  normalizeHfOpenLlmScore,
  rankHfPrecision,
  resolveEvalDate
} from '../src/adapters/hf-open-llm.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const createFixtureWorkspace = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-research-hf-open-llm-'))
  cpSync(join(REPO_ROOT, 'data'), join(dir, 'data'), { recursive: true })
  // Strip already-merged hf-open-llm rows in the isolated copy so run1 exercises fresh ingestion
  const evalsPath = join(dir, 'data/observations/evals.jsonl')
  const keptEvals = readFileSync(evalsPath, 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0 && !l.includes('"eval-hf-open-llm-'))
  writeFileSync(evalsPath, `${keptEvals.join('\n')}\n`, 'utf-8')
  const sourcesPath = join(dir, 'data/observations/sources.jsonl')
  const keptSources = readFileSync(sourcesPath, 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0 && !l.includes('"src-hf-open-llm-'))
  writeFileSync(sourcesPath, `${keptSources.join('\n')}\n`, 'utf-8')
  return dir
}

describe('Wave 4B hf-open-llm adapter', () => {
  test('normalizes v2 raw [0,1] vs v1 [0,100] scores, ranks precisions, and clamps eval dates >= release_date', () => {
    expect(normalizeHfOpenLlmScore(0.466589, 'v2')).toBe(46.66)
    expect(normalizeHfOpenLlmScore(77.9957, 'v1')).toBe(78)
    expect(normalizeHfOpenLlmScore(-1, 'v2')).toBeNull()
    expect(normalizeHfOpenLlmScore(105, 'v1')).toBeNull()
    expect(rankHfPrecision('bfloat16')).toBeLessThan(rankHfPrecision('float16'))
    expect(rankHfPrecision('float16')).toBeLessThan(rankHfPrecision('4bit'))
    expect(resolveEvalDate('2023-01-01', '2024-05-01', '2026-12-25')).toBe('2024-05-01')
    expect(resolveEvalDate('2024-06-12', '2024-05-01', '2026-12-25')).toBe('2024-06-12')
  })

  test('ingests v2 raw & v1 scores cleanly, excludes flagged/merged v2 rows, maps GPQA to bench/gpqa-main, and replays with 0 diffs', async () => {
    const tmp = createFixtureWorkspace()
    try {
      const adapter = createHfOpenLlmAdapter({
        v2RowsOverride: [
          // Should be skipped (Flagged)
          {
            fullname: '01-ai/Yi-1.5-34B',
            Precision: 'bfloat16',
            Flagged: true,
            Merged: false,
            'Submission Date': '2024-06-12',
            'MMLU-PRO Raw': 0.99
          },
          // Lower precision duplicate
          {
            fullname: '01-ai/Yi-1.5-34B',
            Precision: '4bit',
            Flagged: false,
            Merged: false,
            'Submission Date': '2024-06-12',
            'IFEval Raw': 0.25,
            'GPQA Raw': 0.31
          },
          // Preferred bfloat16 row
          {
            fullname: '01-ai/Yi-1.5-34B',
            Precision: 'bfloat16',
            Flagged: false,
            Merged: false,
            'Submission Date': '2024-06-12',
            'IFEval Raw': 0.2841,
            'BBH Raw': 0.5976,
            'MATH Lvl 5 Raw': 0.1533,
            'GPQA Raw': 0.3658,
            'MUSR Raw': 0.4236,
            'MMLU-PRO Raw': 0.4666
          },
          // Unique MATH Level-5 model WITHOUT an EvalEval EEE mirror row (must still ingest!)
          {
            fullname: 'allenai/OLMo-7B',
            Precision: 'bfloat16',
            Flagged: false,
            Merged: false,
            'Submission Date': '2024-06-12',
            'MATH Lvl 5 Raw': 0.1533
          }
        ],
        v1RowsOverride: [
          {
            fullname: '01-ai/Yi-1.5-34B',
            Precision: 'bfloat16',
            Flagged: true, // archival v1 flag sentinel
            Merged: true,
            date: '2024-06-09T14:59:30Z',
            ARC: 65.78,
            HellaSwag: 84.12,
            MMLU: 78.0,
            TruthfulQA: 51.2,
            Winogrande: 81.4,
            GSM8K: 76.5
          }
        ]
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      expect(evalDiff?.schemaErrors.length ?? 0).toBe(0)
      const added = (evalDiff?.added ?? []) as Record<string, unknown>[]
      expect(added.length).toBeGreaterThanOrEqual(6)

      // Verify GPQA Raw mapped strictly to bench/gpqa-main (never gpqa-diamond)
      const gpqaObs = added.find((e) => e.benchmark_id === 'bench/gpqa-main')
      expect(gpqaObs?.score).toBe(36.58)
      expect(added.some((e) => e.benchmark_id === 'bench/gpqa-diamond')).toBe(false)
      // Verify bfloat16 won over 4bit (and EvalEval EEE hf-open-llm-v2 duplicates like ifeval were deduped)
      const musrObs = added.find((e) => e.benchmark_id === 'bench/musr')
      expect(musrObs?.score).toBe(42.36)
      // Verify EEE-mirrored MATH Level-5 duplicate (01-ai/yi-1.5-34b) is suppressed while unique model (allenai/olmo-7b) ingests
      expect(added.some((e) => e.model_id === '01-ai/yi-1.5-34b' && e.benchmark_id === 'bench/math-level-5')).toBe(
        false
      )
      const mathL5Obs = added.find((e) => e.model_id === 'allenai/olmo-7b' && e.benchmark_id === 'bench/math-level-5')
      expect(mathL5Obs?.score).toBe(15.33)
      // Verify v1 TruthfulQA ingested cleanly
      const tqaObs = added.find((e) => e.benchmark_id === 'bench/truthfulqa')
      expect(tqaObs?.score).toBe(51.2)

      // Merge into tmp/data and verify exact 0-diff replay
      const evalsPath = join(tmp, 'data/observations/evals.jsonl')
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')
      const srcDiff = run1.staged.tableDiffs.find((d) => d.table === 'sources')
      writeFileSync(
        sourcesPath,
        `${readFileSync(sourcesPath, 'utf-8').trimEnd()}\n${(srcDiff?.added ?? []).map((r) => JSON.stringify(r)).join('\n')}\n`,
        'utf-8'
      )
      writeFileSync(
        evalsPath,
        `${readFileSync(evalsPath, 'utf-8').trimEnd()}\n${added.map((r) => JSON.stringify(r)).join('\n')}\n`,
        'utf-8'
      )

      const run2 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline', dryRun: true })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      expect(run2.staged.tableDiffs.every((d) => d.added.length === 0 && d.updated.length === 0)).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
