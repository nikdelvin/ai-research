import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES } from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'
import {
  ALL_SECURITY_DOMAINS_POPULATED,
  analyzeIdentityMilitary,
  computeC2DecisionCompressionModel,
  computeIdentityVerificationTaxModel,
  IDENTITY_SECURITY_DOMAIN,
  MILITARY_SECURITY_DOMAIN
} from '../src/identity-military.ts'

const REPO_ROOT = resolve(import.meta.dir, '..', '..', '..')

describe('P4.31 identity-military pure unit calculators', () => {
  test('computeIdentityVerificationTaxModel produces exact residual breach and tax values', () => {
    const out = computeIdentityVerificationTaxModel([
      {
        scenarioId: 'test_base',
        label: 'Test baseline',
        syntheticAttackSharePct: 5,
        rawBiometricBypassRatePct: 20,
        c2paStrippingRatePct: 50,
        hardwareAttestedCoveragePct: 40,
        verificationCostUsdPerTx: 0.5
      }
    ])
    expect(out.length).toBe(1)
    expect(out[0]?.c2paSurvivalEffectivePct).toBe(20)
    expect(out[0]?.residualBreachRatePct).toBe(0.8)
    expect(out[0]?.verificationTaxUsdPerThousandTx).toBe(500)
  })

  test('computeIdentityVerificationTaxModel rejects out-of-range percentages and negative cost', () => {
    expect(() =>
      computeIdentityVerificationTaxModel([
        {
          scenarioId: 'bad_pct',
          label: 'Bad pct',
          syntheticAttackSharePct: 105,
          rawBiometricBypassRatePct: 10,
          c2paStrippingRatePct: 10,
          hardwareAttestedCoveragePct: 10,
          verificationCostUsdPerTx: 0.1
        }
      ])
    ).toThrow()
    expect(() =>
      computeIdentityVerificationTaxModel([
        {
          scenarioId: 'bad_cost',
          label: 'Bad cost',
          syntheticAttackSharePct: 5,
          rawBiometricBypassRatePct: 10,
          c2paStrippingRatePct: 10,
          hardwareAttestedCoveragePct: 10,
          verificationCostUsdPerTx: -0.01
        }
      ])
    ).toThrow()
  })

  test('computeC2DecisionCompressionModel computes exact feasibility ratio and overload flag', () => {
    const out = computeC2DecisionCompressionModel([
      {
        scenarioId: 'ok',
        label: 'Feasible',
        sensorAlertsPerHour: 10,
        humanReviewSecondsPerAlert: 120,
        availableOperators: 2,
        decisionDeadlineSeconds: 600,
        detectorFalsePositiveRatePct: 5
      },
      {
        scenarioId: 'overloaded',
        label: 'Overloaded',
        sensorAlertsPerHour: 180,
        humanReviewSecondsPerAlert: 60,
        availableOperators: 2,
        decisionDeadlineSeconds: 20,
        detectorFalsePositiveRatePct: 10
      }
    ])
    expect(out[0]?.requiredOperators).toBe(0.3333)
    expect(out[0]?.oversightFeasibilityRatio).toBe(5)
    expect(out[0]?.expectedFalsePositivesPerHr).toBe(0.5)
    expect(out[0]?.rubberStampOverloadFlag).toBe(false)

    expect(out[1]?.requiredOperators).toBe(3)
    expect(out[1]?.oversightFeasibilityRatio).toBe(0.3333)
    expect(out[1]?.expectedFalsePositivesPerHr).toBe(18)
    expect(out[1]?.rubberStampOverloadFlag).toBe(true)
  })

  test('computeC2DecisionCompressionModel rejects zero/negative denominators and assertFiniteJson rejects NaN/Infinity', () => {
    expect(() =>
      computeC2DecisionCompressionModel([
        {
          scenarioId: 'bad_op',
          label: 'Zero operators',
          sensorAlertsPerHour: 10,
          humanReviewSecondsPerAlert: 60,
          availableOperators: 0,
          decisionDeadlineSeconds: 120,
          detectorFalsePositiveRatePct: 1
        }
      ])
    ).toThrow()
    expect(() => assertFiniteJson({ bad: Number.NaN })).toThrow()
    expect(() => assertFiniteJson({ bad: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => assertFiniteJson({ ok: 42, nested: [null, 'x', 1.25] })).not.toThrow()
  })
})

describe('P4.31 analyzeIdentityMilitary live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p431-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) rmSync(tmpDist, { recursive: true, force: true })
  })

  test('populates all 8/8 security domains, covers all 5 roles in both P4.31 domains, couples Ring 1B/policy/RCTs & emits finite JSON', () => {
    const report = analyzeIdentityMilitary(dbPath)
    expect(report.stepId).toBe('P4.31')
    expect(report.securityDomainFilters).toEqual([IDENTITY_SECURITY_DOMAIN, MILITARY_SECURITY_DOMAIN])

    expect(report.totals.populatedDomainsCount).toBe(ALL_SECURITY_DOMAINS_POPULATED)
    expect(report.totals.deferredDomainsCount).toBe(0)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeGreaterThanOrEqual(16)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeLessThanOrEqual(22)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeGreaterThanOrEqual(14)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeLessThanOrEqual(18)

    expect(report.totals.cyberOffenseDefenseCount).toBe(26)
    expect(report.totals.agenticPromptInjectionCount).toBe(20)
    expect(report.totals.dataPoisoningSupplyChainCount).toBe(13)
    expect(report.totals.weightSecurityProliferationCount).toBe(28)
    expect(report.totals.cbrnDualUseUpliftCount).toBe(28)
    expect(report.totals.alignmentControlIntegrityCount).toBe(30)

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.identityRolesCovered).toContain(role)
      expect(report.totals.militaryRolesCovered).toContain(role)
    }

    expect(report.totals.realWorldIncidentsConfirmed).toBeGreaterThanOrEqual(1)
    expect(report.totals.p431SociologyIndicatorCount).toBeGreaterThanOrEqual(12)
    expect(report.totals.p431PolicyMilestoneCount).toBeGreaterThanOrEqual(10)
    expect(report.totals.identityPolicyCount).toBeGreaterThanOrEqual(5)
    expect(report.totals.militaryPolicyCount).toBeGreaterThanOrEqual(5)

    const b = report.crossRingCoupling.ring1bTrustAndBots
    expect(b.c2paTotalProductsLatest).toBe(442)
    expect(b.c2paLevel2HardwareGenerators).toBe(12)
    expect(b.c2paTrustListRootCas).toBe(38)
    expect(b.cloudflareHtmlBotGlobalPct).toBe(59.75)
    expect(b.impervaBadBot2025Pct).toBe(40)

    expect(report.crossRingCoupling.cyberPhishingGroundTruth.length).toBe(5)
    expect(
      report.crossRingCoupling.cyberPhishingGroundTruth.some(
        (r) => r.study_id === 'study-bono-2025-phishing-triage-agent-rct' && r.measured_effect_pct === 77
      )
    ).toBe(true)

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
