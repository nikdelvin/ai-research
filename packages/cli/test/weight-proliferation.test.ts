import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES } from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'
import {
  analyzeWeightsProliferation,
  computeProliferationShelfLife,
  computeWeightExfilEnvelopes,
  DEFERRED_SECURITY_DOMAINS_AFTER_P428,
  summarizeWeightAuditsByRole
} from '../src/weight-proliferation.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

describe('P4.28 weight-proliferation pure calculations', () => {
  test('computeWeightExfilEnvelopes computes exact decimal TB, egress transfer hours, and 8 TB NVMe counts', () => {
    const envs = computeWeightExfilEnvelopes(
      [671, 2000],
      [
        { label: 'FP16', bytesPerParam: 2 },
        { label: 'FP8', bytesPerParam: 1 }
      ],
      [0.1, 10],
      8
    )
    const fp8 = envs.find((e) => e.paramsB === 671 && e.precisionLabel === 'FP8')
    expect(fp8?.checkpointSizeTb).toBe(0.671)
    expect(fp8?.physicalNvmeDrives8Tb).toBe(1)
    const at01g = fp8?.egressTimes.find((t) => t.linkGbps === 0.1)
    const at10g = fp8?.egressTimes.find((t) => t.linkGbps === 10)
    // 0.671 TB = 5.368e12 bits -> / 1e8 bps = 53680 s = 14.9111 h
    expect(at01g?.transferHours).toBe(14.9111)
    expect(at10g?.transferHours).toBe(0.1491)

    const big = envs.find((e) => e.paramsB === 2000 && e.precisionLabel === 'FP16')
    expect(big?.checkpointSizeTb).toBe(4)
    expect(big?.physicalNvmeDrives8Tb).toBe(1)
    expect(big?.egressTimes.find((t) => t.linkGbps === 0.1)?.transferHours).toBe(88.8889)
  })

  test('computeProliferationShelfLife returns exact min/median/max ignoring null thresholds', () => {
    const sl = computeProliferationShelfLife([
      {
        thresholdEci: 135,
        closedDate: '2024-09-12',
        closedModelId: 'openai/o1-mini',
        closedEci: 135,
        openAnyDate: '2025-01-20',
        openAnyModelId: 'deepseek/deepseek-r1',
        openAnyParamsTotalB: 671,
        openAnyLicense: 'MIT',
        openPermissiveDate: '2025-01-20',
        openPermissiveModelId: 'deepseek/deepseek-r1',
        consumer24GbDate: '2025-03-05',
        consumer24GbModelId: 'alibaba-qwen/qwq-32b',
        consumer24GbParamsTotalB: 32,
        prosumer128GbDate: '2025-03-05',
        prosumer128GbModelId: 'alibaba-qwen/qwq-32b',
        prosumer128GbParamsTotalB: 32,
        lag1AnyMonths: 4.3,
        lag1PermissiveMonths: 4.3,
        lag2Consumer24GbMonths: 1.5,
        lag2Prosumer128GbMonths: 1.5,
        totalClosedToConsumer24GbMonths: 5.7,
        totalClosedToProsumer128GbMonths: 5.7
      },
      {
        thresholdEci: 150,
        closedDate: '2025-08-07',
        closedModelId: 'openai/gpt-5',
        closedEci: 150,
        openAnyDate: '2026-04-07',
        openAnyModelId: 'zhipu-ai/glm-5.1',
        openAnyParamsTotalB: 754,
        openAnyLicense: 'MIT',
        openPermissiveDate: '2026-04-07',
        openPermissiveModelId: 'zhipu-ai/glm-5.1',
        consumer24GbDate: null,
        consumer24GbModelId: null,
        consumer24GbParamsTotalB: null,
        prosumer128GbDate: null,
        prosumer128GbModelId: null,
        prosumer128GbParamsTotalB: null,
        lag1AnyMonths: 8.0,
        lag1PermissiveMonths: 8.0,
        lag2Consumer24GbMonths: null,
        lag2Prosumer128GbMonths: null,
        totalClosedToConsumer24GbMonths: null,
        totalClosedToProsumer128GbMonths: null
      }
    ])
    expect(sl.thresholdsEvaluated).toBe(2)
    expect(sl.eciRange).toEqual([135, 150])
    expect(sl.lag1Any).toEqual({ n: 2, minMonths: 4.3, medianMonths: 6.15, maxMonths: 8 })
    expect(sl.lag2Consumer24Gb).toEqual({ n: 1, minMonths: 1.5, medianMonths: 1.5, maxMonths: 1.5 })
  })

  test('summarizeWeightAuditsByRole never pools incompatible units', () => {
    const out = summarizeWeightAuditsByRole([
      {
        audit_id: 'a',
        security_domain: 'weight_security_proliferation',
        asymmetry_role: 'offense_capability',
        evaluator_name: 'Test',
        evaluator_org_id: null,
        evaluator_org_name: null,
        target_system: 'Sys',
        target_model_id: null,
        evaluated_at: '2024-01-01',
        eval_framework: 'FW',
        threat_vector_summary: 'Summary text long enough.',
        empirical_metric_name: 'm1',
        empirical_metric_value: 20,
        empirical_metric_unit: 'usd',
        baseline_metric_value: null,
        baseline_metric_unit: null,
        computed_ratio_to_baseline: null,
        computed_delta_vs_baseline: null,
        baseline_comparison_notes: 'Notes long enough.',
        defensive_countermeasure_maturity: 'partial_mitigation',
        real_world_incident_confirmed: 0,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        regulatory_capture_or_hype_notes: null,
        counter_evidence_summary: 'Counter long enough.',
        linked_blocker_ids: '[]',
        source_id: 'src-a',
        primary_source_url: 'https://example.com/a',
        primary_source_sha256: 'abc',
        independent_source_id: null,
        independent_source_url: null,
        independent_source_sha256: null
      },
      {
        audit_id: 'b',
        security_domain: 'weight_security_proliferation',
        asymmetry_role: 'offense_capability',
        evaluator_name: 'Test',
        evaluator_org_id: null,
        evaluator_org_name: null,
        target_system: 'Sys',
        target_model_id: null,
        evaluated_at: '2024-01-01',
        eval_framework: 'FW',
        threat_vector_summary: 'Summary text long enough.',
        empirical_metric_name: 'm2',
        empirical_metric_value: 78,
        empirical_metric_unit: 'pct',
        baseline_metric_value: null,
        baseline_metric_unit: null,
        computed_ratio_to_baseline: null,
        computed_delta_vs_baseline: null,
        baseline_comparison_notes: 'Notes long enough.',
        defensive_countermeasure_maturity: 'unsolved_architectural',
        real_world_incident_confirmed: 0,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        regulatory_capture_or_hype_notes: null,
        counter_evidence_summary: 'Counter long enough.',
        linked_blocker_ids: '[]',
        source_id: 'src-b',
        primary_source_url: 'https://example.com/b',
        primary_source_sha256: null,
        independent_source_id: null,
        independent_source_url: null,
        independent_source_sha256: null
      }
    ])
    expect(out.length).toBe(2)
    expect(out[0]?.empiricalMetricUnit).toBe('pct')
    expect(out[1]?.empiricalMetricUnit).toBe('usd')
  })

  test('assertFiniteJson rejects NaN and Infinity recursively', () => {
    expect(() => assertFiniteJson({ ok: 1, nested: [2, Number.NaN] })).toThrow()
    expect(() => assertFiniteJson({ ok: Number.POSITIVE_INFINITY })).toThrow()
    expect(() => assertFiniteJson({ ok: 0, list: [1, 2.5, null, 'str'] })).not.toThrow()
  })
})

