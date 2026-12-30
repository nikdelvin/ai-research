import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import {
  analyzePowerEquilibria,
  computeBeckerStiglerBowlesSanction,
  formatPowerEquilibriaReport,
  inverseMillsUpperTail,
  normalCdf,
  normalQuantile,
  simulateCoupledOdeRk4,
  solveCoupledReplicatorNiche,
  solveGaussianTraitCoupling,
  solvePerdomoWedge,
  solveWeitzTilmanHopf
} from '../src/power-equilibria.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('P9.05 pure closed-form replicator, Gaussian, Perdomo & sanction math', () => {
  test('normalCdf, normalQuantile, and inverseMillsUpperTail match canonical analytical values', () => {
    expect(Math.abs(normalCdf(0) - 0.5)).toBeLessThan(1e-6)
    expect(Math.abs(normalCdf(1.959964) - 0.975)).toBeLessThan(1e-6)
    expect(Math.abs(normalCdf(-1.959964) - 0.025)).toBeLessThan(1e-6)
    expect(Math.abs(normalQuantile(0.95) - 1.6448536)).toBeLessThan(1e-6)

    const mills10 = inverseMillsUpperTail(normalQuantile(0.9))
    const mills05 = inverseMillsUpperTail(normalQuantile(0.95))
    const mills01 = inverseMillsUpperTail(normalQuantile(0.99))
    const mills001 = inverseMillsUpperTail(normalQuantile(0.999))

    expect(Math.abs(mills10 - 1.755)).toBeLessThan(0.002)
    expect(Math.abs(mills05 - 2.0627)).toBeLessThan(0.002)
    expect(Math.abs(mills01 - 2.6652)).toBeLessThan(0.002)
    expect(Math.abs(mills001 - 3.3671)).toBeLessThan(0.003)
  })

  test('Becker-Stigler-Bowles formula reproduces F=0 zero, small-F crowding-out dip, and break-even F*', () => {
    const base = {
      detectionProb: 0.35,
      captureLeakage: 0.25,
      crowdOutMax: 0.45,
      crowdOutScale: 1.0,
      targetEscapeBarrier: 1.35
    }
    const zero = computeBeckerStiglerBowlesSanction({ ...base, fine: 0 })
    expect(zero.isVoluntaryZero).toBe(true)
    expect(zero.netSanction).toBe(0)
    expect(zero.inCrowdingOutBackfireZone).toBe(false)
    expect(zero.breakEvenFineFStar).not.toBeNull()
    expect(zero.escapeFineRequired).not.toBeNull()

    const dip = computeBeckerStiglerBowlesSanction({ ...base, fine: 0.5 })
    expect(dip.inCrowdingOutBackfireZone).toBe(true)
    expect(dip.netSanction).toBeLessThan(0)

    const above = computeBeckerStiglerBowlesSanction({ ...base, fine: (zero.breakEvenFineFStar ?? 2) + 0.5 })
    expect(above.inCrowdingOutBackfireZone).toBe(false)
    expect(above.netSanction).toBeGreaterThan(0)

    const escapeRes = computeBeckerStiglerBowlesSanction({ ...base, fine: zero.escapeFineRequired ?? 10 })
    expect(Math.abs(escapeRes.netSanction - 1.35)).toBeLessThan(1e-3)
  })

  test('Perdomo (2020) contraction boundary and exact theta_PS != theta_PO welfare wedge', () => {
    const contract = solvePerdomoWedge({ epsilon: 0.4, beta: 0.6, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.25 })
    expect(contract.rrmContracts).toBe(true)
    expect(contract.rhoRrm).toBeCloseTo(0.24, 6)
    expect(contract.thetaPs).not.toBeCloseTo(contract.thetaPo ?? 0, 3)
    expect(contract.welfareWedge).toBeGreaterThan(0)

    const diverge = solvePerdomoWedge({ epsilon: 1.2, beta: 1.0, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.3 })
    expect(diverge.rrmContracts).toBe(false)
    expect(diverge.rhoRrm).toBeGreaterThan(1)
  })

  test('Weitz-Tilman Hopf sign flip across gamma_Hopf and neutral center when unbuffered', () => {
    const neutral = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: 0.4,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0
    })
    expect(neutral.regime).toBe('neutral_center')
    expect(neutral.interiorNStar).toBeCloseTo(0.428571, 4)

    const hopfUnstable = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: 0.1,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0,
      selfFeedbackSigmaX: 0.6,
      resourceFrictionDeltaN: 0.8
    })
    expect(hopfUnstable.gammaHopfCeiling).toBeCloseTo(0.18, 6)
    expect(hopfUnstable.regime).toBe('hopf_limit_cycle')

    const damped = solveWeitzTilmanHopf({
      thetaW: 1.5,
      gamma: (hopfUnstable.gammaHopfCeiling ?? 0.18) + 0.5,
      uC0: 1.0,
      uD0: 0.4,
      uC1: 0.2,
      uD1: 1.0,
      selfFeedbackSigmaX: 0.6,
      resourceFrictionDeltaN: 0.8
    })
    expect(damped.regime).toBe('damped_spiral_to_interior')
  })

  test('Price-Lande drift, Granovetter variance sweep, and RK4 parity match analytical attractors', () => {
    const g = solveGaussianTraitCoupling({
      mu: 0,
      sigma: 1,
      omega: 1.5,
      h2Culture: 0.5,
      thetaTarget: 1.2,
      thresholdMean: 0.25,
      thresholdSigmaSweep: [0.5, 1.0, 1.5]
    })
    expect(g.priceLandeDeltaMu).toBeGreaterThan(0)
    expect(g.priceLandeDeltaMu).toBeCloseTo(0.5 * (1 / 3.25) * 1.2, 6)
    expect(g.granovetterSweep.length).toBe(3)
    // At low thresholdMean=0.25, tight sigma=0.5 cascades further toward 1 than wide sigma=1.5 (flattening toward 0.5)
    expect(g.granovetterSweep[0]?.eqFromZero ?? 0).toBeGreaterThan(g.granovetterSweep[2]?.eqFromZero ?? 1)
    const gHigh = solveGaussianTraitCoupling({
      mu: 0,
      sigma: 1,
      omega: 1.5,
      h2Culture: 0.5,
      thetaTarget: 1.2,
      thresholdMean: 0.75,
      thresholdSigmaSweep: [0.2, 1.5]
    })
    // At high thresholdMean=0.75, tight sigma=0.2 stalls near 0 while wide sigma=1.5 unlocks partial mobilization
    expect(gHigh.granovetterSweep[0]?.eqFromZero ?? 1).toBeLessThan(gHigh.granovetterSweep[1]?.eqFromZero ?? 0)

    const escapeParams = {
      sNet: 1.35,
      kappaCoop: 0.35,
      omegaOpenWeight: 0.45,
      deltaPiArbitrage: 0.85,
      muConformist: 0.3,
      deltaTR: 0.2,
      alphaNiche: 0.25,
      gamma: 0.5
    }
    const sol = solveCoupledReplicatorNiche(escapeParams)
    expect(sol.phase).toBe('cooperative_escape')
    const sim = simulateCoupledOdeRk4(escapeParams, 0.15, 0.15, 0.05, 800)
    expect(Math.abs(sim.finalX - 1)).toBeLessThan(1e-3)
    expect(Math.abs(sim.finalE - 1)).toBeLessThan(1e-3)
  })
})

