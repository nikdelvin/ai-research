import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getAdjacentLenses, LENSES, OVERVIEW_ENTRY, RING_GROUPS } from '../src/config/lenses.ts'
import { buildOverviewData, buildSearchIndexData, TABLE_TO_RING_GROUP } from '../src/data/builders/overview.ts'
import {
  DIST_VIEWS_DIR,
  enforceSliceBudget,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { normalizeBasePath, withBase } from '../src/lib/base-path.ts'
import { escapeCsvCell, rowsToCsv } from '../src/lib/csv-export.ts'
import { buildObsidianHudTheme, HUD_PALETTE, OBSIDIAN_HUD_THEME_NAME } from '../src/lib/echarts-theme.ts'

describe('apps/playground P12.01 shell, slices & ECharts kit', () => {
  test('LENSES registry matches DESIGN_SYSTEM.md §2 routes with zero Starlight imports', () => {
    expect(OVERVIEW_ENTRY.href).toBe('/')
    expect(LENSES.length).toBe(15)
    expect(RING_GROUPS.length).toBe(12)

    const slugs = new Set(LENSES.map((l) => l.slug))
    expect(slugs.size).toBe(15)

    const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
    for (const lens of LENSES) {
      expect(designSystem).toContain(`| \`${lens.href}\` |`)
      const adj = getAdjacentLenses(lens.href)
      expect(adj.prev.href.length).toBeGreaterThan(0)
      expect(adj.next.href.length).toBeGreaterThan(0)
    }

    const pkg = readFileSync(join(PLAYGROUND_ROOT, 'package.json'), 'utf-8')
    expect(pkg).not.toContain('starlight')

    const walkSources = (dir: string): string[] => {
      const out: string[] = []
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) out.push(...walkSources(full))
        else if (/\.(ts|tsx|astro|mjs)$/.test(entry.name)) out.push(full)
      }
      return out
    }
    for (const file of walkSources(join(PLAYGROUND_ROOT, 'src'))) {
      expect(readFileSync(file, 'utf-8')).not.toContain('@astrojs/starlight')
    }
  })

  test('buildOverviewData and buildSearchIndexData match live SQLite views and stay under 256 KB', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-playground-test-'))
    try {
      const summary = JSON.parse(readFileSync(join(DIST_VIEWS_DIR, 'summary.json'), 'utf-8')) as {
        total_rows: number
        counts: Record<string, number>
      }
      const overview = buildOverviewData()
      const searchIndex = buildSearchIndexData()

      expect(overview.totalRows).toBe(summary.total_rows)
      expect(overview.registeredTables).toBe(Object.keys(summary.counts).length)
      expect(Object.keys(TABLE_TO_RING_GROUP).length).toBe(overview.registeredTables)

      const ringSum = overview.ringBreakdown.reduce((acc, row) => acc + row.rows, 0)
      expect(ringSum).toBe(summary.total_rows)

      const sum2030 = overview.regimeSimplex2030.reduce((acc, p) => acc + p.probability, 0)
      const sum2040 = overview.regimeSimplex2040.reduce((acc, p) => acc + p.probability, 0)
      expect(overview.regimeSimplex2030.length).toBe(5)
      expect(overview.regimeSimplex2040.length).toBe(5)
      expect(Math.abs(sum2030 - 1)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(sum2040 - 1)).toBeLessThanOrEqual(1e-6)

      expect(overview.eras.length).toBe(5)
      expect(overview.blockers.length).toBe(13)
      expect(overview.blockers.filter((b) => b.severity === 5).length).toBe(5)
      expect(overview.blockers.filter((b) => b.severity === 4).length).toBe(7)
      expect(overview.blockers.filter((b) => b.severity === 3).length).toBe(1)
      expect(overview.findingCount).toBe(119)
      expect(overview.lensCards.length).toBe(15)

      expect(searchIndex.totalLenses).toBe(15)
      expect(searchIndex.totalFindings).toBe(119)
      expect(searchIndex.totalSources).toBe(summary.counts.sources ?? -1)
      expect(searchIndex.indexedSources).toBe(250)

      const s1 = writeGeneratedSlice(tmpDir, 'overview.json', overview)
      const s2 = writeGeneratedSlice(tmpDir, 'search-index.json', searchIndex)
      expect(s1.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(s2.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'overview.json')).size).toBe(s1.bytes)
      expect(statSync(join(tmpDir, 'search-index.json')).size).toBe(s2.bytes)
      expect(REPO_ROOT.length).toBeGreaterThan(0)
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('enforceSliceBudget throws on payloads exceeding 256,000 bytes', () => {
    expect(() => enforceSliceBudget('ok.json', MAX_ROUTE_SLICE_BYTES)).not.toThrow()
    expect(() => enforceSliceBudget('oversized.json', MAX_ROUTE_SLICE_BYTES + 1)).toThrow(/exceeds payload budget/)
  })

  test('buildObsidianHudTheme defines transparent canvas, 6-color palette, and JetBrains Mono labels', () => {
    const theme = buildObsidianHudTheme()
    expect(OBSIDIAN_HUD_THEME_NAME).toBe('obsidian-hud')
    expect(theme.backgroundColor).toBe('transparent')
    expect(theme.color).toEqual([...HUD_PALETTE])
    expect(HUD_PALETTE.length).toBe(6)
    const textStyle = theme.textStyle as { fontFamily: string }
    expect(textStyle.fontFamily).toContain('JetBrains Mono')
  })

  test('csv-export quotes RFC-4180 cells and neutralizes formula injection prefixes', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"')
    expect(escapeCsvCell('quote "x"')).toBe('"quote ""x"""')
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(escapeCsvCell('+cmd')).toBe("'+cmd")
    expect(escapeCsvCell('-2%')).toBe("'-2%")
    expect(escapeCsvCell('@evil')).toBe("'@evil")
    expect(escapeCsvCell(-42)).toBe('-42')

    const csv = rowsToCsv([
      { metric: '=1+1', note: 'hello, "world"', value: 12.5 },
      { metric: 'ok', note: null, value: 0 }
    ])
    expect(csv).toBe('metric,note,value\n\'=1+1,"hello, ""world""",12.5\nok,,0\n')
  })

  test('base-path helper normalizes root and GitHub Pages subpath idempotently', () => {
    expect(normalizeBasePath(undefined)).toBe('/')
    expect(normalizeBasePath('')).toBe('/')
    expect(normalizeBasePath('/')).toBe('/')
    expect(normalizeBasePath('/ai-research')).toBe('/ai-research')
    expect(normalizeBasePath('/ai-research/')).toBe('/ai-research')
    expect(normalizeBasePath('ai-research')).toBe('/ai-research')

    expect(withBase('/', '/')).toBe('/')
    expect(withBase('/lens/12-software-history?section=supply', '/')).toBe('/lens/12-software-history?section=supply')

    expect(withBase('/', '/ai-research')).toBe('/ai-research/')
    expect(withBase('/lens/12-software-history?section=supply', '/ai-research')).toBe(
      '/ai-research/lens/12-software-history?section=supply'
    )
    expect(withBase('/data/timeline/sources-0.json', '/ai-research')).toBe('/ai-research/data/timeline/sources-0.json')

    expect(withBase('/ai-research/lens/01-progress', '/ai-research')).toBe('/ai-research/lens/01-progress')
    expect(withBase('/ai-research/', '/ai-research')).toBe('/ai-research/')
    expect(withBase('https://example.com/path', '/ai-research')).toBe('https://example.com/path')
    expect(withBase('#top', '/ai-research')).toBe('#top')
    expect(withBase('//cdn.example.com/a', '/ai-research')).toBe('//cdn.example.com/a')
  })
})
