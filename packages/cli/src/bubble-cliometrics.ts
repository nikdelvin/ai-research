import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { analyzeMacroDebt } from './macro-debt-analysis.ts'

export const ACADEMIC_DISCLAIMER_BUBBLES =
  'Academic economic research anchored in audited public filings, Robert Shiller IE data, and FRED/BEA/Census series — strictly NOT investment advice, valuation target, or market-timing prediction. Zero Brier crash probabilities are assigned in P4.22 (deferred to P4.32).'

export interface BubbleViewRow {
  readonly id: string
  readonly name: string
  readonly era_start_year: number
  readonly peak_year: number | null
  readonly trough_year: number | null
  readonly peak_capex_pct_gdp_low: number
  readonly peak_capex_pct_gdp_high: number
  readonly capex_pct_gdp_mid: number
  readonly capex_gdp_scope_note: string | null
  readonly asset_useful_life_years: number
  readonly asset_useful_life_years_low: number | null
  readonly asset_useful_life_years_high: number | null
  readonly asset_survival_class: string | null
  readonly asset_life_ratio_vs_ai: number
  readonly buildout_to_productivity_lag_years: number | null
  readonly equity_drawdown_pct: number | null
  readonly broad_market_drawdown_pct: number | null
  readonly equity_drawdown_scope: string | null
  readonly debt_default_severity: string
  readonly investor_patience_quarters: number | null
  readonly is_ongoing_cycle: number
  readonly elapsed_or_completed_patience_quarters: number
  readonly peak_shiller_cape: number | null
  readonly trough_shiller_cape: number | null
  readonly shiller_cape_vs_2026_peak_pct: number | null
  readonly peak_excess_cape_yield_pct: number | null
  readonly peak_index_top10_concentration_pct: number | null
  readonly peak_real_10y_yield_pct: number | null
  readonly peak_credit_spread_bps: number | null
  readonly trough_credit_spread_bps: number | null
  readonly credit_spread_widening_bps: number | null
  readonly financing_regime: string | null
  readonly vendor_or_shadow_financing_intensity: string | null
  readonly linked_long_wave_id: string | null
  readonly long_wave_number: number | null
  readonly perez_phase_classification: string | null
  readonly red_flag_count: number
  readonly source_count: number
  readonly latest_ai_2026q3_b935_pct_gdp: number
  readonly latest_ai_2026q3_b935_dc_pct_gdp: number
  readonly latest_ai_2026q3_ict_pct_gdp: number
  readonly latest_ai_2026_12_cape: number
  readonly latest_ai_2026_12_hy_oas_bps: number
  readonly latest_ai_2026_12_ig_oas_bps: number
  readonly latest_ai_2026_12_baa10y_bps: number
  readonly latest_ai_2026_12_real_10y_yield_pct: number
}

export interface Sp500MonthlyRow {
  readonly period: string
  readonly shiller_cape: number | null
  readonly shiller_tr_cape: number | null
  readonly shiller_excess_cape_yield_pct: number | null
  readonly shiller_real_price: number | null
  readonly shiller_gs10_pct: number | null
  readonly real_10y_yield_pct: number | null
  readonly hy_credit_spread_bps: number | null
  readonly ig_credit_spread_bps: number | null
  readonly baa_10y_spread_bps: number | null
  readonly index_top10_concentration_pct: number | null
  readonly index_top10_securities_pct: number | null
}

export interface MacroSeriesSimpleRow {
  readonly series_id: string
  readonly period: string
  readonly value: number
  readonly period_granularity: string | null
}

export interface DistributionMomentSummary {
  readonly n: number
  readonly mean: number
  readonly median: number
  readonly sampleSd: number
  readonly min: number
  readonly max: number
}

export interface ShillerAnchorPoint {
  readonly period: string
  readonly label: string
  readonly cape: number | null
  readonly capePctRankStrict: number | null
  readonly capeZScore: number | null
  readonly trCape: number | null
  readonly trCapePctRankStrict: number | null
  readonly ecyPct: number | null
  readonly ecyPctRankStrict: number | null
  readonly gs10Pct: number | null
  readonly real10yYieldPct: number | null
  readonly baa10yBps: number | null
  readonly hyOasBps: number | null
  readonly igOasBps: number | null
  readonly realPrice: number | null
}

export interface RealDrawdownSummary {
  readonly label: string
  readonly peakPeriod: string
  readonly peakRealPrice: number
  readonly troughPeriod: string
  readonly troughRealPrice: number
  readonly realDrawdownPct: number
  readonly isOngoingPullback: boolean
}

export interface ShillerDistributionReport {
  readonly totalMonths: number
  readonly startPeriod: string
  readonly endPeriod: string
  readonly capeStats: DistributionMomentSummary
  readonly trCapeStats: DistributionMomentSummary
  readonly ecyStats: DistributionMomentSummary
  readonly anchors: readonly ShillerAnchorPoint[]
  readonly drawdowns: readonly RealDrawdownSummary[]
}

export interface CapexGdpTierRow {
  readonly tier: string
  readonly seriesId: string
  readonly label: string
  readonly scopeNote: string
  readonly value2000Q4PctGdp: number | null
  readonly value2026Q3UsdB: number
  readonly value2026Q3PctGdp: number
  readonly deltaVs2000Q4Pp: number | null
}

