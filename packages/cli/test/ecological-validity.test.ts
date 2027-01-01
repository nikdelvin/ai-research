import { Database } from 'bun:sqlite'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildDatabase } from '../src/db-builder.ts'
import {
  analyzeEcologicalValidity,
  buildDiscoveryNoveltyMatrix,
  buildPerceptionRealityLedger,
  computeMedian,
  type EcologicalGroundTruthRow,
  REQUIRED_ECOLOGICAL_PILLARS,
  summarizeByPillar
} from '../src/ecological-validity.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const makeSampleRow = (overrides: Partial<EcologicalGroundTruthRow>): EcologicalGroundTruthRow => ({
  study_id: 'study-sample',
  title: 'Sample Study',
  study_type: 'rct_productivity',
  domain_pillar: 'developer_software',
  study_design: 'rct_field_experiment',
  novelty_tier: 'not_applicable',
  control_baseline: 'human_standard_tools',
  physical_or_clinical_verified: 'not_applicable',
  outcome_metric: 'task speed',
  tool_or_model_evaluated: 'LLM',
  evidence_tier: 'E1_DISCLOSED_EXACT',
  field_id: 'field/software-engineering',
  field_name: 'Software Engineering and Code',
  formalization_score_1_5: 5,
  rlvr_verifiability_score_1_5: 5,
  wet_lab_physical_dependency_1_5: 1,
  sample_size_n: 100,
  measured_effect_pct: 10,
  perceived_effect_pct: null,
  perception_reality_gap_pp: null,
  ci_low: null,
  ci_high: null,
  ci_crosses_zero: null,
  published_at: '2025-01-01',
  source_id: 'src-sample',
  source_kind: 'paper',
  authors_or_org: 'Test',
  canonical_url: 'https://example.org/paper',
  storage_mode: 'metadata_only',
  content_sha256: null,
  caveats: 'Sample.',
  ...overrides
})

describe('ecological-validity unit analytics', () => {
  test('computeMedian handles empty, odd, and even arrays accurately', () => {
    expect(computeMedian([])).toBeNull()
    expect(computeMedian([12])).toBe(12)
    expect(computeMedian([30, -10, 10])).toBe(10)
    expect(computeMedian([40, -10, 10, 20])).toBe(15)
  })

  test('summarizeByPillar stratifies cleanly with zero pooled grand mean', () => {
    const rows = [
      makeSampleRow({
        study_id: 's1',
        domain_pillar: 'developer_software',
        measured_effect_pct: -18.8,
        perceived_effect_pct: 20,
        perception_reality_gap_pp: 38.8,
        ci_low: -39,
        ci_high: -1.6,
        ci_crosses_zero: 0
      }),
      makeSampleRow({
        study_id: 's2',
        domain_pillar: 'developer_software',
        measured_effect_pct: 18,
        ci_low: -9,
        ci_high: 38,
        ci_crosses_zero: 1
      }),
      makeSampleRow({
        study_id: 's3',
        domain_pillar: 'legal_governance',
        control_baseline: 'observational_no_control',
        measured_effect_pct: null,
        ci_low: null,
        ci_high: null,
        ci_crosses_zero: null
      })
    ]
    const summary = summarizeByPillar(rows)
    expect(summary.length).toBe(2)
    const dev = summary.find((s) => s.domainPillar === 'developer_software')
    expect(dev?.controlledEffectCount).toBe(2)
    expect(dev?.medianControlledEffectPct).toBe(-0.4)
    expect(dev?.ciCrossesZeroSharePct).toBe(50)
    expect(dev?.negativeControlledEffectCount).toBe(1)
    const legal = summary.find((s) => s.domainPillar === 'legal_governance')
    expect(legal?.controlledEffectCount).toBe(0)
    expect(legal?.observationalOrDiscreteCount).toBe(1)
    expect(legal?.medianControlledEffectPct).toBeNull()

    const gapLedger = buildPerceptionRealityLedger(rows)
    expect(gapLedger.length).toBe(1)
    expect(gapLedger[0]?.perceptionRealityGapPp).toBe(38.8)
    expect(gapLedger[0]?.absGapPp).toBe(38.8)
  })

  test('buildDiscoveryNoveltyMatrix separates tier0..tier4 and flags disputed entries', () => {
    const rows = [
      makeSampleRow({
        study_id: 'd0',
        study_type: 'verified_scientific_discovery',
        domain_pillar: 'scientific_discovery',
        novelty_tier: 'tier0_literature_reproduction',
        physical_or_clinical_verified: 'in_silico_only',
        measured_effect_pct: null
      }),
      makeSampleRow({
        study_id: 'd1',
        study_type: 'verified_scientific_discovery',
        domain_pillar: 'scientific_discovery',
        novelty_tier: 'tier1_in_silico_screening',
        physical_or_clinical_verified: 'disputed_or_partial',
        measured_effect_pct: null
      }),
      makeSampleRow({
        study_id: 'd3',
        study_type: 'verified_scientific_discovery',
        domain_pillar: 'scientific_discovery',
        novelty_tier: 'tier3_wetlab_or_clinical_validated_artifact',
        physical_or_clinical_verified: 'verified_independent',
        measured_effect_pct: null
      })
    ]
    const matrix = buildDiscoveryNoveltyMatrix(rows)
    expect(matrix.totalDiscoveryStudies).toBe(3)
    expect(matrix.tier4AutonomousCount).toBe(0)
    expect(matrix.disputedOrPartialIds).toEqual(['d1'])
    expect(matrix.verifiedIndependentCount).toBe(1)
    expect(matrix.inSilicoOnlyCount).toBe(1)
  })
})

