import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { GUIDE_CHAPTERS, GUIDE_ENTRY, getAdjacentLenses, LENSES } from '../src/config/lenses.ts'
import { buildGuideData, GUIDE_FINDING_IDS, GUIDE_SOURCE_IDS, type GuidePayload } from '../src/data/builders/guide.ts'
import { buildSearchIndexData } from '../src/data/builders/overview.ts'
import {
  DATA_DIR,
  DIST_VIEWS_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { getGuideMessages } from '../src/i18n/load.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'
import {
  detectLocale,
  getLocaleSwitchTargets,
  LOCALIZED_ROUTES,
  stripBasePath,
  stripLocalePrefix
} from '../src/lib/i18n.ts'

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i

describe('apps/playground /guide & /ru/guide unified N-locale Executive Guide', () => {
  let cachedGuide: GuidePayload | undefined
  const getGuide = (): GuidePayload => {
    if (!cachedGuide) cachedGuide = buildGuideData()
    return cachedGuide
  }

  test('route contract preserves LENSES.length === 15 and registers identical 9 EN/RU chapter IDs', () => {
    const enMsg = getGuideMessages('en')
    const ruMsg = getGuideMessages('ru')

    expect(GUIDE_ENTRY.href).toBe('/guide')
    expect(GUIDE_ENTRY.status).toBe('live')
    expect(LENSES.length).toBe(15)
    expect(GUIDE_CHAPTERS.length).toBe(9)
    expect(enMsg.meta.tocEntries.length).toBe(9)
    expect(ruMsg.meta.tocEntries.length).toBe(9)
    expect(ruMsg.meta.tocEntries.map((c) => c.id)).toEqual(GUIDE_CHAPTERS.map((c) => c.id))
    expect(enMsg.meta.tocEntries.map((c) => c.id)).toEqual(GUIDE_CHAPTERS.map((c) => c.id))
    expect(enMsg.chapters.filter((c) => c.isFlagship).map((c) => c.num)).toEqual(['03', '08'])
    expect(ruMsg.chapters.filter((c) => c.isFlagship).map((c) => c.num)).toEqual(['03', '08'])

    const adjEn = getAdjacentLenses('/guide')
    const adjRu = getAdjacentLenses('/ru/guide')
    expect(adjEn.prev.href).toBe('/')
    expect(adjEn.next.href).toBe('/lens/01-progress')
    expect(adjRu.prev.href).toBe('/')
    expect(adjRu.next.href).toBe('/lens/01-progress')
  })

  test('i18n helper routes localized paths 1:1 and falls back untranslated pages to /ru/guide', () => {
    expect(LOCALIZED_ROUTES.has('/guide')).toBe(true)
    expect(detectLocale('/guide')).toBe('en')
    expect(detectLocale('/ru/guide')).toBe('ru')
    expect(detectLocale('/ru')).toBe('ru')
    expect(stripLocalePrefix('/ru/guide')).toBe('/guide')
    expect(stripLocalePrefix('/ru')).toBe('/')

    expect(stripBasePath('/ai-research/ru/guide/', '/ai-research')).toBe('/ru/guide')
    expect(stripBasePath('/ai-research/', '/ai-research')).toBe('/')
    expect(stripBasePath('/guide/', '/')).toBe('/guide')

    expect(getLocaleSwitchTargets('/guide')).toEqual({
      locale: 'en',
      enHref: '/guide',
      ruHref: '/ru/guide',
      ruIsFallback: false
    })
    expect(getLocaleSwitchTargets('/ru/guide')).toEqual({
      locale: 'ru',
      enHref: '/guide',
      ruHref: '/ru/guide',
      ruIsFallback: false
    })
    expect(getLocaleSwitchTargets('/')).toEqual({
      locale: 'en',
      enHref: '/',
      ruHref: '/ru/guide',
      ruIsFallback: true
    })
    expect(getLocaleSwitchTargets('/lens/06-macro')).toEqual({
      locale: 'en',
      enHref: '/lens/06-macro',
      ruHref: '/ru/guide',
      ruIsFallback: true
    })
  })

  test('buildGuideData matches live canonical views, preserves anti-pooling, and stays under 256 KB', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-guide-test-'))
    try {
      const summary = JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'summary.json'), 'utf-8')) as {
        total_rows: number
      }
      const bubbles = JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'v_historical_bubble_cliometrics.json'), 'utf-8'))
      const cogPanel = JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'v_cognition_inverse_moravec_panel.json'), 'utf-8'))
      const archs = JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'v_post_ai_archetypes.json'), 'utf-8')) as {
        is_negative_control: number
      }[]
      const blockers = readFileSync(join(DATA_DIR, 'registries/blockers.yaml'), 'utf-8')
      const guide = getGuide()
      const generatedGuide = JSON.parse(
        readFileSync(join(PLAYGROUND_ROOT, 'src/data/generated/guide.json'), 'utf-8')
      ) as GuidePayload

      expect(guide.meta.totalRows).toBe(summary.total_rows)
      expect(generatedGuide.meta.totalRows).toBe(guide.meta.totalRows)
      expect(Object.keys(generatedGuide.sources).length).toBe(Object.keys(guide.sources).length)
      expect(Object.keys(generatedGuide.findings).length).toBe(Object.keys(guide.findings).length)
      expect(generatedGuide.playbook.archetypes.length).toBe(guide.playbook.archetypes.length)
      expect(generatedGuide.bubbleForensics.cycles.length).toBe(guide.bubbleForensics.cycles.length)
      expect(guide.bubbleForensics.cycles.length).toBe(bubbles.length)
      expect(guide.bubbleForensics.cycles.length).toBe(8)
      expect(guide.brainsRobotics.subsystems.length).toBe(cogPanel.length)
      expect(guide.brainsRobotics.subsystems.length).toBe(12)
      expect(guide.brainsRobotics.pooledInverseMoravecScore).toBeNull()
      expect(guide.playbook.archetypes.length).toBe(archs.length)
      expect(guide.playbook.archetypes.length).toBe(9)
      expect(guide.playbook.archetypes.filter((a) => a.isNegativeControl).length).toBe(1)
      expect(guide.playbook.pooledArchetypeScore).toBeNull()
      expect(guide.bottlenecksFutures.blockers.length).toBe(13)
      expect(blockers.length).toBeGreaterThan(0)

      const sum30 = guide.bottlenecksFutures.regimes2030.reduce((acc, r) => acc + r.probability, 0)
      const sum40 = guide.bottlenecksFutures.regimes2040.reduce((acc, r) => acc + r.probability, 0)
      expect(Math.abs(sum30 - 1)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(sum40 - 1)).toBeLessThanOrEqual(1e-6)

      const written = writeGeneratedSlice(tmpDir, 'guide.json', guide)
      expect(written.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'guide.json')).size).toBe(written.bytes)
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  }, 30_000)

  test('100% of referenced sources and findings exist in canonical dataset', () => {
    const guide = getGuide()
    const sourceLines = readFileSync(join(DATA_DIR, 'observations/sources.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map((line) => (JSON.parse(line) as { source_id: string }).source_id)
    const sourceIdSet = new Set(sourceLines)

    const findingIds = new Set(
      (
        JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'v_synthesis_findings.json'), 'utf-8')) as {
          finding_id: string
        }[]
      ).map((f) => f.finding_id)
    )

    expect(Object.keys(guide.sources).length).toBe(GUIDE_SOURCE_IDS.length)
    for (const id of Object.keys(guide.sources)) {
      expect(sourceIdSet.has(id)).toBe(true)
    }

    expect(Object.keys(guide.findings).length).toBe(GUIDE_FINDING_IDS.length)
    for (const id of Object.keys(guide.findings)) {
      expect(findingIds.has(id)).toBe(true)
    }
  }, 30_000)

  test('buildSearchIndexData dynamically indexes all live locale guides under kind=guide while keeping totalLenses === 15', () => {
    const idx = buildSearchIndexData()
    expect(idx.totalLenses).toBe(15)
    expect(idx.totalGuideEntries).toBe(20)
    const guideItems = idx.items.filter((item) => item.kind === 'guide')
    expect(guideItems.length).toBe(20)
    expect(guideItems.some((item) => item.href === '/guide')).toBe(true)
    expect(guideItems.some((item) => item.href === '/ru/guide')).toBe(true)
    for (const ch of GUIDE_CHAPTERS) {
      expect(guideItems.some((item) => item.href === ch.href)).toBe(true)
      expect(guideItems.some((item) => item.href === `/ru${ch.href}`)).toBe(true)
    }
  })

  test('single [...locale]/guide.astro route & zero-ternary components pass hygiene and full-width parity', () => {
    const singleRoutePath = join(PLAYGROUND_ROOT, 'src/pages/[...locale]/guide.astro')
    const guideJsonPath = join(PLAYGROUND_ROOT, 'src/data/generated/guide.json')
    const featureFiles = readdirSync(join(PLAYGROUND_ROOT, 'src/features/guide')).map((f) =>
      join(PLAYGROUND_ROOT, 'src/features/guide', f)
    )

    expect(existsSync(singleRoutePath)).toBe(true)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/pages/guide.astro'))).toBe(false)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/pages/ru/guide.astro'))).toBe(false)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/data/builders/guide-ru.ts'))).toBe(false)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/features/guide-ru'))).toBe(false)
    expect(existsSync(join(PLAYGROUND_ROOT, 'src/data/generated/guide-ru.json'))).toBe(false)

    for (const file of [guideJsonPath, singleRoutePath, ...featureFiles]) {
      const text = readFileSync(file, 'utf-8')
      expect(findForbiddenPatternHits(text)).toEqual([])
      expect(EMAIL_REGEX.test(text)).toBe(false)
      expect(text).not.toMatch(/max-w-\[(66|68|70)ch\]/)
    }

    for (const file of featureFiles) {
      const text = readFileSync(file, 'utf-8')
      expect(text).not.toMatch(/\bisRu\b/)
      expect(text).not.toContain("locale === 'ru'")
      expect(text).not.toContain('RU_CYCLES')
      expect(text).not.toContain('RU_SUBSYSTEMS')
      expect(text).not.toContain('RU_ARCHETYPES')
    }
  })

  test('DESIGN_SYSTEM.md documents the scoped §7.5 N-locale /guide exception', () => {
    const ds = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
    expect(ds).toContain('### 7.5 Scoped Exception: `/guide` & `/ru/guide` Executive Synthesis Routes')
    expect(ds).toContain('LENSES.length === 15')
  })

  test('all 5 GuideCharts ECharts islands carry client hydration directives in [...locale]/guide.astro', () => {
    const chartNames = [
      'ProgressDeflationChart',
      'BubbleCliometricsChart',
      'InverseMoravecChart',
      'RegimeSimplexChart',
      'ArchetypeScorecardChart'
    ]
    const src = readFileSync(join(PLAYGROUND_ROOT, 'src/pages/[...locale]/guide.astro'), 'utf-8')
    for (const name of chartNames) {
      expect(new RegExp(`<${name}\\s+client:(load|visible|idle)\\b`).test(src)).toBe(true)
    }
  })

  test('GuideToc keeps desktop right-rail sticky (h-full + top-[4.75rem]) and updates topbar progress hairline', () => {
    const tocSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/guide/GuideToc.tsx'), 'utf-8')
    const routeSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/pages/[...locale]/guide.astro'), 'utf-8')
    expect(tocSrc).toContain('className="hidden h-full xl:block"')
    expect(tocSrc).toContain('sticky top-[4.75rem]')
    expect(tocSrc).toContain("document.getElementById('hud-reading-progress')")
    expect(routeSrc).toContain('showReadingProgress={true}')
    expect(routeSrc).toContain('sticky top-14 z-20')
  })
})
