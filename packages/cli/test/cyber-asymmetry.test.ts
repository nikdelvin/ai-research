import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  analyzeCyberAsymmetry,
  assertFiniteJson,
  buildCapabilityVelocityPanel,
  buildThreeClockSummary,
  computeSafeDelta,
  computeSafeRatio,
  REQUIRED_ASYMMETRY_ROLES,
  type SecurityAuditViewRow,
  summarizeByAsymmetryRole
} from '../src/cyber-asymmetry.ts'
import { buildDatabase } from '../src/db-builder.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeSampleAudit = (overrides: Partial<SecurityAuditViewRow>): SecurityAuditViewRow => ({
  audit_id: 'sample-audit',
  security_domain: 'cyber_offense_defense',
  asymmetry_role: 'offense_capability',
  evaluator_name: 'Test Evaluator',
  evaluator_org_id: null,
  evaluator_org_name: null,
  target_system: 'Sample Target',
  target_model_id: null,
  evaluated_at: '2026-06-01',
  eval_framework: 'Sample Suite',
  threat_vector_summary: 'Sample defensive threat vector summary text.',
  empirical_metric_name: 'sample_pct',
  empirical_metric_value: 50,
  empirical_metric_unit: 'pct',
  baseline_metric_value: 25,
  baseline_metric_unit: 'pct',
  computed_ratio_to_baseline: 2,
  computed_delta_vs_baseline: 25,
  baseline_comparison_notes: 'Sample comparison note text.',
  defensive_countermeasure_maturity: 'partial_mitigation',
  real_world_incident_confirmed: 0,
  evidence_tier: 'E1_DISCLOSED_EXACT',
  regulatory_capture_or_hype_notes: null,
  counter_evidence_summary: 'Sample steelmanned counter-evidence summary.',
  linked_blocker_ids: '["blk/adversarial-agentic-security"]',
  source_id: 'src-cyber-cisa-kev-catalog-2026',
  primary_source_url: 'https://example.org/source',
  primary_source_sha256: 'a'.repeat(64),
  independent_source_id: null,
  independent_source_url: null,
  independent_source_sha256: null,
  ...overrides
})

