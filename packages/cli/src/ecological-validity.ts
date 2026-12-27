import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export const BENCHMARK_CHASM_IDS = [
  'bench/frontiermath',
  'bench/re-bench',
  'bench/arc-agi-2',
  'bench/gpqa-diamond',
  'bench/osworld-verified',
  'bench/workarena',
  'bench/swe-bench-verified',
  'bench/paperbench'
] as const

export const NOVELTY_TIER_ORDER = [
  'tier0_literature_reproduction',
  'tier1_in_silico_screening',
  'tier2_formal_algorithmic_improvement',
  'tier3_wetlab_or_clinical_validated_artifact',
  'tier4_paradigm_new_theory'
] as const

export const VERIFICATION_STATUS_ORDER = [
  'verified_independent',
  'verified_author_lab',
  'in_silico_only',
  'disputed_or_partial'
] as const

export const REQUIRED_ECOLOGICAL_PILLARS = [
  'developer_software',
  'clinical_medicine',
  'legal_governance',
  'enterprise_knowledge_work',
  'scientific_discovery'
] as const

export interface EcologicalGroundTruthRow {
  readonly study_id: string
  readonly title: string
  readonly study_type: string
  readonly domain_pillar: string | null
  readonly study_design: string | null
  readonly novelty_tier: string | null
  readonly control_baseline: string | null
  readonly physical_or_clinical_verified: string | null
  readonly outcome_metric: string | null
  readonly tool_or_model_evaluated: string | null
  readonly evidence_tier: string | null
  readonly field_id: string
  readonly field_name: string
  readonly formalization_score_1_5: number
  readonly rlvr_verifiability_score_1_5: number
  readonly wet_lab_physical_dependency_1_5: number
  readonly sample_size_n: number | null
  readonly measured_effect_pct: number | null
  readonly perceived_effect_pct: number | null
  readonly perception_reality_gap_pp: number | null
  readonly ci_low: number | null
  readonly ci_high: number | null
  readonly ci_crosses_zero: number | null
  readonly published_at: string
  readonly source_id: string
  readonly source_kind: string
  readonly authors_or_org: string
  readonly canonical_url: string
  readonly storage_mode: string
  readonly content_sha256: string | null
  readonly caveats: string
}

export interface BenchmarkCeilingRow {
  readonly benchmark_id: string
  readonly benchmark_name: string
  readonly saturation_status: string
  readonly metric_unit: string
  readonly scale_max: number
  readonly human_baseline: number | null
  readonly max_score: number | null
  readonly eval_obs_count: number
}

export interface PillarStratifiedSummary {
  readonly domainPillar: string
  readonly totalStudies: number
  readonly controlledEffectCount: number
  readonly observationalOrDiscreteCount: number
  readonly nullOrCrossesZeroCount: number
  readonly ciReportedCount: number
  readonly ciCrossesZeroSharePct: number | null
  readonly negativeControlledEffectCount: number
  readonly positiveControlledEffectCount: number
  readonly zeroControlledEffectCount: number
  readonly medianControlledEffectPct: number | null
  readonly minControlledEffectPct: number | null
  readonly maxControlledEffectPct: number | null
  readonly medianSampleSizeN: number | null
  readonly studiesWithPerceptionGapCount: number
  readonly aggregationPolicyNote: string
}

export interface PerceptionRealityEntry {
  readonly studyId: string
  readonly title: string
  readonly domainPillar: string
  readonly sampleSizeN: number | null
  readonly measuredEffectPct: number
  readonly perceivedEffectPct: number
  readonly perceptionRealityGapPp: number
  readonly absGapPp: number
  readonly ciLow: number | null
  readonly ciHigh: number | null
  readonly outcomeMetric: string | null
  readonly sourceId: string
}

export interface DiscoveryNoveltyCell {
  readonly noveltyTier: string
  readonly total: number
  readonly byVerification: Readonly<Record<string, number>>
  readonly studyIds: readonly string[]
}

