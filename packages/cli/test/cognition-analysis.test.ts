import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import {
  analyzeCognition,
  computeLeaveOneOutSpearman,
  exactPermutationSpearmanPolarity,
  formatCognitionReport,
  kendallTauB,
  spearmanRho
} from '../src/cognition-analysis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('P8.05 cognition-analysis pure statistical helpers', () => {
  test('spearmanRho and kendallTauB handle ties accurately', () => {
    expect(spearmanRho([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(spearmanRho([1, 2, 3, 4], [40, 30, 20, 10])).toBeCloseTo(-1, 6)
    expect(kendallTauB([1, 2, 3, 4], [10, 20, 30, 40])).toBeCloseTo(1, 6)
    expect(kendallTauB([1, 2, 2, 3], [1, 1, 2, 3])).toBeGreaterThan(0.5)
  })

  test('exactPermutationSpearmanPolarity enumerates exact 6/3/3 multinomial partitions', () => {
    const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    const ys = [-1, -1, -1, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    const res = exactPermutationSpearmanPolarity(xs, ys)
    expect(res.totalPerms).toBe(18_480)
    expect(res.geCount).toBe(1)
    expect(res.oneSidedP).toBeCloseTo(1 / 18_480, 5)
    expect(res.twoSidedP).toBeCloseTo(2 / 18_480, 5)
  })

  test('computeLeaveOneOutSpearman bounds jackknife cleanly', () => {
    const loo = computeLeaveOneOutSpearman(['a', 'b', 'c', 'd', 'e'], [1, 2, 3, 4, 5], [1, 2, 4, 3, 5])
    expect(loo.entries.length).toBe(5)
    expect(loo.maxRho).toBeCloseTo(1, 4)
    expect(loo.minRho).toBeLessThan(loo.maxRho)
  })
})

describe('P8.05 analyzeCognition live SQLite report', () => {
  test('computes anti-pooled H1-H5 coupling, exact permutation, OLS reconciliation, watts penalty, and 32/32 provenance', () => {
    const report = analyzeCognition(DB_PATH)
    expect(report.pooledInverseMoravecScore).toBeNull()
    expect(report.panel.length).toBe(12)

    const clsCounts = Object.fromEntries(
      report.evolutionaryRecency.classBreakdown.map((c) => [c.evolutionaryClass, c.count])
    )
    expect(clsCounts).toEqual({
      embodied_closed_loop: 6,
      sensory_feedforward: 2,
      symbolic_cultural: 4
    })

    expect(report.evolutionaryRecency.spearmanMid).toBeCloseTo(0.7866, 3)
    expect(report.evolutionaryRecency.exactPermutation.totalPerms).toBe(18_480)
    expect(report.evolutionaryRecency.exactPermutation.oneSidedP).toBeCloseTo(0.002219, 5)
    expect(report.evolutionaryRecency.exactPermutation.twoSidedP).toBeCloseTo(0.004275, 5)
    expect(report.evolutionaryRecency.leaveOneOut.minRho).toBeCloseTo(0.7253, 3)
    expect(report.evolutionaryRecency.leaveOneOut.maxRho).toBeCloseTo(0.8663, 3)

    expect(report.evolutionaryRecency.ols1FactorOnset?.r2).toBeCloseTo(0.7931, 3)
    expect(report.evolutionaryRecency.ols2FactorOnsetAndPhysical?.r2).toBeCloseTo(0.9369, 3)
    expect(report.evolutionaryRecency.ols2FactorStrictMotorSensitivity?.r2).toBeCloseTo(0.8623, 3)
    expect(report.evolutionaryRecency.ols3FactorCollinearityCheck?.pValues[2]).toBeGreaterThan(0.5)

    // Power-cost sign disambiguation & QWERTY distinction
    expect(report.bandwidthAtlas.powerWattsRow.obsId).toBe('bw-conscious-power-watts')
    expect(report.bandwidthAtlas.powerWattsRow.siliconOverHumanPowerPenaltyX).toBe(70)
    expect(report.bandwidthAtlas.powerWattsRow.humanOverAiEfficiency).toBeCloseTo(0.0143, 4)
    expect(report.bandwidthAtlas.powerWattsRow.interpretation).toBe('power_cost_penalty_not_speedup')
    expect(report.bandwidthAtlas.symbolicKeyboardInterfaceRow.obsId).toBe('bw-motor-typing-skilled-wpm')
    expect(report.bandwidthAtlas.symbolicKeyboardInterfaceRow.ratio).toBe(25)

    // Ring 1A live coupling
    expect(report.ring1aBiologicalCoupling.brainPowerWatts).toBe(20)
    expect(report.ring1aBiologicalCoupling.peakTraining2026Mw).toBeCloseTo(232.67, 1)

    // Ring 2B live coupling
    expect(report.ring2bEmbodiedVlaCoupling.vlaTotalCount).toBe(27)
    expect(report.ring2bEmbodiedVlaCoupling.continuousInterventionDisclosedCount).toBe(0)
    expect(report.ring2bEmbodiedVlaCoupling.humanoidCount).toBe(13)
    expect(report.ring2bEmbodiedVlaCoupling.optimusClaimToVerifiedRatio).toBe(1040)

    // Prosthetics paradox coupling
    expect(report.cognitiveProstheticParadox.rctRowsCount).toBe(18)
    expect(report.cognitiveProstheticParadox.positiveCount).toBe(9)
    expect(report.cognitiveProstheticParadox.negativeCount).toBe(9)
    expect(report.cognitiveProstheticParadox.ecologicalGroundTruthTotal).toBe(71)

    // Symmetric hypotheses + 6 counter-evidence pillars
    expect(report.hypotheses.map((h) => h.id)).toEqual(['H1', 'H2', 'H3', 'H4', 'H5'])
    for (const h of report.hypotheses) {
      expect(h.steelmannedCounterEvidence.length).toBeGreaterThan(80)
      expect(h.bullFalsification2027To2035.length).toBeGreaterThan(80)
      expect(h.bearConfirmation2027To2035.length).toBeGreaterThan(80)
    }
    expect(report.sixCounterEvidencePillars.length).toBe(6)

    // Provenance
    expect(report.p805ProvenanceAudit.sourceCount).toBe(32)
    expect(report.p805ProvenanceAudit.shaVerifiedCount).toBe(32)
    expect(report.p805ProvenanceAudit.totalCitations).toBeGreaterThan(150_000)

    const formatted = formatCognitionReport(report)
    expect(formatted).toContain('pooledInverseMoravecScore: null')
    expect(formatted).toContain('18480 partitions')
    expect(formatted).toContain('NOT speedup')
  })
})
