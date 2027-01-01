import type {
  CausalStudyTuple,
  ClaimTuple,
  ComparativeLaborBaseline2026,
  ComparativeLaborTuple,
  DeploymentTuple,
  OccupationTuple,
  PlatformTuple,
  RoboticsDicts,
  RoboticsForecastTuple,
  TrajectoryTuple,
  VlaModelTuple
} from '@data/builders/robotics'
import { withBase } from '@lib/base-path'
import type { CsvPrimitive } from '@lib/csv-export'

export type HardwareRegimeId = 'low_tco_optimistic' | 'mid_central_2030' | 'high_tco_conservative'
export type EconomyCode = 'US' | 'CN' | 'EU' | 'DE' | 'JP' | 'KR'
export type HorizonYear = 2030 | 2035 | 2040
export type NativeSlackMetric = 'BLS_U6' | 'EUROSTAT_SLACK' | 'ILO_LU2'

export const DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD = 80_000
export const DEFAULT_US_INDUSTRIAL_ELEC_USD_MWH = 50
export const DEFAULT_HUMANOID_ENERGY_MWH_YR = 5.0

export interface RobotTcoParams {
  readonly aspUsd: number
  readonly integrationUsd: number
  readonly usefulLifeYears: number
  readonly discountRate: number
  readonly maintShareOfAsp: number
  readonly softwareAnnualUsd: number
  readonly energyMwhPerYear: number
  readonly electricityUsdPerMwh: number
  readonly supervisorLoadedWageUsd: number
  readonly teleopRatioN: number
  readonly sectorShifts: number
  readonly maxRobotShifts: number
  readonly uptimeFactor: number
  readonly speedFactor: number
}

export interface RobotTcoBreakdown {
  readonly crf: number
  readonly installedCapexUsd: number
  readonly thetaAsp: number
  readonly capexAnnualUsd: number
  readonly maintenanceAnnualUsd: number
  readonly softwareAnnualUsd: number
  readonly energyAnnualUsd: number
  readonly teleopAnnualUsd: number
  readonly tcoUnitAnnualUsd: number
  readonly effectiveShifts: number
  readonly effectiveFte: number
  readonly tcoPerFteAnnualUsd: number
  readonly nonCapexOpexAnnualUsd: number
}

export interface BreakevenCapexParams {
  readonly fullyLoadedAnnualWageUsd: number
  readonly discountRate: number
  readonly usefulLifeYears: number
  readonly maintShareOfAsp: number
  readonly thetaAsp: number
  readonly softwareAnnualUsd: number
  readonly energyMwhPerYear: number
  readonly electricityUsdPerMwh: number
  readonly supervisorLoadedWageUsd: number
  readonly teleopRatioN: number
  readonly sectorShifts: number
  readonly maxRobotShifts: number
  readonly uptimeFactor: number
  readonly speedFactor: number
}

export interface HumanoidRegimeSpec {
  readonly id: HardwareRegimeId
  readonly label: string
  readonly aspUsd2030: number
  readonly integrationUsd2030: number
  readonly aspFloorUsd: number
  readonly integrationFloorUsd: number
  readonly annualCapexDeclineRate: number
  readonly usefulLifeYears: number
  readonly discountRate: number
  readonly maintShareOfAsp2030: number
  readonly maintShareFloor: number
  readonly softwareAnnualUsd: number
  readonly energyMwhPerYear: number
  readonly maxRobotShifts: number
  readonly uptime2030: number
  readonly uptime2040Cap: number
  readonly speed2030: number
  readonly speed2040Cap: number
  readonly teleopN2030: number
  readonly teleopN2035: number
  readonly teleopN2040: number
}

export const HUMANOID_TCO_REGIMES: Readonly<Record<HardwareRegimeId, HumanoidRegimeSpec>> = {
  low_tco_optimistic: {
    id: 'low_tco_optimistic',
    label: 'Optimistic (low TCO)',
    aspUsd2030: 25_000,
    integrationUsd2030: 5_000,
    aspFloorUsd: 15_000,
    integrationFloorUsd: 3_000,
    annualCapexDeclineRate: 0.16,
    usefulLifeYears: 5,
    discountRate: 0.08,
    maintShareOfAsp2030: 0.12,
    maintShareFloor: 0.09,
    softwareAnnualUsd: 2_400,
    energyMwhPerYear: 4.5,
    maxRobotShifts: 2.5,
    uptime2030: 0.85,
    uptime2040Cap: 0.93,
    speed2030: 0.95,
    speed2040Cap: 1.05,
    teleopN2030: 20,
    teleopN2035: 40,
    teleopN2040: 60
  },
  mid_central_2030: {
    id: 'mid_central_2030',
    label: 'Central 2030 baseline',
    aspUsd2030: 40_000,
    integrationUsd2030: 10_000,
    aspFloorUsd: 20_000,
    integrationFloorUsd: 5_000,
    annualCapexDeclineRate: 0.12,
    usefulLifeYears: 4,
    discountRate: 0.1,
    maintShareOfAsp2030: 0.18,
    maintShareFloor: 0.12,
    softwareAnnualUsd: 4_800,
    energyMwhPerYear: DEFAULT_HUMANOID_ENERGY_MWH_YR,
    maxRobotShifts: 2.0,
    uptime2030: 0.75,
    uptime2040Cap: 0.88,
    speed2030: 0.8,
    speed2040Cap: 0.96,
    teleopN2030: 8,
    teleopN2035: 16,
    teleopN2040: 25
  },
  high_tco_conservative: {
    id: 'high_tco_conservative',
    label: 'Conservative (high TCO)',
    aspUsd2030: 65_000,
    integrationUsd2030: 15_000,
    aspFloorUsd: 25_000,
    integrationFloorUsd: 6_000,
    annualCapexDeclineRate: 0.08,
    usefulLifeYears: 3,
    discountRate: 0.12,
    maintShareOfAsp2030: 0.25,
    maintShareFloor: 0.18,
    softwareAnnualUsd: 7_200,
    energyMwhPerYear: 6.0,
    maxRobotShifts: 2.0,
    uptime2030: 0.6,
    uptime2040Cap: 0.76,
    speed2030: 0.65,
    speed2040Cap: 0.8,
    teleopN2030: 3,
    teleopN2035: 5,
    teleopN2040: 8
  }
}

export const SECTOR_SHIFT_DEFAULTS: Readonly<Record<string, number>> = {
  automotive_assembly: 2.0,
  warehousing_logistics: 2.0,
  food_prep_qsr: 1.5,
  eldercare_support: 1.5,
  retail_stocking: 1.3,
  commercial_cleaning: 1.2,
  construction_trades: 1.0,
  agriculture_harvesting: 1.0,
  white_collar_reference: 1.0
}

export const REGIONAL_INSTITUTIONAL_MULTIPLIERS: Readonly<Record<'US' | 'EU_DE' | 'JP_KR' | 'CN', number>> = {
  US: 1.0,
  EU_DE: 0.65,
  JP_KR: 1.1,
  CN: 0.85
}

