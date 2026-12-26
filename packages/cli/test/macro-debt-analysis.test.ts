import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import {
  analyzeMacroDebt,
  computeCapitalRecoveryFactor,
  exactTwoSamplePermutationTest
} from '../src/macro-debt-analysis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

const hasNonFiniteNumber = (val: unknown): boolean => {
  if (typeof val === 'number') return !Number.isFinite(val)
  if (Array.isArray(val)) return val.some(hasNonFiniteNumber)
  if (typeof val === 'object' && val !== null) return Object.values(val).some(hasNonFiniteNumber)
  return false
}

describe('macro-debt-analysis pure math invariants (P4.21)', () => {
  test('computeCapitalRecoveryFactor matches closed form, r=0 boundary, and monotonicity', () => {
    expect(computeCapitalRecoveryFactor(0, 5)).toBeCloseTo(0.2, 12)
    // r=0.07, n=6 -> 0.07 * 1.07^6 / (1.07^6 - 1)
    const expected = (0.07 * 1.07 ** 6) / (1.07 ** 6 - 1)
    expect(computeCapitalRecoveryFactor(0.07, 6)).toBeCloseTo(expected, 10)
    // Higher WACC requires strictly higher annual recovery
    expect(computeCapitalRecoveryFactor(0.12, 5)).toBeGreaterThan(computeCapitalRecoveryFactor(0.07, 5))
    expect(computeCapitalRecoveryFactor(0.15, 5)).toBeGreaterThan(computeCapitalRecoveryFactor(0.12, 5))
    // Shorter economic life requires strictly higher annual recovery
    expect(computeCapitalRecoveryFactor(0.12, 3)).toBeGreaterThan(computeCapitalRecoveryFactor(0.12, 5))
    expect(computeCapitalRecoveryFactor(0.12, 5)).toBeGreaterThan(computeCapitalRecoveryFactor(0.12, 6))
  })

  test('exactTwoSamplePermutationTest is zero-RNG, exact, and bounded in [0, 1]', () => {
    const res = exactTwoSamplePermutationTest('toy', '1d', [10, 11, 12], [1, 2, 3, 4])
    // C(7, 3) = 35
    expect(res.nCombinations).toBe(35)
    expect(res.permutationTwoSidedP).toBeGreaterThan(0)
    expect(res.permutationTwoSidedP).toBeLessThanOrEqual(1)
    expect(res.mannWhitneyTwoSidedP).toBeGreaterThan(0)
    expect(res.mannWhitneyTwoSidedP).toBeLessThanOrEqual(1)
    expect(res.diffMeanAMinusB).toBeCloseTo(8.5, 4)

    const sym = exactTwoSamplePermutationTest('sym', '5d', [1, 2, 3, 4], [10, 11, 12])
    expect(sym.nCombinations).toBe(35)
    expect(sym.permutationTwoSidedP).toBe(res.permutationTwoSidedP)
    expect(sym.mannWhitneyTwoSidedP).toBe(res.mannWhitneyTwoSidedP)
  })
})

