export const METHODOLOGY_SECTIONS = ['compute', 'corpus', 'qa', 'governance'] as const
export type MethodologySection = (typeof METHODOLOGY_SECTIONS)[number]

export const TURN_GAP_CAPS = ['60', '180', '300'] as const
export type TurnGapCap = (typeof TURN_GAP_CAPS)[number]

export const FREEZE_TAGS = ['phase13_pre_squash_final', 'phase12_initial', 'phase0_to_9_baseline'] as const
export type FreezeTagOption = (typeof FREEZE_TAGS)[number]

export const COMPUTE_HERO_MODES = ['hours', 'tokens', 'quota', 'tickdist'] as const
export type ComputeHeroMode = (typeof COMPUTE_HERO_MODES)[number]

export const CORPUS_HERO_MODES = ['cache', 'domains', 'prisma', 'yield'] as const
export type CorpusHeroMode = (typeof CORPUS_HERO_MODES)[number]

export const QA_HERO_MODES = ['decay', 'inventories', 'checks', 'severity'] as const
export type QaHeroMode = (typeof QA_HERO_MODES)[number]

export const GOV_HERO_MODES = ['decisions', 'concordance', 'velocity', 'commits'] as const
export type GovHeroMode = (typeof GOV_HERO_MODES)[number]

export const METHODOLOGY_TABLE_TABS = ['sessions', 'audits', 'decisions', 'phases'] as const
export type MethodologyTableTab = (typeof METHODOLOGY_TABLE_TABS)[number]

export const METHODOLOGY_SECTION_EVENT = 'methodology:section-change'
export const METHODOLOGY_CAP_EVENT = 'methodology:cap-change'
export const METHODOLOGY_FREEZE_EVENT = 'methodology:freeze-change'

export const SECTION_DEFAULT_TABLE: Readonly<Record<MethodologySection, MethodologyTableTab>> = {
  compute: 'sessions',
  corpus: 'phases',
  qa: 'audits',
  governance: 'decisions'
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

export const dispatchMethodologySection = (section: MethodologySection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<MethodologySection>(METHODOLOGY_SECTION_EVENT, { detail: section }))
}

export const dispatchMethodologyCap = (cap: TurnGapCap): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<TurnGapCap>(METHODOLOGY_CAP_EVENT, { detail: cap }))
}

export const dispatchMethodologyFreeze = (freeze: FreezeTagOption): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<FreezeTagOption>(METHODOLOGY_FREEZE_EVENT, { detail: freeze }))
}
