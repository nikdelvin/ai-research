import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import { analyzeFields, computeMidRanks, mannWhitneyU, spearmanCorrelation } from '../src/ring1b-field-analysis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = resolve(REPO_ROOT, 'dist/ai-research.sqlite')

describe('@ai-research/cli P3.11 Ring 1B 28-field statistical analysis engine', () => {
  test('computeMidRanks, spearmanCorrelation, and mannWhitneyU handle ties and exact monotonicity', () => {
    expect(computeMidRanks([10, 20, 20, 40])).toEqual([1, 2.5, 2.5, 4])

    const perfectPos = spearmanCorrelation([1, 2, 3, 4, 5, 6], [10, 20, 30, 40, 50, 60])
    expect(perfectPos?.rho).toBe(1)
    expect(perfectPos?.pValue).toBeLessThan(0.001)

    const perfectNeg = spearmanCorrelation([1, 2, 3, 4, 5, 6], [60, 50, 40, 30, 20, 10])
    expect(perfectNeg?.rho).toBe(-1)

    const mw = mannWhitneyU([10, 12, 14], [1, 2, 3, 4])
    expect(mw.u).toBe(12)
    expect(mw.z).toBeGreaterThan(2)
  })

  test('analyzeFields executes cleanly on dist/ai-research.sqlite covering all 28 fields with non-overlapping budgets', () => {
    const report = analyzeFields(DB_PATH)
    expect(report.fields.length).toBe(28)

    // Verify all 28 fields now have non-zero Wave 1 OR Wave 2/3 token budgets
    for (const f of report.fields) {
      expect(f.wave1TotalMidB + f.wave2RlvrMidB + f.wave3TelemetryMidB).toBeGreaterThan(0)
      expect(f.wave1TotalLowB).toBeLessThanOrEqual(f.wave1TotalMidB + 0.01)
      expect(f.wave1TotalMidB).toBeLessThanOrEqual(f.wave1TotalHighB + 0.01)
    }

    // Verify zero double-counting vs Epoch AI envelope (non-overlapping Wave 1 mid sits well below 100T)
    const g = report.globalReconciliation
    expect(g.wave1NonOverlapping28FieldsMidT).toBeGreaterThan(50)
    expect(g.wave1NonOverlapping28FieldsMidT).toBeLessThan(90)
    expect(g.openalexScholarlyProseMidT).toBeGreaterThan(1.9)
    expect(g.openalexScholarlyProseMidT).toBeLessThan(2.2)

    // Verify sensitivity sweep ran across low, mid, and high token bounds
    const variants = new Set(report.partialVarianceDecompositions.map((d) => d.tokenVariant))
    expect(variants.has('low')).toBe(true)
    expect(variants.has('mid')).toBe(true)
    expect(variants.has('high')).toBe(true)

    // Verify Mathematics Stock Paradox & Benchmark Selection Bias diagnostics populated
    expect(report.counterEvidence.mathStockParadox.mathOpenAlexRankOf26).toBeGreaterThanOrEqual(15)
    expect(report.counterEvidence.benchmarkSelectionBias.zeroBenchmarkCount).toBeGreaterThanOrEqual(1)
  })
})
