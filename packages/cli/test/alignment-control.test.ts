import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  analyzeAlignmentControl,
  computeAiControlSafetyModel,
  computeMonitorEvasionEnvelope,
  DEFERRED_SECURITY_DOMAINS_AFTER_P430
} from '../src/alignment-control.ts'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES } from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.30 alignment-control pure math models', () => {
  test('computeAiControlSafetyModel computes exact safety/usefulness tradeoffs and rejects invalid inputs', () => {
    const out = computeAiControlSafetyModel()
    expect(out.length).toBe(5)
    const unmonitored = out.find((s) => s.scenarioId === 'unmonitored_baseline')
    const cotDefer = out.find((s) => s.scenarioId === 'cot_monitor_5pct_defer')
    const degraded = out.find((s) => s.scenarioId === 'degraded_obfuscated_monitor')
    expect(unmonitored?.pZeroCatastrophePct).toBeCloseTo((1 - 0.01) ** 50 * 100, 1)
    expect(unmonitored?.auditBudgetUtilizationPct).toBe(0)
    expect((cotDefer?.pZeroCatastrophePct ?? 0) > (unmonitored?.pZeroCatastrophePct ?? 100)).toBe(true)
    expect((cotDefer?.pZeroCatastrophePct ?? 0) > (degraded?.pZeroCatastrophePct ?? 100)).toBe(true)
    expect(cotDefer?.effectiveUsefulnessPct).toBeCloseTo((1 - 0.05 * 0.3) * 100, 2)
    expect(() =>
      computeAiControlSafetyModel([
        {
          scenarioId: 'bad',
          label: 'bad',
          horizonSteps: 0,
          attackRatePerStep: 0.01,
          monitorDetectionProb: 0.5,
          auditBudgetFraction: 0.05,
          deferUsefulnessFactor: 0.7
        }
      ])
    ).toThrow()
    expect(() =>
      computeAiControlSafetyModel([
        {
          scenarioId: 'bad2',
          label: 'bad2',
          horizonSteps: 10,
          attackRatePerStep: 1.2,
          monitorDetectionProb: 0.5,
          auditBudgetFraction: 0.05,
          deferUsefulnessFactor: 0.7
        }
      ])
    ).toThrow()
  })

  test('computeMonitorEvasionEnvelope expands required audit budget monotonically with CoT opacity', () => {
    const grid = computeMonitorEvasionEnvelope()
    expect(grid.length).toBe(5)
    const transparent = grid.find((g) => g.scenarioId === 'cot_transparent_95_tau5')
    const halfOpaque = grid.find((g) => g.scenarioId === 'cot_half_opacity_50_tau5')
    const heavyOpaque = grid.find((g) => g.scenarioId === 'cot_heavy_opacity_80_tau5')
    expect(transparent?.effectiveMonitorRecall).toBeCloseTo(0.95, 4)
    expect(transparent?.baselineAuditFractionB0).toBe(0)
    expect(transparent?.requiredAuditFractionBStar).toBe(0)
    expect(transparent?.auditExpansionMultiplier).toBeNull()
    expect(halfOpaque?.effectiveMonitorRecall).toBeCloseTo(0.475, 4)
    expect(halfOpaque?.baselineAuditFractionB0).toBe(0)
    expect(halfOpaque?.auditExpansionMultiplier).toBeNull()
    expect((halfOpaque?.requiredAuditFractionBStar ?? 0) > 0.85).toBe(true)
    expect((heavyOpaque?.requiredAuditFractionBStar ?? 0) > (halfOpaque?.requiredAuditFractionBStar ?? 1)).toBe(true)
    expect(() =>
      computeMonitorEvasionEnvelope([
        {
          scenarioId: 'bad',
          baseMonitorRecall: 0.9,
          cotOpacityFraction: 0.1,
          targetMaxMissRate: 0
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

describe('P4.30 analyzeAlignmentControl live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p430-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) rmSync(tmpDist, { recursive: true, force: true })
  })

  test('populates alignment_control_integrity across all 5 roles, confirms 0 deferred domains (8/8), couples METR/RLVR/RCTs & emits finite JSON', () => {
    const report = analyzeAlignmentControl(dbPath)
    expect(report.stepId).toBe('P4.30')
    expect(report.totals.totalAlignmentAudits).toBeGreaterThanOrEqual(24)
    expect(report.totals.totalAlignmentAudits).toBeLessThanOrEqual(30)
    expect(report.totals.cyberOffenseDefenseCount).toBe(26)
    expect(report.totals.agenticPromptInjectionCount).toBe(20)
    expect(report.totals.dataPoisoningSupplyChainCount).toBe(13)
    expect(report.totals.weightSecurityProliferationCount).toBe(28)
    expect(report.totals.cbrnDualUseUpliftCount).toBe(28)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeGreaterThanOrEqual(14)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeGreaterThanOrEqual(12)

    expect(DEFERRED_SECURITY_DOMAINS_AFTER_P430.length).toBe(0)
    for (const deferred of DEFERRED_SECURITY_DOMAINS_AFTER_P430) {
      expect(report.totals.deferredDomainCounts[deferred]).toBe(0)
    }

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.rolesCovered).toContain(role)
    }

    const v11 = report.crossRingCoupling.metrHorizons.find((v) => v.indexVersion === 'v1.1')
    expect(v11?.modelCount).toBe(26)
    const opus46 = v11?.topGapModels.find((m) => m.modelId === 'anthropic/claude-opus-4.6')
    expect((opus46?.ratio50To80 ?? 0) > 10).toBe(true)

    const spec = report.crossRingCoupling.rlvrFieldSpectrum
    expect(spec.totalFields).toBe(28)
    expect(spec.highRlvr4To5Count).toBe(5)
    expect(spec.midRlvr3Count).toBe(6)
    expect(spec.lowRlvr2Count).toBe(11)
    expect(spec.nonVerifiable1Count).toBe(6)

    expect(report.crossRingCoupling.developerSoftwareRcts.length).toBe(9)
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