export interface UnpackedPlatform {
  readonly id: string
  readonly orgId: string
  readonly orgName: string
  readonly country: string
  readonly name: string
  readonly formFactor: string
  readonly status: string
  readonly payloadKg: number | null
  readonly dofTotal: number | null
  readonly handDofPerHand: number | null
  readonly batteryHr: number | null
  readonly estBomUsd: number | null
  readonly targetAspUsd: number | null
  readonly claimedAnnual: number | null
  readonly verifiedAnnual: number | null
  readonly verifiedPeriod: string | null
  readonly ratio: number | null
  readonly claimCount: number
  readonly resolvedClaims: number
  readonly verifiedClaims: number
  readonly falsifiedOrInflated: number
  readonly embodiedModels: number
  readonly sourceCount: number
}

export interface UnpackedClaim {
  readonly claimId: string
  readonly orgId: string
  readonly orgName: string
  readonly publishedAt: string
  readonly claimType: string
  readonly targetDate: string | null
  readonly selfValue: number | null
  readonly indValue: number | null
  readonly hypeDelta: number | null
  readonly metricUnit: string | null
  readonly status: string
  readonly isResolved: boolean
  readonly evidenceTier: string | null
  readonly hasPrimarySha: boolean
  readonly sourceId: string
  readonly independentSourceId: string
}

export interface UnpackedDeployment {
  readonly recordId: string
  readonly period: string
  readonly category: string
  readonly methodology: string
  readonly observationKind: string
  readonly countryIso2: string
  readonly sector: string
  readonly orgId: string
  readonly annualInstalls: number | null
  readonly operationalStock: number | null
  readonly densityPer10k: number | null
  readonly marketSharePct: number | null
  readonly linkedHeadcount: number | null
  readonly robotsPer10kCheck: number | null
  readonly breakFlag: boolean
  readonly sourceId: string
  readonly note: string
}

export interface UnpackedVlaModel {
  readonly id: string
  readonly orgId: string
  readonly orgName: string
  readonly country: string
  readonly name: string
  readonly releaseDate: string
  readonly architectureType: string
  readonly actionHeadType: string
  readonly embodimentScope: string
  readonly opennessLevel: string
  readonly paramCountB: number | null
  readonly realWorldTeleopHr: number | null
  readonly simHoursEst: number | null
  readonly simToRealRatio: number | null
  readonly semanticHz: number | null
  readonly controlHz: number | null
  readonly motorToSemanticRatio: number | null
  readonly interventionPct: number | null
  readonly dataEvidenceTier: string
  readonly sourceId: string
}

export interface UnpackedOccupation {
  readonly occId: string
  readonly socCode: string
  readonly title: string
  readonly sectorGroup: string
  readonly empK: number
  readonly medianWageUsd: number
  readonly cogExp: number
  readonly eloundouBeta: number | null
  readonly feltenAioe: number | null
  readonly physExp: number
  readonly moravecBarrier: number
  readonly indoorCx: number
  readonly proximityCx: number
  readonly benefitMult: number
  readonly loadedWageUsd: number
  readonly robotTcoMidUsd: number
  readonly tcoWageRatio2030: number
  readonly breakevenCapexUsd: number | null
  readonly r30Low: number
  readonly r30Mid: number
  readonly r30High: number
  readonly r35Low: number
  readonly r35Mid: number
  readonly r35High: number
  readonly r40Low: number
  readonly r40Mid: number
  readonly r40High: number
  readonly dualExposed: boolean
  readonly sourceId: string
}

export interface UnpackedTrajectory {
  readonly economy: EconomyCode
  readonly scenarioCode: 'S1' | 'S2' | 'S3'
  readonly year: HorizonYear
  readonly baseU3: number
  readonly slackMetric: string
  readonly baseSlack: number
  readonly baseYouth: number | null
  readonly epopLabel: string
  readonly baseEpop: number | null
  readonly grossCog: number
  readonly grossPhysUncon: number
  readonly grossPhysCap: number
  readonly spofScale: number
  readonly grossDualUncon: number
  readonly grossDualCap: number
  readonly rhoBase: number
  readonly rhoEff: number
  readonly pincerDropPp: number
  readonly demoDeltaPct: number
  readonly demoBackfillPp: number
  readonly psi: number
  readonly netUnconPp: number
  readonly netCapPp: number
  readonly dU3UnconPp: number
  readonly dU3CapPp: number
  readonly projU3Uncon: number
  readonly projU3Cap: number
  readonly projSlackUncon: number
  readonly projSlackCap: number
  readonly epopDragPp: number
  readonly cnYouthUncon: number | null
  readonly cnYouthCap: number | null
}

export interface UnpackedComparativeLabor {
  readonly countryIso2: string
  readonly period: string
  readonly u3Nat: number | null
  readonly u3Ilo: number | null
  readonly youthNat: number | null
  readonly youthIlo: number | null
  readonly slack: number | null
  readonly lu2: number | null
  readonly epop2554: number | null
  readonly cnEpop25p: number | null
  readonly mfgEmpK: number | null
  readonly whEmpK: number | null
  readonly mfgWage: number | null
  readonly mfgWageUnit: string | null
  readonly whWageHr: number | null
  readonly avgWagePpp: number | null
  readonly ifrDensity10k: number | null
  readonly ifrBreakFlag: boolean
  readonly ifrInstalls: number | null
}

export interface UnpackedCausalStudy {
  readonly studyId: string
  readonly title: string
  readonly studyType: string
  readonly evidenceTier: string | null
  readonly region: string | null
  readonly regime: string | null
  readonly unitLevel: string | null
  readonly idStrategy: string | null
  readonly period: string | null
  readonly direction: string | null
  readonly sampleSizeN: number | null
  readonly effectPct: number | null
  readonly outcomeMetric: string | null
  readonly publishedAt: string
  readonly hasSha: boolean
  readonly citations: number | null
  readonly sourceId: string
}

export interface UnpackedRoboticsForecast {
  readonly forecastId: string
  readonly clusterId: string | null
  readonly forecasterType: string
  readonly domain: string | null
  readonly horizonBucket: string | null
  readonly questionText: string
  readonly resolutionDate: string
  readonly probability: number
  readonly pLow: number | null
  readonly pHigh: number | null
  readonly outcome: number | null
  readonly isPreregistered: boolean
  readonly isResolved: boolean
  readonly brierScore: number | null
  readonly logLoss: number | null
  readonly evidenceTier: string | null
  readonly issuerOrgId: string
  readonly hasSha: boolean
  readonly sourceId: string
}

const lookup = (arr: readonly string[], idx: number): string => (idx >= 0 ? (arr[idx] ?? '') : '')

const roundTo = (v: number, d: number): number => {
  const f = 10 ** d
  return Math.round(v * f) / f
}

const round2 = (n: number): number => Math.round(n * 100) / 100
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

export const sourceArchiveHref = (sourceId: string): string =>
  withBase(`/lens/04-timeline?tab=sources&q=${encodeURIComponent(sourceId)}`)

