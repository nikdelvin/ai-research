export const HERO_MODES = ['waves', 'envelope', 'books'] as const
export type CorporaHeroMode = (typeof HERO_MODES)[number]

export const QUAD_X_MODES = ['wave1', 'wave1_rlvr', 'dcri'] as const
export type CorporaQuadXMode = (typeof QUAD_X_MODES)[number]

export const QUAD_Y_MODES = ['evals', 'benchmarks', 'saturated', 'frontier'] as const
export type CorporaQuadYMode = (typeof QUAD_Y_MODES)[number]

export const SLOP_VIEWS = ['cc', 'bots', 'qa', 'graying'] as const
export type CorporaSlopView = (typeof SLOP_VIEWS)[number]

export const GOV_VIEWS = ['cliff', 'moat', 'deals'] as const
export type CorporaGovView = (typeof GOV_VIEWS)[number]

export const EXPLORER_TABS = ['fields', 'usage', 'litigation', 'core', 'scolary'] as const
export type CorporaExplorerTab = (typeof EXPLORER_TABS)[number]

export const CORE_MODES = ['countries', 'top150'] as const
export type CorporaCoreMode = (typeof CORE_MODES)[number]

export const USAGE_TIERS = ['all', 'E1', 'E2', 'E3', 'E4'] as const
export type CorporaUsageTierFilter = (typeof USAGE_TIERS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type CorporaSortDir = (typeof SORT_DIRS)[number]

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

export const clearUrlParams = (keys: readonly string[]): void => {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  for (const key of keys) {
    url.searchParams.delete(key)
  }
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}