export interface DiscoveryNoveltyMatrix {
  readonly totalDiscoveryStudies: number
  readonly tier4AutonomousCount: number
  readonly disputedOrPartialIds: readonly string[]
  readonly verifiedIndependentCount: number
  readonly verifiedAuthorLabCount: number
  readonly inSilicoOnlyCount: number
  readonly tiers: readonly DiscoveryNoveltyCell[]
}

export interface BenchmarkEcologicalContrastRow {
  readonly benchmarkId: string
  readonly benchmarkName: string
  readonly saturationStatus: string
  readonly maxScore: number | null
  readonly humanBaseline: number | null
  readonly evalObsCount: number
  readonly pairedEcologicalPillar: string
  readonly ecologicalAnchorSummary: string
}

export interface FieldAlignmentRow {
  readonly fieldId: string
  readonly fieldName: string
  readonly studyCount: number
  readonly formalizationScore1To5: number
  readonly rlvrVerifiabilityScore1To5: number
  readonly wetLabPhysicalDependency1To5: number
  readonly controlledCount: number
  readonly medianControlledEffectPct: number | null
  readonly discoveryCount: number
}

export interface EcologicalValidityReport {
  readonly stepId: 'P4.24'
  readonly viewName: 'v_ecological_ground_truth'
  readonly antiPoolingPolicy: string
  readonly totals: {
    readonly totalStudies: number
    readonly controlledEffectCount: number
    readonly observationalOrDiscreteCount: number
    readonly discoveryCount: number
    readonly pillarsCovered: readonly string[]
    readonly tier4AutonomousCount: number
    readonly shaVerifiedSourceCount: number
    readonly nullShaSourceCount: number
    readonly evidenceTierCounts: Readonly<Record<string, number>>
    readonly studyDesignCounts: Readonly<Record<string, number>>
  }
  readonly stratifiedByPillar: readonly PillarStratifiedSummary[]
  readonly perceptionRealityLedger: readonly PerceptionRealityEntry[]
  readonly discoveryNoveltyMatrix: DiscoveryNoveltyMatrix
  readonly benchmarkVsEcologicalChasm: readonly BenchmarkEcologicalContrastRow[]
  readonly fieldAlignmentSummary: readonly FieldAlignmentRow[]
}

const round2 = (n: number): number => Math.round(n * 100) / 100

export const computeMedian = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const upper = sorted[mid]
  if (upper === undefined) return null
  if (sorted.length % 2 === 1) return round2(upper)
  const lower = sorted[mid - 1]
  if (lower === undefined) return round2(upper)
  return round2((lower + upper) / 2)
}

export const summarizeByPillar = (rows: readonly EcologicalGroundTruthRow[]): readonly PillarStratifiedSummary[] => {
  const byPillar = new Map<string, EcologicalGroundTruthRow[]>()
  for (const row of rows) {
    const key = row.domain_pillar ?? 'unclassified'
    const bucket = byPillar.get(key)
    if (bucket) {
      bucket.push(row)
    } else {
      byPillar.set(key, [row])
    }
  }

  const orderedKeys = [...byPillar.keys()].sort((a, b) => a.localeCompare(b))
  return orderedKeys.map((pillar) => {
    const items = byPillar.get(pillar) ?? []
    const controlled = items.map((r) => r.measured_effect_pct).filter((v): v is number => v !== null)
    const ciReported = items.filter((r) => r.ci_crosses_zero !== null)
    const ciCrossesZero = ciReported.filter((r) => r.ci_crosses_zero === 1)
    const sampleSizes = items.map((r) => r.sample_size_n).filter((v): v is number => v !== null)
    const negCount = controlled.filter((v) => v < 0).length
    const posCount = controlled.filter((v) => v > 0).length
    const zeroCount = controlled.filter((v) => v === 0).length
    const obsOrDiscrete = items.length - controlled.length

    return {
      domainPillar: pillar,
      totalStudies: items.length,
      controlledEffectCount: controlled.length,
      observationalOrDiscreteCount: obsOrDiscrete,
      nullOrCrossesZeroCount: ciCrossesZero.length,
      ciReportedCount: ciReported.length,
      ciCrossesZeroSharePct: ciReported.length > 0 ? round2((ciCrossesZero.length * 100) / ciReported.length) : null,
      negativeControlledEffectCount: negCount,
      positiveControlledEffectCount: posCount,
      zeroControlledEffectCount: zeroCount,
      medianControlledEffectPct: computeMedian(controlled),
      minControlledEffectPct: controlled.length > 0 ? round2(Math.min(...controlled)) : null,
      maxControlledEffectPct: controlled.length > 0 ? round2(Math.max(...controlled)) : null,
      medianSampleSizeN: computeMedian(sampleSizes),
      studiesWithPerceptionGapCount: items.filter((r) => r.perception_reality_gap_pp !== null).length,
      aggregationPolicyNote:
        'Within-pillar descriptive summary only; do not average heterogeneous metric units or pool across pillars.'
    }
  })
}

