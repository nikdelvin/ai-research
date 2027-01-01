import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  analyzeDualFrontEquilibrium,
  DUAL_FRONT_SCENARIOS,
  OECD_S13_TAX_PROFILES_2022,
  computeInclusionExclusionDisplacement as refInclExcl,
  computeOecdFiscalCliffMatrix as refOecdMatrix,
  computePincerReallocationRate as refPincer,
  computeSixEconomyDualFrontTrajectories as refSixEcon,
  WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040
} from '../../../packages/cli/src/dual-front-equilibrium.ts'
import { scoreForecasts } from '../../../packages/cli/src/forecast-scorer.ts'
import {
  analyzeRoboticsScaling,
  computeOptimusBomEnvelopes as refOptimusBom
} from '../../../packages/cli/src/robotics-audit.ts'
import { analyzeRobotLaborEconometrics } from '../../../packages/cli/src/robotics-labor-econometrics.ts'
import { analyzeRoboticsTco } from '../../../packages/cli/src/robotics-tco-scurves.ts'
import {
  computeBreakevenCapexUsd as refBreakevenCapex,
  buildRegimeParamsForYear as refBuildRegimeParams,
  computeRobotFteTco as refRobotTco
} from '../../../packages/pipeline/src/adapters/robotics-tco.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildRoboticsData } from '../src/data/builders/robotics.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildCausalStudiesCsvRows,
  buildClaimsCsvRows,
  buildComparativeLaborCsvRows,
  buildDeploymentsCsvRows,
  buildOccupationsCsvRows,
  buildPlatformsCsvRows,
  buildRegimeParamsForYear,
  buildRoboticsForecastsCsvRows,
  buildVlaModelsCsvRows,
  computeBreakevenCapexUsd,
  computeInclusionExclusionDisplacement,
  computeOecdFiscalShock,
  computeOptimusBomEnvelopes,
  computePincerReallocationRate,
  computeRobotFteTco,
  filterCausalStudies,
  filterClaims,
  filterComparativeLabor,
  filterDeployments,
  filterOccupations,
  filterPlatforms,
  filterRoboticsForecasts,
  filterVlaModels,
  simulateSixEconomies,
  sourceArchiveHref,
  unpackCausalStudies,
  unpackClaims,
  unpackComparativeLabor,
  unpackDeployments,
  unpackOccupations,
  unpackPlatforms,
  unpackRoboticsForecasts,
  unpackTrajectories,
  unpackVlaModels
} from '../src/features/robotics/robotics-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.09 Lens 8 (/lens/08-robotics)', () => {
  const cachedData = buildRoboticsData()

  test('LENSES[7] is live with v_robotics_deployments_panel at [0] and 15 total lenses', () => {
    const eighth = LENSES[7]
    expect(eighth?.slug).toBe('08-robotics')
    expect(eighth?.status).toBe('live')
    expect(eighth?.primaryViews[0]).toBe('v_robotics_deployments_panel')
    expect(LENSES.length).toBe(15)
  })

  test('buildRoboticsData matches all 5 canonical Ring 2B analyzers and anti-pooling locks', () => {
    const scaling = analyzeRoboticsScaling(DIST_DB_PATH)
    const labor = analyzeRobotLaborEconometrics(DIST_DB_PATH)
    const tco = analyzeRoboticsTco(DIST_DB_PATH)
    const dual = analyzeDualFrontEquilibrium(DIST_DB_PATH)
    const fc = scoreForecasts(DIST_DB_PATH).roboticsSlice

    const m = cachedData.meta
    expect(m.platformCount).toBe(15)
    expect(m.humanoidCount).toBe(13)
    expect(m.controlCount).toBe(2)
    expect(m.deploymentCount).toBe(107)
    expect(m.methodologyCount).toBe(8)
    expect(m.breakFlagCount).toBe(6)
    expect(m.ifr2025GlobalInstalls).toBe(603_307)
    expect(m.ifr2025GlobalStock).toBe(5_079_078)
    expect(m.claimCount).toBe(scaling.ring2bClaimLedger.totalClaims)
    expect(m.claimCount).toBe(10)
    expect(m.claimShaVerifiedCount).toBe(9)
    expect(m.spofLayer6Count).toBe(3)
    expect(m.spofDagTotalCount).toBe(19)
    expect(m.all19NodesAudited).toBe(true)

    expect(m.vlaModelCount).toBe(27)
    expect(m.vlaTeleopDisclosedCount).toBe(7)
    expect(m.vlaSimDisclosedCount).toBe(1)
    expect(m.vlaInterventionDisclosedCount).toBe(0)

    expect(m.occupationCount).toBe(64)
    expect(m.physicalSocCount).toBe(52)
    expect(m.whiteCollarControlCount).toBe(12)
    expect(m.feltenNullCount).toBe(1)
    expect(m.dualExposedSocCount).toBe(3)
    expect(m.dualExposedEmpK).toBeCloseTo(6792.34, 2)

    expect(m.comparativeLaborCount).toBe(72)
    expect(m.causalStudyCount).toBe(labor.totals.totalStudies)
    expect(m.causalStudyCount).toBe(24)
    expect(m.causalShaVerifiedCount).toBe(24)
    expect(m.trajectoryCount).toBe(dual.trajectories.length)
    expect(m.trajectoryCount).toBe(54)
    expect(m.oecdFiscalCount).toBe(12)
    expect(m.kaleckianCount).toBe(9)

    expect(m.forecastTotalCount).toBe(fc.totals.totalRows)
    expect(m.forecastTotalCount).toBe(33)
    expect(m.forecastPreregisteredCount).toBe(19)
    expect(m.forecastExternalCount).toBe(14)
    expect(m.forecastResolvedCount).toBe(3)
    expect(m.forecastShaVerifiedCount).toBe(32)
    expect(m.forecastNullShaCount).toBe(1)

    // 5 explicit null grand-mean locks
    expect(m.pooledHypeDeltaGrandMean).toBeNull()
    expect(m.pooledEconometricsGrandMean).toBeNull()
    expect(m.pooledTcoGrandMean).toBeNull()
    expect(m.pooledCrossCountryMean).toBeNull()
    expect(m.pooledCrossSectorMean).toBeNull()
    expect(scaling.ring2bClaimLedger.pooledHypeDeltaGrandMean).toBeNull()
    expect(labor.totals.pooledGrandMean).toBeNull()
    expect(tco.pooledGrandMean).toBeNull()
    expect(dual.evidenceBoundaries.pooledCrossCountryMean).toBeNull()
    expect(dual.evidenceBoundaries.pooledCrossSectorMean).toBeNull()

    // Honest nulls & Eurostat 1.00x / JPN 2021 locks
    const claims = unpackClaims(cachedData.scaling.claims, cachedData.dicts)
    const legacy = claims.find((c) => c.claimId === 'claim-tesla-optimus-20k-week')
    expect(legacy?.hasPrimarySha).toBe(false)

    const occs = unpackOccupations(cachedData.tco.occupations, cachedData.dicts)
    const ds = occs.find((o) => o.occId === 'us-15-2051')
    expect(ds?.feltenAioe).toBeNull()

    const deEu = cachedData.tco.regionalBreakeven.filter((r) => r.countryIso2 === 'DE' || r.countryIso2 === 'EU')
    expect(deEu.length).toBe(4)
    for (const row of deEu) {
      expect(row.includesEmployerCost).toBe(true)
      expect(row.appliedEmployerMultiplier).toBe(1)
    }

    const jpn = cachedData.dualFront.oecdTaxProfiles.find((p) => p.wbCode === 'JPN')
    expect(jpn?.taxYear).toBe(2021)

    const fcs = unpackRoboticsForecasts(cachedData.forecasts.rows, cachedData.dicts)
    const prereg = fcs.filter((f) => f.isPreregistered)
    expect(prereg.length).toBe(19)
    for (const p of prereg) {
      expect(p.brierScore).toBeNull()
    }
    expect(cachedData.forecasts.retrospectiveOemCalibration.meanBrier).toBeCloseTo(0.24, 6)
    expect(cachedData.forecasts.retrospectiveOemCalibration.brierSkillScore).toBeCloseTo(-0.08, 4)
    expect(cachedData.forecasts.retrospectiveOemCalibration.murphyExact?.checkResidual).toBe(0)
    expect(m.academicDisclaimer.length).toBeGreaterThan(20)
  }, 30_000)

  test('pure robotics-engine formulas match canonical pipeline/CLI math within 1e-6', () => {
    for (const regime of ['low_tco_optimistic', 'mid_central_2030', 'high_tco_conservative'] as const) {
      for (const year of [2030, 2035, 2040] as const) {
        const pLocal = buildRegimeParamsForYear(regime, year, 2.0, 50, 80_000)
        const pRef = refBuildRegimeParams(regime, year, 2.0, 50, 80_000)
        const local = computeRobotFteTco(pLocal)
        const ref = refRobotTco(pRef)
        expect(Math.abs(local.tcoPerFteAnnualUsd - ref.tcoPerFteAnnualUsd)).toBeLessThanOrEqual(1e-6)
        expect(Math.abs(local.capexAnnualUsd - ref.capexAnnualUsd)).toBeLessThanOrEqual(1e-6)
        expect(Math.abs(local.effectiveFte - ref.effectiveFte)).toBeLessThanOrEqual(1e-6)

        const capLocal = computeBreakevenCapexUsd({
          fullyLoadedAnnualWageUsd: 73_815,
          discountRate: pLocal.discountRate,
          usefulLifeYears: pLocal.usefulLifeYears,
          maintShareOfAsp: pLocal.maintShareOfAsp,
          thetaAsp: local.thetaAsp,
          softwareAnnualUsd: pLocal.softwareAnnualUsd,
          energyMwhPerYear: pLocal.energyMwhPerYear,
          electricityUsdPerMwh: pLocal.electricityUsdPerMwh,
          supervisorLoadedWageUsd: pLocal.supervisorLoadedWageUsd,
          teleopRatioN: pLocal.teleopRatioN,
          sectorShifts: pLocal.sectorShifts,
          maxRobotShifts: pLocal.maxRobotShifts,
          uptimeFactor: pLocal.uptimeFactor,
          speedFactor: pLocal.speedFactor
        })
        const capRef = refBreakevenCapex({
          fullyLoadedAnnualWageUsd: 73_815,
          discountRate: pRef.discountRate,
          usefulLifeYears: pRef.usefulLifeYears,
          maintShareOfAsp: pRef.maintShareOfAsp,
          thetaAsp: ref.thetaAsp,
          softwareAnnualUsd: pRef.softwareAnnualUsd,
          energyMwhPerYear: pRef.energyMwhPerYear,
          electricityUsdPerMwh: pRef.electricityUsdPerMwh,
          supervisorLoadedWageUsd: pRef.supervisorLoadedWageUsd,
          teleopRatioN: pRef.teleopRatioN,
          sectorShifts: pRef.sectorShifts,
          maxRobotShifts: pRef.maxRobotShifts,
          uptimeFactor: pRef.uptimeFactor,
          speedFactor: pRef.speedFactor
        })
        expect(Math.abs((capLocal ?? 0) - (capRef ?? 0))).toBeLessThanOrEqual(1e-6)
      }
    }

    const bomLocal = computeOptimusBomEnvelopes(1_040_000, 603_307, 38_000)
    const bomRef = refOptimusBom(1_040_000, 603_307, 38_000)
    expect(bomLocal.ratioVsIfr2025GlobalIndustrial).toBe(bomRef.ratioVsIfr2025GlobalIndustrial)
    expect(bomLocal.handDofsMillionsPerYear).toBe(bomRef.handDofsMillionsPerYear)
    expect(bomLocal.bands[1]?.ndfebMetricTonsPerYear).toBe(bomRef.bands[1]?.ndfebMetricTonsPerYear)

    expect(Math.abs(computeInclusionExclusionDisplacement(0.14, 0.26) - refInclExcl(0.14, 0.26))).toBeLessThanOrEqual(
      1e-12
    )
    expect(
      Math.abs(computePincerReallocationRate(0.78, 1.15, 0.14, 0.15, 0.06) - refPincer(0.78, 1.15, 0.14, 0.15, 0.06))
    ).toBeLessThanOrEqual(1e-12)

    const s2 = DUAL_FRONT_SCENARIOS[1]
    if (!s2) throw new Error('Missing S2 scenario')
    const localSim = simulateSixEconomies(
      cachedData.dualFront.laborBaselines2026,
      cachedData.dualFront.demographicAnchors,
      cachedData.dualFront.usMacroAnchors.physicalBaseRateByYear,
      cachedData.dualFront.usMacroAnchors.spofScaleFactorByYear,
      s2
    )
    const refBaselines = cachedData.dualFront.laborBaselines2026.map((b) => ({
      country_iso2: b.countryIso2 as 'US' | 'CN' | 'EU' | 'DE' | 'JP' | 'KR',
      period: '2026',
      u3_national_pct: b.u3NationalPct,
      u3_ilo_modelled_pct: b.u3IloModelledPct,
      youth_unemp_national_pct: b.youthUnempNationalPct,
      youth_unemp_ilo_modelled_pct: b.youthUnempIloModelledPct,
      broad_slack_u6_or_lu4_pct: b.broadSlackU6OrLu4Pct,
      broad_slack_metric_note: null,
      lu2_ilo_modelled_pct: b.lu2IloModelledPct,
      prime_age_epop_25_54_pct: b.primeAgeEpop2554Pct,
      cn_epop_25plus_ilo_modelled_pct: b.cnEpop25PlusIloModelledPct,
      ifr_robot_density_per_10k: null
    }))
    const refSim = refSixEcon(
      refBaselines,
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      cachedData.dualFront.usMacroAnchors.physicalBaseRateByYear,
      cachedData.dualFront.usMacroAnchors.spofScaleFactorByYear,
      [s2]
    )
    for (const r of refSim) {
      const l = localSim.find((x) => x.economy === r.economy && x.year === r.year)
      expect(Math.abs((l?.projectedU3SpofCappedPct ?? -1) - r.projectedU3SpofCappedPct)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((l?.projectedU3UnconstrainedPct ?? -1) - r.projectedU3UnconstrainedPct)).toBeLessThanOrEqual(1e-6)
    }

    const fiscalLocal = computeOecdFiscalShock(
      cachedData.dualFront.oecdTaxProfiles,
      -4.5,
      cachedData.dualFront.demographicAnchors,
      cachedData.dualFront.usMacroAnchors.coePctGdp
    )
    const fiscalRef = refOecdMatrix(
      OECD_S13_TAX_PROFILES_2022,
      [-4.5],
      WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040,
      cachedData.dualFront.usMacroAnchors.coePctGdp
    )
    for (const r of fiscalRef) {
      const l = fiscalLocal.find((x) => x.wbCode === r.wbCode)
      expect(Math.abs((l?.doubleSqueeze2040NetPct ?? 0) - r.doubleSqueeze2040NetPct)).toBeLessThanOrEqual(1e-6)
    }
  })

  test('robotics.json stays <= 256,000 B with zero FORBIDDEN_PATTERNS hits and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1209-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'robotics.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'robotics.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'robotics.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = readFileSync(join(tmpDir, 'robotics.json'), 'utf-8')
      expect(findForbiddenPatternHits(serialized)).toEqual([])

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('pure robotics-engine unpackers, filters, CSV builders & deep links work cleanly', () => {
    const platforms = unpackPlatforms(cachedData.scaling.platforms, cachedData.dicts)
    const deployments = unpackDeployments(cachedData.scaling.deployments, cachedData.dicts)
    const claims = unpackClaims(cachedData.scaling.claims, cachedData.dicts)
    const models = unpackVlaModels(cachedData.vla.models, cachedData.dicts)
    const occs = unpackOccupations(cachedData.tco.occupations, cachedData.dicts)
    const trajs = unpackTrajectories(cachedData.dualFront.trajectories)
    const labor = unpackComparativeLabor(cachedData.dualFront.comparativeLabor)
    const studies = unpackCausalStudies(cachedData.dualFront.causalStudies, cachedData.dicts)
    const fcs = unpackRoboticsForecasts(cachedData.forecasts.rows, cachedData.dicts)

    expect(platforms.length).toBe(15)
    expect(deployments.length).toBe(107)
    expect(claims.length).toBe(10)
    expect(models.length).toBe(27)
    expect(occs.length).toBe(64)
    expect(trajs.length).toBe(54)
    expect(labor.length).toBe(72)
    expect(studies.length).toBe(24)
    expect(fcs.length).toBe(33)

    expect(filterPlatforms(platforms, '', 'humanoid').length).toBe(13)
    expect(filterPlatforms(platforms, '', 'control').length).toBe(2)
    expect(filterDeployments(deployments, '', 'all', true).length).toBe(6)
    expect(filterClaims(claims, '', 'verified').length).toBe(2)
    expect(filterVlaModels(models, '', 'vla_end_to_end', 'all').length).toBe(13)
    expect(filterOccupations(occs, '', 'all', true).length).toBe(3)
    expect(filterComparativeLabor(labor, '', 'US').length).toBe(12)
    expect(filterCausalStudies(studies, '', 'all').length).toBe(24)
    expect(filterRoboticsForecasts(fcs, '', 'all', 'resolved').length).toBe(3)
    expect(filterRoboticsForecasts(fcs, '', 'all', 'preregistered').length).toBe(19)

    expect(buildPlatformsCsvRows(platforms).length).toBe(15)
    expect(buildDeploymentsCsvRows(deployments).length).toBe(107)
    expect(buildClaimsCsvRows(claims).length).toBe(10)
    expect(buildVlaModelsCsvRows(models).length).toBe(27)
    expect(buildOccupationsCsvRows(occs).length).toBe(64)
    expect(buildComparativeLaborCsvRows(labor).length).toBe(72)
    expect(buildCausalStudiesCsvRows(studies).length).toBe(24)
    expect(buildRoboticsForecastsCsvRows(fcs).length).toBe(33)
    expect(sourceArchiveHref('src/test-rob')).toBe('/lens/04-timeline?tab=sources&q=src%2Ftest-rob')
  })
})
