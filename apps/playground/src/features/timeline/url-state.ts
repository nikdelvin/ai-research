export const TIMELINE_WINDOWS = ['modern', 'all'] as const
export type TimelineWindowMode = (typeof TIMELINE_WINDOWS)[number]

export const TIMELINE_METRICS = ['count', 'citations', 'sha'] as const
export type TimelineMetricMode = (typeof TIMELINE_METRICS)[number]

export const MIX_VIEWS = ['kinds', 'rings', 'domains'] as const
export type TimelineMixView = (typeof MIX_VIEWS)[number]

export const PROV_VIEWS = ['storage', 'licenses', 'cited'] as const
export type TimelineProvView = (typeof PROV_VIEWS)[number]

export const READER_TABS = ['milestones', 'sources', 'policy', 'providers'] as const
export type TimelineReaderTab = (typeof READER_TABS)[number]

export const ENTITY_FILTERS = ['all', 'model', 'field', 'figure', 'blocker', 'milestone', 'finding'] as const
export type TimelineEntityFilter = (typeof ENTITY_FILTERS)[number]

export const SHA_FILTERS = ['all', 'verified', 'null', 'wayback', 'open_card'] as const
export type TimelineShaFilter = (typeof SHA_FILTERS)[number]

export const SORT_MODES = ['date_desc', 'date_asc', 'citations_desc', 'refs_desc'] as const
export type TimelineSortMode = (typeof SORT_MODES)[number]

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
