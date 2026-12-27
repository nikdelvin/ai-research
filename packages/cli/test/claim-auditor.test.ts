import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  auditClaims,
  computeExactVersionDeltaHype,
  computeFileDrawerBias,
  computeHoldoutAndContaminationDrops,
  computeScaffoldAndTtcInflation,
  EPOCH_BENCHMARK_SOURCE_ID,
  type EvalAuditRow,
  FRONTIER_LAB_ORG_IDS,
  summarizeClaimLedger
} from '../src/claim-auditor.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')
const DB_PATH = resolve(REPO_ROOT, 'dist', 'ai-research.sqlite')

const makeEval = (overrides: Partial<EvalAuditRow>): EvalAuditRow => ({
  model_id: 'openai/o3',
  org_id: 'openai',
  release_date: '2025-04-16',
  benchmark_id: 'bench/terminal-bench',
  benchmark_version: '2.0',
  score: 50,
  harness_name: 'Terminus 2',
  elicitation_mode: 'agent_scaffold',
  reasoning_effort: null,
  inference_cost_usd_per_task: null,
  source_type: 'independent',
  observed_at: '2025-04-16',
  source_id: 'src-tbench-2-0-2026-12-24',
  ...overrides
})

describe('P4.25 claim-auditor pure unit guards', () => {
  test('quarantines Epoch chance-adjusted MCQ lab-self-report pairs and never mixes benchmark versions', () => {
    const rows: EvalAuditRow[] = [
      // Fake -64.08pp Epoch chance-adjusted MCQ pair (MUST be quarantined)
      makeEval({
        model_id: 'microsoft/phi-2',
        org_id: 'microsoft',
        benchmark_id: 'bench/winogrande',
        benchmark_version: 'v1',
        score: 9.4,
        harness_name: 'lab-self-report',
        source_type: 'self_reported',
        source_id: EPOCH_BENCHMARK_SOURCE_ID
      }),
      makeEval({
        model_id: 'microsoft/phi-2',
        org_id: 'microsoft',
        benchmark_id: 'bench/winogrande',
        benchmark_version: 'v1',
        score: 73.48,
        harness_name: 'hf-open-llm-v1',
        source_type: 'independent',
        source_id: 'src-evaleval-eee-warehouse-2026-12-24'
      }),
      // Cross-version OSWorld pair (verified vs v2 MUST NOT match)
      makeEval({
        model_id: 'anthropic/claude-opus-5',
        org_id: 'anthropic',
        benchmark_id: 'bench/osworld-verified',
        benchmark_version: 'verified',
        score: 93.5,
        harness_name: 'openJiuwen',
        source_type: 'self_reported',
        source_id: 'src-osworld-self-reported-2026-12-24'
      }),
      makeEval({
        model_id: 'anthropic/claude-opus-5',
        org_id: 'anthropic',
        benchmark_id: 'bench/osworld-verified',
        benchmark_version: 'v2',
        score: 31.43,
        harness_name: 'external-leaderboard',
        source_type: 'independent',
        source_id: EPOCH_BENCHMARK_SOURCE_ID
      }),
      // Clean exact-version match (MUST appear in validMatchedPairs)
      makeEval({
        model_id: 'anthropic/claude-4-sonnet',
        org_id: 'anthropic',
        benchmark_id: 'bench/terminal-bench',
        benchmark_version: '1.0',
        score: 54.75,
        harness_name: 'Ante',
        source_type: 'self_reported',
        source_id: 'src-tbench-1-0-2026-12-24'
      }),
      makeEval({
        model_id: 'anthropic/claude-4-sonnet',
        org_id: 'anthropic',
        benchmark_id: 'bench/terminal-bench',
        benchmark_version: '1.0',
        score: 24.6,
        harness_name: 'Terminus 2',
        source_type: 'independent',
        source_id: 'src-tbench-1-0-2026-12-24'
      })
    ]

    const res = computeExactVersionDeltaHype(rows)
    expect(res.scaleMismatchQuarantinedCount).toBe(1)
    expect(res.scaleMismatchQuarantinedPairs[0]?.modelId).toBe('microsoft/phi-2')
    expect(res.scaleMismatchQuarantinedPairs[0]?.deltaMaxMinusIndAvg).toBe(-64.08)
    expect(res.validMatchedPairCount).toBe(1)
    expect(res.crossVersionUnmatchedCount).toBe(1)
    expect(res.validMatchedPairs[0]?.modelId).toBe('anthropic/claude-4-sonnet')
    expect(res.validMatchedPairs[0]?.deltaMaxMinusIndAvg).toBe(30.15)
    expect(res.validMatchedPairs[0]?.harnessAttribution).toBe('third_party_scaffold_submission_on_leaderboard')
  })

  test('groups scaffold/TTC inflation strictly by exact benchmark_version and guards zero cost against Infinity', () => {
    const rows: EvalAuditRow[] = [
      // Cross-version Terminal-Bench 2.1 vs 4.1 MUST NOT be grouped together
      makeEval({
        model_id: 'anthropic/claude-sonnet-5',
        org_id: 'anthropic',
        benchmark_id: 'bench/terminal-bench',
        benchmark_version: '2.1',
        score: 74.61,
        inference_cost_usd_per_task: 0.6476
      }),
      makeEval({
        model_id: 'anthropic/claude-sonnet-5',
        org_id: 'anthropic',
        benchmark_id: 'bench/terminal-bench',
        benchmark_version: '4.1',
        score: 12.12,
        inference_cost_usd_per_task: 29.1026
      }),
      // Zero-cost row MUST NOT produce Infinity multiplier
      makeEval({
        model_id: 'openai/gpt-5.2',
        org_id: 'openai',
        benchmark_id: 'bench/arc-agi-2',
        benchmark_version: 'semi-private-v2',
        score: 0.83,
        inference_cost_usd_per_task: 0
      }),
      makeEval({
        model_id: 'openai/gpt-5.2',
        org_id: 'openai',
        benchmark_id: 'bench/arc-agi-2',
        benchmark_version: 'semi-private-v2',
        score: 72.9,
        inference_cost_usd_per_task: 38.99
      })
    ]

    const res = computeScaffoldAndTtcInflation(rows)
    expect(res.pairCount).toBe(1)
    expect(res.topBySpread[0]?.modelId).toBe('openai/gpt-5.2')
    expect(res.topBySpread[0]?.costMultiplierX).toBeNull()
    expect(JSON.stringify(res)).not.toContain('Infinity')
    expect(JSON.stringify(res)).not.toContain('NaN')

    const holdouts = computeHoldoutAndContaminationDrops(rows)
    const tb = holdouts.find((h) => h.transitionId === 'terminal-bench-2x-to-4x')
    expect(tb?.matchedModelCount).toBe(1)
    expect(tb?.worstDropPp).toBe(-62.49)
  })

  test('computes File-Drawer cohort asymmetry and enforces zero cross-unit pooled hype_delta mean', () => {
    const benches = ['bench/a', 'bench/b', 'bench/c', 'bench/d', 'bench/e']
    const rows: EvalAuditRow[] = []
    for (let i = 0; i < benches.length; i += 1) {
      const b = benches[i] as string
      rows.push(
        makeEval({
          model_id: 'openai/test-high',
          org_id: 'openai',
          release_date: '2025-01-01',
          benchmark_id: b,
          score: (i + 1) * 20
        }),
        makeEval({
          model_id: 'other/test-low',
          org_id: 'other',
          release_date: '2025-01-01',
          benchmark_id: b,
          score: 10
        })
      )
    }
    rows.push(
      makeEval({
        model_id: 'openai/test-high',
        org_id: 'openai',
        release_date: '2025-01-01',
        benchmark_id: 'bench/e',
        score: 99,
        source_type: 'self_reported'
      })
    )

    const fd = computeFileDrawerBias(rows)
    const openai = fd.frontierLabs.find((l) => l.orgId === 'openai')
    const xai = fd.frontierLabs.find((l) => l.orgId === 'xai')
    expect(openai?.cohortModels).toBe(1)
    expect(openai?.modelsWithAnySelfReport).toBe(1)
    expect(openai?.modelSelfReportCoveragePct).toBe(100)
    expect(xai?.cohortModels).toBe(0)
    expect(xai?.modelSelfReportCoveragePct).toBeNull()

    const summary = summarizeClaimLedger([])
    expect(summary.pooledHypeDeltaGrandMean).toBeNull()
  })
})

