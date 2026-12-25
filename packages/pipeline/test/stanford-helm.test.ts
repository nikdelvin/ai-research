import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createStanfordHelmAdapter, parseHelmScorePct } from '../src/adapters/stanford-helm.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const createFixtureWorkspace = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-research-helm-'))
  cpSync(join(REPO_ROOT, 'data'), join(dir, 'data'), { recursive: true })
  // Strip already-merged stanford-helm rows & keep EEE helm-capabilities/lite rows to verify dedupe
  const evalsPath = join(dir, 'data/observations/evals.jsonl')
  const keptEvals = readFileSync(evalsPath, 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0 && !l.includes('"eval-helm-'))
  writeFileSync(evalsPath, `${keptEvals.join('\n')}\n`, 'utf-8')
  const sourcesPath = join(dir, 'data/observations/sources.jsonl')
  const keptSources = readFileSync(sourcesPath, 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0 && !l.includes('"src-stanford-helm-'))
  writeFileSync(sourcesPath, `${keptSources.join('\n')}\n`, 'utf-8')
  return dir
}

describe('Wave 4C stanford-helm adapter', () => {
  test('parseHelmScorePct normalizes [0,1] scores to [0,100] and rejects invalid bounds', () => {
    expect(parseHelmScorePct(0.67505)).toBe(67.51)
    expect(parseHelmScorePct(0.16999)).toBe(17)
    expect(parseHelmScorePct(null)).toBeNull()
    expect(parseHelmScorePct(-0.2)).toBeNull()
  })

  test('ingests Capabilities & Lite core scenarios, maps GPQA strictly to gpqa-main, handles extended thinking, and replays with 0 diffs', async () => {
    const tmp = createFixtureWorkspace()
    try {
      const adapter = createStanfordHelmAdapter({
        capabilitiesTablesOverride: [
          {
            title: 'Accuracy',
            header: [
              { value: 'Model' },
              { value: 'Mean score' },
              { value: 'MMLU-Pro - COT correct' },
              { value: 'GPQA - COT correct' },
              { value: 'IFEval - IFEval Strict Acc' },
              { value: 'WildBench - WB Score' },
              { value: 'Omni-MATH - Acc' }
            ],
            rows: [
              [
                { value: 'Claude 4 Sonnet (20250514)' },
                { value: 0.72 },
                { value: 0.812 },
                { value: 0.654 },
                { value: 0.891 },
                { value: 0.78 },
                { value: 0.45 }
              ],
              [
                { value: 'Claude 4 Sonnet (20250514, extended thinking)' },
                { value: 0.79 },
                { value: 0.845 },
                { value: 0.742 },
                { value: 0.901 },
                { value: 0.81 },
                { value: 0.62 }
              ],
              [
                { value: 'Unmapped Unknown Model X' },
                { value: 0.5 },
                { value: 0.5 },
                { value: 0.5 },
                { value: 0.5 },
                { value: 0.5 },
                { value: 0.5 }
              ]
            ]
          }
        ],
        liteTablesOverride: [
          {
            title: 'Accuracy',
            header: [
              { value: 'Model/adapter' },
              { value: 'Mean win rate' },
              { value: 'MMLU - EM' },
              { value: 'MATH - Equivalent (CoT)' },
              { value: 'GSM8K - EM' },
              { value: 'LegalBench - EM' },
              { value: 'MedQA - EM' },
              { value: 'WMT 2014 - BLEU-4' }
            ],
            rows: [
              [
                { value: 'Phi-3 (14B)' },
                { value: 0.51 },
                { value: 0.675 },
                { value: 0.611 },
                { value: 0.878 },
                { value: 0.593 },
                { value: 0.696 },
                { value: 0.17 }
              ]
            ]
          }
        ]
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      const added = (evalDiff?.added ?? []) as Record<string, unknown>[]
      expect(evalDiff?.schemaErrors.length ?? 0).toBe(0)
      // Standard rows already covered by obs-eee-helm-capabilities-* / obs-eee-helm-lite-* are cleanly deduped,
      // while extended-thinking variants and newly covered HELM scenarios (GPQA Main, WildBench, Omni-MATH, LegalBench, MedQA, WMT14 5-pair) emit cleanly
      expect(added.length).toBeGreaterThanOrEqual(11)
      expect(added.some((e) => e.benchmark_id === 'bench/gpqa-main' && e.elicitation_mode === 'cot')).toBe(true)
      expect(added.some((e) => e.benchmark_id === 'bench/gpqa-main' && e.elicitation_mode === 'ttc_high')).toBe(true)
      expect(added.some((e) => e.benchmark_id === 'bench/gpqa-diamond')).toBe(false)
      expect(added.some((e) => e.benchmark_id === 'bench/wmt14-en-de')).toBe(false)
      expect(added.some((e) => e.benchmark_id === 'bench/wmt14-5pair-en' && e.score === 17)).toBe(true)
      // Ensure zero overlap with existing obs-eee-helm-capabilities- / obs-eee-helm-lite- rows
      const eeeCheck = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
      if (eeeCheck.includes('"obs-eee-helm-lite-mmlu-') && eeeCheck.includes('"microsoft/phi-3-medium-14b"')) {
        expect(added.some((e) => e.model_id === 'microsoft/phi-3-medium-14b' && e.benchmark_id === 'bench/mmlu')).toBe(
          false
        )
      }

      // Apply into tmp/data and verify 0-diff replay
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')
      const evalsPath = join(tmp, 'data/observations/evals.jsonl')
      const aliasesPath = join(tmp, 'data/registries/aliases.yaml')
      const srcDiff = run1.staged.tableDiffs.find((d) => d.table === 'sources')
      const aliasDiff = run1.staged.tableDiffs.find((d) => d.table === 'aliases')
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
      const aliasYamlAdd = (aliasDiff?.added ?? [])
        .map((a) => {
          const r = a as Record<string, unknown>
          return `- canonical_id: "${String(r.canonical_id)}"\n  entity_type: ${String(r.entity_type)}\n  provider_id: ${String(r.provider_id)}\n  external_id: ${JSON.stringify(String(r.external_id))}\n`
        })
        .join('\n')
      writeFileSync(aliasesPath, `${readFileSync(aliasesPath, 'utf-8').trimEnd()}\n${aliasYamlAdd}`, 'utf-8')

      const run2 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline', dryRun: true })
      expect(run2.status).toBe('completed')
      if (run2.status !== 'completed') return
      expect(run2.staged.tableDiffs.every((d) => d.added.length === 0 && d.updated.length === 0)).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
