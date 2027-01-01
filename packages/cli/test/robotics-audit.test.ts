import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  analyzeRoboticsScaling,
  computeOptimusBomEnvelopes,
  formatRoboticsScalingSummary
} from '../src/robotics-audit.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P5.03 robotics-audit pure unit guards & live SQLite integration', () => {
  test('computeOptimusBomEnvelopes computes exact low/mid/high scaling multipliers and rejects invalid inputs', () => {
    const env = computeOptimusBomEnvelopes(1_040_000, 603_307, 38_000, 22)
    expect(env.weeklyTargetUnits).toBe(20_000)
    expect(env.ratioVsIfr2025GlobalIndustrial).toBe(1.72)
    expect(env.ratioVsQ32026CumulativeHumanoids).toBe(27.37)
    expect(env.ifr2025ImpliedIndustrialActuatorsMillions).toBe(3.62)
    expect(env.handDofsPerUnit).toBe(44)
    expect(env.handDofsMillionsPerYear).toBe(45.76)

    expect(env.bands[0]).toEqual({
      envelope: 'low',
      ndfebKgPerUnit: 2,
      ndfebMetricTonsPerYear: 2080,
      actuatorsPerUnit: 28,
      actuatorsMillionsPerYear: 29.12,
      actuatorMultipleVsGlobalIndustrial: 8.04
    })
    expect(env.bands[1]).toEqual({
      envelope: 'mid',
      ndfebKgPerUnit: 3,
      ndfebMetricTonsPerYear: 3120,
      actuatorsPerUnit: 40,
      actuatorsMillionsPerYear: 41.6,
      actuatorMultipleVsGlobalIndustrial: 11.49
    })
    expect(env.bands[2]).toEqual({
      envelope: 'high',
      ndfebKgPerUnit: 4,
      ndfebMetricTonsPerYear: 4160,
      actuatorsPerUnit: 50,
      actuatorsMillionsPerYear: 52,
      actuatorMultipleVsGlobalIndustrial: 14.37
    })

    expect(() => computeOptimusBomEnvelopes(0, 603_307, 38_000)).toThrow()
    expect(() => computeOptimusBomEnvelopes(1_040_000, -1, 38_000)).toThrow()
  })

  test('analyzeRoboticsScaling verifies 15 platforms, 10 Ring 2B claims, 19/19 audited SPOFs, zero pooling, and H1-H3', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p503-audit-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const report = analyzeRoboticsScaling(built.dbPath)

      expect(report.platformSummary).toEqual({
        totalPlatforms: 15,
        humanoidPlatforms: 13,
        industrialOrAmrControls: 2
      })
      expect(report.ring2bClaimLedger.totalClaims).toBe(10)
      expect(report.ring2bClaimLedger.legacyPendingAnchorCount).toBe(1)
      expect(report.ring2bClaimLedger.newAppendedClaimsCount).toBe(9)
      expect(report.ring2bClaimLedger.pooledHypeDeltaGrandMean).toBeNull()
      expect(report.ring2bClaimLedger.byStatus.verified).toBe(2)

      expect(report.spofLayer6Audit.totalDagNodes).toBe(19)
      expect(report.spofLayer6Audit.auditedDagNodes).toBe(19)
      expect(report.spofLayer6Audit.layer6AuditedCount).toBe(3)
      expect(report.spofLayer6Audit.all19NodesAudited).toBe(true)

      expect(report.hypotheses.map((h) => h.id)).toEqual(['H1', 'H2', 'H3'])
      const serialized = JSON.stringify(report)
      expect(serialized).not.toContain('NaN')
      expect(serialized).not.toContain('Infinity')

      const summary = formatRoboticsScalingSummary(report)
      expect(summary).toContain('19/19 audited')
      expect(summary).toContain('1.72x IFR 2025')
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })
})