describe('P4.25 claim-auditor live SQLite integration', () => {
  test('live v_claim_audits and auditClaims meet balanced 5-lab, zero-NaN, and legacy COALESCE gates', () => {
    const report = auditClaims(DB_PATH)
    const s = report.ledgerSummary

    expect(s.totalClaims).toBeGreaterThanOrEqual(36)
    expect(s.pooledHypeDeltaGrandMean).toBeNull()
    for (const orgId of FRONTIER_LAB_ORG_IDS) {
      expect(s.frontierLabCoverage[orgId]?.total ?? 0).toBeGreaterThanOrEqual(6)
    }
    expect(Object.keys(s.byClaimType).length).toBe(5)
    expect(Object.keys(s.byAuditDimension).length).toBe(8)
    expect(s.byVerificationStatus.verified ?? 0).toBeGreaterThanOrEqual(3)
    expect(s.byVerificationStatus.partially_verified ?? 0).toBeGreaterThanOrEqual(4)
    expect(s.byVerificationStatus.inflated_or_cherrypicked ?? 0).toBeGreaterThanOrEqual(5)
    expect(s.byVerificationStatus.falsified ?? 0).toBeGreaterThanOrEqual(2)

    expect(report.exactVersionDeltaHype.scaleMismatchQuarantinedCount).toBeGreaterThan(0)
    expect(report.exactVersionDeltaHype.validMatchedPairCount).toBeGreaterThan(0)
    expect(report.scaffoldAndTtcInflation.pairsWithCostMultiplierCount).toBeGreaterThan(0)

    const topMult = report.scaffoldAndTtcInflation.topByCostMultiplier[0]
    expect(topMult?.modelId).toBe('openai/gpt-5.2')
    expect(topMult?.benchmarkId).toBe('bench/arc-agi-2')
    expect(topMult?.costMultiplierX).toBe(476.65)

    const grok4V2 = report.scaffoldAndTtcInflation.topByCostMultiplier.find(
      (p) =>
        p.modelId === 'xai/grok-4' && p.benchmarkId === 'bench/arc-agi-2' && p.benchmarkVersion === 'semi-private-v2'
    )
    expect(grok4V2?.minScore).toBe(15.98)
    expect(grok4V2?.maxScore).toBe(29.44)
    expect(grok4V2?.costMultiplierX).toBe(14.27)

    const db = new Database(DB_PATH, { readonly: true })
    try {
      const fastRows = db
        .query(
          "SELECT obs_id, model_id FROM evals WHERE obs_id IN ('obs-arc-v1-grok-4-fast-reasoning', 'obs-arc-v2-grok-4-fast-reasoning') ORDER BY obs_id"
        )
        .all() as { obs_id: string; model_id: string }[]
      expect(fastRows).toEqual([
        { obs_id: 'obs-arc-v1-grok-4-fast-reasoning', model_id: 'xai/grok-4-fast' },
        { obs_id: 'obs-arc-v2-grok-4-fast-reasoning', model_id: 'xai/grok-4-fast' }
      ])
    } finally {
      db.close()
    }

    const serialized = JSON.stringify(report)
    expect(serialized).not.toContain('NaN')
    expect(serialized).not.toContain('Infinity')
  })

  test('frontier-lab-claim-audits.md and Finding #60 match live File-Drawer asymmetries and ARC-AGI-1->2 drop (R7 D3)', () => {
    const report = auditClaims(DB_PATH)
    const dossier = readFileSync(resolve(REPO_ROOT, 'content/audits/frontier-lab-claim-audits.md'), 'utf-8')
    const findings = readFileSync(resolve(REPO_ROOT, 'data/synthesis/findings.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { finding_id: string; headline_claim: string; quantitative_effect_summary: string })
    const f60 = findings.find(
      (f) =>
        f.finding_id ===
        'find-frontier-lab-claim-audit-scaffold-cost-inflation-file-drawer-asymmetry-and-holdout-drops-2026'
    )
    expect(f60).toBeDefined()

    for (const lab of report.fileDrawerBias.frontierLabs) {
      expect(lab.percentileAsymmetryPp).not.toBeNull()
      const asym = lab.percentileAsymmetryPp ?? 0
      const signed = `${asym >= 0 ? '+' : ''}${asym.toFixed(2)}`
      expect(dossier).toContain(`${lab.orgId}\` (\`${signed}pp\``)
      expect(f60?.quantitative_effect_summary).toContain(`${lab.orgId} ${signed}pp`)
    }

    const arcDrop = report.holdoutAndContaminationDrops.find((h) => h.transitionId === 'arc-agi-1-to-2')
    expect(arcDrop).toBeDefined()
    const arcSigned = `${(arcDrop?.meanDeltaPp ?? 0) >= 0 ? '+' : ''}${(arcDrop?.meanDeltaPp ?? 0).toFixed(2)}`
    expect(dossier).toContain(
      `| **\`ARC-AGI-1 → ARC-AGI-2\`** | \`${arcDrop?.matchedModelCount}\` | **\`${arcSigned}\`** |`
    )
    expect(f60?.quantitative_effect_summary).toContain(`ARC-AGI-1->2 ${arcSigned}pp (n=${arcDrop?.matchedModelCount})`)

    const s = report.ledgerSummary
    expect(dossier).toContain(
      `**\`${s.shaVerifiedPrimarySources}\` SHA-256-verified + \`${s.nullShaPrimarySources}\` honest \`null\`-SHA** unique primary sources`
    )
    const auditsReadme = readFileSync(resolve(REPO_ROOT, 'content/audits/README.md'), 'utf-8')
    expect(auditsReadme).toContain(
      `**\`${s.shaVerifiedPrimarySources}/${s.uniquePrimarySources}\`** unique SHA-verified primaries, \`${s.nullShaPrimarySources}\` honest \`null\`-SHA`
    )
  })
})
