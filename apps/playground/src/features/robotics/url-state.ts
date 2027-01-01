export const ROBOTICS_SECTIONS = ['scaling', 'vla', 'tco', 'dualfront'] as const
export type RoboticsSection = (typeof ROBOTICS_SECTIONS)[number]

export const SCALE_HERO_MODES = ['ifr', 'humanoids', 'optimus', 'amazon'] as const
export type ScaleHeroMode = (typeof SCALE_HERO_MODES)[number]

export const VLA_HERO_MODES = ['freq', 'data', 'openness'] as const
export type VlaHeroMode = (typeof VLA_HERO_MODES)[number]

export const TCO_HERO_MODES = ['scurves', 'regional', 'sensitivity', 'supply'] as const
export type TcoHeroMode = (typeof TCO_HERO_MODES)[number]

export const DUAL_HERO_MODES = ['u3', 'demographics', 'fiscal', 'forecasts'] as const
export type DualHeroMode = (typeof DUAL_HERO_MODES)[number]

export const SCENARIO_KEYS = ['S1', 'S2', 'S3'] as const
export type ScenarioKey = (typeof SCENARIO_KEYS)[number]

export const SPOF_CAP_MODES = ['capped', 'unconstrained'] as const
export type SpofCapMode = (typeof SPOF_CAP_MODES)[number]

export const ROBOTICS_TABLE_TABS = [
  'platforms',
  'deployments',
  'claims',
  'models',
  'occupations',
  'labor',
  'studies',
  'forecasts'
] as const
export type RoboticsTableTab = (typeof ROBOTICS_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type RoboticsSortDir = (typeof SORT_DIRS)[number]

export const ROBOTICS_SECTION_EVENT = 'robotics:section-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<RoboticsSection, RoboticsTableTab>> = {
  scaling: 'platforms',
  vla: 'models',
  tco: 'occupations',
  dualfront: 'studies'
}

export const SECTION_TABLE_TABS: Readonly<Record<RoboticsSection, readonly RoboticsTableTab[]>> = {
  scaling: ['platforms', 'deployments', 'claims'],
  vla: ['models'],
  tco: ['occupations'],
  dualfront: ['labor', 'studies', 'forecasts']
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

export const dispatchRoboticsSectionChange = (section: RoboticsSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<RoboticsSection>(ROBOTICS_SECTION_EVENT, { detail: section }))
}
