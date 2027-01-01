import type {
  CaseTuple,
  EvolutionaryDicts,
  FindingTuple,
  ForecastTuple,
  LoopTuple,
  MilestoneTuple
} from '@data/builders/evolutionary'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'
import type { EvolutionarySimState, SimPresetKey } from './url-state'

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
  readonly sNet: number
  readonly kappaCoop: number
  readonly omegaOpenWeight: number
  readonly deltaPiArbitrage: number
  readonly muConformist: number
  readonly deltaTR: number
  readonly alphaNiche: number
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
  readonly selfFeedbackSigmaX?: number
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

export interface UnpackedLoop {
  readonly id: string
  readonly systemName: string
  readonly primaryClass: string
  readonly conservationLevel: string
  readonly conservationOrder: number
  readonly classOrder: number
  readonly coreComputationalRole: string
  readonly possessionLoopRole: string
  readonly incentiveMapping: string
  readonly popularMythCorrected: string
  readonly prosocialCounterMechanism: string
  readonly sourceIds: readonly string[]
}

export interface UnpackedCase {
  readonly caseId: string
  readonly title: string
  readonly domainScale: string
  readonly polarity: 'power_ess_lock_in' | 'cooperative_or_commons_equilibrium' | 'contested_mixed_regime'
  readonly polarityScore: number
  readonly scaleOrder: number
  readonly polarityOrder: number
  readonly evidenceTier: string
  readonly lmLockInDegree: string
  readonly gammaTimescaleBucket: string
  readonly statutoryFlag: boolean
  readonly oscillatoryFlag: boolean
  readonly performativeFeedbackMechanism: string
  readonly intergenerationalImitationChannel: string
  readonly dominantStrategyDescription: string
  readonly empiricalIndicatorSummary: string
  readonly steelmannedCounterExplanation: string
  readonly falsificationCondition: string
  readonly linkedRingCodes: readonly string[]
  readonly linkedOrgIds: readonly string[]
  readonly linkedOrgNames: readonly string[]
  readonly linkedMechanismIds: readonly string[]
  readonly sourceIds: readonly string[]
}

export interface UnpackedForecast {
  readonly forecastId: string
  readonly questionClusterId: string
  readonly forecasterType: string
  readonly horizonBucket: string
  readonly resolutionDate: string
  readonly questionText: string
  readonly resolutionThreshold: string
  readonly probability: number
  readonly probabilityLow: number | null
  readonly probabilityHigh: number | null
  readonly outcomeResolved: number | null
  readonly isPreregistered: boolean
  readonly isResolved: boolean
  readonly brierScore: number | null
  readonly logLoss: number | null
  readonly evidenceTier: string
  readonly issuerOrgName: string | null
  readonly sourceId: string
  readonly shaVerified: boolean
  readonly linkedRegimeIds: readonly string[]
  readonly linkedBlockerIds: readonly string[]
  readonly rationaleSummary: string
  readonly counterEvidenceSummary: string
}

export interface UnpackedFinding {
  readonly findingId: string
  readonly stepId: string
  readonly findingKind: string
  readonly evidenceTier: string
  readonly confidenceLevel: string
  readonly title: string
  readonly headlineClaim: string
  readonly quantitativeEffectSummary: string
  readonly baselineRefuted: string | null
  readonly counterEvidence: string
  readonly falsificationTrigger: string
  readonly sourceIds: readonly string[]
}

export interface UnpackedMilestone {
  readonly eventId: string
  readonly date: string
  readonly epochId: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linkedEntityIds: readonly string[]
  readonly sourceId: string
}

export const CANONICAL_BSB_BASE: Omit<BeckerStiglerBowlesParams, 'fine'> = {
  detectionProb: 0.35,
  captureLeakage: 0.25,
  crowdOutMax: 0.45,
  crowdOutScale: 1.0,
  targetEscapeBarrier: 1.35
}

export const CANONICAL_SCENARIO_PRESETS: Readonly<
  Record<
    Exclude<SimPresetKey, 'custom'>,
    {
      readonly key: Exclude<SimPresetKey, 'custom'>
      readonly scenarioId: string
      readonly shortLabel: string
      readonly title: string
      readonly note: string
      readonly coupleFine: boolean
      readonly fine: number
      readonly params: ReplicatorNicheParams
      readonly x0: number
      readonly e0: number
      readonly dt: number
      readonly steps: number
    }
  >