describe('ecological-validity live SQLite integration', () => {
  let tmpDist = ''
  let dbPath = ''

  beforeAll(() => {
    tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-eco-'))
    dbPath = buildDatabase(REPO_ROOT, tmpDist).dbPath
  })

  afterAll(() => {
    if (tmpDist) {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('produces >=34 rows across all 5 pillars, 0 tier4 discoveries, zero pooled grand mean, and finite JSON', () => {
    const report = analyzeEcologicalValidity(dbPath)
    expect(report.stepId).toBe('P4.24')
    expect(report.totals.totalStudies).toBeGreaterThanOrEqual(34)
    expect(report.totals.tier4AutonomousCount).toBe(0)
    expect(report.discoveryNoveltyMatrix.tier4AutonomousCount).toBe(0)
    expect(report.discoveryNoveltyMatrix.totalDiscoveryStudies).toBeGreaterThanOrEqual(9)
    expect(report.discoveryNoveltyMatrix.disputedOrPartialIds.length).toBeGreaterThanOrEqual(2)

    for (const pillar of REQUIRED_ECOLOGICAL_PILLARS) {
      expect(report.totals.pillarsCovered).toContain(pillar)
    }

    const metrRow = report.perceptionRealityLedger.find((r) => r.studyId === 'study-metr-early-2025-oss-dev-rct')
    expect(metrRow).toBeDefined()
    expect(metrRow?.perceptionRealityGapPp).toBe(38.8)

    expect(report.benchmarkVsEcologicalChasm.length).toBe(8)
    const serialized = JSON.stringify(report)
    expect(serialized.includes('NaN')).toBe(false)
    expect(serialized.includes('Infinity')).toBe(false)
    expect(serialized.includes('pooled_grand_mean')).toBe(false)
    expect(serialized.includes('overall_mean_effect_pct')).toBe(false)
  })

  test('content/audits/README.md Section 3 matches live v_ecological_ground_truth SHA-verified counts per pillar (R9 D4)', () => {
    const db = new Database(dbPath, { readonly: true })
    let byPillar: { domain_pillar: string; n: number; sha_ok: number }[] = []
    try {
      byPillar = db
        .query(
          "SELECT domain_pillar, COUNT(*) as n, SUM(CASE WHEN content_sha256 IS NOT NULL THEN 1 ELSE 0 END) as sha_ok FROM v_ecological_ground_truth WHERE domain_pillar IS NULL OR domain_pillar != 'physical_robotics' GROUP BY domain_pillar ORDER BY domain_pillar"
        )
        .all() as { domain_pillar: string; n: number; sha_ok: number }[]
    } finally {
      db.close()
    }
    const readme = readFileSync(join(REPO_ROOT, 'content/audits/README.md'), 'utf-8')
    let totalRows = 0
    let totalShaOk = 0
    for (const row of byPillar) {
      totalRows += row.n
      totalShaOk += row.sha_ok
      const rowRe = new RegExp(
        `\\|\\s*\`${row.domain_pillar}\`\\s*\\|\\s*\`${row.n}\`\\s*\\|[^|]*\\|[^|]*\\|\\s*\`${row.sha_ok}\`\\s*\\|`
      )
      expect(readme).toMatch(rowRe)
    }
    const totalRe = new RegExp(
      `\\|\\s*\\*\\*Total \\(\`6\` pillars, \`0\` \`tier4\`\\)\\*\\*\\s*\\|\\s*\\*\\*\`${totalRows}\`\\*\\*\\s*\\|[^|]*\\|[^|]*\\|\\s*\\*\\*\`${totalShaOk}\`\\*\\*\\s*\\|`
    )
    expect(readme).toMatch(totalRe)
  })
})