export const humanizeToken = (raw: string | null | undefined): string => {
  if (!raw) return 'n/a'
  return raw.replace(/[_-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
}

export const SECTOR_LABELS: Readonly<Record<string, string>> = {
  automotive_assembly: 'Auto Assembly',
  warehousing_logistics: 'Warehousing',
  retail_stocking: 'Retail Stocking',
  commercial_cleaning: 'Commercial Cleaning',
  food_prep_qsr: 'Food Prep / QSR',
  agriculture_harvesting: 'Agriculture',
  construction_trades: 'Construction',
  eldercare_support: 'Eldercare',
  white_collar_reference: 'White-Collar Ctrl'
}

export const TRACKER_LABELS: Readonly<Record<string, string>> = {
  ifr_industrial_final: 'IFR Ind. Final',
  ifr_industrial_preliminary: 'IFR Ind. Prelim',
  ifr_industrial_forecast: 'IFR Forecast',
  ifr_service_professional: 'IFR Service Pro',
  ifr_humanoid_commercial_gt140cm: 'IFR Humanoid >140cm',
  omdia_humanoid_all: 'Omdia Humanoid',
  counterpoint_humanoid_all: 'Counterpoint Humanoid',
  oem_self_disclosed_amr: 'Amazon AMR (Self)'
}

export const unpackPlatforms = (tuples: readonly PlatformTuple[], dicts: RoboticsDicts): UnpackedPlatform[] =>
  tuples.map((t) => ({
    id: t[0],
    orgId: lookup(dicts.orgs, t[1]),
    orgName: t[2],
    country: t[3],
    name: t[4],
    formFactor: t[5],
    status: t[6],
    payloadKg: t[7],
    dofTotal: t[8],
    handDofPerHand: t[9],
    batteryHr: t[10],
    estBomUsd: t[11],
    targetAspUsd: t[12],
    claimedAnnual: t[13],
    verifiedAnnual: t[14],
    verifiedPeriod: t[15],
    ratio: t[16],
    claimCount: t[17],
    resolvedClaims: t[18],
    verifiedClaims: t[19],
    falsifiedOrInflated: t[20],
    embodiedModels: t[21],
    sourceCount: t[22]
  }))

export const unpackClaims = (tuples: readonly ClaimTuple[], dicts: RoboticsDicts): UnpackedClaim[] =>
  tuples.map((t) => ({
    claimId: t[0],
    orgId: lookup(dicts.orgs, t[1]),
    orgName: t[2],
    publishedAt: t[3],
    claimType: t[4],
    targetDate: t[5],
    selfValue: t[6],
    indValue: t[7],
    hypeDelta: t[8],
    metricUnit: t[9],
    status: t[10],
    isResolved: t[11] === 1,
    evidenceTier: t[12],
    hasPrimarySha: t[13] === 1,
    sourceId: lookup(dicts.srcs, t[14]),
    independentSourceId: lookup(dicts.srcs, t[15])
  }))

export const unpackDeployments = (tuples: readonly DeploymentTuple[], dicts: RoboticsDicts): UnpackedDeployment[] =>
  tuples.map((t) => ({
    recordId: t[0],
    period: t[1],
    category: lookup(dicts.cats, t[2]),
    methodology: lookup(dicts.meths, t[3]),
    observationKind: t[4],
    countryIso2: t[5],
    sector: lookup(dicts.sectors, t[6]),
    orgId: lookup(dicts.orgs, t[7]),
    annualInstalls: t[8],
    operationalStock: t[9],
    densityPer10k: t[10],
    marketSharePct: t[11],
    linkedHeadcount: t[12],
    robotsPer10kCheck: t[13],
    breakFlag: t[14] === 1,
    sourceId: lookup(dicts.srcs, t[15]),
    note: t[16]
  }))

export const unpackVlaModels = (tuples: readonly VlaModelTuple[], dicts: RoboticsDicts): UnpackedVlaModel[] =>
  tuples.map((t) => ({
    id: t[0],
    orgId: lookup(dicts.orgs, t[1]),
    orgName: t[2],
    country: t[3],
    name: t[4],
    releaseDate: t[5],
    architectureType: t[6],
    actionHeadType: t[7],
    embodimentScope: t[8],
    opennessLevel: t[9],
    paramCountB: t[10],
    realWorldTeleopHr: t[11],
    simHoursEst: t[12],
    simToRealRatio: t[13],
    semanticHz: t[14],
    controlHz: t[15],
    motorToSemanticRatio: t[16],
    interventionPct: t[17],
    dataEvidenceTier: t[18],
    sourceId: lookup(dicts.srcs, t[19])
  }))

export const unpackOccupations = (tuples: readonly OccupationTuple[], dicts: RoboticsDicts): UnpackedOccupation[] =>
  tuples.map((t) => ({
    occId: t[0],
    socCode: t[1],
    title: t[2],
    sectorGroup: lookup(dicts.sectors, t[3]),
    empK: t[4],
    medianWageUsd: t[5],
    cogExp: t[6],
    eloundouBeta: t[7],
    feltenAioe: t[8],
    physExp: t[9],
    moravecBarrier: t[10],
    indoorCx: t[11],
    proximityCx: t[12],
    benefitMult: t[13],
    loadedWageUsd: t[14],
    robotTcoMidUsd: t[15],
    tcoWageRatio2030: t[16],
    breakevenCapexUsd: t[17],
    r30Low: t[18],
    r30Mid: t[19],
    r30High: t[20],
    r35Low: t[21],
    r35Mid: t[22],
    r35High: t[23],
    r40Low: t[24],
    r40Mid: t[25],
    r40High: t[26],
    dualExposed: t[6] >= 0.3 && t[9] >= 0.25,
    sourceId: lookup(dicts.srcs, t[27])
  }))

export const unpackTrajectories = (tuples: readonly TrajectoryTuple[]): UnpackedTrajectory[] =>
  tuples.map((t) => ({
    economy: t[0] as EconomyCode,
    scenarioCode: t[1] as 'S1' | 'S2' | 'S3',
    year: t[2] as HorizonYear,
    baseU3: t[3],
    slackMetric: t[4],
    baseSlack: t[5],
    baseYouth: t[6],
    epopLabel: t[7],
    baseEpop: t[8],
    grossCog: t[9],
    grossPhysUncon: t[10],
    grossPhysCap: t[11],
    spofScale: t[12],
    grossDualUncon: t[13],
    grossDualCap: t[14],
    rhoBase: t[15],
    rhoEff: t[16],
    pincerDropPp: t[17],
    demoDeltaPct: t[18],
    demoBackfillPp: t[19],
    psi: t[20],
    netUnconPp: t[21],
    netCapPp: t[22],
    dU3UnconPp: t[23],
    dU3CapPp: t[24],
    projU3Uncon: t[25],
    projU3Cap: t[26],
    projSlackUncon: t[27],
    projSlackCap: t[28],
    epopDragPp: t[29],
    cnYouthUncon: t[30],
    cnYouthCap: t[31]
  }))

export const unpackComparativeLabor = (tuples: readonly ComparativeLaborTuple[]): UnpackedComparativeLabor[] =>
  tuples.map((t) => ({
    countryIso2: t[0],
    period: t[1],
    u3Nat: t[2],
    u3Ilo: t[3],
    youthNat: t[4],
    youthIlo: t[5],
    slack: t[6],
    lu2: t[7],
    epop2554: t[8],
    cnEpop25p: t[9],
    mfgEmpK: t[10],
    whEmpK: t[11],
    mfgWage: t[12],
    mfgWageUnit: t[13],
    whWageHr: t[14],
    avgWagePpp: t[15],
    ifrDensity10k: t[16],
    ifrBreakFlag: t[17] === 1,
    ifrInstalls: t[18]
  }))

export const unpackCausalStudies = (tuples: readonly CausalStudyTuple[], dicts: RoboticsDicts): UnpackedCausalStudy[] =>
  tuples.map((t) => ({
    studyId: t[0],
    title: t[1],
    studyType: t[2],
    evidenceTier: t[3],
    region: t[4],
    regime: t[5],
    unitLevel: t[6],
    idStrategy: t[7],
    period: t[8],
    direction: t[9],
    sampleSizeN: t[10],
    effectPct: t[11],
    outcomeMetric: t[12],
    publishedAt: t[13],
    hasSha: t[14] === 1,
    citations: t[15],
    sourceId: lookup(dicts.srcs, t[16])
  }))

export const unpackRoboticsForecasts = (
  tuples: readonly RoboticsForecastTuple[],
  dicts: RoboticsDicts
): UnpackedRoboticsForecast[] =>
  tuples.map((t) => ({
    forecastId: t[0],
    clusterId: t[1],
    forecasterType: t[2],
    domain: t[3],
    horizonBucket: t[4],
    questionText: t[5],
    resolutionDate: t[6],
    probability: t[7],
    pLow: t[8],
    pHigh: t[9],
    outcome: t[10],
    isPreregistered: t[11] === 1,
    isResolved: t[12] === 1,
    brierScore: t[13],
    logLoss: t[14],
    evidenceTier: t[15],
    issuerOrgId: lookup(dicts.orgs, t[16]),
    hasSha: t[17] === 1,
    sourceId: lookup(dicts.srcs, t[18])
  }))

// ---------------------------------------------------------------------------
// Exact Parity Ring 2B Calculators (<= 1e-6 vs packages/pipeline & packages/cli)
// ---------------------------------------------------------------------------

export const computeCrf = (rate: number, lifeYears: number): number => {
  if (lifeYears <= 0 || !Number.isFinite(lifeYears)) {
    throw new Error(`lifeYears must be positive finite (got ${lifeYears})`)
  }
  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error(`discountRate must be non-negative finite (got ${rate})`)
  }
  if (rate === 0) return 1 / lifeYears
  const compound = (1 + rate) ** lifeYears
  return (rate * compound) / (compound - 1)
}

export const computeRobotFteTco = (params: RobotTcoParams): RobotTcoBreakdown => {
  const installedCapexUsd = params.aspUsd + params.integrationUsd
  if (installedCapexUsd <= 0) throw new Error('installedCapexUsd must be positive')
  if (params.teleopRatioN <= 0) throw new Error('teleopRatioN must be positive')
  const crf = computeCrf(params.discountRate, params.usefulLifeYears)
  const thetaAsp = params.aspUsd / installedCapexUsd
  const capexAnnualUsd = installedCapexUsd * crf
  const maintenanceAnnualUsd = params.maintShareOfAsp * params.aspUsd
  const softwareAnnualUsd = params.softwareAnnualUsd
  const energyAnnualUsd = params.energyMwhPerYear * params.electricityUsdPerMwh
  const teleopAnnualUsd = params.supervisorLoadedWageUsd / params.teleopRatioN
  const nonCapexOpexAnnualUsd = softwareAnnualUsd + energyAnnualUsd + teleopAnnualUsd
  const tcoUnitAnnualUsd = capexAnnualUsd + maintenanceAnnualUsd + nonCapexOpexAnnualUsd
  const effectiveShifts = Math.min(params.sectorShifts, params.maxRobotShifts)
  const effectiveFte = effectiveShifts * params.uptimeFactor * params.speedFactor
  if (effectiveFte <= 0) throw new Error('effectiveFte must be positive')
  const tcoPerFteAnnualUsd = tcoUnitAnnualUsd / effectiveFte
  return {
    crf,
    installedCapexUsd,
    thetaAsp,
    capexAnnualUsd,
    maintenanceAnnualUsd,
    softwareAnnualUsd,
    energyAnnualUsd,
    teleopAnnualUsd,
    tcoUnitAnnualUsd,
    effectiveShifts,
    effectiveFte,
    tcoPerFteAnnualUsd,
    nonCapexOpexAnnualUsd
  }
}

export const computeBreakevenCapexUsd = (params: BreakevenCapexParams): number | null => {
  const crf = computeCrf(params.discountRate, params.usefulLifeYears)
  const effectiveFte = Math.min(params.sectorShifts, params.maxRobotShifts) * params.uptimeFactor * params.speedFactor
  const nonCapexOpex =
    params.softwareAnnualUsd +
    params.energyMwhPerYear * params.electricityUsdPerMwh +
    params.supervisorLoadedWageUsd / params.teleopRatioN
  const numerator = params.fullyLoadedAnnualWageUsd * effectiveFte - nonCapexOpex
  if (numerator <= 0) return null
  const denominator = crf + params.maintShareOfAsp * params.thetaAsp
  return numerator / denominator
}

export const buildRegimeParamsForYear = (
  regimeId: HardwareRegimeId,
  year: HorizonYear,
  sectorShifts: number,
  electricityUsdPerMwh: number,
  supervisorLoadedWageUsd: number,
  aspOverride2030?: number,
  integrationOverride2030?: number
): RobotTcoParams => {
  const r = HUMANOID_TCO_REGIMES[regimeId]
  const dt = year - 2030
  const decay = (1 - r.annualCapexDeclineRate) ** dt
  const baseAsp = aspOverride2030 ?? r.aspUsd2030
  const baseInt = integrationOverride2030 ?? r.integrationUsd2030
  const aspUsd = Math.max(Math.min(r.aspFloorUsd, baseAsp), baseAsp * decay)
  const integrationUsd = Math.max(Math.min(r.integrationFloorUsd, baseInt), baseInt * decay)
  const maintDecay = dt === 0 ? 1 : dt === 5 ? 0.85 : 0.72
  const maintShareOfAsp = Math.max(r.maintShareFloor, r.maintShareOfAsp2030 * maintDecay)
  const uptimeFactor = Math.min(r.uptime2040Cap, r.uptime2030 + dt * 0.008)
  const speedFactor = Math.min(r.speed2040Cap, r.speed2030 + dt * 0.01)
  const teleopRatioN = year === 2030 ? r.teleopN2030 : year === 2035 ? r.teleopN2035 : r.teleopN2040
  const softwareAnnualUsd =
    year === 2030 ? r.softwareAnnualUsd : year === 2035 ? r.softwareAnnualUsd * 0.82 : r.softwareAnnualUsd * 0.68

  return {
    aspUsd,
    integrationUsd,
    usefulLifeYears: r.usefulLifeYears,
    discountRate: r.discountRate,
    maintShareOfAsp,
    softwareAnnualUsd,
    energyMwhPerYear: r.energyMwhPerYear,
    electricityUsdPerMwh,
    supervisorLoadedWageUsd,
    teleopRatioN,
    sectorShifts,
    maxRobotShifts: r.maxRobotShifts,
    uptimeFactor,
    speedFactor
  }
}

export interface BomEnvelopeResult {
  readonly weeklyTargetUnits: number
  readonly annualTargetUnits: number
  readonly ratioVsIfr2025GlobalIndustrial: number
  readonly ratioVsQ32026CumulativeHumanoids: number
  readonly ifr2025ImpliedIndustrialActuatorsMillions: number
  readonly handDofsMillionsPerYear: number
  readonly bands: readonly {
    readonly envelope: 'low' | 'mid' | 'high'
    readonly ndfebKgPerUnit: number
    readonly ndfebMetricTonsPerYear: number
    readonly actuatorsPerUnit: number
    readonly actuatorsMillionsPerYear: number
    readonly actuatorMultipleVsGlobalIndustrial: number
  }[]
}

export const computeOptimusBomEnvelopes = (
  annualTargetUnits: number,
  ifr2025GlobalIndustrialUnits: number,
  q32026CumulativeHumanoidsUnits: number,
  optimusHandDofsPerHand = 22
): BomEnvelopeResult => {
  const assumedAxes = 6
  const ifrActuatorsMillions = (ifr2025GlobalIndustrialUnits * assumedAxes) / 1_000_000
  const specs = [
    { env: 'low' as const, ndfebKg: 2.0, actuators: 28 },
    { env: 'mid' as const, ndfebKg: 3.0, actuators: 40 },
    { env: 'high' as const, ndfebKg: 4.0, actuators: 50 }
  ]
  const bands = specs.map((s) => {
    const actuatorsM = (annualTargetUnits * s.actuators) / 1_000_000
    return {
      envelope: s.env,
      ndfebKgPerUnit: s.ndfebKg,
      ndfebMetricTonsPerYear: round2((annualTargetUnits * s.ndfebKg) / 1000),
      actuatorsPerUnit: s.actuators,
      actuatorsMillionsPerYear: round2(actuatorsM),
      actuatorMultipleVsGlobalIndustrial: round2(actuatorsM / ifrActuatorsMillions)
    }
  })
  const handDofsPerUnit = optimusHandDofsPerHand * 2
  return {
    weeklyTargetUnits: Math.round(annualTargetUnits / 52),
    annualTargetUnits,
    ratioVsIfr2025GlobalIndustrial: round2(annualTargetUnits / ifr2025GlobalIndustrialUnits),
    ratioVsQ32026CumulativeHumanoids: round2(annualTargetUnits / q32026CumulativeHumanoidsUnits),
    ifr2025ImpliedIndustrialActuatorsMillions: round2(ifrActuatorsMillions),
    handDofsMillionsPerYear: round2((annualTargetUnits * handDofsPerUnit) / 1_000_000),
    bands
  }
}

export const computeInclusionExclusionDisplacement = (gCog: number, gPhys: number): number => {
  const c = clamp(gCog, 0, 1)
  const p = clamp(gPhys, 0, 1)
  return clamp(c + p - c * p, 0, 1)
}

export const computePincerReallocationRate = (
  rhoBase: number,
  lambdaPincer: number,
  gCogEntry: number,
  gPhysSink: number,
  sinkThreshold = 0.06
): number => {
  const base = clamp(rhoBase, 0.2, 0.98)
  const c = clamp(gCogEntry, 0, 1)
  const p = clamp(gPhysSink, 0, 1)
  const lam = Math.max(0, lambdaPincer)
  const excess = Math.max(0, c + p - sinkThreshold)
  const interaction = Math.sqrt(c * p)
  const drop = lam * (0.65 * excess + 0.35 * interaction)
  return clamp(base - drop, 0.2, base)
}

export interface EconomyInstParam {
  readonly cogExposureWeight: number
  readonly physExposureWeight: number
  readonly institutionalPassThroughPsi: number
  readonly nativeSlackMetric: NativeSlackMetric
  readonly epopLabel: string
}

export const ECONOMY_INSTITUTIONAL_PARAMS: Readonly<Record<EconomyCode, EconomyInstParam>> = {
  US: {
    cogExposureWeight: 0.42,
    physExposureWeight: 0.34,
    institutionalPassThroughPsi: 1.0,
    nativeSlackMetric: 'BLS_U6',
    epopLabel: 'EPOP_25_54'
  },
  CN: {
    cogExposureWeight: 0.26,
    physExposureWeight: 0.38,
    institutionalPassThroughPsi: 0.65,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'CN_EPOP_25PLUS_ILO'
  },
  EU: {
    cogExposureWeight: 0.38,
    physExposureWeight: 0.35,
    institutionalPassThroughPsi: 0.68,
    nativeSlackMetric: 'EUROSTAT_SLACK',
    epopLabel: 'EPOP_25_54'
  },
  DE: {
    cogExposureWeight: 0.36,
    physExposureWeight: 0.38,
    institutionalPassThroughPsi: 0.58,
    nativeSlackMetric: 'EUROSTAT_SLACK',
    epopLabel: 'EPOP_25_54'
  },
  JP: {
    cogExposureWeight: 0.34,
    physExposureWeight: 0.39,
    institutionalPassThroughPsi: 0.45,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'EPOP_25_54'
  },
  KR: {
    cogExposureWeight: 0.36,
    physExposureWeight: 0.42,
    institutionalPassThroughPsi: 0.55,
    nativeSlackMetric: 'ILO_LU2',
    epopLabel: 'EPOP_25_54'
  }
}

export interface DemographicLike {
  readonly economy: EconomyCode
  readonly wbCode: string
  readonly deltaPct2025To2030: number
  readonly deltaPct2025To2035: number
  readonly deltaPct2025To2040: number
  readonly oldAgeDepRatio2025: number
}

export interface SimScenarioInput {
  readonly cognitiveShockByYear: Readonly<Record<HorizonYear, number>>
  readonly physicalMultiplier: number
  readonly rhoBase: number
  readonly lambdaPincer: number
  readonly sinkThreshold: number
  readonly phiU3: number
  readonly demographicCushionEffectiveness: number
}

export interface SimTrajectoryPoint {
  readonly economy: EconomyCode
  readonly year: HorizonYear
  readonly baselineU3Pct: number
  readonly baselineNativeSlackMetric: NativeSlackMetric
  readonly baselineNativeSlackPct: number
  readonly baselineYouthPct: number | null
  readonly projectedU3UnconstrainedPct: number
  readonly projectedU3SpofCappedPct: number
  readonly projectedNativeSlackUnconstrainedPct: number
  readonly projectedNativeSlackSpofCappedPct: number
  readonly projectedHiddenEpopDragPp: number
  readonly dualFrontRhoEffective: number
  readonly pincerDropPp: number
  readonly demographicBackfillPp: number
  readonly cnYouth15_24StressUnconstrainedPct: number | null
  readonly cnYouth15_24StressSpofCappedPct: number | null
}

export const simulateSixEconomies = (
  baselines: readonly ComparativeLaborBaseline2026[],
  demographics: readonly DemographicLike[],
  physicalBaseRateByYear: Readonly<Record<HorizonYear, number>>,
  spofScaleFactorByYear: Readonly<Record<HorizonYear, number>>,
  sc: SimScenarioInput
): SimTrajectoryPoint[] => {
  const baseByEcon = new Map<string, ComparativeLaborBaseline2026>()
  for (const b of baselines) baseByEcon.set(b.countryIso2, b)
  const demoByEcon = new Map<string, DemographicLike>()
  for (const d of demographics) demoByEcon.set(d.economy, d)

  const economies: readonly EconomyCode[] = ['US', 'CN', 'EU', 'DE', 'JP', 'KR']
  const horizons: readonly HorizonYear[] = [2030, 2035, 2040]
  const out: SimTrajectoryPoint[] = []

  for (const econ of economies) {
    const base = baseByEcon.get(econ)
    const demo = demoByEcon.get(econ)
    const inst = ECONOMY_INSTITUTIONAL_PARAMS[econ]
    if (!base || !demo) continue

    const baselineU3 = econ === 'CN' ? (base.u3IloModelledPct ?? 0) : (base.u3NationalPct ?? base.u3IloModelledPct ?? 0)
    const baselineNativeSlack =
      inst.nativeSlackMetric === 'ILO_LU2'
        ? (base.lu2IloModelledPct ?? baselineU3)
        : (base.broadSlackU6OrLu4Pct ?? baselineU3)
    const baselineYouth =
      econ === 'CN'
        ? (base.youthUnempIloModelledPct ?? null)
        : (base.youthUnempNationalPct ?? base.youthUnempIloModelledPct ?? null)

    for (const year of horizons) {
      const gCog = clamp(sc.cognitiveShockByYear[year] * inst.cogExposureWeight, 0, 0.95)
      const rawPhys = clamp(physicalBaseRateByYear[year] * sc.physicalMultiplier * inst.physExposureWeight, 0, 0.95)
      const spofScale = clamp(spofScaleFactorByYear[year], 0, 1)
      const gPhysCapped = clamp(rawPhys * spofScale, 0, rawPhys)

      const gDualUncon = computeInclusionExclusionDisplacement(gCog, rawPhys)
      const gDualCap = computeInclusionExclusionDisplacement(gCog, gPhysCapped)

      const rhoUncon = computePincerReallocationRate(
        sc.rhoBase,
        sc.lambdaPincer,
        sc.cognitiveShockByYear[year],
        physicalBaseRateByYear[year] * sc.physicalMultiplier,
        sc.sinkThreshold
      )
      const rhoCap = computePincerReallocationRate(
        sc.rhoBase,
        sc.lambdaPincer,
        sc.cognitiveShockByYear[year],
        physicalBaseRateByYear[year] * sc.physicalMultiplier * spofScale,
        sc.sinkThreshold
      )

      const demoDeltaPct =
        year === 2030 ? demo.deltaPct2025To2030 : year === 2035 ? demo.deltaPct2025To2035 : demo.deltaPct2025To2040
      const demoBackfillPp = demoDeltaPct < 0 ? Math.abs(demoDeltaPct) * sc.demographicCushionEffectiveness * 0.45 : 0

      const netUnconPp = Math.max(
        0,
        (gDualUncon * 100 * (1 - rhoUncon) - demoBackfillPp) * inst.institutionalPassThroughPsi
      )
      const netCapPp = Math.max(0, (gDualCap * 100 * (1 - rhoCap) - demoBackfillPp) * inst.institutionalPassThroughPsi)

      const dU3Uncon = netUnconPp * sc.phiU3
      const dU3Cap = netCapPp * sc.phiU3
      const epopDragPp = netCapPp * (1 - sc.phiU3)

      const cnYouthUncon = econ === 'CN' && baselineYouth !== null ? baselineYouth + dU3Uncon * 1.45 : null
      const cnYouthCap = econ === 'CN' && baselineYouth !== null ? baselineYouth + dU3Cap * 1.45 : null

      out.push({
        economy: econ,
        year,
        baselineU3Pct: round2(baselineU3),
        baselineNativeSlackMetric: inst.nativeSlackMetric,
        baselineNativeSlackPct: round2(baselineNativeSlack),
        baselineYouthPct: baselineYouth !== null ? round2(baselineYouth) : null,
        projectedU3UnconstrainedPct: round2(baselineU3 + dU3Uncon),
        projectedU3SpofCappedPct: round2(baselineU3 + dU3Cap),
        projectedNativeSlackUnconstrainedPct: round2(baselineNativeSlack + netUnconPp),
        projectedNativeSlackSpofCappedPct: round2(baselineNativeSlack + netCapPp),
        projectedHiddenEpopDragPp: round2(epopDragPp),
        dualFrontRhoEffective: roundTo(rhoUncon, 3),
        pincerDropPp: round2((sc.rhoBase - rhoUncon) * 100),
        demographicBackfillPp: round2(demoBackfillPp),
        cnYouth15_24StressUnconstrainedPct: cnYouthUncon !== null ? round2(cnYouthUncon) : null,
        cnYouth15_24StressSpofCappedPct: cnYouthCap !== null ? round2(cnYouthCap) : null
      })
    }
  }
  return out
}

export interface OecdTaxLike {
  readonly wbCode: string
  readonly economy: string
  readonly taxYear: number
  readonly taxToGdpPct: number
  readonly narrowLaborSharePct: number
  readonly broadHouseholdSharePct: number
  readonly citSharePct: number
}

export interface SimFiscalRow {
  readonly wbCode: string
  readonly economy: string
  readonly taxYear: number
  readonly grossLaborTaxShockPct: number
  readonly partialCitRecapturePct: number
  readonly netRevenueShockPct: number
  readonly netRevenueShockPctGdp: number
  readonly citRecaptureRatioPct: number
  readonly doubleSqueeze2035NetPct: number
  readonly doubleSqueeze2040NetPct: number
}

export const computeOecdFiscalShock = (
  taxProfiles: readonly OecdTaxLike[],
  laborShareShockPp: number,
  demographics: readonly DemographicLike[],
  baselineLaborSharePct: number
): SimFiscalRow[] => {
  const demoByWb = new Map<string, DemographicLike>()
  for (const d of demographics) demoByWb.set(d.wbCode, d)
  const sL0 = clamp(baselineLaborSharePct / 100, 0.2, 0.8)
  const sK0 = 1 - sL0
  const dSl = laborShareShockPp / 100

  const out: SimFiscalRow[] = []
  for (const p of taxProfiles) {
    const demo = demoByWb.get(p.wbCode)
    if (!demo) continue
    const tauLabor = p.narrowLaborSharePct / 100
    const tauCit = p.citSharePct / 100
    const grossLaborShock = tauLabor * (dSl / sL0)
    const citRecapture = tauCit * (-dSl / sK0)
    const netShock = grossLaborShock + citRecapture
    const recaptureRatio = grossLaborShock < 0 ? Math.abs(citRecapture / grossLaborShock) * 100 : 0
    const contribDrag2035 = demo.deltaPct2025To2035 < 0 ? tauLabor * (demo.deltaPct2025To2035 / 100) : 0
    const contribDrag2040 = demo.deltaPct2025To2040 < 0 ? tauLabor * (demo.deltaPct2025To2040 / 100) : 0
    out.push({
      wbCode: p.wbCode,
      economy: p.economy,
      taxYear: p.taxYear,
      grossLaborTaxShockPct: round2(grossLaborShock * 100),
      partialCitRecapturePct: round2(citRecapture * 100),
      netRevenueShockPct: round2(netShock * 100),
      netRevenueShockPctGdp: round2(netShock * p.taxToGdpPct),
      citRecaptureRatioPct: roundTo(recaptureRatio, 1),
      doubleSqueeze2035NetPct: round2((netShock + contribDrag2035) * 100),
      doubleSqueeze2040NetPct: round2((netShock + contribDrag2040) * 100)
    })
  }
  return out
}

export const computeKaleckianDeltaC = (
  gdpUsdB: number,
  laborShareShockPp: number,
  dMpc: number,
  hurdleLowUsdB: number,
  hurdleHighUsdB: number
): { readonly deltaConsumptionUsdB: number; readonly ratioLow: number; readonly ratioHigh: number } => {
  const deltaConsumptionUsdB = round2(dMpc * gdpUsdB * (laborShareShockPp / 100))
  return {
    deltaConsumptionUsdB,
    ratioLow: roundTo(Math.abs(deltaConsumptionUsdB) / hurdleLowUsdB, 3),
    ratioHigh: roundTo(Math.abs(deltaConsumptionUsdB) / hurdleHighUsdB, 3)
  }
}

export interface RegionalTcoPreset {
  readonly id: string
  readonly label: string
  readonly countryIso2: string
  readonly employerNote: string
  readonly loadedWageUsd: number
  readonly electricityUsdMwh: number
  readonly supervisorWageUsd: number
  readonly aspUsd: number
  readonly integrationUsd: number
  readonly shifts: number
  readonly includesEmployerCost: boolean
}

export const REGIONAL_TCO_PRESETS: readonly RegionalTcoPreset[] = [
  {
    id: 'us-auto',
    label: 'US Auto',
    countryIso2: 'US',
    employerNote: 'OEWS × 1.529× ECEC',
    loadedWageUsd: 73_815,
    electricityUsdMwh: 50,
    supervisorWageUsd: 80_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'us-wh',
    label: 'US Warehousing',
    countryIso2: 'US',
    employerNote: 'OEWS × 1.456× ECEC',
    loadedWageUsd: 63_991,
    electricityUsdMwh: 50,
    supervisorWageUsd: 80_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'de-mfg',
    label: 'DE Mfg (1.00×)',
    countryIso2: 'DE',
    employerNote: 'Eurostat total cost (1.00×)',
    loadedWageUsd: 97_948,
    electricityUsdMwh: 120,
    supervisorWageUsd: 95_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: true
  },
  {
    id: 'eu-mfg',
    label: 'EU-27 Mfg (1.00×)',
    countryIso2: 'EU',
    employerNote: 'Eurostat total cost (1.00×)',
    loadedWageUsd: 69_248,
    electricityUsdMwh: 120,
    supervisorWageUsd: 70_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: true
  },
  {
    id: 'jp-mfg',
    label: 'JP Mfg (1.18×)',
    countryIso2: 'JP',
    employerNote: 'ILO × 1.18× statutory',
    loadedWageUsd: 38_047,
    electricityUsdMwh: 105,
    supervisorWageUsd: 52_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'jp-weak-yen',
    label: 'JP Weak-Yen',
    countryIso2: 'JP',
    employerNote: '0.80× FX × 1.18×',
    loadedWageUsd: 28_745,
    electricityUsdMwh: 105,
    supervisorWageUsd: 42_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'kr-mfg',
    label: 'KR Mfg (1.20×)',
    countryIso2: 'KR',
    employerNote: 'ILO × 1.20× statutory',
    loadedWageUsd: 48_872,
    electricityUsdMwh: 105,
    supervisorWageUsd: 60_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'cn-western',
    label: 'CN Western ASP',
    countryIso2: 'CN',
    employerNote: 'ILO × 1.25× · $40k+$10k',
    loadedWageUsd: 12_497,
    electricityUsdMwh: 85,
    supervisorWageUsd: 24_000,
    aspUsd: 40_000,
    integrationUsd: 10_000,
    shifts: 2.0,
    includesEmployerCost: false
  },
  {
    id: 'cn-domestic',
    label: 'CN Domestic ASP',
    countryIso2: 'CN',
    employerNote: 'ILO × 1.25× · $22k+$5k',
    loadedWageUsd: 12_497,
    electricityUsdMwh: 85,
    supervisorWageUsd: 24_000,
    aspUsd: 22_000,
    integrationUsd: 5_000,
    shifts: 2.0,
    includesEmployerCost: false
  }
]

// ---------------------------------------------------------------------------
// Filtering & RFC-4180 CSV Row Builders (8 Explorer Views)
// ---------------------------------------------------------------------------

const matchesQuery = (query: string, fields: readonly (string | null | undefined)[]): boolean => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return fields.some((f) => f?.toLowerCase().includes(q) ?? false)
}