> = {
  scen1: {
    key: 'scen1',
    scenarioId: 'scen-1-power-ess-lock-in',
    shortLabel: 'Scen 1 · Power-ESS',
    title: 'Power-ESS Lock-In (Voluntary F = 0)',
    note: 'Voluntary commitments (s_net = 0) trap trajectories at (0, 0).',
    coupleFine: true,
    fine: 0,
    params: {
      sNet: 0.0,
      kappaCoop: 0.15,
      omegaOpenWeight: 0.1,
      deltaPiArbitrage: 0.9,
      muConformist: 0.3,
      deltaTR: 0.1,
      alphaNiche: 0.15,
      gamma: 0.4
    },
    x0: 0.2,
    e0: 0.2,
    dt: 0.05,
    steps: 800
  },
  scen2: {
    key: 'scen2',
    scenarioId: 'scen-2-bistable-tipping',
    shortLabel: 'Scen 2 · Bistable',
    title: 'Bistable Tipping Separatrix (x_crit = 0.3333)',
    note: 'Starting below separatrix collapses to (0, 0); above tips to (1, 1).',
    coupleFine: false,
    fine: 2.5,
    params: {
      sNet: 0.35,
      kappaCoop: 0.2,
      omegaOpenWeight: 0.15,
      deltaPiArbitrage: 0.75,
      muConformist: 0.45,
      deltaTR: 0.2,
      alphaNiche: 0.4,
      gamma: 0.5
    },
    x0: 0.2,
    e0: 0.2,
    dt: 0.05,
    steps: 800
  },
  scen3: {
    key: 'scen3',
    scenarioId: 'scen-3-crowding-out-backfire',
    shortLabel: 'Scen 3 · Backfire',
    title: 'Crowding-Out Backfire (F = 0.50)',
    note: 'Small fine triggers Bowles/Gneezy-Rustichini dip (s_net = -0.0458).',
    coupleFine: true,
    fine: 0.5,
    params: {
      sNet: -0.04581115709815524,
      kappaCoop: 0.15,
      omegaOpenWeight: 0.05,
      deltaPiArbitrage: 0.7,
      muConformist: 0.25,
      deltaTR: 0.1,
      alphaNiche: 0.1,
      gamma: 0.35
    },
    x0: 0.3,
    e0: 0.3,
    dt: 0.05,
    steps: 800
  },
  scen4: {
    key: 'scen4',
    scenarioId: 'scen-4-hopf-oscillating-commons',
    shortLabel: 'Scen 4 · Hopf Cycle',
    title: 'Hopf Oscillating Commons (gamma = 0.08)',
    note: 'Depleting niche (alpha_E = -1.8) + slow adjustment creates persistent cycles.',
    coupleFine: false,
    fine: 3.5,
    params: {
      sNet: 0.55,
      kappaCoop: 0.35,
      omegaOpenWeight: 0.1,
      deltaPiArbitrage: 0.45,
      muConformist: 0.4,
      deltaTR: 0.15,
      alphaNiche: -1.8,
      gamma: 0.08
    },
    x0: 0.65,
    e0: 0.55,
    dt: 0.05,
    steps: 2400
  },
  scen5: {
    key: 'scen5',
    scenarioId: 'scen-5-statutory-open-weight-escape',
    shortLabel: 'Scen 5 · Escape',
    title: 'Statutory + Open-Weight Escape (1, 1)',
    note: 'Enforceable fine (s_net = 1.35) + open-weight compression (0.45) unlock (1, 1).',
    coupleFine: true,
    fine: 6.8553,
    params: {
      sNet: 1.35,
      kappaCoop: 0.35,
      omegaOpenWeight: 0.45,
      deltaPiArbitrage: 0.85,
      muConformist: 0.3,
      deltaTR: 0.2,
      alphaNiche: 0.25,
      gamma: 0.5
    },
    x0: 0.15,
    e0: 0.15,
    dt: 0.05,
    steps: 800
  }
}