export interface CapexGdpFourTierLadder {
  readonly nominalGdp2000Q4UsdB: number
  readonly nominalGdp2026Q3UsdB: number
  readonly oct2026pDcConstructionSaarUsdB: number | null
  readonly oct2026pDcPctOfQ3Gdp: number | null
  readonly pnfi2000Q4PctGdp: number
  readonly pnfi2026Q3PctGdp: number
  readonly beaAliasWarning: string
  readonly tiers: readonly CapexGdpTierRow[]
}

export interface NumericRangeSummary {
  readonly n: number
  readonly min: number
  readonly median: number
  readonly mean: number
  readonly max: number
}

export interface CompletedCycleBenchmarks {
  readonly completedCount: number
  readonly ongoingExcludedIds: readonly string[]
  readonly capexPctGdpMid: NumericRangeSummary
  readonly assetUsefulLifeYears: NumericRangeSummary
  readonly buildoutToProductivityLagYears: NumericRangeSummary
  readonly sectorEquityDrawdownPct: NumericRangeSummary
  readonly broadMarketRealDrawdownPct: NumericRangeSummary
  readonly investorPatienceQuarters: NumericRangeSummary & { readonly values: readonly number[] }
  readonly aiElapsedQuartersSince2022Q4: number
  readonly aiElapsedQuartersSince2024Q1: number
  readonly aiElapsedMinusCompletedMedianQuarters: number
}

export interface SimilarityRankingEntry {
  readonly id: string
  readonly name: string
  readonly distance: number
  readonly nAxesUsed: number
  readonly axesUsed: readonly string[]
}

export interface NearestAnalogByAxis {
  readonly axis: string
  readonly aiValueLabel: string
  readonly nearestBubbleId: string | null
  readonly nearestBubbleName: string
  readonly analogValueLabel: string
  readonly note: string
}

export interface LeaveOneOutSensitivityRow {
  readonly droppedAxis: string
  readonly top1Id: string
  readonly top1Distance: number
  readonly top2Id: string
  readonly top2Distance: number
}

export interface MultiAxisSimilarityReport {
  readonly equalWeightRanking: readonly SimilarityRankingEntry[]
  readonly leaveOneOutSensitivity: readonly LeaveOneOutSensitivityRow[]
  readonly nearestAnalogByAxis: readonly NearestAnalogByAxis[]
}

export interface CycleScenarioTemplate {
  readonly scenarioId:
    | 'soft_landing_earnings_absorption'
    | 'prolonged_digestion_and_capex_moderation'
    | 'credit_tightening_and_capex_reset'
  readonly label: string
  readonly regimeMapping: readonly string[]
  readonly historicalAnalogNote: string
  readonly observableTriggers: readonly string[]
  readonly equityAndCapexProfile: string
  readonly survivingPerezAssets: string
}

export interface ConcentrationSnapshotRow {
  readonly period: string
  readonly tickerOrIndex: string
  readonly top10IssuerMergedPct: number | null
  readonly top10SecuritiesPct: number | null
}

export interface BubbleCliometricsReport {
  readonly academicDisclaimer: string
  readonly evidenceTierNote: string
  readonly cycles: readonly BubbleViewRow[]
  readonly shillerDistribution: ShillerDistributionReport
  readonly capexGdpLadder: CapexGdpFourTierLadder
  readonly completedBenchmarks: CompletedCycleBenchmarks
  readonly multiAxisSimilarity: MultiAxisSimilarityReport
  readonly concentrationHistory: readonly ConcentrationSnapshotRow[]
  readonly p421LiveAnchors: {
    readonly fiveHyperscalerTtmCapexUsdB: number
    readonly fiveHyperscalerTtmOcfUsdB: number
    readonly fiveHyperscalerTtmFcfUsdB: number
    readonly fiveHyperscalerTtmEbitdaUsdB: number
    readonly fiveHyperscalerTier3Pv70UsdB: number
    readonly fiveHyperscalerTier3Pv70ToEbitda: number
    readonly fiveHyperscalerTier4NominalUsdB: number
    readonly fiveHyperscalerTier4NominalToEbitda: number
    readonly netContingentOffBsPoolUsdB: number
    readonly nvdaNonOverlappingBackstopsUsdB: number
    readonly sixFirmMarketCapUsdT: number
    readonly nvidiaTrailingPe: number | null
    readonly nvidiaTtmNetIncomeUsdB: number | null
    readonly patience2026RaisedCount: number
    readonly patience2026RaisedMean1dPct: number | null
    readonly patience2026RaisedMean5dPct: number | null
    readonly patience2026MaintainedCount: number
    readonly patience2026MaintainedMean1dPct: number | null
    readonly patience2026MaintainedMean5dPct: number | null
    readonly patience2026FiveDayPermP: number | null
    readonly metaRaisedShare: { readonly metaCount: number; readonly totalRaised: number }
  }
  readonly scenarios2027To2030: readonly CycleScenarioTemplate[]
}

const roundTo = (value: number, decimals = 2): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const computeMoments = (raw: readonly number[]): DistributionMomentSummary => {
  if (raw.length === 0) {
    throw new Error('Cannot compute distribution moments of empty array')
  }
  const sorted = [...raw].sort((a, b) => a - b)
  const n = sorted.length
  const mean = sorted.reduce((acc, v) => acc + v, 0) / n
  const mid = Math.floor(n / 2)
  const median = n % 2 === 1 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
  const variance = n > 1 ? sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0
  return {
    n,
    mean: roundTo(mean, 4),
    median: roundTo(median, 4),
    sampleSd: roundTo(Math.sqrt(variance), 4),
    min: roundTo(sorted[0] ?? 0, 4),
    max: roundTo(sorted[n - 1] ?? 0, 4)
  }
}

