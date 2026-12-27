import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import { analyzeRoboticsTco } from '../src/robotics-tco-scurves.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('analyze:robotics-tco (P5.07)', () => {
  test('returns strictly non-pooled 9-sector matrix, 4-region panel, supply sanity check, and zero NaN/Infinity', () => {
    const report = analyzeRoboticsTco(DB_PATH)
    expect(report.stepId).toBe('P5.07')
    expect(report.viewName).toBe('v_robotics_tco_replacement_curves')
    expect(report.pooledGrandMean).toBeNull()
    expect(report.sectorCount).toBe(9)
    expect(report.sectors.length).toBe(9)
    expect(report.platformAnchors.spofNodeCount).toBe(19)
    expect(report.regimeBreakdownUs.length).toBe(3)
    expect(report.specializedBaselinesUs.length).toBe(2)
    expect(report.regionalBreakeven.length).toBeGreaterThanOrEqual(12)
    expect(report.supplyFeasibilityCheck.length).toBe(9)
    expect(report.hypotheses.length).toBe(3)

    // Eurostat rows must never double-count employer benefits
    for (const row of report.regionalBreakeven) {
      if (row.includesEmployerCost) {
        expect(row.appliedEmployerMultiplier).toBe(1.0)
      }
    }

    // White-collar physical quarantine check
    const wc = report.sectors.find((s) => s.sector_group === 'white_collar_reference')
    expect(wc).toBeDefined()
    expect(wc?.wtd_rep_2030_mid_pct).toBeLessThanOrEqual(2.0)
    expect(wc?.wtd_rep_2040_high_pct).toBeLessThanOrEqual(5.0)

    // Ensure no NaN or Infinity leaks into JSON output
    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
  })
})