export const presetToSimState = (key: Exclude<SimPresetKey, 'custom'>): EvolutionarySimState => {
  const p = CANONICAL_SCENARIO_PRESETS[key]
  return {
    preset: key,
    coupleFine: p.coupleFine,
    fine: p.fine,
    sNet: p.params.sNet,
    kappaCoop: p.params.kappaCoop,
    omegaOpenWeight: p.params.omegaOpenWeight,
    deltaPiArbitrage: p.params.deltaPiArbitrage,
    muConformist: p.params.muConformist,
    deltaTR: p.params.deltaTR,
    alphaNiche: p.params.alphaNiche,
    gamma: p.params.gamma,
    x0: p.x0,
    e0: p.e0,
    dt: p.dt,
    steps: p.steps
  }
}

export const resolveEffectiveParams = (state: EvolutionarySimState): ReplicatorNicheParams => {
  const sNet = state.coupleFine
    ? computeBeckerStiglerBowlesSanction({ ...CANONICAL_BSB_BASE, fine: state.fine }).netSanction
    : state.sNet
  return {
    sNet,
    kappaCoop: state.kappaCoop,
    omegaOpenWeight: state.omegaOpenWeight,
    deltaPiArbitrage: state.deltaPiArbitrage,
    muConformist: state.muConformist,
    deltaTR: state.deltaTR,
    alphaNiche: state.alphaNiche,
    gamma: state.gamma
  }
}

export const PHASE_META: Readonly<
  Record<EquilibriumPhase, { readonly label: string; readonly color: string; readonly badgeClass: string }>
> = {
  power_ess_lock_in: { label: 'Power-ESS Lock-In', color: '#fb7185', badgeClass: 'badge-error' },
  bistable_tipping: { label: 'Bistable Tipping', color: '#fbbf24', badgeClass: 'badge-warning' },
  cooperative_escape: { label: 'Cooperative Escape', color: '#34d399', badgeClass: 'badge-success' },
  oscillatory_hopf: { label: 'Hopf Oscillation', color: '#a78bfa', badgeClass: 'badge-secondary' },
  mixed_interior: { label: 'Mixed Interior', color: '#22d3ee', badgeClass: 'badge-info' }
}

export const POLARITY_META: Readonly<
  Record<
    'power_ess_lock_in' | 'cooperative_or_commons_equilibrium' | 'contested_mixed_regime',
    { readonly label: string; readonly shortLabel: string; readonly color: string; readonly badgeClass: string }
  >
> = {
  power_ess_lock_in: {
    label: 'Power-ESS Lock-In',
    shortLabel: 'Power-ESS',
    color: '#fb7185',
    badgeClass: 'badge-error'
  },
  cooperative_or_commons_equilibrium: {
    label: 'Cooperative / Commons',
    shortLabel: 'Coop',
    color: '#34d399',
    badgeClass: 'badge-success'
  },
  contested_mixed_regime: {
    label: 'Contested Mixed',
    shortLabel: 'Contested',
    color: '#fbbf24',
    badgeClass: 'badge-warning'
  }
}

export const DOMAIN_SCALE_LABELS: Readonly<Record<string, string>> = {
  biological_primate: 'Biological / Primate',
  cultural_intergenerational: 'Cultural / Intergen',
  corporate_capital_markets: 'Corporate / Capital',
  algorithmic_performative_ml: 'Algorithmic ML',
  open_source_commons: 'Open-Source Commons',
  geopolitical_multipolar: 'Geopolitical'
}

export const CLASS_LABELS: Readonly<Record<string, string>> = {
  dopamine_rpe_seeking: 'Dopamine RPE',
  serotonin_status_calibration: 'Serotonin Status',
  hpa_cortisol_stress_control: 'HPA Cortisol',
  noradrenaline_arousal_vigilance: 'Noradrenaline',
  oxytocin_vasopressin_prosocial: 'Oxytocin / AVP',
  endogenous_opioid_hedonic: 'Opioid Hedonic',
  prefrontal_executive_override: 'PFC Override'
}

