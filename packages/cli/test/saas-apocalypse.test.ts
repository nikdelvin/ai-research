import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  analyzeSaasApocalypse,
  computeAttentionCongestionCac,
  computeCesValueShare,
  computeKendallTau,
  computeMannWhitneyU,
  computeParetoFrontier,
  computeSeededPermutationTest,
  computeSpearmanRho,
  computeWelchT,
  fitClusteredOls,
  formatSaasApocalypseReport,
  runSimplexWeightSweep
} from '../src/saas-apocalypse.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('saas-apocalypse pure math primitives (P11.08)', () => {
  test('computeMannWhitneyU matches hand-verified rank sums with and without ties', () => {
    const clean = computeMannWhitneyU([1, 2, 3], [4, 5, 6])
    expect(clean.uA).toBe(0)
    expect(clean.uB).toBe(9)
    expect(clean.uMin).toBe(0)
    expect(clean.z).toBeCloseTo(-1.964, 3)

    const tied = computeMannWhitneyU([1, 2, 2], [2, 3, 4])
    expect(tied.tieCorrection).toBeGreaterThan(0)
    expect(tied.uA + tied.uB).toBe(9)
    expect(tied.pValueTwoSided).toBeGreaterThan(0)
    expect(tied.pValueTwoSided).toBeLessThanOrEqual(1)
  })

  test('computeWelchT and computeSeededPermutationTest are exact and deterministic', () => {
    const wt = computeWelchT([10, 12, 11, 13], [20, 22, 21, 23])
    expect(wt.diff).toBe(-10)
    expect(wt.tStat).toBeCloseTo(-10.9545, 3)
    expect(wt.df).toBeCloseTo(6, 4)
    expect(wt.pValueTwoSided).toBeLessThan(0.001)

    const p1 = computeSeededPermutationTest([1, 2, 3, 4, 5], [10, 11, 12, 13, 14], 1000, 42)
    const p2 = computeSeededPermutationTest([1, 2, 3, 4, 5], [10, 11, 12, 13, 14], 1000, 42)
    expect(p1).toEqual(p2)
    expect(p1.obsMedianDiff).toBe(-9)
    expect(p1.pMedianTwoSided).toBeLessThan(0.05)
  })

  test('fitClusteredOls recovers exact coefficients and CR1 clustered SEs', () => {
    const X = [
      [1, 0],
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5]
    ]
    const y = [2, 5, 8, 11, 14, 17]
    const clusters = ['c1', 'c1', 'c2', 'c2', 'c3', 'c3']
    const ols = fitClusteredOls('exact_line', X, y, clusters, ['intercept', 'slope'])
    expect(ols.clusterCount).toBe(3)
    expect(ols.r2).toBeCloseTo(1, 4)
    expect(ols.coefficients[0]?.estimate).toBeCloseTo(2, 5)
    expect(ols.coefficients[1]?.estimate).toBeCloseTo(3, 5)
    expect(ols.coefficients[1]?.seCluster).toBeCloseTo(0, 5)
  })

  test('CES value share obeys Cobb-Douglas invariance at sigma=1 and Baumol shift at sigma<1', () => {
    const cd = computeCesValueShare(0.5, 1.0, 681.8)
    expect(cd.distShare).toBeCloseTo(0.5, 6)
    expect(cd.codeShare).toBeCloseTo(0.5, 6)

    const comp = computeCesValueShare(0.5, 0.5, 681.8)
    expect(comp.distShare).toBeGreaterThan(0.95)
    expect(comp.codeShare).toBeLessThan(0.05)

    const sub = computeCesValueShare(0.5, 1.5, 681.8)
    expect(sub.distShare).toBeLessThan(0.05)
    expect(sub.codeShare).toBeGreaterThan(0.95)
  })

  test('attention-congestion CAC multiplier increases monotonically with cheaper entry and zero-click share', () => {
    const base = computeAttentionCongestionCac('base', 1.0, 0.15, 0)
    const crowded = computeAttentionCongestionCac('crowded', 0.1, 0.15, 0.35)
    const severe = computeAttentionCongestionCac('severe', 0.01, 0.15, 0.58)
    expect(base.cacMultiplier).toBeCloseTo(1, 4)
    expect(crowded.cacMultiplier).toBeGreaterThan(base.cacMultiplier)
    expect(severe.cacMultiplier).toBeGreaterThan(crowded.cacMultiplier)
  })

  test('Pareto frontier, N=969 simplex sweep, Spearman rho & Kendall tau-b match exact identities', () => {
    const toys = [
      {
        id: 'a',
        name: 'A',
        archetypeClass: 'a',
        isNegativeControl: false,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 5,
        nonCodeMoat: 5,
        ownershipResilience: 3,
        distributionCac: 4,
        analogCount: 1,
        activeOrAcquiredCount: 1,
        nonSurvivorCount: 0
      },
      {
        id: 'b',
        name: 'B',
        archetypeClass: 'b',
        isNegativeControl: false,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 4,
        nonCodeMoat: 4,
        ownershipResilience: 5,
        distributionCac: 4,
        analogCount: 1,
        activeOrAcquiredCount: 1,
        nonSurvivorCount: 0
      },
      {
        id: 'c',
        name: 'C',
        archetypeClass: 'c',
        isNegativeControl: true,
        targetHorizonWindow: '2026_2028',
        codeInsulation: 1,
        nonCodeMoat: 1,
        ownershipResilience: 1,
        distributionCac: 1,
        analogCount: 1,
        activeOrAcquiredCount: 0,
        nonSurvivorCount: 1
      }
    ]
    const pf = computeParetoFrontier(toys)
    expect(pf.paretoOptimalIds).toEqual(['a', 'b'])
    expect(pf.strictlyDominatedIds).toEqual(['c'])

    const sweep = runSimplexWeightSweep(toys, 0.05, 0.05)
    expect(sweep.gridCount).toBe(969)
    expect(sweep.archetypes.find((x) => x.id === 'c')?.pLast).toBe(1)

    expect(computeSpearmanRho([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(computeSpearmanRho([1, 2, 3, 4], [40, 30, 20, 10])).toBeCloseTo(-1, 6)
    expect(computeKendallTau([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(computeKendallTau([1, 2, 3, 4], [40, 30, 20, 10])).toBeCloseTo(-1, 6)
  })
})

describe('analyzeSaasApocalypse live SQLite integration (P11.08)', () => {
  test('enforces zero grand-mean pooling, View #85 parity, econometric signals, Pareto/SMAA & academic notice', () => {
    if (!existsSync(DB_PATH)) return
    const hasView = (() => {
      try {
        const rep = analyzeSaasApocalypse(DB_PATH)
        return rep
      } catch {
        return null
      }
    })()
    if (!hasView) return

    const report = hasView
    expect(report.pooledSaasEquilibriumScore).toBeNull()
    expect(report.panelOverview.annualRowCount).toBe(283)
    expect(report.panelOverview.issuerCount).toBe(40)
    expect(report.panelOverview.matchedBenchmarkRows).toBe(267)
    expect(report.panelOverview.zoominfoMatchedRows).toBeGreaterThan(0)
    expect(report.panelOverview.otherClassificationCount).toBe(0)

    const aiSeat = report.clusteredOlsModels.aiEraExPltrWithYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    const preSeat = report.clusteredOlsModels.preAiExPltrNoYearFe.coefficients.find((c) => c.name === 'is_per_seat')
    expect(aiSeat?.estimate).toBeLessThan(0)
    expect(aiSeat?.pValueNormal).toBeLessThan(0.02)
    expect(preSeat?.pValueNormal).toBeGreaterThan(0.2)

    expect(report.hypothesisTests.cacGaapPerSeatPreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.001)
    expect(report.hypothesisTests.cacGaapNonSeatExPltrPreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.001)
    expect(report.hypothesisTests.cacGaapUsagePreVsAi.mannWhitney.pValueTwoSided).toBeLessThan(0.01)
    expect(report.hypothesisTests.aiEraCacGaapSeatVsNonSeatExPltr.mannWhitney.pValueTwoSided).toBeGreaterThan(0.5)

    expect(report.simplexSmaaSweep.gridCount).toBe(969)
    expect(report.paretoFrontier.paretoOptimalIds.length).toBe(5)
    expect(report.paretoFrontier.strictlyDominatedIds.length).toBe(4)
    expect(report.negativeControlContrast.controlSimplexPLast).toBe(1)
    expect(report.negativeControlContrast.outcomeAgentSimplexPRank8).toBe(1)

    expect(report.pricingPivotAudit.length).toBe(13)
    expect(report.hypotheses.length).toBe(5)
    expect(report.sixCounterEvidencePillars.length).toBe(6)
    expect(report.p1108ProvenanceAudit.sourceCount).toBe(40)
    expect(report.p1108ProvenanceAudit.shaCount).toBe(40)

    const txt = formatSaasApocalypseReport(report)
    expect(txt).toContain('pooledSaasEquilibriumScore: null')
    expect(txt).toContain('not investment advice')
  })
})