export const filterPlatforms = (rows: readonly UnpackedPlatform[], query: string, filter: string): UnpackedPlatform[] =>
  rows.filter((r) => {
    if (filter === 'humanoid' && !r.formFactor.startsWith('humanoid')) return false
    if (filter === 'control' && r.formFactor.startsWith('humanoid')) return false
    return matchesQuery(query, [r.id, r.name, r.orgName, r.country, r.formFactor, r.status])
  })

export const filterDeployments = (
  rows: readonly UnpackedDeployment[],
  query: string,
  methodology: string,
  breaksOnly: boolean
): UnpackedDeployment[] =>
  rows.filter((r) => {
    if (methodology !== 'all' && r.methodology !== methodology) return false
    if (breaksOnly && !r.breakFlag) return false
    return matchesQuery(query, [r.recordId, r.period, r.countryIso2, r.methodology, r.category, r.sector, r.note])
  })

export const filterClaims = (rows: readonly UnpackedClaim[], query: string, status: string): UnpackedClaim[] =>
  rows.filter((r) => {
    if (status !== 'all' && r.status !== status) return false
    return matchesQuery(query, [r.claimId, r.orgName, r.claimType, r.status, r.sourceId])
  })

export const filterVlaModels = (
  rows: readonly UnpackedVlaModel[],
  query: string,
  arch: string,
  openness: string
): UnpackedVlaModel[] =>
  rows.filter((r) => {
    if (arch !== 'all' && r.architectureType !== arch) return false
    if (openness !== 'all' && r.opennessLevel !== openness) return false
    return matchesQuery(query, [r.id, r.name, r.orgName, r.architectureType, r.actionHeadType, r.opennessLevel])
  })

