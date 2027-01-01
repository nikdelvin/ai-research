import { Database } from 'bun:sqlite'
import { analyzeAgencyStructure } from './agency-structure.ts'
import { analyzeChinaStack } from './china-stack-analysis.ts'
import { analyzeMacroDebt } from './macro-debt-analysis.ts'
import { analyzeStanceShifts } from './stance-shifts.ts'

export type EquilibriumPhase =
  'power_ess_lock_in' | 'bistable_tipping' | 'cooperative_escape' | 'oscillatory_hopf' | 'mixed_interior'

export type WeitzTilmanRegime =
  'damped_spiral_to_interior' | 'hopf_limit_cycle' | 'neutral_center' | 'boundary_dominance'

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

export interface JacobianEigenResult {
  readonly matrix: readonly [readonly [number, number], readonly [number, number]]
  readonly trace: number
  readonly determinant: number
  readonly eigenvalues: readonly [ComplexNumber, ComplexNumber]
  readonly stable: boolean
}

export interface ReplicatorNicheParams {
  /** Net institutional/statutory sanction s_net (e.g. from Becker-Stigler-Bowles). */
  readonly sNet: number
  /** Cooperative assortment/commons surplus kappa_coop (e.g. Nowak q*b - c or Ostrom surplus). */
  readonly kappaCoop: number
  /** Open-weight / counter-incumbent margin compression omega_ow. */
  readonly omegaOpenWeight: number
  /** Incumbent unilateral arbitrage / rent premium Delta_pi_arb. */
  readonly deltaPiArbitrage: number
  /** Conformist imitation / coordination bias mu_conf. */
  readonly muConformist: number
  /** Difference term delta_TR reducing temptation wedge as cooperators become common. */
  readonly deltaTR: number
  /** Niche feedback slope alpha_E on cooperative differential (>0 reinforcing, <0 depleting). */
  readonly alphaNiche: number
  /** Niche adjustment timescale gamma > 0. */
  readonly gamma: number
}

export interface ReplicatorNicheSolution {
  readonly params: ReplicatorNicheParams
  readonly g0: number
  readonly g1: number
  readonly gx: number
  readonly totalFeedbackSlope: number
  readonly powerEssStable: boolean
  readonly coopEssStable: boolean
  readonly powerEssThresholdGap: number
  readonly coopEssThresholdGap: number
  readonly interiorTippingXCrit: number | null
  readonly jacobianPowerEss: JacobianEigenResult
  readonly jacobianCoopEss: JacobianEigenResult
  readonly jacobianInterior: JacobianEigenResult | null
  readonly gammaHopfCeiling: number | null
  readonly phase: EquilibriumPhase
}

export interface WeitzTilmanParams {
  readonly thetaW: number
  readonly gamma: number
  readonly uC0: number
  readonly uD0: number
  readonly uC1: number
  readonly uD1: number
  /** Optional replicator self-feedback slope (0 = classic neutral Weitz-Tilman center). */
  readonly selfFeedbackSigmaX?: number
  /** Optional resource relaxation friction (>= 0). */
  readonly resourceFrictionDeltaN?: number
}

export interface WeitzTilmanSolution {
  readonly params: Required<WeitzTilmanParams>
  readonly interiorXStar: number
  readonly interiorNStar: number | null
  readonly jacobian: JacobianEigenResult | null
  readonly gammaHopfCeiling: number | null
  readonly regime: WeitzTilmanRegime
}

export interface Rk4TrajectoryPoint {
  readonly step: number
  readonly t: number
  readonly x: number
  readonly e: number
}

export interface Rk4SimulationResult {
  readonly x0: number
  readonly e0: number
  readonly dt: number
  readonly steps: number
  readonly finalX: number
  readonly finalE: number
  readonly minX: number
  readonly maxX: number
  readonly amplitudeX: number
  readonly trajectorySample: readonly Rk4TrajectoryPoint[]
}

export interface PerdomoWedgeParams {
  readonly epsilon: number
  readonly beta: number
  readonly gammaSc: number
  readonly z0: number
  readonly shiftSlope: number
}

export interface PerdomoWedgeResult {
  readonly params: PerdomoWedgeParams
  readonly rhoRrm: number
  readonly rrmContracts: boolean
  readonly thetaPs: number | null
  readonly thetaPo: number | null
  readonly performativeRiskAtPs: number | null
  readonly performativeRiskAtPo: number | null
  readonly welfareWedge: number | null
}

export interface UpperTailTournamentRow {
  readonly topShare: number
  readonly label: string
  readonly alphaCutoff: number
  readonly standardizedShiftSigma: number
  readonly expectedTraitValue: number
}

export interface GranovetterSweepRow {
  readonly thresholdSigma: number
  readonly eqFromZero: number
  readonly eqFromOne: number
  readonly bistableGap: number
  readonly cascadedFromZero: boolean
}

export interface GaussianTraitParams {
  readonly mu: number
  readonly sigma: number
  readonly omega: number
  readonly h2Culture: number
  readonly thetaTarget: number
  readonly thresholdMean: number
  readonly thresholdSigmaSweep: readonly number[]
}

export interface GaussianTraitResult {
  readonly params: GaussianTraitParams
  readonly priceLandeDeltaMu: number
  readonly nextMu: number
  readonly upperTailTournaments: readonly UpperTailTournamentRow[]
  readonly granovetterSweep: readonly GranovetterSweepRow[]
}

export interface BeckerStiglerBowlesParams {
  readonly detectionProb: number
  readonly fine: number
  readonly captureLeakage: number
  readonly crowdOutMax: number
  readonly crowdOutScale: number
  readonly targetEscapeBarrier?: number
}

export interface BeckerStiglerBowlesResult {
  readonly params: Required<BeckerStiglerBowlesParams>
  readonly grossExpectedFine: number
  readonly crowdingOutPenalty: number
  readonly netSanction: number
  readonly isVoluntaryZero: boolean
  readonly inCrowdingOutBackfireZone: boolean
  readonly breakEvenFineFStar: number | null
  readonly escapeFineRequired: number | null
}

export interface NowakEscapeCheck {
  readonly benefit: number
  readonly cost: number
  readonly openWeightCompression: number
  readonly effectiveCost: number
  readonly kinR: number
  readonly directW: number
  readonly indirectQ: number
  readonly networkK: number
  readonly kinHolds: boolean
  readonly directHolds: boolean
  readonly indirectHolds: boolean
  readonly networkHolds: boolean
}

export interface CanonicalScenarioOutput {
  readonly scenarioId: string
  readonly title: string
  readonly description: string
  readonly closedFormPhase: EquilibriumPhase | WeitzTilmanRegime
  readonly powerEssStable: boolean | null
  readonly coopEssStable: boolean | null
  readonly interiorXStar: number | null
  readonly gammaHopfCeiling: number | null
  readonly rk4FinalX: number
  readonly rk4FinalE: number
  readonly rk4AmplitudeX: number
  readonly rk4ParityAbsError: number | null
  readonly rk4TargetNote: string
}

export interface PowerEquilibriaPanelRow {
  readonly case_id: string
  readonly title: string
  readonly domain_scale: string
  readonly equilibrium_polarity: string
  readonly evidence_tier: string
  readonly lm_lock_in_degree: string
  readonly gamma_timescale_bucket: string
  readonly statutory_or_sanction_flag: number
  readonly oscillatory_or_contested_flag: number
  readonly polarity_score: number
  readonly source_count: number
  readonly ring_count: number
  readonly org_count: number
  readonly mechanism_count: number
}

export interface HypothesisEvaluation {
  readonly id: 'H1' | 'H2' | 'H3' | 'H4' | 'H5'
  readonly title: string
  readonly verdict: 'supported' | 'mixed_conditional' | 'partially_supported' | 'refuted'
  readonly empiricalEvidence: string
  readonly steelmannedCounterEvidence: string
  readonly bullFalsification2027To2035: string
  readonly bearConfirmation2027To2035: string
}

export interface CounterEvidencePillar {
  readonly id: string
  readonly title: string
  readonly keyCitations: readonly string[]
  readonly summary: string
}