export const buildPerceptionRealityLedger = (
  rows: readonly EcologicalGroundTruthRow[]
): readonly PerceptionRealityEntry[] =>
  rows
    .filter(
      (r) => r.measured_effect_pct !== null && r.perceived_effect_pct !== null && r.perception_reality_gap_pp !== null
    )
    .map((r) => ({
      studyId: r.study_id,
      title: r.title,
      domainPillar: r.domain_pillar ?? 'unclassified',
      sampleSizeN: r.sample_size_n,
      measuredEffectPct: r.measured_effect_pct as number,
      perceivedEffectPct: r.perceived_effect_pct as number,
      perceptionRealityGapPp: r.perception_reality_gap_pp as number,
      absGapPp: round2(Math.abs(r.perception_reality_gap_pp as number)),
      ciLow: r.ci_low,
      ciHigh: r.ci_high,
      outcomeMetric: r.outcome_metric,
      sourceId: r.source_id
    }))
    .sort((a, b) => b.absGapPp - a.absGapPp || a.studyId.localeCompare(b.studyId))

export const buildDiscoveryNoveltyMatrix = (rows: readonly EcologicalGroundTruthRow[]): DiscoveryNoveltyMatrix => {
  const discoveries = rows.filter((r) => r.study_type === 'verified_scientific_discovery')
  const disputedOrPartialIds = discoveries
    .filter((r) => r.physical_or_clinical_verified === 'disputed_or_partial')
    .map((r) => r.study_id)
    .sort((a, b) => a.localeCompare(b))

  const tiers: DiscoveryNoveltyCell[] = NOVELTY_TIER_ORDER.map((tier) => {
    const matched = discoveries.filter((r) => r.novelty_tier === tier)
    const byVerification: Record<string, number> = {}
    for (const status of VERIFICATION_STATUS_ORDER) {
      byVerification[status] = matched.filter((r) => r.physical_or_clinical_verified === status).length
    }
    return {
      noveltyTier: tier,
      total: matched.length,
      byVerification,
      studyIds: matched.map((r) => r.study_id).sort((a, b) => a.localeCompare(b))
    }
  })

  const tier4Cell = tiers.find((t) => t.noveltyTier === 'tier4_paradigm_new_theory')
  return {
    totalDiscoveryStudies: discoveries.length,
    tier4AutonomousCount: tier4Cell?.total ?? 0,
    disputedOrPartialIds,
    verifiedIndependentCount: discoveries.filter((r) => r.physical_or_clinical_verified === 'verified_independent')
      .length,
    verifiedAuthorLabCount: discoveries.filter((r) => r.physical_or_clinical_verified === 'verified_author_lab').length,
    inSilicoOnlyCount: discoveries.filter((r) => r.physical_or_clinical_verified === 'in_silico_only').length,
    tiers
  }
}