const computeRange = (raw: readonly number[], decimals = 2): NumericRangeSummary => {
  const m = computeMoments(raw)
  return {
    n: m.n,
    min: roundTo(m.min, decimals),
    median: roundTo(m.median, decimals),
    mean: roundTo(m.mean, decimals),
    max: roundTo(m.max, decimals)
  }
}

const strictPctRank = (values: readonly number[], target: number | null): number | null => {
  if (target === null || values.length === 0) return null
  let below = 0
  for (const v of values) {
    if (v < target) below += 1
  }
  return roundTo((below / values.length) * 100, 2)
}

const zScore = (stats: DistributionMomentSummary, target: number | null): number | null => {
  if (target === null || stats.sampleSd === 0) return null
  return roundTo((target - stats.mean) / stats.sampleSd, 2)
}

const ANCHOR_SPECS: readonly { period: string; label: string }[] = [
  { period: '1929-09', label: '1929 Crash Peak' },
  { period: '1999-12', label: 'Dot-Com CAPE Peak (#1)' },
  { period: '2007-06', label: 'Pre-GFC / Cleantech Peak' },
  { period: '2021-11', label: 'ZIRP / AV Wave Peak' },
  { period: '2026-08', label: 'AI Cycle Peak-to-Date (#2)' },
  { period: '2026-10', label: 'AI Tightest ECY Trough' },
  { period: '2026-12', label: 'Latest Observed Month' }
]

const DRAWDOWN_SPECS: readonly { label: string; peakPeriod: string; troughPeriod: string; ongoing: boolean }[] = [
  { label: '1929-1932 Great Depression', peakPeriod: '1929-09', troughPeriod: '1932-06', ongoing: false },
  { label: '2000-2003 Dot-Com / Telecom', peakPeriod: '2000-08', troughPeriod: '2003-02', ongoing: false },
  { label: '2007-2009 GFC / Cleantech', peakPeriod: '2007-10', troughPeriod: '2009-03', ongoing: false },
  { label: '2021-2022 ZIRP Unwind / AV', peakPeriod: '2021-11', troughPeriod: '2022-10', ongoing: false },
  { label: '2026 AI Cycle Pullback-to-Date', peakPeriod: '2026-08', troughPeriod: '2026-12', ongoing: true }
]

export const computeShillerDistributionStats = (rows: readonly Sp500MonthlyRow[]): ShillerDistributionReport => {
  const ordered = [...rows].sort((a, b) => a.period.localeCompare(b.period))
  const byPeriod = new Map<string, Sp500MonthlyRow>()
  for (const r of ordered) byPeriod.set(r.period, r)

  const capeVals = ordered.map((r) => r.shiller_cape).filter((v): v is number => v !== null)
  const trCapeVals = ordered.map((r) => r.shiller_tr_cape).filter((v): v is number => v !== null)
  const ecyVals = ordered.map((r) => r.shiller_excess_cape_yield_pct).filter((v): v is number => v !== null)

  const capeStats = computeMoments(capeVals)
  const trCapeStats = computeMoments(trCapeVals)
  const ecyStats = computeMoments(ecyVals)

  const anchors: ShillerAnchorPoint[] = ANCHOR_SPECS.map((spec) => {
    const r = byPeriod.get(spec.period)
    return {
      period: spec.period,
      label: spec.label,
      cape: r?.shiller_cape ?? null,
      capePctRankStrict: strictPctRank(capeVals, r?.shiller_cape ?? null),
      capeZScore: zScore(capeStats, r?.shiller_cape ?? null),
      trCape: r?.shiller_tr_cape ?? null,
      trCapePctRankStrict: strictPctRank(trCapeVals, r?.shiller_tr_cape ?? null),
      ecyPct: r?.shiller_excess_cape_yield_pct ?? null,
      ecyPctRankStrict: strictPctRank(ecyVals, r?.shiller_excess_cape_yield_pct ?? null),
      gs10Pct: r?.shiller_gs10_pct ?? null,
      real10yYieldPct: r?.real_10y_yield_pct ?? null,
      baa10yBps: r?.baa_10y_spread_bps ?? null,
      hyOasBps: r?.hy_credit_spread_bps ?? null,
      igOasBps: r?.ig_credit_spread_bps ?? null,
      realPrice: r?.shiller_real_price ?? null
    }
  })

  const drawdowns: RealDrawdownSummary[] = []
  for (const spec of DRAWDOWN_SPECS) {
    const pk = byPeriod.get(spec.peakPeriod)?.shiller_real_price
    const tr = byPeriod.get(spec.troughPeriod)?.shiller_real_price
    if (pk !== undefined && pk !== null && tr !== undefined && tr !== null && pk > 0) {
      drawdowns.push({
        label: spec.label,
        peakPeriod: spec.peakPeriod,
        peakRealPrice: roundTo(pk, 2),
        troughPeriod: spec.troughPeriod,
        troughRealPrice: roundTo(tr, 2),
        realDrawdownPct: roundTo(((pk - tr) / pk) * 100, 2),
        isOngoingPullback: spec.ongoing
      })
    }
  }

  return {
    totalMonths: ordered.length,
    startPeriod: ordered[0]?.period ?? '',
    endPeriod: ordered[ordered.length - 1]?.period ?? '',
    capeStats,
    trCapeStats,
    ecyStats,
    anchors,
    drawdowns
  }
}

