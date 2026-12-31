import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeAgenticSecurity } from '../../../packages/cli/src/agentic-security.ts'
import { analyzeAlignmentControl } from '../../../packages/cli/src/alignment-control.ts'
import { analyzeCbrnUplift } from '../../../packages/cli/src/cbrn-uplift.ts'
import { auditClaims } from '../../../packages/cli/src/claim-auditor.ts'
import { analyzeCyberAsymmetry } from '../../../packages/cli/src/cyber-asymmetry.ts'
import { analyzeEcologicalValidity } from '../../../packages/cli/src/ecological-validity.ts'
import {
  computeBrierScore as refBrier,
  computeBrierSkillScore as refBss,
  computeLogLoss as refLogLoss,
  scoreForecasts
} from '../../../packages/cli/src/forecast-scorer.ts'
import { analyzeIdentityMilitary } from '../../../packages/cli/src/identity-military.ts'
import { analyzeWeightsProliferation } from '../../../packages/cli/src/weight-proliferation.ts'
import { LENSES } from '../src/config/lenses.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { buildTrajectoriesData } from '../src/data/builders/trajectories.ts'
import {
  buildBlockersCsvRows,
  buildClaimsCsvRows,
  buildForecastsCsvRows,
  buildRctsCsvRows,
  buildSecurityCsvRows,
  computeBrierScore,
  computeBrierSkillScore,
  computeCompoundingHijack,
  computeCotAuditBudget,
  computeLogLoss,
  computeMaxPerStepAsr,
  computeSynthesisLeakage,
  domainToPillarId,
  filterBlockers,
  filterClaimAudits,
  filterForecasts,
  filterRctStudies,
  filterSecurityAudits,
  SECURITY_PILLARS,
  sourceArchiveHref,
  unpackBaselineDivergences,
  unpackBlockers,
  unpackClaimAudits,
  unpackCostSpread,
  unpackDeltaHypePairs,
  unpackDiscoveryTiers,
  unpackForecasts,
  unpackHoldout,
  unpackRctChasm,
  unpackRctStudies,
  unpackRegimeForecasts,
  unpackSecurityAudits
} from '../src/features/trajectories/trajectories-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.08 Lens 7 (/lens/07-trajectories)', () => {
  const cachedData = buildTrajectoriesData()

  test('LENSES[6] is live with v_forecast_scorecard at [0] and 15 total lenses', () => {
    const seventh = LENSES[6]
    expect(seventh?.slug).toBe('07-trajectories')
    expect(seventh?.status).toBe('live')
    expect(seventh?.primaryViews[0]).toBe('v_forecast_scorecard')
    expect(LENSES.length).toBe(15)
  })

  test('buildTrajectoriesData matches all 9 canonical Ring 4 analyzers and anti-pooling rules', () => {
    const claims = auditClaims(DIST_DB_PATH)
    const eco = analyzeEcologicalValidity(DIST_DB_PATH)
    const cyber = analyzeCyberAsymmetry(DIST_DB_PATH)
    const agentic = analyzeAgenticSecurity(DIST_DB_PATH)
    const weights = analyzeWeightsProliferation(DIST_DB_PATH)
    const cbrn = analyzeCbrnUplift(DIST_DB_PATH)
    const align = analyzeAlignmentControl(DIST_DB_PATH)
    const idmil = analyzeIdentityMilitary(DIST_DB_PATH)
    const fc = scoreForecasts(DIST_DB_PATH)

    const m = cachedData.meta
    expect(m.blockerCount).toBe(13)
    expect(m.blockerSev5Count).toBe(5)
    expect(m.blockerSev4Count).toBe(7)
    expect(m.blockerSev3Count).toBe(1)
    expect(m.regimeCount).toBe(5)

    const expectedSecTotal =
      cyber.totals.totalCyberAudits +
      agentic.totals.totalAgenticAndPoisonAudits +
      weights.totals.totalWeightSecurityAudits +
      cbrn.totals.totalCbrnAudits +
      align.totals.totalAlignmentAudits +
      idmil.totals.totalP431Audits
    expect(m.securityAuditCount).toBe(181)
    expect(m.securityAuditCount).toBe(expectedSecTotal)
    expect(m.securityDomainCount).toBe(8)
    expect(m.securityPillarCount).toBe(6)
    expect(m.securityIncidentCount).toBe(19)
    expect(m.securityUnsolvedCount).toBe(41)
    expect(m.securityShaVerifiedCount).toBe(175)
    expect(m.securityNullShaCount).toBe(6)

    const p4 = cachedData.security.pillarSummary.find((p) => p.pillarId === 'p4_cbrn')
    const p5 = cachedData.security.pillarSummary.find((p) => p.pillarId === 'p5_alignment')
    const mil = cachedData.security.domainMaturityMatrix.find((d) => d.domain === 'autonomous_military_escalation')
    expect(p4?.incidentCount).toBe(0)
    expect(p5?.incidentCount).toBe(0)
    expect(mil?.incidents).toBe(0)

    expect(m.claimTotalCount).toBe(48)
    expect(m.claimFrontier39Count).toBe(claims.ledgerSummary.totalClaims)
    expect(m.claimFrontier39Count).toBe(39)
    expect(m.claimRobotics9Count).toBe(9)
    expect(m.pooledHypeDeltaGrandMean).toBeNull()
    expect(m.pooledEffectSize).toBeNull()
    expect(m.deltaHypeValidPairCount).toBe(144)
    expect(m.deltaHypeThirdPartyScaffoldCount).toBe(125)
    expect(m.deltaHypeFirstPartyCount).toBe(19)
    expect(m.deltaHypeQuarantinedMcqCount).toBe(50)

    expect(m.rctTotalCount).toBe(71)
    expect(m.rctNonRoboticsCount).toBe(eco.totals.totalStudies)
    expect(m.rctNonRoboticsCount).toBe(47)
    expect(m.rctRoboticsCount).toBe(24)
    expect(m.discoveryCount).toBe(13)
    expect(m.discoveryTier4Count).toBe(0)

    expect(m.forecastTotalCount).toBe(fc.totals.totalForecasts)
    expect(m.forecastTotalCount).toBe(174)
    expect(m.forecastPreregisteredCount).toBe(106)
    expect(m.forecastExternalCount).toBe(68)
    expect(m.forecastResolvedCount).toBe(26)
    expect(m.forecastResolvedPreregisteredCount).toBe(0)
    expect(m.forecastDomainCount).toBe(12)
    expect(m.baselineDivergenceCount).toBe(37)

    for (const s of cachedData.blockersRegimes.regimeSimplices) {
      expect(s.valid).toBe(true)
      expect(Math.abs(s.sum - 1)).toBeLessThanOrEqual(1e-6)
    }
    expect(cachedData.forecasts.murphyExact?.checkResidual).toBe(0)

    const metaculus = cachedData.forecasts.byForecasterType.find((t) => t.forecasterType === 'metaculus_community')
    const econ = cachedData.forecasts.byForecasterType.find((t) => t.forecasterType === 'economist_consensus')
    const lab = cachedData.forecasts.byForecasterType.find((t) => t.forecasterType === 'frontier_lab')
    expect(metaculus?.meanBrierResolved).toBeCloseTo(0.042682, 5)
    expect(econ?.meanBrierResolved).toBeCloseTo(0.34, 5)
    expect(lab?.meanBrierResolved).toBeCloseTo(0.351538, 5)

    expect(m.nonInvestmentAdviceNotice.length).toBeGreaterThan(20)
    expect(m.defensiveSecurityNotice.length).toBeGreaterThan(20)
  }, 30_000)

  test('proper-scoring and defensive-risk calculators match canonical CLI math', () => {
    for (const p of [0.001, 0.25, 0.5, 0.75, 0.999]) {
      for (const y of [0, 1] as const) {
        expect(Math.abs(computeBrierScore(p, y) - refBrier(p, y))).toBeLessThanOrEqual(1e-12)
        expect(Math.abs(computeLogLoss(p, y) - refLogLoss(p, y))).toBeLessThanOrEqual(1e-12)
      }
    }
    expect(
      Math.abs((computeBrierSkillScore(0.042682, 0.423077) ?? 0) - (refBss(0.042682, 0.423077) ?? 0))
    ).toBeLessThanOrEqual(1e-12)
    expect(computeBrierSkillScore(0.2, 0)).toBeNull()

    expect(computeCompoundingHijack(0.01, 50).pct).toBeCloseTo(39.4994, 3)
    expect(computeMaxPerStepAsr(0.05, 50).maxAsrPct).toBeCloseTo(0.1025, 3)
    expect(computeCotAuditBudget(0.95, 0.25, 0.05).requiredAuditFractionBStar).toBeCloseTo(0.8261, 4)
    const ibbis = computeSynthesisLeakage(98, 5, 5)
    expect(ibbis.totalResidualUnscreenedPct).toBe(11.56)
    expect(ibbis.effectiveScreenedCapturePct).toBe(88.44)
  })

  test('trajectories.json stays <= 256,000 B with zero FORBIDDEN_PATTERNS hits and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1208-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'trajectories.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'trajectories.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'trajectories.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = readFileSync(join(tmpDir, 'trajectories.json'), 'utf-8')
      expect(findForbiddenPatternHits(serialized)).toEqual([])

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('pure trajectories-engine unpackers, 6-pillar mapping, filters, CSV & deep links work cleanly', () => {
    const blockers = unpackBlockers(cachedData.blockersRegimes.blockers, cachedData.dicts)
    const regFc = unpackRegimeForecasts(cachedData.blockersRegimes.regimeForecasts, cachedData.dicts)
    const sec = unpackSecurityAudits(cachedData.security.rows, cachedData.dicts)
    const claims = unpackClaimAudits(cachedData.audits.claimRows, cachedData.dicts)
    const dh = unpackDeltaHypePairs(cachedData.audits.deltaHypePairs, cachedData.dicts)
    const cost = unpackCostSpread(cachedData.audits.topCostSpread, cachedData.dicts)
    const holdout = unpackHoldout(cachedData.audits.holdout)
    const rcts = unpackRctStudies(cachedData.audits.rctRows, cachedData.dicts)
    const chasm = unpackRctChasm(cachedData.audits.rctChasm)
    const disc = unpackDiscoveryTiers(cachedData.audits.discoveryTiers)
    const fcs = unpackForecasts(cachedData.forecasts.rows, cachedData.dicts)
    const divs = unpackBaselineDivergences(cachedData.forecasts.divergences, cachedData.dicts)

    expect(blockers.length).toBe(13)
    expect(regFc.length).toBe(11)
    expect(sec.length).toBe(181)
    expect(claims.length).toBe(48)
    expect(dh.length).toBe(144)
    expect(cost.length).toBe(15)
    expect(holdout.length).toBe(5)
    expect(rcts.length).toBe(71)
    expect(chasm.length).toBe(8)
    expect(disc.length).toBe(5)
    expect(fcs.length).toBe(174)
    expect(divs.length).toBe(37)

    expect(SECURITY_PILLARS.length).toBe(6)
    expect(domainToPillarId('data_poisoning_supply_chain')).toBe('p2_agentic')
    expect(domainToPillarId('autonomous_military_escalation')).toBe('p6_identity_mil')

    expect(filterBlockers(blockers, '', '1').length).toBeGreaterThanOrEqual(1)
    expect(filterSecurityAudits(sec, '', 'all', true).length).toBe(19)
    expect(filterSecurityAudits(sec, '', 'p2_agentic', false).length).toBe(33)
    expect(filterClaimAudits(claims, '', 'frontier39').length).toBe(39)
    expect(filterClaimAudits(claims, '', 'robotics9').length).toBe(9)
    expect(filterRctStudies(rcts, '', 'physical_robotics').length).toBe(24)
    expect(filterForecasts(fcs, '', 'all', 'resolved').length).toBe(26)
    expect(filterForecasts(fcs, '', 'all', 'preregistered').length).toBe(106)

    expect(buildBlockersCsvRows(blockers).length).toBe(13)
    expect(buildSecurityCsvRows(sec).length).toBe(181)
    expect(buildClaimsCsvRows(claims).length).toBe(48)
    expect(buildRctsCsvRows(rcts).length).toBe(71)
    expect(buildForecastsCsvRows(fcs).length).toBe(174)
    expect(sourceArchiveHref('src/test-42')).toBe('/lens/04-timeline?tab=sources&q=src%2Ftest-42')
  })
})
