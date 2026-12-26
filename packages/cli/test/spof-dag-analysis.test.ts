import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import { analyzeSpofDag, poissonCumulativeProb, rateFromPeriodProb } from '../src/spof-dag-analysis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.11 SPOF DAG & compound-shock modeling engine', () => {
  test('continuous-time Poisson hazard conversions round-trip accurately and match HERP Nankai 30-yr rates', () => {
    for (const p of [0.01, 0.2, 0.5, 0.6, 0.9]) {
      const lam = rateFromPeriodProb(p, 30)
      expect(poissonCumulativeProb(lam, 30)).toBeCloseTo(p, 10)
    }

    expect(rateFromPeriodProb(0.2, 30)).toBeCloseTo(0.007438, 6)
    expect(rateFromPeriodProb(0.5, 30)).toBeCloseTo(0.023105, 6)
    expect(rateFromPeriodProb(0.6, 30)).toBeCloseTo(0.030543, 6)
    expect(rateFromPeriodProb(0.9, 30)).toBeCloseTo(0.076753, 6)

    expect(() => rateFromPeriodProb(1, 30)).toThrow()
    expect(() => rateFromPeriodProb(-0.1, 30)).toThrow()
    expect(() => rateFromPeriodProb(0.5, 0)).toThrow()
    expect(() => poissonCumulativeProb(-0.01, 5)).toThrow()
    expect(() => poissonCumulativeProb(0.05, -1)).toThrow()
  })

  test('analyzeSpofDag verifies live 19-node DAG, SQL view parity, HBM4 sensitivity, compound monotonicity, and Regime A-E map', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-spof-dag-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const report = analyzeSpofDag(built.dbPath)

      expect(report.viewParityVerified).toBe(true)
      expect(report.viewParityMismatches).toEqual([])
      expect(report.auditedNodesCount).toBe(16)
      expect(report.deferredRoboticsNodes).toEqual([
        'dexterous-tactile-hands',
        'ndfeb-rare-earth-magnets',
        'precision-robot-actuators'
      ])

      expect(report.eventCounts).toEqual({
        copyrightLitigation: 46,
        geopoliticalExportControls: 33,
        supplyChainDisasters: 21
      })

      const t = report.topology
      expect(t.nodeCount).toBe(19)
      expect(t.edgeCount).toBe(24)
      expect(t.cycleDetected).toBe(false)
      expect(t.weaklyConnectedComponents).toBe(1)
      expect(t.maxDagDepth).toBe(4)
      expect(t.roots.length).toBe(7)
      expect(t.sinks.length).toBe(5)
      // Two tied depth-4 critical paths exist (via hbm-memory and tsmc-advanced-node); Kahn lexicographic tie-breaker picks hbm-memory
      expect(t.longestCriticalPath).toEqual([
        'gallium-germanium',
        'trumpf-lasertec-euv-subsystems',
        'asml-euv',
        'hbm-memory',
        'nvidia-broadcom-optical'
      ])
      expect(report.hbm4Sensitivity.sensitivityCriticalPath).toEqual([
        'gallium-germanium',
        'trumpf-lasertec-euv-subsystems',
        'asml-euv',
        'tsmc-advanced-node',
        'hbm-memory',
        'nvidia-broadcom-optical'
      ])

      const ga = t.nodes.find((n) => n.id === 'gallium-germanium')
      const nv = t.nodes.find((n) => n.id === 'nvidia-broadcom-optical')
      const tsmc = t.nodes.find((n) => n.id === 'tsmc-advanced-node')
      expect(ga?.transitiveDescendantCount).toBe(9)
      expect(nv?.transitiveAncestorCount).toBe(11)
      expect(tsmc?.directUpstreamCount).toBe(5)
      expect(tsmc?.transitiveDescendantCount).toBe(1)
      expect(tsmc?.haltMonthsMid).toBe(60)

      expect(report.hbm4Sensitivity.baselineEdges).toBe(24)
      expect(report.hbm4Sensitivity.sensitivityEdges).toBe(25)
      expect(report.hbm4Sensitivity.tsmcTransitiveDescendantBefore).toBe(1)
      expect(report.hbm4Sensitivity.tsmcTransitiveDescendantAfter).toBe(2)
      expect(report.hbm4Sensitivity.hbmDepthBefore).toBe(3)
      expect(report.hbm4Sensitivity.hbmDepthAfter).toBe(4)
      expect(report.hbm4Sensitivity.hbmTransitiveAncestorsAfter).toBeGreaterThan(
        report.hbm4Sensitivity.hbmTransitiveAncestorsBefore
      )
      expect(report.hbm4Sensitivity.nvidiaDepthAfter).toBe(5)

      expect(report.liveExposure.chipQuarter).toBe('2026-Q2')
      expect(report.liveExposure.complete6VendorPanel).toBe(true)
      expect(report.liveExposure.tsmcSharePct).toBeCloseTo(96.29, 2)
      expect(report.liveExposure.nonChinaEuvSharePct).toBeCloseTo(95.05, 2)
      expect(report.liveExposure.nvidiaSharePct).toBeCloseTo(66.26, 2)
      expect(report.liveExposure.customAsicsSharePct).toBeCloseTo(24.55, 2)
      expect(report.liveExposure.dcSitesCount).toBe(101)
      expect(report.liveExposure.dcUnbuiltExpansionGw).toBeCloseTo(33.217, 2)
      expect(report.liveExposure.txPlusUsSwSharePct).toBeCloseTo(25.05, 2)

      expect(report.compoundShocks.evidenceTier).toBe('E5_STRUCTURAL_ESTIMATE')
      expect(report.compoundShocks.clusters.length).toBe(5)
      expect(report.compoundShocks.matrix.length).toBe(9)

      for (const row of report.compoundShocks.matrix) {
        expect(row.atLeastOneSevereSiliconHaltProb).toBeGreaterThanOrEqual(0)
        expect(row.atLeastOneSevereSiliconHaltProb).toBeLessThanOrEqual(1)
        expect(row.atLeastOneGrowthThrottleProb).toBeGreaterThanOrEqual(0)
        expect(row.atLeastOneGrowthThrottleProb).toBeLessThanOrEqual(1)
        expect(row.simultaneousDualShockProb).toBeGreaterThanOrEqual(0)
        expect(row.simultaneousDualShockProb).toBeLessThanOrEqual(1)
      }

      // Check monotonicity across envelopes (low < mid < high) and horizons (4 < 9 < 14)
      for (const label of ['2027-2030', '2027-2035', '2027-2040']) {
        const low = report.compoundShocks.matrix.find((r) => r.horizonLabel === label && r.envelope === 'low')
        const mid = report.compoundShocks.matrix.find((r) => r.horizonLabel === label && r.envelope === 'mid')
        const high = report.compoundShocks.matrix.find((r) => r.horizonLabel === label && r.envelope === 'high')
        expect(low && mid && high).toBeTruthy()
        if (!low || !mid || !high) continue
        expect(low.atLeastOneSevereSiliconHaltProb).toBeLessThan(mid.atLeastOneSevereSiliconHaltProb)
        expect(mid.atLeastOneSevereSiliconHaltProb).toBeLessThan(high.atLeastOneSevereSiliconHaltProb)
        expect(low.atLeastOneGrowthThrottleProb).toBeLessThan(mid.atLeastOneGrowthThrottleProb)
        expect(mid.atLeastOneGrowthThrottleProb).toBeLessThan(high.atLeastOneGrowthThrottleProb)
      }
      for (const env of ['low', 'mid', 'high'] as const) {
        const y4 = report.compoundShocks.matrix.find((r) => r.horizonYears === 4 && r.envelope === env)
        const y9 = report.compoundShocks.matrix.find((r) => r.horizonYears === 9 && r.envelope === env)
        const y14 = report.compoundShocks.matrix.find((r) => r.horizonYears === 14 && r.envelope === env)
        expect(y4 && y9 && y14).toBeTruthy()
        if (!y4 || !y9 || !y14) continue
        expect(y4.atLeastOneSevereSiliconHaltProb).toBeLessThan(y9.atLeastOneSevereSiliconHaltProb)
        expect(y9.atLeastOneSevereSiliconHaltProb).toBeLessThan(y14.atLeastOneSevereSiliconHaltProb)
      }

      expect(report.regimeTransmission.map((r) => r.code)).toEqual(['A', 'B', 'C', 'D', 'E'])
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