describe('P9.05 live SQLite analyzePowerEquilibria integration', () => {
  test('live report satisfies zero-pooling, 21-case zero-other, Ring 2/3A/3B anchors, and provenance checks', () => {
    if (!existsSync(DB_PATH)) return
    const report = analyzePowerEquilibria(DB_PATH)
    expect(report.pooledPowerEquilibriumScore).toBeNull()
    expect(report.casePanel.length).toBe(21)
    expect(report.neuromodulatoryCount).toBe(10)
    expect(report.casePanel.some((r) => r.lm_lock_in_degree === 'other')).toBe(false)
    expect(report.casePanel.some((r) => r.gamma_timescale_bucket === 'other')).toBe(false)
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'power_ess_lock_in').length).toBe(7)
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'cooperative_or_commons_equilibrium').length).toBe(
      7
    )
    expect(report.casePanel.filter((r) => r.equilibrium_polarity === 'contested_mixed_regime').length).toBe(7)
    expect(
      report.casePanel.find((r) => r.case_id === 'case-voluntary-ai-summits-vs-race-defection')
        ?.statutory_or_sanction_flag
    ).toBe(0)
    expect(
      report.casePanel.find((r) => r.case_id === 'case-hereditary-elite-olson-sclerosis')?.statutory_or_sanction_flag
    ).toBe(0)
    expect(report.statutoryFlagByPolarity).toEqual({
      power_ess_lock_in: 0,
      cooperative_or_commons_equilibrium: 4,
      contested_mixed_regime: 3
    })

    expect(report.ring2Capital.ttmCapexUsdB).toBeCloseTo(709.807, 2)
    expect(report.ring2Capital.ttmCapexToDaRatio).toBeCloseTo(3.77, 1)
    expect(report.ring2Capital.netOffBsPoolUsdB).toBeCloseTo(271.096, 2)
    expect(report.ring2Capital.netOffBsDealCount).toBe(8)
    expect(report.ring2Capital.netOffBsExactMatch).toBe(true)

    expect(report.ring3aChinaStack.cnModelsIn165Plus).toBe(0)
    expect(report.ring3aChinaStack.eci155PlusRestrictedL1).toBe(5)
    expect(report.ring3aChinaStack.eci155PlusPermissiveL2).toBe(3)

    expect(report.ring3bStanceAndAgency.shiftCount).toBe(81)
    expect(report.ring3bStanceAndAgency.figureCount).toBe(59)
    expect(report.ring3bStanceAndAgency.distinctFiguresCovered).toBe(59)
    expect(report.ring3bStanceAndAgency.hardwareSpofTotal).toBe(11)
    expect(report.ring3bStanceAndAgency.hardwareSpofReversed).toBe(0)
    expect(report.ring3bStanceAndAgency.commercialTotal).toBe(69)
    expect(report.ring3bStanceAndAgency.commercialReversed).toBe(24)
    expect(report.ring3bStanceAndAgency.academicTotal).toBe(12)
    expect(report.ring3bStanceAndAgency.academicReversed).toBe(0)

    expect(report.fiveCanonicalScenarios.length).toBe(5)
    expect(report.hypotheses.length).toBe(5)
    expect(report.sixCounterEvidencePillars.length).toBe(6)

    // After Adapter #68 merges, src-p905-* will be 40/40 SHA-verified
    if (report.p905ProvenanceAudit.count > 0) {
      expect(report.p905ProvenanceAudit.count).toBe(40)
      expect(report.p905ProvenanceAudit.distinctUrls).toBe(40)
      expect(report.p905ProvenanceAudit.shaVerifiedCount).toBe(40)
    }

    const text = formatPowerEquilibriaReport(report)
    expect(text).toContain('pooledPowerEquilibriumScore: null')
    expect(text).toContain('Granovetter (1978)')
  })
})
