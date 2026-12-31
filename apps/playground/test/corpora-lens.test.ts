import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { analyzeFields } from '../../../packages/cli/src/ring1b-field-analysis.ts'
import { simulateSlopDynamics } from '../../../packages/cli/src/slop-dynamics.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildCorporaData } from '../src/data/builders/corpora.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  buildFieldCsvRows,
  buildOpenCorpusTreemap,
  computeLitigationModalityMatrix,
  computeOpacityCliffSummary,
  filterCoreCountries,
  filterLitigation,
  filterScolary,
  filterUsage,
  sourceArchiveHref,
  unpackCoreCountries,
  unpackCoreTop,
  unpackFields,
  unpackLitigation,
  unpackOpenCorpora,
  unpackOpenMixes,
  unpackOpenWaterfalls,
  unpackScolary,
  unpackUsage
} from '../src/features/corpora/corpora-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

const SHADOW_PAYLOAD_RE =
  /(?:magnet:|\.torrent|\/md5\/|\/download\/|\/book\/|https?:\/\/[^\s"']*(?:annas-archive|libgen|sci-hub|z-lib))/i

describe('apps/playground P12.06 Lens 5 (/lens/05-corpora)', () => {
  test('LENSES[4] is live with v_corpus_universe at [0] and 15 total lenses', () => {
    const fifth = LENSES[4]
    expect(fifth?.slug).toBe('05-corpora')
    expect(fifth?.status).toBe('live')
    expect(fifth?.primaryViews[0]).toBe('v_corpus_universe')
    expect(LENSES.length).toBe(15)
  })

  test('buildCorporaData matches live SQLite, analyzeFields(), and slop-dynamics.ts exactly', () => {
    const refFields = analyzeFields(DIST_DB_PATH)
    const refSlop = simulateSlopDynamics()
    const data = buildCorporaData()
    const m = data.meta

    expect(m.trainingSourceCount).toBe(37)
    expect(data.envelope.combinedWave1PlusSilosMidT).toBe(327.29)
    expect(data.envelope.wave1NonOverlapping28FieldsMidT).toBe(69.29)
    expect(data.envelope.wave1OpenSharePct).toBe(44.57)
    expect(data.envelope.firstPartyPlatformSilosMidT).toBe(258)
    expect(data.envelope.wave2RlvrMidT).toBe(20)
    expect(data.envelope.wave3TelemetryMidT).toBe(7)
    expect(m.rawCatalogWave1MidT).toBe(467.13)

    expect(m.fieldCount).toBe(28)
    expect(m.zeroBenchmarkFieldCount).toBe(6)
    expect(data.fieldStats.corrs.find((c) => c.predictor === 'dcri_score')?.spearman.rho).toBe(0.8307)
    expect(data.fieldStats.pv.find((p) => p.outcome === 'log10_eval_rows')?.fullR2).toBe(0.6004)
    expect(data.fieldStats.pv.find((p) => p.outcome === 'linked_benchmarks')?.fullR2).toBe(0.6244)
    expect(data.fieldStats.pv.find((p) => p.outcome === 'saturated_benchmarks')?.fullR2).toBe(0.5897)
    expect(data.fieldStats.counter).toEqual(refFields.counterEvidence)

    expect(m.openCorporaCount).toBe(23)
    expect(m.openSliceCount).toBe(42)
    expect(m.openMixCount).toBe(333)
    expect(m.usageCount).toBe(96)
    expect(m.usagePreLlama1E1).toBe(16)
    expect(m.usagePostLlama1E1).toBe(25)
    expect(m.usageE4Count).toBe(8)
    expect(m.litigationCount).toBe(46)
    expect(m.litigationJurisdictions).toBe(7)
    expect(m.commonCrawlCount).toBe(131)
    expect(m.commonCrawlPre2022Count).toBe(91)
    expect(m.bookCeilingCount).toBe(11)
    expect(m.qaMonthlyCount).toBe(143)
    expect(data.qaMonthly.every((r) => /^\d{4}-\d{2}$/.test(r[0]))).toBe(true)
    expect(m.qaAnnualCount).toBe(70)
    expect(data.qaAnnual.every((r) => /^\d{4}$/.test(r[0]))).toBe(true)
    expect(m.dpiCount).toBe(120)
    expect(m.botCount).toBe(159)
    expect(m.soMonthlyCollapsePct).toBe(-99.32)
    expect(m.scolaryCount).toBe(335)

    expect(data.slopSim.gerstgrasserAsymptote).toBe(refSlop.gerstgrasserAsymptote)
    expect(data.slopSim.gerstgrasserAsymptote).toBe(1.6449)
    expect(data.slopSim.grayingToVerifiedRatioAtFinal).toBe(170.16)
    expect(data.slopSim.trajectory.length).toBe(21)
    expect(data.wave3Reliability.checkpointed50.checkpointedEndToEndPct).toBe(89.01)
    expect(data.wave3Reliability.mcp50.mcpApiSuccessPct).toBe(90.39)

    // Honest null token rows preserved on training_sources
    const nullSources = data.trainingSources
      .filter((s) => s[6] === null)
      .map((s) => s[0])
      .sort()
    expect(nullSources).toEqual(['src/base-search', 'src/scolary-directory', 'src/wave3-embodied-robotics'])
  })

  test('enforces unpooled deal horizons and complete CORE 16,260 aggregation invariants', () => {
    const data = buildCorporaData()
    expect(data.dealBuckets).toEqual({
      settledUsdM: 1500,
      multiYearCumulativeUsdM: 369,
      annualizedUsdM: 230,
      settledCount: 1,
      multiYearCount: 3,
      annualizedCount: 3
    })

    const countries = unpackCoreCountries(data.coreCountries)
    expect(countries.length).toBe(158)
    expect(countries.reduce((acc, c) => acc + c.totalProviders, 0)).toBe(16260)
    expect(countries.reduce((acc, c) => acc + c.hubs, 0)).toBe(21)
    expect(countries.reduce((acc, c) => acc + c.statsEnrichedCount, 0)).toBe(13)
    expect(countries.find((c) => c.countryIso2 === 'UNKNOWN')?.totalProviders).toBe(3954)

    const top = unpackCoreTop(data.coreTop, data.dicts)
    expect(top.length).toBe(150)
    expect(top.filter((p) => p.category === 'global_or_subject_hub').length).toBe(21)
    expect(top.filter((p) => p.metadataCount !== null).length).toBe(13)
  })

  test('corpora.json fits <= 256,000 B with zero FORBIDDEN_PATTERNS or shadow-library URLs', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-p1206-test-'))
    try {
      const data = buildCorporaData()
      const entry = writeGeneratedSlice(tmpDir, 'corpora.json', data)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(statSync(join(tmpDir, 'corpora.json')).size).toBe(entry.bytes)
      expect(statSync(join(GENERATED_DATA_DIR, 'corpora.json')).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = readFileSync(join(tmpDir, 'corpora.json'), 'utf-8')
      expect(findForbiddenPatternHits(serialized)).toEqual([])
      expect(SHADOW_PAYLOAD_RE.test(serialized)).toBe(false)

      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      expect(dbBuilder).toContain('v_software_saas_forecast_scorecard')
      const designSystem = readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')
      expect(designSystem).toContain('86` SQL / `87` JSON views')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })

  test('pure corpora-engine computes treemaps, opacity cliff, modality matrix, filters & CSV cleanly', () => {
    const data = buildCorporaData()
    const corpora = unpackOpenCorpora(data.openCorpora, data.dicts)
    const waterfalls = unpackOpenWaterfalls(data.openWaterfalls, data.dicts)
    const mixes = unpackOpenMixes(data.openMixes, data.dicts)

    const allTree = buildOpenCorpusTreemap(corpora, waterfalls, mixes, '')
    expect(allTree.length).toBe(23)
    const finewebTree = buildOpenCorpusTreemap(corpora, waterfalls, mixes, 'fineweb')
    expect(finewebTree.length).toBeGreaterThanOrEqual(2)

    const usage = unpackUsage(data.usage, data.dicts)
    const cliff = computeOpacityCliffSummary(usage)
    expect(cliff.find((r) => r.tier === 'E1')).toEqual({ tier: 'E1', preLlama1: 16, postLlama1: 25 })
    expect(cliff.find((r) => r.tier === 'E4')).toEqual({ tier: 'E4', preLlama1: 0, postLlama1: 8 })
    expect(filterUsage(usage, '', 'E4').length).toBe(8)

    const litigation = unpackLitigation(data.litigation, data.dicts)
    const matrix = computeLitigationModalityMatrix(litigation)
    expect(matrix.length).toBe(7)
    expect(matrix.find((r) => r.modality === 'music_audio')?.accelerating).toBe(0)
    expect(matrix.find((r) => r.modality === 'legal_database')?.accelerating).toBe(0)
    expect(matrix.find((r) => r.modality === 'news_journalism')?.accelerating).toBe(0)
    expect(matrix.reduce((acc, r) => acc + r.settledUsdM, 0)).toBe(1500)
    expect(filterLitigation(litigation, '', 'books', 'US').length).toBeGreaterThan(0)

    const scolary = unpackScolary(data.scolary, data.dicts)
    expect(filterScolary(scolary, '', 'Exploring', 'all').length).toBe(136)
    expect(filterCoreCountries(unpackCoreCountries(data.coreCountries), 'UNKNOWN').length).toBe(1)

    const fields = unpackFields(data.fields, data.dicts)
    expect(buildFieldCsvRows(fields).length).toBe(28)
    expect(sourceArchiveHref('src/bartz-2026')).toBe('/lens/04-timeline?tab=sources&q=src%2Fbartz-2026')
  })
})
