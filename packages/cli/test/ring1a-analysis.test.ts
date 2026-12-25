import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  analyzeRing1a,
  chowStructuralBreakTest,
  computeProliferationLags,
  fDistributionSurvivalPValue,
  fitMultipleOls,
  fitSimpleOls,
  type ProliferationInputRow,
  quandtAndrewsSweep
} from '../src/ring1a-analysis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('@ai-research/cli P2.15 Ring 1A statistical analysis engine', () => {
  test('fitSimpleOls and fitMultipleOls recover exact synthetic linear models', () => {
    const xs = [0, 1, 2, 3, 4, 5]
    const ys = xs.map((x) => 10 + 2.5 * x)
    const simple = fitSimpleOls(xs, ys)
    expect(simple).not.toBeNull()
    expect(simple?.slope).toBeCloseTo(2.5, 8)
    expect(simple?.intercept).toBeCloseTo(10, 8)
    expect(simple?.r2).toBeCloseTo(1, 8)

    // y = 5 + 3*x1 - 2*x2 + small orthogonal noise
    const X = [
      [1, 1, 0],
      [1, 2, 1],
      [1, 3, 0],
      [1, 4, 2],
      [1, 5, 1],
      [1, 6, 3],
      [1, 7, 2]
    ]
    const y = [8.1, 8.9, 14.0, 13.1, 17.9, 17.1, 21.9]
    const mult = fitMultipleOls(X, y)
    expect(mult).not.toBeNull()
    expect(Math.abs((mult?.beta[0] ?? 0) - 5)).toBeLessThan(0.1)
    expect(Math.abs((mult?.beta[1] ?? 0) - 3)).toBeLessThan(0.1)
    expect(Math.abs((mult?.beta[2] ?? 0) + 2)).toBeLessThan(0.1)
    expect(mult?.r2 ?? 0).toBeGreaterThan(0.995)
    expect(mult?.pValues[1] ?? 1).toBeLessThan(0.001)
  })

  test('chowStructuralBreakTest detects sharp slope breaks and rejects smooth lines', () => {
    // Textbook F(2, 10) critical value at alpha = 0.05 is 4.1028
    expect(fDistributionSurvivalPValue(4.1028, 2, 10)).toBeCloseTo(0.05, 3)

    // Sharp kink at x = 2024.7: slope 5 -> slope 20
    const xs = [2023.2, 2023.5, 2023.9, 2024.2, 2024.5, 2024.7, 2025.0, 2025.4, 2025.8, 2026.2, 2026.7]
    const kinkedYs = xs.map((x) => (x < 2024.7 ? 120 + 5 * (x - 2023) : 128.5 + 20 * (x - 2024.7)))
    const brk = chowStructuralBreakTest(xs, kinkedYs, 2024.7)
    expect(brk).not.toBeNull()
    expect(brk?.pre.slope).toBeCloseTo(5, 4)
    expect(brk?.post.slope).toBeCloseTo(20, 4)
    expect(brk?.slopeRatio).toBeCloseTo(4, 3)
    expect(brk?.pValue ?? 1).toBeLessThan(1e-6)

    // Smooth single-slope line with zero break
    const smoothYs = xs.map((x, idx) => 120 + 10 * (x - 2023) + (idx % 2 === 0 ? 0.4 : -0.4))
    const noBrk = chowStructuralBreakTest(xs, smoothYs, 2024.7)
    expect(noBrk).not.toBeNull()
    expect(noBrk?.pValue ?? 0).toBeGreaterThan(0.25)

    // Quandt-Andrews sup-F sweep identifies exact kink index and bounds Bonferroni p-value
    const qa = quandtAndrewsSweep(
      xs,
      kinkedYs,
      xs.map((x) => `x=${x}`)
    )
    expect(qa).not.toBeNull()
    expect(qa?.peakBreak.splitX).toBeCloseTo(2024.7, 3)
    expect(qa?.bonferroniUpperBoundP ?? 1).toBeLessThan(1e-5)
    expect(qa?.nTested).toBe(xs.length - 5)
  })

  test('computeProliferationLags enforces strict total-parameter envelopes and excludes large MoEs from consumer GPUs', () => {
    const fixture: ProliferationInputRow[] = [
      {
        modelId: 'openai/o1',
        releaseDate: '2024-12-05',
        opennessLevel: 'L0_closed_api',
        licenseSpdx: 'Proprietary',
        paramsTotalB: null,
        paramsActiveB: null,
        eci: 141.0
      },
      {
        modelId: 'deepseek/deepseek-r1-may-2025',
        releaseDate: '2025-05-28',
        opennessLevel: 'L2_open_weights_permissive',
        licenseSpdx: 'MIT',
        paramsTotalB: 671,
        paramsActiveB: 37,
        eci: 140.8
      },
      {
        modelId: 'moonshot-ai/kimi-k3',
        releaseDate: '2026-07-16',
        opennessLevel: 'L1_open_weights_restricted',
        licenseSpdx: 'kimi-k3',
        paramsTotalB: 2800,
        paramsActiveB: 32,
        eci: 158.4
      },
      {
        modelId: 'alibaba-qwen/qwen3.5-35b-a3b',
        releaseDate: '2026-02-24',
        opennessLevel: 'L2_open_weights_permissive',
        licenseSpdx: 'Apache-2.0',
        paramsTotalB: 35,
        paramsActiveB: 3,
        eci: 142.1
      },
      {
        modelId: 'mistral-ai/mistral-5-nano-preview',
        releaseDate: '2026-12-17',
        opennessLevel: 'L2_open_weights_permissive',
        licenseSpdx: 'Apache-2.0',
        paramsTotalB: 95.2,
        paramsActiveB: 12,
        eci: 156.0
      }
    ]

    const lags = computeProliferationLags(fixture, [140, 155])
    const r140 = lags[0]
    expect(r140?.openAnyModelId).toBe('deepseek/deepseek-r1-may-2025')
    // 671B total / 37B active MoE MUST NOT qualify as 24GB GPU or 128GB prosumer local hardware
    expect(r140?.consumer24GbModelId).toBe('alibaba-qwen/qwen3.5-35b-a3b')
    expect(r140?.prosumer128GbModelId).toBe('alibaba-qwen/qwen3.5-35b-a3b')
    expect(r140?.lag1AnyMonths).toBeCloseTo(5.7, 1)
    expect(r140?.lag2Consumer24GbMonths).toBeCloseTo(8.9, 1)

    const r155 = lags[1]
    // 2800B total / 32B active MoE MUST NOT qualify as consumer or prosumer local hardware
    expect(r155?.openAnyModelId).toBe('moonshot-ai/kimi-k3')
    expect(r155?.openPermissiveModelId).toBe('mistral-ai/mistral-5-nano-preview')
    expect(r155?.consumer24GbModelId).toBeNull()
    expect(r155?.prosumer128GbModelId).toBe('mistral-ai/mistral-5-nano-preview')
  })

  test('analyzeRing1a executes cleanly against compiled dist/ai-research.sqlite', () => {
    const dbPath = join(REPO_ROOT, 'dist', 'ai-research.sqlite')
    if (!existsSync(dbPath)) return
    const report = analyzeRing1a(dbPath)
    expect(report.datasetTotals.modelsTotal).toBeGreaterThanOrEqual(1199)
    expect(report.epochDiscontinuities.eciFrontierBreakAtO1).not.toBeNull()
    expect(report.epochDiscontinuities.eciFrontierBreakAtO1?.slopeRatio ?? 0).toBeGreaterThan(2)
    expect(report.epochDiscontinuities.eciFrontierDurbinWatson).not.toBeNull()
    expect(report.epochDiscontinuities.eciFrontierQuandtAndrews).not.toBeNull()
    expect(report.epochDiscontinuities.eciFrontierQuandtAndrews?.bonferroniUpperBoundP ?? 1).toBeLessThan(0.001)
    expect(report.epochDiscontinuities.eciQuarterlyClosedQuandtAndrews).not.toBeNull()
    expect(report.epochDiscontinuities.metrHorizons.length).toBe(4)
    expect(report.epochDiscontinuities.metrHorizonsPost2022.length).toBe(4)
    expect(report.fourFactorGrowth.matchedEciComputeN).toBeGreaterThanOrEqual(54)
    // Verify per-model compute_agg prevents multi-row compute fan-out on ECI disclosure counts
    const totalEciCounted = report.fourFactorGrowth.eciFlopDisclosureByYear.reduce((s, r) => s + r.nEci, 0)
    expect(totalEciCounted).toBe(291)
    expect(report.fourFactorGrowth.olsFlopsTokensYear?.fit?.n ?? 0).toBeGreaterThanOrEqual(35)
    expect(report.fourFactorGrowth.costForConstantCapabilityMajorCloud.length).toBeGreaterThanOrEqual(3)
    expect(report.benchmarkSaturation.eraStratifiedMedians.length).toBe(3)
    expect(report.benchmarkSaturation.saturatedReached90.some((s) => s.benchmarkId === 'bench/swe-bench-pro')).toBe(
      false
    )
    expect(report.benchmarkSaturation.hardestActiveHoldouts.some((h) => h.benchmarkId === 'bench/tau-bench')).toBe(true)
    expect(report.benchmarkSaturation.hardestActiveHoldouts.some((h) => h.benchmarkId === 'bench/rsi-bench')).toBe(true)
    expect(report.proliferationLag.thresholds.length).toBe(10)
    expect(report.biologicalBaseline.inferenceEnergyProxy.nRuns).toBeGreaterThanOrEqual(150)
    expect(report.academicVsIndustry.annualShares.length).toBeGreaterThanOrEqual(10)
  })
})