export const filterOccupations = (
  rows: readonly UnpackedOccupation[],
  query: string,
  sector: string,
  dualOnly: boolean
): UnpackedOccupation[] =>
  rows.filter((r) => {
    if (sector !== 'all' && r.sectorGroup !== sector) return false
    if (dualOnly && !r.dualExposed) return false
    return matchesQuery(query, [r.occId, r.socCode, r.title, r.sectorGroup])
  })

export const filterComparativeLabor = (
  rows: readonly UnpackedComparativeLabor[],
  query: string,
  country: string
): UnpackedComparativeLabor[] =>
  rows.filter((r) => {
    if (country !== 'all' && r.countryIso2 !== country) return false
    return matchesQuery(query, [r.countryIso2, r.period, r.mfgWageUnit])
  })

export const filterCausalStudies = (
  rows: readonly UnpackedCausalStudy[],
  query: string,
  regime: string
): UnpackedCausalStudy[] =>
  rows.filter((r) => {
    if (regime !== 'all' && r.regime !== regime) return false
    return matchesQuery(query, [r.studyId, r.title, r.region, r.regime, r.unitLevel, r.direction, r.idStrategy])
  })

export const filterRoboticsForecasts = (
  rows: readonly UnpackedRoboticsForecast[],
  query: string,
  domain: string,
  cohort: string
): UnpackedRoboticsForecast[] =>
  rows.filter((r) => {
    if (domain !== 'all' && r.domain !== domain) return false
    if (cohort === 'preregistered' && !r.isPreregistered) return false
    if (cohort === 'resolved' && !r.isResolved) return false
    if (cohort === 'external' && r.isPreregistered) return false
    return matchesQuery(query, [r.forecastId, r.questionText, r.forecasterType, r.domain, r.issuerOrgId])
  })

