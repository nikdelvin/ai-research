export const SOFTWARE_SECTIONS = ['supply', 'survival', 'monetization', 'ownership'] as const
export type SoftwareSection = (typeof SOFTWARE_SECTIONS)[number]

export const SUP_HERO_MODES = ['timeline', 'deltas', 'layers', 'truncation'] as const
export type SupHeroMode = (typeof SUP_HERO_MODES)[number]

export const SURV_HERO_MODES = ['segment', 'epoch', 'ownership', 'competing'] as const
export type SurvHeroMode = (typeof SURV_HERO_MODES)[number]

export const MON_HERO_MODES = ['sankey', 'mantel', 'switchage', 'segments'] as const
export type MonHeroMode = (typeof MON_HERO_MODES)[number]

export const OWN_HERO_MODES = ['ratchet', 'epochshare', 'policy', 'asymmetry'] as const
export type OwnHeroMode = (typeof OWN_HERO_MODES)[number]

export const SOFTWARE_TABLE_TABS = ['cohort', 'supply', 'revocations', 'milestones'] as const
export type SoftwareTableTab = (typeof SOFTWARE_TABLE_TABS)[number]

export const PSI_VALUES = ['1', '2', '5', '10'] as const
export type PsiParam = (typeof PSI_VALUES)[number]

export const MB_MODES = ['dated98', 'midpoint100'] as const
export type MbMode = (typeof MB_MODES)[number]

export const SORT_DIRS = ['desc', 'asc'] as const
export type SoftwareSortDir = (typeof SORT_DIRS)[number]

export const SOFTWARE_SECTION_EVENT = 'software:section-change'
export const SOFTWARE_SUPPLY_EVENT = 'software:supply-select'
export const SOFTWARE_PRODUCT_EVENT = 'software:product-select'
export const SOFTWARE_EVENT_SELECT = 'software:event-select'

export const SECTION_DEFAULT_TABLE: Readonly<Record<SoftwareSection, SoftwareTableTab>> = {
  supply: 'supply',
  survival: 'cohort',
  monetization: 'cohort',
  ownership: 'revocations'
}

export const SECTION_TABLE_TABS: Readonly<Record<SoftwareSection, readonly SoftwareTableTab[]>> = {
  supply: ['supply', 'cohort', 'revocations', 'milestones'],
  survival: ['cohort', 'supply', 'revocations', 'milestones'],
  monetization: ['cohort', 'revocations', 'supply', 'milestones'],
  ownership: ['revocations', 'milestones', 'cohort', 'supply']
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

export interface SupplySelectDetail {
  readonly layer?: string
  readonly registry?: string
  readonly metric?: string
}

export interface ProductSelectDetail {
  readonly productId?: string
  readonly segment?: string
  readonly epoch?: string
  readonly initRegime?: string
  readonly revocability?: string
  readonly lifecycle?: string
}

export interface EventSelectDetail {
  readonly eventId?: string
  readonly jurisdiction?: string
  readonly regime?: string
}

export const dispatchSoftwareSectionChange = (section: SoftwareSection): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SoftwareSection>(SOFTWARE_SECTION_EVENT, { detail: section }))
}

export const dispatchSoftwareSupplySelect = (detail: SupplySelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<SupplySelectDetail>(SOFTWARE_SUPPLY_EVENT, { detail }))
}

export const dispatchSoftwareProductSelect = (detail: ProductSelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<ProductSelectDetail>(SOFTWARE_PRODUCT_EVENT, { detail }))
}

export const dispatchSoftwareEventSelect = (detail: EventSelectDetail): void => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<EventSelectDetail>(SOFTWARE_EVENT_SELECT, { detail }))
}
