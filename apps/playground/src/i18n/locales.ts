export const DEFAULT_LOCALE = 'en' as const
export const ADAPTIVE_DROPDOWN_THRESHOLD = 4

export interface LocaleDefinition {
  readonly code: string
  readonly bcp47: string
  readonly label: string
  readonly nativeName: string
  readonly englishName: string
  readonly dir: 'ltr' | 'rtl'
  readonly fallbackRoute: string
  readonly readyRoutes: readonly string[]
}

/**
 * Single source of truth for registered observatory locales.
 * To add a new language (e.g. 'es', 'zh', 'de'), scaffold `src/i18n/locales/<code>/`
 * with `bun run playground:i18n:new <code>`, translate JSON files, and append one entry here.
 */
export const SUPPORTED_LOCALES = [
  {
    code: 'en',
    bcp47: 'en-US',
    label: 'EN',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    fallbackRoute: '/',
    readyRoutes: ['*']
  },
  {
    code: 'ru',
    bcp47: 'ru-RU',
    label: 'RU',
    nativeName: 'Русский',
    englishName: 'Russian',
    dir: 'ltr',
    fallbackRoute: '/guide',
    readyRoutes: ['/guide']
  }
] as const satisfies readonly LocaleDefinition[]

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code']

export const SUPPORTED_LOCALE_CODES: readonly LocaleCode[] = SUPPORTED_LOCALES.map((loc) => loc.code)

export const getLocaleDefinition = (code: string): LocaleDefinition => {
  const found = SUPPORTED_LOCALES.find((loc) => loc.code === code)
  return found ?? SUPPORTED_LOCALES[0]
}
