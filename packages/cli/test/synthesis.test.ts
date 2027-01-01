import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import {
  analyzeSynthesis,
  BAYES_TAU_SWEEP,
  CANONICAL_SYNTHESIS_RINGS,
  DEFAULT_BAYES_TAU,
  formatSynthesisReport,
  POST_P432_MECHANISM_IDS,
  SYNTHESIS_LAMBDA_0
} from '../src/synthesis.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = resolve(REPO_ROOT, 'dist', 'ai-research.sqlite')

describe('Ring X P12.15 cross-domain synthesis CLI engine', () => {
  const report = analyzeSynthesis(DB_PATH)

  test('matches exact live SQLite counts, anti-pooling & Ring X provenance totals', () => {
    expect(report.stepId).toBe('P12.15')
    expect(report.pooledCrossRingVerdictScore).toBeNull()
    expect(report.lambda0).toBe(SYNTHESIS_LAMBDA_0)
    expect(report.activeTau).toBe(DEFAULT_BAYES_TAU)
    expect(report.scopeNotice.length).toBeGreaterThan(40)

    const t = report.totals
    expect(t.mechanismCount).toBe(10)
    expect(t.observedMechanismCount).toBe(8)
    expect(t.partialMechanismCount).toBe(2)
    expect(t.hypothesisMechanismCount).toBe(0)
    expect(t.postP432MechanismCount).toBe(POST_P432_MECHANISM_IDS.length)
    expect(t.findingCount).toBe(119)
    expect(t.distinctStepCount).toBe(109)
    expect(t.inPeriodFindingCount).toBe(67)
    expect(t.postP432FindingCount).toBe(52)
    expect(t.inPeriodFindingCount + t.postP432FindingCount).toBe(t.findingCount)
    expect(t.regimeCount).toBe(5)
    expect(t.blockerCount).toBe(13)
    expect(t.blockerSev5Count).toBe(5)
    expect(t.blockerSev4Count).toBe(7)
    expect(t.blockerSev3Count).toBe(1)
    expect(t.forecastCount).toBe(174)
    expect(t.preregisteredForecastCount).toBe(106)
    expect(t.externalBaselineForecastCount).toBe(68)
    expect(t.resolvedForecastCount).toBe(26)
    expect(t.pairedDivergenceCount).toBe(37)
    expect(t.forecastShaVerifiedCount).toBe(165)
    expect(t.forecastNullShaCount).toBe(9)
    expect(t.mechanismEdgeCount).toBe(386)
    expect(t.findingEdgeCount).toBe(2834)

    expect(report.mechanismPolarityCounts).toEqual({
      balancing: 4,
      reinforcing: 3,
      threshold_phase_shift: 3
    })
    expect(report.findingsByKind).toEqual({
      cross_ring_paradox: 48,
      empirical_law: 54,
      falsified_myth: 1,
      methodological_artifact: 6,
      policy_or_macro_verdict: 10
    })
    expect(report.findingsByTier).toEqual({
      E1: 54,
      E2: 7,
      E3: 3,
      E4: 43,
      E5: 12
    })
    expect(report.findingsByConfidence).toEqual({
      high: 110,
      moderate: 9
    })

    expect(report.provenance.mechanisms.uniqueSources).toBe(377)
    expect(report.provenance.mechanisms.shaVerified).toBe(370)
    expect(report.provenance.mechanisms.nullSha).toBe(7)
    expect(report.provenance.findings.uniqueSources).toBe(2552)
    expect(report.provenance.findings.shaVerified).toBe(2513)
    expect(report.provenance.findings.nullSha).toBe(39)
    expect(report.provenance.union.uniqueSources).toBe(2557)
    expect(report.provenance.union.shaVerified).toBe(2518)
    expect(report.provenance.union.nullSha).toBe(39)
    expect(report.provenance.union.openCards).toBe(23)
    expect(report.provenance.union.digests).toBe(2534)
    expect(report.provenance.union.citationIndexed).toBe(1198)
    expect(report.provenance.union.totalCitations).toBe(3_993_870)
  })

  test('computes directed ring graph, degrees, roles & 4-ring Tarjan SCC', () => {
    const g = report.ringGraph
    expect(g.nodeCount).toBe(CANONICAL_SYNTHESIS_RINGS.length)
    expect(g.directedEdgeCount).toBe(36)
    expect(g.uniquePairCount).toBe(29)
    expect(g.sccCount).toBe(8)
    expect(g.feedbackCore).toEqual(['1A', '1B', '3C', '3D'])

    const nodeByRing = new Map(g.nodes.map((n) => [n.ring, n]))
    expect(nodeByRing.get('1A')?.outDegree).toBe(7)
    expect(nodeByRing.get('1A')?.inDegree).toBe(3)
    expect(nodeByRing.get('3B')?.outDegree).toBe(6)
    expect(nodeByRing.get('3B')?.inDegree).toBe(0)
    expect(nodeByRing.get('3B')?.role).toBe('driver')
    expect(nodeByRing.get('2')?.inDegree).toBe(9)
    expect(nodeByRing.get('2')?.outDegree).toBe(0)
    expect(nodeByRing.get('2')?.role).toBe('sink')
    expect(nodeByRing.get('4')?.inDegree).toBe(8)
    expect(nodeByRing.get('4')?.outDegree).toBe(0)
    expect(nodeByRing.get('2D')?.inDegree).toBe(4)
    expect(nodeByRing.get('2D')?.outDegree).toBe(0)
  })

  test('satisfies signed Bayesian normalization, BF ratio identity, entropy, KL & jackknife bounds', () => {
    const allTracks = [
      report.bayesian.tracksActive.uniform_all_10,
      report.bayesian.tracksActive.prereg_2030_post_p432,
      report.bayesian.tracksActive.prereg_2040_post_p432,
      ...report.bayesian.tauSweepUniform,
      ...report.bayesian.tauSweepPrereg2030,
      ...report.bayesian.tauSweepPrereg2040
    ]

    for (const track of allTracks) {
      const sumPrior = track.prior.reduce((a, b) => a + b, 0)
      const sumPost = track.posterior.reduce((a, b) => a + b, 0)
      expect(Math.abs(sumPrior - 1)).toBeLessThanOrEqual(1e-5)
      expect(Math.abs(sumPost - 1)).toBeLessThanOrEqual(1e-5)
      expect(track.entropyBits).toBeGreaterThanOrEqual(0)
      expect(track.entropyBits).toBeLessThanOrEqual(Math.log2(5) + 1e-5)
      expect(track.klDivergenceBits).toBeGreaterThanOrEqual(0)
      expect(Math.abs((track.bayesFactorsVsA[0] ?? 0) - 1)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs((track.oddsVsA[0] ?? 0) - 1)).toBeLessThanOrEqual(1e-6)

      for (let i = 0; i < 5; i += 1) {
        const priorRatio = (track.prior[i] ?? 0) / (track.prior[0] ?? 1)
        const postRatio = (track.posterior[i] ?? 0) / (track.posterior[0] ?? 1)
        const expectedPostRatio = priorRatio * (track.bayesFactorsVsA[i] ?? 0)
        // Rounding posterior[0] to 1e-6 magnifies ratio rounding by ~1/p_A (e.g. ~83x when p_A=0.012)
        expect(Math.abs(postRatio - expectedPostRatio)).toBeLessThanOrEqual(5e-4)
        expect(Math.abs(postRatio - expectedPostRatio) / Math.max(postRatio, 1)).toBeLessThanOrEqual(1e-4)
      }
    }

    const u = report.bayesian.tracksActive.uniform_all_10
    expect(u.activeMechanismCount).toBe(10)
    expect(u.posterior.map((p) => Number((p * 100).toFixed(2)))).toEqual([5.32, 25.56, 16.59, 26.65, 25.89])
    expect(u.entropyBits).toBeCloseTo(2.1711, 3)
    expect(u.klDivergenceBits).toBeCloseTo(0.1508, 3)

    const uLow = report.bayesian.tauSweepUniform.find((t) => t.tau === BAYES_TAU_SWEEP[0])
    const uHigh = report.bayesian.tauSweepUniform.find((t) => t.tau === BAYES_TAU_SWEEP[2])
    expect(uLow?.posterior[0]).toBeGreaterThan(u.posterior[0] ?? 0)
    expect(uHigh?.posterior[0]).toBeLessThan(u.posterior[0] ?? 1)

    const p30 = report.bayesian.tracksActive.prereg_2030_post_p432
    expect(p30.activeMechanismCount).toBe(4)
    expect(p30.posterior.map((p) => Number((p * 100).toFixed(2)))).toEqual([3.37, 35.82, 14.49, 23.36, 22.97])
    expect(p30.entropyBits).toBeCloseTo(2.0766, 3)
    expect(p30.klDivergenceBits).toBeCloseTo(0.0146, 3)

    const p40 = report.bayesian.tracksActive.prereg_2040_post_p432
    expect(p40.activeMechanismCount).toBe(4)
    expect(p40.posterior.map((p) => Number((p * 100).toFixed(2)))).toEqual([8.28, 33.03, 24.81, 18.46, 15.41])
    expect(p40.entropyBits).toBeCloseTo(2.1902, 3)
    expect(p40.klDivergenceBits).toBeCloseTo(0.0274, 3)

    for (const r of report.bayesian.lomoUniformActive) {
      expect(r.minPosterior).toBeLessThanOrEqual(r.maxPosterior)
    }
    const lomoA = report.bayesian.lomoUniformActive[0]
    expect(lomoA?.minPosterior).toBeCloseTo(0.0537, 3)
    expect(lomoA?.maxPosterior).toBeCloseTo(0.0655, 3)

    const loroA = report.bayesian.loroUniformActive[0]
    expect(loroA?.minPosterior).toBeCloseTo(0.054, 3)
    expect(loroA?.maxPosterior).toBeCloseTo(0.1415, 3)
  })

  test('audits signed-vs-unsigned polarity separation and exact link-coverage gaps', () => {
    const regA = report.signedVsUnsignedRegimes.find((r) => r.regimeId === 'regime-a-fast-rsi')
    expect(regA?.favorsCount).toBe(0)
    expect(regA?.opposesCount).toBe(8)
    expect(regA?.unsignedFindingCount).toBe(9)

    expect(report.linkGaps.findingsWithoutMechanisms.length).toBe(7)
    expect(report.linkGaps.findingsWithoutBlockers.length).toBe(3)
    expect(report.linkGaps.findingsWithoutRegimes.length).toBe(3)
    expect(report.linkGaps.findingsMissingPaper12.length).toBe(5)
    expect(report.linkGaps.blockersWithoutMechanisms).toEqual([
      { id: 'blk/ood-algorithmic-novelty', findingCount: 8, forecastCount: 19 }
    ])
  })

  test('filters via CLI options, formats text summary, and rejects invalid --tau', () => {
    const filtered = analyzeSynthesis(DB_PATH, {
      ring: '1A',
      kind: 'empirical_law',
      tier: 'E1',
      tau: 0.75
    })
    expect(filtered.activeTau).toBe(0.75)
    expect(filtered.filtered.findingCount).toBeGreaterThan(0)
    expect(filtered.filtered.findingCount).toBeLessThan(119)
    expect(filtered.filtered.mechanismCount).toBeGreaterThan(0)

    const byMech = analyzeSynthesis(DB_PATH, { mechanism: 'mech-deflation-capex-margin-squeeze' })
    expect(byMech.filtered.mechanismCount).toBe(1)

    const byRegime = analyzeSynthesis(DB_PATH, { regime: 'regime-a-fast-rsi' })
    expect(byRegime.filtered.mechanismCount).toBe(8)
    expect(byRegime.filtered.findingCount).toBe(9)

    const text = formatSynthesisReport(report)
    expect(text).toContain('pooledCrossRingVerdictScore = null')
    expect(text).toContain('core=[1A, 1B, 3C, 3D]')

    expect(() => analyzeSynthesis(DB_PATH, { tau: 0 })).toThrow(/Invalid --tau/)
    expect(() => analyzeSynthesis(DB_PATH, { tau: 2.5 })).toThrow(/Invalid --tau/)

    const cliProc = Bun.spawnSync(
      ['bun', 'packages/cli/src/index.ts', 'synthesis', '--ring', '1A', '--kind', 'empirical_law', '--json'],
      { cwd: REPO_ROOT }
    )
    expect(cliProc.exitCode).toBe(0)
    const parsed = JSON.parse(new TextDecoder().decode(cliProc.stdout)) as {
      pooledCrossRingVerdictScore: null
      filtered: { findingCount: number }
    }
    expect(parsed.pooledCrossRingVerdictScore).toBeNull()
    expect(parsed.filtered.findingCount).toBeGreaterThan(0)

    const badProc = Bun.spawnSync(['bun', 'packages/cli/src/index.ts', 'synthesis', '--tau', '9'], { cwd: REPO_ROOT })
    expect(badProc.exitCode).toBe(1)
  })
})