export const buildPlatformsCsvRows = (rows: readonly UnpackedPlatform[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    id: r.id,
    org: r.orgName,
    country: r.country,
    name: r.name,
    form_factor: r.formFactor,
    status: r.status,
    payload_kg: r.payloadKg,
    dof_total: r.dofTotal,
    hand_dof_per_hand: r.handDofPerHand,
    est_bom_usd: r.estBomUsd,
    target_asp_usd: r.targetAspUsd,
    claimed_annual: r.claimedAnnual,
    verified_annual: r.verifiedAnnual,
    claimed_to_verified_ratio: r.ratio
  }))

export const buildDeploymentsCsvRows = (rows: readonly UnpackedDeployment[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    record_id: r.recordId,
    period: r.period,
    country_iso2: r.countryIso2,
    tracker_methodology: r.methodology,
    robot_category: r.category,
    sector: r.sector,
    annual_installations_units: r.annualInstalls,
    operational_stock_units: r.operationalStock,
    robot_density_per_10k: r.densityPer10k,
    methodology_break_flag: r.breakFlag ? 1 : 0,
    source_id: r.sourceId
  }))

export const buildClaimsCsvRows = (rows: readonly UnpackedClaim[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    claim_id: r.claimId,
    org: r.orgName,
    published_at: r.publishedAt,
    self_reported_value: r.selfValue,
    independent_value: r.indValue,
    hype_delta: r.hypeDelta,
    metric_unit: r.metricUnit,
    verification_status: r.status,
    has_primary_sha: r.hasPrimarySha ? 1 : 0,
    source_id: r.sourceId
  }))

