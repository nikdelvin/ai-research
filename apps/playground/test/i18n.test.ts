import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { GuidePayload } from '../src/data/builders/guide.ts'
import { GENERATED_DATA_DIR } from '../src/data/builders/shared.ts'
import { buildGuideTemplateVars } from '../src/features/guide/guide-vars.ts'
import { ADAPTIVE_DROPDOWN_THRESHOLD, type LocaleDefinition, SUPPORTED_LOCALES } from '../src/i18n/locales.ts'
import {
  getHreflangAlternates,
  getLocaleStaticPaths,
  getLocaleSwitchItems,
  interpolate,
  isRouteLocalized,
  localizeHref,
  parseInlineTokens
} from '../src/i18n/runtime.ts'
import { validateAllLocales, validateLocalePair } from '../src/i18n/validate.ts'

describe('apps/playground N-locale JSON i18n engine', () => {
  test('SUPPORTED_LOCALES, static paths, localizeHref & hreflang work generically', () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(['en', 'ru'])
    expect(isRouteLocalized('/guide', 'en')).toBe(true)
    expect(isRouteLocalized('/guide', 'ru')).toBe(true)
    expect(isRouteLocalized('/lens/01-progress', 'ru')).toBe(false)
    expect(localizeHref('/guide', 'en')).toBe('/guide')
    expect(localizeHref('/guide', 'ru')).toBe('/ru/guide')
    expect(localizeHref('/', 'ru')).toBe('/ru')

    expect(getLocaleStaticPaths('/guide')).toEqual([
      { params: { locale: undefined }, props: { locale: 'en' } },
      { params: { locale: 'ru' }, props: { locale: 'ru' } }
    ])

    expect(getHreflangAlternates('/guide')).toEqual([
      { hreflang: 'en', href: '/guide' },
      { hreflang: 'ru', href: '/ru/guide' },
      { hreflang: 'x-default', href: '/guide' }
    ])
    expect(getHreflangAlternates('/lens/06-macro')).toEqual([
      { hreflang: 'en', href: '/lens/06-macro' },
      { hreflang: 'x-default', href: '/lens/06-macro' }
    ])
  })

  test('getLocaleSwitchItems scales cleanly from inline pills (<=3) to dropdown (4+)', () => {
    expect(ADAPTIVE_DROPDOWN_THRESHOLD).toBe(4)

    const twoItems = getLocaleSwitchItems('/lens/06-macro')
    expect(twoItems.length).toBeLessThan(ADAPTIVE_DROPDOWN_THRESHOLD)
    expect(twoItems.find((i) => i.code === 'ru')?.href).toBe('/ru/guide')
    expect(twoItems.find((i) => i.code === 'ru')?.isFallback).toBe(true)

    const fourLocales: readonly LocaleDefinition[] = [
      ...SUPPORTED_LOCALES,
      {
        code: 'es',
        bcp47: 'es-ES',
        label: 'ES',
        nativeName: 'Español',
        englishName: 'Spanish',
        dir: 'ltr',
        fallbackRoute: '/guide',
        readyRoutes: ['/guide']
      },
      {
        code: 'zh',
        bcp47: 'zh-CN',
        label: 'ZH',
        nativeName: '中文',
        englishName: 'Chinese',
        dir: 'ltr',
        fallbackRoute: '/guide',
        readyRoutes: ['/guide']
      }
    ]
    const fourItems = getLocaleSwitchItems('/es/guide', undefined, fourLocales)
    expect(fourItems.length).toBeGreaterThanOrEqual(ADAPTIVE_DROPDOWN_THRESHOLD)
    expect(fourItems.find((i) => i.code === 'es')?.isActive).toBe(true)
    expect(fourItems.find((i) => i.code === 'zh')?.href).toBe('/zh/guide')
    expect(fourItems.find((i) => i.code === 'en')?.href).toBe('/guide')
  })

  test('interpolate throws on missing variables and parseInlineTokens produces safe typed AST', () => {
    expect(interpolate('Hello {{name}}: {{count}}×', { name: 'AI', count: 866 })).toBe('Hello AI: 866×')
    expect(() => interpolate('Missing {{unknownVar}}', {})).toThrow('unknownVar')

    const tokens = parseInlineTokens(
      'Read **bold**, *em*, `code`, [kbd:⌘K], [src:src-a|A], [lens:Lens 01|/lens/01-progress?view=eci|Title], [link:Home|/].'
    )
    expect(tokens.some((t) => t.kind === 'strong' && t.value === 'bold')).toBe(true)
    expect(tokens.some((t) => t.kind === 'em' && t.value === 'em')).toBe(true)
    expect(tokens.some((t) => t.kind === 'code' && t.value === 'code')).toBe(true)
    expect(tokens.some((t) => t.kind === 'kbd' && t.value === '⌘K')).toBe(true)
    expect(tokens.some((t) => t.kind === 'src' && t.sourceId === 'src-a' && t.label === 'A')).toBe(true)
    expect(tokens.some((t) => t.kind === 'lens' && t.href === '/lens/01-progress?view=eci')).toBe(true)
    expect(tokens.some((t) => t.kind === 'link' && t.href === '/')).toBe(true)
  })

  test('validateAllLocales passes with 0 errors across en and ru packs', () => {
    const guide = JSON.parse(readFileSync(join(GENERATED_DATA_DIR, 'guide.json'), 'utf-8')) as GuidePayload
    const knownVars = new Set(Object.keys(buildGuideTemplateVars(guide)))
    const res = validateAllLocales(knownVars)
    expect(res.errors).toEqual([])
    expect(res.keysChecked).toBeGreaterThan(200)
    expect(res.varsChecked).toBeGreaterThan(50)
    expect(res.citationsChecked).toBeGreaterThan(20)
  })

  test('validateLocalePair catches missing key, placeholder drift, dropped citation, raw HTML & PII', () => {
    const base = {
      a: 'Value {{x}} [src:src-test|T]',
      b: 'Nested'
    }
    const broken = {
      a: 'Value <b>oops</b>'
    }
    const res = validateLocalePair(base, broken, 'xx/test.json', new Set(['x']))
    expect(res.errors.some((e) => e.includes('missing key'))).toBe(true)
    expect(res.errors.some((e) => e.includes('placeholder mismatch'))).toBe(true)
    expect(res.errors.some((e) => e.includes('[src:] mismatch'))).toBe(true)
    expect(res.errors.some((e) => e.includes('raw HTML'))).toBe(true)

    const sampleEmail = `${'test'}@${'example.com'}`
    const pii = validateLocalePair({ m: 'ok' }, { m: `contact ${sampleEmail}` }, 'xx/pii.json')
    expect(pii.errors.some((e) => e.includes('email address'))).toBe(true)
  })
})
