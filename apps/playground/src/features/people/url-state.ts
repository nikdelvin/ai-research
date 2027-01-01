export const PEOPLE_SECTIONS = ['network', 'dossiers', 'shifts', 'agency'] as const
export type PeopleSection = (typeof PEOPLE_SECTIONS)[number]

export const NET_HERO_MODES = ['force', 'hubs', 'matrix', 'clusters'] as const
export type NetHeroMode = (typeof NET_HERO_MODES)[number]

export const DOS_HERO_MODES = ['cohorts', 'geography', 'degrees', 'openness'] as const
export type DosHeroMode = (typeof DOS_HERO_MODES)[number]

export const SHIFT_HERO_MODES = ['timeline', 'topics', 'cohorts', 'couplings'] as const
export type ShiftHeroMode = (typeof SHIFT_HERO_MODES)[number]

export const AGENCY_HERO_MODES = ['regimes', 'spofs', 'fcf', 'robotics'] as const
export type AgencyHeroMode = (typeof AGENCY_HERO_MODES)[number]

export const GRAPH_LAYOUTS = ['force', 'circular'] as const
export type GraphLayout = (typeof GRAPH_LAYOUTS)[number]

export const NODE_SIZE_MODES = ['betweenness', 'degree'] as const
export type NodeSizeMode = (typeof NODE_SIZE_MODES)[number]

export const PEOPLE_TABLE_TABS = ['figures', 'edges', 'shifts', 'cases'] as const
export type PeopleTableTab = (typeof PEOPLE_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type PeopleSortDir = (typeof SORT_DIRS)[number]

export const STRATUM_FILTERS = ['all', 'academic', 'commercial', 'china'] as const
export type StratumFilter = (typeof STRATUM_FILTERS)[number]

export const PEOPLE_SECTION_EVENT = 'people:section-change'
export const PEOPLE_FIGURE_EVENT = 'people:figure-select'

export const SECTION_DEFAULT_TABLE: Readonly<Record<PeopleSection, PeopleTableTab>> = {
  network: 'edges',
  dossiers: 'figures',
  shifts: 'shifts',
  agency: 'cases'
}

export const SECTION_TABLE_TABS: Readonly<Record<PeopleSection, readonly PeopleTableTab[]>> = {
  network: ['edges', 'figures', 'shifts', 'cases'],
  dossiers: ['figures', 'edges', 'shifts', 'cases'],
  shifts: ['shifts', 'figures', 'edges', 'cases'],
  agency: ['cases', 'figures', 'edges', 'shifts']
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

export const dispatchPeopleSectionChange = (section: PeopleSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<PeopleSection>(PEOPLE_SECTION_EVENT, { detail: section }))
}

export const dispatchPeopleFigureSelect = (figureId: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(PEOPLE_FIGURE_EVENT, { detail: figureId }))
}
