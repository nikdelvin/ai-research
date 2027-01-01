import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scoreForecasts } from '../../../packages/cli/src/forecast-scorer.ts'
import { analyzeSynthesis } from '../../../packages/cli/src/synthesis.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildSearchIndexData } from '../src/data/builders/overview.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  PUBLIC_SYNTHESIS_DATA_DIR,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import { buildSynthesisData } from '../src/data/builders/synthesis.ts'
import {
  blockerTrajectoryHref,
  buildBlockerCsvRows,
  buildFindingCsvRows,
  buildForecastDivergenceCsvRows,
  buildMechanismCsvRows,
  computeDirectedRingGraphClient,
  computeInteractiveBayesianTrack,
  computeLomoRanges,
  computeLoroRanges,
  filterBlockers,
  filterFindings,
  filterMechanisms,
  getPriorVector,
  ringToLensHref,
  sourceArchiveHref,
  stepToLensHref,
  unpackFindingDetailTuple,
  unpackFindings
} from '../src/features/synthesis/synthesis-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

describe('apps/playground P12.15 Lens 14 (/lens/14-synthesis)', () => {
  const output = buildSynthesisData()
  const { core, shards } = output
  const cliReport = analyzeSynthesis(DIST_DB_PATH)
  const forecastReport = scoreForecasts(DIST_DB_PATH)

  test('LENSES[13] is live with v_synthesis_findings at [0] and Cmd+K deep links stay under 256 KB', () => {
    const fourteenth = LENSES[13]
    expect(fourteenth?.slug).toBe('14-synthesis')
    expect(fourteenth?.status).toBe('live')
    expect(fourteenth?.primaryViews[0]).toBe('v_synthesis_findings')
    expect(LENSES.length).toBe(15)

    const searchIndex = buildSearchIndexData()
    const findingItems = searchIndex.items.filter((i) => i.kind === 'finding')
    expect(findingItems.length).toBe(119)
    for (const item of findingItems) {
      expect(item.href).toBe(`/lens/14-synthesis?section=findings&findingId=${encodeURIComponent(item.id)}`)
    }
    const serialized = `${JSON.stringify(searchIndex)}\n`
    expect(Buffer.byteLength(serialized, 'utf-8')).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
  })

  test('buildSynthesisData matches live SQLite, analyzeSynthesis & scoreForecasts invariants', () => {
    const t = core.meta.totals
    expect(core.meta.pooledCrossRingVerdictScore).toBeNull()
    expect(core.meta.scopeNotice.length).toBeGreaterThan(40)
    expect(t.mechanismCount).toBe(cliReport.totals.mechanismCount)
    expect(t.findingCount).toBe(119)
    expect(t.inPeriodFindingCount).toBe(67)
    expect(t.postP432FindingCount).toBe(52)
    expect(t.regimeCount).toBe(5)
    expect(t.blockerCount).toBe(13)
    expect(t.forecastCount).toBe(forecastReport.totals.totalForecasts)
    expect(t.forecastCount).toBe(174)
    expect(core.meta.provenance.union).toEqual(cliReport.provenance.union)
    expect(core.meta.provenance.union.uniqueSources).toBe(2557)
    expect(core.meta.provenance.union.shaVerified).toBe(2518)
    expect(core.meta.provenance.union.nullSha).toBe(39)
    expect(core.meta.provenance.union.totalCitations).toBe(3_993_870)
    expect(core.mechanisms.length).toBe(10)
    expect(core.findings.length).toBe(119)
    expect(core.regimes.length).toBe(5)
    expect(core.blockers.length).toBe(13)
    expect(shards.length).toBe(3)
    expect(shards.reduce((acc, s) => acc + s.count, 0)).toBe(119)
  })

  test('client pure-TS synthesis-engine matches CLI Bayesian tracks, BF, H, D_KL, jackknifes & Tarjan SCCs <= 1e-6', () => {
    const trackIds = ['uniform_all_10', 'prereg_2030_post_p432', 'prereg_2040_post_p432'] as const
    for (const trackId of trackIds) {
      const cliSweeps =
        trackId === 'uniform_all_10'
          ? cliReport.bayesian.tauSweepUniform
          : trackId === 'prereg_2030_post_p432'
            ? cliReport.bayesian.tauSweepPrereg2030
            : cliReport.bayesian.tauSweepPrereg2040
      const prior = getPriorVector(core, trackId)

      for (const cliTrack of cliSweeps) {
        const client = computeInteractiveBayesianTrack(core.mechanisms, prior, trackId, cliTrack.tau)
        expect(client.activeMechanismCount).toBe(cliTrack.activeMechanismCount)
        expect(Math.abs(client.entropyBits - cliTrack.entropyBits)).toBeLessThanOrEqual(1e-6)
        expect(Math.abs(client.klDivergenceBits - cliTrack.klDivergenceBits)).toBeLessThanOrEqual(1e-6)
        for (let i = 0; i < 5; i += 1) {
          expect(Math.abs((client.posterior[i] ?? 0) - (cliTrack.posterior[i] ?? 0))).toBeLessThanOrEqual(1e-6)
          expect(Math.abs((client.bayesFactorsVsA[i] ?? 0) - (cliTrack.bayesFactorsVsA[i] ?? 0))).toBeLessThanOrEqual(
            1e-6
          )
        }
      }
    }

    const uniformPrior = getPriorVector(core, 'uniform_all_10')
    const lomo = computeLomoRanges(core.mechanisms, uniformPrior, 'uniform_all_10', 0.5)
    const loro = computeLoroRanges(core.mechanisms, uniformPrior, 'uniform_all_10', 0.5)
    for (let i = 0; i < 5; i += 1) {
      expect(
        Math.abs((lomo[i]?.minPosterior ?? 0) - (cliReport.bayesian.lomoUniformActive[i]?.minPosterior ?? 0))
      ).toBeLessThanOrEqual(1e-6)
      expect(
        Math.abs((lomo[i]?.maxPosterior ?? 0) - (cliReport.bayesian.lomoUniformActive[i]?.maxPosterior ?? 0))
      ).toBeLessThanOrEqual(1e-6)
      expect(
        Math.abs((loro[i]?.minPosterior ?? 0) - (cliReport.bayesian.loroUniformActive[i]?.minPosterior ?? 0))
      ).toBeLessThanOrEqual(1e-6)
      expect(
        Math.abs((loro[i]?.maxPosterior ?? 0) - (cliReport.bayesian.loroUniformActive[i]?.maxPosterior ?? 0))
      ).toBeLessThanOrEqual(1e-6)
    }

    const clientGraph = computeDirectedRingGraphClient(core.mechanisms)
    expect(clientGraph.nodeCount).toBe(cliReport.ringGraph.nodeCount)
    expect(clientGraph.directedEdgeCount).toBe(cliReport.ringGraph.directedEdgeCount)
    expect(clientGraph.uniquePairCount).toBe(cliReport.ringGraph.uniquePairCount)
    expect(clientGraph.sccCount).toBe(cliReport.ringGraph.sccCount)
    expect(clientGraph.feedbackCore).toEqual(cliReport.ringGraph.feedbackCore)

    // Verify counterfactual mechanism toggles shift posteriors sensibly
    const disabled = computeInteractiveBayesianTrack(core.mechanisms, uniformPrior, 'uniform_all_10', 0.5, {
      'mech-deflation-capex-margin-squeeze': 'disabled'
    })
    expect(disabled.activeMechanismCount).toBe(9)
    const reversed = computeInteractiveBayesianTrack(core.mechanisms, uniformPrior, 'uniform_all_10', 0.5, {
      'mech-deflation-capex-margin-squeeze': 'reversed'
    })
    expect(reversed.posterior[0]).toBeGreaterThan(core.analysis.bayesian.tracksActive.uniform_all_10.posterior[0] ?? 0)
  })

  test('reconstructs all 119 findings & all 2,834 source_ids losslessly across 3 static detail shards', () => {
    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const sqlRows = db
        .query('SELECT * FROM v_synthesis_findings ORDER BY recorded_at DESC, finding_id ASC')
        .all() as Record<string, unknown>[]
      expect(sqlRows.length).toBe(119)

      const coreUnpacked = unpackFindings(core)
      const detailMap = new Map<string, ReturnType<typeof unpackFindingDetailTuple>>()
      for (const shard of shards) {
        for (const tuple of shard.items) {
          const d = unpackFindingDetailTuple(tuple)
          detailMap.set(d.findingId, d)
        }
      }
      expect(detailMap.size).toBe(119)

      let totalSourceEdges = 0
      for (let i = 0; i < sqlRows.length; i += 1) {
        const sql = sqlRows[i]
        const compact = coreUnpacked[i]
        if (!sql || !compact) throw new Error('Missing aligned row')
        const detail = detailMap.get(compact.findingId)
        expect(detail).toBeDefined()
        expect(compact.findingId).toBe(String(sql.finding_id))
        expect(compact.title).toBe(String(sql.title))
        expect(compact.headlineClaim).toBe(String(sql.headline_claim))
        expect(detail?.quantitativeEffectSummary).toBe(String(sql.quantitative_effect_summary))
        expect(detail?.baselineOrPriorRefuted).toBe(
          sql.baseline_or_prior_refuted === null ? null : String(sql.baseline_or_prior_refuted)
        )
        expect(detail?.counterEvidenceAndLimits).toBe(String(sql.counter_evidence_and_limits))
        expect(detail?.falsificationTrigger).toBe(String(sql.falsification_trigger))
        const expectedSources = JSON.parse(String(sql.source_ids)) as string[]
        expect(detail?.sourceIds).toEqual(expectedSources)
        totalSourceEdges += detail?.sourceIds.length ?? 0
      }
      expect(totalSourceEdges).toBe(2834)
    } finally {
      db.close()
    }
  })

  test('stays strictly within 256 KB payload budget (core + shards) & passes hygiene/immutability checks', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-synthesis-test-'))
    try {
      const coreEntry = writeGeneratedSlice(tmpDir, 'synthesis.json', core)
      expect(coreEntry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      expect(findForbiddenPatternHits(readFileSync(join(tmpDir, 'synthesis.json'), 'utf-8'))).toEqual([])

      for (const shard of shards) {
        const sEntry = writeGeneratedSlice(tmpDir, `findings-${shard.shardIndex}.json`, shard)
        expect(sEntry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
        expect(
          findForbiddenPatternHits(readFileSync(join(tmpDir, `findings-${shard.shardIndex}.json`), 'utf-8'))
        ).toEqual([])
      }

      const liveCorePath = join(GENERATED_DATA_DIR, 'synthesis.json')
      expect(existsSync(liveCorePath)).toBe(true)
      expect(statSync(liveCorePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      expect(existsSync(PUBLIC_SYNTHESIS_DATA_DIR)).toBe(true)
      const liveShards = readdirSync(PUBLIC_SYNTHESIS_DATA_DIR).filter((f) => /^findings-\d+\.json$/.test(f))
      expect(liveShards.length).toBe(3)
      for (const file of liveShards) {
        expect(statSync(join(PUBLIC_SYNTHESIS_DATA_DIR, file)).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)
      }
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }

    // Client isolation: zero bun:sqlite / packages/cli imports inside feature slice or route
    const featureDir = join(PLAYGROUND_ROOT, 'src', 'features', 'synthesis')
    const clientFiles = [
      ...readdirSync(featureDir).map((f) => join(featureDir, f)),
      join(PLAYGROUND_ROOT, 'src', 'pages', 'lens', '14-synthesis.astro')
    ]
    for (const file of clientFiles) {
      const src = readFileSync(file, 'utf-8')
      expect(src).not.toContain('bun:sqlite')
      expect(src).not.toContain('packages/cli')
      expect(src).not.toContain('@ai-research/pipeline')
    }

    // Immutability sanity checks
    const dbBuilder = readFileSync(join(REPO_ROOT, 'packages', 'cli', 'src', 'db-builder.ts'), 'utf-8')
    const viewDefs = dbBuilder.match(/CREATE VIEW/g) ?? []
    expect(viewDefs.length).toBeGreaterThanOrEqual(86)
    expect(existsSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'))).toBe(true)
  })

  test('filter, CSV & cross-lens deep-link resolvers work deterministically', () => {
    const unpacked = unpackFindings(core)
    expect(filterFindings(unpacked, { phase: 'in_period' }).length).toBe(67)
    expect(filterFindings(unpacked, { phase: 'post_p432' }).length).toBe(52)
    expect(filterFindings(unpacked, { ring: '1A', kind: 'empirical_law' }).length).toBeGreaterThan(0)
    expect(filterMechanisms(core.mechanisms, '3B', 'all', '').length).toBeGreaterThan(0)
    expect(filterBlockers(core.blockers, 'all', 'ood').length).toBe(1)

    expect(buildFindingCsvRows(unpacked).length).toBe(119)
    expect(buildMechanismCsvRows(core.mechanisms).length).toBe(10)
    expect(buildBlockerCsvRows(core.blockers).length).toBe(13)
    expect(buildForecastDivergenceCsvRows(core.analysis.forecastSummary.pairedDivergences).length).toBe(37)

    expect(ringToLensHref('1A')).toBe('/lens/01-progress')
    expect(ringToLensHref('1B')).toBe('/lens/05-corpora')
    expect(ringToLensHref('2')).toBe('/lens/06-macro')
    expect(ringToLensHref('2B')).toBe('/lens/08-robotics')
    expect(ringToLensHref('2C')).toBe('/lens/12-software-history')
    expect(ringToLensHref('2D')).toBe('/lens/13-saas-apocalypse')
    expect(ringToLensHref('3B')).toBe('/lens/09-people')
    expect(ringToLensHref('3C')).toBe('/lens/10-cognition')
    expect(ringToLensHref('3D')).toBe('/lens/11-evolutionary')
    expect(ringToLensHref('4')).toBe('/lens/07-trajectories')
    expect(stepToLensHref('P4.24')).toBe('/lens/07-trajectories')
    expect(stepToLensHref('P11.08')).toBe('/lens/13-saas-apocalypse')
    expect(sourceArchiveHref('src-abc')).toBe('/lens/04-timeline?tab=sources&q=src-abc')
    expect(blockerTrajectoryHref('blk/ood-algorithmic-novelty')).toBe(
      '/lens/07-trajectories?section=blockers&q=blk%2Food-algorithmic-novelty'
    )
  })
})