export const computeCapexGdpFourTierLadder = (
  macroRows: readonly MacroSeriesSimpleRow[],
  fiveHyperscalerTtmCapexUsdB: number,
  fiveHyperscalerLatestQAnnCapexUsdB: number
): CapexGdpFourTierLadder => {
  const lookup = (seriesId: string, period: string): number | null => {
    const found = macroRows.find((r) => r.series_id === seriesId && r.period === period)
    return found ? found.value : null
  }
  const gdp2000 = lookup('GDP', '2000-Q4') ?? 0
  const gdp2026 = lookup('GDP', '2026-Q3') ?? 0
  const oct26pDc = lookup('CENSUS_C30_DATA_CENTER', '2026-10')

  const makeRow = (
    tier: string,
    seriesId: string,
    pctSeriesId: string | null,
    label: string,
    scopeNote: string,
    override2026UsdB?: number
  ): CapexGdpTierRow => {
    const v2000Pct = pctSeriesId ? lookup(pctSeriesId, '2000-Q4') : null
    const v2026Usd = override2026UsdB ?? lookup(seriesId, '2026-Q3') ?? 0
    const v2026Pct =
      override2026UsdB !== undefined && gdp2026 > 0
        ? roundTo((override2026UsdB / gdp2026) * 100, 3)
        : ((pctSeriesId ? lookup(pctSeriesId, '2026-Q3') : null) ?? 0)
    return {
      tier,
      seriesId,
      label,
      scopeNote,
      value2000Q4PctGdp: v2000Pct,
      value2026Q3UsdB: roundTo(v2026Usd, 3),
      value2026Q3PctGdp: roundTo(v2026Pct, 3),
      deltaVs2000Q4Pp: v2000Pct !== null ? roundTo(v2026Pct - v2000Pct, 3) : null
    }
  }

  return {
    nominalGdp2000Q4UsdB: roundTo(gdp2000, 3),
    nominalGdp2026Q3UsdB: roundTo(gdp2026, 3),
    oct2026pDcConstructionSaarUsdB: oct26pDc !== null ? roundTo(oct26pDc, 3) : null,
    oct2026pDcPctOfQ3Gdp: oct26pDc !== null && gdp2026 > 0 ? roundTo((oct26pDc / gdp2026) * 100, 3) : null,
    pnfi2000Q4PctGdp: roundTo(lookup('PNFI_PCT_GDP', '2000-Q4') ?? 0, 3),
    pnfi2026Q3PctGdp: roundTo(lookup('PNFI_PCT_GDP', '2026-Q3') ?? 0, 3),
    beaAliasWarning:
      'Read directly from macro_labor_series by FRED series_id: official BEA labels Y034RC1Q027SBEA as Information Processing Equipment (2.844%, -0.068 pp vs 2000-Q4 2.912%) and B985RC1Q027SBEA as IPP Software (2.538%, +0.989 pp vs 2000-Q4 1.549%). Aligned at root cause in fred-bls.ts and v_macro_capex_and_labor_share (info_proc_equip_* / software_*) as of Phase 4 Red-Team R7.',
    tiers: [
      makeRow(
        'Tier 1 (Domestic Narrow)',
        'B935RC1Q027SBEA',
        'B935RC1Q027SBEA_PCT_GDP',
        'BEA Computers & Peripheral Equipment',
        'US domestic BEA hardware series; excludes data-center shell structures.'
      ),
      makeRow(
        'Tier 2 (Domestic AI Core)',
        'B935_PLUS_C30_DC',
        'B935_PLUS_C30_DC_PCT_GDP',
        'BEA Computers + Census C30 Data-Center Construction',
        'US domestic AI hardware plus data-center construction; excludes foreign builds.'
      ),
      makeRow(
        'Tier 2B Memo (Global TTM)',
        'SEC_5_HYPERSCALERS_TTM',
        null,
        '5-Hyperscaler Global CapEx (True-TTM) / US GDP',
        'Cross-border numerator (MSFT/GOOGL/META/AMZN/ORCL incl. non-US & Amazon retail) divided by US GDP.',
        fiveHyperscalerTtmCapexUsdB
      ),
      makeRow(
        'Tier 2B Memo (Global Q-Ann.)',
        'SEC_5_HYPERSCALERS_QANN',
        null,
        '5-Hyperscaler Global CapEx (Latest-Q × 4) / US GDP',
        'Annualized latest-quarter global run-rate divided by US 2026-Q3 nominal GDP.',
        fiveHyperscalerLatestQAnnCapexUsdB
      ),
      makeRow(
        'Tier 3 (Domestic Broad ICT)',
        'A679RC1Q027SBEA',
        'A679RC1Q027SBEA_PCT_GDP',
        'BEA Broad Private ICT Equipment & Software',
        'Includes ALL US computers, telecom, peripherals, and software (matches Y034+B985).'
      ),
      makeRow(
        'Sub-Series (Info Equip.)',
        'Y034RC1Q027SBEA',
        'Y034RC1Q027SBEA_PCT_GDP',
        'BEA Information Processing Equipment (Official Y034)',
        'Still -0.068 pp BELOW 2000-Q4 (2.912%) despite AI server surge.'
      ),
      makeRow(
        'Sub-Series (Software IPP)',
        'B985RC1Q027SBEA',
        'B985RC1Q027SBEA_PCT_GDP',
        'BEA Private Fixed Investment: Software (Official B985)',
        'Structural shift toward capitalized software (+0.989 pp vs 2000-Q4).'
      )
    ]
  }
}

