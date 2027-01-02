import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getAdjacentLenses, LENSES, OVERVIEW_ENTRY, RING_GROUPS } from '../src/config/lenses.ts'
import { hasLivePapers, PAPERS, resolvePaperHref } from '../src/config/papers.ts'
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

  test('buildObsidianHudTheme defines transparent canvas, 6-color palette, Outfit font, and 0px sharp geometry', () => {
    const theme = buildObsidianHudTheme()
    expect(OBSIDIAN_HUD_THEME_NAME).toBe('obsidian-hud')
    expect(theme.backgroundColor).toBe('transparent')
    expect(theme.color).toEqual([...HUD_PALETTE])
    expect(HUD_PALETTE.length).toBe(6)
    const textStyle = theme.textStyle as { fontFamily: string }
    expect(textStyle.fontFamily).toContain('Outfit')
    expect(textStyle.fontFamily).not.toContain('JetBrains Mono')
    expect(textStyle.fontFamily).not.toContain('monospace')

    const tooltip = theme.tooltip as { borderRadius?: number }
    const legend = theme.legend as { icon?: string }
    const bar = theme.bar as { itemStyle?: { borderRadius?: number } }
    const line = theme.line as { symbol?: string }
    const scatter = theme.scatter as { symbol?: string }
    const graph = theme.graph as { symbol?: string }
    const tree = theme.tree as { symbol?: string }
    expect(tooltip.borderRadius).toBe(0)
    expect(legend.icon).toBe('rect')
    expect(bar.itemStyle?.borderRadius).toBe(0)
    expect(line.symbol).toBe('rect')
    expect(scatter.symbol).toBe('rect')
    expect(graph.symbol).toBe('rect')
    expect(tree.symbol).toBe('rect')
  })

  test('portfolio tone alignment: 0 JetBrains Mono, 0 rounded classes, 0 nonzero radii, 0 ECharts circles', () => {
    const srcDir = join(PLAYGROUND_ROOT, 'src')
    const walk = (dir: string, out: string[] = []): string[] => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) {
          if (full.endsWith('/data/generated')) continue
          walk(full, out)
        } else if (entry.isFile() && /\.(ts|tsx|astro|css)$/.test(entry.name)) {
          out.push(full)
        }
      }
      return out
    }

    const files = walk(srcDir)
    const violations: string[] = []
    const classRoundedRe =
      /(?:^|[\s"'`{])rounded(?:-(?:none|xs|sm|md|lg|xl|2xl|3xl|full|box|field|selector|t|b|l|r|tl|tr|bl|br|s|e|ss|se|es|ee)(?:-[a-z0-9]+)?)?(?=$|[\s"'`}])/

    for (const file of files) {
      const content = readFileSync(file, 'utf-8')
      const rel = file.replace(`${PLAYGROUND_ROOT}/`, '')
      const lines = content.split('\n')
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i] ?? ''
        if (/JetBrains\s*Mono|@fontsource\/jetbrains-mono|ui-monospace|\bmonospace\b/i.test(line)) {
          violations.push(`${rel}:${i + 1}: monospace font reference`)
        }
        if (/borderRadius:\s*[1-9]|\brx="[1-9]|\bry="[1-9]/.test(line)) {
          violations.push(`${rel}:${i + 1}: non-zero borderRadius/rx/ry`)
        }
        if (/\b(?:symbol|type):\s*'circle'/.test(line)) {
          violations.push(`${rel}:${i + 1}: circular ECharts primitive`)
        }
        if (/class(?:Name)?=/.test(line) && classRoundedRe.test(line)) {
          violations.push(`${rel}:${i + 1}: Tailwind rounded utility class`)
        }
        if (/\brounded-(?:full|box|field|selector|sm|md|lg|xl|2xl|3xl)\b/.test(line)) {
          violations.push(`${rel}:${i + 1}: explicit rounded-* utility class`)
        }
      }
    }

    const favicon = readFileSync(join(PLAYGROUND_ROOT, 'public/favicon.svg'), 'utf-8')
    if (/\brx="[1-9]|<circle\b/.test(favicon)) {
      violations.push('public/favicon.svg: rounded rect or circle primitive')
    }

    expect(violations).toEqual([])
  })

  test('coordinate-positioned ECharts graph series preserve 1:1 aspect ratio, single-row toolbars, and constant heights', () => {
    const peopleSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/people/PeopleHeroDeck.tsx'), 'utf-8')
    const peopleUrlSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/people/url-state.ts'), 'utf-8')
    const macroSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/macro/MacroHeroDeck.tsx'), 'utf-8')
    const synthesisSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/synthesis/SynthesisHeroDeck.tsx'), 'utf-8')
    const guideChartsSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/guide/GuideCharts.tsx'), 'utf-8')

    expect(peopleSrc).toContain("layout: 'none'")
    expect(peopleSrc).toContain('computeForceNodePositions')
    expect(peopleSrc).toContain('computeCircularNodePositions')
    expect(peopleSrc).toContain('zoom: 0.94')
    expect(peopleSrc).toContain('heightPx={600}')
    expect(peopleSrc).toContain('aria-label="Select network graph layout"')
    expect(peopleSrc).not.toContain('sizeBy')
    expect(peopleSrc).not.toContain('Size: Deg')
    expect(peopleSrc).not.toContain('Size: BW')
    expect(peopleUrlSrc).not.toContain('NODE_SIZE_MODES')
    expect(peopleSrc).not.toContain('layoutAnimation: false')
    expect(peopleSrc).not.toContain('top: 44,\n          bottom: 18,\n          left: 18,\n          right: 18')

    expect(macroSrc).toContain("left: 'center',\n              top: 'middle',\n              zoom: 1.08")
    expect(macroSrc).toContain("left: 'center',\n                top: 'middle',\n                zoom: 1.05")
    expect(macroSrc).toContain('heightPx={500}')

    expect(synthesisSrc).toContain("left: 'center',\n                top: 'middle',\n                zoom: 1.08")
    expect(synthesisSrc).toContain('heightPx={480}')

    expect(guideChartsSrc).toContain('heightPx={420}')
    expect(guideChartsSrc).not.toContain("heightPx={view === 'tradeoff'")

    // Zero ternary heightPx expressions across all feature decks (prevents tab-switch vertical shift)
    const featuresDir = join(PLAYGROUND_ROOT, 'src/features')
    const walk = (dir: string, out: string[] = []): string[] => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full, out)
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full)
      }
      return out
    }
    const variableHeightHits: string[] = []
    for (const file of walk(featuresDir)) {
      const content = readFileSync(file, 'utf-8')
      if (/heightPx=\{[^}]*\?[^}]*:[^}]*\}/.test(content)) {
        variableHeightHits.push(file.replace(`${PLAYGROUND_ROOT}/`, ''))
      }
    }
    expect(variableHeightHits).toEqual([])

    const topbarSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/components/HudTopbar.astro'), 'utf-8')
    const sidebarSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/components/HudSidebar.astro'), 'utf-8')
    const lineageSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/features/lineage/LineageTreeHero.tsx'), 'utf-8')
    expect(topbarSrc).not.toContain('P13')
    expect(sidebarSrc).not.toContain('P13')

    for (const [name, src] of [
      ['PeopleHeroDeck.tsx', peopleSrc],
      ['MacroHeroDeck.tsx', macroSrc],
      ['SynthesisHeroDeck.tsx', synthesisSrc],
      ['LineageTreeHero.tsx', lineageSrc]
    ] as const) {
      expect(src, `${name} should use roam: 'move'`).toContain("roam: 'move'")
      expect(src, `${name} should not use roam: true`).not.toContain('roam: true')
    }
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

  test('HUD shell redesign: PAPERS catalog (13), equal h-14 seam, ECharts axis nameTextStyle & CommandPalette hygiene', () => {
    expect(PAPERS.length).toBe(13)
    expect(LENSES.length).toBe(15)
    expect(new Set(PAPERS.map((p) => p.slug)).size).toBe(13)
    expect(new Set(PAPERS.map((p) => p.roman)).size).toBe(13)
    expect(hasLivePapers()).toBe(false)

    for (const paper of PAPERS) {
      const resolved = resolvePaperHref(paper)
      expect(resolved.startsWith('/lens/')).toBe(true)
      expect(paper.paperHref.startsWith('/papers/')).toBe(true)
    }

    const topbarSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/components/HudTopbar.astro'), 'utf-8')
    const sidebarSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/components/HudSidebar.astro'), 'utf-8')
    const cmdkSrc = readFileSync(join(PLAYGROUND_ROOT, 'src/components/CommandPalette.tsx'), 'utf-8')
    expect(topbarSrc).toContain('h-14')
    expect(sidebarSrc).toContain('h-14')
    expect(topbarSrc).toContain('hud-reading-progress')
    expect(sidebarSrc).toContain('data-rail-tab="papers"')
    expect(cmdkSrc).toContain('badge badge-outline badge-xs font-mono-tabular shrink-0 uppercase')
    expect(cmdkSrc).not.toContain('shrink-0 text-[10px] text-base-content/40">{item.href}')

    const theme = buildObsidianHudTheme()
    for (const axisKey of ['categoryAxis', 'valueAxis', 'logAxis', 'timeAxis'] as const) {
      const axis = theme[axisKey] as { nameTextStyle?: { color?: string } }
      expect(axis.nameTextStyle?.color).toBe('#a1a1aa')
    }
  })

  test('scroll-safety guard: zero dataZoom or wheel-zoom roam across all features and components', () => {
    const walk = (dir: string, out: string[] = []): string[] => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full, out)
        else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full)
      }
      return out
    }

    const files = [...walk(join(PLAYGROUND_ROOT, 'src/features')), ...walk(join(PLAYGROUND_ROOT, 'src/components'))]
    const violations: string[] = []
    for (const file of files) {
      const content = readFileSync(file, 'utf-8')
      const rel = file.replace(`${PLAYGROUND_ROOT}/`, '')
      if (/\bdataZoom\b/.test(content)) violations.push(`${rel}: contains dataZoom`)
      if (/\broam:\s*(?:true|'scale'|'zoom')/.test(content)) {
        violations.push(`${rel}: contains wheel-zoom roam mode`)
      }
      if (/type:\s*'treemap'/.test(content) && !/\broam:\s*false\b/.test(content)) {
        violations.push(`${rel}: treemap missing explicit roam: false`)
      }
    }
    expect(violations).toEqual([])
  })
})