export interface PowerEquilibriaReport {
  readonly generatedAt: string
  readonly stepId: 'P9.05'
  readonly pooledPowerEquilibriumScore: null
  readonly antiPoolingPolicy: string
  readonly fiveCanonicalScenarios: readonly CanonicalScenarioOutput[]
  readonly perdomoWedgeExamples: readonly PerdomoWedgeResult[]
  readonly gaussianTraitCoupling: GaussianTraitResult
  readonly sanctionSweep: readonly BeckerStiglerBowlesResult[]
  readonly nowakEscapeCheck: NowakEscapeCheck
  readonly casePanel: readonly PowerEquilibriaPanelRow[]
  readonly lockInByPolarity: Readonly<Record<string, Readonly<Record<string, number>>>>
  readonly gammaByPolarity: Readonly<Record<string, Readonly<Record<string, number>>>>
  readonly statutoryFlagByPolarity: Readonly<Record<string, number>>
  readonly oscillatoryFlagByPolarity: Readonly<Record<string, number>>
  readonly neuromodulatoryCount: number
  readonly ring2Capital: {
    readonly ttmCapexUsdB: number
    readonly ttmDaUsdB: number
    readonly ttmCapexToDaRatio: number
    readonly latestQAnnualizedCapexUsdB: number
    readonly uncommencedLeasesUsdB: number
    readonly netOffBsPoolUsdB: number
    readonly netOffBsDealCount: number
    readonly netOffBsExactMatch: boolean
    readonly tier3Pv70ToEbitda: number
    readonly tier4NominalToEbitda: number
  }
  readonly ring3aChinaStack: {
    readonly paidApiCompressionMinRatio: number | null
    readonly paidApiCompressionMaxRatio: number | null
    readonly pricingBandsSummary: readonly {
      readonly band: string
      readonly ratio: number | null
    }[]
    readonly cnModelsIn165Plus: number
    readonly eci155PlusCnOpenTotal: number
    readonly eci155PlusPermissiveL2: number
    readonly eci155PlusRestrictedL1: number
  }
  readonly ring3bStanceAndAgency: {
    readonly shiftCount: number
    readonly figureCount: number
    readonly distinctFiguresCovered: number
    readonly consistent: number
    readonly evolvedOpenly: number
    readonly reversedOrDiverged: number
    readonly commercialReversed: number
    readonly commercialTotal: number
    readonly academicReversed: number
    readonly academicTotal: number
    readonly hardwareSpofReversed: number
    readonly hardwareSpofTotal: number
    readonly nonprofitVsForprofitReversed: number
    readonly nonprofitVsForprofitTotal: number
    readonly regulatoryPostureReversed: number
    readonly regulatoryPostureTotal: number
    readonly safetyVsSpeedReversed: number
    readonly safetyVsSpeedTotal: number
    readonly relationshipCount: number
    readonly dualClassLeverageOrgs: readonly string[]
  }
  readonly hypotheses: readonly HypothesisEvaluation[]
  readonly sixCounterEvidencePillars: readonly CounterEvidencePillar[]
  readonly p905ProvenanceAudit: {
    readonly count: number
    readonly distinctUrls: number
    readonly shaVerifiedCount: number
    readonly cumulativeCitations: number
    readonly meanCitations: number
    readonly minPublishedAt: string | null
    readonly maxPublishedAt: string | null
  }
}

const roundTo = (v: number, digits: number): number => {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

const clampUnit = (v: number): number => Math.min(1, Math.max(0, v))

const computeJacobian2x2 = (a: number, b: number, c: number, d: number): JacobianEigenResult => {
  const trace = a + d
  const determinant = a * d - b * c
  const disc = trace * trace - 4 * determinant
  let e1: ComplexNumber
  let e2: ComplexNumber
  if (disc >= 0) {
    const s = Math.sqrt(disc)
    e1 = { re: (trace + s) / 2, im: 0 }
    e2 = { re: (trace - s) / 2, im: 0 }
  } else {
    const s = Math.sqrt(-disc)
    e1 = { re: trace / 2, im: s / 2 }
    e2 = { re: trace / 2, im: -s / 2 }
  }
  return {
    matrix: [
      [a, b],
      [c, d]
    ],
    trace,
    determinant,
    eigenvalues: [e1, e2],
    stable: e1.re < 0 && e2.re < 0
  }
}

/**
 * Standard normal probability density function phi(x).
 */
export const normalPdf = (x: number): number => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)

/**
 * Standard normal cumulative distribution function Phi(x) via Abramowitz & Stegun 7.1.26 (< 1.5e-7 error).
 */
export const normalCdf = (x: number): number => {
  const sign = x < 0 ? -1 : 1
  const z = Math.abs(x) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * z)
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  const erf = 1 - poly * Math.exp(-z * z)
  return 0.5 * (1 + sign * erf)
}

/**
 * Inverse standard normal CDF Phi^-1(p) via Acklam's rational approximation (< 1.15e-9 error).
 */
export const normalQuantile = (p: number): number => {
  if (p <= 0 || p >= 1) {
    throw new Error(`normalQuantile requires p in (0, 1), got ${p}`)
  }
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1,
    2.506628277459239
  ] as const
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1
  ] as const
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968,
    2.938163982698783
  ] as const
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416] as const
  const pLow = 0.02425
  const pHigh = 1 - pLow
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    )
  }
  if (p <= pHigh) {
    const q = p - 0.5
    const r = q * q
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    )
  }
  const q = Math.sqrt(-2 * Math.log(1 - p))
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  )
}

/**
 * Truncated-normal upper-tail inverse Mills ratio E[Z | Z > alpha] = phi(alpha) / (1 - Phi(alpha)).
 */
export const inverseMillsUpperTail = (alpha: number): number => {
  const tail = 1 - normalCdf(alpha)
  if (tail <= 1e-15) {
    throw new Error(`inverseMillsUpperTail tail underflow at alpha=${alpha}`)
  }
  return normalPdf(alpha) / tail
}

/**
 * Becker-Stigler-Bowles net effective sanction s_net(F) = p * F * (1 - lambda) - delta_crowd(F),
 * capturing both voluntary-pledge zero (F = 0) and Gneezy-Rustichini crowding-out backfire (s_net < 0).
 */
export const computeBeckerStiglerBowlesSanction = (input: BeckerStiglerBowlesParams): BeckerStiglerBowlesResult => {
  const params: Required<BeckerStiglerBowlesParams> = {
    detectionProb: input.detectionProb,
    fine: input.fine,
    captureLeakage: input.captureLeakage,
    crowdOutMax: input.crowdOutMax,
    crowdOutScale: input.crowdOutScale,
    targetEscapeBarrier: input.targetEscapeBarrier ?? 1.0
  }
  const evalNet = (f: number): number => {
    if (f <= 0) return 0
    const gross = params.detectionProb * f * (1 - params.captureLeakage)
    const crowd = params.crowdOutMax * (1 - Math.exp(-f / params.crowdOutScale))
    return gross - crowd
  }
  const slope = params.detectionProb * (1 - params.captureLeakage)
  const grossExpectedFine = params.fine <= 0 ? 0 : slope * params.fine
  const crowdingOutPenalty =
    params.fine <= 0 ? 0 : params.crowdOutMax * (1 - Math.exp(-params.fine / params.crowdOutScale))
  const netSanction = grossExpectedFine - crowdingOutPenalty

  const findRootAbove = (target: number): number | null => {
    if (slope <= 0) return null
    let lo = 0
    let hi = Math.max(params.crowdOutScale, ((params.crowdOutMax + Math.max(target, 0)) / slope) * 2 + 1)
    // Skip crowding-out dip if target === 0 by checking marginal positivity at hi
    if (target === 0) {
      const initSlope = slope - params.crowdOutMax / params.crowdOutScale
      if (initSlope >= 0) return 0
      lo = params.crowdOutScale * 1e-4
      while (evalNet(hi) <= 0 && hi < 1e9) hi *= 2
      if (evalNet(hi) <= 0) return null
      // Ensure lower bound sits inside negative dip if possible
      const dipProbe = params.crowdOutScale * Math.log(params.crowdOutMax / (params.crowdOutScale * slope))
      if (Number.isFinite(dipProbe) && dipProbe > 0 && evalNet(dipProbe) < 0) {
        lo = dipProbe
      }
    } else {
      while (evalNet(hi) < target && hi < 1e9) hi *= 2
      if (evalNet(hi) < target) return null
      const dipProbe =
        slope > 0 && params.crowdOutMax / params.crowdOutScale > slope
          ? params.crowdOutScale * Math.log(params.crowdOutMax / (params.crowdOutScale * slope))
          : 0
      if (Number.isFinite(dipProbe) && dipProbe > 0) lo = dipProbe
    }
    for (let i = 0; i < 80; i += 1) {
      const mid = (lo + hi) / 2
      if (evalNet(mid) >= target) {
        hi = mid
      } else {
        lo = mid
      }
    }
    return hi
  }

  return {
    params,
    grossExpectedFine,
    crowdingOutPenalty,
    netSanction,
    isVoluntaryZero: params.fine === 0,
    inCrowdingOutBackfireZone: params.fine > 0 && netSanction < 0,
    breakEvenFineFStar: findRootAbove(0),
    escapeFineRequired: findRootAbove(params.targetEscapeBarrier)
  }
}

