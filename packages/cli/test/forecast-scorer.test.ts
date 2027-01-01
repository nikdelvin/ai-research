import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  CANONICAL_REGIME_IDS,
  computeBaselineDivergence,
  computeBrierScore,
  computeBrierSkillScore,
  computeLogLoss,
  computeMurphyDecomposition,
  computeRegimeSimplexCheck,
  FORECAST_DOMAINS,
  scoreForecasts
} from '../src/forecast-scorer.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.32 forecast-scorer pure mathematical invariants', () => {
  test('computeBrierScore and clipped computeLogLoss match exact analytical values', () => {
    expect(computeBrierScore(0.8, 1)).toBeCloseTo(0.04, 12)
    expect(computeBrierScore(0.8, 0)).toBeCloseTo(0.64, 12)
    expect(computeBrierScore(0.5, 1)).toBeCloseTo(0.25, 12)
    expect(computeLogLoss(0.5, 1)).toBeCloseTo(Math.LN2, 12)
    expect(computeLogLoss(1.0, 0, 1e-6)).toBeCloseTo(-Math.log(1e-6), 8)
    expect(computeLogLoss(0.0, 1, 1e-6)).toBeCloseTo(-Math.log(1e-6), 8)
  })

  test('computeBrierSkillScore handles normal and degenerate base rates cleanly', () => {
    expect(computeBrierSkillScore(0.125, 0.5)).toBeCloseTo(0.5, 12)
    expect(computeBrierSkillScore(0.25, 0.5)).toBeCloseTo(0, 12)
    expect(computeBrierSkillScore(0.1, 0)).toBeNull()
    expect(computeBrierSkillScore(0.1, 1)).toBeNull()
    expect(computeBrierSkillScore(Number.NaN, 0.5)).toBeNull()
  })

  test('computeMurphyDecomposition satisfies exact REL - RES + UNC === meanBrier identity', () => {
    const pairs: { p: number; y: 0 | 1 }[] = [
      { p: 0.2, y: 0 },
      { p: 0.2, y: 0 },
      { p: 0.2, y: 1 },
      { p: 0.8, y: 1 },
      { p: 0.8, y: 1 },
      { p: 0.8, y: 0 },
      { p: 0.9, y: 1 },
      { p: 0.1, y: 0 }
    ]
    const exact = computeMurphyDecomposition(pairs, 'exact')
    expect(exact.n).toBe(8)
    expect(exact.checkResidual).toBeLessThan(1e-12)
    expect(exact.reliability).toBeGreaterThanOrEqual(0)
    expect(exact.resolution).toBeGreaterThanOrEqual(0)
    expect(exact.uncertainty).toBeCloseTo(0.25, 12)

    const binned = computeMurphyDecomposition(pairs, 5)
    expect(binned.n).toBe(8)
    expect(binned.bins.length).toBeGreaterThanOrEqual(2)
    expect(binned.checkResidual).toBeLessThan(0.01)
  })

  test('computeRegimeSimplexCheck validates 5-regime sum and Shannon entropy', () => {
    const validRows = CANONICAL_REGIME_IDS.map((rid) => ({
      forecast_id: `fcst-${rid}`,
      forecaster_type: 'ai_research_preregistered',
      forecast_domain: 'macro_regime',
      resolution_date: '2030-12-31',
      probability_0_to_1: 0.2,
      linked_regime_ids: JSON.stringify([rid])
    }))
    const [ok] = computeRegimeSimplexCheck(validRows)
    expect(ok?.valid).toBe(true)
    expect(ok?.sum).toBeCloseTo(1.0, 6)
    expect(ok?.shannonEntropyBits).toBeCloseTo(Math.log2(5), 4)

    const badRows = validRows.map((r, idx) => (idx === 0 ? { ...r, probability_0_to_1: 0.05 } : r))
    const [bad] = computeRegimeSimplexCheck(badRows)
    expect(bad?.valid).toBe(false)
    expect(bad?.sum).toBeCloseTo(0.85, 6)
  })

  test('computeBaselineDivergence computes exact paired cluster spreads without cross-domain pooling', () => {
    const rows = [
      {
        forecast_id: 'f-pre',
        question_cluster_id: 'cluster-a',
        forecaster_type: 'ai_research_preregistered',
        forecast_domain: 'macro_tfp_and_labor',
        horizon_bucket: '2029_2030',
        probability_0_to_1: 0.3,
        issuer_org_id: null,
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        is_resolved: 0
      },
      {
        forecast_id: 'f-ext',
        question_cluster_id: 'cluster-a',
        forecaster_type: 'economist_consensus',
        forecast_domain: 'macro_tfp_and_labor',
        horizon_bucket: '2029_2030',
        probability_0_to_1: 0.55,
        issuer_org_id: 'philadelphia-fed',
        evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
        is_resolved: 0
      }
    ]
    const div = computeBaselineDivergence(rows)
    expect(div.length).toBe(1)
    expect(div[0]?.deltaPreregMinusBaseline).toBeCloseTo(-0.25, 4)
  })
})

