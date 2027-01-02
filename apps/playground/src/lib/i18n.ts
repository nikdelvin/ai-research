import { type LocaleCode, SUPPORTED_LOCALES } from '../i18n/locales.ts'

export type Locale = LocaleCode

/**
 * Compatibility set derived dynamically from `SUPPORTED_LOCALES`.
 * Non-default locales define their live unprefixed routes via `readyRoutes`.
 */
export const LOCALIZED_ROUTES: ReadonlySet<string> = new Set(
  SUPPORTED_LOCALES.filter((loc) => loc.code !== 'en').flatMap((loc) =>
    (loc.readyRoutes as readonly string[]).filter((route) => route !== '*')
  )
)

export const RU_FALLBACK_HREF = '/ru/guide'
export const RU_FALLBACK_TOOLTIP = 'Russian version currently available for Executive Guide — opens /ru/guide'
export const RU_SWITCH_TOOLTIP = 'Переключить на русский'

export {
  detectLocale,
  getHreflangAlternates,
  getLocaleStaticPaths,
  getLocaleSwitchItems,
  getLocaleSwitchTargets,
  type HreflangAlternate,
  type InlineToken,
  interpolate,
  isRouteLocalized,
  type LocaleStaticPath,
  type LocaleSwitchItem,
  type LocaleSwitchTargets,
  localizeHref,
  normalizeRoutePath,
  parseInlineTokens,
  stripBasePath,
  stripLocalePrefix
} from '../i18n/runtime.ts'
