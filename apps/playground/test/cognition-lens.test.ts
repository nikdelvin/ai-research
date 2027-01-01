import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  analyzeCognition,
  kendallTauB as refKendall,
  computeLeaveOneOutSpearman as refLoo,
  computeMidranks as refMidranks,
  pearsonCorrelation as refPearson,
  spearmanRho as refSpearman
} from '../../../packages/cli/src/cognition-analysis.ts'
import { scoreForecasts } from '../../../packages/cli/src/forecast-scorer.ts'
import { fitSimpleOls as refFitSimpleOls } from '../../../packages/cli/src/ring1a-analysis.ts'
import { LENSES } from '../src/config/lenses.ts'
import { buildCognitionData, QUARANTINED_P804_SOURCE_IDS } from '../src/data/builders/cognition.ts'
import {
  DIST_DB_PATH,
  GENERATED_DATA_DIR,
  MAX_ROUTE_SLICE_BYTES,
  PLAYGROUND_ROOT,
  REPO_ROOT,
  writeGeneratedSlice
} from '../src/data/builders/shared.ts'
import {
  analyzeSubsystemSubset,
  buildBandwidthCsvRows,
  buildEcologicalCsvRows,
  buildForecastsCsvRows,
  buildSubsystemsCsvRows,
  computeGenomicCompressionRatios,
  computeLeaveOneOutSpearman,
  computeMidranks,
  computeWallSocketBitsPerJoule,
  filterBandwidthRows,
  filterEcologicalRows,
  filterForecasts,
  filterSubsystems,
  fitSimpleOls,
  kendallTauB,
  pearsonCorrelation,
  scaleSiliconBitsPerSec,
  sourceArchiveHref,
  spearmanRho,
  unpackBandwidth,
  unpackEcologicalCrossRef,
  unpackFindings,
  unpackForecasts,
  unpackMilestones,
  unpackSubsystems
} from '../src/features/cognition/cognition-engine.ts'
import { findForbiddenPatternHits } from '../src/lib/build-hygiene.ts'

const POP_NEURO_RE =
  /\b(left[- ]brained|right[- ]brained|triune brain|10% of the brain|reptilian brain|dopamine detox)\b/i