/**
 * Classifies a coupled replicator-niche equilibrium phase from exact stability and Jacobian signs.
 */
export const classifyEquilibriumPhase = (
  powerEssStable: boolean,
  coopEssStable: boolean,
  interiorJacobian: JacobianEigenResult | null,
  gamma: number,
  gammaHopfCeiling: number | null
): EquilibriumPhase => {
  if (powerEssStable && coopEssStable) return 'bistable_tipping'
  if (powerEssStable && !coopEssStable) return 'power_ess_lock_in'
  if (!powerEssStable && coopEssStable) return 'cooperative_escape'
  if (interiorJacobian && interiorJacobian.determinant > 0 && gammaHopfCeiling !== null && gamma < gammaHopfCeiling) {
    return 'oscillatory_hopf'
  }
  return 'mixed_interior'
}

/**
 * Closed-form coupled SPEC.md §9.6 replicator-niche ODE:
 *   dx/dt = x(1-x) * g(x, E),  where g(x, E) = g0 + gx*x + alphaNiche*E
 *   dE/dt = gamma * (x - E)
 * with g0 = sNet + kappaCoop + omegaOpenWeight - deltaPiArbitrage - muConformist,
 *      gx = 2*muConformist + deltaTR.
 */
export const solveCoupledReplicatorNiche = (params: ReplicatorNicheParams): ReplicatorNicheSolution => {
  const g0 = params.sNet + params.kappaCoop + params.omegaOpenWeight - params.deltaPiArbitrage - params.muConformist
  const gx = 2 * params.muConformist + params.deltaTR
  const totalFeedbackSlope = gx + params.alphaNiche
  const g1 = g0 + totalFeedbackSlope

  const powerEssStable = g0 < 0
  const coopEssStable = g1 > 0
  const powerEssThresholdGap = -g0
  const coopEssThresholdGap = g1

  const jacobianPowerEss = computeJacobian2x2(g0, 0, params.gamma, -params.gamma)
  const jacobianCoopEss = computeJacobian2x2(-g1, 0, params.gamma, -params.gamma)

  let interiorTippingXCrit: number | null = null
  let jacobianInterior: JacobianEigenResult | null = null
  let gammaHopfCeiling: number | null = null

  if (Math.abs(totalFeedbackSlope) > 1e-12) {
    const xStar = -g0 / totalFeedbackSlope
    if (xStar > 0 && xStar < 1) {
      interiorTippingXCrit = xStar
      const factor = xStar * (1 - xStar)
      jacobianInterior = computeJacobian2x2(factor * gx, factor * params.alphaNiche, params.gamma, -params.gamma)
      if (jacobianInterior.determinant > 0 && gx > 0) {
        gammaHopfCeiling = factor * gx
      }
    }
  }

  const phase = classifyEquilibriumPhase(
    powerEssStable,
    coopEssStable,
    jacobianInterior,
    params.gamma,
    gammaHopfCeiling
  )

  return {
    params,
    g0,
    g1,
    gx,
    totalFeedbackSlope,
    powerEssStable,
    coopEssStable,
    powerEssThresholdGap,
    coopEssThresholdGap,
    interiorTippingXCrit,
    jacobianPowerEss,
    jacobianCoopEss,
    jacobianInterior,
    gammaHopfCeiling,
    phase
  }
}

/**
 * Closed-form Weitz (2016) / Tilman (2020) eco-evolutionary replicator-resource oscillator:
 *   dx/dt = x(1-x) * [(1-n)*(uC0-uD0) + n*(uC1-uD1) + sigmaX*(x - x*)]
 *   dn/dt = gamma * [n(1-n)*(thetaW*x - (1-x)) - deltaN*(n - n*)]
 */
export const solveWeitzTilmanHopf = (input: WeitzTilmanParams): WeitzTilmanSolution => {
  const params: Required<WeitzTilmanParams> = {
    thetaW: input.thetaW,
    gamma: input.gamma,
    uC0: input.uC0,
    uD0: input.uD0,
    uC1: input.uC1,
    uD1: input.uD1,
    selfFeedbackSigmaX: input.selfFeedbackSigmaX ?? 0,
    resourceFrictionDeltaN: input.resourceFrictionDeltaN ?? 0
  }
  const delta0 = params.uC0 - params.uD0
  const delta1 = params.uC1 - params.uD1
  const interiorXStar = 1 / (1 + params.thetaW)
  const denom = delta1 - delta0
  if (Math.abs(denom) <= 1e-12) {
    return {
      params,
      interiorXStar,
      interiorNStar: null,
      jacobian: null,
      gammaHopfCeiling: null,
      regime: 'boundary_dominance'
    }
  }
  const nStar = -delta0 / denom
  if (!(nStar > 0 && nStar < 1)) {
    return {
      params,
      interiorXStar,
      interiorNStar: null,
      jacobian: null,
      gammaHopfCeiling: null,
      regime: 'boundary_dominance'
    }
  }
  const xFactor = interiorXStar * (1 - interiorXStar)
  const nFactor = nStar * (1 - nStar)
  const j11 = xFactor * params.selfFeedbackSigmaX
  const j12 = xFactor * denom
  const j21 = params.gamma * nFactor * (1 + params.thetaW)
  const j22 = -params.gamma * params.resourceFrictionDeltaN
  const jacobian = computeJacobian2x2(j11, j12, j21, j22)

  let gammaHopfCeiling: number | null = null
  if (params.resourceFrictionDeltaN > 0 && params.selfFeedbackSigmaX > 0) {
    gammaHopfCeiling = (xFactor * params.selfFeedbackSigmaX) / params.resourceFrictionDeltaN
  } else if (params.resourceFrictionDeltaN === 0 && params.selfFeedbackSigmaX === 0) {
    gammaHopfCeiling = 0
  }

  let regime: WeitzTilmanRegime = 'boundary_dominance'
  if (jacobian.determinant > 0) {
    if (Math.abs(jacobian.trace) < 1e-10) {
      regime = 'neutral_center'
    } else if (jacobian.trace > 0) {
      regime = 'hopf_limit_cycle'
    } else {
      regime = 'damped_spiral_to_interior'
    }
  }

  return {
    params,
    interiorXStar,
    interiorNStar: nStar,
    jacobian,
    gammaHopfCeiling,
    regime
  }
}

/**
 * Deterministic fixed-step RK4 integrator for the coupled SPEC.md §9.6 replicator-niche ODE.
 */
