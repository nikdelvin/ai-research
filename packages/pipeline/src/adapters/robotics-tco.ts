import type { OccupationAutomationExposureInput, PrimarySource } from '@ai-research/schema'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { DEFAULT_BLS_WEB_USER_AGENT } from './fred-bls.ts'

export const ADAPTER_ID_ROBOTICS_TCO = 'robotics-tco'
export const BLS_ECEC_T04_URL = 'https://www.bls.gov/news.release/ecec.t04.htm'
export const SRC_BLS_ECEC_2026_Q3 = 'src-p507-bls-ecec-2026-q3'
export const BLS_ECEC_RELEASE_DATE = '2026-12-16'

/**
 * Strictly Ring 2B primary sources ONLY (zero Phase 3/4 source_ids to protect phase4-cards / ring1b-cards
 * 0-diff offline replay locks, and excludes src-onet-31-1-db which is already row.source_id).
 */
export const TCO_MODEL_RING2B_SOURCES: readonly string[] = [
  SRC_BLS_ECEC_2026_Q3,
  'src-oews-may-2025-nat',
  'src-p503-tesla-10k-fy2025',
  'src-p503-novanta-10k-fy2025',
  'src-p506-acemoglu-restrepo-2020-jpe',
  'src-p506-dauth-2021-jeea'
]

export const DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD = 80_000
export const DEFAULT_US_INDUSTRIAL_ELEC_USD_MWH = 50
export const DEFAULT_HUMANOID_ENERGY_MWH_YR = 5.0

export type HardwareRegimeId = 'low_tco_optimistic' | 'mid_central_2030' | 'high_tco_conservative'
export type SectorGroupId = OccupationAutomationExposureInput['sector_group']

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
    label: 'Optimistic (low TCO / rapid learning)',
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
    label: 'Conservative (high TCO / slow learning)',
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

export interface SpecializedBaselineSpec {
  readonly platformId: string
  readonly label: string
  readonly formFactorNote: string
  readonly aspUsd: number
  readonly integrationUsd: number
  readonly usefulLifeYears: number
  readonly discountRate: number
  readonly maintShareOfAsp: number
  readonly softwareAnnualUsd: number
  readonly energyMwhPerYear: number
  readonly teleopRatioN: number
  readonly defaultShifts: number
  readonly maxRobotShifts: number
  readonly uptimeFactor: number
  readonly speedFactor: number
}

export const SPECIALIZED_BASELINES: readonly SpecializedBaselineSpec[] = [
  {
    platformId: 'amazon-proteus-amr',
    label: 'Amazon Proteus AMR (wheeled baseline)',
    formFactorNote: 'Wheeled autonomous mobile robot, 12h runtime, 0 hand DoF, internal fulfillment.',
    aspUsd: 25_000,
    integrationUsd: 8_000,
    usefulLifeYears: 6,
    discountRate: 0.08,
    maintShareOfAsp: 0.08,
    softwareAnnualUsd: 1_800,
    energyMwhPerYear: 2.0,
    teleopRatioN: 40,
    defaultShifts: 2.0,
    maxRobotShifts: 2.5,
    uptimeFactor: 0.92,
    speedFactor: 0.95
  },
  {
    platformId: 'fanuc-industrial-6axis-ref',
    label: 'FANUC 6-Axis Arm (mains industrial baseline)',
    formFactorNote: 'Mains-powered fixed arm, >100k hr MTBF, rigid caged cell, 10-yr depreciation.',
    aspUsd: 55_000,
    integrationUsd: 35_000,
    usefulLifeYears: 8,
    discountRate: 0.08,
    maintShareOfAsp: 0.05,
    softwareAnnualUsd: 1_500,
    energyMwhPerYear: 8.5,
    teleopRatioN: 80,
    defaultShifts: 2.0,
    maxRobotShifts: 3.0,
    uptimeFactor: 0.95,
    speedFactor: 1.25
  }
]