describe('apps/playground P12.11 Lens 10 (/lens/10-cognition)', () => {
  const cachedData = buildCognitionData()

  test('LENSES[9] is live with v_brain_subsystems at [0] and 15 total lenses', () => {
    const tenth = LENSES[9]
    expect(tenth?.slug).toBe('10-cognition')
    expect(tenth?.status).toBe('live')
    expect(tenth?.primaryViews[0]).toBe('v_brain_subsystems')
    expect(LENSES.length).toBe(15)
  })

  test('buildCognitionData matches live SQLite, both canonical Ring 3C analyzers, nulls, signs, and quarantine', () => {
    const report = analyzeCognition(DIST_DB_PATH)
    const slice = scoreForecasts(DIST_DB_PATH).cognitionSlice
    const m = cachedData.meta

    // Core counts
    expect(m.subsystemCount).toBe(12)
    expect(m.modalityCount).toBe(11)
    expect(m.bucketCount).toBe(5)
    expect(m.genomicPriorSplitCount).toBe(4)
    expect(m.linkedSubsystemCount).toBe(12)
    expect(m.bandwidthCount).toBe(59)
    expect(m.pairedBandwidthCount).toBe(report.bandwidthAtlas.pairedRows)
    expect(m.pairedBandwidthCount).toBe(16)
    expect(m.humanOnlyBaselineCount).toBe(25)
    expect(m.rctCount).toBe(18)
    expect(m.rctPositiveCount).toBe(9)
    expect(m.rctNegativeCount).toBe(9)
    expect(m.comparatorModelCount).toBe(6)
    expect(m.forecastCount).toBe(27)
    expect(m.preregisteredForecastCount).toBe(17)
    expect(m.externalForecastCount).toBe(10)
    expect(m.prospectiveBrierNullCount).toBe(17)
    expect(m.resolvedForecastCount).toBe(5)
    expect(m.findingCount).toBe(6)
    expect(m.milestoneCount).toBe(16)
    expect(m.ecologicalCrossRefCount).toBe(24)
    expect(m.quarantinedSourceCount).toBe(4)
    expect(m.bciTrialCount).toBe(4)
    expect(m.vlaLoopCount).toBe(27)

    // Phase 8 provenance & live WAF null-SHA check
    expect(m.phase8SourceCount).toBe(219)
    expect(m.phase8ShaVerifiedCount).toBe(218)
    expect(m.phase8NullShaCount).toBe(1)
    expect(m.phase8NullShaSourceIds).toEqual(['src-p806-mc-4966-neuralink-fda'])
    expect(m.phase8CitedSourceCount).toBe(206)
    expect(m.phase8TotalCitations).toBe(564_110)
    expect(m.linkedSourceCount).toBe(113)
    expect(m.linkedSourceShaVerifiedCount).toBe(113)

    // Anti-pooling & honest null locks
    expect(m.pooledInverseMoravecScore).toBeNull()
    expect(report.pooledInverseMoravecScore).toBeNull()
    expect(m.bitsNullCount).toBe(6)
    expect(m.powerNullCount).toBe(6)
    expect(m.pricingPerfThroughputNonNull).toBe(0)
    expect(m.pricingPerfTtftNonNull).toBe(0)
    expect(m.vlaInterventionNonNullCount).toBe(0)

    // Sign & construct-separation locks
    const er = cachedData.analysis.evolutionaryRecency
    expect(er.spearmanMid).toBeCloseTo(report.evolutionaryRecency.spearmanMid, 4)
    expect(er.exactPermutation.totalPerms).toBe(18_480)
    expect(er.exactPermutation.oneSidedP).toBeCloseTo(0.002219, 6)
    expect(er.ols2FactorOnsetAndPhysical?.r2 ?? 0).toBeCloseTo(0.9369, 3)
    expect(er.ols2FactorStrictMotorSensitivity?.r2 ?? 0).toBeCloseTo(0.8623, 3)
    expect(er.ols2FactorStrictMotorSensitivity?.pValues[2] ?? 0).toBeCloseTo(0.0622, 3)

    const bw = cachedData.analysis.bandwidthAtlas
    expect(bw.powerWattsRow.siliconOverHumanPowerPenaltyX).toBe(70)
    expect(bw.powerWattsRow.humanOverAiEfficiency).toBeCloseTo(0.0143, 4)
    expect(bw.powerWattsRow.interpretation).toBe('power_cost_penalty_not_speedup')
    expect(bw.symbolicKeyboardInterfaceRow.ratio).toBe(25)
    expect(bw.unitBounds.msHumanFaster.humanSpeedupRangeX).toEqual([5, 21.41])

    // Forecast scorecard & exact Murphy residual
    expect(cachedData.forecastSummary.totals.totalRows).toBe(slice.totals.totalRows)
    expect(cachedData.forecastSummary.retrospectiveCognitionCalibration.meanBrier).toBeCloseTo(0.304983, 6)
    expect(cachedData.forecastSummary.retrospectiveCognitionCalibration.brierSkillScore).toBeCloseTo(-0.270762, 6)
    expect(cachedData.forecastSummary.retrospectiveCognitionCalibration.murphyExact).not.toBeNull()
    expect(
      Math.abs(cachedData.forecastSummary.retrospectiveCognitionCalibration.murphyExact?.checkResidual ?? 1)
    ).toBeLessThan(1e-12)

    // Pass 4bh quarantine isolation (0 leaked IDs in bandwidth)
    const bwRows = unpackBandwidth(cachedData.bandwidth, cachedData.dicts)
    const qSet = new Set<string>(QUARANTINED_P804_SOURCE_IDS)
    for (const r of bwRows) {
      expect(qSet.has(r.sourceId)).toBe(false)
      if (r.independentSourceId) expect(qSet.has(r.independentSourceId)).toBe(false)
    }

    // Double-check live SQLite forecast prospective nulls
    const db = new Database(DIST_DB_PATH, { readonly: true })
    try {
      const preregNulls = db
        .query(
          'SELECT COUNT(*) AS c FROM v_cognition_forecast_scorecard WHERE is_preregistered = 1 AND brier_score IS NULL'
        )
        .get() as { readonly c: number }
      expect(preregNulls.c).toBe(17)
    } finally {
      db.close()
    }
  }, 30_000)

  test('pure-TS statistical, Shannon entropy, PUE energy, and genomic compression math match CLI (<= 1e-6)', () => {
    const subs = unpackSubsystems(cachedData.subsystems, cachedData.dicts)
    const ids = subs.map((s) => s.id)
    const xs = subs.map((s) => Math.log10(s.onsetMid))
    const ys = subs.map((s) => s.moravecPolarityScore)

    const myRanks = computeMidranks(ys)
    const refRanks = refMidranks(ys)
    expect(myRanks.length).toBe(refRanks.length)
    for (let i = 0; i < myRanks.length; i += 1) {
      expect(Math.abs((myRanks[i] ?? 0) - (refRanks[i] ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    expect(Math.abs(pearsonCorrelation(xs, ys) - refPearson(xs, ys))).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(spearmanRho(xs, ys) - refSpearman(xs, ys))).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(kendallTauB(xs, ys) - refKendall(xs, ys))).toBeLessThanOrEqual(1e-6)

    const myLoo = computeLeaveOneOutSpearman(ids, xs, ys)
    const refL = refLoo(ids, xs, ys)
    expect(Math.abs(myLoo.minRho - refL.minRho)).toBeLessThanOrEqual(1e-6)
    expect(Math.abs(myLoo.maxRho - refL.maxRho)).toBeLessThanOrEqual(1e-6)
    expect(myLoo.entries.length).toBe(refL.entries.length)
    for (let i = 0; i < myLoo.entries.length; i += 1) {
      expect(Math.abs((myLoo.entries[i]?.rho ?? 0) - (refL.entries[i]?.rho ?? 0))).toBeLessThanOrEqual(1e-6)
    }

    const myOls = fitSimpleOls(xs, ys)
    const refOls = refFitSimpleOls(xs, ys)
    expect(myOls).not.toBeNull()
    expect(refOls).not.toBeNull()
    if (myOls && refOls) {
      expect(Math.abs(myOls.slope - refOls.slope)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(myOls.intercept - refOls.intercept)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(myOls.r2 - refOls.r2)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(myOls.seSlope - refOls.seSlope)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(myOls.tSlope - refOls.tSlope)).toBeLessThanOrEqual(1e-6)
      expect(Math.abs(myOls.pSlope - refOls.pSlope)).toBeLessThanOrEqual(1e-6)
    }

    const subsetFull = analyzeSubsystemSubset(subs, 'mid')
    expect(subsetFull.n).toBe(12)
    expect(subsetFull.spearman).toBeCloseTo(cachedData.analysis.evolutionaryRecency.spearmanMid, 4)

    // Shannon entropy scaling & PUE multiplier (human stays fixed at 20 W)
    expect(scaleSiliconBitsPerSec(550, 5.5)).toBe(550)
    expect(scaleSiliconBitsPerSec(550, 10.0)).toBe(1000)
    expect(scaleSiliconBitsPerSec(550, 4.0)).toBe(400)

    const humanRow = cachedData.analysis.bandwidthAtlas.gpuTgpBitsPerJoule.find((r) => r.sourceKind === 'human')
    const siliconRow = cachedData.analysis.bandwidthAtlas.gpuTgpBitsPerJoule.find(
      (r) => r.sourceKind === 'silicon_moe_gpu_tgp_only'
    )
    expect(humanRow).toBeDefined()
    expect(siliconRow).toBeDefined()
    if (humanRow && siliconRow) {
      const hScaled = computeWallSocketBitsPerJoule(humanRow, 10.0, 2.5)
      expect(hScaled.effectiveWatts).toBe(20)
      expect(hScaled.bitsPerJoule).toBeCloseTo(humanRow.bitsPerJoule, 4)

      const sScaled = computeWallSocketBitsPerJoule(siliconRow, 5.5, 2.0)
      expect(sScaled.effectiveWatts).toBe(siliconRow.watts * 2.0)
      expect(sScaled.bitsPerJoule).toBeCloseTo(siliconRow.bitsPerJoule / 2.0, 3)
    }

    // Genomic Bottleneck compression ratios
    const rawRatios = computeGenomicCompressionRatios(cachedData.genomicBottleneck.entries, 'raw_t2t')
    const exonRatios = computeGenomicCompressionRatios(cachedData.genomicBottleneck.entries, 'exons')
    const pakRaw = rawRatios.find((r) => r.entry.id === 'conn-pakkenberg-bartol')
    const pakExon = exonRatios.find((r) => r.entry.id === 'conn-pakkenberg-bartol')
    expect(pakRaw?.ratioVsDenominator ?? 0).toBeGreaterThan(100_000)
    expect((pakExon?.ratioVsDenominator ?? 0) > (pakRaw?.ratioVsDenominator ?? 0) * 60).toBe(true)
  })

  test('pure unpackers, filters, CSV exporters, and source deep links work cleanly', () => {
    const subs = unpackSubsystems(cachedData.subsystems, cachedData.dicts)
    const bw = unpackBandwidth(cachedData.bandwidth, cachedData.dicts)
    const fcst = unpackForecasts(cachedData.forecasts, cachedData.dicts)
    const findings = unpackFindings(cachedData.findings, cachedData.dicts)
    const milestones = unpackMilestones(cachedData.milestones, cachedData.dicts)
    const eco = unpackEcologicalCrossRef(cachedData.ecologicalCrossRef, cachedData.dicts)

    expect(subs.length).toBe(12)
    expect(bw.length).toBe(59)
    expect(fcst.length).toBe(27)
    expect(findings.length).toBe(6)
    expect(milestones.length).toBe(16)
    expect(eco.length).toBe(24)

    expect(filterSubsystems(subs, '', 'embodied_closed_loop').length).toBe(6)
    expect(filterSubsystems(subs, '', 'sensory_feedforward').length).toBe(2)
    expect(filterSubsystems(subs, '', 'symbolic_cultural').length).toBe(4)
    expect(filterBandwidthRows(bw, '', 'cognitive_prosthetic_rct').length).toBe(18)
    expect(filterBandwidthRows(bw, '', 'all', 'watts').length).toBe(1)
    expect(filterForecasts(fcst, '', '2029_2030').length).toBe(7)
    expect(filterEcologicalRows(eco, '', 'developer_software').length).toBe(9)
    expect(filterEcologicalRows(eco, '', 'enterprise_knowledge_work').length).toBe(7)
    expect(filterEcologicalRows(eco, '', 'clinical_medicine').length).toBe(8)

    expect(buildSubsystemsCsvRows(subs).length).toBe(12)
    expect(buildBandwidthCsvRows(bw).length).toBe(59)
    expect(buildForecastsCsvRows(fcst).length).toBe(27)
    expect(buildEcologicalCsvRows(eco).length).toBe(24)
    expect(sourceArchiveHref('src-p801/zador')).toBe('/lens/04-timeline?tab=sources&q=src-p801%2Fzador')
  })

  test('payload stays <= 256,000 B with zero forbidden/pop-neuro hits and locked files intact', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'ai-research-cognition-test-'))
    try {
      const entry = writeGeneratedSlice(tmpDir, 'cognition.json', cachedData)
      expect(entry.bytes).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const livePath = join(GENERATED_DATA_DIR, 'cognition.json')
      expect(statSync(livePath).size).toBeLessThanOrEqual(MAX_ROUTE_SLICE_BYTES)

      const serialized = JSON.stringify(cachedData)
      expect(findForbiddenPatternHits(serialized)).toEqual([])
      expect(cachedData.meta.neurobiologicalPrecisionNotice.length).toBeGreaterThan(40)
      expect(POP_NEURO_RE.test(cachedData.meta.neurobiologicalPrecisionNotice)).toBe(false)
      expect(/\banendophonia\b/i.test(cachedData.meta.neurobiologicalPrecisionNotice)).toBe(false)
      expect(/\banendophasia\b/i.test(cachedData.meta.neurobiologicalPrecisionNotice)).toBe(true)

      const subs = unpackSubsystems(cachedData.subsystems, cachedData.dicts)
      const bw = unpackBandwidth(cachedData.bandwidth, cachedData.dicts)
      const fcst = unpackForecasts(cachedData.forecasts, cachedData.dicts)
      const findings = unpackFindings(cachedData.findings, cachedData.dicts)

      const innerSpeech = subs.find((s) => s.id === 'sub-inner-speech-articulatory-loop')
      expect(innerSpeech?.plasticityNotes).toContain('anendophasia')
      const anendophasiaBw = bw.find((b) => b.obsId === 'bw-inner-speech-anendophasia-bits')
      expect(anendophasiaBw?.populationNotes).toContain('anendophasia')
      for (const q of cachedData.quarantinedSources) {
        expect(/\banendophonia\b/i.test(`${q.quarantineStatus} ${q.quarantineReason}`)).toBe(false)
      }

      for (const s of subs) {
        expect(POP_NEURO_RE.test(`${s.name} ${s.neuroanatomicalRegion} ${s.plasticityNotes}`)).toBe(false)
      }
      for (const b of bw) {
        expect(POP_NEURO_RE.test(`${b.taskOrChannelName} ${b.populationNotes} ${b.counterEvidence}`)).toBe(false)
      }
      for (const f of fcst) {
        expect(POP_NEURO_RE.test(`${f.questionText} ${f.rationaleSummary} ${f.counterEvidenceSummary}`)).toBe(false)
      }
      for (const f of findings) {
        expect(POP_NEURO_RE.test(`${f.title} ${f.headlineClaim} ${f.counterEvidence}`)).toBe(false)
      }

      // Locked files guard
      const dbBuilder = readFileSync(join(REPO_ROOT, 'packages/cli/src/db-builder.ts'), 'utf-8')
      const viewMatches = dbBuilder.match(/CREATE VIEW v_/g) ?? []
      expect(viewMatches.length).toBeGreaterThanOrEqual(86)
      expect(readFileSync(join(PLAYGROUND_ROOT, 'DESIGN_SYSTEM.md'), 'utf-8')).toContain('/lens/10-cognition')
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