export const CONSERVATION_LABELS: Readonly<Record<string, string>> = {
  pan_bilaterian: 'Pan-Bilaterian',
  vertebrate_conserved: 'Vertebrate',
  mammalian_conserved: 'Mammalian',
  primate_expanded: 'Primate'
}

export const HORIZON_LABELS: Readonly<Record<string, string>> = {
  retrospective_scored: 'Retrospective',
  '2027_2028': '2027–2028',
  '2029_2030': '2029–2030',
  '2031_2035': '2031–2035',
  '2036_2040_plus': '2036–2040+'
}

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

const roundTo = (v: number, digits: number): number => {
  const f = 10 ** digits
  return Math.round(v * f) / f
}

const clampUnit = (v: number): number => Math.min(1, Math.max(0, v))

export const computeJacobian2x2 = (a: number, b: number, c: number, d: number): JacobianEigenResult => {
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

export const normalPdf = (x: number): number => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI)

export const normalCdf = (x: number): number => {
  const sign = x < 0 ? -1 : 1
  const z = Math.abs(x) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * z)
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  const erf = 1 - poly * Math.exp(-z * z)
  return 0.5 * (1 + sign * erf)
}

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

export const inverseMillsUpperTail = (alpha: number): number => {
  const tail = 1 - normalCdf(alpha)
  if (tail <= 1e-15) {
    throw new Error(`inverseMillsUpperTail tail underflow at alpha=${alpha}`)
  }
  return normalPdf(alpha) / tail
}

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
    if (target === 0) {
      const initSlope = slope - params.crowdOutMax / params.crowdOutScale
      if (initSlope >= 0) return 0
      lo = params.crowdOutScale * 1e-4
      while (evalNet(hi) <= 0 && hi < 1e9) hi *= 2
      if (evalNet(hi) <= 0) return null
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

export const sampleCoupledOdeTrajectory = (
  params: ReplicatorNicheParams,
  x0: number,
  e0: number,
  dt: number,
  steps: number,
  targetSamples = 140
): readonly Rk4TrajectoryPoint[] => {
  const g0 = params.sNet + params.kappaCoop + params.omegaOpenWeight - params.deltaPiArbitrage - params.muConformist
  const gx = 2 * params.muConformist + params.deltaTR
  const rhs = (x: number, e: number): readonly [number, number] => {
    const xc = clampUnit(x)
    const ec = clampUnit(e)
    return [xc * (1 - xc) * (g0 + gx * xc + params.alphaNiche * ec), params.gamma * (xc - ec)]
  }
  let x = clampUnit(x0)
  let e = clampUnit(e0)
  const stride = Math.max(1, Math.floor(steps / targetSamples))
  const out: Rk4TrajectoryPoint[] = [{ step: 0, t: 0, x: roundTo(x, 5), e: roundTo(e, 5) }]
  for (let i = 1; i <= steps; i += 1) {
    const [k1x, k1e] = rhs(x, e)
    const [k2x, k2e] = rhs(x + 0.5 * dt * k1x, e + 0.5 * dt * k1e)
    const [k3x, k3e] = rhs(x + 0.5 * dt * k2x, e + 0.5 * dt * k2e)
    const [k4x, k4e] = rhs(x + dt * k3x, e + dt * k3e)
    x = clampUnit(x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x))
    e = clampUnit(e + (dt / 6) * (k1e + 2 * k2e + 2 * k3e + k4e))
    if (i % stride === 0 || i === steps) {
      out.push({ step: i, t: roundTo(i * dt, 3), x: roundTo(x, 5), e: roundTo(e, 5) })
    }
  }
  return out
}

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

export const evaluateNowakEscapeRules = (input: {
  readonly benefit: number
  readonly cost: number
  readonly openWeightCompression: number
  readonly kinR: number
  readonly directW: number
  readonly indirectQ: number
  readonly networkK: number
}): NowakEscapeCheck => {
  const clampedOmega = Math.min(0.99, Math.max(0, input.openWeightCompression))
  const effectiveCost = Math.max(1e-6, input.cost * (1 - clampedOmega))
  const ratio = effectiveCost / Math.max(1e-6, input.benefit)
  return {
    benefit: input.benefit,
    cost: input.cost,
    openWeightCompression: input.openWeightCompression,
    effectiveCost,
    kinR: input.kinR,
    directW: input.directW,
    indirectQ: input.indirectQ,
    networkK: input.networkK,
    kinHolds: input.kinR * input.benefit > effectiveCost,
    directHolds: input.directW > ratio,
    indirectHolds: input.indirectQ > ratio,
    networkHolds: input.benefit / effectiveCost > input.networkK
  }
}

