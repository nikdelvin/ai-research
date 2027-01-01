import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LENSES } from '../src/config/lenses.ts'
import { buildLineageData } from '../src/data/builders/lineage.ts'
import {
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { computeModelEvalDiff, unpackEdges, unpackLineageModels } from '../src/features/lineage/diff-engine.ts'

describe('apps/playground P12.03 Lens 2 (/lens/02-lineage)', () => {
  test('LENSES[1] is flipped live with v_model_lineage primary view', () => {
    const second = LENSES[1]
    expect(second?.slug).toBe('02-lineage')
    expect(second?.status).toBe('live')
    expect(second?.primaryViews[0]).toBe('v_model_lineage')
    expect(LENSES.length).toBe(15)
  })

  test('buildLineageData matches live SQLite corpus, DAG invariants, and disclosure metrics', () => {
    const data = buildLineageData()
    const m = data.meta

    expect(m.totalModels).toBe(1199)
    expect(m.tier1Count).toBe(22)
    expect(m.tier2Count).toBe(1177)
    expect(m.cohortCount).toBe(431)
    expect(m.familyCount).toBe(126)
    expect(m.archLineageCount).toBe(12)
    expect(m.familyLinkedCount).toBe(804)
    expect(m.explicitEdgeCount).toBe(131)
    expect(m.dagNodeCount).toBe(196)
    expect(m.dagRootCount).toBe(65)
    expect(m.dagMaxDepth).toBe(9)
    expect(m.dagCycleCount).toBe(0)
    expect(m.brokenParentFkCount).toBe(0)
    expect(m.crossOrgEdgeCount).toBe(64)
    expect(m.crossFamilyEdgeCount).toBe(67)
    expect(m.dateInversionCount).toBe(3)
    expect(m.effectiveContextPopulatedCount).toBe(0)
    expect(m.rulerObsCount).toBe(0)
    expect(m.fictionLiveBenchModels).toBe(50)
    expect(m.openCardCount).toBe(252)
    expect(m.digestCardCount).toBe(947)
    expect(m.moeDualParamCount).toBe(150)
    expect(m.moeAvgActivePct).toBe(7.66)
    expect(m.nominalContextPopulatedCount).toBe(747)
    expect(m.ctx1mPlusCount).toBe(184)
    expect(m.maxNominalContext).toBe(5_000_000)
    expect(m.maxParamsTotalB).toBe(3000)
    expect(m.strictHarnessCount).toBe(516)
    expect(m.strictEvalTupleCount).toBe(7684)
    expect(m.cohortEvalCount).toBe(8200)
    expect(m.totalEvalCount).toBe(9162)

    const opennessSum = m.opennessCounts.L0 + m.opennessCounts.L1 + m.opennessCounts.L2 + m.opennessCounts.L4
    expect(opennessSum).toBe(1199)
    expect(m.opennessCounts).toEqual({ L0: 658, L1: 209, L2: 328, L4: 4 })

    const srcKindSum = Object.values(m.srcKindCounts).reduce((a, b) => a + b, 0)
    expect(srcKindSum).toBe(1199)

    const e4 = data.eraArchRollups[4]
    expect(e4?.n).toBe(484)
    expect(e4?.moe).toBe(147)
    expect(e4?.dense).toBe(80)
    expect(e4?.undisclosed).toBe(221)
    expect(e4?.hasParams).toBe(227)

    const models = unpackLineageModels(data)
    const edges = unpackEdges(data, models)
    expect(models.length).toBe(431)
    expect(edges.length).toBe(131)
    expect(edges.filter((e) => e.isDateInversion).length).toBe(3)
    expect(edges.filter((e) => e.isCrossOrg).length).toBe(64)
    expect(edges.filter((e) => e.isCrossFamily).length).toBe(67)
    expect(data.presets.length).toBe(6)
    expect(data.moeSparsityPoints.length).toBe(150)
  })

  test('computeModelEvalDiff enforces strict 6-key vs 4-key parity and source filtering', () => {
    const data = buildLineageData()
    const idx = (id: string): number => data.models.findIndex((row) => row[0] === id)

    const gpt4oClaudeStrictAll = computeModelEvalDiff(
      data,
      idx('openai/gpt-4o-2024-05'),
      idx('anthropic/claude-3.5-sonnet-2024-06'),
      {
        match: 'strict',
        independentOnly: false
      }
    )
    const gpt4oClaudeStrictInd = computeModelEvalDiff(
      data,
      idx('openai/gpt-4o-2024-05'),
      idx('anthropic/claude-3.5-sonnet-2024-06'),
      {
        match: 'strict',
        independentOnly: true
      }
    )
    expect(gpt4oClaudeStrictAll.matched.length).toBe(48)
    expect(gpt4oClaudeStrictInd.matched.length).toBe(40)
    expect(gpt4oClaudeStrictInd.skippedReproducedCount).toBe(7)
    expect(gpt4oClaudeStrictInd.skippedSelfReportedCount).toBe(1)
    expect(gpt4oClaudeStrictInd.matched.every((r) => r.sourceType === 'independent' && !r.effortMismatch)).toBe(true)

    const dsStrict = computeModelEvalDiff(data, idx('deepseek/deepseek-v3'), idx('deepseek/deepseek-r1'), {
      match: 'strict',
      independentOnly: true
    })
    expect(dsStrict.matched.length).toBe(29)

    const o3SonnetStrictAll = computeModelEvalDiff(data, idx('openai/o3'), idx('anthropic/claude-4-sonnet'), {
      match: 'strict',
      independentOnly: false
    })
    const o3SonnetStrictInd = computeModelEvalDiff(data, idx('openai/o3'), idx('anthropic/claude-4-sonnet'), {
      match: 'strict',
      independentOnly: true
    })
    const o3SonnetH4All = computeModelEvalDiff(data, idx('openai/o3'), idx('anthropic/claude-4-sonnet'), {
      match: 'harness',
      independentOnly: false
    })
    expect(o3SonnetStrictAll.matched.length).toBe(28)
    expect(o3SonnetStrictInd.matched.length).toBe(27)
    expect(o3SonnetH4All.matched.length).toBe(38)
    expect(o3SonnetH4All.effortMismatchCount).toBeGreaterThan(0)
    expect(o3SonnetStrictAll.matched.every((r) => r.elicitationA === r.elicitationB && r.effortA === r.effortB)).toBe(
      true
    )

    const gemOpusStrictAll = computeModelEvalDiff(
      data,
      idx('google-deepmind/gemini-3.1-pro'),
      idx('anthropic/claude-opus-4.6'),
      {
        match: 'strict',
        independentOnly: false
      }
    )
    const gemOpusH4All = computeModelEvalDiff(
      data,
      idx('google-deepmind/gemini-3.1-pro'),
      idx('anthropic/claude-opus-4.6'),
      {
        match: 'harness',
        independentOnly: false
      }
    )
    expect(gemOpusStrictAll.matched.length).toBe(20)
    expect(gemOpusH4All.matched.length).toBe(42)

    const llamaQwenStrictAll = computeModelEvalDiff(
      data,
      idx('meta-ai/llama-3.1-405b'),
      idx('alibaba-qwen/qwen-2.5-72b'),
      {
        match: 'strict',
        independentOnly: false
      }
    )
    const llamaQwenStrictInd = computeModelEvalDiff(
      data,
      idx('meta-ai/llama-3.1-405b'),
      idx('alibaba-qwen/qwen-2.5-72b'),
      {
        match: 'strict',
        independentOnly: true
      }
    )
    expect(llamaQwenStrictAll.matched.length).toBe(32)
    expect(llamaQwenStrictInd.matched.length).toBe(26)

    const ds4Gpt6Strict = computeModelEvalDiff(
      data,
      idx('deepseek/deepseek-v4.1-flash-1017'),
      idx('openai/gpt-6.3-astra'),
      {
        match: 'strict',
        independentOnly: true
      }
    )
    const ds4Gpt6H4 = computeModelEvalDiff(
      data,
      idx('deepseek/deepseek-v4.1-flash-1017'),
      idx('openai/gpt-6.3-astra'),
      {
        match: 'harness',
        independentOnly: true
      }
    )
    expect(ds4Gpt6Strict.matched.length).toBe(17)
    expect(ds4Gpt6H4.matched.length).toBe(16)
  })

  test('lineage.json serializes under 256,000 B and db-builder/DESIGN_SYSTEM remain untouched', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1203-test-'))
    try {
      const data = buildLineageData()
      const entry = writeGeneratedSlice(tmpDir, 'lineage.json', data)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'lineage.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'lineage.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
