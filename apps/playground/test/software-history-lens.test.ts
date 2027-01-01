import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeSoftwareHistory } from '../../../packages/cli/src/software-history.ts'
import { LENSES } from '../src/config/lenses.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { buildSoftwareHistoryData } from '../src/data/builders/software-history.ts'
import {
  buildCohortCsvRows,
  buildMilestonesCsvRows,
  buildMonetizationFlowLinks,
  buildOwnershipRatchetFlowLinks,
  buildRevocationsCsvRows,
  buildSupplyCsvRows,
  computeAiVsWebMobileComparison,
  computeCohortCompetingRisks,
  computeCohortLeftTruncationAndManski,
  computeEndOfLifeTierSurvival,
  computeExogenousOwnershipSurvival,
  computeLaunchEpochSurvival,
  computePerpetualImmortalTimeSuite,
  computeSegmentSurvival,
  computeSupplyEraDeltas,
  DEFAULT_SUPPLY_METRIC,
  EPOCH_ORDER,
  filterCohort,
  filterMilestones,
  filterRevocations,
  filterSupplyRows,
  INIT_REGIME_ORDER,
  resolveDefaultSupplyMetric,
  roundHalfAwayFromZero,
  SEGMENT_ORDER,
  sourceArchiveHref,
  unpackCohort,
  unpackFindings,
  unpackMilestones,
  unpackRevocationEvents,
  unpackSupplySeries,
  unpackSupplySeriesList
} from '../src/features/software-history/software-history-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.13 Lens 12 (/lens/12-software-history)', () => {
  const cachedData = buildSoftwareHistoryData()
  const refReport = analyzeSoftwareHistory(DIST_DB_PATH)

  test('LENSES[11] is live with v_software_supply_series at [0] and 15 total lenses', () => {
    const twelfth = LENSES[11]
    expect(twelfth?.slug).toBe('12-software-history')
    expect(twelfth?.status).toBe('live')
    expect(twelfth?.primaryViews[0]).toBe('v_software_supply_series')
    expect(LENSES.length).toBe(15)
  })

  test('buildSoftwareHistoryData matches live SQLite, canonical analyzer, anti-pooling & provenance invariants', () => {
    const m = cachedData.meta
    expect(m.totalSupplyRows).toBe(1204)
    expect(m.ring2cSupplyRows).toBe(1004)
    expect(m.ring2dFunnelRows).toBe(200)
    expect(m.seriesCount).toBe(129)
    expect(m.ring2cSeriesCount).toBe(54)
    expect(m.ring2dSeriesCount).toBe(75)
    expect(m.distinctRegistries).toBe(refReport.supplySeriesEraDeltas.distinctRegistries)
    expect(m.distinctMetrics).toBe(refReport.supplySeriesEraDeltas.distinctMetrics)

    expect(m.cohortSize).toBe(296)
    expect(m.segmentCounts.desktop_creative_os_devtools).toBe(96)
    expect(m.segmentCounts.b2b_web_saas).toBe(120)
    expect(m.segmentCounts.games_drm_storefronts).toBe(40)
    expect(m.segmentCounts.oss_local_first).toBe(40)
    expect(m.vendorCount).toBe(229)
    expect(m.nullVendorCount).toBe(0)
    expect(m.cohortSourceEdges).toBe(727)
    expect(m.terminalDeathCount).toBe(105)
    expect(m.acquiredCount).toBe(25)
    expect(m.undatedZombieCount).toBe(32)
    expect(m.sameYearZeroExits.length).toBe(5)
    expect(m.initialPerpetualCount).toBe(100)
    expect(m.broadSwitcherCount).toBe(38)
    expect(m.datedSwitcherCount).toBe(36)
    expect(m.narrowPerpetualToSubCount).toBe(26)
    expect(m.datedPricingShiftCount).toBe(104)
    expect(m.seatToUsageOrOutcomeCount).toBe(8)

    expect(m.revocationEventCount).toBe(31)
    expect(m.eulaLockoutCount).toBe(13)
    expect(m.statutoryCount).toBe(18)
    expect(m.revocationJurisdictionCount).toBe(6)
    expect(m.revocationLinkedOrgCount).toBe(23)

    expect(m.findingCount).toBe(10)
    expect(m.milestoneCount).toBe(16)
    expect(m.mechanismCount).toBe(2)
    expect(cachedData.mechanisms.every((mc) => mc.empiricalStatus === 'empirically_observed')).toBe(true)

    expect(m.phase10SourceCount).toBe(651)
    expect(m.phase10ShaVerifiedCount).toBe(651)
    expect(m.phase10NullShaCount).toBe(0)
    expect(m.phase10OpenCardCount).toBe(4)
    expect(m.phase10DigestCount).toBe(647)
    expect(m.phase10CitedSourceCount).toBe(253)
    expect(m.phase10TotalCitations).toBe(439_529)
    expect(m.linkedSourceCount).toBe(352)
    expect(m.linkedSourceShaVerifiedCount).toBe(352)

    // Anti-pooling, contamination & ownership-ratchet locks
    expect(m.pooledSoftwareSurvivalScore).toBeNull()
    expect(refReport.pooledSoftwareSurvivalScore).toBeNull()
    expect(cachedData.analysis.retrospectiveEraContaminationAudit.preAiActive).toBe(0)
    expect(cachedData.analysis.retrospectiveEraContaminationAudit.preAiZombie).toBe(0)
    expect(cachedData.analysis.endOfLifeRevocabilitySummary.cloudToOfflineReverseCount).toBe(0)
    expect(cachedData.analysis.ownershipRatchetTransitions.userUtilityVsVendorEntity.terminalCloudGamesCount).toBe(10)
    expect(
      cachedData.analysis.ownershipRatchetTransitions.userUtilityVsVendorEntity.terminalOssWithForkOrSuccessorCount
    ).toBe(10)
  })

  test('0-mismatch SQL unpacker parity on all 1,204 supply rows and all 296 cohort rows', () => {
    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      // Negative-half rounding lock
      expect(roundHalfAwayFromZero(-9.375, 2)).toBe(-9.38)
      expect(Object.is(roundHalfAwayFromZero(-0.0001, 2), -0)).toBe(false)

      const sqlSupply = db
        .query(
          `SELECT supply_layer, series_kind, registry_source, segment, metric_name, period, year_int,
                  value, unit, era_class, evidence_tier, source_id, truncation_risk_class, yoy_pct_change
           FROM v_software_supply_series
           ORDER BY supply_layer, series_kind, registry_source, segment, metric_name, period`
        )
        .all() as {
        supply_layer: string
        series_kind: string
        registry_source: string
        segment: string
        metric_name: string
        period: string
        year_int: number
        value: number
        unit: string
        era_class: string
        evidence_tier: string
        source_id: string
        truncation_risk_class: string
        yoy_pct_change: number | null
      }[]

      const unpackedSupply = unpackSupplySeries(cachedData.supplySeries, cachedData.dicts).sort((a, b) =>
        `${a.supply_layer}|${a.series_kind}|${a.registry_source}|${a.segment}|${a.metric_name}|${a.period}`.localeCompare(
          `${b.supply_layer}|${b.series_kind}|${b.registry_source}|${b.segment}|${b.metric_name}|${b.period}`
        )
      )
      expect(unpackedSupply.length).toBe(sqlSupply.length)
      expect(unpackedSupply.length).toBe(1204)

      for (let i = 0; i < sqlSupply.length; i += 1) {
        const s = sqlSupply[i]
        const u = unpackedSupply[i]
        if (!s || !u) throw new Error(`Missing supply row at ${i}`)
        expect(u.supply_layer).toBe(s.supply_layer)
        expect(u.series_kind).toBe(s.series_kind)
        expect(u.registry_source).toBe(s.registry_source)
        expect(u.segment).toBe(s.segment)
        expect(u.metric_name).toBe(s.metric_name)
        expect(u.period).toBe(s.period)
        expect(u.year_int).toBe(s.year_int)
        expect(u.value).toBe(s.value)
        expect(u.unit).toBe(s.unit)
        expect(u.era_class).toBe(s.era_class)
        expect(u.evidence_tier).toBe(s.evidence_tier)
        expect(u.source_id).toBe(s.source_id)
        expect(u.truncation_risk_class).toBe(s.truncation_risk_class)
        expect(u.yoy_pct_change).toBe(s.yoy_pct_change)
      }

      const wiki2010 = unpackedSupply.find(
        (r) => r.metric_name === 'wikidata_q7397_software_releases' && r.period === '2010'
      )
      expect(wiki2010?.yoy_pct_change).toBe(-9.38)

      const sqlPanel = db
        .query('SELECT * FROM v_software_survival_panel ORDER BY segment, release_year, product_id')
        .all() as Record<string, unknown>[]
      const unpackedCohort = unpackCohort(cachedData.cohort, cachedData.dicts)
      expect(unpackedCohort.length).toBe(sqlPanel.length)
      expect(unpackedCohort.length).toBe(296)

      for (let i = 0; i < sqlPanel.length; i += 1) {
        const s = sqlPanel[i]
        const u = unpackedCohort[i]
        if (!s || !u) throw new Error(`Missing cohort row at ${i}`)
        expect(u.product_id).toBe(s.product_id as string)
        expect(u.launch_epoch).toBe(s.launch_epoch as string)
        expect(u.initial_ownership_regime).toBe(s.initial_ownership_regime as string)
        expect(u.revocability_ratchet_direction).toBe(s.revocability_ratchet_direction as string)
        expect(u.analysis_duration_years).toBe(s.analysis_duration_years as number)
        expect(u.competing_event_code).toBe(s.competing_event_code as 0 | 1 | 2)
        expect(u.is_terminal_death).toBe(s.is_terminal_death as number)
        expect(u.is_initial_perpetual).toBe(s.is_initial_perpetual as number)
        expect(u.is_broad_recurring_switcher).toBe(s.is_broad_recurring_switcher as number)
        expect(u.switch_age_years).toBe(s.switch_age_years as number | null)
        expect(u.perpetual_to_subscription_flag).toBe(s.perpetual_to_subscription_flag as number)
        expect(u.is_ai_native_2022_plus_flag).toBe(s.is_ai_native_2022_plus_flag as number)
        expect(u.source_count).toBe(s.source_count as number)
      }
    } finally {
      db.close()
    }
  })

  test('pure-TS biostatistical engine matches CLI software-history.ts (<= 1e-6)', () => {
    const cohortRows = unpackCohort(cachedData.cohort, cachedData.dicts)
    const supplyRows = unpackSupplySeries(cachedData.supplySeries, cachedData.dicts)

    const segKm = computeSegmentSurvival(cohortRows)
    for (const seg of SEGMENT_ORDER) {
      const got = segKm[seg]
      const ref = refReport.segmentSurvival[seg]
      expect(got?.n).toBe(ref?.n)
      expect(got?.events).toBe(ref?.events)
      expect(got?.medianSurvival).toBe(ref?.medianSurvival)
      for (let i = 0; i < (ref?.horizons.length ?? 0); i += 1) {
        const gs = got?.horizons[i]?.survival ?? null
        const rs = ref?.horizons[i]?.survival ?? null
        if (rs === null) expect(gs).toBeNull()
        else expect(Math.abs((gs ?? -1) - rs)).toBeLessThanOrEqual(1e-6)
      }
    }

    const epKm = computeLaunchEpochSurvival(cohortRows)
    for (const ep of EPOCH_ORDER) {
      const got = epKm[ep]
      const ref = refReport.launchEpochSurvival[ep]
      expect(got?.maxObservedT).toBe(ref?.maxObservedT)
      for (let i = 0; i < (ref?.horizons.length ?? 0); i += 1) {
        const gs = got?.horizons[i]?.survival ?? null
        const rs = ref?.horizons[i]?.survival ?? null
        if (rs === null) expect(gs).toBeNull()
        else expect(Math.abs((gs ?? -1) - rs)).toBeLessThanOrEqual(1e-6)
      }
    }

    const exoKm = computeExogenousOwnershipSurvival(cohortRows)
    for (const reg of INIT_REGIME_ORDER) {
      const gs = exoKm[reg]?.horizons.find((h) => h.horizon === 20)?.survival ?? null
      const rs = refReport.exogenousOwnershipSurvival[reg]?.horizons.find((h) => h.horizon === 20)?.survival ?? null
      expect(Math.abs((gs ?? -1) - (rs ?? -2))).toBeLessThanOrEqual(1e-6)
    }

    const eolKm = computeEndOfLifeTierSurvival(cohortRows)
    expect(eolKm.drm_tethered?.horizons.find((h) => h.horizon === 20)?.survival).toBeCloseTo(
      refReport.endOfLifeRevocabilityArtifact.stratifiedByCurrentTier.drm_tethered?.horizons.find(
        (h) => h.horizon === 20
      )?.survival ?? -1,
      6
    )

    const aiComp = computeAiVsWebMobileComparison(cohortRows)
    expect(Math.abs(aiComp.logRankTau3.chi2 - refReport.aiVsWebMobileComparison.logRankTau3.chi2)).toBeLessThanOrEqual(
      1e-6
    )
    expect(
      Math.abs(aiComp.logRankTau3.pValue - refReport.aiVsWebMobileComparison.logRankTau3.pValue)
    ).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(aiComp.logRankTau4.chi2 - refReport.aiVsWebMobileComparison.logRankTau4.chi2)).toBeLessThanOrEqual(
      1e-6
    )

    const aj = computeCohortCompetingRisks(cohortRows)
    for (const seg of SEGMENT_ORDER) {
      const gH = aj.bySegment[seg]?.horizons.find((h) => h.horizon === 20)
      const rH = refReport.competingRisksBySegment[seg]?.horizons.find((h) => h.horizon === 20)
      expect(gH?.identityGap).toBe(0)
      expect(Math.abs((gH?.cifDeath ?? -1) - (rH?.cifDeath ?? -2))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((gH?.cifAcquired ?? -1) - (rH?.cifAcquired ?? -2))).toBeLessThanOrEqual(1e-6)
    }

    const imm = computePerpetualImmortalTimeSuite(cohortRows)
    const refImm = refReport.perpetualSwitchImmortalTimeAudit
    expect(Math.abs(imm.mantelByarDated98.chi2 - refImm.mantelByarDated98.chi2)).toBeLessThanOrEqual(1e-6)
    expect(
      Math.abs(imm.mantelByarDated98.chi2CollapsePct - refImm.mantelByarDated98.chi2CollapsePct)
    ).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(imm.mantelByarMidpoint100.chi2 - refImm.mantelByarMidpoint100.chi2)).toBeLessThanOrEqual(1e-6)
    expect(
      Math.abs(
        (imm.simonMakuchDated98.horizons.find((h) => h.horizon === 20)?.unswitchedSurvival ?? -1) -
          (refImm.simonMakuchDated98.horizons.find((h) => h.horizon === 20)?.unswitchedSurvival ?? -2)
      )
    ).toBeLessThanOrEqual(1e-6)

    const tm = computeCohortLeftTruncationAndManski(cohortRows)
    const refTm = refReport.leftTruncationAndZombieBounds
    for (let i = 0; i < refTm.leftTruncationEpochs.length; i += 1) {
      const gEp = tm.leftTruncationEpochs[i]
      const rEp = refTm.leftTruncationEpochs[i]
      for (let j = 0; j < (rEp?.sweeps.length ?? 0); j += 1) {
        expect(
          Math.abs((gEp?.sweeps[j]?.survivalAtTau ?? -1) - (rEp?.sweeps[j]?.survivalAtTau ?? -2))
        ).toBeLessThanOrEqual(1e-6)
      }
    }
    const gAllM = tm.manskiZombieBounds.find((b) => b.stratum === 'all_cohort')?.horizons.find((h) => h.horizon === 20)
    const rAllM = refTm.manskiZombieBounds
      .find((b) => b.stratum === 'all_cohort')
      ?.horizons.find((h) => h.horizon === 20)
    expect(Math.abs((gAllM?.worstCaseSurvival ?? -1) - (rAllM?.worstCaseSurvival ?? -2))).toBeLessThanOrEqual(1e-6)
    expect(Math.abs((gAllM?.bestCaseSurvival ?? -1) - (rAllM?.bestCaseSurvival ?? -2))).toBeLessThanOrEqual(1e-6)

    const deltas = computeSupplyEraDeltas(supplyRows)
    expect(deltas.length).toBe(refReport.supplySeriesEraDeltas.deltas.length)
  })

  test('bipartite Sankey graphs are strictly acyclic; filters, CSV exporters, and deep links work', () => {
    const cohortRows = unpackCohort(cachedData.cohort, cachedData.dicts)
    const supplyRows = unpackSupplySeries(cachedData.supplySeries, cachedData.dicts)
    const revEvents = unpackRevocationEvents(cachedData.revocations, cachedData.dicts)
    const milestones = unpackMilestones(cachedData.milestones, cachedData.dicts)
    const findings = unpackFindings(cachedData.findings, cachedData.dicts)
    const seriesList = unpackSupplySeriesList(cachedData.supplySeries, cachedData.dicts)

    expect(seriesList.length).toBe(129)
    expect(findings.length).toBe(10)

    const defaultSeries = seriesList.find((s) => s.metric_name === DEFAULT_SUPPLY_METRIC)
    expect(defaultSeries).toBeDefined()
    expect(defaultSeries?.pointCount).toBe(24)
    expect(defaultSeries?.minPeriod).toBe('2003')
    expect(defaultSeries?.maxPeriod).toBe('2026')
    expect(defaultSeries?.is_ring2d_funnel).toBe(false)
    expect(resolveDefaultSupplyMetric(seriesList)).toBe(DEFAULT_SUPPLY_METRIC)

    const withoutDefault = seriesList.filter((s) => s.metric_name !== DEFAULT_SUPPLY_METRIC)
    expect(withoutDefault[0]?.pointCount).toBe(1)
    const fallbackMetric = resolveDefaultSupplyMetric(withoutDefault)
    const fallbackSeries = withoutDefault.find((s) => s.metric_name === fallbackMetric)
    expect(fallbackSeries?.is_ring2d_funnel).toBe(false)
    expect(fallbackSeries?.pointCount ?? 0).toBeGreaterThan(1)

    for (const graph of [buildMonetizationFlowLinks(cohortRows), buildOwnershipRatchetFlowLinks(cohortRows)]) {
      const left = new Set(graph.nodes.filter((n) => n.depth === 0).map((n) => n.name))
      const right = new Set(graph.nodes.filter((n) => n.depth === 1).map((n) => n.name))
      for (const l of left) expect(right.has(l)).toBe(false)
      for (const link of graph.links) {
        expect(left.has(link.source)).toBe(true)
        expect(right.has(link.target)).toBe(true)
      }
      expect(graph.links.reduce((acc, l) => acc + l.value, 0)).toBe(296)
    }

    expect(filterCohort(cohortRows, { datedShiftsOnly: true }).length).toBe(104)
    expect(filterCohort(cohortRows, { narrowSwitchOnly: true }).length).toBe(26)
    expect(filterCohort(cohortRows, { broadSwitchOnly: true }).length).toBe(38)
    expect(filterCohort(cohortRows, { seatToUsageOnly: true }).length).toBe(8)
    expect(filterSupplyRows(supplyRows, { layer: 'startup_launch_and_distribution_funnel' }).length).toBe(200)
    expect(filterRevocations(revEvents, { regime: 'eula_lockout_or_shutdown' }).length).toBe(13)
    expect(filterMilestones(milestones, '2026').length).toBeGreaterThan(0)

    expect(buildCohortCsvRows(cohortRows).length).toBe(296)
    expect(buildSupplyCsvRows(supplyRows).length).toBe(1204)
    expect(buildRevocationsCsvRows(revEvents).length).toBe(31)
    expect(buildMilestonesCsvRows(milestones).length).toBe(16)
    expect(sourceArchiveHref('src-p1007/eu-4110')).toBe('/lens/04-timeline?tab=sources&q=src-p1007%2Feu-4110')
  })

  test('payload stays <= 256,000 B with zero forbidden hits, valid academic notice & locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-software-history-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'software-history.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const livePath = join(GENERATED_DATA_DIR, 'software-history.json')
      expect(statSync(livePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      expect(findForbiddenPatternHits(JSON.stringify(cachedData))).toEqual([])
      expect(cachedData.meta.academicAndAntiSurvivorshipNotice.length).toBeGreaterThan(80)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect((dbBuilder.match(/CREATE VIEW v_/g) ?? []).length).toBeGreaterThanOrEqual(86)
      expect(readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')).toContain('/lens/12-software-history')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