export interface PhaseVectorArrow {
  readonly x: number
  readonly e: number
  readonly dx: number
  readonly de: number
  readonly xEnd: number
  readonly eEnd: number
  readonly mag: number
}

export const buildPhaseFieldVectors = (params: ReplicatorNicheParams, gridN = 9): readonly PhaseVectorArrow[] => {
  const g0 = params.sNet + params.kappaCoop + params.omegaOpenWeight - params.deltaPiArbitrage - params.muConformist
  const gx = 2 * params.muConformist + params.deltaTR
  const step = 0.88 / Math.max(1, gridN - 1)
  const scale = step * 0.62
  const out: PhaseVectorArrow[] = []
  for (let ix = 0; ix < gridN; ix += 1) {
    for (let ie = 0; ie < gridN; ie += 1) {
      const x = 0.06 + ix * step
      const e = 0.06 + ie * step
      const dx = x * (1 - x) * (g0 + gx * x + params.alphaNiche * e)
      const de = params.gamma * (x - e)
      const mag = Math.hypot(dx, de)
      if (mag <= 1e-9) continue
      const nx = (dx / mag) * scale
      const ne = (de / mag) * scale
      out.push({
        x: roundTo(x, 4),
        e: roundTo(e, 4),
        dx: roundTo(dx, 5),
        de: roundTo(de, 5),
        xEnd: roundTo(clampUnit(x + nx), 4),
        eEnd: roundTo(clampUnit(e + ne), 4),
        mag: roundTo(mag, 5)
      })
    }
  }
  return out
}

export const buildNullclines = (
  params: ReplicatorNicheParams
): {
  readonly eNullcline: readonly (readonly [number, number])[]
  readonly xNullcline: readonly (readonly [number, number])[]
} => {
  const g0 = params.sNet + params.kappaCoop + params.omegaOpenWeight - params.deltaPiArbitrage - params.muConformist
  const gx = 2 * params.muConformist + params.deltaTR
  const eNullcline: readonly [number, number][] = [
    [0, 0],
    [1, 1]
  ]
  const xNullcline: [number, number][] = []
  if (Math.abs(params.alphaNiche) > 1e-6) {
    for (let i = 0; i <= 40; i += 1) {
      const x = i / 40
      const e = -(g0 + gx * x) / params.alphaNiche
      if (e >= 0 && e <= 1) {
        xNullcline.push([roundTo(x, 4), roundTo(e, 4)])
      }
    }
  } else if (Math.abs(gx) > 1e-6) {
    const xLine = -g0 / gx
    if (xLine >= 0 && xLine <= 1) {
      xNullcline.push([roundTo(xLine, 4), 0], [roundTo(xLine, 4), 1])
    }
  }
  return { eNullcline, xNullcline }
}

export const buildSanctionSweepCurve = (
  base: Omit<BeckerStiglerBowlesParams, 'fine'> = CANONICAL_BSB_BASE,
  maxFine = 8,
  points = 81
): readonly BeckerStiglerBowlesResult[] => {
  const out: BeckerStiglerBowlesResult[] = []
  const denom = Math.max(1, points - 1)
  for (let i = 0; i < points; i += 1) {
    const fine = roundTo((i / denom) * maxFine, 4)
    out.push(computeBeckerStiglerBowlesSanction({ ...base, fine }))
  }
  return out
}

export const unpackLoops = (tuples: readonly LoopTuple[], dicts: EvolutionaryDicts): readonly UnpackedLoop[] =>
  tuples.map((t) => ({
    id: t[0],
    systemName: t[1],
    primaryClass: t[2],
    conservationLevel: t[3],
    conservationOrder: t[4],
    classOrder: t[5],
    coreComputationalRole: t[6],
    possessionLoopRole: t[7],
    incentiveMapping: t[8],
    popularMythCorrected: t[9],
    prosocialCounterMechanism: t[10],
    sourceIds: t[11].map((idx) => dicts.srcs[idx] ?? '')
  }))

