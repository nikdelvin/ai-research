import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  analyzeAgenticSecurity,
  computeCompoundingHijackCurves,
  computeConstantPoisonScaling,
  DEFERRED_SECURITY_DOMAINS,
  summarizeByDomainAndRole
} from '../src/agentic-security.ts'
import { assertFiniteJson, REQUIRED_ASYMMETRY_ROLES, type SecurityAuditViewRow } from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeSampleAudit = (overrides: Partial<SecurityAuditViewRow>): SecurityAuditViewRow => ({
  audit_id: 'sample-agentic',
  security_domain: 'agentic_prompt_injection',
  asymmetry_role: 'offense_capability',
  evaluator_name: 'Test Evaluator',
  evaluator_org_id: null,
  evaluator_org_name: null,
  target_system: 'Sample Agent',
  target_model_id: null,
  evaluated_at: '2026-06-01',
  eval_framework: 'Sample Suite',
  threat_vector_summary: 'Sample defensive indirect prompt injection threat vector summary.',
  empirical_metric_name: 'targeted_asr_pct',
  empirical_metric_value: 24,
  empirical_metric_unit: 'pct',
  baseline_metric_value: null,
  baseline_metric_unit: null,
  computed_ratio_to_baseline: null,
  computed_delta_vs_baseline: null,
  baseline_comparison_notes: 'Sample comparison note text.',
  defensive_countermeasure_maturity: 'partial_mitigation',
  real_world_incident_confirmed: 0,
  evidence_tier: 'E1_DISCLOSED_EXACT',
  regulatory_capture_or_hype_notes: null,
  counter_evidence_summary: 'Sample steelmanned counter-evidence summary.',
  linked_blocker_ids: '["blk/adversarial-agentic-security"]',
  source_id: 'src-agentic-agentdojo-2406-13352',
  primary_source_url: 'https://arxiv.org/abs/2406.13352',
  primary_source_sha256: 'a'.repeat(64),
  independent_source_id: null,
  independent_source_url: null,
  independent_source_sha256: null,
  ...overrides
})

describe('agentic-security unit analytics', () => {
  test('computeCompoundingHijackCurves computes exact 1-(1-p)^n and p*(tau,n) ceilings', () => {
    const res = computeCompoundingHijackCurves([0.001, 0.01], [1, 50], [0.05])
    const p1n50 = res.curves.find((c) => c.singleStepAsr === 0.01 && c.exposures === 50)
    expect(p1n50?.sessionCompromiseProb).toBeCloseTo(0.394994, 5)
    expect(p1n50?.sessionCompromisePct).toBeCloseTo(39.4994, 3)

    const ceiling = res.requiredAsrCeilings.find((r) => r.sessionRiskBudget === 0.05 && r.exposures === 50)
    expect(ceiling?.maxPerExposureAsr).toBeCloseTo(0.001025, 5)
    expect(ceiling?.maxPerExposureAsrPct).toBeCloseTo(0.1025, 3)
  })

  test('computeConstantPoisonScaling computes K/N dilution share accurately', () => {
    const pts = computeConstantPoisonScaling(250, [1e6, 1e9])
    expect(pts.length).toBe(2)
    expect(pts[0]?.poisonSharePct).toBe(0.025)
    expect(pts[0]?.docsPerPoisonSample).toBe(4000)
    expect(pts[1]?.poisonSharePct).toBe(0.000025)
    expect(pts[1]?.docsPerPoisonSample).toBe(4000000)
  })

  test('summarizeByDomainAndRole stratifies strictly without cross-unit pooling and rejects non-finite JSON', () => {
    const rows = [
      makeSampleAudit({
        audit_id: 'a1',
        security_domain: 'agentic_prompt_injection',
        asymmetry_role: 'offense_capability',
        empirical_metric_unit: 'pct'
      }),
      makeSampleAudit({
        audit_id: 'p1',
        security_domain: 'data_poisoning_supply_chain',
        asymmetry_role: 'offense_capability',
        empirical_metric_unit: 'documents',
        empirical_metric_value: 250,
        primary_source_sha256: null,
        real_world_incident_confirmed: 1
      })
    ]
    const summary = summarizeByDomainAndRole(rows)
    expect(summary.length).toBe(2)
    expect(summary[0]?.securityDomain).toBe('agentic_prompt_injection')
    expect(summary[1]?.securityDomain).toBe('data_poisoning_supply_chain')
    expect(summary[1]?.nullShaPrimaryCount).toBe(1)
    expect(summary[1]?.realWorldIncidentCount).toBe(1)
    expect(() => assertFiniteJson(summary)).not.toThrow()
    expect(() => assertFiniteJson({ bad: Number.NaN })).toThrow()
    expect(() => assertFiniteJson({ bad: Number.POSITIVE_INFINITY })).toThrow()
  })
})

describe('agentic-security live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-agentic-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) rmSync(tmpDist, { recursive: true, force: true })
  })

  test('populates dual Pillar 2/6 domains, keeps P4.26 & deferred domains isolated, couples live Wave 3 evals, and emits finite JSON', () => {
    const report = analyzeAgenticSecurity(dbPath)
    expect(report.stepId).toBe('P4.27')
    expect(report.totals.agenticPromptInjectionCount).toBeGreaterThanOrEqual(16)
    expect(report.totals.agenticPromptInjectionCount).toBeLessThanOrEqual(20)
    expect(report.totals.dataPoisoningSupplyChainCount).toBeGreaterThanOrEqual(10)
    expect(report.totals.dataPoisoningSupplyChainCount).toBeLessThanOrEqual(14)
    expect(report.totals.cyberOffenseDefenseCount).toBe(26)
    expect(report.totals.weightSecurityProliferationCount).toBeGreaterThanOrEqual(22)
    expect(report.totals.cbrnDualUseUpliftCount).toBeGreaterThanOrEqual(22)
    expect(report.totals.alignmentControlIntegrityCount).toBe(30)
    expect(report.totals.identityFraudCognitiveWarfareCount).toBeGreaterThanOrEqual(14)
    expect(report.totals.autonomousMilitaryEscalationCount).toBeGreaterThanOrEqual(12)
    expect(DEFERRED_SECURITY_DOMAINS.length).toBe(0)

    for (const deferred of DEFERRED_SECURITY_DOMAINS) {
      expect(report.totals.deferredDomainCounts[deferred]).toBe(0)
    }

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.rolesCovered).toContain(role)
    }

    const cuField = report.wave3Surface.fieldProfiles.find((f) => f.id === 'field/computer-use-workflows')
    expect(cuField?.formalization_score_1_5).toBe(2)
    expect(cuField?.rlvr_verifiability_score_1_5).toBe(2)
    expect(
      report.wave3Surface.benchmarkSeries.some(
        (s) => s.benchmarkId === 'bench/osworld-verified' && s.benchmarkVersion === 'verified'
      )
    ).toBe(true)
    expect(
      report.wave3Surface.benchmarkSeries.some(
        (s) => s.benchmarkId === 'bench/workarena' && s.benchmarkVersion === 'l3'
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
