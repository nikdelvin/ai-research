import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scoreForecasts } from '../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzeSaasApocalypse,
  computeCesValueShare as cliCes,
  computeAttentionCongestionCac as cliCongestion,
  computeKendallTau as cliKendall,
  computeMannWhitneyU as cliMwu,
  computeParetoFrontier as cliPareto,
  runSimplexWeightSweep as cliSmaa,
  computeSpearmanRho as cliSpearman
} from '../../../packages/cli/src/saas-apocalypse.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildSaasApocalypseData, NON_INVESTMENT_ADVICE_NOTICE } from '../src/data/builders/saas-apocalypse.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildForecastCsvRows,
  buildPanelCsvRows,
  buildPivotCsvRows,
  buildSaturationCsvRows,
  CANONICAL_PROFILES,
  computeAttentionCongestionCac,
  computeCesValueShare,
  computeKendallTau,
  computeMannWhitneyU,
  computeParetoFrontier,
  computeSpearmanRho,
  filterForecastRows,
  filterPanelRows,
  filterPivotRows,
  filterSaturationRows,
  normalizeWeights,
  runSimplexWeightSweep,
  scoreArchetypesWithWeights,
  softwareCohortHref,
  sourceArchiveHref,
  symRound,
  unpackAnalogs,
  unpackAnnualPanel,
  unpackArchetypes,
  unpackCohortIndexes,
  unpackFindings,
  unpackForecasts,
  unpackIssuers,
  unpackMilestones,
  unpackPricingPivots,
  unpackQuarterlyPanel,
  unpackSaturationSeries
} from '../src/features/saas-apocalypse/saas-apocalypse-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.14 Lens 13 (/lens/13-saas-apocalypse)', () => {
  const cachedData = buildSaasApocalypseData()
  const refReport = analyzeSaasApocalypse(DIST_DB_PATH)
  const refScorecard = scoreForecasts(DIST_DB_PATH).softwareSaasSlice

  test('LENSES[12] is live with v_saas_market_panel at [0] and 15 total lenses', () => {
    const thirteenth = LENSES[12]
    expect(thirteenth?.slug).toBe('13-saas-apocalypse')
    expect(thirteenth?.status).toBe('live')
    expect(thirteenth?.primaryViews[0]).toBe('v_saas_market_panel')
    expect(LENSES.length).toBe(15)
  })

  test('buildSaasApocalypseData matches live SQLite, canonical analyzer, scorer & provenance invariants', () => {
    const m = cachedData.meta
    expect(m.totalMarketRows).toBe(679)
    expect(
      m.annualRowCount + m.quarterlyRowCount + m.matchedBenchmarkRows + m.cohortIndexRowCount + m.pricingPivotRowCount
    ).toBe(679)
    expect(m.annualRowCount).toBe(283)
    expect(m.quarterlyRowCount).toBe(101)
    expect(m.matchedBenchmarkRows).toBe(267)
    expect(m.cohortIndexRowCount).toBe(15)
    expect(m.pricingPivotRowCount).toBe(13)
    expect(m.issuerCount).toBe(40)
    expect(m.quarterlyIssuerCount).toBe(34)
    expect(m.desktopEdaControlCount).toBe(4)
    expect(m.exitedControlCount).toBe(5)
    expect(m.zoominfoMatchedRows).toBe(7)
    expect(m.exactNdrCount).toBe(59)
    expect(m.retiredNdrCount).toBe(30)
    expect(m.sub100NdrCount).toBe(8)
    expect(m.gaapCacCount).toBe(243)
    expect(m.surveyCacCount).toBe(1)
    expect(m.trailingLtmCount).toBe(7)
    expect(m.saturationRowCount).toBe(456)
    expect(m.saturationSeriesCount).toBe(93)
    expect(m.archetypeCount).toBe(9)
    expect(m.analogCount).toBe(54)
    expect(m.analogActiveOrAcquiredCount).toBe(31)
    expect(m.analogNonSurvivorCount).toBe(23)
    expect(m.analogOfflinePerpetualCount).toBe(11)
    expect(m.forecastCount).toBe(31)
    expect(m.forecastPreregisteredCount).toBe(18)
    expect(m.forecastExternalCount).toBe(13)
    expect(m.forecastResolvedCount).toBe(7)
    expect(m.forecastExternalCount - m.forecastResolvedCount).toBe(6)
    expect(m.findingCount).toBe(9)
    expect(m.milestoneCount).toBe(16)
    expect(m.mechanismCount).toBe(2)
    expect(cachedData.mechanisms.every((mc) => mc.empiricalStatus === 'empirically_observed')).toBe(true)

    expect(m.phase11SourceCount).toBe(594)
    expect(m.phase11ShaVerifiedCount).toBe(590)
    expect(m.phase11NullShaCount).toBe(4)
    expect(m.phase11TotalCitations).toBe(859_595)
    expect(m.linkedSourceCount).toBe(289)
    expect(m.linkedSourceShaVerifiedCount).toBe(285)
    expect(m.linkedSourceNullShaCount).toBe(4)

    // Anti-pooling, outlier & scorer locks
    expect(m.pooledSaasEquilibriumScore).toBeNull()
    expect(refReport.pooledSaasEquilibriumScore).toBeNull()
    expect(cachedData.analysis.panelOverview.otherClassificationCount).toBe(0)
    expect(cachedData.analysis.ndrDisclosureAttrition.pairedTestUnderpowered).toBe(true)
    expect(cachedData.analysis.negativeControlContrast.controlSimplexPLast).toBe(1)
    expect(cachedData.analysis.negativeControlContrast.outcomeAgentSimplexPRank8).toBe(1)
    expect(cachedData.analysis.forecastScorecard.totals.totalRows).toBe(refScorecard.totals.totalRows)
    expect(cachedData.analysis.forecastScorecard.retrospectiveSoftwareCalibration.brierSkillScore).toBe(
      refScorecard.retrospectiveSoftwareCalibration.brierSkillScore
    )
    expect(cachedData.analysis.forecastScorecard.retrospectiveSoftwareCalibration.murphyExact?.checkResidual).toBe(0)
  })

  test('0-mismatch SQL unpacker parity across 283 annual, 101 quarterly, 15 indexes, 13 pivots & 456 saturation rows', () => {
    expect(symRound(-9.375, 2)).toBe(-9.38)
    expect(Object.is(symRound(-0.0001, 2), -0)).toBe(false)

    const issuers = unpackIssuers(cachedData.issuers, cachedData.dicts)
    const annual = unpackAnnualPanel(cachedData.annualPanel, issuers, cachedData.dicts)
    const quarterly = unpackQuarterlyPanel(cachedData.quarterlyPanel, issuers, cachedData.dicts)
    const indexes = unpackCohortIndexes(cachedData.cohortIndexes, cachedData.dicts)
    const pivots = unpackPricingPivots(cachedData.pricingPivots, cachedData.dicts)
    const satRows = unpackSaturationSeries(cachedData.saturationSeries, cachedData.dicts)
    const analogs = unpackAnalogs(cachedData.analogs, cachedData.dicts)
    const forecasts = unpackForecasts(cachedData.forecasts, cachedData.dicts)
    const findings = unpackFindings(cachedData.findings, cachedData.dicts)
    const milestones = unpackMilestones(cachedData.milestones, cachedData.dicts)

    expect(issuers.length).toBe(40)
    expect(analogs.length).toBe(54)
    expect(forecasts.length).toBe(31)
    expect(findings.length).toBe(9)
    expect(milestones.length).toBe(16)

    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const sqlEq = db
        .query('SELECT * FROM v_saas_equilibrium_panel ORDER BY org_id ASC, fiscal_year_int ASC')
        .all() as Record<string, unknown>[]
      expect(annual.length).toBe(sqlEq.length)
      expect(annual.length).toBe(283)
      for (let i = 0; i < sqlEq.length; i += 1) {
        const s = sqlEq[i]
        const u = annual[i]
        if (!s || !u) throw new Error(`Missing annual row at ${i}`)
        expect(u.snapshot_id).toBe(s.snapshot_id as string)
        expect(u.ticker_or_cohort).toBe(s.ticker_or_cohort as string)
        expect(u.benchmark_ticker).toBe(s.benchmark_ticker as string | null)
        expect(u.rule_of_x_2x).toBe(s.rule_of_x_2x as number | null)
        expect(u.sm_to_rd_ratio).toBe(s.sm_to_rd_ratio as number | null)
        expect(u.gaap_op_to_fcf_sbc_wedge_pp).toBe(s.gaap_op_to_fcf_sbc_wedge_pp as number | null)
        expect(u.is_rule_of_40_pass).toBe(s.is_rule_of_40_pass as number | null)
        expect(u.ndr_exact_disclosed_pct).toBe(s.ndr_exact_disclosed_pct as number | null)
        expect(u.cac_payback_gaap_implied_mo).toBe(s.cac_payback_gaap_implied_mo as number | null)
        expect(u.ev_multiple_forward_ntm).toBe(s.ev_multiple_forward_ntm as number | null)
      }

      // Check ZI -> GTM bridge explicitly
      const ziRows = annual.filter((r) => r.org_id === 'zoominfo')
      expect(ziRows.length).toBe(7)
      expect(ziRows.every((r) => r.ticker_or_cohort === 'ZI' && r.benchmark_ticker === 'GTM')).toBe(true)

      const sqlQ = db
        .query(
          "SELECT snapshot_id, rule_of_40_pct FROM v_saas_market_panel WHERE period_kind = 'quarterly' ORDER BY org_id ASC, period ASC"
        )
        .all() as { snapshot_id: string; rule_of_40_pct: number | null }[]
      expect(quarterly.length).toBe(sqlQ.length)
      expect(quarterly.length).toBe(101)
      for (let i = 0; i < sqlQ.length; i += 1) {
        expect(quarterly[i]?.snapshot_id).toBe(sqlQ[i]?.snapshot_id)
        expect(quarterly[i]?.rule_of_40_pct).toBe(sqlQ[i]?.rule_of_40_pct)
      }

      const sqlIdx = db
        .query('SELECT COUNT(*) AS n FROM v_saas_benchmarks_and_pivots WHERE is_cohort_index_row = 1')
        .get() as { n: number }
      expect(indexes.length).toBe(sqlIdx.n)
      expect(indexes.length).toBe(15)

      const sqlPiv = db
        .query('SELECT COUNT(*) AS n FROM v_saas_benchmarks_and_pivots WHERE is_ai_pricing_pivot_case = 1')
        .get() as { n: number }
      expect(pivots.length).toBe(sqlPiv.n)
      expect(pivots.length).toBe(13)

      const sqlSat = db
        .query(
          `SELECT panel_dimension, ring, source_regime, segment, metric_name, period, value, signed_value, unit
           FROM v_ai_micro_saas_saturation_panel
           ORDER BY panel_dimension ASC, ring ASC, source_regime ASC, segment ASC, metric_name ASC, period ASC, unit ASC`
        )
        .all() as {
        panel_dimension: string
        ring: string
        source_regime: string
        segment: string
        metric_name: string
        period: string
        value: number
        signed_value: number
        unit: string
      }[]
      const satKey = (r: {
        panel_dimension: string
        ring: string
        source_regime: string
        segment: string
        metric_name: string
        period: string
        unit: string
      }): string =>
        `${r.panel_dimension}\u0000${r.ring}\u0000${r.source_regime}\u0000${r.segment}\u0000${r.metric_name}\u0000${r.period}\u0000${r.unit}`
      const sortedSat = [...satRows].sort((a, b) => {
        const ka = satKey(a)
        const kb = satKey(b)
        return ka < kb ? -1 : ka > kb ? 1 : 0
      })
      expect(sortedSat.length).toBe(sqlSat.length)
      expect(sortedSat.length).toBe(456)
      for (let i = 0; i < sqlSat.length; i += 1) {
        expect(sortedSat[i]?.panel_dimension).toBe(sqlSat[i]?.panel_dimension)
        expect(sortedSat[i]?.ring).toBe(sqlSat[i]?.ring)
        expect(sortedSat[i]?.source_regime).toBe(sqlSat[i]?.source_regime)
        expect(sortedSat[i]?.segment).toBe(sqlSat[i]?.segment)
        expect(sortedSat[i]?.metric_name).toBe(sqlSat[i]?.metric_name)
        expect(sortedSat[i]?.period).toBe(sqlSat[i]?.period)
        expect(sortedSat[i]?.value).toBe(sqlSat[i]?.value)
        expect(sortedSat[i]?.signed_value).toBe(sqlSat[i]?.signed_value)
        expect(sortedSat[i]?.unit).toBe(sqlSat[i]?.unit)
      }
      expect(satRows.some((r) => r.signed_value < 0)).toBe(true)
    } finally {
      db.close()
    }
  })

  test('pure-TS math engine matches packages/cli/src/saas-apocalypse.ts (<= 1e-6)', () => {
    const archetypes = unpackArchetypes(cachedData.archetypes, cachedData.dicts)
    const cliArch = archetypes.map((a) => ({
      ...a,
      activeOrAcquiredCount: a.activeOrAcquiredCount,
      nonSurvivorCount: a.nonSurvivorCount
    }))

    for (const sigma of [0.25, 0.5, 0.75, 1.0, 1.5]) {
      const got = computeCesValueShare(0.5, sigma, 681.8)
      const ref = cliCes(0.5, sigma, 681.8)
      expect(Math.abs(got.distShare - ref.distShare)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(got.codeShare - ref.codeShare)).toBeLessThanOrEqual(1e-6)
    }

    const gotCong = computeAttentionCongestionCac('t', 0.01, 0.15, 0.58)
    const refCong = cliCongestion('t', 0.01, 0.15, 0.58)
    expect(Math.abs(gotCong.cacMultiplier - refCong.cacMultiplier)).toBeLessThanOrEqual(1e-6)

    const gotPar = computeParetoFrontier(archetypes)
    const refPar = cliPareto(cliArch)
    expect(gotPar.paretoOptimalIds).toEqual(refPar.paretoOptimalIds)
    expect(gotPar.strictlyDominatedIds).toEqual(refPar.strictlyDominatedIds)

    const gotSmaa = runSimplexWeightSweep(archetypes, 0.05, 0.05)
    const refSmaa = cliSmaa(cliArch, 0.05, 0.05)
    expect(gotSmaa.gridCount).toBe(969)
    expect(gotSmaa.gridCount).toBe(refSmaa.gridCount)
    for (let i = 0; i < refSmaa.archetypes.length; i += 1) {
      const g = gotSmaa.archetypes[i]
      const r = refSmaa.archetypes[i]
      expect(g?.id).toBe(r?.id)
      expect(Math.abs((g?.pFirst ?? -1) - (r?.pFirst ?? -2))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((g?.pLast ?? -1) - (r?.pLast ?? -2))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((g?.meanRank ?? -1) - (r?.meanRank ?? -2))).toBeLessThanOrEqual(1e-6)
    }

    expect(CANONICAL_PROFILES.length).toBe(6)
    const profile0 = CANONICAL_PROFILES[0]
    const profile2 = CANONICAL_PROFILES[2]
    expect(profile0).toBeDefined()
    expect(profile2).toBeDefined()
    if (!profile0 || !profile2) throw new Error('Expected canonical profiles 0 and 2')
    const eq = scoreArchetypesWithWeights(archetypes, profile0.weights)
    const dist = scoreArchetypesWithWeights(archetypes, profile2.weights)
    const sEq = archetypes.map((a) => eq.find((x) => x.id === a.id)?.score ?? 0)
    const sDist = archetypes.map((a) => dist.find((x) => x.id === a.id)?.score ?? 0)
    expect(Math.abs(computeSpearmanRho(sEq, sDist) - cliSpearman(sEq, sDist))).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(computeKendallTau(sEq, sDist) - cliKendall(sEq, sDist))).toBeLessThanOrEqual(1e-6)

    const gA = [101, 98, 95, 104, 99, 102]
    const gB = [115, 120, 118, 112, 122, 110]
    const gotMwu = computeMannWhitneyU(gA, gB)
    const refMwu = cliMwu(gA, gB)
    expect(Math.abs(gotMwu.z - refMwu.z)).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(gotMwu.pValueTwoSided - refMwu.pValueTwoSided)).toBeLessThanOrEqual(1e-6)
  })

  test('weight normalization, filters, CSV exporters & cross-lens deep links work', () => {
    const norm = normalizeWeights([2, 1, 1, 0])
    expect(norm[0] + norm[1] + norm[2] + norm[3]).toBeCloseTo(1, 6)
    expect(normalizeWeights([0, 0, 0, 0])).toEqual([0.25, 0.25, 0.25, 0.25])

    const issuers = unpackIssuers(cachedData.issuers, cachedData.dicts)
    const annual = unpackAnnualPanel(cachedData.annualPanel, issuers, cachedData.dicts)
    const indexes = unpackCohortIndexes(cachedData.cohortIndexes, cachedData.dicts)
    const pivots = unpackPricingPivots(cachedData.pricingPivots, cachedData.dicts)
    const satRows = unpackSaturationSeries(cachedData.saturationSeries, cachedData.dicts)
    const forecasts = unpackForecasts(cachedData.forecasts, cachedData.dicts)

    expect(filterPanelRows(annual, { exPltr: true }).some((r) => r.org_id === 'palantir')).toBe(false)
    expect(filterPanelRows(annual, { exPltr: false, cohort: 'outcome_based' }).length).toBe(7)
    expect(filterPivotRows(pivots, 'C3').length).toBeGreaterThan(0)
    expect(filterSaturationRows(satRows, { dim: 'supply_velocity' }).length).toBe(91)
    expect(filterForecastRows(forecasts, '', 'retrospective_scored').length).toBe(7)

    expect(buildPanelCsvRows(annual).length).toBe(283)
    expect(buildPivotCsvRows(pivots, indexes).length).toBe(28)
    expect(buildSaturationCsvRows(satRows).length).toBe(456)
    expect(buildForecastCsvRows(forecasts).length).toBe(31)
    expect(sourceArchiveHref('src-p1109/foo')).toBe('/lens/04-timeline?tab=sources&q=src-p1109%2Ffoo')
    expect(softwareCohortHref('adobe-creative-cloud')).toBe(
      '/lens/12-software-history?section=survival&productId=adobe-creative-cloud'
    )
  })

  test('payload stays <= 256,000 B with zero forbidden hits, investment notice & locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-saas-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'saas-apocalypse.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const livePath = join(GENERATED_DATA_DIR, 'saas-apocalypse.json')
      expect(statSync(livePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      expect(findForbiddenPatternHits(JSON.stringify(cachedData))).toEqual([])
      expect(cachedData.meta.nonInvestmentAdviceNotice).toBe(NON_INVESTMENT_ADVICE_NOTICE)
      expect(NON_INVESTMENT_ADVICE_NOTICE.length).toBeGreaterThan(80)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect((dbBuilder.match(/CREATE VIEW v_/g) ?? []).length).toBeGreaterThanOrEqual(86)
      expect(readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')).toContain('/lens/13-saas-apocalypse')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