const BENCHMARK_ECOLOGICAL_PAIRING: Readonly<Record<string, { readonly pillar: string; readonly summary: string }>> = {
  'bench/swe-bench-verified': {
    pillar: 'developer_software',
    summary:
      'Saturated/near-ceiling repo-issue benchmark vs. mature-OSS METR slowdown (-18.8%, 38.8pp illusion) and greenfield Copilot gains.'
  },
  'bench/re-bench': {
    pillar: 'developer_software',
    summary:
      '97%+ isolated ML-optimization script score vs. noisy real-world R&D task withholding (METR late-2025 CI crosses zero).'
  },
  'bench/paperbench': {
    pillar: 'scientific_discovery',
    summary:
      'PaperBench measures tier0 literature reproduction (ICML 2024 code replication), strictly below tier2 algorithmic or tier3 wet-lab novelty.'
  },
  'bench/gpqa-diamond': {
    pillar: 'clinical_medicine',
    summary:
      'PhD-level closed QA vs. real physician+AI diagnostic/management RCTs showing null human+AI uplift despite strong standalone LLM scores.'
  },
  'bench/osworld-verified': {
    pillar: 'enterprise_knowledge_work',
    summary:
      'Desktop GUI benchmark success vs. TheAgentCompany real enterprise task failures and Danish n=25,000 ~0% earnings shift.'
  },
  'bench/workarena': {
    pillar: 'enterprise_knowledge_work',
    summary:
      'Single-task ServiceNow ceiling vs. multi-step enterprise reliability decay and jagged BCG outside-frontier errors.'
  },
  'bench/frontiermath': {
    pillar: 'scientific_discovery',
    summary:
      'Verifiable competition/research math saturation vs. 0 verified autonomous tier4_paradigm_new_theory discoveries.'
  },
  'bench/arc-agi-2': {
    pillar: 'scientific_discovery',
    summary:
      'Fluid-reasoning benchmark ceiling vs. persistent physical/wet-lab validation disputes (GNoME/A-Lab, clinical drug attrition).'
  }
}

export const buildBenchmarkVsEcologicalChasm = (
  benchRows: readonly BenchmarkCeilingRow[],
  rctRows: readonly EcologicalGroundTruthRow[]
): readonly BenchmarkEcologicalContrastRow[] => {
  const pillarCounts = new Map<string, number>()
  for (const r of rctRows) {
    const p = r.domain_pillar ?? 'unclassified'
    pillarCounts.set(p, (pillarCounts.get(p) ?? 0) + 1)
  }

  return benchRows.map((b) => {
    const pairing = BENCHMARK_ECOLOGICAL_PAIRING[b.benchmark_id] ?? {
      pillar: 'scientific_discovery',
      summary: 'Paired ecological ground-truth stratum.'
    }
    const nInPillar = pillarCounts.get(pairing.pillar) ?? 0
    return {
      benchmarkId: b.benchmark_id,
      benchmarkName: b.benchmark_name,
      saturationStatus: b.saturation_status,
      maxScore: b.max_score !== null ? round2(b.max_score) : null,
      humanBaseline: b.human_baseline !== null ? round2(b.human_baseline) : null,
      evalObsCount: b.eval_obs_count,
      pairedEcologicalPillar: pairing.pillar,
      ecologicalAnchorSummary: `[n=${nInPillar} in ${pairing.pillar}] ${pairing.summary}`
    }
  })
}

export const buildFieldAlignmentSummary = (rows: readonly EcologicalGroundTruthRow[]): readonly FieldAlignmentRow[] => {
  const grouped = new Map<string, EcologicalGroundTruthRow[]>()
  for (const row of rows) {
    const bucket = grouped.get(row.field_id)
    if (bucket) {
      bucket.push(row)
    } else {
      grouped.set(row.field_id, [row])
    }
  }

  return [...grouped.entries()]
    .map(([fieldId, items]) => {
      const first = items[0] as EcologicalGroundTruthRow
      const controlled = items.map((r) => r.measured_effect_pct).filter((v): v is number => v !== null)
      return {
        fieldId,
        fieldName: first.field_name,
        studyCount: items.length,
        formalizationScore1To5: first.formalization_score_1_5,
        rlvrVerifiabilityScore1To5: first.rlvr_verifiability_score_1_5,
        wetLabPhysicalDependency1To5: first.wet_lab_physical_dependency_1_5,
        controlledCount: controlled.length,
        medianControlledEffectPct: computeMedian(controlled),
        discoveryCount: items.filter((r) => r.study_type === 'verified_scientific_discovery').length
      }
    })
    .sort((a, b) => b.studyCount - a.studyCount || a.fieldId.localeCompare(b.fieldId))
}