export const SECTOR_SHIFT_DEFAULTS: Readonly<Record<SectorGroupId, number>> = {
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

export interface EcecRow {
  readonly industry: string
  readonly occupation: string
  readonly totalComp: number
  readonly wages: number
  readonly benefits: number
  readonly benefitSharePct: number
  readonly burdenMultiplier: number
}

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

const cleanHtmlText = (raw: string): string =>
  raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#?\w+;/g, ' ')
    .replace(/\(\s*\d+\s*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const parseDollarCell = (raw: string): number | null => {
  const cleaned = raw.replace(/[$,\s]/g, '').trim()
  if (cleaned.length === 0 || cleaned === '-' || cleaned === '—') return null
  const num = Number(cleaned)
  return Number.isFinite(num) && num > 0 ? num : null
}

const makeEcecKey = (industry: string, occupation: string): string => `${industry}::${occupation}`

export const REQUIRED_ECEC_KEYS: readonly string[] = [
  makeEcecKey('Private industry workers', 'All workers'),
  makeEcecKey('Manufacturing industry', 'Production occupations'),
  makeEcecKey('Private industry workers', 'Transportation and material moving occupations'),
  makeEcecKey('Construction industry', 'All workers'),
  makeEcecKey('Health care and social assistance industry', 'Service occupations'),
  makeEcecKey('Health care and social assistance industry', 'Registered nurse occupations'),
  makeEcecKey('Private industry workers', 'Service occupations'),
  makeEcecKey('Retail trade industry', 'Sales and related occupations'),
  makeEcecKey('Accommodation and food services industry', 'All workers'),
  makeEcecKey('Private industry workers', 'Management, professional, and related occupations'),
  makeEcecKey('Private industry workers', 'Office and administrative support occupations')
]

/**
 * Deterministic parser for BLS ECEC Table 4 HTML (`ecec.t04.htm`).
 * Tracks current industry header rows and extracts exact Total Comp / Wages multipliers.
 */
export const parseBlsEcecTable4 = (htmlText: string): Map<string, EcecRow> => {
  const result = new Map<string, EcecRow>()
  const trMatches = htmlText.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)
  let currentIndustry = 'Private industry workers'

  for (const match of trMatches) {
    const rowHtml = match[1] ?? ''
    const cells = [...rowHtml.matchAll(/<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi)].map((c) => cleanHtmlText(c[2] ?? ''))
    if (cells.length < 7) continue

    const label = cells[0] ?? ''
    if (!label || label === 'Series' || label.startsWith('Footnotes')) continue

    const totalComp = parseDollarCell(cells[1] ?? '')
    const wages = parseDollarCell(cells[3] ?? '')
    const benefits = parseDollarCell(cells[5] ?? '')
    const benefitSharePctRaw = Number((cells[6] ?? '').replace(/[%\s]/g, ''))
    if (totalComp === null || wages === null || benefits === null || !Number.isFinite(benefitSharePctRaw)) {
      continue
    }

    const burdenMultiplier = roundTo(totalComp / wages, 4)
    if (label === 'Private industry workers') {
      currentIndustry = 'Private industry workers'
      result.set(makeEcecKey(currentIndustry, 'All workers'), {
        industry: currentIndustry,
        occupation: 'All workers',
        totalComp,
        wages,
        benefits,
        benefitSharePct: benefitSharePctRaw,
        burdenMultiplier
      })
      continue
    }

    if (/\bindustr(y|ies)$/i.test(label)) {
      currentIndustry = label
      result.set(makeEcecKey(currentIndustry, 'All workers'), {
        industry: currentIndustry,
        occupation: 'All workers',
        totalComp,
        wages,
        benefits,
        benefitSharePct: benefitSharePctRaw,
        burdenMultiplier
      })
      continue
    }

    result.set(makeEcecKey(currentIndustry, label), {
      industry: currentIndustry,
      occupation: label,
      totalComp,
      wages,
      benefits,
      benefitSharePct: benefitSharePctRaw,
      burdenMultiplier
    })
  }

  const missing = REQUIRED_ECEC_KEYS.filter((key) => !result.has(key))
  if (missing.length > 0) {
    throw new Error(`BLS ECEC Table 4 parser missing required rows: ${missing.join('; ')}`)
  }

  return result
}

export interface EcecMappingResult {
  readonly ececKey: string
  readonly ececLabel: string
  readonly multiplier: number
  readonly totalCompHr: number
  readonly wagesHr: number
  readonly benefitSharePct: number
  readonly caveat: string | null
}

const requireEcec = (ececRows: ReadonlyMap<string, EcecRow>, key: string): EcecRow => {
  const row = ececRows.get(key)
  if (!row) throw new Error(`Missing required ECEC key "${key}"`)
  return row
}

export const mapOccupationEcecMultiplier = (
  occ: { readonly soc_or_isco_code: string; readonly sector_group: SectorGroupId },
  ececRows: ReadonlyMap<string, EcecRow>
): EcecMappingResult => {
  const soc = occ.soc_or_isco_code
  let key: string
  let label: string
  let caveat: string | null = null

  switch (occ.sector_group) {
    case 'automotive_assembly':
      key = 'Manufacturing industry::Production occupations'
      label = 'Mfg Production'
      break
    case 'warehousing_logistics':
      key = 'Private industry workers::Transportation and material moving occupations'
      label = 'Transp/Mat Moving'
      break
    case 'construction_trades':
      key = 'Construction industry::All workers'
      label = 'Construction Industry'
      break
    case 'eldercare_support':
      if (soc === '29-1141') {
        key = 'Health care and social assistance industry::Registered nurse occupations'
        label = 'Healthcare RN'
      } else {
        key = 'Health care and social assistance industry::Service occupations'
        label = 'Healthcare Service'
      }
      break
    case 'commercial_cleaning':
      key = 'Private industry workers::Service occupations'
      label = 'Private Service'
      break
    case 'agriculture_harvesting':
      key = 'Private industry workers::Service occupations'
      label = 'Private Service (ag proxy)'
      caveat = 'ECEC Footnote 2 excludes agriculture/forestry/farming/hunting; sensitivity swept 1.15x-1.45x.'
      break
    case 'retail_stocking':
      key = 'Retail trade industry::Sales and related occupations'
      label = 'Retail Sales'
      break
    case 'food_prep_qsr':
      key = 'Accommodation and food services industry::All workers'
      label = 'Accommodation & Food Services'
      break
    case 'white_collar_reference':
      if (soc.startsWith('43-')) {
        key = 'Private industry workers::Office and administrative support occupations'
        label = 'Office & Admin Support'
      } else {
        key = 'Private industry workers::Management, professional, and related occupations'
        label = 'Mgmt/Prof/Related'
      }
      break
  }

  const row = requireEcec(ececRows, key)
  return {
    ececKey: key,
    ececLabel: label,
    multiplier: row.burdenMultiplier,
    totalCompHr: row.totalComp,
    wagesHr: row.wages,
    benefitSharePct: row.benefitSharePct,
    caveat
  }
}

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
  if (installedCapexUsd <= 0) {
    throw new Error(`installedCapexUsd must be positive (got ${installedCapexUsd})`)
  }
  if (params.teleopRatioN <= 0) {
    throw new Error(`teleopRatioN must be positive (got ${params.teleopRatioN})`)
  }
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
  if (effectiveFte <= 0) {
    throw new Error(`effectiveFte must be positive (got ${effectiveFte})`)
  }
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

/**
 * Exact closed-form installed CapEx* (ASP + Integration) at which TCO_FTE === W_loaded.
 * Returns null if non-CapEx annual OPEX already meets or exceeds W_loaded * FTE_eff.
 */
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
  year: 2030 | 2035 | 2040,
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

export interface ReplacementSCurveInput {
  readonly socCode: string
  readonly sectorGroup: SectorGroupId
  readonly fullyLoadedAnnualWageUsd: number
  readonly physicalRepetitiveExposure: number
  readonly moravecBarrier: number
  readonly onetIndoorsControlled: number
  readonly onetPhysicalProximity: number
  readonly electricityUsdPerMwh?: number
  readonly supervisorLoadedWageUsd?: number
  readonly institutionalMultiplier?: number
  readonly aspOverride2030ByRegime?: Partial<Record<HardwareRegimeId, number>>
  readonly integrationOverride2030ByRegime?: Partial<Record<HardwareRegimeId, number>>
}

export interface HorizonBand {
  readonly low: number
  readonly mid: number
  readonly high: number
}

export interface ReplacementSCurveOutput {
  readonly r2030: HorizonBand
  readonly r2035: HorizonBand
  readonly r2040: HorizonBand
  readonly tco2030MidUsd: number
  readonly tcoWageRatio2030Mid: number
  readonly breakevenCapex2030MidUsd: number | null
  readonly taskCeilingMid: number
}

const SECTOR_DIFFUSION_MIDPOINTS: Readonly<
  Record<SectorGroupId, { readonly t0: number; readonly k: number; readonly careCap: number }>
> = {
  automotive_assembly: { t0: 2032.5, k: 0.42, careCap: 0.92 },
  warehousing_logistics: { t0: 2032.0, k: 0.44, careCap: 0.9 },
  food_prep_qsr: { t0: 2034.5, k: 0.36, careCap: 0.72 },
  retail_stocking: { t0: 2034.5, k: 0.38, careCap: 0.75 },
  commercial_cleaning: { t0: 2035.0, k: 0.35, careCap: 0.7 },
  eldercare_support: { t0: 2037.5, k: 0.28, careCap: 0.42 },
  agriculture_harvesting: { t0: 2036.5, k: 0.3, careCap: 0.6 },
  construction_trades: { t0: 2038.0, k: 0.26, careCap: 0.45 },
  white_collar_reference: { t0: 2038.0, k: 0.3, careCap: 0.05 }
}

const MORAVEC_BASE_2030: Readonly<Record<HardwareRegimeId, Readonly<Record<number, number>>>> = {
  high_tco_conservative: { 1: 0.9, 2: 0.76, 3: 0.48, 4: 0.2, 5: 0.08 },
  mid_central_2030: { 1: 0.95, 2: 0.86, 3: 0.64, 4: 0.34, 5: 0.16 },
  low_tco_optimistic: { 1: 0.98, 2: 0.93, 3: 0.78, 4: 0.5, 5: 0.28 }
}

const logistic = (x: number): number => 1 / (1 + Math.exp(-x))

const computeMoravecGate = (
  regimeId: HardwareRegimeId,
  moravecBarrier: number,
  indoorControlled: number,
  year: 2030 | 2035 | 2040
): number => {
  const mKey = clamp(Math.round(moravecBarrier), 1, 5)
  const base = MORAVEC_BASE_2030[regimeId][mKey] ?? 0.5
  const indoorBonus = (clamp(indoorControlled, 1, 5) - 3) * 0.03
  const dt = year - 2030
  const progressGain =
    regimeId === 'low_tco_optimistic' ? dt * 0.028 : regimeId === 'mid_central_2030' ? dt * 0.02 : dt * 0.012
  return clamp(base + indoorBonus + progressGain, 0.04, 0.98)
}

const computeTaskCeiling = (input: ReplacementSCurveInput, regimeId: HardwareRegimeId): number => {
  if (input.sectorGroup === 'white_collar_reference') {
    return regimeId === 'low_tco_optimistic' ? 0.045 : regimeId === 'mid_central_2030' ? 0.025 : 0.012
  }
  const diffMeta = SECTOR_DIFFUSION_MIDPOINTS[input.sectorGroup]
  const indoorFactor = 0.72 + (clamp(input.onetIndoorsControlled, 1, 5) - 1) * 0.075
  const proxPenalty =
    input.sectorGroup === 'eldercare_support'
      ? input.socCode === '29-1141'
        ? 0.42
        : 0.65
      : 1 - Math.max(0, clamp(input.onetPhysicalProximity, 1, 5) - 3.5) * 0.08
  const regimeScale = regimeId === 'low_tco_optimistic' ? 1.12 : regimeId === 'mid_central_2030' ? 1.0 : 0.84
  // Combine O*NET physical repetitive share with base floor so low-routine manual trades retain non-zero exposure
  const taskCore = clamp(0.18 + input.physicalRepetitiveExposure * 1.15, 0.15, 0.88)
  return clamp(taskCore * indoorFactor * proxPenalty * diffMeta.careCap * regimeScale, 0.02, 0.82)
}

const computeSinglePointPct = (
  input: ReplacementSCurveInput,
  regimeId: HardwareRegimeId,
  year: 2030 | 2035 | 2040
): number => {
  const sectorShifts = SECTOR_SHIFT_DEFAULTS[input.sectorGroup]
  const elec = input.electricityUsdPerMwh ?? DEFAULT_US_INDUSTRIAL_ELEC_USD_MWH
  const wSup = input.supervisorLoadedWageUsd ?? DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD
  const instMult = input.institutionalMultiplier ?? 1.0

  const tcoParams = buildRegimeParamsForYear(
    regimeId,
    year,
    sectorShifts,
    elec,
    wSup,
    input.aspOverride2030ByRegime?.[regimeId],
    input.integrationOverride2030ByRegime?.[regimeId]
  )
  const breakdown = computeRobotFteTco(tcoParams)
  const wageToTco = input.fullyLoadedAnnualWageUsd / breakdown.tcoPerFteAnnualUsd
  const phiEcon = logistic(3.0 * (wageToTco - 1.0))
  const psiMoravec = computeMoravecGate(regimeId, input.moravecBarrier, input.onetIndoorsControlled, year)
  const diffMeta = SECTOR_DIFFUSION_MIDPOINTS[input.sectorGroup]
  const t0Shift = regimeId === 'low_tco_optimistic' ? -1.5 : regimeId === 'mid_central_2030' ? 0 : 2.5
  const kScale = regimeId === 'low_tco_optimistic' ? 1.12 : regimeId === 'mid_central_2030' ? 1.0 : 0.86
  const sDiff = logistic(diffMeta.k * kScale * (year - (diffMeta.t0 + t0Shift)))
  const taskCeiling = computeTaskCeiling(input, regimeId)

  const rawPct = taskCeiling * phiEcon * psiMoravec * sDiff * instMult * 100
  if (input.sectorGroup === 'white_collar_reference') {
    const cap = year === 2030 && regimeId === 'mid_central_2030' ? 1.8 : year === 2040 ? 4.5 : 3.0
    return roundTo(clamp(rawPct, 0, cap), 2)
  }
  return roundTo(clamp(rawPct, 0, 95), 2)
}

export const computeReplacementSCurves = (input: ReplacementSCurveInput): ReplacementSCurveOutput => {
  const sectorShifts = SECTOR_SHIFT_DEFAULTS[input.sectorGroup]
  const elec = input.electricityUsdPerMwh ?? DEFAULT_US_INDUSTRIAL_ELEC_USD_MWH
  const wSup = input.supervisorLoadedWageUsd ?? DEFAULT_US_SUPERVISOR_LOADED_WAGE_USD
  const mid2030Params = buildRegimeParamsForYear(
    'mid_central_2030',
    2030,
    sectorShifts,
    elec,
    wSup,
    input.aspOverride2030ByRegime?.mid_central_2030,
    input.integrationOverride2030ByRegime?.mid_central_2030
  )
  const mid2030Tco = computeRobotFteTco(mid2030Params)
  const breakevenCapex = computeBreakevenCapexUsd({
    fullyLoadedAnnualWageUsd: input.fullyLoadedAnnualWageUsd,
    discountRate: mid2030Params.discountRate,
    usefulLifeYears: mid2030Params.usefulLifeYears,
    maintShareOfAsp: mid2030Params.maintShareOfAsp,
    thetaAsp: mid2030Tco.thetaAsp,
    softwareAnnualUsd: mid2030Params.softwareAnnualUsd,
    energyMwhPerYear: mid2030Params.energyMwhPerYear,
    electricityUsdPerMwh: elec,
    supervisorLoadedWageUsd: wSup,
    teleopRatioN: mid2030Params.teleopRatioN,
    sectorShifts,
    maxRobotShifts: mid2030Params.maxRobotShifts,
    uptimeFactor: mid2030Params.uptimeFactor,
    speedFactor: mid2030Params.speedFactor
  })

  // Note: low adoption = high_tco_conservative, high adoption = low_tco_optimistic
  const raw2030Low = computeSinglePointPct(input, 'high_tco_conservative', 2030)
  const raw2030Mid = computeSinglePointPct(input, 'mid_central_2030', 2030)
  const raw2030High = computeSinglePointPct(input, 'low_tco_optimistic', 2030)
  const r2030Low = raw2030Low
  const r2030Mid = Math.max(r2030Low, raw2030Mid)
  const r2030High = Math.max(r2030Mid, raw2030High)

  const r2035Low = Math.max(r2030Low, computeSinglePointPct(input, 'high_tco_conservative', 2035))
  const r2035Mid = Math.max(r2030Mid, r2035Low, computeSinglePointPct(input, 'mid_central_2030', 2035))
  const r2035High = Math.max(r2030High, r2035Mid, computeSinglePointPct(input, 'low_tco_optimistic', 2035))

  const r2040Low = Math.max(r2035Low, computeSinglePointPct(input, 'high_tco_conservative', 2040))
  const r2040Mid = Math.max(r2035Mid, r2040Low, computeSinglePointPct(input, 'mid_central_2030', 2040))
  const r2040High = Math.max(r2035High, r2040Mid, computeSinglePointPct(input, 'low_tco_optimistic', 2040))

  const tco2030MidUsd = roundTo(mid2030Tco.tcoPerFteAnnualUsd, 0)
  const tcoWageRatio2030Mid = roundTo(mid2030Tco.tcoPerFteAnnualUsd / input.fullyLoadedAnnualWageUsd, 4)

  return {
    r2030: { low: r2030Low, mid: r2030Mid, high: r2030High },
    r2035: { low: r2035Low, mid: r2035Mid, high: r2035High },
    r2040: { low: r2040Low, mid: r2040Mid, high: r2040High },
    tco2030MidUsd,
    tcoWageRatio2030Mid,
    breakevenCapex2030MidUsd: breakevenCapex !== null ? roundTo(breakevenCapex, 0) : null,
    taskCeilingMid: roundTo(computeTaskCeiling(input, 'mid_central_2030'), 4)
  }
}

const asNumberOrNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const asStringOrNull = (v: unknown): string | null => (typeof v === 'string' && v.length > 0 ? v : null)
const asStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length > 0) : []

export const roboticsTcoAdapter: SyncAdapter = {
  id: ADAPTER_ID_ROBOTICS_TCO,
  providerId: 'bls-ecec',
  description:
    'Fetch BLS ECEC Q3 2026 Table 4 (USDL-26-1860) employer-burden ratios and compute E5 CRF robot-FTE TCO breakeven and 2030-2040 replacement S-curves across all 64 US SOCs.',
  ring: '2B',
  paperId: 'paper_6',
  run: async (ctx: SyncContext) => {
    const ececRes = await ctx.http.fetch({
      providerId: ADAPTER_ID_ROBOTICS_TCO,
      url: BLS_ECEC_T04_URL,
      slug: 'bls-ecec-2026-q3-t04',
      extension: 'html',
      headers: { 'User-Agent': DEFAULT_BLS_WEB_USER_AGENT },
      timeoutMs: 60_000,
      signal: ctx.signal
    })
    const htmlText = ececRes.text()
    const ececRows = parseBlsEcecTable4(htmlText)

    const source: PrimarySource = {
      source_id: SRC_BLS_ECEC_2026_Q3,
      source_kind: 'policy_doc',
      title:
        'BLS Employer Costs for Employee Compensation (ECEC) Table 4 — Private Industry Workers by Occupational and Industry Group (September 2026, USDL-26-1860)',
      authors_or_org: 'U.S. Bureau of Labor Statistics',
      canonical_url: BLS_ECEC_T04_URL,
      published_at: BLS_ECEC_RELEASE_DATE,
      captured_at: ececRes.fetchedAt,
      license_spdx: 'Public-Domain',
      storage_mode: 'metadata_only',
      content_sha256: ececRes.sha256,
      wayback_url: null,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    }

    const existingRows = loadCanonicalTable(ctx.rootDir, 'occupation_exposure')
    if (existingRows.length !== 64) {
      throw new Error(`robotics-tco expects 64 canonical occupation_exposure rows (got ${existingRows.length})`)
    }

    const updatedRows: OccupationAutomationExposureInput[] = []
    for (const row of existingRows) {
      const socCode = String(row.soc_or_isco_code ?? '')
      const sectorGroup = String(row.sector_group ?? '') as SectorGroupId
      const medianAnnualWage = asNumberOrNull(row.median_annual_wage_usd)
      const physExp = asNumberOrNull(row.physical_repetitive_exposure_0_1)
      const moravec = asNumberOrNull(row.moravec_dexterity_barrier_1_5)
      const indoors = asNumberOrNull(row.onet_indoors_controlled_cx_1_5)
      const proximity = asNumberOrNull(row.onet_physical_proximity_cx_1_5)
      if (medianAnnualWage === null || physExp === null || moravec === null || indoors === null || proximity === null) {
        throw new Error(`occupation_exposure row "${String(row.occ_id)}" missing required P5.05 empirical inputs`)
      }

      const ecec = mapOccupationEcecMultiplier({ soc_or_isco_code: socCode, sector_group: sectorGroup }, ececRows)
      const loadedAnnualWage = roundTo(medianAnnualWage * ecec.multiplier, 0)
      const curves = computeReplacementSCurves({
        socCode,
        sectorGroup,
        fullyLoadedAnnualWageUsd: loadedAnnualWage,
        physicalRepetitiveExposure: physExp,
        moravecBarrier: moravec,
        onetIndoorsControlled: indoors,
        onetPhysicalProximity: proximity
      })
      if (curves.breakevenCapex2030MidUsd === null) {
        throw new Error(
          `occupation_exposure row "${String(row.occ_id)}" produced null positive breakeven CapEx under mid_central_2030`
        )
      }

      const shifts = SECTOR_SHIFT_DEFAULTS[sectorGroup]
      const caveatSuffix = ecec.caveat ? ` Caveat: ${ecec.caveat}` : ''
      const tcoNotes =
        `P5.07 E5 CRF model (mid_central_2030: ASP $40k + $10k int, 4 yr, 10% r, 18% maint, $4.8k sw, 5 MWh @ $50/MWh, 75% uptime, 0.80 speed, 1:8 teleop @ $80k W_sup, ${shifts.toFixed(1)}x shifts). ` +
        `ECEC Q3 2026 "${ecec.ececLabel}" mult=${ecec.multiplier.toFixed(4)}x ($${ecec.totalCompHr.toFixed(2)}/$${ecec.wagesHr.toFixed(2)}, ${ecec.benefitSharePct.toFixed(1)}% benefits). ` +
        `Gross task-FTE physical ceiling=${curves.taskCeilingMid.toFixed(4)}; net aggregate unemployment deferred to P5.08.${caveatSuffix}`

      updatedRows.push({
        occ_id: String(row.occ_id),
        soc_or_isco_code: socCode,
        title: String(row.title),
        sector_group: sectorGroup,
        country_iso2: String(row.country_iso2),
        employment_thousands: Number(row.employment_thousands),
        median_annual_wage_usd: medianAnnualWage,
        cognitive_automation_exposure_0_1: Number(row.cognitive_automation_exposure_0_1),
        physical_repetitive_exposure_0_1: physExp,
        moravec_dexterity_barrier_1_5: moravec as 1 | 2 | 3 | 4 | 5,
        robot_fte_breakeven_capex_usd: curves.breakevenCapex2030MidUsd,
        replacement_rate_2030_low_pct: curves.r2030.low,
        replacement_rate_2030_mid_pct: curves.r2030.mid,
        replacement_rate_2030_high_pct: curves.r2030.high,
        replacement_rate_2035_low_pct: curves.r2035.low,
        replacement_rate_2035_mid_pct: curves.r2035.mid,
        replacement_rate_2035_high_pct: curves.r2035.high,
        replacement_rate_2040_low_pct: curves.r2040.low,
        replacement_rate_2040_mid_pct: curves.r2040.mid,
        replacement_rate_2040_high_pct: curves.r2040.high,
        employer_benefit_multiplier: ecec.multiplier,
        fully_loaded_annual_wage_usd: loadedAnnualWage,
        robot_fte_annual_tco_mid_usd: curves.tco2030MidUsd,
        tco_wage_ratio_2030_mid: curves.tcoWageRatio2030Mid,
        tco_model_evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        tco_model_source_ids: [...TCO_MODEL_RING2B_SOURCES],
        tco_model_notes: tcoNotes,
        onet_soc_codes: asStringArray(row.onet_soc_codes),
        onet_version: asStringOrNull(row.onet_version),
        oews_period: asStringOrNull(row.oews_period),
        median_hourly_wage_usd: asNumberOrNull(row.median_hourly_wage_usd),
        annual_wage_p10_usd: asNumberOrNull(row.annual_wage_p10_usd),
        annual_wage_p90_usd: asNumberOrNull(row.annual_wage_p90_usd),
        onet_dexterity_im_1_5: asNumberOrNull(row.onet_dexterity_im_1_5),
        onet_unstructured_env_cx_1_5: asNumberOrNull(row.onet_unstructured_env_cx_1_5),
        onet_physical_proximity_cx_1_5: proximity,
        onet_routine_motion_cx_1_5: asNumberOrNull(row.onet_routine_motion_cx_1_5),
        onet_physical_handling_im_1_5: asNumberOrNull(row.onet_physical_handling_im_1_5),
        onet_indoors_controlled_cx_1_5: indoors,
        eloundou_gpt4_beta_0_1: asNumberOrNull(row.eloundou_gpt4_beta_0_1),
        felten_aioe_score: asNumberOrNull(row.felten_aioe_score),
        notes: String(row.notes),
        source_id: String(row.source_id),
        secondary_source_ids: asStringArray(row.secondary_source_ids)
      })
    }

    ctx.prisma.recordIdentified(updatedRows.length)
    ctx.prisma.recordScreened(updatedRows.length)
    ctx.prisma.recordIncluded(updatedRows.length)

    return {
      databasesQueried: ['bls-ecec'],
      searchQueryExact: `BLS ECEC Table 4 (${BLS_ECEC_T04_URL}) x 64 canonical US SOC-2018 rows`,
      tables: {
        sources: [source],
        occupation_exposure: updatedRows
      }
    }
  }
}
