import { normalizeBasePath } from '../lib/base-path.ts'
import {
  DEFAULT_LOCALE,
  getLocaleDefinition,
  type LocaleCode,
  type LocaleDefinition,
  SUPPORTED_LOCALES
} from './locales.ts'

export const normalizeRoutePath = (path: string): string => {
  const withoutQuery = path.split(/[?#]/)[0] ?? '/'
  const prefixed = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`
  if (prefixed === '/') return '/'
  const trimmed = prefixed.replace(/\/+$/, '')
  return trimmed.length === 0 ? '/' : trimmed
}

export const stripBasePath = (
  pathname: string,
  basePath: string = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL
    : (process.env.ASTRO_BASE ?? '/')
): string => {
  const base = normalizeBasePath(basePath)
  const clean = normalizeRoutePath(pathname)
  if (base === '/') return clean
  if (clean === base) return '/'
  if (clean.startsWith(`${base}/`)) {
    return normalizeRoutePath(clean.slice(base.length))
  }
  return clean
}

export const detectLocale = (
  routePath: string,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): LocaleCode => {
  const clean = normalizeRoutePath(routePath)
  for (const loc of locales) {
    if (loc.code === DEFAULT_LOCALE) continue
    if (clean === `/${loc.code}` || clean.startsWith(`/${loc.code}/`)) {
      return loc.code as LocaleCode
    }
  }
  return DEFAULT_LOCALE
}

export const stripLocalePrefix = (
  routePath: string,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): string => {
  const clean = normalizeRoutePath(routePath)
  for (const loc of locales) {
    if (loc.code === DEFAULT_LOCALE) continue
    if (clean === `/${loc.code}`) return '/'
    if (clean.startsWith(`/${loc.code}/`)) {
      return normalizeRoutePath(clean.slice(`/${loc.code}`.length))
    }
  }
  return clean
}

export const localizeHref = (enPath: string, localeCode: string): string => {
  const clean = normalizeRoutePath(enPath)
  if (localeCode === DEFAULT_LOCALE) return clean
  return clean === '/' ? `/${localeCode}` : `/${localeCode}${clean}`
}

export const isRouteLocalized = (
  enPath: string,
  localeCode: string,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): boolean => {
  const clean = normalizeRoutePath(enPath)
  const loc = locales.find((l) => l.code === localeCode)
  if (!loc) return false
  if (loc.readyRoutes.includes('*')) return true
  return loc.readyRoutes.includes(clean)
}

export interface LocaleStaticPath {
  readonly params: { readonly locale: string | undefined }
  readonly props: { readonly locale: LocaleCode }
}

/**
 * Generates Astro `[...locale]` static paths for every registered locale
 * where `enPath` is marked ready (`default` English renders unprefixed).
 */
export const getLocaleStaticPaths = (
  enPath: string,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): LocaleStaticPath[] => {
  const clean = normalizeRoutePath(enPath)
  return locales
    .filter((loc) => isRouteLocalized(clean, loc.code, locales))
    .map((loc) => ({
      params: { locale: loc.code === DEFAULT_LOCALE ? undefined : loc.code },
      props: { locale: loc.code as LocaleCode }
    }))
}

export interface LocaleSwitchItem {
  readonly code: string
  readonly label: string
  readonly nativeName: string
  readonly href: string
  readonly isActive: boolean
  readonly isFallback: boolean
  readonly tooltip: string
}

export interface LocaleTooltipTemplates {
  readonly switchTo: string
  readonly fallbackTooltip: string
}

export const interpolate = (template: string, vars: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_match, key: string) => {
    const val = vars[key]
    if (val === undefined) {
      throw new Error(`Missing i18n template variable "{{${key}}}" in: ${template.slice(0, 120)}`)
    }
    return String(val)
  })

export const getLocaleSwitchItems = (
  routePath: string,
  tooltipsByLocale?: Readonly<Record<string, LocaleTooltipTemplates>>,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): LocaleSwitchItem[] => {
  const clean = normalizeRoutePath(routePath)
  const activeCode = detectLocale(clean, locales)
  const enPath = stripLocalePrefix(clean, locales)

  return locales.map((loc) => {
    const localized = isRouteLocalized(enPath, loc.code, locales)
    const href = localized ? localizeHref(enPath, loc.code) : localizeHref(loc.fallbackRoute, loc.code)
    const templates = tooltipsByLocale?.[loc.code] ?? tooltipsByLocale?.[DEFAULT_LOCALE]
    const tooltip = localized
      ? templates
        ? interpolate(templates.switchTo, { nativeName: loc.nativeName })
        : `Switch to ${loc.nativeName}`
      : templates
        ? interpolate(templates.fallbackTooltip, {
            englishName: loc.englishName,
            fallbackHref: href
          })
        : `${loc.englishName} version opens ${href}`

    return {
      code: loc.code,
      label: loc.label,
      nativeName: loc.nativeName,
      href,
      isActive: loc.code === activeCode,
      isFallback: !localized,
      tooltip
    }
  })
}

export interface HreflangAlternate {
  readonly hreflang: string
  readonly href: string
}

export const getHreflangAlternates = (
  routePath: string,
  locales: readonly LocaleDefinition[] = SUPPORTED_LOCALES
): HreflangAlternate[] => {
  const clean = normalizeRoutePath(routePath)
  const enPath = stripLocalePrefix(clean, locales)
  const alternates: HreflangAlternate[] = locales
    .filter((loc) => isRouteLocalized(enPath, loc.code, locales))
    .map((loc) => ({
      hreflang: loc.code,
      href: localizeHref(enPath, loc.code)
    }))
  alternates.push({ hreflang: 'x-default', href: enPath })
  return alternates
}

export interface LocaleSwitchTargets {
  readonly locale: LocaleCode
  readonly enHref: string
  readonly ruHref: string
  readonly ruIsFallback: boolean
}

export const getLocaleSwitchTargets = (routePath: string): LocaleSwitchTargets => {
  const items = getLocaleSwitchItems(routePath)
  const en = items.find((i) => i.code === 'en')
  const ru = items.find((i) => i.code === 'ru')
  return {
    locale: detectLocale(routePath),
    enHref: en?.href ?? '/',
    ruHref: ru?.href ?? getLocaleDefinition('ru').fallbackRoute,
    ruIsFallback: ru?.isFallback ?? true
  }
}

export type InlineToken =
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'strong'; readonly value: string }
  | { readonly kind: 'em'; readonly value: string }
  | { readonly kind: 'code'; readonly value: string }
  | { readonly kind: 'kbd'; readonly value: string }
  | { readonly kind: 'src'; readonly sourceId: string; readonly label: string }
  | { readonly kind: 'lens'; readonly label: string; readonly href: string; readonly title: string }
  | { readonly kind: 'link'; readonly label: string; readonly href: string }

const INLINE_TOKEN_RE =
  /(\[src:([^\]|]+)(?:\|([^\]]+))?\]|\[lens:([^\]|]+)\|([^\]|]+)(?:\|([^\]]+))?\]|\[link:([^\]|]+)\|([^\]]+)\]|\[kbd:([^\]]+)\]|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g

/**
 * Deterministic safe inline markup tokenizer — zero raw HTML / zero `set:html`.
 */
export const parseInlineTokens = (input: string): InlineToken[] => {
  const tokens: InlineToken[] = []
  let lastIndex = 0
  INLINE_TOKEN_RE.lastIndex = 0

  for (let match = INLINE_TOKEN_RE.exec(input); match !== null; match = INLINE_TOKEN_RE.exec(input)) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: input.slice(lastIndex, match.index) })
    }

    if (match[2] !== undefined) {
      const sourceId = match[2].trim()
      const label = (match[3] ?? sourceId).trim()
      tokens.push({ kind: 'src', sourceId, label })
    } else if (match[4] !== undefined && match[5] !== undefined) {
      tokens.push({
        kind: 'lens',
        label: match[4].trim(),
        href: match[5].trim(),
        title: (match[6] ?? match[4]).trim()
      })
    } else if (match[7] !== undefined && match[8] !== undefined) {
      tokens.push({ kind: 'link', label: match[7].trim(), href: match[8].trim() })
    } else if (match[9] !== undefined) {
      tokens.push({ kind: 'kbd', value: match[9] })
    } else if (match[10] !== undefined) {
      tokens.push({ kind: 'strong', value: match[10] })
    } else if (match[11] !== undefined) {
      tokens.push({ kind: 'code', value: match[11] })
    } else if (match[12] !== undefined) {
      tokens.push({ kind: 'em', value: match[12] })
    }

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', value: input.slice(lastIndex) })
  }
  return tokens
}

export const extractTemplateVars = (text: string): string[] => {
  const vars = new Set<string>()
  for (const match of text.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)) {
    if (match[1]) vars.add(match[1])
  }
  return [...vars].sort()
}

export const extractTokenRefs = (
  text: string
): { readonly sources: string[]; readonly lensHrefs: string[]; readonly links: string[] } => {
  const sources = new Set<string>()
  const lensHrefs = new Set<string>()
  const links = new Set<string>()
  for (const tok of parseInlineTokens(text)) {
    if (tok.kind === 'src') sources.add(tok.sourceId)
    if (tok.kind === 'lens') lensHrefs.add(tok.href)
    if (tok.kind === 'link') links.add(tok.href)
  }
  return {
    sources: [...sources].sort(),
    lensHrefs: [...lensHrefs].sort(),
    links: [...links].sort()
  }
}
