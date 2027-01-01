import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  GUIDE_CHAPTERS,
  GUIDE_CHAPTERS_RU,
  GUIDE_ENTRY,
  GUIDE_RU_ENTRY,
  getAdjacentLenses,
  LENSES
} from '../src/config/lenses.ts'
import {
  buildGuideRuData,
  GUIDE_RU_CITED_SOURCE_IDS,
  GUIDE_RU_NON_INVESTMENT_NOTICE
} from '../src/data/builders/guide-ru.ts'
import { buildSearchIndexData } from '../src/data/builders/overview.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildArchetypesChart,
  buildBubbleCliometricsChart,
  buildRegimeOddsChart
} from '../src/features/guide-ru/guide-charts.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground /ru/guide Russian Executive Guide & EN|RU coexistence', () => {
  test('preserves Nikita EN /guide contracts (LENSES=15, GUIDE_CHAPTERS=9, totalGuideEntries=10) and adds RU guide', () => {
    expect(LENSES.length).toBe(15)
    expect(GUIDE_ENTRY.href).toBe('/guide')
    expect(GUIDE_CHAPTERS.length).toBe(9)

    expect(GUIDE_RU_ENTRY.href).toBe('/ru/guide')
    expect(GUIDE_RU_ENTRY.status).toBe('live')
    expect(GUIDE_CHAPTERS_RU.length).toBe(9)
    expect(GUIDE_CHAPTERS_RU.filter((c) => c.flagship).map((c) => c.id)).toEqual(['ch-3', 'ch-8'])

    expect(getAdjacentLenses('/ru/guide').prev.href).toBe('/')
    expect(getAdjacentLenses('/ru/guide').next.href).toBe('/lens/01-progress')

    const idx = buildSearchIndexData()
    expect(idx.totalLenses).toBe(15)
    expect(idx.totalGuideEntries).toBe(10)
    expect(idx.totalGuideRuEntries).toBe(10)
    expect(idx.items.filter((i) => i.kind === 'guide').length).toBe(10)
    expect(idx.items.filter((i) => i.kind === 'guide-ru').length).toBe(10)
    expect(idx.items.some((i) => i.href === '/ru/guide#ch-3' && /пузырь/i.test(i.title))).toBe(true)
  })

  test('buildGuideRuData computes live metrics, validates all 28 source IDs, and stays under 256 KB', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-guide-ru-test-'))
    try {
      const guideRu = buildGuideRuData()

      expect(guideRu.meta.totalRows).toBeGreaterThan(80_000)
      expect(guideRu.meta.nonInvestmentAdviceNotice).toBe(GUIDE_RU_NON_INVESTMENT_NOTICE)
      expect(guideRu.charts.bubbleCycles.length).toBe(8)
      expect(guideRu.charts.gpuSpot.length).toBe(7)
      expect(guideRu.charts.inverseMoravec.length).toBe(12)
      expect(guideRu.charts.regime2030.length).toBe(5)
      expect(guideRu.charts.regime2040.length).toBe(5)
      expect(guideRu.charts.builderArchetypes.length).toBe(9)
      expect(guideRu.ch8.archetypes.filter((a) => a.isNegativeControl).length).toBe(1)
      expect(guideRu.ch6.blockers.length).toBe(13)

      const sum30 = guideRu.charts.regime2030.reduce((acc, r) => acc + r.prob, 0)
      const sum40 = guideRu.charts.regime2040.reduce((acc, r) => acc + r.prob, 0)
      expect(Math.abs(sum30 - 1)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(sum40 - 1)).toBeLessThanOrEqual(1e-6)

      const db = new Database(DIST_DB_PATH, { readonly: true })
      try {
        for (const id of GUIDE_RU_CITED_SOURCE_IDS) {
          expect(guideRu.sources[id]).toBeDefined()
          expect(db.query('SELECT source_id FROM sources WHERE source_id = ?').get(id)).not.toBeNull()
        }
      } finally {
        db.close()
      }

      const slice = writeGeneratedSlice(tmpDir, 'guide-ru.json', guideRu)
      expect(slice.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(GENERATED_DATA_DIR, 'guide-ru.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      const serialized = readFileSync(join(tmpDir, 'guide-ru.json'), 'utf-8')
      expect(findForbiddenPatternHits(serialized)).toEqual([])
      expect(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(serialized)).toBe(false)
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('Russian chart builders produce localized labels with ASCII CSV keys', () => {
    const guideRu = buildGuideRuData()
    const bubbleRu = buildBubbleCliometricsChart(guideRu.charts.bubbleCycles, 'ru')
    expect((bubbleRu.option.xAxis as { data: string[] }).data.some((d) => /Цикл ИИ/.test(d))).toBe(true)
    expect(Object.keys(bubbleRu.csvRows[0] ?? {})).toContain('cycle_id')

    const regimeRu = buildRegimeOddsChart(guideRu.charts.regime2030, guideRu.charts.regime2040, 'both', 'ru')
    expect((regimeRu.option.xAxis as { data: string[] }).data.some((d) => /пузыр/i.test(d))).toBe(true)

    const archRu = buildArchetypesChart(guideRu.charts.builderArchetypes, 'ru')
    expect((archRu.option.yAxis as { data: string[] }).data.some((d) => /Платёжный контур/.test(d))).toBe(true)
  })
})