export const computeCompletedCycleBenchmarks = (cycles: readonly BubbleViewRow[]): CompletedCycleBenchmarks => {
  const completed = cycles.filter((c) => c.is_ongoing_cycle === 0)
  const ongoing = cycles.filter((c) => c.is_ongoing_cycle === 1)
  const patienceVals = completed
    .map((c) => c.investor_patience_quarters)
    .filter((v): v is number => v !== null)
    .sort((a, b) => a - b)
  const patienceStats = computeRange(patienceVals, 2)
  const aiRow = ongoing.find((c) => c.id === 'ai-cycle-2022-present')
  const aiElapsed2022 = aiRow?.elapsed_or_completed_patience_quarters ?? 16
  const aiElapsed2024 = (2026 - 2024) * 4 + 4

  return {
    completedCount: completed.length,
    ongoingExcludedIds: ongoing.map((c) => c.id),
    capexPctGdpMid: computeRange(
      completed.map((c) => c.capex_pct_gdp_mid),
      2
    ),
    assetUsefulLifeYears: computeRange(
      completed.map((c) => c.asset_useful_life_years),
      2
    ),
    buildoutToProductivityLagYears: computeRange(
      completed.map((c) => c.buildout_to_productivity_lag_years).filter((v): v is number => v !== null),
      2
    ),
    sectorEquityDrawdownPct: computeRange(
      completed.map((c) => c.equity_drawdown_pct).filter((v): v is number => v !== null),
      2
    ),
    broadMarketRealDrawdownPct: computeRange(
      completed.map((c) => c.broad_market_drawdown_pct).filter((v): v is number => v !== null),
      2
    ),
    investorPatienceQuarters: {
      ...patienceStats,
      values: patienceVals
    },
    aiElapsedQuartersSince2022Q4: aiElapsed2022,
    aiElapsedQuartersSince2024Q1: aiElapsed2024,
    aiElapsedMinusCompletedMedianQuarters: roundTo(aiElapsed2022 - patienceStats.median, 2)
  }
}

const INTENSITY_ORDINAL: Readonly<Record<string, number>> = {
  low: 1,
  moderate: 2,
  high: 3,
  extreme: 4
}

const SEVERITY_ORDINAL: Readonly<Record<string, number>> = {
  low: 1,
  moderate: 2,
  severe: 3
}

type SimAxisKey = 'capex_gdp_mid' | 'asset_useful_life_years' | 'peak_shiller_cape' | 'vendor_shadow_intensity'

const ALL_SIM_AXES: readonly SimAxisKey[] = [
  'capex_gdp_mid',
  'asset_useful_life_years',
  'peak_shiller_cape',
  'vendor_shadow_intensity'
]

const extractAxisValue = (row: BubbleViewRow, axis: SimAxisKey): number | null => {
  if (axis === 'capex_gdp_mid') return row.capex_pct_gdp_mid
  if (axis === 'asset_useful_life_years') return row.asset_useful_life_years
  if (axis === 'peak_shiller_cape') return row.peak_shiller_cape
  const v = row.vendor_or_shadow_financing_intensity
  return v ? (INTENSITY_ORDINAL[v] ?? null) : null
}

const rankAgainstAi = (cycles: readonly BubbleViewRow[], axes: readonly SimAxisKey[]): SimilarityRankingEntry[] => {
  const ai = cycles.find((c) => c.id === 'ai-cycle-2022-present')
  if (!ai) return []

  const zStats = new Map<SimAxisKey, { mean: number; sd: number }>()
  for (const axis of axes) {
    const vals = cycles.map((c) => extractAxisValue(c, axis)).filter((v): v is number => v !== null)
    const m = computeMoments(vals)
    zStats.set(axis, { mean: m.mean, sd: m.sampleSd > 0 ? m.sampleSd : 1 })
  }

  const rankings: SimilarityRankingEntry[] = []
  for (const c of cycles) {
    if (c.id === 'ai-cycle-2022-present') continue
    let sqSum = 0
    const used: string[] = []
    for (const axis of axes) {
      const av = extractAxisValue(ai, axis)
      const cv = extractAxisValue(c, axis)
      const st = zStats.get(axis)
      if (av === null || cv === null || !st) continue
      const diffZ = (cv - av) / st.sd
      sqSum += diffZ * diffZ
      used.push(axis)
    }
    if (used.length === 0) continue
    rankings.push({
      id: c.id,
      name: c.name,
      distance: roundTo(Math.sqrt(sqSum / used.length), 3),
      nAxesUsed: used.length,
      axesUsed: used
    })
  }
  return rankings.sort((a, b) => a.distance - b.distance)
}