export const buildVlaModelsCsvRows = (rows: readonly UnpackedVlaModel[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    id: r.id,
    org: r.orgName,
    name: r.name,
    release_date: r.releaseDate,
    architecture_type: r.architectureType,
    action_head_type: r.actionHeadType,
    openness_level: r.opennessLevel,
    semantic_hz: r.semanticHz,
    control_hz: r.controlHz,
    real_world_teleop_hr: r.realWorldTeleopHr,
    sim_hours_est: r.simHoursEst,
    human_intervention_rate_pct: r.interventionPct,
    source_id: r.sourceId
  }))

export const buildOccupationsCsvRows = (rows: readonly UnpackedOccupation[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    occ_id: r.occId,
    soc_code: r.socCode,
    title: r.title,
    sector_group: r.sectorGroup,
    emp_k: r.empK,
    loaded_wage_usd: r.loadedWageUsd,
    cog_exposure: r.cogExp,
    phys_exposure: r.physExp,
    felten_aioe: r.feltenAioe,
    moravec_barrier: r.moravecBarrier,
    tco_2030_mid_usd: r.robotTcoMidUsd,
    tco_wage_ratio_2030: r.tcoWageRatio2030,
    breakeven_capex_usd: r.breakevenCapexUsd,
    rep_2035_mid_pct: r.r35Mid,
    dual_exposed: r.dualExposed ? 1 : 0,
    source_id: r.sourceId
  }))