export const unpackCases = (tuples: readonly CaseTuple[], dicts: EvolutionaryDicts): readonly UnpackedCase[] =>
  tuples.map((t) => ({
    caseId: t[0],
    title: t[1],
    domainScale: t[2],
    polarity: t[3],
    polarityScore: t[4],
    scaleOrder: t[5],
    polarityOrder: t[6],
    evidenceTier: dicts.tiers[t[7]] ?? '',
    lmLockInDegree: t[8],
    gammaTimescaleBucket: t[9],
    statutoryFlag: t[10] === 1,
    oscillatoryFlag: t[11] === 1,
    performativeFeedbackMechanism: t[12],
    intergenerationalImitationChannel: t[13],
    dominantStrategyDescription: t[14],
    empiricalIndicatorSummary: t[15],
    steelmannedCounterExplanation: t[16],
    falsificationCondition: t[17],
    linkedRingCodes: t[18],
    linkedOrgIds: t[19].map((idx) => dicts.orgs[idx] ?? ''),
    linkedOrgNames: t[19].map((idx) => dicts.orgNames[idx] ?? dicts.orgs[idx] ?? ''),
    linkedMechanismIds: t[20],
    sourceIds: t[21].map((idx) => dicts.srcs[idx] ?? '')
  }))

export const unpackForecasts = (
  tuples: readonly ForecastTuple[],
  dicts: EvolutionaryDicts
): readonly UnpackedForecast[] =>
  tuples.map((t) => ({
    forecastId: t[0],
    questionClusterId: t[1],
    forecasterType: t[2],
    horizonBucket: t[3],
    resolutionDate: t[4],
    questionText: t[5],
    resolutionThreshold: t[6],
    probability: t[7],
    probabilityLow: t[8],
    probabilityHigh: t[9],
    outcomeResolved: t[10],
    isPreregistered: t[11] === 1,
    isResolved: t[12] === 1,
    brierScore: t[13],
    logLoss: t[14],
    evidenceTier: dicts.tiers[t[15]] ?? '',
    issuerOrgName: t[16],
    sourceId: dicts.srcs[t[17]] ?? '',
    shaVerified: t[18] === 1,
    linkedRegimeIds: t[19],
    linkedBlockerIds: t[20],
    rationaleSummary: t[21],
    counterEvidenceSummary: t[22]
  }))

export const unpackFindings = (tuples: readonly FindingTuple[], dicts: EvolutionaryDicts): readonly UnpackedFinding[] =>
  tuples.map((t) => ({
    findingId: t[0],
    stepId: t[1],
    findingKind: t[2],
    evidenceTier: dicts.tiers[t[3]] ?? '',
    confidenceLevel: t[4],
    title: t[5],
    headlineClaim: t[6],
    quantitativeEffectSummary: t[7],
    baselineRefuted: t[8],
    counterEvidence: t[9],
    falsificationTrigger: t[10],
    sourceIds: t[11].map((idx) => dicts.srcs[idx] ?? '')
  }))

export const unpackMilestones = (
  tuples: readonly MilestoneTuple[],
  dicts: EvolutionaryDicts
): readonly UnpackedMilestone[] =>
  tuples.map((t) => ({
    eventId: t[0],
    date: t[1],
    epochId: t[2],
    category: t[3],
    title: t[4],
    summary: t[5],
    linkedEntityIds: t[6],
    sourceId: dicts.srcs[t[7]] ?? ''
  }))

export const filterLoops = (
  rows: readonly UnpackedLoop[],
  query: string,
  primaryClass = 'all',
  conservationTier = 'all'
): readonly UnpackedLoop[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (primaryClass !== 'all' && r.primaryClass !== primaryClass) return false
    if (conservationTier !== 'all' && r.conservationLevel !== conservationTier) return false
    if (!q) return true
    return (
      r.id.toLowerCase().includes(q) ||
      r.systemName.toLowerCase().includes(q) ||
      r.primaryClass.toLowerCase().includes(q) ||
      r.coreComputationalRole.toLowerCase().includes(q) ||
      r.incentiveMapping.toLowerCase().includes(q)
    )
  })
}