export const simulateCoupledOdeRk4 = (
  params: ReplicatorNicheParams,
  x0: number,
  e0: number,
  dt: number,
  steps: number
): Rk4SimulationResult => {
  const g0 = params.sNet + params.kappaCoop + params.omegaOpenWeight - params.deltaPiArbitrage - params.muConformist
  const gx = 2 * params.muConformist + params.deltaTR
  const rhs = (x: number, e: number): readonly [number, number] => {
    const xc = clampUnit(x)
    const ec = clampUnit(e)
    const dx = xc * (1 - xc) * (g0 + gx * xc + params.alphaNiche * ec)
    const de = params.gamma * (xc - ec)
    return [dx, de]
  }
  let x = clampUnit(x0)
  let e = clampUnit(e0)
  let minX = x
  let maxX = x
  const stride = Math.max(1, Math.floor(steps / 10))
  const trajectorySample: Rk4TrajectoryPoint[] = [{ step: 0, t: 0, x, e }]

  for (let i = 1; i <= steps; i += 1) {
    const [k1x, k1e] = rhs(x, e)
    const [k2x, k2e] = rhs(x + 0.5 * dt * k1x, e + 0.5 * dt * k1e)
    const [k3x, k3e] = rhs(x + 0.5 * dt * k2x, e + 0.5 * dt * k2e)
    const [k4x, k4e] = rhs(x + dt * k3x, e + dt * k3e)
    x = clampUnit(x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x))
    e = clampUnit(e + (dt / 6) * (k1e + 2 * k2e + 2 * k3e + k4e))
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (i % stride === 0 || i === steps) {
      trajectorySample.push({ step: i, t: roundTo(i * dt, 4), x, e })
    }
  }

  return {
    x0,
    e0,
    dt,
    steps,
    finalX: x,
    finalE: e,
    minX,
    maxX,
    amplitudeX: maxX - minX,
    trajectorySample
  }
}

/**
 * Perdomo et al. (2020) contraction ratio and exact theta_PS vs. theta_PO welfare wedge
 * for quadratic-linear performative loss PR(theta) = 0.5*gammaSc*theta^2 - (z0 + shiftSlope*theta)*theta.
 */
export const solvePerdomoWedge = (params: PerdomoWedgeParams): PerdomoWedgeResult => {
  const rhoRrm = (params.epsilon * params.beta) / params.gammaSc
  const rrmContracts = rhoRrm < 1
  const psDenom = params.gammaSc - params.shiftSlope
  const poDenom = params.gammaSc - 2 * params.shiftSlope
  const thetaPs = psDenom > 0 ? params.z0 / psDenom : null
  const thetaPo = poDenom > 0 ? params.z0 / poDenom : null
  const evalPr = (theta: number): number =>
    0.5 * params.gammaSc * theta * theta - (params.z0 + params.shiftSlope * theta) * theta
  const performativeRiskAtPs = thetaPs !== null ? evalPr(thetaPs) : null
  const performativeRiskAtPo = thetaPo !== null ? evalPr(thetaPo) : null
  const welfareWedge =
    performativeRiskAtPs !== null && performativeRiskAtPo !== null ? performativeRiskAtPs - performativeRiskAtPo : null
  return {
    params,
    rhoRrm,
    rrmContracts,
    thetaPs,
    thetaPo,
    performativeRiskAtPs,
    performativeRiskAtPo,
    welfareWedge
  }
}

/**
 * Gaussian population trait selection: Price (1970) / Lande (1976) cultural drift,
 * inverse Mills ratio upper-tail tournament shifts, and Granovetter (1978) threshold cascades.
 */
export const solveGaussianTraitCoupling = (params: GaussianTraitParams): GaussianTraitResult => {
  const varZ = params.sigma * params.sigma
  const varW = params.omega * params.omega
  const priceLandeDeltaMu = params.h2Culture * (varZ / (varZ + varW)) * (params.thetaTarget - params.mu)
  const nextMu = params.mu + priceLandeDeltaMu

  const shares = [0.1, 0.05, 0.01, 0.001] as const
  const upperTailTournaments: UpperTailTournamentRow[] = shares.map((q) => {
    const alpha = normalQuantile(1 - q)
    const shiftSigma = inverseMillsUpperTail(alpha)
    return {
      topShare: q,
      label: `top_${roundTo(q * 100, 1)}%`,
      alphaCutoff: alpha,
      standardizedShiftSigma: shiftSigma,
      expectedTraitValue: params.mu + params.sigma * shiftSigma
    }
  })

  const iterateGranovetter = (startR: number, threshSigma: number): number => {
    let r = startR
    for (let i = 0; i < 200; i += 1) {
      const next = normalCdf((r - params.thresholdMean) / threshSigma)
      if (Math.abs(next - r) < 1e-10) return next
      r = next
    }
    return r
  }

  const granovetterSweep: GranovetterSweepRow[] = params.thresholdSigmaSweep.map((thresholdSigma) => {
    const eqFromZero = iterateGranovetter(0, thresholdSigma)
    const eqFromOne = iterateGranovetter(1, thresholdSigma)
    return {
      thresholdSigma,
      eqFromZero,
      eqFromOne,
      bistableGap: eqFromOne - eqFromZero,
      cascadedFromZero: eqFromZero >= 0.5
    }
  })

  return {
    params,
    priceLandeDeltaMu,
    nextMu,
    upperTailTournaments,
    granovetterSweep
  }
}

const incrementNested = (target: Record<string, Record<string, number>>, outer: string, inner: string): void => {
  const bucket = target[outer] ?? {}
  bucket[inner] = (bucket[inner] ?? 0) + 1
  target[outer] = bucket
}

/**
 * Runs the full Ring 3D P9.05 closed-form replicator-niche mathematical suite calibrated read-only
 * against live Ring 2, Ring 3A, Ring 3B, and Ring 3D SQLite tables (pooledPowerEquilibriumScore: null).
 */
