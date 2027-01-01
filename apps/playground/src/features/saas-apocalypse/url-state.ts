export const SAAS_SECTIONS = ['panel', 'pivots', 'saturation', 'archetypes'] as const
export type SaasSection = (typeof SAAS_SECTIONS)[number]

export const PAN_HERO_MODES = ['ev_scatter', 'ndr', 'cac', 'ols_did'] as const
export type PanHeroMode = (typeof PAN_HERO_MODES)[number]

export const PIV_HERO_MODES = ['timeline', 'bvp', 'quarterly', 'ndr_attrition'] as const
export type PivHeroMode = (typeof PIV_HERO_MODES)[number]

export const SAT_HERO_MODES = ['series', 'ces', 'congestion', 'tiers'] as const
export type SatHeroMode = (typeof SAT_HERO_MODES)[number]

export const ARCH_HERO_MODES = ['scores', 'smaa', 'radar', 'analogs'] as const
export type ArchHeroMode = (typeof ARCH_HERO_MODES)[number]

export const SAAS_COHORT_FILTERS = [
  'all',
  'per_seat',
  'hybrid_seat_usage',
  'usage_consumption',
  'outcome_based'
] as const
export type SaasCohortFilter = (typeof SAAS_COHORT_FILTERS)[number]

export const SAAS_ERA_FILTERS = ['all', 'pre_ai', 'spanning', 'ai_era'] as const
export type SaasEraFilter = (typeof SAAS_ERA_FILTERS)[number]

export const SAAS_SEGMENT_FILTERS = ['all', 'b2b_web_saas', 'desktop_creative_os_devtools'] as const
export type SaasSegmentFilter = (typeof SAAS_SEGMENT_FILTERS)[number]

export const SAAS_PROFILE_IDS = [
  'equal_25_25_25_25',
  'enterprise_moat_35_35_10_20',
  'distribution_first_20_25_15_40',
  'sovereign_ownership_20_20_40_20',
  'code_insulation_45_25_15_15',
  'cashflow_buyer_25_35_15_25',
  'custom'
] as const
export type SaasProfileId = (typeof SAAS_PROFILE_IDS)[number]

export const SAAS_TABLE_TABS = ['panel', 'pivots', 'saturation', 'forecasts'] as const
export type SaasTableTab = (typeof SAAS_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type SaasSortDir = (typeof SORT_DIRS)[number]

export const SAAS_SECTION_EVENT = 'saas:section-change'
export const SAAS_ISSUER_EVENT = 'saas:issuer-select'
export const SAAS_SATURATION_EVENT = 'saas:saturation-select'
export const SAAS_ARCHETYPE_EVENT = 'saas:archetype-select'

export const SECTION_DEFAULT_TABLE: Readonly<Record<SaasSection, SaasTableTab>> = {
  panel: 'panel',
  pivots: 'pivots',
  saturation: 'saturation',
  archetypes: 'forecasts'
}

export const SECTION_TABLE_TABS: Readonly<Record<SaasSection, readonly SaasTableTab[]>> = {
  panel: ['panel', 'pivots', 'saturation', 'forecasts'],
  pivots: ['pivots', 'panel', 'forecasts', 'saturation'],
  saturation: ['saturation', 'panel', 'pivots', 'forecasts'],
  archetypes: ['forecasts', 'panel', 'pivots', 'saturation']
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

export const readBoolParam = (params: URLSearchParams, key: string, fallback: boolean): boolean => {
  const raw = params.get(key)
  if (raw === '1' || raw === 'true') return true
  if (raw === '0' || raw === 'false') return false
  return fallback
}

export const readNumParam = (
  params: URLSearchParams,
  key: string,
  fallback: number,
  min: number,
  max: number
): number => {
  const raw = params.get(key)
  if (raw === null) return fallback
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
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

export interface IssuerSelectDetail {
  readonly issuerId?: string
  readonly cohort?: SaasCohortFilter
  readonly era?: SaasEraFilter
  readonly segment?: SaasSegmentFilter
  readonly exPltr?: boolean
}

export interface SaturationSelectDetail {
  readonly dim?: string
  readonly regime?: string
  readonly metric?: string
  readonly cesAlpha?: number
  readonly cesSigma?: number
  readonly cesRatio?: number
  readonly entryCostRatio?: number
  readonly eta?: number
  readonly zeroClick?: number
}

export interface ArchetypeSelectDetail {
  readonly archetypeId?: string
  readonly profile?: SaasProfileId
  readonly weights?: readonly [number, number, number, number]
}

export const dispatchSaasSectionChange = (section: SaasSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SaasSection>(SAAS_SECTION_EVENT, { detail: section }))
}

export const dispatchSaasIssuerSelect = (detail: IssuerSelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<IssuerSelectDetail>(SAAS_ISSUER_EVENT, { detail }))
}

export const dispatchSaasSaturationSelect = (detail: SaturationSelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SaturationSelectDetail>(SAAS_SATURATION_EVENT, { detail }))
}

export const dispatchSaasArchetypeSelect = (detail: ArchetypeSelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<ArchetypeSelectDetail>(SAAS_ARCHETYPE_EVENT, { detail }))
}
