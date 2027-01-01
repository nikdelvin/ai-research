import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { SaasApocalypsePayload } from '../src/data/builders/saas-apocalypse.ts'
import { PLAYGROUND_ROOT } from '../src/data/builders/shared.ts'
import { presetToSimState } from '../src/features/evolutionary/evolutionary-engine.ts'
import { readSimStateFromUrl } from '../src/features/evolutionary/url-state.ts'
import {
  filterPanelRows,
  softwareCohortHref,
  unpackAnnualPanel,
  unpackIssuers
} from '../src/features/saas-apocalypse/saas-apocalypse-engine.ts'
import { SOFTWARE_SECTIONS } from '../src/features/software-history/url-state.ts'
import { blockerTrajectoryHref } from '../src/features/synthesis/synthesis-engine.ts'
import { TRAJ_SECTIONS } from '../src/features/trajectories/url-state.ts'

const walkFiles = (dir: string, exts: RegExp, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, exts, out)
    else if (exts.test(entry.name)) out.push(full)
  }
  return out
}

describe('Phase 12 Red-Team R1 regressions (D2, D3, D4)', () => {
  test('D2: HudChartCanvas splits mount-only echarts.init/dispose from [option] setOption updates', () => {
    const src = readFileSync(join(PLAYGROUND_ROOT, 'src/components/HudChart.tsx'), 'utf-8')
    expect(src).toContain('const optionRef = useRef(option)')
    expect(src).toContain('chart.setOption(optionRef.current, { notMerge: true })')
    expect(src).toContain('}, [])')
    expect(src).toContain('}, [option])')

    const initIdx = src.indexOf('echarts.init(')
    const disposeIdx = src.indexOf('chart.dispose()')
    const mountDepsIdx = src.indexOf('}, [])')
    const optionDepsIdx = src.indexOf('}, [option])')
    expect(initIdx).toBeGreaterThan(-1)
    expect(disposeIdx).toBeGreaterThan(initIdx)
    expect(mountDepsIdx).toBeGreaterThan(disposeIdx)
    expect(optionDepsIdx).toBeGreaterThan(mountDepsIdx)
  })

  test('D3: cross-lens deep-link helpers emit valid route sections and hydrated query params', () => {
    const blkUrl = new URL(blockerTrajectoryHref('blk/ood-algorithmic-novelty'), 'https://example.test')
    expect(blkUrl.pathname).toBe('/lens/07-trajectories')
    expect((TRAJ_SECTIONS as readonly string[]).includes(blkUrl.searchParams.get('section') ?? '')).toBe(true)
    expect(blkUrl.searchParams.get('section')).toBe('blockers')
    expect(blkUrl.searchParams.get('q')).toBe('blk/ood-algorithmic-novelty')

    const swUrl = new URL(softwareCohortHref('prod-adobe-cc'), 'https://example.test')
    expect(swUrl.pathname).toBe('/lens/12-software-history')
    expect((SOFTWARE_SECTIONS as readonly string[]).includes(swUrl.searchParams.get('section') ?? '')).toBe(true)
    expect(swUrl.searchParams.get('section')).toBe('survival')
    expect(swUrl.searchParams.get('productId')).toBe('prod-adobe-cc')
  })

  test('D3: readSimStateFromUrl honors presets, clamps out-of-range sliders, and ignores NaN', () => {
    const scen2 = readSimStateFromUrl(new URLSearchParams('preset=scen2'), presetToSimState)
    expect(scen2.preset).toBe('scen2')
    expect(scen2.fine).toBe(presetToSimState('scen2').fine)

    const clamped = readSimStateFromUrl(
      new URLSearchParams('preset=custom&fine=999&sNet=-9&gamma=0.001&omega=NaN'),
      presetToSimState
    )
    expect(clamped.preset).toBe('custom')
    expect(clamped.fine).toBe(8)
    expect(clamped.sNet).toBe(-0.5)
    expect(clamped.gamma).toBe(0.02)
    expect(clamped.omegaOpenWeight).toBe(presetToSimState('scen4').omegaOpenWeight)
  })

  test('D3: filterPanelRows supports explicit issuerId targeting even when exPltr is true', () => {
    const raw = JSON.parse(
      readFileSync(join(PLAYGROUND_ROOT, 'src/data/generated/saas-apocalypse.json'), 'utf-8')
    ) as SaasApocalypsePayload
    const issuers = unpackIssuers(raw.issuers, raw.dicts)
    const sample = unpackAnnualPanel(raw.annualPanel, issuers, raw.dicts)

    expect(filterPanelRows(sample, { exPltr: true }).some((r) => r.org_id === 'palantir')).toBe(false)
    const pltrRows = filterPanelRows(sample, { exPltr: true, issuerId: 'palantir' })
    expect(pltrRows.length).toBeGreaterThan(0)
    expect(pltrRows.every((r) => r.org_id === 'palantir')).toBe(true)

    const adobeRows = filterPanelRows(sample, { exPltr: true, issuerId: 'adobe' })
    expect(adobeRows.length).toBeGreaterThan(0)
    expect(adobeRows.every((r) => r.org_id === 'adobe')).toBe(true)
  })

  test('D3: zero write-only writeUrlParam keys remain across all observatory features', () => {
    const featRoot = join(PLAYGROUND_ROOT, 'src/features')
    const writeOnlyByFeature: string[] = []
    for (const feat of readdirSync(featRoot)) {
      const files = walkFiles(join(featRoot, feat), /\.(tsx?|astro)$/)
      const written = new Set<string>()
      const read = new Set<string>()
      for (const f of files) {
        const src = readFileSync(f, 'utf-8')
        for (const m of src.matchAll(/writeUrlParam\(\s*['"]([^'"]+)['"]/g)) {
          if (m[1]) written.add(m[1])
        }
        for (const m of src.matchAll(
          /(?:readUrlParam|readFreeTextParam|readBoolParam|readNumParam|readClampedNumberParam|readIntParam)\([^,]+,\s*['"]([^'"]+)['"]/g
        )) {
          if (m[1]) read.add(m[1])
        }
        for (const m of src.matchAll(/\.(?:get|has)\(\s*['"]([^'"]+)['"]\s*\)/g)) {
          if (m[1]) read.add(m[1])
        }
      }
      for (const k of written) {
        if (!read.has(k)) writeOnlyByFeature.push(`${feat}:${k}`)
      }
    }
    expect(writeOnlyByFeature).toEqual([])
  })

  test('D4: zero internal <a href> callsites across src/**/*.{tsx,astro} omit data-astro-prefetch', () => {
    const files = walkFiles(join(PLAYGROUND_ROOT, 'src'), /\.(tsx|astro)$/)
    const missing: string[] = []
    for (const f of files) {
      const src = readFileSync(f, 'utf-8')
      for (const m of src.matchAll(/<a\b(?:"[^"]*"|'[^']*'|{(?:[^{}]|{[^{}]*})*}|[^>"'])*>/gs)) {
        const tag = m[0]
        if (/target\s*=\s*['"]_blank['"]/i.test(tag)) continue
        if (/href\s*=\s*['"](?:https?:|#)/i.test(tag)) continue
        if (!/\bdata-astro-prefetch\b/i.test(tag)) {
          const line = src.slice(0, m.index ?? 0).split('\n').length
          missing.push(`${relative(PLAYGROUND_ROOT, f).replace(/\\/g, '/')}:${line}`)
        }
      }
    }
    expect(missing).toEqual([])
  })
})
