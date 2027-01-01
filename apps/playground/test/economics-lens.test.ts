import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeRing1a } from '../../../packages/cli/src/ring1a-analysis.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildEconomicsData } from '../src/data/builders/economics.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  computeExactFlopsPerTask,
  computeParetoFrontier,
  filterSuitePoints,
  summarizeArc3AdapterPairs
} from '../src/features/economics/pareto-engine.ts'

describe('apps/playground P12.04 Lens 3 (/lens/03-economics)', () => {
  test('LENSES[2] is flipped live retaining v_gpu_spot_depreciation at [0]', () => {
    const third = LENSES[2]
    expect(third?.slug).toBe('03-economics')
    expect(third?.status).toBe('live')
    expect(third?.primaryViews[0]).toBe('v_gpu_spot_depreciation')
    expect(LENSES.length).toBe(15)
  })

  test('buildEconomicsData matches live SQLite and analyzeRing1a(DIST_DB_PATH) exactly', () => {
    const ref = analyzeRing1a(DIST_DB_PATH)
    const data = buildEconomicsData()
    const m = data.meta

    expect(m.pricingTotalRows).toBe(2893)
    expect(m.pricingApiRows).toBe(2598)
    expect(m.pricingApiPaidRows).toBe(2530)
    expect(m.pricingApiZeroRows).toBe(68)
    expect(m.pricingGpuSpotRows).toBe(295)
    expect(m.pricingTpsPopulated).toBe(0)
    expect(m.pricingTtftPopulated).toBe(0)

    expect(data.deflation.quartersAll.length).toBe(14)
    expect(data.deflation.quartersMajor.length).toBe(14)
    expect(data.deflation.summaryAll).toEqual(ref.fourFactorGrowth.costForConstantCapability)
    expect(data.deflation.summaryMajor).toEqual(ref.fourFactorGrowth.costForConstantCapabilityMajorCloud)
    expect(data.deflation.summaryAll.find((r) => r.eciThreshold === 120)?.dropFactorX).toBe(865.8)
    expect(data.deflation.summaryMajor.find((r) => r.eciThreshold === 120)?.dropFactorX).toBe(681.8)

    expect(m.canonicalSuiteCount).toBe(10)
    expect(data.paretoSuites.filter((s) => s.costUnit === 'usd_per_task').length).toBe(8)
    expect(data.paretoSuites.filter((s) => s.costUnit === 'usd_total_suite').length).toBe(2)
    expect(m.canonicalParetoRuns).toBe(1212)
    expect(m.zeroCostExcludedRuns).toBe(7)
    expect(m.excludedMirrorRuns).toBe(114)

    expect(m.arc1PeakScore).toBe(98.5)
    expect(m.arc1PeakCostUsd).toBe(0.0593)
    expect(m.arc1PeakModelId).toBe('openai/gpt-6.1-sol')

    expect(m.tbTokenRuns).toBe(165)
    expect(m.tbExactFlopsRuns).toBe(42)
    expect(m.tbExactFlopsModels).toBe(23)
    expect(m.tbQuarantinedFlopsRuns).toBe(123)
    expect(m.tbGrok47QuarantinedRuns).toBe(2)

    expect(m.arc3PairedCount).toBe(77)
    expect(m.arc3AdapterWins).toBe(77)
    expect(m.arc3MedianDeltaPp).toBe(22.49)
    expect(m.arc3MaxDeltaPp).toBe(80.58)
    expect(m.arc3MedianCostRatio).toBe(0.82)

    expect(m.pricingModels2026Paid).toBe(396)
    expect(m.pricingModels2026WithEci).toBe(190)
    expect(m.pricingHosts2026).toBe(36)
    expect(m.pricingPaidHosts2026).toBe(35)
    expect(m.multiHostModels2026).toBe(232)
    expect(m.multiHostGe2xCount).toBe(53)
    expect(m.multiHostGe4xCount).toBe(16)
    expect(m.maxHostSpreadX).toBe(15.65)
    expect(m.cachePricedRows2026).toBe(677)
    expect(m.cacheMedianRatio2026).toBe(0.1)
    expect(m.cacheAvgRatio2026).toBe(0.179)

    expect(m.mlperfAnchorCount).toBe(10)
    expect(data.mlperfAnchors.every((a) => ['bits_per_sec', 'wpm', 'ms'].includes(a.aiUnit))).toBe(true)

    expect(data.proliferation.thresholds).toEqual(ref.proliferationLag.thresholds)
    expect(data.proliferation.thresholds.length).toBe(10)
    expect(data.proliferation.quarterlyGaps).toEqual(ref.proliferationLag.quarterlyGapSeries)
    expect(data.proliferation.quarterlyGaps.length).toBe(16)
    expect(data.proliferation.quarterlyGaps.find((q) => q.quarter === '2025-Q3')?.gapAnyEci).toBe(-5.56)
    expect(data.proliferation.quarterlyGaps.find((q) => q.quarter === '2026-Q4')?.gapAnyEci).toBe(-16.17)
    expect(data.proliferation.quarterlyGaps.find((q) => q.quarter === '2026-Q4')?.gapPermissiveEci).toBe(-18.5)

    expect(data.proliferation.hfLicenseByYear.length).toBe(9)
    expect(data.proliferation.hfLicenseByYear.reduce((a, y) => a + y.total, 0)).toBe(410)
    expect(data.proliferation.hfLicenseByYear.reduce((a, y) => a + y.osi, 0)).toBe(237)
    expect(m.hfTotalRepos).toBe(410)
    expect(m.hfOsiRepos).toBe(237)
    expect(m.hfOsiPct).toBe(57.8)
  })

  test('pure pareto-engine enforces monotonicity, $0 exclusion, unit isolation, and grok-4.7 quarantine', () => {
    const frontier = computeParetoFrontier([
      { x: 0, y: 99 },
      { x: -1, y: 100 },
      { x: 1, y: 40 },
      { x: 2, y: 35 },
      { x: 2, y: 60 },
      { x: 5, y: 60 },
      { x: 10, y: 80 }
    ])
    expect(frontier.map((p) => [p.x, p.y])).toEqual([
      [1, 40],
      [2, 60],
      [10, 80]
    ])

    // Undisclosed-active MoE (xai/grok-4.7: 2,100B total, null active/arch) MUST return null
    expect(computeExactFlopsPerTask(16_623_825, null, 2100, null)).toBeNull()
    expect(computeExactFlopsPerTask(16_623_825, null, 671, 'moe')).toBeNull()
    expect(computeExactFlopsPerTask(1_000_000, null, 70, 'dense')).toBe(2 * 70 * 1e9 * 1_000_000)
    expect(computeExactFlopsPerTask(1_000_000, 37, 671, 'moe')).toBe(2 * 37 * 1e9 * 1_000_000)
    expect(computeExactFlopsPerTask(0, 37, 671, 'moe')).toBeNull()

    const data = buildEconomicsData()
    const tb40 = data.paretoSuites.find((s) => s.slug === 'terminal-bench-4.0')
    expect(tb40).toBeDefined()
    if (tb40) {
      const res = filterSuitePoints(tb40.costUnit, tb40.points, data.dicts.models, data.dicts.harnesses, {
        axis: 'cost',
        openness: 'all',
        scaffold: 'all',
        isArc3: false
      })
      expect(res.costUnit).toBe('usd_per_task')
      expect(res.zeroCostExcluded).toBe(1)
      expect(res.plotted.length).toBe(56)
    }

    const arc3 = data.paretoSuites.find((s) => s.slug === 'arc-agi-3')
    expect(arc3?.costUnit).toBe('usd_total_suite')
    if (arc3) {
      const pair = summarizeArc3AdapterPairs(arc3.points, data.dicts.harnesses, data.dicts.efforts)
      expect(pair.pairedCount).toBe(77)
      expect(pair.adapterWins).toBe(77)
    }
  })

  test('economics.json serializes under 256,000 B and db-builder/DESIGN_SYSTEM remain untouched', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1204-test-'))
    try {
      const data = buildEconomicsData()
      const entry = writeGeneratedSlice(tmpDir, 'economics.json', data)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'economics.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'economics.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