export const computeMultiAxisSimilarity = (cycles: readonly BubbleViewRow[]): MultiAxisSimilarityReport => {
  const equalWeightRanking = rankAgainstAi(cycles, ALL_SIM_AXES)
  const leaveOneOutSensitivity: LeaveOneOutSensitivityRow[] = ALL_SIM_AXES.map((dropped) => {
    const subset = ALL_SIM_AXES.filter((a) => a !== dropped)
    const ranked = rankAgainstAi(cycles, subset)
    return {
      droppedAxis: dropped,
      top1Id: ranked[0]?.id ?? 'none',
      top1Distance: ranked[0]?.distance ?? 0,
      top2Id: ranked[1]?.id ?? 'none',
      top2Distance: ranked[1]?.distance ?? 0
    }
  })

  const ai = cycles.find((c) => c.id === 'ai-cycle-2022-present')
  const completed = cycles.filter((c) => c.id !== 'ai-cycle-2022-present')

  const pickNearestNumeric = (
    getter: (r: BubbleViewRow) => number | null,
    target: number | null
  ): BubbleViewRow | null => {
    if (target === null) return null
    let best: BubbleViewRow | null = null
    let bestDiff = Number.POSITIVE_INFINITY
    for (const c of completed) {
      const v = getter(c)
      if (v === null) continue
      const diff = Math.abs(v - target)
      if (diff < bestDiff) {
        bestDiff = diff
        best = c
      }
    }
    return best
  }

  const nearestCapex = pickNearestNumeric((r) => r.capex_pct_gdp_mid, ai?.capex_pct_gdp_mid ?? null)
  const nearestLife = pickNearestNumeric((r) => r.asset_useful_life_years, ai?.asset_useful_life_years ?? null)
  const nearestCape = pickNearestNumeric((r) => r.peak_shiller_cape, ai?.peak_shiller_cape ?? null)
  const nearestVendor = pickNearestNumeric(
    (r) =>
      r.vendor_or_shadow_financing_intensity
        ? (INTENSITY_ORDINAL[r.vendor_or_shadow_financing_intensity] ?? null)
        : null,
    ai?.vendor_or_shadow_financing_intensity
      ? (INTENSITY_ORDINAL[ai.vendor_or_shadow_financing_intensity] ?? null)
      : null
  )

  const nearestAnalogByAxis: NearestAnalogByAxis[] = [
    {
      axis: 'Core CapEx % GDP (1.55%–2.82%)',
      aiValueLabel: `${ai?.capex_pct_gdp_mid ?? '?'}% mid (broad ICT 5.382%)`,
      nearestBubbleId: nearestCapex?.id ?? null,
      nearestBubbleName: nearestCapex?.name ?? 'Unknown',
      analogValueLabel: nearestCapex ? `${nearestCapex.capex_pct_gdp_mid}% mid` : 'n/a',
      note: 'Core AI hardware+DC resembles 1890s Electrification/1995-2002 Telecom; broad A679 ICT (5.382%) rivals 1840s UK Railways (4%-6%).'
    },
    {
      axis: 'Core Asset Useful Life',
      aiValueLabel: `${ai?.asset_useful_life_years ?? '?'} yr silicon (3-6 yr; ~11.5-15.5 yr blend)`,
      nearestBubbleId: nearestLife?.id ?? null,
      nearestBubbleName: nearestLife?.name ?? 'Unknown',
      analogValueLabel: nearestLife ? `${nearestLife.asset_useful_life_years} yr` : 'n/a',
      note: 'Core GPU obsolescence matches AVs (4 yr), NOT 25-50 yr fiber/rails/grids — inverting classic Perez infrastructure survival.'
    },
    {
      axis: 'Peak Shiller CAPE',
      aiValueLabel: `${ai?.peak_shiller_cape ?? '?'} (2026-08, #2 all-time)`,
      nearestBubbleId: nearestCape?.id ?? null,
      nearestBubbleName: nearestCape?.name ?? 'Unknown',
      analogValueLabel: nearestCape ? `${nearestCape.peak_shiller_cape}` : 'n/a',
      note: '2026-08 CAPE sits only 7.0% below 1999-12 peak (44.20) and above 2021-11 (38.58) & 1929-09 (32.56).'
    },
    {
      axis: 'Vendor / Shadow-Financing Intensity',
      aiValueLabel: `${ai?.vendor_or_shadow_financing_intensity ?? '?'} ($271.1B net contingent + $1.28T leases)`,
      nearestBubbleId: nearestVendor?.id ?? null,
      nearestBubbleName: nearestVendor?.name ?? 'Unknown',
      analogValueLabel: nearestVendor
        ? `${nearestVendor.vendor_or_shadow_financing_intensity} (${nearestVendor.financing_regime})`
        : 'n/a',
      note: 'High off-BS leasing/SPVs echo Insull 1929 holding pyramids (high) and approach 1999-2000 Lucent/Nortel vendor loops (extreme), though GAAP-disclosed.'
    },
    {
      axis: 'Sponsor Operating Cash-Flow Fortress',
      aiValueLabel: '$728.1B/yr 5-hyperscaler OCF (NVDA 16.1× TTM P/E)',
      nearestBubbleId: null,
      nearestBubbleName: 'Unprecedented (No Historical Analog)',
      analogValueLabel: 'Profitless CLECs / startups in prior manias',
      note: 'Core spenders self-fund majority of CapEx from legacy monopolies rather than pure high-yield bonds or scrip equity calls.'
    },
    {
      axis: 'Completed Debt-Default Severity',
      aiValueLabel: 'ongoing (right-censored; HY OAS 355 bps, BAA10Y 158 bps)',
      nearestBubbleId: null,
      nearestBubbleName: 'Unresolved (Excluded from Completed Scoring)',
      analogValueLabel: `Completed median severity ordinal: ${
        computeRange(
          completed.map((c) => SEVERITY_ORDINAL[c.debt_default_severity] ?? 2),
          1
        ).median
      }`,
      note: 'Deliberately excluded from distance calculation to prevent circular right-censoring bias.'
    }
  ]

  return {
    equalWeightRanking,
    leaveOneOutSensitivity,
    nearestAnalogByAxis
  }
}

