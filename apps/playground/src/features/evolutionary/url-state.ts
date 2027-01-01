export const EVOLUTIONARY_SECTIONS = ['simulator', 'circuits', 'equilibria', 'accountability'] as const
export type EvolutionarySection = (typeof EVOLUTIONARY_SECTIONS)[number]

export const SIM_HERO_MODES = ['phase', 'trajectory', 'sanction', 'perdomo'] as const
export type SimHeroMode = (typeof SIM_HERO_MODES)[number]

export const CIRC_HERO_MODES = ['matrix', 'conservation', 'edges'] as const
export type CircHeroMode = (typeof CIRC_HERO_MODES)[number]

export const EQ_HERO_MODES = ['factorial', 'lockin', 'gamma', 'flags'] as const
export type EqHeroMode = (typeof EQ_HERO_MODES)[number]

export const ACC_HERO_MODES = ['reversals', 'capital', 'forecasts', 'divergence'] as const
export type AccHeroMode = (typeof ACC_HERO_MODES)[number]

export const SIM_PRESET_KEYS = ['scen1', 'scen2', 'scen3', 'scen4', 'scen5', 'custom'] as const
export type SimPresetKey = (typeof SIM_PRESET_KEYS)[number]

export const EVOLUTIONARY_TABLE_TABS = ['cases', 'circuits', 'forecasts', 'milestones'] as const
export type EvolutionaryTableTab = (typeof EVOLUTIONARY_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type EvolutionarySortDir = (typeof SORT_DIRS)[number]

export const EVOLUTIONARY_SECTION_EVENT = 'evolutionary:section-change'
export const EVOLUTIONARY_CIRCUIT_EVENT = 'evolutionary:circuit-select'
export const EVOLUTIONARY_CASE_EVENT = 'evolutionary:case-select'
export const EVOLUTIONARY_SIM_EVENT = 'evolutionary:sim-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<EvolutionarySection, EvolutionaryTableTab>> = {
  simulator: 'cases',
  circuits: 'circuits',
  equilibria: 'cases',
  accountability: 'forecasts'
}

export const SECTION_TABLE_TABS: Readonly<Record<EvolutionarySection, readonly EvolutionaryTableTab[]>> = {
  simulator: ['cases', 'circuits', 'forecasts', 'milestones'],
  circuits: ['circuits', 'cases', 'forecasts', 'milestones'],
  equilibria: ['cases', 'milestones', 'circuits', 'forecasts'],
  accountability: ['forecasts', 'cases', 'milestones', 'circuits']
}

export const readUrlParam = <T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
  fallback: T
): T => {
  const raw = params.get(key)
  if (raw !== null && (allowed as readonly string[]).includes(raw)) {
    return raw as T
  }
  return fallback
}

export const readFreeTextParam = (params: URLSearchParams, key: string, fallback = ''): string => {
  const raw = params.get(key)
  return raw !== null ? raw : fallback
}

export const readClampedNumberParam = (
  params: URLSearchParams,
  key: string,
  min: number,
  max: number,
  fallback: number
): number => {
  const raw = params.get(key)
  if (raw === null || raw.trim() === '') return fallback
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return fallback
  return Math.max(min, Math.min(max, parsed))
}

export const readBoolParam = (params: URLSearchParams, key: string, fallback: boolean): boolean => {
  const raw = params.get(key)
  if (raw === '1' || raw === 'true') return true
  if (raw === '0' || raw === 'false') return false
  return fallback
}

export const writeUrlParam = (key: string, value: string, defaultValue: string): void => {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  if (value === defaultValue || value.trim() === '') {
    url.searchParams.delete(key)
  } else {
    url.searchParams.set(key, value)
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

export interface EvolutionarySimState {
  readonly preset: SimPresetKey
  readonly coupleFine: boolean
  readonly fine: number
  readonly sNet: number
  readonly kappaCoop: number
  readonly omegaOpenWeight: number
  readonly deltaPiArbitrage: number
  readonly muConformist: number
  readonly deltaTR: number
  readonly alphaNiche: number
  readonly gamma: number
  readonly x0: number
  readonly e0: number
  readonly dt: number
  readonly steps: number
}

export const readSimStateFromUrl = (
  params: URLSearchParams,
  resolvePreset: (key: Exclude<SimPresetKey, 'custom'>) => EvolutionarySimState
): EvolutionarySimState => {
  const preset = readUrlParam(params, 'preset', SIM_PRESET_KEYS, 'scen4')
  const base = resolvePreset(preset === 'custom' ? 'scen4' : preset)
  const hasNumericOverride = params.has('fine') || params.has('sNet') || params.has('gamma') || params.has('omega')
  if (preset !== 'custom' && !hasNumericOverride) return base
  return {
    ...base,
    preset,
    fine: readClampedNumberParam(params, 'fine', 0, 8, base.fine),
    sNet: readClampedNumberParam(params, 'sNet', -0.5, 2.0, base.sNet),
    gamma: readClampedNumberParam(params, 'gamma', 0.02, 1.0, base.gamma),
    omegaOpenWeight: readClampedNumberParam(params, 'omega', 0, 0.85, base.omegaOpenWeight)
  }
}

export interface EvolutionaryCaseFilterPatch {
  readonly scale?: string
  readonly polarity?: string
  readonly caseId?: string
}

export const dispatchEvolutionarySectionChange = (section: EvolutionarySection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<EvolutionarySection>(EVOLUTIONARY_SECTION_EVENT, { detail: section }))
}

export const dispatchEvolutionaryCircuitSelect = (circuitId: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(EVOLUTIONARY_CIRCUIT_EVENT, { detail: circuitId }))
}

export const dispatchEvolutionaryCaseSelect = (patch: EvolutionaryCaseFilterPatch): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<EvolutionaryCaseFilterPatch>(EVOLUTIONARY_CASE_EVENT, { detail: patch }))
}

export const dispatchEvolutionarySimChange = (state: EvolutionarySimState): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<EvolutionarySimState>(EVOLUTIONARY_SIM_EVENT, { detail: state }))
}