describe('P4.32 live SQLite integration via buildDatabase', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-forecasts-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('validates live v_forecast_scorecard & v_robotics_forecast_scorecard coverage, simplices, scoring parity, and zero grand-mean pooling', () => {
    const report = scoreForecasts(dbPath)
    expect(report.stepId).toBe('P4.32')
    expect(report.schemaVersion).toBe('v5-ring2d')
    expect(report.totals.totalForecasts).toBeGreaterThanOrEqual(170)
    expect(report.totals.preregisteredCount).toBeGreaterThanOrEqual(104)
    expect(report.totals.domainsPopulatedCount).toBe(FORECAST_DOMAINS.length)
    expect(report.totals.domainsPopulatedCount).toBe(12)
    expect(report.totals.forecasterTypesPopulated.length).toBeGreaterThanOrEqual(4)
    expect(report.totals.resolvedCount).toBeGreaterThanOrEqual(25)

    expect(report.regimeSimplices.length).toBe(2)
    for (const s of report.regimeSimplices) {
      expect(s.valid).toBe(true)
      expect(Math.abs(s.sum - 1.0)).toBeLessThanOrEqual(0.001)
      expect(s.regimesCovered.length).toBe(5)
    }

    expect(report.retrospectiveCalibration.maxBrierParityErr).toBeLessThanOrEqual(1e-4)
    expect(report.retrospectiveCalibration.maxLogLossParityErr).toBeLessThanOrEqual(1e-3)
    expect(report.retrospectiveCalibration.murphyExact?.checkResidual ?? 1).toBeLessThan(1e-9)
    expect(report.pairedBaselineDivergence.length).toBeGreaterThanOrEqual(16)

    const rs = report.roboticsSlice
    expect(rs.totals.domainsPopulatedCount).toBe(3)
    expect(rs.totals.totalRows).toBeGreaterThanOrEqual(29)
    expect(rs.totals.preregisteredCount).toBeGreaterThanOrEqual(19)
    expect(rs.retrospectiveOemCalibration.resolvedCount).toBeGreaterThanOrEqual(3)
    expect(rs.retrospectiveOemCalibration.baseRate).toBeGreaterThan(0)
    expect(rs.retrospectiveOemCalibration.baseRate).toBeLessThan(1)
    expect(rs.retrospectiveOemCalibration.murphyExact?.checkResidual ?? 1).toBeLessThan(1e-9)
    expect(rs.retrospectiveOemCalibration.qualitativeSensitivity.length).toBeGreaterThanOrEqual(3)
    expect(rs.pairedRoboticsDivergence.some((d) => d.questionClusterId === 'cluster-embodied-optimus-2028')).toBe(true)
    expect(rs.liveRing2bAnchors.oemPlatformCount).toBe(15)
    expect(rs.liveRing2bAnchors.embodiedModelCount).toBeGreaterThanOrEqual(24)
    expect(rs.liveRing2bAnchors.embodiedInterventionDisclosedCount).toBe(0)
    expect(rs.liveRing2bAnchors.dualExposedSocCount).toBe(3)
    expect(rs.liveRing2bAnchors.latestRegionalLaborBaselines.length).toBe(6)

    const cs = report.cognitionSlice
    expect(cs.totals.domainsPopulatedCount).toBe(1)
    expect(cs.totals.totalRows).toBeGreaterThanOrEqual(26)
    expect(cs.totals.preregisteredCount).toBeGreaterThanOrEqual(17)
    expect(cs.totals.externalBaselineCount).toBeGreaterThanOrEqual(9)
    expect(cs.byHorizonBucket.length).toBe(5)
    expect(cs.retrospectiveCognitionCalibration.resolvedCount).toBeGreaterThanOrEqual(4)
    expect(cs.retrospectiveCognitionCalibration.baseRate).toBeGreaterThan(0)
    expect(cs.retrospectiveCognitionCalibration.baseRate).toBeLessThan(1)
    expect(cs.retrospectiveCognitionCalibration.murphyExact?.checkResidual ?? 1).toBeLessThan(1e-9)
    expect(cs.retrospectiveCognitionCalibration.qualitativeSensitivity.length).toBeGreaterThanOrEqual(4)
    expect(cs.pairedCognitionDivergence.length).toBeGreaterThanOrEqual(4)
    expect(cs.liveRing3cAnchors.subsystemsCount).toBe(12)
    expect(cs.liveRing3cAnchors.embodiedClosedLoopCount).toBe(6)
    expect(cs.liveRing3cAnchors.sensoryFeedforwardCount).toBe(2)
    expect(cs.liveRing3cAnchors.symbolicCulturalCount).toBe(4)
    expect(cs.liveRing3cAnchors.bandwidthRowsCount).toBe(59)
    expect(cs.liveRing3cAnchors.rctPositiveCount).toBe(9)
    expect(cs.liveRing3cAnchors.rctNegativeCount).toBe(9)
    expect(cs.liveRing3cAnchors.consciousPowerPenaltyWattsRatio).toBe(70)
    expect(cs.liveRing3cAnchors.embodiedModelCount).toBeGreaterThanOrEqual(27)
    expect(cs.liveRing3cAnchors.embodiedInterventionDisclosedCount).toBe(0)

    const ps = report.powerEquilibriaSlice
    expect(ps.totals.domainsPopulatedCount).toBe(1)
    expect(ps.totals.totalRows).toBeGreaterThanOrEqual(28)
    expect(ps.totals.preregisteredCount).toBeGreaterThanOrEqual(18)
    expect(ps.totals.externalBaselineCount).toBeGreaterThanOrEqual(10)
    expect(ps.byHorizonBucket.length).toBe(5)
    expect(ps.retrospectivePowerCalibration.resolvedCount).toBeGreaterThanOrEqual(5)
    expect(ps.retrospectivePowerCalibration.baseRate).toBeGreaterThan(0)
    expect(ps.retrospectivePowerCalibration.baseRate).toBeLessThan(1)
    expect(ps.retrospectivePowerCalibration.murphyExact?.checkResidual ?? 1).toBeLessThan(1e-9)
    expect(ps.retrospectivePowerCalibration.qualitativeSensitivity.length).toBeGreaterThanOrEqual(3)
    expect(ps.pairedPowerDivergence.length).toBeGreaterThanOrEqual(4)
    expect(ps.liveRing3dAnchors.equilibriaCaseCount).toBe(21)
    expect(ps.liveRing3dAnchors.powerEssLockInCount).toBe(7)
    expect(ps.liveRing3dAnchors.cooperativeCommonsCount).toBe(7)
    expect(ps.liveRing3dAnchors.contestedMixedCount).toBe(7)
    expect(ps.liveRing3dAnchors.neuromodulatoryCircuitCount).toBe(10)
    expect(ps.liveRing3dAnchors.netOffBsDealCount).toBe(8)
    expect(ps.liveRing3dAnchors.stanceShiftCount).toBe(81)
    expect(ps.liveRing3dAnchors.stanceReversalCount).toBe(24)
    expect(ps.liveRing3dAnchors.chinaParallelNodeCount).toBe(19)

    const sw = report.softwareSaasSlice
    expect(sw.totals.domainsPopulatedCount).toBe(1)
    expect(sw.totals.totalRows).toBeGreaterThanOrEqual(31)
    expect(sw.totals.preregisteredCount).toBeGreaterThanOrEqual(18)
    expect(sw.totals.externalBaselineCount).toBeGreaterThanOrEqual(13)
    expect(sw.byHorizonBucket.length).toBe(5)
    expect(sw.retrospectiveSoftwareCalibration.resolvedCount).toBeGreaterThanOrEqual(7)
    expect(sw.retrospectiveSoftwareCalibration.baseRate).toBeGreaterThan(0)
    expect(sw.retrospectiveSoftwareCalibration.baseRate).toBeLessThan(1)
    expect(sw.retrospectiveSoftwareCalibration.murphyExact?.checkResidual ?? 1).toBeLessThan(1e-9)
    expect(sw.retrospectiveSoftwareCalibration.qualitativeSensitivity.length).toBeGreaterThanOrEqual(3)
    expect(sw.pairedSoftwareDivergence.length).toBeGreaterThanOrEqual(6)
    expect(sw.liveRing2dAnchors.saasEquilibriumRowsCount).toBe(283)
    expect(sw.liveRing2dAnchors.saasIssuersCount).toBe(40)
    expect(sw.liveRing2dAnchors.perSeatRowsCount).toBe(105)
    expect(sw.liveRing2dAnchors.hybridRowsCount).toBe(108)
    expect(sw.liveRing2dAnchors.usageRowsCount).toBe(63)
    expect(sw.liveRing2dAnchors.outcomeRowsCount).toBe(7)
    expect(sw.liveRing2dAnchors.aiPricingPivotCount).toBe(13)
    expect(sw.liveRing2dAnchors.archetypeCount).toBe(9)
    expect(sw.liveRing2dAnchors.negativeControlArchetypeCount).toBe(1)
    expect(sw.liveRing2dAnchors.microSaasSaturationRowsCount).toBe(456)
    expect(sw.liveRing2dAnchors.ownershipRevocationEventsCount).toBe(31)
    expect(sw.liveRing2dAnchors.softwareCohortRowsCount).toBe(296)

    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
    expect(serialized.includes('pooled_probability_grand_mean')).toBe(false)
  })
})