export const computeNeutral2027To2030Scenarios = (): readonly CycleScenarioTemplate[] => [
  {
    scenarioId: 'soft_landing_earnings_absorption',
    label: 'Scenario 1 — Soft-Landing Earnings Absorption (No Systemic Reset)',
    regimeMapping: ['regime-a-fast-rsi', 'regime-b-jagged-tool-ai'],
    historicalAnalogNote:
      'Diverges from 1847/2000 crashes; resembles 2021-2022 mega-cap digestion or steady industrial cloud absorption without credit freeze.',
    observableTriggers: [
      'Audited incremental net AI gross profit overtakes $1.01T-$1.86T/yr end-user revenue envelope (P4.21)',
      '5-hyperscaler FCF rebounds >+$100B/yr (CapEx/OCF <75%) while SDH100RT holds >=$2.50/hr',
      'HY OAS remains <450 bps; BAA10Y <225 bps; CoreWeave refinances $10.974B 2027 wall <=8%'
    ],
    equityAndCapexProfile:
      'Multiple compression cools CAPE via earnings growth (S&P concentration remains high or broadens); CapEx plateaus at 1.5%-2.2% GDP.',
    survivingPerezAssets: 'Powered shells, interconnects, frontier workflows, and profitable incumbent distribution.'
  },
  {
    scenarioId: 'prolonged_digestion_and_capex_moderation',
    label: 'Scenario 2 — Prolonged Digestion & CapEx Moderation (2001-Style Equity Re-Rating)',
    regimeMapping: ['regime-c-multi-wave-scurves', 'regime-d-physical-institutional-saturation'],
    historicalAnalogNote:
      'Closest to 2000-2003 broad-equity digestion (real S&P drawdown -46.82%) buffered by hyperscaler OCF and 2021-2022 style rate sensitivity.',
    observableTriggers: [
      'Hyperscaler CapEx growth decelerates to -10% to +5% YoY; investor patience stays negative on raises',
      'LBNL 5.08-yr grid queues, transformer backlogs, and local moratoriums slow GW energization >25%',
      'Custom ASICs expand >30% H100e share; HY OAS drifts 450-600 bps; localized neocloud restructurings'
    ],
    equityAndCapexProfile:
      'Sector-led valuation compression (analogous to 2000-2002 / AV SPACs) with low systemic G-SIB contagion; CoreWeave/neocloud equity diluted.',
    survivingPerezAssets:
      'Energized data-center shells, HV substations, nuclear/gas PPAs, and permissive open-weight models subsidizing deployment.'
  },
  {
    scenarioId: 'credit_tightening_and_capex_reset',
    label: 'Scenario 3 — Credit Tightening & CapEx Reset (Localized 2008-Style Shadow-Credit Stress)',
    regimeMapping: ['regime-e-bubble-reset-digestion'],
    historicalAnalogNote:
      'Echoes 1999-2002 telecom vendor/HY unwind overlapping 2008-style private-credit/opaque-insurer duration stress (BIS 143 94x NAIC wedge).',
    observableTriggers: [
      'Hyperscaler CapEx cuts >20% YoY; >=$5B realized RVG/ASC 815 vendor-backstop payouts',
      'SDH100RT drops <$1.50/hr with >=2 additional hyperscalers cutting server lives <=4 yr',
      'BDC non-accruals >4% FV, HY OAS >600 bps (BAA10Y >380 bps), and/or acute SPOF shock (TSMC/Nankai/export halt)'
    ],
    equityAndCapexProfile:
      'Sharp broad-index drawdown driven by 38%-41% top-10 concentration reflexivity plus forced repricing of illiquid private-credit DC/GPU debt.',
    survivingPerezAssets:
      'Restructured distressed shells & grid interconnects acquired cents-on-the-dollar, plus zero-marginal-cost open-weight models.'
  }
]

