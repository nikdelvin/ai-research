import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import { analyzeRobotLaborEconometrics } from '../src/robotics-labor-econometrics.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P5.06 analyze:robot-labor live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-robot-labor-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('produces 24 balanced physical_robotics studies across 6 regimes with zero pooled grand mean and live couplings', () => {
    const report = analyzeRobotLaborEconometrics(dbPath)
    expect(report.stepId).toBe('P5.06')
    expect(report.viewName).toBe('v_robotics_causal_econometrics')
    expect(report.totals.totalStudies).toBe(24)
    expect(report.totals.regimesCovered).toBe(6)
    expect(report.totals.pooledGrandMean).toBeNull()
    expect(report.totals.observationalAuditCount).toBe(3)
    expect(report.totals.shaVerifiedPrimaryCount).toBe(24)

    for (const coreRegime of [
      'us_wage_arbitrage',
      'eu_union_retraining_and_firm',
      'jp_kr_aging_shortage_pull',
      'cn_wage_demographic_transition',
      'enterprise_warehouse_fulfillment'
    ]) {
      const entry = report.regimeMatrix.find((r) => r.regime === coreRegime)
      expect(entry?.studyCount ?? 0).toBeGreaterThanOrEqual(2)
    }

    expect(report.p505WarehousingAnchor.socCount).toBe(7)
    expect(report.p505WarehousingAnchor.sectorTotalEmpK).toBeGreaterThan(10000)
    expect(report.comparativeP504Coupling.density2015To2025.length).toBe(5)
    expect(report.comparativeP504Coupling.usWarehousingGrowthPct).toBeGreaterThan(100)
    expect(report.amazonPanel.rows.length).toBe(6)
    expect(report.hypotheses.map((h) => h.id)).toEqual(['H1', 'H2', 'H3'])

    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
    expect(serialized.includes('pooled_grand_mean')).toBe(false)
  })
})