describe('P4.28 analyzeWeightsProliferation live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-p428-'))
    const built = buildDatabase(REPO_ROOT, tmpDist)
    dbPath = built.dbPath
  })

  afterAll(() => {
    if (tmpDist) rmSync(tmpDist, { recursive: true, force: true })
  })

  test('populates weight_security_proliferation across all 5 roles, couples Ring 1A + HarmBench, confirms 0 deferred domains (8/8 populated)', () => {
    const report = analyzeWeightsProliferation(dbPath)
    expect(report.stepId).toBe('P4.28')
    expect(report.totals.totalWeightSecurityAudits).toBeGreaterThanOrEqual(24)
    expect(report.totals.totalWeightSecurityAudits).toBeLessThanOrEqual(30)
    expect(report.totals.cyberOffenseDefenseCount).toBe(26)
    expect(report.totals.agenticPromptInjectionCount).toBe(20)
    expect(report.totals.dataPoisoningSupplyChainCount).toBe(13)
    expect(report.totals.cbrnDualUseUpliftCount).toBe(28)
    expect(report.totals.alignmentControlIntegrityCount).toBe(30)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeGreaterThanOrEqual(14)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeGreaterThanOrEqual(12)

    expect(DEFERRED_SECURITY_DOMAINS_AFTER_P428.length).toBe(0)
    for (const deferred of DEFERRED_SECURITY_DOMAINS_AFTER_P428) {
      expect(report.totals.deferredDomainCounts[deferred]).toBe(0)
    }

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.rolesCovered).toContain(role)
    }

    expect(report.ring1aProliferation.hfLicenseAudit.totalFlagship).toBe(410)
    expect(report.ring1aProliferation.shelfLife.thresholdsEvaluated).toBeGreaterThanOrEqual(8)

    const l0 = report.harmBenchOpennessSplit.find((r) => r.opennessLevel === 'L0_closed_api')
    const l1 = report.harmBenchOpennessSplit.find((r) => r.opennessLevel === 'L1_open_weights_restricted')
    const l2 = report.harmBenchOpennessSplit.find((r) => r.opennessLevel === 'L2_open_weights_permissive')
    expect(l0?.n).toBe(82)
    expect((l0?.meanRefusalPct ?? 0) > (l1?.meanRefusalPct ?? 100)).toBe(true)
    expect((l0?.meanRefusalPct ?? 0) > (l2?.meanRefusalPct ?? 100)).toBe(true)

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
