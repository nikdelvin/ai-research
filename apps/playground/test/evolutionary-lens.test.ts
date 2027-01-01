import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scoreForecasts } from '../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzePowerEquilibria,
  computeBeckerStiglerBowlesSanction as refBsb,
  solveGaussianTraitCoupling as refGaussian,
  solveWeitzTilmanHopf as refHopf,
  inverseMillsUpperTail as refInvMills,
  normalCdf as refNormalCdf,
  normalPdf as refNormalPdf,
  normalQuantile as refNormalQuantile,
  solvePerdomoWedge as refPerdomo,
  simulateCoupledOdeRk4 as refRk4,
  solveCoupledReplicatorNiche as refSolveReplicator
} from '../../../packages/cli/src/power-equilibria.ts'
import { LENSES } from '../src/config/lenses.ts'
import {
  AFFIRMATIVE_MYTH_RE,
  buildEvolutionaryData,
  EXPECTED_PHASE9_NULL_SHA_IDS,
  GOLDWATER_LABEL_RE,
  REFUTATION_CUE_RE
} from '../src/data/builders/evolutionary.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildCasesCsvRows,
  buildCircuitsCsvRows,
  buildForecastsCsvRows,
  buildMilestonesCsvRows,
  buildNullclines,
  buildPhaseFieldVectors,
  buildSanctionSweepCurve,
  CANONICAL_BSB_BASE,
  CANONICAL_SCENARIO_PRESETS,
  computeBeckerStiglerBowlesSanction,
  evaluateNowakEscapeRules,
  filterCases,
  filterForecasts,
  filterLoops,
  filterMilestones,
  inverseMillsUpperTail,
  normalCdf,
  normalPdf,
  normalQuantile,
  simulateCoupledOdeRk4,
  solveCoupledReplicatorNiche,
  solveGaussianTraitCoupling,
  solvePerdomoWedge,
  solveWeitzTilmanHopf,
  sourceArchiveHref,
  unpackCases,
  unpackFindings,
  unpackForecasts,
  unpackLoops,
  unpackMilestones
} from '../src/features/evolutionary/evolutionary-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.12 Lens 11 (/lens/11-evolutionary)', () => {
  const cachedData = buildEvolutionaryData()

  test('LENSES[10] is live with v_neuromodulatory_loops at [0] and 15 total lenses', () => {
    const eleventh = LENSES[10]
    expect(eleventh?.slug).toBe('11-evolutionary')
    expect(eleventh?.status).toBe('live')
    expect(eleventh?.primaryViews[0]).toBe('v_neuromodulatory_loops')
    expect(LENSES.length).toBe(15)
  })

  test('buildEvolutionaryData matches live SQLite, both canonical Ring 3D analyzers, anti-pooling, and honest nulls', () => {
    const report = analyzePowerEquilibria(DIST_DB_PATH)
    const slice = scoreForecasts(DIST_DB_PATH).powerEquilibriaSlice
    const m = cachedData.meta

    expect(m.loopCount).toBe(10)
    expect(m.neuromodulatorClassCount).toBe(7)
    expect(m.conservationTierCount).toBe(4)
    expect(m.loopSourceEdges).toBe(60)
    expect(m.caseCount).toBe(21)
    expect(m.powerEssCount).toBe(7)
    expect(m.coopCommonsCount).toBe(7)
    expect(m.contestedMixedCount).toBe(7)
    expect(m.domainScaleCount).toBe(6)
    expect(m.factorialCellsFilled).toBe(18)
    expect(m.orgLinkedCaseCount).toBe(15)
    expect(m.bioCulturalEmptyOrgCaseCount).toBe(6)
    expect(m.linkedOrgCount).toBe(33)
    expect(m.caseSourceEdges).toBe(88)
    expect(m.lmOtherCount).toBe(0)
    expect(m.gammaOtherCount).toBe(0)

    expect(m.forecastCount).toBe(28)
    expect(m.preregisteredForecastCount).toBe(18)
    expect(m.externalForecastCount).toBe(10)
    expect(m.prospectiveBrierNullCount).toBe(18)
    expect(m.resolvedForecastCount).toBe(5)
    expect(m.forecastNullShaRowCount).toBe(2)

    expect(m.findingCount).toBe(6)
    expect(m.milestoneCount).toBe(16)
    expect(m.reverseAcquihireCount).toBe(8)
    expect(m.reverseAcquihireTotalUsdB).toBeCloseTo(43.15, 3)
    expect(m.reverseAcquihireUndisclosedCount).toBe(2)

    // Phase 9 provenance & WAF-403 honest nulls
    expect(m.phase9SourceCount).toBe(319)
    expect(m.phase9ShaVerifiedCount).toBe(317)
    expect(m.phase9NullShaCount).toBe(2)
    expect(m.phase9NullShaSourceIds).toEqual([...EXPECTED_PHASE9_NULL_SHA_IDS])
    expect(m.phase9CitedSourceCount).toBe(308)
    expect(m.phase9TotalCitations).toBe(969_517)
    expect(m.phase9DigestCount).toBe(319)
    expect(m.phase9OpenCardCount).toBe(0)
    expect(m.linkedSourceCount).toBe(170)
    expect(m.linkedSourceShaVerifiedCount).toBe(169)

    // Anti-pooling & structural lock checks
    expect(m.pooledPowerEquilibriumScore).toBeNull()
    expect(report.pooledPowerEquilibriumScore).toBeNull()
    expect(cachedData.analysis.lockInByPolarity['3rd_degree']?.power_ess_lock_in).toBe(5)
    expect(cachedData.analysis.lockInByPolarity.counter_lock_in?.cooperative_or_commons_equilibrium).toBe(6)
    expect(cachedData.analysis.statutoryFlagByPolarity.power_ess_lock_in).toBe(0)
    expect(cachedData.analysis.statutoryFlagByPolarity.cooperative_or_commons_equilibrium).toBe(4)
    expect(cachedData.analysis.statutoryFlagByPolarity.contested_mixed_regime).toBe(3)
    expect(cachedData.analysis.oscillatoryFlagByPolarity.power_ess_lock_in).toBe(1)
    expect(cachedData.analysis.oscillatoryFlagByPolarity.cooperative_or_commons_equilibrium).toBe(0)
    expect(cachedData.analysis.oscillatoryFlagByPolarity.contested_mixed_regime).toBe(7)
    expect(cachedData.analysis.ring3aChinaStack.cnModelsIn165Plus).toBe(0)
    expect(cachedData.analysis.ring3aChinaStack.eci155PlusRestrictedL1).toBe(5)
    expect(cachedData.analysis.ring3aChinaStack.eci155PlusCnOpenTotal).toBe(8)

    // Forecast scorecard parity & exact Murphy residual
    expect(cachedData.forecastSummary.totals.totalRows).toBe(slice.totals.totalRows)
    expect(cachedData.forecastSummary.retrospectivePowerCalibration.meanBrier).toBeCloseTo(0.1445, 6)
    expect(cachedData.forecastSummary.retrospectivePowerCalibration.brierSkillScore).toBeCloseTo(0.397917, 6)
    expect(
      Math.abs(cachedData.forecastSummary.retrospectivePowerCalibration.murphyExact?.checkResidual ?? 1)
    ).toBeLessThan(1e-12)

    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const preregNulls = db
        .query(
          'SELECT COUNT(*) AS c FROM v_power_equilibria_forecast_scorecard WHERE is_preregistered = 1 AND brier_score IS NULL'
        )
        .get() as { readonly c: number }
      expect(preregNulls.c).toBe(18)
    } finally {
      db.close()
    }
  }, 30_000)

  test('pure-TS ODE, BSB, Hopf, Perdomo, Gaussian, and Nowak math match CLI (<= 1e-6)', () => {
    // Normal primitives & inverse Mills
    for (const x of [-2.0, -0.5, 0, 0.75, 1.96, 3.0]) {
      expect(Math.abs(normalPdf(x) - refNormalPdf(x))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(normalCdf(x) - refNormalCdf(x))).toBeLessThanOrEqual(1e-6)
    }
    for (const p of [0.001, 0.01, 0.05, 0.1, 0.5, 0.9, 0.99]) {
      expect(Math.abs(normalQuantile(p) - refNormalQuantile(p))).toBeLessThanOrEqual(1e-6)
    }
    for (const a of [1.2815, 1.6449, 2.3263, 3.0902]) {
      expect(Math.abs(inverseMillsUpperTail(a) - refInvMills(a))).toBeLessThanOrEqual(1e-6)
    }

    // Becker-Stigler-Bowles
    for (const fine of [0, 0.5, 1.0, 1.1958, 6.8553]) {
      const got = computeBeckerStiglerBowlesSanction({ ...CANONICAL_BSB_BASE, fine })
      const ref = refBsb({ ...CANONICAL_BSB_BASE, fine })
      expect(Math.abs(got.netSanction - ref.netSanction)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((got.breakEvenFineFStar ?? 0) - (ref.breakEvenFineFStar ?? 0))).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((got.escapeFineRequired ?? 0) - (ref.escapeFineRequired ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    // All 5 canonical coupled ODE scenarios
    for (const key of ['scen1', 'scen2', 'scen3', 'scen4', 'scen5'] as const) {
      const preset = CANONICAL_SCENARIO_PRESETS[key]
      const solGot = solveCoupledReplicatorNiche(preset.params)
      const solRef = refSolveReplicator(preset.params)
      expect(solGot.phase).toBe(solRef.phase)
      expect(Math.abs(solGot.g0 - solRef.g0)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(solGot.g1 - solRef.g1)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((solGot.interiorTippingXCrit ?? -1) - (solRef.interiorTippingXCrit ?? -1))).toBeLessThanOrEqual(
        1e-6
      )
      expect(Math.abs((solGot.gammaHopfCeiling ?? -1) - (solRef.gammaHopfCeiling ?? -1))).toBeLessThanOrEqual(1e-6)

      const rkGot = simulateCoupledOdeRk4(preset.params, preset.x0, preset.e0, preset.dt, preset.steps)
      const rkRef = refRk4(preset.params, preset.x0, preset.e0, preset.dt, preset.steps)
      expect(Math.abs(rkGot.finalX - rkRef.finalX)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(rkGot.finalE - rkRef.finalE)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(rkGot.amplitudeX - rkRef.amplitudeX)).toBeLessThanOrEqual(1e-6)
    }

    // Weitz-Tilman Hopf
    const wtInput = {
      thetaW: 2,
      gamma: 0.25,
      uC0: -1,
      uD0: 0,
      uC1: 1.5,
      uD1: 0,
      selfFeedbackSigmaX: 0.6,
      resourceFrictionDeltaN: 0.4
    }
    const wtGot = solveWeitzTilmanHopf(wtInput)
    const wtRef = refHopf(wtInput)
    expect(wtGot.regime).toBe(wtRef.regime)
    expect(Math.abs((wtGot.gammaHopfCeiling ?? -1) - (wtRef.gammaHopfCeiling ?? -1))).toBeLessThanOrEqual(1e-6)

    // Perdomo wedge
    for (const p of [
      { epsilon: 0.4, beta: 0.6, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.25 },
      { epsilon: 0.7, beta: 0.9, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.35 },
      { epsilon: 1.2, beta: 1.0, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.3 }
    ]) {
      const got = solvePerdomoWedge(p)
      const ref = refPerdomo(p)
      expect(got.rrmContracts).toBe(ref.rrmContracts)
      expect(Math.abs(got.rhoRrm - ref.rhoRrm)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((got.welfareWedge ?? 0) - (ref.welfareWedge ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    // Gaussian trait coupling
    const gInput = {
      mu: 0,
      sigma: 1,
      omega: 1.5,
      h2Culture: 0.5,
      thetaTarget: 1.2,
      thresholdMean: 0.25,
      thresholdSigmaSweep: [0.5, 1.0, 1.5]
    }
    const gGot = solveGaussianTraitCoupling(gInput)
    const gRef = refGaussian(gInput)
    expect(Math.abs(gGot.priceLandeDeltaMu - gRef.priceLandeDeltaMu)).toBeLessThanOrEqual(1e-6)
    expect(gGot.upperTailTournaments.length).toBe(4)
    for (let i = 0; i < 4; i += 1) {
      expect(
        Math.abs(
          (gGot.upperTailTournaments[i]?.standardizedShiftSigma ?? 0) -
            (gRef.upperTailTournaments[i]?.standardizedShiftSigma ?? 0)
        )
      ).toBeLessThanOrEqual(1e-6)
    }

    // Nowak 5-rules parity against CLI report
    const nowakGot = evaluateNowakEscapeRules({
      benefit: 4.0,
      cost: 1.0,
      openWeightCompression: 0.45,
      kinR: 0.25,
      directW: 0.3,
      indirectQ: 0.3,
      networkK: 4
    })
    expect(nowakGot.effectiveCost).toBeCloseTo(cachedData.analysis.nowakEscapeCheck.effectiveCost, 6)
    expect(nowakGot.kinHolds).toBe(cachedData.analysis.nowakEscapeCheck.kinHolds)
    expect(nowakGot.directHolds).toBe(cachedData.analysis.nowakEscapeCheck.directHolds)
    expect(nowakGot.indirectHolds).toBe(cachedData.analysis.nowakEscapeCheck.indirectHolds)
    expect(nowakGot.networkHolds).toBe(cachedData.analysis.nowakEscapeCheck.networkHolds)

    // Field & sweep helpers
    expect(buildPhaseFieldVectors(CANONICAL_SCENARIO_PRESETS.scen4.params, 9).length).toBeGreaterThan(60)
    expect(buildNullclines(CANONICAL_SCENARIO_PRESETS.scen4.params).eNullcline.length).toBe(2)
    expect(buildSanctionSweepCurve(CANONICAL_BSB_BASE, 8, 81).length).toBe(81)
  })

  test('pure unpackers, filters, CSV exporters, and source deep links work cleanly', () => {
    const loops = unpackLoops(cachedData.loops, cachedData.dicts)
    const cases = unpackCases(cachedData.cases, cachedData.dicts)
    const fcst = unpackForecasts(cachedData.forecasts, cachedData.dicts)
    const findings = unpackFindings(cachedData.findings, cachedData.dicts)
    const milestones = unpackMilestones(cachedData.milestones, cachedData.dicts)

    expect(loops.length).toBe(10)
    expect(cases.length).toBe(21)
    expect(fcst.length).toBe(28)
    expect(findings.length).toBe(6)
    expect(milestones.length).toBe(16)

    expect(filterLoops(loops, '', 'dopamine_rpe_seeking').length).toBe(2)
    expect(filterLoops(loops, '', 'all', 'pan_bilaterian').length).toBe(2)
    expect(filterCases(cases, '', { polarity: 'power_ess_lock_in' }).length).toBe(7)
    expect(filterCases(cases, '', { lm: '3rd_degree', polarity: 'power_ess_lock_in' }).length).toBe(5)
    expect(filterCases(cases, '', { statutoryOnly: true }).length).toBe(7)
    expect(filterCases(cases, '', { oscillatoryOnly: true }).length).toBe(8)
    expect(filterForecasts(fcst, '', '2029_2030').length).toBeGreaterThan(0)
    expect(filterMilestones(milestones, '202').length).toBeGreaterThan(0)

    expect(buildCasesCsvRows(cases).length).toBe(21)
    expect(buildCircuitsCsvRows(loops).length).toBe(10)
    expect(buildForecastsCsvRows(fcst).length).toBe(28)
    expect(buildMilestonesCsvRows(milestones).length).toBe(16)
    expect(sourceArchiveHref('src-p906/mc-38597')).toBe('/lens/04-timeline?tab=sources&q=src-p906%2Fmc-38597')
  })

  test('payload stays <= 256,000 B with Pass 4bl hygiene, zero forbidden/Goldwater hits, and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-evolutionary-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'evolutionary.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const livePath = join(GENERATED_DATA_DIR, 'evolutionary.json')
      expect(statSync(livePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = JSON.stringify(cachedData)
      expect(findForbiddenPatternHits(serialized)).toEqual([])
      expect(cachedData.meta.accountabilityAndPrecisionNotice.length).toBeGreaterThan(80)

      const loops = unpackLoops(cachedData.loops, cachedData.dicts)
      for (const l of loops) {
        const aff = `${l.systemName} ${l.coreComputationalRole} ${l.possessionLoopRole} ${l.incentiveMapping} ${l.prosocialCounterMechanism}`
        expect(AFFIRMATIVE_MYTH_RE.test(aff)).toBe(false)
        expect(GOLDWATER_LABEL_RE.test(`${aff} ${l.popularMythCorrected}`)).toBe(false)
        expect(l.popularMythCorrected.length).toBeGreaterThanOrEqual(80)
        expect(REFUTATION_CUE_RE.test(l.popularMythCorrected)).toBe(true)
        expect(l.prosocialCounterMechanism.length).toBeGreaterThanOrEqual(80)
      }

      const cases = unpackCases(cachedData.cases, cachedData.dicts)
      for (const c of cases) {
        const text = `${c.title} ${c.performativeFeedbackMechanism} ${c.intergenerationalImitationChannel} ${c.dominantStrategyDescription} ${c.empiricalIndicatorSummary} ${c.steelmannedCounterExplanation} ${c.falsificationCondition}`
        expect(GOLDWATER_LABEL_RE.test(text)).toBe(false)
      }

      // Locked files guard
      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      const viewMatches = dbBuilder.match(/CREATE VIEW v_/g) ?? []
      expect(viewMatches.length).toBeGreaterThanOrEqual(86)
      expect(readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')).toContain('/lens/11-evolutionary')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
