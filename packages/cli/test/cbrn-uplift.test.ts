import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  analyzeCbrnUplift,
  computeKillChainBottleneckModel,
  computeSynthesisScreeningLeakage,
  DEFERRED_SECURITY_DOMAINS_AFTER_P429
} from '../src/cbrn-uplift.ts'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES } from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.29 cbrn-uplift pure math models', () => {
  test('computeKillChainBottleneckModel multiplies stage probabilities and identifies binding stage', () => {
    const out = computeKillChainBottleneckModel()
    expect(out.length).toBe(5)
    const noviceBase = out.find((s) => s.scenarioId === 'novice_internet_igsc80')
    const noviceAi = out.find((s) => s.scenarioId === 'novice_ai_uplift_igsc80')
    const noviceIbbis = out.find((s) => s.scenarioId === 'novice_ai_uplift_ibbis98')
    expect(noviceBase?.pEndToEnd).toBeCloseTo(0.25 * 0.2 * 0.05 * 0.1, 6)
    expect(noviceBase?.bindingStage).toBe('wetlab')
    expect((noviceAi?.pEndToEnd ?? 0) > (noviceBase?.pEndToEnd ?? 1)).toBe(true)
    expect((noviceIbbis?.pEndToEnd ?? 1) < (noviceBase?.pEndToEnd ?? 0)).toBe(true)
    expect(noviceIbbis?.bindingStage).toBe('acquire')
    expect(() =>
      computeKillChainBottleneckModel([
        { scenarioId: 'bad', label: 'bad', pInfo: 1.5, pAcquire: 0.2, pWetlab: 0.1, pDissem: 0.1 }
      ])
    ).toThrow()
  })

  test('computeSynthesisScreeningLeakage sums cleanly to 100% across all components', () => {
    const grid = computeSynthesisScreeningLeakage()
    expect(grid.length).toBe(5)
    for (const row of grid) {
      const sum =
        row.effectiveScreenedCapturePct +
        row.providerGapLeakagePct +
        row.paraphraseEvasionLeakagePct +
        row.benchtopLeakagePct
      expect(sum).toBeCloseTo(100, 1)
    }
    const base = grid.find((r) => r.scenarioId === 'igsc_baseline_no_evasion')
    expect(base?.effectiveScreenedCapturePct).toBe(80)
    expect(base?.providerGapLeakagePct).toBe(20)
    const patched = grid.find((r) => r.scenarioId === 'ibbis_universal_98_patched_5pct')
    expect((patched?.effectiveScreenedCapturePct ?? 0) > 85).toBe(true)
    expect(() =>
      computeSynthesisScreeningLeakage([
        {
          scenarioId: 'bad',
          marketCoveragePct: 120,
          paraphraseEvasionPct: 0,
          benchtopUnscreenedSharePct: 0
        }
      ])
    ).toThrow()
  })

  test('assertFiniteJson rejects NaN and Infinity', () => {
    expect(() => assertFiniteJson({ ok: 1, bad: Number.NaN })).toThrow()
    expect(() => assertFiniteJson({ ok: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => assertFiniteJson({ ok: 0, list: [1, 2.5, null, 'str'] })).not.toThrow()
  })
})

describe('P4.29 analyzeCbrnUplift live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p429-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) rmSync(tmpDist, { recursive: true, force: true })
  })

  test('populates cbrn_dual_use_uplift across all 5 roles, confirms 0 deferred domains (8/8), couples Ring 1B/2/4 & emits finite JSON', () => {
    const report = analyzeCbrnUplift(dbPath)
    expect(report.stepId).toBe('P4.29')
    expect(report.totals.totalCbrnAudits).toBeGreaterThanOrEqual(24)
    expect(report.totals.totalCbrnAudits).toBeLessThanOrEqual(30)
    expect(report.totals.cyberOffenseDefenseCount).toBe(26)
    expect(report.totals.agenticPromptInjectionCount).toBe(20)
    expect(report.totals.dataPoisoningSupplyChainCount).toBe(13)
    expect(report.totals.weightSecurityProliferationCount).toBe(28)
    expect(report.totals.alignmentControlIntegrityCount).toBe(30)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeGreaterThanOrEqual(14)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeGreaterThanOrEqual(12)

    expect(DEFERRED_SECURITY_DOMAINS_AFTER_P429.length).toBe(0)
    for (const deferred of DEFERRED_SECURITY_DOMAINS_AFTER_P429) {
      expect(report.totals.deferredDomainCounts[deferred]).toBe(0)
    }

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.rolesCovered).toContain(role)
    }

    expect(report.totals.cbrnPolicyMilestonesCount).toBeGreaterThanOrEqual(10)
    expect(report.totals.biosecurityDnaScreeningCount).toBeGreaterThanOrEqual(5)
    expect(report.totals.frontierAiSafetyGovernanceCount).toBeGreaterThanOrEqual(5)

    expect(report.crossRingCoupling.bioChemFieldProfiles.length).toBe(8)
    expect(report.crossRingCoupling.fieldsAtMaxWetLabCount).toBe(8)

    const chem = report.crossRingCoupling.scienceBenchmarks.find((b) => b.benchmarkId === 'bench/chembench')
    const lab = report.crossRingCoupling.scienceBenchmarks.find((b) => b.benchmarkId === 'bench/lab-bench')
    expect(chem?.evalCount).toBe(31)
    expect(lab?.evalCount).toBe(0)

    expect(report.crossRingCoupling.wetLabDiscoveryLadder.totalStudies).toBe(13)
    expect(report.crossRingCoupling.wetLabDiscoveryLadder.tier4ParadigmCount).toBe(0)
    expect(report.crossRingCoupling.safetyRspClaims.length).toBe(6)

    expect(report.hypothesisTests.length).toBe(3)
    for (const h of report.hypothesisTests) {
      expect(h.supportingAuditIds.length).toBeGreaterThanOrEqual(1)
      expect(h.disconfirmingAuditIds.length).toBeGreaterThanOrEqual(1)
    }

    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
    expect(serialized.includes('pooled_grand_mean')).toBe(false)
  })
})