describe('macro-debt-analysis live SQLite verification (P4.21)', () => {
  test('reconciles 4-tier leverage, True-TTM flows, $271.096B pool, GPU CRF, ASIC stress & patience', () => {
    const report = analyzeMacroDebt(DB_PATH)
    expect(hasNonFiniteNumber(report)).toBe(false)

    // 8 issuers & zero Meta/Alphabet VIE double-counting
    expect(report.reconsolidatedLeverage.issuers.length).toBe(8)
    const pool = report.reconsolidatedLeverage.contingentPoolReconciliation
    expect(pool.exactMatch).toBe(true)
    expect(pool.summedTotalUsdB).toBeCloseTo(271.096, 3)
    expect(pool.nvdaBackstopsUsdB).toBe(178)
    expect(pool.metaVieRvgUsdB).toBe(45.196)
    expect(pool.alphabetVieRvgUsdB).toBe(31.9)
    expect(pool.amazonUndrawnNpaUsdB).toBe(15)
    expect(pool.microsoftUndrawnNpaUsdB).toBe(1)

    // 5-hyperscaler True-TTM totals & monotonic leverage ladder
    const h5 = report.reconsolidatedLeverage.fiveHyperscalers
    expect(h5.ttmCapexUsdB).toBeCloseTo(709.807, 2)
    expect(h5.ttmOcfUsdB).toBeCloseTo(728.097, 2)
    expect(h5.ttmFcfUsdB).toBeCloseTo(18.29, 2)
    expect(h5.ttmDaUsdB).toBeCloseTo(188.466, 2)
    expect(h5.ttmCapexToDaRatio).toBeCloseTo(3.77, 2)
    expect(h5.latestQAnnualizedCapexUsdB).toBeCloseTo(930.992, 2)
    expect(h5.tier1ToEbitda).toBeLessThan(h5.tier2ToEbitda)
    const pv50 = h5.pvSensitivity.find((p) => p.pvFactor === 0.5)?.toEbitda ?? 0
    const pv70 = h5.pvSensitivity.find((p) => p.pvFactor === 0.7)?.toEbitda ?? 0
    const pv85 = h5.pvSensitivity.find((p) => p.pvFactor === 0.85)?.toEbitda ?? 0
    expect(h5.tier2ToEbitda).toBeLessThan(pv50)
    expect(pv50).toBeLessThan(pv70)
    expect(pv70).toBeLessThan(pv85)
    expect(pv85).toBeLessThan(h5.tier4NominalToEbitda)
    expect(h5.tier3Pv70UsdB).toBeCloseTo(1854.295, 2)
    expect(h5.tier3Pv70ToEbitda).toBeCloseTo(2.6, 2)
    expect(h5.tier4NominalUsdB).toBeCloseTo(2237.921, 2)
    expect(h5.tier4NominalToEbitda).toBeCloseTo(3.14, 2)

    // NVIDIA standalone backstop tier
    const nv = report.reconsolidatedLeverage.nvidiaStandalone
    expect(nv?.tier1ToEbitda).toBeCloseTo(0.13, 2)
    expect(nv?.tier4PlusBackstopsUsdB).toBeCloseTo(290.713, 2)
    expect(nv?.tier4PlusBackstopsToEbitda).toBeCloseTo(1.19, 2)

    // NVIDIA 2026-Q2 ASIC spend compression & monotonic stress matrix
    const asic = report.nvidiaConcentrationStress.chip2026Q2AsicComparison
    expect(asic.nvidiaH100eSharePct).toBeCloseTo(66.26, 2)
    expect(asic.customAsicH100eSharePct).toBeCloseTo(24.55, 2)
    expect(asic.spendCompressionRatio).toBeCloseTo(3.32, 2)
    const cells48 = report.nvidiaConcentrationStress.stressMatrix.filter((c) => c.megaBuyerBasePct === 48)
    const baseCell = cells48.find((c) => c.pullbackPct === 0 && c.asicShiftPp === 0)
    const p30a10 = cells48.find((c) => c.pullbackPct === -30 && c.asicShiftPp === 10)
    const p50a20 = cells48.find((c) => c.pullbackPct === -50 && c.asicShiftPp === 20)
    expect(baseCell && p30a10 && p50a20).toBeTruthy()
    expect(baseCell?.stressedTtmEbitdaUsdB ?? 0).toBeGreaterThan(p30a10?.stressedTtmEbitdaUsdB ?? 0)
    expect(p30a10?.stressedTtmEbitdaUsdB ?? 0).toBeGreaterThan(p50a20?.stressedTtmEbitdaUsdB ?? 0)

    // Investor Patience exact combinatorics (n=22, META 12/19)
    const ip = report.investorPatience
    expect(ip.totalEvents).toBe(22)
    expect(ip.raisedCount).toBe(19)
    expect(ip.maintainedCount).toBe(3)
    expect(ip.metaRaisedShare.metaCount).toBe(12)
    const test2026 = ip.exactTests.find((t) => t.comparison === '2026 maintained vs 2026 raised' && t.metric === '1d')
    expect(test2026?.nCombinations).toBe(120)
    const testCohort = ip.exactTests.find(
      (t) => t.comparison === '2026 raised vs 2024-2025 raised' && t.metric === '5d'
    )
    expect(testCohort?.nCombinations).toBe(50388)

    // Macro & DC pipeline anchors
    expect(report.dataCenterPipeline.activeFacilityPowerGw).toBeCloseTo(21.248, 3)
    expect(report.dataCenterPipeline.plannedFacilityPowerGw).toBeCloseTo(54.465, 3)
    expect(report.macroCapexVs2000.period2026Q3.ictPctGdp).toBeCloseTo(5.382, 3)
    expect(report.macroCapexVs2000.period2026Q3.computersPctGdp).toBeCloseTo(1.552, 3)
    expect(report.macroCapexVs2000.period2026Q3.computersPlusDcPctGdp).toBeCloseTo(1.822, 3)
  })
})