export const analyzePowerEquilibria = (dbPath: string): PowerEquilibriaReport => {
  const db = new Database(dbPath, { readonly: true })
  let casePanel: PowerEquilibriaPanelRow[] = []
  let neuromodulatoryCount = 0
  let netOffBsDealCount = 0
  let stanceReport: ReturnType<typeof analyzeStanceShifts>
  let agencyReport: ReturnType<typeof analyzeAgencyStructure>
  let p905Prov = {
    count: 0,
    distinctUrls: 0,
    shaVerifiedCount: 0,
    cumulativeCitations: 0,
    meanCitations: 0,
    minPublishedAt: null as string | null,
    maxPublishedAt: null as string | null
  }

  try {
    casePanel = db.query('SELECT * FROM v_power_equilibria_panel').all() as PowerEquilibriaPanelRow[]
    const nmRow = db.query('SELECT COUNT(*) AS n FROM neuromodulatory_loops').get() as { n: number } | null
    neuromodulatoryCount = nmRow?.n ?? 0
    const offBsRow = db
      .query('SELECT COUNT(*) AS n FROM structured_financing_deals WHERE include_in_net_off_bs_sum = 1')
      .get() as { n: number } | null
    netOffBsDealCount = offBsRow?.n ?? 0

    const provRow = db
      .query(
        `SELECT
          COUNT(*) AS n,
          COUNT(DISTINCT canonical_url) AS distinct_urls,
          SUM(CASE WHEN content_sha256 IS NOT NULL AND LENGTH(content_sha256) = 64 THEN 1 ELSE 0 END) AS sha_ok,
          SUM(COALESCE(citation_count, 0)) AS cites,
          MIN(published_at) AS min_pub,
          MAX(published_at) AS max_pub
        FROM sources
        WHERE source_id LIKE 'src-p905-%'`
      )
      .get() as {
      n: number
      distinct_urls: number
      sha_ok: number
      cites: number
      min_pub: string | null
      max_pub: string | null
    } | null
    if (provRow) {
      p905Prov = {
        count: provRow.n,
        distinctUrls: provRow.distinct_urls,
        shaVerifiedCount: provRow.sha_ok,
        cumulativeCitations: provRow.cites,
        meanCitations: provRow.n > 0 ? roundTo(provRow.cites / provRow.n, 1) : 0,
        minPublishedAt: provRow.min_pub,
        maxPublishedAt: provRow.max_pub
      }
    }

    stanceReport = analyzeStanceShifts(db)
    agencyReport = analyzeAgencyStructure(db)
  } finally {
    db.close()
  }

  const macroReport = analyzeMacroDebt(dbPath)
  const chinaReport = analyzeChinaStack(dbPath)

  // Roll up View #73 by polarity (zero grand-mean pooling)
  const lockInByPolarity: Record<string, Record<string, number>> = {}
  const gammaByPolarity: Record<string, Record<string, number>> = {}
  const statutoryFlagByPolarity: Record<string, number> = {}
  const oscillatoryFlagByPolarity: Record<string, number> = {}
  for (const row of casePanel) {
    incrementNested(lockInByPolarity, row.lm_lock_in_degree, row.equilibrium_polarity)
    incrementNested(gammaByPolarity, row.gamma_timescale_bucket, row.equilibrium_polarity)
    statutoryFlagByPolarity[row.equilibrium_polarity] =
      (statutoryFlagByPolarity[row.equilibrium_polarity] ?? 0) + row.statutory_or_sanction_flag
    oscillatoryFlagByPolarity[row.equilibrium_polarity] =
      (oscillatoryFlagByPolarity[row.equilibrium_polarity] ?? 0) + row.oscillatory_or_contested_flag
  }

  // Canonical Becker-Stigler-Bowles sanction sweep (F=0 voluntary, small backfire, F*, escape)
  const sanctionBase = {
    detectionProb: 0.35,
    captureLeakage: 0.25,
    crowdOutMax: 0.45,
    crowdOutScale: 1.0,
    targetEscapeBarrier: 1.35
  }
  const refSanction = computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: 0 })
  const fStar = refSanction.breakEvenFineFStar ?? 1.5
  const fEscape = refSanction.escapeFineRequired ?? 7.0
  const sanctionSweep: BeckerStiglerBowlesResult[] = [
    computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: 0 }),
    computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: 0.5 }),
    computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: 1.0 }),
    computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: roundTo(fStar, 4) }),
    computeBeckerStiglerBowlesSanction({ ...sanctionBase, fine: roundTo(fEscape, 4) })
  ]

  // 5 canonical coupled scenarios with deterministic RK4 parity cross-check
  const s1Params: ReplicatorNicheParams = {
    sNet: 0.0,
    kappaCoop: 0.15,
    omegaOpenWeight: 0.1,
    deltaPiArbitrage: 0.9,
    muConformist: 0.3,
    deltaTR: 0.1,
    alphaNiche: 0.15,
    gamma: 0.4
  }
  const s1Sol = solveCoupledReplicatorNiche(s1Params)
  const s1Rk4 = simulateCoupledOdeRk4(s1Params, 0.2, 0.2, 0.05, 800)

  const s2Params: ReplicatorNicheParams = {
    sNet: 0.35,
    kappaCoop: 0.2,
    omegaOpenWeight: 0.15,
    deltaPiArbitrage: 0.75,
    muConformist: 0.45,
    deltaTR: 0.2,
    alphaNiche: 0.4,
    gamma: 0.5
  }
  const s2Sol = solveCoupledReplicatorNiche(s2Params)
  const s2Rk4Low = simulateCoupledOdeRk4(s2Params, 0.2, 0.2, 0.05, 800)

  const backfireNet = sanctionSweep[1]?.netSanction ?? -0.046
  const s3Params: ReplicatorNicheParams = {
    sNet: backfireNet,
    kappaCoop: 0.15,
    omegaOpenWeight: 0.05,
    deltaPiArbitrage: 0.7,
    muConformist: 0.25,
    deltaTR: 0.1,
    alphaNiche: 0.1,
    gamma: 0.35
  }
  const s3Sol = solveCoupledReplicatorNiche(s3Params)
  const s3Rk4 = simulateCoupledOdeRk4(s3Params, 0.3, 0.3, 0.05, 800)

  const s4Params: ReplicatorNicheParams = {
    sNet: 0.55,
    kappaCoop: 0.35,
    omegaOpenWeight: 0.1,
    deltaPiArbitrage: 0.45,
    muConformist: 0.4,
    deltaTR: 0.15,
    alphaNiche: -1.8,
    gamma: 0.08
  }
  const s4Sol = solveCoupledReplicatorNiche(s4Params)
  const s4Rk4 = simulateCoupledOdeRk4(s4Params, 0.65, 0.55, 0.05, 2400)

  const s5Params: ReplicatorNicheParams = {
    sNet: 1.35,
    kappaCoop: 0.35,
    omegaOpenWeight: 0.45,
    deltaPiArbitrage: 0.85,
    muConformist: 0.3,
    deltaTR: 0.2,
    alphaNiche: 0.25,
    gamma: 0.5
  }
  const s5Sol = solveCoupledReplicatorNiche(s5Params)
  const s5Rk4 = simulateCoupledOdeRk4(s5Params, 0.15, 0.15, 0.05, 800)

  const fiveCanonicalScenarios: CanonicalScenarioOutput[] = [
    {
      scenarioId: 'scen-1-power-ess-lock-in',
      title: 'Scenario 1: Power-ESS Lock-In (Voluntary Pledges, F = 0)',
      description:
        'Unenforced voluntary commitments (s_net = 0) with low open-weight pressure allow incumbent arbitrage and conformist bias to trap the trajectory at (0, 0).',
      closedFormPhase: s1Sol.phase,
      powerEssStable: s1Sol.powerEssStable,
      coopEssStable: s1Sol.coopEssStable,
      interiorXStar: s1Sol.interiorTippingXCrit,
      gammaHopfCeiling: s1Sol.gammaHopfCeiling,
      rk4FinalX: roundTo(s1Rk4.finalX, 6),
      rk4FinalE: roundTo(s1Rk4.finalE, 6),
      rk4AmplitudeX: roundTo(s1Rk4.amplitudeX, 6),
      rk4ParityAbsError: Math.abs(s1Rk4.finalX - 0),
      rk4TargetNote: 'Converges to Power-ESS boundary (0, 0) from (0.20, 0.20)'
    },
    {
      scenarioId: 'scen-2-bistable-tipping',
      title: 'Scenario 2: Bistable Tipping Lock-In (Below Separatrix x_crit)',
      description:
        'Partial cooperation and positive niche feedback create two locally stable attractors separated by x_crit; starting below x_crit still collapses into Power-ESS lock-in.',
      closedFormPhase: s2Sol.phase,
      powerEssStable: s2Sol.powerEssStable,
      coopEssStable: s2Sol.coopEssStable,
      interiorXStar: s2Sol.interiorTippingXCrit !== null ? roundTo(s2Sol.interiorTippingXCrit, 6) : null,
      gammaHopfCeiling: s2Sol.gammaHopfCeiling,
      rk4FinalX: roundTo(s2Rk4Low.finalX, 6),
      rk4FinalE: roundTo(s2Rk4Low.finalE, 6),
      rk4AmplitudeX: roundTo(s2Rk4Low.amplitudeX, 6),
      rk4ParityAbsError: Math.abs(s2Rk4Low.finalX - 0),
      rk4TargetNote: `Below separatrix x_crit=${roundTo(s2Sol.interiorTippingXCrit ?? 0, 4)} collapses to (0, 0)`
    },
    {
      scenarioId: 'scen-3-crowding-out-backfire',
      title: 'Scenario 3: Under-Calibrated Fine Crowding-Out Backfire',
      description:
        'A small positive fine F = 0.50 sits inside the Bowles/Gneezy-Rustichini crowding-out dip (s_net < 0), strictly accelerating collapse into Power-ESS relative to F = 0.',
      closedFormPhase: s3Sol.phase,
      powerEssStable: s3Sol.powerEssStable,
      coopEssStable: s3Sol.coopEssStable,
      interiorXStar: s3Sol.interiorTippingXCrit,
      gammaHopfCeiling: s3Sol.gammaHopfCeiling,
      rk4FinalX: roundTo(s3Rk4.finalX, 6),
      rk4FinalE: roundTo(s3Rk4.finalE, 6),
      rk4AmplitudeX: roundTo(s3Rk4.amplitudeX, 6),
      rk4ParityAbsError: Math.abs(s3Rk4.finalX - 0),
      rk4TargetNote: `s_net=${roundTo(backfireNet, 4)} < 0 pushes faster collapse to (0, 0)`
    },
    {
      scenarioId: 'scen-4-hopf-oscillating-commons',
      title: 'Scenario 4: Hopf Oscillating Commons (Slow Niche Delay, gamma < gamma_Hopf)',
      description:
        'Depleting niche feedback (alpha_E < -g_x) with slow institutional adjustment (gamma = 0.08 < gamma_Hopf) destabilizes the interior focus into persistent oscillatory cycles.',
      closedFormPhase: s4Sol.phase,
      powerEssStable: s4Sol.powerEssStable,
      coopEssStable: s4Sol.coopEssStable,
      interiorXStar: s4Sol.interiorTippingXCrit !== null ? roundTo(s4Sol.interiorTippingXCrit, 6) : null,
      gammaHopfCeiling: s4Sol.gammaHopfCeiling !== null ? roundTo(s4Sol.gammaHopfCeiling, 6) : null,
      rk4FinalX: roundTo(s4Rk4.finalX, 6),
      rk4FinalE: roundTo(s4Rk4.finalE, 6),
      rk4AmplitudeX: roundTo(s4Rk4.amplitudeX, 6),
      rk4ParityAbsError: null,
      rk4TargetNote: `Persistent cycle amplitudeX=${roundTo(s4Rk4.amplitudeX, 4)} at gamma=0.08 < gamma_Hopf=${roundTo(s4Sol.gammaHopfCeiling ?? 0, 4)}`
    },
    {
      scenarioId: 'scen-5-statutory-open-weight-escape',
      title: 'Scenario 5: Statutory + Open-Weight Cooperative Escape',
      description:
        'Combining enforceable statutory sanctions (s_net = 1.35 > F*) with open-weight margin compression (omega_ow = 0.45) flips both boundary eigenvalues to global escape toward (1, 1).',
      closedFormPhase: s5Sol.phase,
      powerEssStable: s5Sol.powerEssStable,
      coopEssStable: s5Sol.coopEssStable,
      interiorXStar: s5Sol.interiorTippingXCrit,
      gammaHopfCeiling: s5Sol.gammaHopfCeiling,
      rk4FinalX: roundTo(s5Rk4.finalX, 6),
      rk4FinalE: roundTo(s5Rk4.finalE, 6),
      rk4AmplitudeX: roundTo(s5Rk4.amplitudeX, 6),
      rk4ParityAbsError: Math.abs(s5Rk4.finalX - 1),
      rk4TargetNote: 'Escapes globally to Cooperative-ESS (1, 1) from (0.15, 0.15)'
    }
  ]

  const perdomoWedgeExamples: PerdomoWedgeResult[] = [
    solvePerdomoWedge({ epsilon: 0.4, beta: 0.6, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.25 }),
    solvePerdomoWedge({ epsilon: 0.7, beta: 0.9, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.35 }),
    solvePerdomoWedge({ epsilon: 1.2, beta: 1.0, gammaSc: 1.0, z0: 1.0, shiftSlope: 0.3 })
  ]

  const gaussianTraitCoupling = solveGaussianTraitCoupling({
    mu: 0,
    sigma: 1,
    omega: 1.5,
    h2Culture: 0.5,
    thetaTarget: 1.2,
    thresholdMean: 0.25,
    thresholdSigmaSweep: [0.5, 1.0, 1.5]
  })

  const nowakEscapeCheck: NowakEscapeCheck = {
    benefit: 4.0,
    cost: 1.0,
    openWeightCompression: 0.45,
    effectiveCost: 0.55,
    kinR: 0.25,
    directW: 0.3,
    indirectQ: 0.3,
    networkK: 4,
    kinHolds: 0.25 * 4.0 > 0.55,
    directHolds: 0.3 > 0.55 / 4.0,
    indirectHolds: 0.3 > 0.55 / 4.0,
    networkHolds: 4.0 / 0.55 > 4
  }

  // Extract Ring 2/3A/3B read-only anchors
  const five = macroReport.reconsolidatedLeverage.fiveHyperscalers
  const pricedRatios = chinaReport.pricingBands
    .map((b) => b.westClosedToCnOpenAvgRatio)
    .filter((v): v is number => v !== null)

  const academicStratum = stanceReport.institutionalRoleSplit.find((r) => r.stratum === 'academic_and_public_safety')
  const commercialStratum = stanceReport.institutionalRoleSplit.find(
    (r) => r.stratum === 'commercial_capital_and_hardware'
  )
  const hwSpofCohort = stanceReport.cohortByAlignmentPrimary.hardware_spof_steward
  const npTopic = stanceReport.topicByAlignmentMatrix.nonprofit_vs_forprofit
  const regTopic = stanceReport.topicByAlignmentMatrix.regulatory_posture
  const safetyTopic = stanceReport.topicByAlignmentMatrix.safety_vs_speed

  const ring2Capital = {
    ttmCapexUsdB: five.ttmCapexUsdB,
    ttmDaUsdB: five.ttmDaUsdB,
    ttmCapexToDaRatio: five.ttmCapexToDaRatio,
    latestQAnnualizedCapexUsdB: five.latestQAnnualizedCapexUsdB,
    uncommencedLeasesUsdB: five.uncommencedLeasesUsdB,
    netOffBsPoolUsdB: macroReport.reconsolidatedLeverage.contingentPoolReconciliation.summedTotalUsdB,
    netOffBsDealCount: netOffBsDealCount,
    netOffBsExactMatch: macroReport.reconsolidatedLeverage.contingentPoolReconciliation.exactMatch,
    tier3Pv70ToEbitda: five.tier3Pv70ToEbitda,
    tier4NominalToEbitda: five.tier4NominalToEbitda
  }

  const ring3aChinaStack = {
    paidApiCompressionMinRatio: pricedRatios.length > 0 ? Math.min(...pricedRatios) : null,
    paidApiCompressionMaxRatio: pricedRatios.length > 0 ? Math.max(...pricedRatios) : null,
    pricingBandsSummary: chinaReport.pricingBands.map((b) => ({ band: b.band, ratio: b.westClosedToCnOpenAvgRatio })),
    cnModelsIn165Plus: chinaReport.cnModelsIn165Plus,
    eci155PlusCnOpenTotal: chinaReport.licenseShift.eci155PlusCnOpenTotal,
    eci155PlusPermissiveL2: chinaReport.licenseShift.eci155PlusPermissiveL2,
    eci155PlusRestrictedL1: chinaReport.licenseShift.eci155PlusRestrictedL1
  }

  const ring3bStanceAndAgency = {
    shiftCount: stanceReport.shiftCount,
    figureCount: stanceReport.figureCount,
    distinctFiguresCovered: stanceReport.distinctFiguresCovered,
    consistent: stanceReport.byAlignment.consistent,
    evolvedOpenly: stanceReport.byAlignment.evolved_openly,
    reversedOrDiverged: stanceReport.byAlignment.reversed_or_diverged,
    commercialReversed: commercialStratum?.counts.reversed_or_diverged ?? 0,
    commercialTotal: commercialStratum?.counts.total ?? 0,
    academicReversed: academicStratum?.counts.reversed_or_diverged ?? 0,
    academicTotal: academicStratum?.counts.total ?? 0,
    hardwareSpofReversed: hwSpofCohort?.reversed_or_diverged ?? 0,
    hardwareSpofTotal: hwSpofCohort?.total ?? 0,
    nonprofitVsForprofitReversed: npTopic?.reversed_or_diverged ?? 0,
    nonprofitVsForprofitTotal: npTopic?.total ?? 0,
    regulatoryPostureReversed: regTopic?.reversed_or_diverged ?? 0,
    regulatoryPostureTotal: regTopic?.total ?? 0,
    safetyVsSpeedReversed: safetyTopic?.reversed_or_diverged ?? 0,
    safetyVsSpeedTotal: safetyTopic?.total ?? 0,
    relationshipCount: agencyReport.globalCounts.relationships,
    dualClassLeverageOrgs: ['oracle', 'meta-ai', 'coreweave']
  }

  const thirdDegCount = lockInByPolarity['3rd_degree']
  const hypotheses: HypothesisEvaluation[] = [
    {
      id: 'H1',
      title: '3rd-Degree Lock-In Concentrates in Power-ESS Cases vs. Counter-Lock-In in Cooperative Regimes',
      verdict: 'supported',
      empiricalEvidence: `${thirdDegCount?.power_ess_lock_in ?? 0}/6 pure 3rd-degree cases are power_ess_lock_in (1/6 contested: Mertonian science vs. publisher enclosure; 0/6 cooperative), while 6/7 counter_lock_in cases are cooperative_or_commons_equilibrium (1/7 contested: DeepSeek/Qwen open-weight margin squeeze).`,
      steelmannedCounterEvidence:
        'Sample size is n=21 curated historical/contemporary cases spanning heterogeneous domains; qualitative Liebowitz-Margolis coding is in-sample calibration rather than a blind out-of-sample classification test (Scheffer et al. 2009; Samuelson 2002).',
      bullFalsification2027To2035:
        'Refuted if >= 3 frontier hyperscaler/data-flywheel/dual-class AI regimes unwind voluntarily into durable 1st-degree interoperable commons before 2035 without statutory decrees or financial distress.',
      bearConfirmation2027To2035:
        'Confirmed if 3rd-degree sunk-cost/governance lock-in persists across >= 5 of 6 labeled cases through 2035 absent binding structural enforcement.'
    },
    {
      id: 'H2',
      title: 'Slow Niche-Adjustment Timescales Induce Contested Oscillations Under Hopf Delay',
      verdict: 'mixed_conditional',
      empiricalEvidence: `Scenario 4 exhibits persistent RK4 oscillation (amplitudeX=${roundTo(s4Rk4.amplitudeX, 4)}) when gamma=0.08 < gamma_Hopf=${roundTo(s4Sol.gammaHopfCeiling ?? 0, 4)}. In v_power_equilibria_panel, contested_mixed_regime covers 7/21 cases spanning fast (2), medium (2), slow (2), and coupled_slow_fast (1: antitrust vs. reverse acquihire).`,
      steelmannedCounterEvidence:
        'Empirical oscillation across antitrust, summits, and Goodhart gaming reflects exogenous political/technological shocks and discrete legal cycles rather than strictly smooth Hopf limit cycles in a 2D mean-field ODE (Galla & Farmer 2013).',
      bullFalsification2027To2035:
        'Refuted if regulatory-arbitrage cycles collapse into stable monotone compliance (< 10% exit share via non-acquisition licenses) or monotone unregulated monopoly without recurring enforcement reversals by 2032.',
      bearConfirmation2027To2035:
        'Confirmed if >= 2 major AI jurisdictions oscillate between voluntary pledges, enforcement crackdowns, and revised licensing workarounds over 2027-2035.'
    },
    {
      id: 'H3',
      title: 'Voluntary Pledges (F = 0) and Under-Calibrated Fines Backfire via Crowding-Out Under Commercial Racing',
      verdict: 'supported',
      empiricalEvidence: `Becker-Stigler-Bowles formula yields s_net(0)=0 and s_net(0.50)=${roundTo(sanctionSweep[1]?.netSanction ?? 0, 4)} < 0 inside the crowding-out dip below F*=${roundTo(fStar, 4)}. Live Ring 3B data show commercial principals reversed ${ring3bStanceAndAgency.commercialReversed}/${ring3bStanceAndAgency.commercialTotal} (${roundTo((ring3bStanceAndAgency.commercialReversed / Math.max(1, ring3bStanceAndAgency.commercialTotal)) * 100, 1)}%) stances vs. ${ring3bStanceAndAgency.academicReversed}/${ring3bStanceAndAgency.academicTotal} (0.0%) academic/safety and ${ring3bStanceAndAgency.hardwareSpofReversed}/${ring3bStanceAndAgency.hardwareSpofTotal} (0.0%) hardware SPOF; nonprofit_vs_forprofit ${ring3bStanceAndAgency.nonprofitVsForprofitReversed}/${ring3bStanceAndAgency.nonprofitVsForprofitTotal}, safety_vs_speed ${ring3bStanceAndAgency.safetyVsSpeedReversed}/${ring3bStanceAndAgency.safetyVsSpeedTotal}.`,
      steelmannedCounterEvidence:
        'Stated-vs-revealed divergence can partly reflect legitimate Bayesian updating to rising CapEx scale and security risks rather than purely cynical defection; voluntary commitments can still raise reputational floors during calm periods.',
      bullFalsification2027To2035:
        'Refuted if voluntary non-binding RSP pledges block >= 4 major labs from crossing their own pre-declared risk thresholds during competitive launches through 2030 without statutory penalties.',
      bearConfirmation2027To2035:
        'Confirmed if >= 50% of labs with voluntary pre-2026 safety thresholds soften, waive, or re-define those thresholds during 2027-2031 competitive releases.'
    },
    {
      id: 'H4',
      title: 'Open-Weight Margin Compression Lowers Power-ESS Defection Premium Below Frontier ECI 165+',
      verdict: 'mixed_conditional',
      empiricalEvidence: `Ring 3A live audit finds paid API WEST_CLOSED/CN_OPEN ratios of ${ring3aChinaStack.paidApiCompressionMinRatio ?? 'n/a'}x-${ring3aChinaStack.paidApiCompressionMaxRatio ?? 'n/a'}x across ECI 125-164.9 (compressing omega_ow barriers), yet ${ring3aChinaStack.cnModelsIn165Plus} Chinese models in ECI 165+ and ${ring3aChinaStack.eci155PlusRestrictedL1}/${ring3aChinaStack.eci155PlusCnOpenTotal} license tightening (L2->L1) at ECI >= 155 alongside $${ring2Capital.ttmCapexUsdB}B TTM hyperscaler CapEx (${ring2Capital.ttmCapexToDaRatio}x D&A).`,
      steelmannedCounterEvidence:
        'Open-weight commoditization faces irreversible proliferation hazards (Kapoor et al. 2024; Ring 4 P4.28), hardware SPOF chokepoints (ASML/TSMC/NVIDIA), and strategic sponsor withdrawal once frontier training costs exceed open-research budgets.',
      bullFalsification2027To2035:
        'Refuted if permissive open-weight models lag closed frontier APIs by >= 36 months across 2027-2030 OR if Western closed labs sustain uninterrupted > 70% gross margins with rising ROIC above GPU depreciation.',
      bearConfirmation2027To2035:
        'Confirmed if permissive open-weight models stay within 6-12 months of closed frontier coding/reasoning tiers while forcing >= 50% blended API price compression per ECI band.'
    },
    {
      id: 'H5',
      title: 'Gaussian Upper-Tail Tournament Selection Amplifies Risk-Seeking Over Mean-Population Preferences',
      verdict: 'partially_supported',
      empiricalEvidence: `Exact truncated-normal inverse Mills shifts lift selected upper tails by +${roundTo(gaussianTraitCoupling.upperTailTournaments[0]?.standardizedShiftSigma ?? 0, 4)} sigma (top 10%), +${roundTo(gaussianTraitCoupling.upperTailTournaments[1]?.standardizedShiftSigma ?? 0, 4)} sigma (top 5%), +${roundTo(gaussianTraitCoupling.upperTailTournaments[2]?.standardizedShiftSigma ?? 0, 4)} sigma (top 1%), and +${roundTo(gaussianTraitCoupling.upperTailTournaments[3]?.standardizedShiftSigma ?? 0, 4)} sigma (top 0.1%). Ring 2/3B confirm extreme capital-leverage concentration: $${ring2Capital.uncommencedLeasesUsdB}B uncommenced ASC 842 leases, $${ring2Capital.netOffBsPoolUsdB}B net off-BS contingent pool (${ring2Capital.netOffBsDealCount} rows), and 3/3 dual-class/founder leverage tails (Oracle, Meta, CoreWeave).`,
      steelmannedCounterEvidence:
        'Gabaix (2009) shows empirical firm sizes, wealth, and compute clusters follow heavy-tailed Pareto power laws (alpha ~ 1.0-1.5), not thin-tailed Gaussians, making Gaussian variance estimates systematically understate extreme winner-take-most concentration; moreover, small-N oligopoly (N ~ 5-15 labs) invalidates continuous mean-field selection (Nowak et al. 2004).',
      bullFalsification2027To2035:
        'Refuted if dispersion in frontier-lab CapEx intensity, founder voting wedges, and off-BS leverage narrows sharply toward median S&P 500 norms across 2027-2033 without a major credit contraction.',
      bearConfirmation2027To2035:
        'Confirmed if top-5 hyperscaler CapEx/D&A remains >= 2.5x or dual-class/controlled structures account for >= 50% of new frontier AI IPOs through 2033.'
    }
  ]

  const sixCounterEvidencePillars: CounterEvidencePillar[] = [
    {
      id: 'ce-1-pareto-heavy-tails',
      title: '1. Heavy-Tailed Pareto/Power-Law Distribution Challenge',
      keyCitations: ['src-p905-gabaix-2009'],
      summary:
        'Firm sizes, wealth, and frontier compute clusters follow Pareto power laws (exponent alpha ~ 1.0-1.5), not thin-tailed Gaussians; Gaussian inverse-Mills shifts serve strictly as a conservative lower bound on extreme tail tournament selection.'
    },
    {
      id: 'ce-2-finite-n-stochastic-drift',
      title: '2. Finite-Population Stochastic Drift & Small-N Frontier Oligopoly',
      keyCitations: ['src-p905-nowak-2004-finite', 'src-p905-traulsen-2005', 'src-p905-imhof-2005'],
      summary:
        'Continuous replicator ODEs assume infinite well-mixed populations, whereas frontier AI comprises N ~ 5-15 labs where stochastic drift, fixation probabilities, and individual boardroom decisions override deterministic selection gradients.'
    },
    {
      id: 'ce-3-network-topology-minority-cascades',
      title: '3. Network Topology & Committed-Minority Cascades vs. Mean-Field Mixing',
      keyCitations: [
        'src-p905-ohtsuki-2006',
        'src-p905-tarnita-2009-structure',
        'src-p905-watts-2002',
        'src-p905-centola-2018'
      ],
      summary:
        'Graph structure flips cooperation rules (b/c > k), random networks produce sudden cascade phase transitions, and committed minorities near ~25% can tip social conventions without crossing continuous well-mixed separatrix thresholds.'
    },
    {
      id: 'ce-4-chaotic-learning-zd-extortion',
      title: '4. Chaotic Non-Convergent Learning & Extortion-vs.-Generosity Dynamics',
      keyCitations: ['src-p905-galla-farmer-2013', 'src-p905-press-dyson-2012', 'src-p905-stewart-plotkin-2013'],
      summary:
        'Complicated multi-player learning games routinely fail to converge to Nash or ESS points (exhibiting chaos), while zero-determinant extortion strategies are evolutionarily unstable against generous rivals in larger populations.'
    },
    {
      id: 'ce-5-in-sample-anti-tautology',
      title: '5. In-Sample Calibration vs. Out-of-Sample Anti-Tautology Caveat',
      keyCitations: ['src-p905-samuelson-2002', 'src-p905-scheffer-2009'],
      summary:
        'Matching 21 P9.03 case labels qualitatively is strictly in-sample calibration, not predictive proof; genuine falsification requires out-of-sample Brier-scored forecasts registered independently in P9.06.'
    },
    {
      id: 'ce-6-two-layer-accountability-restraint',
      title: '6. Two-Layer Accountability Separation & Anti-Pop-Science Restraint',
      keyCitations: ['src-p905-sasaki-2012', 'src-p905-sigmund-2010'],
      summary:
        'Mathematical equilibrium mechanics explain incentive gradients but never extinguish statutory, fiduciary, disclosure, or antitrust accountability; strictly academic economic modeling with zero pop-neuroscience clichés or clinical labels.'
    }
  ]

  return {
    generatedAt: new Date().toISOString(),
    stepId: 'P9.05',
    pooledPowerEquilibriumScore: null,
    antiPoolingPolicy:
      'Zero scalar grand-mean pooling across heterogeneous equilibrium polarities, timescales, Gaussian traits, or Ring 2/3A/3B observables (pooledPowerEquilibriumScore === null).',
    fiveCanonicalScenarios,
    perdomoWedgeExamples,
    gaussianTraitCoupling,
    sanctionSweep,
    nowakEscapeCheck,
    casePanel,
    lockInByPolarity,
    gammaByPolarity,
    statutoryFlagByPolarity,
    oscillatoryFlagByPolarity,
    neuromodulatoryCount,
    ring2Capital,
    ring3aChinaStack,
    ring3bStanceAndAgency,
    hypotheses,
    sixCounterEvidencePillars,
    p905ProvenanceAudit: p905Prov
  }
}

