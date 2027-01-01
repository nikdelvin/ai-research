export const MACRO_SECTIONS = ['infra', 'capital', 'geopolitics'] as const
export type MacroSection = (typeof MACRO_SECTIONS)[number]

export const INFRA_HERO_MODES = ['dag', 'chips', 'shocks'] as const
export type InfraHeroMode = (typeof INFRA_HERO_MODES)[number]

export const CAP_HERO_MODES = ['leverage', 'circular', 'bubbles'] as const
export type CapHeroMode = (typeof CAP_HERO_MODES)[number]

export const GEO_HERO_MODES = ['collision', 'china', 'waves'] as const
export type GeoHeroMode = (typeof GEO_HERO_MODES)[number]

export const GRID_VIEWS = ['dcs', 'queues', 'load', 'prices'] as const
export type GridView = (typeof GRID_VIEWS)[number]

export const CAP_VIEWS = ['gpu', 'nvda', 'patience', 'credit', 'sbc', 'demand'] as const
export type CapView = (typeof CAP_VIEWS)[number]

export const GEO_VIEWS = ['debt', 'defense', 'china', 'meta'] as const
export type GeoView = (typeof GEO_VIEWS)[number]

export const MACRO_TABLE_TABS = [
  'dcs',
  'spofs',
  'zoning',
  'geo_disasters',
  'deals',
  'issuers',
  'sbc_antitrust',
  'demand',
  'sovereigns',
  'china_spofs',
  'export_controls'
] as const
export type MacroTableTab = (typeof MACRO_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type MacroSortDir = (typeof SORT_DIRS)[number]

export const MACRO_SECTION_EVENT = 'macro:section-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<MacroSection, MacroTableTab>> = {
  infra: 'dcs',
  capital: 'deals',
  geopolitics: 'sovereigns'
}

export const SECTION_TABLE_TABS: Readonly<Record<MacroSection, readonly MacroTableTab[]>> = {
  infra: ['dcs', 'spofs', 'zoning', 'geo_disasters'],
  capital: ['deals', 'issuers', 'sbc_antitrust', 'demand'],
  geopolitics: ['sovereigns', 'china_spofs', 'export_controls']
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

export const dispatchMacroSectionChange = (section: MacroSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<MacroSection>(MACRO_SECTION_EVENT, { detail: section }))
}