export const filterCases = (
  rows: readonly UnpackedCase[],
  query: string,
  filters?: {
    readonly scale?: string
    readonly polarity?: string
    readonly lm?: string
    readonly gamma?: string
    readonly statutoryOnly?: boolean
    readonly oscillatoryOnly?: boolean
  }
): readonly UnpackedCase[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (filters?.scale && filters.scale !== 'all' && r.domainScale !== filters.scale) return false
    if (filters?.polarity && filters.polarity !== 'all' && r.polarity !== filters.polarity) return false
    if (filters?.lm && filters.lm !== 'all' && r.lmLockInDegree !== filters.lm) return false
    if (filters?.gamma && filters.gamma !== 'all' && r.gammaTimescaleBucket !== filters.gamma) return false
    if (filters?.statutoryOnly && !r.statutoryFlag) return false
    if (filters?.oscillatoryOnly && !r.oscillatoryFlag) return false
    if (!q) return true
    return (
      r.caseId.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.domainScale.toLowerCase().includes(q) ||
      r.polarity.toLowerCase().includes(q) ||
      r.lmLockInDegree.toLowerCase().includes(q) ||
      r.dominantStrategyDescription.toLowerCase().includes(q) ||
      r.linkedOrgNames.some((n) => n.toLowerCase().includes(q))
    )
  })
}

export const filterForecasts = (
  rows: readonly UnpackedForecast[],
  query: string,
  horizon = 'all'
): readonly UnpackedForecast[] => {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (horizon !== 'all' && r.horizonBucket !== horizon) return false
    if (!q) return true
    return (
      r.forecastId.toLowerCase().includes(q) ||
      r.questionText.toLowerCase().includes(q) ||
      r.forecasterType.toLowerCase().includes(q) ||
      r.horizonBucket.toLowerCase().includes(q)
    )
  })
}

export const filterMilestones = (rows: readonly UnpackedMilestone[], query: string): readonly UnpackedMilestone[] => {
  const q = query.trim().toLowerCase()
  if (!q) return rows
  return rows.filter(
    (r) =>
      r.eventId.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q)
  )
}

export const buildCasesCsvRows = (rows: readonly UnpackedCase[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    case_id: r.caseId,
    title: r.title,
    domain_scale: r.domainScale,
    equilibrium_polarity: r.polarity,
    lm_lock_in_degree: r.lmLockInDegree,
    gamma_timescale_bucket: r.gammaTimescaleBucket,
    statutory_flag: r.statutoryFlag ? 1 : 0,
    oscillatory_flag: r.oscillatoryFlag ? 1 : 0,
    org_count: r.linkedOrgIds.length,
    source_count: r.sourceIds.length,
    evidence_tier: r.evidenceTier,
    primary_source_id: r.sourceIds[0] ?? ''
  }))

export const buildCircuitsCsvRows = (rows: readonly UnpackedLoop[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    id: r.id,
    system_name: r.systemName,
    primary_neuromodulator_class: r.primaryClass,
    evolutionary_conservation_level: r.conservationLevel,
    source_count: r.sourceIds.length,
    primary_source_id: r.sourceIds[0] ?? ''
  }))

export const buildForecastsCsvRows = (rows: readonly UnpackedForecast[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    forecast_id: r.forecastId,
    question_cluster_id: r.questionClusterId,
    forecaster_type: r.forecasterType,
    horizon_bucket: r.horizonBucket,
    resolution_date: r.resolutionDate,
    probability: r.probability,
    outcome_resolved: r.outcomeResolved,
    brier_score: r.brierScore,
    sha_verified: r.shaVerified ? 1 : 0,
    source_id: r.sourceId
  }))

export const buildMilestonesCsvRows = (rows: readonly UnpackedMilestone[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    event_id: r.eventId,
    date: r.date,
    epoch_id: r.epochId,
    category: r.category,
    title: r.title,
    source_id: r.sourceId
  }))
