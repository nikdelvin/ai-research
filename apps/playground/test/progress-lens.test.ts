import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeRing1a } from '../../../packages/cli/src/ring1a-analysis.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildProgressData } from '../src/data/builders/progress.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'

describe('apps/playground P12.02 Lens 1 (/lens/01-progress)', () => {
  test('LENSES[0] is flipped live with v_model_coverage_inventory primary view', () => {
    const first = LENSES[0]
    expect(first?.slug).toBe('01-progress')
    expect(first?.status).toBe('live')
    expect(first?.primaryViews[0]).toBe('v_model_coverage_inventory')
    expect(LENSES.length).toBe(15)
  })

  test('buildProgressData matches analyzeRing1a(DIST_DB_PATH) exactly', () => {
    const ref = analyzeRing1a(DIST_DB_PATH)
    const data = buildProgressData()

    expect(data.meta.modelsTotal).toBe(ref.datasetTotals.modelsTotal)
    expect(data.meta.evalsTotal).toBe(ref.datasetTotals.evalsTotal)
    expect(data.eciFrontier.length).toBe(ref.epochDiscontinuities.eciFrontierCount)
    expect(data.eciFrontier.length).toBe(25)
    expect(data.eciFrontier[data.eciFrontier.length - 1]?.value).toBe(177.25)
    expect(data.eciFrontier[data.eciFrontier.length - 1]?.id).toBe('openai/gpt-ada')

    expect(data.breaks.o1Chow.fStat).toBeCloseTo(ref.epochDiscontinuities.eciFrontierBreakAtO1?.fStat ?? -1, 3)
    expect(data.breaks.qaPeak.fStat).toBe(32.5)
    expect(data.breaks.durbinWatson).toBe(1.249)
    expect(data.breaks.lateSlope).toBe(18.63)
    expect(data.breaks.markers.length).toBe(4)

    const fitFull50v10 = data.metr.fitsFull.find((f) => f.index === 'p50' && f.version === 'v1.0')
    const fitFull50v11 = data.metr.fitsFull.find((f) => f.index === 'p50' && f.version === 'v1.1')
    const fitPost50v10 = data.metr.fitsPost2022.find((f) => f.index === 'p50' && f.version === 'v1.0')
    expect(fitFull50v10?.doublingDays).toBe(201.1)
    expect(fitFull50v11?.doublingDays).toBe(182.6)
    expect(fitPost50v10?.doublingDays).toBe(168.8)
    expect(fitPost50v10?.chowP ?? 0).toBeGreaterThan(0.3)

    expect(data.fourFactor.matchedPoints.length).toBe(ref.fourFactorGrowth.matchedEciComputeN)
    expect(data.fourFactor.matchedPoints.length).toBe(54)
    expect(data.fourFactor.disclosureByOpenness.closedPct).toBe(7.5)
    expect(data.fourFactor.disclosureByOpenness.openPct).toBe(29.7)
    expect(data.fourFactor.olsModelA?.n).toBe(54)
    expect(data.fourFactor.olsModelB?.n).toBe(35)

    expect(data.saturation.nPopulatedBenchmarks).toBe(ref.benchmarkSaturation.nPopulatedBenchmarks)
    expect(data.saturation.saturated.length).toBe(43)
    expect(data.saturation.alreadySaturatedAtLaunchCount).toBe(4)
    expect(data.saturation.eraMedians.map((e) => e.medianPostLaunchMonths)).toEqual([34.2, 16.3, 4.3])
    expect(data.saturation.holdouts.length).toBe(15)

    const lastTok = data.biological.sampleEfficiencyByYear[data.biological.sampleEfficiencyByYear.length - 1]
    const lastMw = data.biological.peakTrainingPowerByYear[data.biological.peakTrainingPowerByYear.length - 1]
    expect(lastTok?.maxTokensT).toBe(50)
    expect(lastMw?.maxPowerMw).toBe(232.67)
    expect(data.biological.inferenceEnergyProxy.nRuns).toBe(165)
    expect(data.eras.length).toBe(5)
  })

  test('point clouds preserve IRT anchor honesty, 100% METR CIs, and zero self_reported eval rows', () => {
    const data = buildProgressData()

    expect(data.eciPoints.length).toBe(291)
    expect(data.eciPoints.filter((p) => p.ciLow !== null && p.ciHigh !== null).length).toBe(289)
    const anchors = data.eciPoints.filter((p) => p.isAnchor)
    expect(anchors.map((a) => a.id).sort()).toEqual(['anthropic/claude-3.5-sonnet-2024-06', 'openai/gpt-5'])
    for (const a of anchors) {
      expect(a.ciLow).toBeNull()
      expect(a.ciHigh).toBeNull()
    }

    expect(data.metr.points.length).toBe(116)
    expect(data.metr.points.filter((p) => p.ciLow !== null && p.ciHigh !== null).length).toBe(116)

    expect(data.benchmarkCurves.length).toBe(8)
    for (const curve of data.benchmarkCurves) {
      expect(curve.modelCount).toBeGreaterThanOrEqual(20)
      expect(curve.points.length).toBe(curve.modelCount)
      expect(curve.points.some((pt) => pt[2] === 1)).toBe(true)
    }

    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const checks: readonly [string, string][] = [
        ['bench/gpqa-diamond', "benchmark_version = 'diamond'"],
        ['bench/mmlu-pro', "benchmark_version = 'v1'"],
        ['bench/aime-2025', "benchmark_version = 'otis-mock-2024-2025'"],
        ['bench/frontiermath', "benchmark_version = 'tiers-1-3-v2'"],
        ['bench/arc-agi-1', "benchmark_version = 'semi-private-v1'"],
        ['bench/arc-agi-2', "benchmark_version = 'semi-private-v2'"],
        ['bench/swe-bench-verified', "benchmark_version IN ('verified', 'epoch-verified')"],
        [
          'bench/osworld-verified',
          "benchmark_version = 'verified' AND COALESCE(harness_version,'') NOT LIKE '%multi-rollout%'"
        ]
      ]
      for (const [benchId, cond] of checks) {
        const selfCount = db
          .query(`SELECT COUNT(*) AS n FROM evals WHERE benchmark_id = ? AND source_type = 'self_reported' AND ${cond}`)
          .get(benchId) as { n: number }
        // Confirm locked curve queries explicitly filter out self_reported rows
        const indepCount = db
          .query(`SELECT COUNT(*) AS n FROM evals WHERE benchmark_id = ? AND source_type = 'independent' AND ${cond}`)
          .get(benchId) as { n: number }
        const curve = data.benchmarkCurves.find((c) => c.benchmarkId === benchId)
        expect(curve?.totalObs).toBe(indepCount.n)
        expect(indepCount.n).toBeGreaterThan(0)
        // selfCount may be > 0 in DB globally (e.g. osworld), so confirm builder strictly excluded them
        expect(curve?.totalObs).toBeLessThanOrEqual(indepCount.n + selfCount.n)
        if (selfCount.n > 0) {
          expect(curve?.totalObs).not.toBe(indepCount.n + selfCount.n)
        }
      }
    } finally {
      db.close()
    }
  })

  test('progress.json serializes under 256,000 B and db-builder/DESIGN_SYSTEM remain untouched', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1202-test-'))
    try {
      const data = buildProgressData()
      const entry = writeGeneratedSlice(tmpDir, 'progress.json', data)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'progress.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'progress.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('CapabilityHeroChart omits dataZoom and keeps frontier step lines silent below scatter z: 5', () => {
    const src = readFileSync(join(PLAYGROUND_ROOT, 'src/features/progress/CapabilityHeroChart.tsx'), 'utf-8')
    expect(src).not.toContain('dataZoom')
    expect(src).toMatch(
      /name:\s*'Closed Frontier \(n=25\)'[\s\S]*?silent:\s*true[\s\S]*?tooltip:\s*\{\s*show:\s*false\s*\}[\s\S]*?z:\s*2/
    )
    expect(src).toMatch(
      /name:\s*'Running SOTA'[\s\S]*?silent:\s*true[\s\S]*?tooltip:\s*\{\s*show:\s*false\s*\}[\s\S]*?z:\s*2/
    )
    const scatterZ5Matches = src.match(/type:\s*'scatter'[\s\S]*?z:\s*5/g) ?? []
    expect(scatterZ5Matches.length).toBeGreaterThanOrEqual(6)
    expect(src).toContain("isSota ? ' · SOTA' : ''")
  })
})