export const buildComparativeLaborCsvRows = (
  rows: readonly UnpackedComparativeLabor[]
): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    country_iso2: r.countryIso2,
    period: r.period,
    u3_national_pct: r.u3Nat,
    u3_ilo_pct: r.u3Ilo,
    youth_nat_pct: r.youthNat,
    youth_ilo_pct: r.youthIlo,
    broad_slack_pct: r.slack,
    lu2_ilo_pct: r.lu2,
    epop_25_54_pct: r.epop2554,
    ifr_density_per_10k: r.ifrDensity10k,
    ifr_break_flag: r.ifrBreakFlag ? 1 : 0
  }))

export const buildCausalStudiesCsvRows = (rows: readonly UnpackedCausalStudy[]): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    study_id: r.studyId,
    title: r.title,
    region: r.region,
    institutional_regime: r.regime,
    analysis_unit_level: r.unitLevel,
    employment_effect_direction: r.direction,
    sample_size_n: r.sampleSizeN,
    measured_effect_pct: r.effectPct,
    published_at: r.publishedAt,
    source_id: r.sourceId
  }))

export const buildRoboticsForecastsCsvRows = (
  rows: readonly UnpackedRoboticsForecast[]
): Record<string, CsvPrimitive>[] =>
  rows.map((r) => ({
    forecast_id: r.forecastId,
    domain: r.domain,
    forecaster_type: r.forecasterType,
    resolution_date: r.resolutionDate,
    probability: r.probability,
    outcome_resolved: r.outcome,
    is_preregistered: r.isPreregistered ? 1 : 0,
    brier_score: r.brierScore,
    has_source_sha: r.hasSha ? 1 : 0,
    source_id: r.sourceId
  }))
