export const TRAJ_SECTIONS = ['blockers', 'security', 'audits', 'forecasts'] as const
export type TrajSection = (typeof TRAJ_SECTIONS)[number]

export const BLK_HERO_MODES = ['severity', 'regimes', 'horizons'] as const
export type BlkHeroMode = (typeof BLK_HERO_MODES)[number]

export const SEC_HERO_MODES = ['matrix', 'incidents', 'models'] as const
export type SecHeroMode = (typeof SEC_HERO_MODES)[number]

export const AUD_HERO_MODES = ['deltahype', 'filedrawer', 'holdout', 'chasm'] as const
export type AudHeroMode = (typeof AUD_HERO_MODES)[number]

export const FC_HERO_MODES = ['brier', 'murphy', 'divergence', 'domains'] as const
export type FcHeroMode = (typeof FC_HERO_MODES)[number]

export const SEC_PILLAR_FILTERS = [
  'all',
  'p1_cyber',
  'p2_agentic',
  'p3_weights',
  'p4_cbrn',
  'p5_alignment',
  'p6_identity_mil'
] as const
export type SecPillarFilter = (typeof SEC_PILLAR_FILTERS)[number]

export const CLAIM_COHORTS = ['all', 'frontier39', 'robotics9'] as const
export type ClaimCohort = (typeof CLAIM_COHORTS)[number]

export const TRAJ_TABLE_TABS = ['blockers', 'security', 'claims', 'rcts', 'forecasts'] as const
export type TrajTableTab = (typeof TRAJ_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type TrajSortDir = (typeof SORT_DIRS)[number]

export const TRAJ_SECTION_EVENT = 'trajectories:section-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<TrajSection, TrajTableTab>> = {
  blockers: 'blockers',
  security: 'security',
  audits: 'claims',
  forecasts: 'forecasts'
}

export const SECTION_TABLE_TABS: Readonly<Record<TrajSection, readonly TrajTableTab[]>> = {
  blockers: ['blockers'],
  security: ['security'],
  audits: ['claims', 'rcts'],
  forecasts: ['forecasts']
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

export const dispatchTrajectoriesSectionChange = (section: TrajSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<TrajSection>(TRAJ_SECTION_EVENT, { detail: section }))
}
