import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import {
  analyzeDualFrontEquilibrium,
  computeInclusionExclusionDisplacement,
  computeOecdFiscalCliffMatrix,
  computePincerReallocationRate,
  computeSixEconomyDualFrontTrajectories,
  OECD_S13_TAX_PROFILES_2022,
  WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040
} from '../src/dual-front-equilibrium.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('P5.08 dual-front automation equilibrium engine', () => {
  test('inclusion-exclusion prevents double-counting and stays bounded in [0, 1]', () => {
    expect(computeInclusionExclusionDisplacement(0, 0)).toBe(0)
    expect(computeInclusionExclusionDisplacement(0.25, 0)).toBe(0.25)
    expect(computeInclusionExclusionDisplacement(0, 0.3)).toBe(0.3)
    const both = computeInclusionExclusionDisplacement(0.25, 0.3)
    expect(both).toBeCloseTo(0.475, 10)
    expect(both).toBeLessThan(0.25 + 0.3)
    expect(computeInclusionExclusionDisplacement(1.5, 1.2)).toBe(1)
    expect(computeInclusionExclusionDisplacement(-0.2, 0.1)).toBe(0.1)
  })

  test('pincer reallocation rate is monotone non-increasing and floored at 0.20', () => {
    const base = computePincerReallocationRate(0.78, 1.15, 0, 0, 0.06)
    expect(base).toBeCloseTo(0.78, 10)
    const single = computePincerReallocationRate(0.78, 1.15, 0.05, 0, 0.06)
    const dual = computePincerReallocationRate(0.78, 1.15, 0.14, 0.15, 0.06)
    const extreme = computePincerReallocationRate(0.78, 2.5, 0.8, 0.8, 0.04)
    expect(single).toBeLessThanOrEqual(base)
    expect(dual).toBeLessThan(single)
    expect(dual).toBeGreaterThanOrEqual(0.2)
    expect(extreme).toBe(0.2)
  })

  test('SPOF supply cap never increases projected physical displacement or U-3', () => {
    const trajectories = computeSixEconomyDualFrontTrajectories(
      [
        {
          country_iso2: 'US',
          period: '2026',
          u3_national_pct: 4.21,
          u3_ilo_modelled_pct: 4.18,
          youth_unemp_national_pct: 9.19,
          youth_unemp_ilo_modelled_pct: 9.74,
          broad_slack_u6_or_lu4_pct: 7.89,
          broad_slack_metric_note: 'BLS U-6',
          lu2_ilo_modelled_pct: 5.2,
          prime_age_epop_25_54_pct: 80.62,
          cn_epop_25plus_ilo_modelled_pct: null,
          ifr_robot_density_per_10k: 323
        }
      ],
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      { 2030: 0.03, 2035: 0.15, 2040: 0.25 },
      { 2030: 1, 2035: 0.495, 2040: 0.5 }
    )
    expect(trajectories.length).toBe(9)
    for (const row of trajectories) {
      expect(row.grossPhysSpofCappedPct).toBeLessThanOrEqual(row.grossPhysUnconstrainedPct)
      expect(row.projectedU3SpofCappedPct).toBeLessThanOrEqual(row.projectedU3UnconstrainedPct)
      expect(row.dualFrontRhoEffective).toBeLessThanOrEqual(row.singleFrontRhoBase)
    }
  })

  test('OECD partial CIT recapture is strictly less than labor-tax loss whenever tau_CIT < tau_labor', () => {
    const matrix = computeOecdFiscalCliffMatrix(
      OECD_S13_TAX_PROFILES_2022,
      [-2.0, -4.5, -8.5],
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      49.754
    )
    expect(matrix.length).toBe(12)
    for (const row of matrix) {
      expect(row.grossLaborTaxShockPct).toBeLessThan(0)
      expect(row.partialCitRecapturePct).toBeGreaterThan(0)
      expect(row.partialCitRecapturePct).toBeLessThan(Math.abs(row.grossLaborTaxShockPct))
      expect(row.netRevenueShockPct).toBeLessThan(0)
    }
    const de = matrix.find((r) => r.wbCode === 'DEU' && r.laborShareShockPp === -4.5)
    const kr = matrix.find((r) => r.wbCode === 'KOR' && r.laborShareShockPp === -4.5)
    expect(de).toBeDefined()
    expect(kr).toBeDefined()
    if (de && kr) {
      expect(kr.citRecaptureRatioPct).toBeGreaterThan(de.citRecaptureRatioPct)
      expect(de.doubleSqueeze2040NetPct).toBeLessThan(de.netRevenueShockPct)
    }
  })

  test('live SQLite integration preserves non-pooling, zero Brier odds, 9 sectors, 6 economies, 4 OECD profiles, and zero NaN/Infinity', () => {
    const report = analyzeDualFrontEquilibrium(DB_PATH)
    expect(report.sectors.length).toBe(9)
    expect(report.demographicAnchors.length).toBe(6)
    expect(report.oecdTaxProfiles.length).toBe(4)
    expect(report.trajectories.length).toBe(54)
    expect(report.oecdFiscalMatrix.length).toBe(12)
    expect(report.kaleckianDualFront.length).toBe(9)
    expect(report.fiscalRedesignChannels.length).toBe(4)
    expect(report.hypotheses.length).toBe(3)
    expect(report.evidenceBoundaries.pooledCrossCountryMean).toBeNull()
    expect(report.evidenceBoundaries.pooledCrossSectorMean).toBeNull()
    expect(report.evidenceBoundaries.subjectiveBrierProbabilitiesAssigned).toBe(false)
    expect(report.usMacroAnchors.dualExposedSocCount).toBe(3)
    expect(report.usMacroAnchors.aiRevHurdleLowUsdB).toBeCloseTo(1014.01, 2)
    expect(report.usMacroAnchors.aiRevHurdleHighUsdB).toBeCloseTo(1861.98, 2)
    expect(report.usMacroAnchors.spofCap2035ScaleFactor).toBeGreaterThan(0)
    expect(report.usMacroAnchors.spofCap2035ScaleFactor).toBeLessThanOrEqual(1)

    const serialized = JSON.stringify(report)
    expect(serialized).not.toContain('NaN')
    expect(serialized).not.toContain('Infinity')
  })
})
