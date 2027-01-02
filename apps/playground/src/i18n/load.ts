import enChrome from './locales/en/chrome.json'
import enGuide from './locales/en/guide.json'
import ruChrome from './locales/ru/chrome.json'
import ruGuide from './locales/ru/guide.json'
import { DEFAULT_LOCALE, type LocaleCode } from './locales.ts'
import type { LocaleTooltipTemplates } from './runtime.ts'
import type { ChromeMessages, GuideMessages } from './types.ts'

const CHROME_BUNDLES: Readonly<Record<LocaleCode, ChromeMessages>> = {
  en: enChrome as unknown as ChromeMessages,
  ru: ruChrome as unknown as ChromeMessages
}

const GUIDE_BUNDLES: Readonly<Record<LocaleCode, GuideMessages>> = {
  en: enGuide as unknown as GuideMessages,
  ru: ruGuide as unknown as GuideMessages
}

export const getChromeMessages = (locale: string): ChromeMessages =>
  CHROME_BUNDLES[locale as LocaleCode] ?? CHROME_BUNDLES[DEFAULT_LOCALE]

export const getGuideMessages = (locale: string): GuideMessages =>
  GUIDE_BUNDLES[locale as LocaleCode] ?? GUIDE_BUNDLES[DEFAULT_LOCALE]

export const getAllLocaleTooltipTemplates = (): Readonly<Record<string, LocaleTooltipTemplates>> =>
  Object.fromEntries(
    Object.entries(CHROME_BUNDLES).map(([code, bundle]) => [
      code,
      {
        switchTo: bundle.topbar.switchTo,
        fallbackTooltip: bundle.topbar.fallbackTooltip
      }
    ])
  )