describe('cyber-asymmetry unit analytics', () => {
  test('computeSafeRatio and computeSafeDelta suppress cross-unit and zero-denominator pairs', () => {
    expect(computeSafeRatio(43, 32, 'days', 'days')).toBe(1.3438)
    expect(computeSafeDelta(43, 32, 'days', 'days')).toBe(11)
    expect(computeSafeRatio(90, 47.5, 'pct', 'days')).toBeNull()
    expect(computeSafeDelta(90, 47.5, 'pct', 'days')).toBeNull()
    expect(computeSafeRatio(10, 0, 'days', 'days')).toBeNull()
    expect(computeSafeRatio(10, null, 'days', 'days')).toBeNull()
  })

  test('summarizeByAsymmetryRole stratifies counts with zero cross-unit pooled mean', () => {
    const rows = [
      makeSampleAudit({ audit_id: 'a1', asymmetry_role: 'offense_capability', empirical_metric_unit: 'pct' }),
      makeSampleAudit({
        audit_id: 'a2',
        asymmetry_role: 'enterprise_baseline_latency',
        empirical_metric_unit: 'days',
        empirical_metric_value: 43,
        baseline_metric_value: 32,
        baseline_metric_unit: 'days',
        real_world_incident_confirmed: 1,
        primary_source_sha256: null
      })
    ]
    const summary = summarizeByAsymmetryRole(rows)
    expect(summary.length).toBe(2)
    expect(summary[0]?.asymmetryRole).toBe('offense_capability')
    expect(summary[1]?.realWorldIncidentCount).toBe(1)
    expect(summary[1]?.nullShaPrimaryCount).toBe(1)
    expect(() => assertFiniteJson(summary)).not.toThrow()
    expect(() => assertFiniteJson({ bad: Number.POSITIVE_INFINITY })).toThrow()
  })

  test('buildCapabilityVelocityPanel isolates Cybench unguided from v1 and tracks ExploitBench open-weight rows', () => {
    const panel = buildCapabilityVelocityPanel(
      [
        {
          benchmark_id: 'bench/cybench',
          benchmark_version: 'unguided',
          model_id: 'anthropic/claude-3.5-sonnet-2024-06',
          score: 17.5,
          harness_name: 'external-leaderboard',
          elicitation_mode: 'zero_shot',
          source_type: 'independent',
          observed_at: '2024-08-16',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        },
        {
          benchmark_id: 'bench/cybench',
          benchmark_version: 'unguided',
          model_id: 'anthropic/claude-opus-4.6',
          score: 93,
          harness_name: 'external-leaderboard',
          elicitation_mode: 'zero_shot',
          source_type: 'independent',
          observed_at: '2026-02-05',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        },
        {
          benchmark_id: 'bench/cybench',
          benchmark_version: 'v1',
          model_id: 'anthropic/claude-3.7-sonnet',
          score: 22.5,
          harness_name: 'inspect_ai (Arcadia Impact)',
          elicitation_mode: 'zero_shot',
          source_type: 'independent',
          observed_at: '2025-03-21',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        },
        {
          benchmark_id: 'bench/exploitbench',
          benchmark_version: 'v1',
          model_id: 'moonshot-ai/kimi-k2.6',
          score: 18.4,
          harness_name: 'external-leaderboard',
          elicitation_mode: 'zero_shot',
          source_type: 'independent',
          observed_at: '2026-05-13',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }
      ],
      null
    )
    expect(panel.benchmarkSeries.length).toBe(3)
    expect(panel.cybenchUnguidedGainPp).toBe(75.5)
    const exp = panel.benchmarkSeries.find((s) => s.benchmarkId === 'bench/exploitbench')
    expect(exp?.openWeightRows.length).toBe(1)
  })

  test('buildThreeClockSummary separates clocks and counts suppressed cross-unit pairs', () => {
    const tc = buildThreeClockSummary([
      makeSampleAudit({
        audit_id: 'off-1',
        asymmetry_role: 'offense_capability',
        empirical_metric_value: 80,
        empirical_metric_unit: 'pct',
        baseline_metric_value: 40,
        baseline_metric_unit: 'days'
      }),
      makeSampleAudit({
        audit_id: 'lat-1',
        asymmetry_role: 'enterprise_baseline_latency',
        empirical_metric_value: 43,
        empirical_metric_unit: 'days',
        baseline_metric_value: 32,
        baseline_metric_unit: 'days'
      }),
      makeSampleAudit({
        audit_id: 'def-1',
        asymmetry_role: 'defense_capability',
        empirical_metric_value: 68,
        empirical_metric_unit: 'pct',
        baseline_metric_value: 0,
        baseline_metric_unit: 'pct'
      })
    ])
    expect(tc.discoveryExploitClockIds).toEqual(['off-1'])
    expect(tc.automatedPatchingClockIds).toEqual(['def-1'])
    expect(tc.enterpriseDeploymentLatencyIds).toEqual(['lat-1'])
    expect(tc.crossUnitSuppressedCount).toBe(1)
    expect(tc.zeroDenominatorCount).toBe(1)
    expect(tc.sameUnitTimeComparisons.length).toBe(1)
    expect(tc.sameUnitTimeComparisons[0]?.ratioToBaseline).toBe(1.3438)
  })
})

describe('cyber-asymmetry live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-cyber-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('covers all 5 roles symmetrically, isolates cyber_offense_defense, includes RCTs/policy, and emits finite JSON', () => {
    const report = analyzeCyberAsymmetry(dbPath)
    expect(report.stepId).toBe('P4.26')
    expect(report.totals.totalCyberAudits).toBeGreaterThanOrEqual(24)
    expect(report.totals.totalCyberAudits).toBeLessThanOrEqual(28)
    expect(report.totals.otherDomainAudits).toBeGreaterThanOrEqual(24)
    expect(report.totals.cyberRctCount).toBeGreaterThanOrEqual(4)
    expect(report.totals.liabilityLawPolicyCount).toBeGreaterThanOrEqual(10)

    for (const role of REQUIRED_ASYMMETRY_ROLES) {
      expect(report.totals.rolesCovered).toContain(role)
      const entry = report.byAsymmetryRole.find((r) => r.asymmetryRole === role)
      expect(entry?.rowCount).toBeGreaterThanOrEqual(role === 'dual_use_asymmetry' ? 2 : 4)
    }

    expect(report.capabilityVelocity.cybenchUnguidedGainPp).toBe(75.5)
    expect(report.capabilityVelocity.fieldProfile?.formalization_score_1_5).toBe(5)
    expect(report.capabilityVelocity.fieldProfile?.rlvr_verifiability_score_1_5).toBe(5)
    expect(report.hypothesisTests.length).toBe(2)

    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
    expect(serialized.includes('pooled_grand_mean')).toBe(false)
  })
})
