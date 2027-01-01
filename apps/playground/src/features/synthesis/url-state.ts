export const SYNTHESIS_SECTIONS = ['loops', 'bayesian', 'findings', 'rings'] as const
export type SynthesisSection = (typeof SYNTHESIS_SECTIONS)[number]

export const LOOP_HERO_MODES = ['graph', 'matrix', 'polarity', 'sankey'] as const
export type LoopHeroMode = (typeof LOOP_HERO_MODES)[number]

export const BAYES_HERO_MODES = ['posteriors', 'sensitivity', 'bf', 'jackknife'] as const
export type BayesHeroMode = (typeof BAYES_HERO_MODES)[number]

export const FIND_HERO_MODES = ['phase', 'kind_tier', 'regime_diag', 'coverage'] as const
export type FindHeroMode = (typeof FIND_HERO_MODES)[number]

export const RING_HERO_MODES = ['roles', 'blockers', 'forecasts', 'provenance'] as const
export type RingHeroMode = (typeof RING_HERO_MODES)[number]

export const SYNTHESIS_PRIOR_TRACKS = ['uniform_all_10', 'prereg_2030_post_p432', 'prereg_2040_post_p432'] as const
export type SynthesisPriorTrack = (typeof SYNTHESIS_PRIOR_TRACKS)[number]

export const SYNTHESIS_TABLE_TABS = ['findings', 'mechanisms', 'blockers', 'forecasts'] as const
export type SynthesisTableTab = (typeof SYNTHESIS_TABLE_TABS)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type SynthesisSortDir = (typeof SORT_DIRS)[number]

export const SYNTHESIS_SECTION_EVENT = 'synthesis:section-change'
export const SYNTHESIS_MECHANISM_EVENT = 'synthesis:mechanism-select'
export const SYNTHESIS_FINDING_EVENT = 'synthesis:finding-select'
export const SYNTHESIS_RING_EVENT = 'synthesis:ring-select'
export const SYNTHESIS_BAYES_EVENT = 'synthesis:bayes-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<SynthesisSection, SynthesisTableTab>> = {
  loops: 'mechanisms',
  bayesian: 'forecasts',
  findings: 'findings',
  rings: 'blockers'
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

export type MechanismOverrideMode = 'active' | 'damped' | 'reversed' | 'disabled'

export interface SynthesisBayesEventDetail {
  readonly prior?: SynthesisPriorTrack
  readonly tau?: number
  readonly modes?: Readonly<Record<string, MechanismOverrideMode>>
}

export const dispatchSynthesisSectionChange = (section: SynthesisSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SynthesisSection>(SYNTHESIS_SECTION_EVENT, { detail: section }))
}

export const dispatchSynthesisMechanismSelect = (mechanismId: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(SYNTHESIS_MECHANISM_EVENT, { detail: mechanismId }))
}

export const dispatchSynthesisFindingSelect = (findingId: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(SYNTHESIS_FINDING_EVENT, { detail: findingId }))
}

export const dispatchSynthesisRingSelect = (ring: string): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<string>(SYNTHESIS_RING_EVENT, { detail: ring }))
}

export const dispatchSynthesisBayesChange = (detail: SynthesisBayesEventDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SynthesisBayesEventDetail>(SYNTHESIS_BAYES_EVENT, { detail }))
}
