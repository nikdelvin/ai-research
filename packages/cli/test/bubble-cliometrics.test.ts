import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'
import {
  analyzeHistoricalBubbles,
  type BubbleViewRow,
  computeCompletedCycleBenchmarks,
  computeMultiAxisSimilarity,
  computeShillerDistributionStats
} from '../src/bubble-cliometrics.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

const assertNoInvalidNumbers = (obj: unknown, path = 'root'): void => {
  if (typeof obj === 'number') {
    expect(Number.isFinite(obj), `Expected finite number at ${path}, got ${obj}`).toBe(true)
    return
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      assertNoInvalidNumbers(item, `${path}[${idx}]`)
    })
    return
  }
  if (obj !== null && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      assertNoInvalidNumbers(v, `${path}.${k}`)
    }
  }
}

describe('P4.22 historical tech-bubble cliometrics engine', () => {
  test('pure distribution and completed-cycle helpers exclude ongoing cycles and preserve finite invariants', () => {
    const shiller = computeShillerDistributionStats([
      {
        period: '1929-09',
        shiller_cape: 32.56,
        shiller_tr_cape: 39.5,
        shiller_excess_cape_yield_pct: -0.61,
        shiller_real_price: 611.42,
        shiller_gs10_pct: 3.39,
        real_10y_yield_pct: null,
        hy_credit_spread_bps: null,
        ig_credit_spread_bps: null,
        baa_10y_spread_bps: null,
        index_top10_concentration_pct: null,
        index_top10_securities_pct: null
      },
      {
        period: '1932-06',
        shiller_cape: 5.57,
        shiller_tr_cape: 7.24,
        shiller_excess_cape_yield_pct: 12.41,
        shiller_real_price: 118.53,
        shiller_gs10_pct: 3.53,
        real_10y_yield_pct: null,
        hy_credit_spread_bps: null,
        ig_credit_spread_bps: null,
        baa_10y_spread_bps: null,
        index_top10_concentration_pct: null,
        index_top10_securities_pct: null
      }
    ])
    expect(shiller.drawdowns[0]?.realDrawdownPct).toBe(80.61)
    expect(shiller.anchors.find((a) => a.period === '1929-09')?.capePctRankStrict).toBe(50)

    const syntheticRow = (overrides: Partial<BubbleViewRow>): BubbleViewRow => ({
      id: 'x',
      name: 'x',
      era_start_year: 1995,
      peak_year: 2000,
      trough_year: 2002,
      peak_capex_pct_gdp_low: 1,
      peak_capex_pct_gdp_high: 2,
      capex_pct_gdp_mid: 1.5,
      capex_gdp_scope_note: null,
      asset_useful_life_years: 20,
      asset_useful_life_years_low: 15,
      asset_useful_life_years_high: 25,
      asset_survival_class: 'multi_decade_physical',
      asset_life_ratio_vs_ai: 4.44,
      buildout_to_productivity_lag_years: 12,
      equity_drawdown_pct: 80,
      broad_market_drawdown_pct: 46.82,
      equity_drawdown_scope: null,
      debt_default_severity: 'severe',
      investor_patience_quarters: 18,
      is_ongoing_cycle: 0,
      elapsed_or_completed_patience_quarters: 18,
      peak_shiller_cape: 44.2,
      trough_shiller_cape: 21.21,
      shiller_cape_vs_2026_peak_pct: 7.57,
      peak_excess_cape_yield_pct: -1.09,
      peak_index_top10_concentration_pct: null,
      peak_real_10y_yield_pct: null,
      peak_credit_spread_bps: 173,
      trough_credit_spread_bps: 382,
      credit_spread_widening_bps: 209,
      financing_regime: 'vendor_financing_and_hy_telecom_debt',
      vendor_or_shadow_financing_intensity: 'extreme',
      linked_long_wave_id: 'wave-5-ict-microprocessors',
      long_wave_number: 5,
      perez_phase_classification: 'installation_frenzy_to_crash',
      red_flag_count: 3,
      source_count: 5,
      latest_ai_2026q3_b935_pct_gdp: 1.552,
      latest_ai_2026q3_b935_dc_pct_gdp: 1.822,
      latest_ai_2026q3_ict_pct_gdp: 5.382,
      latest_ai_2026_12_cape: 38.33,
      latest_ai_2026_12_hy_oas_bps: 355,
      latest_ai_2026_12_ig_oas_bps: 96,
      latest_ai_2026_12_baa10y_bps: 158,
      latest_ai_2026_12_real_10y_yield_pct: 2.86,
      ...overrides
    })

    const benches = computeCompletedCycleBenchmarks([
      syntheticRow({ id: 'a', investor_patience_quarters: 10, elapsed_or_completed_patience_quarters: 10 }),
      syntheticRow({ id: 'b', investor_patience_quarters: 18, elapsed_or_completed_patience_quarters: 18 }),
      syntheticRow({ id: 'c', investor_patience_quarters: 26, elapsed_or_completed_patience_quarters: 26 }),
      syntheticRow({
        id: 'ai-cycle-2022-present',
        era_start_year: 2022,
        peak_year: null,
        trough_year: null,
        debt_default_severity: 'ongoing',
        is_ongoing_cycle: 1,
        investor_patience_quarters: null,
        elapsed_or_completed_patience_quarters: 16
      })
    ])
    expect(benches.completedCount).toBe(3)
    expect(benches.ongoingExcludedIds).toEqual(['ai-cycle-2022-present'])
    expect(benches.investorPatienceQuarters.median).toBe(18)
    expect(benches.aiElapsedQuartersSince2022Q4).toBe(16)

    const sim = computeMultiAxisSimilarity([
      syntheticRow({ id: 't1', capex_pct_gdp_mid: 1.4, asset_useful_life_years: 25, peak_shiller_cape: 44.2 }),
      syntheticRow({
        id: 't2',
        capex_pct_gdp_mid: 0.15,
        asset_useful_life_years: 4,
        peak_shiller_cape: 38.58,
        vendor_or_shadow_financing_intensity: 'low'
      }),
      syntheticRow({
        id: 'ai-cycle-2022-present',
        capex_pct_gdp_mid: 2.185,
        asset_useful_life_years: 4.5,
        peak_shiller_cape: 41.09,
        vendor_or_shadow_financing_intensity: 'high',
        is_ongoing_cycle: 1
      })
    ])
    expect(sim.leaveOneOutSensitivity.length).toBe(4)
    expect(sim.nearestAnalogByAxis.find((a) => a.axis.includes('Useful Life'))?.nearestBubbleId).toBe('t2')
    assertNoInvalidNumbers(sim)
  })

  test('live SQLite report matches exact Shiller, 4-tier GDP ladder, patience clock, and zero-NaN invariants', () => {
    const report = analyzeHistoricalBubbles(DB_PATH)
    assertNoInvalidNumbers(report)
    expect(report.cycles.length).toBe(8)
    expect(report.completedBenchmarks.completedCount).toBe(7)
    expect(report.completedBenchmarks.investorPatienceQuarters.median).toBe(18)
    expect(report.completedBenchmarks.aiElapsedQuartersSince2022Q4).toBe(16)
    expect(report.completedBenchmarks.aiElapsedQuartersSince2024Q1).toBe(12)
    expect(report.completedBenchmarks.investorPatienceQuarters.values).toEqual([10, 14, 16, 18, 20, 24, 26])

    expect(report.shillerDistribution.totalMonths).toBe(1752)
    const pk26 = report.shillerDistribution.anchors.find((a) => a.period === '2026-08')
    const cur26 = report.shillerDistribution.anchors.find((a) => a.period === '2026-12')
    expect(pk26?.cape).toBe(41.09)
    expect(pk26?.capePctRankStrict).toBe(98.92)
    expect(cur26?.cape).toBe(38.33)
    expect(cur26?.capePctRankStrict).toBe(97.77)

    const y034 = report.capexGdpLadder.tiers.find((t) => t.seriesId === 'Y034RC1Q027SBEA')
    const b985 = report.capexGdpLadder.tiers.find((t) => t.seriesId === 'B985RC1Q027SBEA')
    const a679 = report.capexGdpLadder.tiers.find((t) => t.seriesId === 'A679RC1Q027SBEA')
    const b935dc = report.capexGdpLadder.tiers.find((t) => t.seriesId === 'B935_PLUS_C30_DC')
    expect(y034?.value2026Q3PctGdp).toBe(2.844)
    expect(y034?.deltaVs2000Q4Pp).toBe(-0.068)
    expect(b985?.value2026Q3PctGdp).toBe(2.538)
    expect(b985?.deltaVs2000Q4Pp).toBe(0.989)
    expect(a679?.value2026Q3PctGdp).toBe(5.382)
    expect(b935dc?.value2026Q3PctGdp).toBe(1.822)

    expect(report.scenarios2027To2030.length).toBe(3)
    expect(report.academicDisclaimer.toLowerCase()).toContain('not investment advice')
    expect(report.multiAxisSimilarity.leaveOneOutSensitivity.length).toBe(4)

    expect(report.p421LiveAnchors.patience2026RaisedCount).toBe(7)
    expect(report.p421LiveAnchors.patience2026RaisedMean1dPct).toBe(-2.1)
    expect(report.p421LiveAnchors.patience2026RaisedMean5dPct).toBe(-5.28)
    expect(report.p421LiveAnchors.patience2026MaintainedCount).toBe(3)
    expect(report.p421LiveAnchors.patience2026MaintainedMean1dPct).toBe(5.88)
    expect(report.p421LiveAnchors.patience2026MaintainedMean5dPct).toBe(10.99)
    expect(report.p421LiveAnchors.patience2026FiveDayPermP).toBe(0.0083)
  })
})
