export const COGNITION_SECTIONS = ['moravec', 'bandwidth', 'genomic', 'prosthetics'] as const
export type CognitionSection = (typeof COGNITION_SECTIONS)[number]

export const MORAVEC_HERO_MODES = ['onset', 'ols', 'loo', 'vla'] as const
export type MoravecHeroMode = (typeof MORAVEC_HERO_MODES)[number]

export const BW_HERO_MODES = ['ladder', 'bitsperj', 'latency', 'bci'] as const
export type BwHeroMode = (typeof BW_HERO_MODES)[number]

export const GEN_HERO_MODES = ['compression', 'regimes', 'bio20w', 'milestones'] as const
export type GenHeroMode = (typeof GEN_HERO_MODES)[number]

export const PROS_HERO_MODES = ['rctsplit', 'ecocross', 'forecasts', 'divergence'] as const
export type ProsHeroMode = (typeof PROS_HERO_MODES)[number]

export const ONSET_BOUNDS = ['low', 'mid', 'high'] as const
export type OnsetBound = (typeof ONSET_BOUNDS)[number]

export const BITS_PER_TOK_OPTIONS = ['4.0', '5.5', '10.0'] as const
export type BitsPerTokOption = (typeof BITS_PER_TOK_OPTIONS)[number]

export const DNA_DENOM_KEYS = ['raw_t2t', 'zoonomia_low', 'zoonomia_high', 'exons'] as const
export type DnaDenomKey = (typeof DNA_DENOM_KEYS)[number]

export const COGNITION_TABLE_TABS = ['subsystems', 'bandwidth', 'forecasts', 'ecological'] as const
export type CognitionTableTab = (typeof COGNITION_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type CognitionSortDir = (typeof SORT_DIRS)[number]

export const EVOLUTIONARY_CLASS_FILTERS = [
  'all',
  'embodied_closed_loop',
  'sensory_feedforward',
  'symbolic_cultural'
] as const
export type EvolutionaryClassFilter = (typeof EVOLUTIONARY_CLASS_FILTERS)[number]

export const COGNITION_SECTION_EVENT = 'cognition:section-change'
export const COGNITION_SUBSYSTEM_EVENT = 'cognition:subsystem-select'
export const COGNITION_PARAMS_EVENT = 'cognition:params-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<CognitionSection, CognitionTableTab>> = {
  moravec: 'subsystems',
  bandwidth: 'bandwidth',
  genomic: 'subsystems',
  prosthetics: 'forecasts'
}

export const SECTION_TABLE_TABS: Readonly<Record<CognitionSection, readonly CognitionTableTab[]>> = {
  moravec: ['subsystems', 'bandwidth', 'forecasts', 'ecological'],
  bandwidth: ['bandwidth', 'subsystems', 'forecasts', 'ecological'],
  genomic: ['subsystems', 'bandwidth', 'ecological', 'forecasts'],
  prosthetics: ['forecasts', 'ecological', 'bandwidth', 'subsystems']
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

export interface CognitionParamPatch {
  readonly onsetBound?: OnsetBound
  readonly bitsPerTok?: BitsPerTokOption
  readonly pueMult?: number
  readonly dnaDenom?: DnaDenomKey
}

export const dispatchCognitionSectionChange = (section: CognitionSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<CognitionSection>(COGNITION_SECTION_EVENT, { detail: section }))
}

export const dispatchCognitionSubsystemSelect = (subsystemId: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(COGNITION_SUBSYSTEM_EVENT, { detail: subsystemId }))
}

export const dispatchCognitionParamsChange = (patch: CognitionParamPatch): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<CognitionParamPatch>(COGNITION_PARAMS_EVENT, { detail: patch }))
}
