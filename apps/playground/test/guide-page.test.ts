import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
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
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i

const ALLOWED_QUERY_VALUES: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  '/lens/01-progress': { view: ['eci', 'evals'] },
  '/lens/03-economics': { tab: ['pareto', 'deflation', 'pricing', 'proliferation'] },
  '/lens/04-timeline': { tab: ['milestones', 'sources', 'policy', 'providers'] },
  '/lens/05-corpora': { tab: ['fields', 'usage', 'litigation', 'core', 'scolary'] },
  '/lens/06-macro': { section: ['infra', 'capital', 'geopolitics'] },
  '/lens/07-trajectories': { section: ['blockers', 'security', 'audits', 'forecasts'] },
  '/lens/08-robotics': { section: ['scaling', 'vla', 'tco', 'dualfront'] },
  '/lens/09-people': { section: ['network', 'dossiers', 'shifts', 'agency'] },
  '/lens/10-cognition': { section: ['moravec', 'bandwidth', 'genomic', 'prosthetics'] },
  '/lens/11-evolutionary': { section: ['simulator', 'circuits', 'equilibria', 'accountability'] },
  '/lens/12-software-history': { section: ['supply', 'survival', 'monetization', 'ownership'] },
  '/lens/13-saas-apocalypse': { section: ['panel', 'pivots', 'saturation', 'archetypes'] },
  '/lens/14-synthesis': { section: ['loops', 'bayesian', 'findings', 'rings'] },
  '/lens/15-methodology': { section: ['compute', 'corpus', 'qa', 'governance'] }
}

describe('apps/playground /guide Executive Guide & Research Synthesis', () => {
  let cachedGuide: GuidePayload | undefined
  const getGuide = (): GuidePayload => {
    if (!cachedGuide) cachedGuide = buildGuideData()
    return cachedGuide
  }

  test('route contract preserves LENSES.length === 15 and registers 9 guide chapters', () => {
    expect(GUIDE_ENTRY.href).toBe('/guide')
    expect(GUIDE_ENTRY.status).toBe('live')
    expect(LENSES.length).toBe(15)
    expect(GUIDE_CHAPTERS.length).toBe(9)
    expect(new Set(GUIDE_CHAPTERS.map((c) => c.id)).size).toBe(9)
    expect(GUIDE_CHAPTERS.filter((c) => c.isFlagship).map((c) => c.num)).toEqual(['03', '08'])

    const adj = getAdjacentLenses('/guide')
    expect(adj.prev.href).toBe('/')
    expect(adj.next.href).toBe('/lens/01-progress')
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

  test('buildSearchIndexData indexes /guide + 9 chapters while keeping totalLenses === 15', () => {
    const idx = buildSearchIndexData()
    expect(idx.totalLenses).toBe(15)
    expect(idx.totalGuideEntries).toBe(10)
    const guideItems = idx.items.filter((item) => item.kind === 'guide')
    expect(guideItems.length).toBe(10)
    expect(guideItems[0]?.href).toBe('/guide')
    for (const ch of GUIDE_CHAPTERS) {
      expect(guideItems.some((item) => item.href === ch.href)).toBe(true)
    }
  })

  test('guide source files and slice pass hygiene gates and use valid hydrated Lens URLs', () => {
    const guideJsonPath = join(PLAYGROUND_ROOT, 'src/data/generated/guide.json')
    const guideFiles = [
      guideJsonPath,
      join(PLAYGROUND_ROOT, 'src/pages/guide.astro'),
      ...readdirSync(join(PLAYGROUND_ROOT, 'src/features/guide')).map((f) =>
        join(PLAYGROUND_ROOT, 'src/features/guide', f)
      )
    ]

    for (const file of guideFiles) {
      const text = readFileSync(file, 'utf-8')
      expect(findForbiddenPatternHits(text)).toEqual([])
      expect(EMAIL_REGEX.test(text)).toBe(false)

      for (const match of text.matchAll(/href=['"](\/lens\/[^'"]+)['"]/g)) {
        const rawHref = match[1]
        if (!rawHref) continue
        const url = new URL(rawHref, 'https://example.test')
        const allowedForRoute = ALLOWED_QUERY_VALUES[url.pathname]
        if (!allowedForRoute) continue
        for (const [paramKey, allowedVals] of Object.entries(allowedForRoute)) {
          const val = url.searchParams.get(paramKey)
          if (val !== null) {
            expect(allowedVals.includes(val)).toBe(true)
          }
        }
      }
    }
  })

  test('DESIGN_SYSTEM.md documents the scoped §7.5 /guide exception', () => {
    const ds = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
    expect(ds).toContain('### 7.5 Scoped Exception: `/guide` Executive Synthesis Route')
    expect(ds).toContain('LENSES.length === 15')
  })

  test('all 5 GuideCharts ECharts islands carry client hydration directives', () => {
    const src = readFileSync(join(PLAYGROUND_ROOT, 'src/pages/guide.astro'), 'utf-8')
    const chartNames = [
      'ProgressDeflationChart',
      'BubbleCliometricsChart',
      'InverseMoravecChart',
      'RegimeSimplexChart',
      'ArchetypeScorecardChart'
    ]
    for (const name of chartNames) {
      const pattern = new RegExp(`<${name}\\s+client:(load|visible|idle)\\b`)
      expect(pattern.test(src)).toBe(true)
    }
  })
})
