import { describe, expect, test } from 'bun:test'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createPaperEvalsAdapter, extractOpenCardTrainingTokensT } from '../src/adapters/paper-evals.ts'
import { runAdapter } from '../src/index.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const createFixtureWorkspace = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-research-paper-evals-'))
  cpSync(join(REPO_ROOT, 'data'), join(dir, 'data'), { recursive: true })
  // Strip already-merged paper-evals rows in the isolated copy so run1 exercises fresh ingestion
  const evalsPath = join(dir, 'data/observations/evals.jsonl')
  const keptEvals = readFileSync(evalsPath, 'utf-8')
    .split('\n')
    .filter((l) => l.trim().length > 0 && !l.includes('"eval-paper-'))
  writeFileSync(evalsPath, `${keptEvals.join('\n')}\n`, 'utf-8')
  return dir
}

describe('Wave 4D paper-evals & open-card token mining adapter', () => {
  test('extractOpenCardTrainingTokensT extracts genuine training token counts and rejects model-name false positives', () => {
    expect(
      extractOpenCardTrainingTokensT('We pre-train both models on more than **32T** diverse and high-quality tokens.')
    ).toBe(32)
    expect(extractOpenCardTrainingTokensT('| **Training data** | 9.8T tokens |')).toBe(9.8)
    expect(extractOpenCardTrainingTokensT('MiMo-V2.5 is trained on a total of ~48T tokens.')).toBe(48)
    expect(
      extractOpenCardTrainingTokensT('Model is pretrained on approximately **12.5 trillion tokens** spanning web docs.')
    ).toBe(12.5)
    expect(
      extractOpenCardTrainingTokensT('Although trained with only 12T tokens, Seed-OSS achieves strong results.')
    ).toBe(12)
    // Reject false positives (model name "Ling-1T" or parameter counts)
    expect(extractOpenCardTrainingTokensT('Ling-1T is a 1T parameter sparse MoE model.')).toBeNull()
  })

  test('emits self_reported Tier-1 & domain-anchor evals with valid primary source_ids and replays with 0 diffs', async () => {
    const tmp = createFixtureWorkspace()
    try {
      const adapter = createPaperEvalsAdapter({
        curatedEvals: [
          {
            modelId: 'google-deepmind/transformer-2017',
            benchmarkId: 'bench/wmt14-en-de',
            benchmarkVersion: 'wmt14-en-de-newstest2014',
            score: 28.4,
            elicitationMode: 'zero_shot',
            harnessName: 'primary-paper-vaswani-2017'
          },
          {
            modelId: 'google-deepmind/alphafold-2',
            benchmarkId: 'bench/casp14-gdt',
            benchmarkVersion: 'casp14-median-gdt-ts',
            score: 92.4,
            elicitationMode: 'zero_shot',
            harnessName: 'primary-paper-jumper-2021'
          }
        ],
        enableOpenCardTokenMining: false
      })

      const run1 = await runAdapter(adapter, { rootDir: tmp, mode: 'offline' })
      expect(run1.status).toBe('completed')
      if (run1.status !== 'completed') return
      expect(run1.staged.manifest.status).toBe('ready')

      const evalDiff = run1.staged.tableDiffs.find((d) => d.table === 'evals')
      expect(evalDiff?.schemaErrors.length ?? 0).toBe(0)
      const added = (evalDiff?.added ?? []) as Record<string, unknown>[]
      expect(added.length).toBe(2)
      expect(added.every((e) => e.source_type === 'self_reported')).toBe(true)

      const evalsPath = join(tmp, 'data/observations/evals.jsonl')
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