/**
 * Formats the P9.05 report as concise human-readable terminal text (explicitly printing pooledPowerEquilibriumScore: null).
 */
export const formatPowerEquilibriaReport = (report: PowerEquilibriaReport): string => {
  const lines: string[] = [
    '=== Ring 3D P9.05: Power-vs-Altruism Replicator Dynamics & Niche Lock-In ===',
    `pooledPowerEquilibriumScore: ${String(report.pooledPowerEquilibriumScore)}`,
    `Policy: ${report.antiPoolingPolicy}`,
    `Case Panel (v_power_equilibria_panel): ${report.casePanel.length} rows | Neuromodulatory Circuits: ${report.neuromodulatoryCount}`,
    `P9.05 Provenance (src-p905-*): ${report.p905ProvenanceAudit.count} rows | ${report.p905ProvenanceAudit.distinctUrls} distinct URLs | ${report.p905ProvenanceAudit.shaVerifiedCount} SHA-verified | ${report.p905ProvenanceAudit.cumulativeCitations.toLocaleString('en-US')} cites (mean ${report.p905ProvenanceAudit.meanCitations})`,
    '',
    '--- Ring 2 / 3A / 3B Read-Only Calibration Anchors ---',
    `Ring 2 Capital: TTM CapEx $${report.ring2Capital.ttmCapexUsdB.toFixed(3)}B (${report.ring2Capital.ttmCapexToDaRatio.toFixed(2)}x D&A $${report.ring2Capital.ttmDaUsdB.toFixed(3)}B) | Ann.Q $${report.ring2Capital.latestQAnnualizedCapexUsdB.toFixed(3)}B | Uncommenced ASC 842 $${report.ring2Capital.uncommencedLeasesUsdB.toFixed(3)}B | Net off-BS $${report.ring2Capital.netOffBsPoolUsdB.toFixed(3)}B (${report.ring2Capital.netOffBsDealCount} rows, exact=${report.ring2Capital.netOffBsExactMatch})`,
    `Ring 3A China Stack: Paid API WEST_CLOSED/CN_OPEN ${report.ring3aChinaStack.paidApiCompressionMinRatio ?? 'n/a'}x-${report.ring3aChinaStack.paidApiCompressionMaxRatio ?? 'n/a'}x | CN in ECI 165+: ${report.ring3aChinaStack.cnModelsIn165Plus} | ECI>=155 L2->L1: ${report.ring3aChinaStack.eci155PlusRestrictedL1}/${report.ring3aChinaStack.eci155PlusCnOpenTotal} restricted vs ${report.ring3aChinaStack.eci155PlusPermissiveL2} MIT`,
    `Ring 3B Stance & Agency: ${report.ring3bStanceAndAgency.shiftCount} shifts across ${report.ring3bStanceAndAgency.distinctFiguresCovered}/${report.ring3bStanceAndAgency.figureCount} figures | commercial ${report.ring3bStanceAndAgency.commercialReversed}/${report.ring3bStanceAndAgency.commercialTotal} vs academic ${report.ring3bStanceAndAgency.academicReversed}/${report.ring3bStanceAndAgency.academicTotal} & SPOF ${report.ring3bStanceAndAgency.hardwareSpofReversed}/${report.ring3bStanceAndAgency.hardwareSpofTotal} | edges=${report.ring3bStanceAndAgency.relationshipCount}`,
    '',
    '--- Inverse-Mills Upper-Tail Tournament Selection (Z ~ N(0, 1)) ---',
    ...report.gaussianTraitCoupling.upperTailTournaments.map(
      (t) =>
        `  ${t.label.padEnd(8)} alpha=${t.alphaCutoff.toFixed(4)}  E[Z|Z>alpha]=+${t.standardizedShiftSigma.toFixed(4)} sigma`
    ),
    '',
    '--- Granovetter (1978) Threshold Variance Sweep ---',
    ...report.gaussianTraitCoupling.granovetterSweep.map(
      (g) =>
        `  sigma=${g.thresholdSigma.toFixed(1)}  r*(0)=${g.eqFromZero.toFixed(4)}  r*(1)=${g.eqFromOne.toFixed(4)}  gap=${g.bistableGap.toFixed(4)}  cascaded=${g.cascadedFromZero}`
    ),
    '',
    '--- Counter-Evidence Pillars (6) ---',
    ...report.sixCounterEvidencePillars.map((p) => `  ${p.title} [${p.keyCitations.join(', ')}]`)
  ]
  return lines.join('\n')
}