export const analyzeHistoricalBubbles = (dbPath: string): BubbleCliometricsReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const cycles = db
      .query('SELECT * FROM v_historical_bubble_cliometrics ORDER BY era_start_year ASC')
      .all() as BubbleViewRow[]
    const sp500Rows = db
      .query(
        `SELECT period, shiller_cape, shiller_tr_cape, shiller_excess_cape_yield_pct, shiller_real_price,
                shiller_gs10_pct, real_10y_yield_pct, hy_credit_spread_bps, ig_credit_spread_bps,
                baa_10y_spread_bps, index_top10_concentration_pct, index_top10_securities_pct
         FROM equity_valuations
         WHERE entity_scope = 'market_index' AND ticker_or_index = 'SP500'
         ORDER BY period ASC`
      )
      .all() as Sp500MonthlyRow[]
    const macroRows = db
      .query(
        `SELECT series_id, period, value, period_granularity
         FROM macro_labor_series
         WHERE provider_id = 'fred-bls'
           AND period IN ('2000-Q4', '2026-Q3', '2026-10')
           AND series_id IN (
             'GDP', 'PNFI', 'PNFI_PCT_GDP',
             'A679RC1Q027SBEA', 'A679RC1Q027SBEA_PCT_GDP',
             'B935RC1Q027SBEA', 'B935RC1Q027SBEA_PCT_GDP',
             'B935_PLUS_C30_DC', 'B935_PLUS_C30_DC_PCT_GDP',
             'Y034RC1Q027SBEA', 'Y034RC1Q027SBEA_PCT_GDP',
             'B985RC1Q027SBEA', 'B985RC1Q027SBEA_PCT_GDP',
             'CENSUS_C30_DATA_CENTER', 'CENSUS_C30_DC_PCT_GDP'
           )`
      )
      .all() as MacroSeriesSimpleRow[]
    const concRows = db
      .query(
        `SELECT period, ticker_or_index,
                index_top10_concentration_pct AS top10IssuerMergedPct,
                index_top10_securities_pct AS top10SecuritiesPct
         FROM equity_valuations
         WHERE entity_scope = 'market_index'
           AND ticker_or_index = 'SP500'
           AND index_top10_concentration_pct IS NOT NULL
         ORDER BY period ASC`
      )
      .all() as ConcentrationSnapshotRow[]
    const nvdaRow = db
      .query(
        `SELECT trailing_pe, ttm_net_income_usd_b
         FROM equity_valuations
         WHERE org_id = 'nvidia' AND entity_scope = 'public_company' AND trailing_pe IS NOT NULL
         ORDER BY period DESC LIMIT 1`
      )
      .get() as { trailing_pe: number | null; ttm_net_income_usd_b: number | null } | null

    const debt = analyzeMacroDebt(dbPath)
    const h5 = debt.reconsolidatedLeverage.fiveHyperscalers
    const nvdaIssuer = debt.reconsolidatedLeverage.issuers.find((i) => i.orgId === 'nvidia')
    const raised2026 = debt.investorPatience.cohorts.find((c) => c.label === '2026 raised')
    const maintained2026 = debt.investorPatience.cohorts.find((c) => c.label === '2026 maintained')
    const perm20265d = debt.investorPatience.exactTests.find(
      (t) => t.comparison.includes('2026 maintained vs 2026 raised') && t.metric === '5d'
    )

    return {
      academicDisclaimer: ACADEMIC_DISCLAIMER_BUBBLES,
      evidenceTierNote:
        'E1_DISCLOSED_EXACT for live SQLite series (Shiller IE, FRED/BEA/Census, SEC 10-K/10-Q/8-K/Form 4, VOO/SPY); E5_STRUCTURAL_ESTIMATE for cross-cycle range blends, similarity distances, and 2027-2030 scenario templates.',
      cycles,
      shillerDistribution: computeShillerDistributionStats(sp500Rows),
      capexGdpLadder: computeCapexGdpFourTierLadder(macroRows, h5.ttmCapexUsdB, h5.latestQAnnualizedCapexUsdB),
      completedBenchmarks: computeCompletedCycleBenchmarks(cycles),
      multiAxisSimilarity: computeMultiAxisSimilarity(cycles),
      concentrationHistory: concRows,
      p421LiveAnchors: {
        fiveHyperscalerTtmCapexUsdB: h5.ttmCapexUsdB,
        fiveHyperscalerTtmOcfUsdB: h5.ttmOcfUsdB,
        fiveHyperscalerTtmFcfUsdB: h5.ttmFcfUsdB,
        fiveHyperscalerTtmEbitdaUsdB: h5.ttmEbitdaUsdB,
        fiveHyperscalerTier3Pv70UsdB: h5.tier3Pv70UsdB,
        fiveHyperscalerTier3Pv70ToEbitda: h5.tier3Pv70ToEbitda,
        fiveHyperscalerTier4NominalUsdB: h5.tier4NominalUsdB,
        fiveHyperscalerTier4NominalToEbitda: h5.tier4NominalToEbitda,
        netContingentOffBsPoolUsdB: debt.reconsolidatedLeverage.contingentPoolReconciliation.summedTotalUsdB,
        nvdaNonOverlappingBackstopsUsdB: nvdaIssuer?.nvdaNonOverlappingBackstopsUsdB ?? 0,
        sixFirmMarketCapUsdT: debt.nvidiaConcentrationStress.reverseReflexivity.sixFirmMarketCapUsdT,
        nvidiaTrailingPe: nvdaRow?.trailing_pe ?? null,
        nvidiaTtmNetIncomeUsdB: nvdaRow?.ttm_net_income_usd_b ?? null,
        patience2026RaisedCount: raised2026?.count ?? 0,
        patience2026RaisedMean1dPct: raised2026?.mean1dPct ?? null,
        patience2026RaisedMean5dPct: raised2026?.mean5dPct ?? null,
        patience2026MaintainedCount: maintained2026?.count ?? 0,
        patience2026MaintainedMean1dPct: maintained2026?.mean1dPct ?? null,
        patience2026MaintainedMean5dPct: maintained2026?.mean5dPct ?? null,
        patience2026FiveDayPermP: perm20265d?.permutationTwoSidedP ?? null,
        metaRaisedShare: debt.investorPatience.metaRaisedShare
      },
      scenarios2027To2030: computeNeutral2027To2030Scenarios()
    }
  } finally {
    db.close()
  }
}