const countByKey = (values: readonly (string | null)[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const raw of values) {
    const key = raw ?? 'null'
    out[key] = (out[key] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}

export const analyzeEcologicalValidity = (dbPath: string): EcologicalValidityReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const rows = db
      .query(
        "SELECT * FROM v_ecological_ground_truth WHERE domain_pillar IS NULL OR domain_pillar != 'physical_robotics'"
      )
      .all() as EcologicalGroundTruthRow[]
    const placeholders = BENCHMARK_CHASM_IDS.map(() => '?').join(', ')
    const benchRows = db
      .query(
        `SELECT
          b.id AS benchmark_id,
          b.name AS benchmark_name,
          b.saturation_status,
          b.metric_unit,
          b.scale_max,
          b.human_baseline,
          MAX(e.score) AS max_score,
          COUNT(e.obs_id) AS eval_obs_count
        FROM benchmarks b
        LEFT JOIN evals e ON e.benchmark_id = b.id
        WHERE b.id IN (${placeholders})
        GROUP BY b.id
        ORDER BY b.id ASC`
      )
      .all(...BENCHMARK_CHASM_IDS) as BenchmarkCeilingRow[]

    const stratifiedByPillar = summarizeByPillar(rows)
    const perceptionRealityLedger = buildPerceptionRealityLedger(rows)
    const discoveryNoveltyMatrix = buildDiscoveryNoveltyMatrix(rows)
    const benchmarkVsEcologicalChasm = buildBenchmarkVsEcologicalChasm(benchRows, rows)
    const fieldAlignmentSummary = buildFieldAlignmentSummary(rows)

    const controlledEffectCount = rows.filter((r) => r.measured_effect_pct !== null).length
    const uniqueSources = new Map<string, string | null>()
    for (const r of rows) {
      uniqueSources.set(r.source_id, r.content_sha256)
    }
    let shaVerifiedSourceCount = 0
    let nullShaSourceCount = 0
    for (const sha of uniqueSources.values()) {
      if (sha !== null) shaVerifiedSourceCount += 1
      else nullShaSourceCount += 1
    }

    const report: EcologicalValidityReport = {
      stepId: 'P4.24',
      viewName: 'v_ecological_ground_truth',
      antiPoolingPolicy:
        'Strict stratified-only aggregation: zero pooled grand mean across heterogeneous RCT metrics, absolute hallucination rates, or scientific discovery artifacts. Uniform sign convention on controlled effects: (+) = beneficial/speedup/accuracy gain, (-) = degradation/slowdown.',
      totals: {
        totalStudies: rows.length,
        controlledEffectCount,
        observationalOrDiscreteCount: rows.length - controlledEffectCount,
        discoveryCount: discoveryNoveltyMatrix.totalDiscoveryStudies,
        pillarsCovered: stratifiedByPillar.map((p) => p.domainPillar),
        tier4AutonomousCount: discoveryNoveltyMatrix.tier4AutonomousCount,
        shaVerifiedSourceCount,
        nullShaSourceCount,
        evidenceTierCounts: countByKey(rows.map((r) => r.evidence_tier)),
        studyDesignCounts: countByKey(rows.map((r) => r.study_design))
      },
      stratifiedByPillar,
      perceptionRealityLedger,
      discoveryNoveltyMatrix,
      benchmarkVsEcologicalChasm,
      fieldAlignmentSummary
    }

    const serialized = JSON.stringify(report)
    if (serialized.includes('NaN') || serialized.includes('Infinity')) {
      throw new Error('Ecological validity report contains non-finite numeric values (NaN/Infinity)')
    }
    return report
  } finally {
    db.close()
  }
}
