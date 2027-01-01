import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'

export const FRONTIER_LAB_ORG_IDS = ['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai'] as const

export const EPOCH_CHANCE_ADJUSTED_MCQ_BENCHMARKS = new Set<string>([
  'bench/winogrande',
  'bench/mmlu',
  'bench/arc-challenge',
  'bench/hellaswag',
  'bench/piqa',
  'bench/openbookqa',
  'bench/bbh'
])

export const EPOCH_BENCHMARK_SOURCE_ID = 'src-epoch-benchmark-data-2026-12-24'

export interface ClaimAuditViewRow {
  readonly claim_id: string
  readonly issuer_org_id: string
  readonly issuer_org_name: string
  readonly issuer_role: string
  readonly published_at: string
  readonly claim_type: string
  readonly audit_dimension: string | null
  readonly claim_summary: string
  readonly target_date: string | null
  readonly self_reported_value: number | null
  readonly independent_value: number | null
  readonly hype_delta: number | null
  readonly metric_unit: string | null
  readonly computed_ratio_self_to_ind: number | null
  readonly verification_status: string
  readonly is_resolved: number
  readonly evidence_tier: string | null
  readonly resolution_evaluated_at: string | null
  readonly linked_model_id: string | null
  readonly linked_benchmark_id: string | null
  readonly benchmark_name: string | null
  readonly source_id: string
  readonly primary_source_url: string
  readonly primary_source_sha256: string | null
  readonly independent_source_id: string | null
  readonly independent_source_url: string | null
  readonly independent_source_sha256: string | null
  readonly methodology_caveats: string
  readonly counter_evidence_summary: string | null
}

export interface EvalAuditRow {
  readonly model_id: string
  readonly org_id: string
  readonly release_date: string | null
  readonly benchmark_id: string
  readonly benchmark_version: string
  readonly score: number
  readonly harness_name: string
  readonly elicitation_mode: string
  readonly reasoning_effort: string | null
  readonly inference_cost_usd_per_task: number | null
  readonly source_type: string
  readonly observed_at: string
  readonly source_id: string
}

export interface ClaimLedgerSummary {
  readonly totalClaims: number
  readonly resolvedClaims: number
  readonly pendingOrUnverifiableClaims: number
  readonly pooledHypeDeltaGrandMean: null
  readonly antiPoolingPolicy: string
  readonly byOrg: Readonly<Record<string, number>>
  readonly frontierLabCoverage: Readonly<
    Record<
      string,
      {
        readonly total: number
        readonly resolved: number
        readonly verified: number
        readonly partiallyVerified: number
        readonly inflatedOrCherrypicked: number
        readonly falsified: number
        readonly unverifiable: number
        readonly pending: number
      }
    >
  >
  readonly byClaimType: Readonly<Record<string, number>>
  readonly byAuditDimension: Readonly<Record<string, number>>
  readonly byVerificationStatus: Readonly<Record<string, number>>
  readonly byEvidenceTier: Readonly<Record<string, number>>
  readonly uniquePrimarySources: number
  readonly shaVerifiedPrimarySources: number
  readonly nullShaPrimarySources: number
}

export interface DeltaHypePair {
  readonly orgId: string
  readonly modelId: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly selfReportedSourceId: string
  readonly selfReportedHarness: string
  readonly selfReportedMax: number
  readonly selfReportedAvg: number
  readonly selfReportedCount: number
  readonly independentAvg: number
  readonly independentMin: number
  readonly independentMax: number
  readonly independentCount: number
  readonly deltaMaxMinusIndAvg: number
  readonly deltaAvgMinusIndAvg: number
  readonly harnessAttribution: 'first_party_or_epoch_lab_report' | 'third_party_scaffold_submission_on_leaderboard'
  readonly quarantineReason: string | null
}

export interface DeltaHypeOrgSummary {
  readonly orgId: string
  readonly pairCount: number
  readonly medianDeltaMaxPp: number | null
  readonly minDeltaMaxPp: number | null
  readonly maxDeltaMaxPp: number | null
  readonly positivePairCount: number
  readonly negativePairCount: number
}

export interface ExactVersionDeltaHypeResult {
  readonly matchingRule: string
  readonly validMatchedPairCount: number
  readonly scaleMismatchQuarantinedCount: number
  readonly crossVersionUnmatchedCount: number
  readonly validMatchedPairs: readonly DeltaHypePair[]
  readonly scaleMismatchQuarantinedPairs: readonly DeltaHypePair[]
  readonly byOrgSummary: readonly DeltaHypeOrgSummary[]
}

export interface FileDrawerOrgRow {
  readonly orgId: string
  readonly cohortModels: number
  readonly modelsWithAnySelfReport: number
  readonly modelSelfReportCoveragePct: number | null
  readonly totalIndependentBenchmarks: number
  readonly totalSelfReportedBenchmarksOnCohort: number
  readonly selfReportToIndependentRatioPct: number | null
  readonly meanIndPercentileOnSelfReported: number | null
  readonly meanIndPercentileOnOmitted: number | null
  readonly percentileAsymmetryPp: number | null
  readonly confounderWarning: string
}

export interface FileDrawerBiasResult {
  readonly cohortDefinition: string
  readonly confounderNote: string
  readonly frontierLabs: readonly FileDrawerOrgRow[]
}

export interface ScaffoldInflationRow {
  readonly orgId: string
  readonly modelId: string
  readonly benchmarkId: string
  readonly benchmarkVersion: string
  readonly variantCount: number
  readonly minScore: number
  readonly maxScore: number
  readonly scoreSpreadPp: number
  readonly minHarness: string
  readonly maxHarness: string
  readonly minCostUsd: number | null
  readonly maxCostUsd: number | null
  readonly costMultiplierX: number | null
}

export interface ScaffoldInflationResult {
  readonly groupingRule: string
  readonly minSpreadThresholdPp: number
  readonly pairCount: number
  readonly pairsWithCostMultiplierCount: number
  readonly topBySpread: readonly ScaffoldInflationRow[]
  readonly topByCostMultiplier: readonly ScaffoldInflationRow[]
}

export interface HoldoutTransitionSummary {
  readonly transitionId: string
  readonly label: string
  readonly matchedModelCount: number
  readonly meanDeltaPp: number | null
  readonly medianDeltaPp: number | null
  readonly worstDropPp: number | null
  readonly worstDropModelId: string | null
  readonly interpretation: 'difficulty_step_up_and_or_ood' | 'contamination_plus_difficulty'
  readonly examples: readonly {
    readonly modelId: string
    readonly baselineScore: number
    readonly holdoutScore: number
    readonly deltaPp: number
  }[]
}

export interface ClaimAuditReport {
  readonly stepId: 'P4.25'
  readonly viewName: 'v_claim_audits'
  readonly ledgerSummary: ClaimLedgerSummary
  readonly exactVersionDeltaHype: ExactVersionDeltaHypeResult
  readonly fileDrawerBias: FileDrawerBiasResult
  readonly scaffoldAndTtcInflation: ScaffoldInflationResult
  readonly holdoutAndContaminationDrops: readonly HoldoutTransitionSummary[]
}

const round2 = (n: number): number => Math.round(n * 100) / 100
const round4 = (n: number): number => Math.round(n * 10_000) / 10_000

const computeMean = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sum = values.reduce((acc, v) => acc + v, 0)
  return round2(sum / values.length)
}

const computeMedian = (values: readonly number[]): number | null => {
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

const countSorted = (values: readonly (string | null)[]): Record<string, number> => {
  const counts: Record<string, number> = {}
  for (const raw of values) {
    const k = raw ?? 'null'
    counts[k] = (counts[k] ?? 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

const isEpochChanceAdjustedMcqRow = (row: EvalAuditRow): boolean =>
  row.source_type === 'self_reported' &&
  row.source_id === EPOCH_BENCHMARK_SOURCE_ID &&
  row.harness_name === 'lab-self-report' &&
  EPOCH_CHANCE_ADJUSTED_MCQ_BENCHMARKS.has(row.benchmark_id)

const classifyHarnessAttribution = (harnessName: string, sourceId: string): DeltaHypePair['harnessAttribution'] => {
  if (sourceId === EPOCH_BENCHMARK_SOURCE_ID || harnessName === 'lab-self-report') {
    return 'first_party_or_epoch_lab_report'
  }
  const lower = harnessName.toLowerCase()
  if (
    lower.includes('claude code') ||
    lower.includes('gemini cli') ||
    lower.includes('openai') ||
    lower.includes('codex') ||
    lower.includes('grok') ||
    lower.includes('llama')
  ) {
    return 'first_party_or_epoch_lab_report'
  }
  return 'third_party_scaffold_submission_on_leaderboard'
}

export const summarizeClaimLedger = (rows: readonly ClaimAuditViewRow[]): ClaimLedgerSummary => {
  const resolvedClaims = rows.filter((r) => r.is_resolved === 1).length
  const frontierLabCoverage: Record<
    string,
    {
      total: number
      resolved: number
      verified: number
      partiallyVerified: number
      inflatedOrCherrypicked: number
      falsified: number
      unverifiable: number
      pending: number
    }
  > = {}
  for (const orgId of FRONTIER_LAB_ORG_IDS) {
    const orgRows = rows.filter((r) => r.issuer_org_id === orgId)
    frontierLabCoverage[orgId] = {
      total: orgRows.length,
      resolved: orgRows.filter((r) => r.is_resolved === 1).length,
      verified: orgRows.filter((r) => r.verification_status === 'verified').length,
      partiallyVerified: orgRows.filter((r) => r.verification_status === 'partially_verified').length,
      inflatedOrCherrypicked: orgRows.filter((r) => r.verification_status === 'inflated_or_cherrypicked').length,
      falsified: orgRows.filter((r) => r.verification_status === 'falsified').length,
      unverifiable: orgRows.filter((r) => r.verification_status === 'unverifiable').length,
      pending: orgRows.filter((r) => r.verification_status === 'pending').length
    }
  }

  const primarySources = new Map<string, string | null>()
  for (const r of rows) {
    primarySources.set(r.source_id, r.primary_source_sha256)
  }
  let shaVerifiedPrimarySources = 0
  let nullShaPrimarySources = 0
  for (const sha of primarySources.values()) {
    if (sha !== null) shaVerifiedPrimarySources += 1
    else nullShaPrimarySources += 1
  }

  return {
    totalClaims: rows.length,
    resolvedClaims,
    pendingOrUnverifiableClaims: rows.length - resolvedClaims,
    pooledHypeDeltaGrandMean: null,
    antiPoolingPolicy:
      'Zero cross-unit pooled hype_delta grand mean: percentage-point gaps, USD prices, Elo points, robot units, and qualitative disclosures are non-commensurable and never averaged together.',
    byOrg: countSorted(rows.map((r) => r.issuer_org_id)),
    frontierLabCoverage,
    byClaimType: countSorted(rows.map((r) => r.claim_type)),
    byAuditDimension: countSorted(rows.map((r) => r.audit_dimension)),
    byVerificationStatus: countSorted(rows.map((r) => r.verification_status)),
    byEvidenceTier: countSorted(rows.map((r) => r.evidence_tier)),
    uniquePrimarySources: primarySources.size,
    shaVerifiedPrimarySources,
    nullShaPrimarySources
  }
}

export const computeExactVersionDeltaHype = (evalRows: readonly EvalAuditRow[]): ExactVersionDeltaHypeResult => {
  const srGroups = new Map<string, EvalAuditRow[]>()
  const indGroups = new Map<string, EvalAuditRow[]>()
  const indModelBenchSet = new Set<string>()

  for (const row of evalRows) {
    const bv = row.benchmark_version ?? ''
    const exactKey = `${row.model_id}||${row.benchmark_id}||${bv}`
    if (row.source_type === 'self_reported') {
      const groupKey = `${exactKey}||${row.source_id}||${row.harness_name}`
      const bucket = srGroups.get(groupKey)
      if (bucket) bucket.push(row)
      else srGroups.set(groupKey, [row])
    } else if (row.source_type === 'independent' || row.source_type === 'reproduced') {
      const bucket = indGroups.get(exactKey)
      if (bucket) bucket.push(row)
      else indGroups.set(exactKey, [row])
      indModelBenchSet.add(`${row.model_id}||${row.benchmark_id}`)
    }
  }

  const validMatchedPairs: DeltaHypePair[] = []
  const scaleMismatchQuarantinedPairs: DeltaHypePair[] = []
  let crossVersionUnmatchedCount = 0

  for (const srRows of srGroups.values()) {
    const sample = srRows[0]
    if (!sample) continue
    const bv = sample.benchmark_version ?? ''
    const exactKey = `${sample.model_id}||${sample.benchmark_id}||${bv}`
    const indRows = indGroups.get(exactKey)
    if (!indRows || indRows.length === 0) {
      if (indModelBenchSet.has(`${sample.model_id}||${sample.benchmark_id}`)) {
        crossVersionUnmatchedCount += 1
      }
      continue
    }

    const srScores = srRows.map((r) => r.score)
    const indScores = indRows.map((r) => r.score)
    const srMax = round2(Math.max(...srScores))
    const srAvg = computeMean(srScores) ?? 0
    const indAvg = computeMean(indScores) ?? 0
    const indMin = round2(Math.min(...indScores))
    const indMax = round2(Math.max(...indScores))
    const quarantined = isEpochChanceAdjustedMcqRow(sample)

    const pair: DeltaHypePair = {
      orgId: sample.org_id,
      modelId: sample.model_id,
      benchmarkId: sample.benchmark_id,
      benchmarkVersion: bv,
      selfReportedSourceId: sample.source_id,
      selfReportedHarness: sample.harness_name,
      selfReportedMax: srMax,
      selfReportedAvg: srAvg,
      selfReportedCount: srRows.length,
      independentAvg: indAvg,
      independentMin: indMin,
      independentMax: indMax,
      independentCount: indRows.length,
      deltaMaxMinusIndAvg: round2(srMax - indAvg),
      deltaAvgMinusIndAvg: round2(srAvg - indAvg),
      harnessAttribution: classifyHarnessAttribution(sample.harness_name, sample.source_id),
      quarantineReason: quarantined
        ? 'Epoch AI lab-self-report MCQ chance-adjusted normalized accuracy (acc - chance) / (1 - chance) is non-commensurable with raw accuracy on independent harnesses.'
        : null
    }

    if (quarantined) {
      scaleMismatchQuarantinedPairs.push(pair)
    } else {
      validMatchedPairs.push(pair)
    }
  }

  validMatchedPairs.sort(
    (a, b) => Math.abs(b.deltaMaxMinusIndAvg) - Math.abs(a.deltaMaxMinusIndAvg) || a.modelId.localeCompare(b.modelId)
  )
  scaleMismatchQuarantinedPairs.sort(
    (a, b) => Math.abs(b.deltaMaxMinusIndAvg) - Math.abs(a.deltaMaxMinusIndAvg) || a.modelId.localeCompare(b.modelId)
  )

  const orgMap = new Map<string, DeltaHypePair[]>()
  for (const pair of validMatchedPairs) {
    const bucket = orgMap.get(pair.orgId)
    if (bucket) bucket.push(pair)
    else orgMap.set(pair.orgId, [pair])
  }

  const byOrgSummary: DeltaHypeOrgSummary[] = [...orgMap.entries()]
    .map(([orgId, pairs]) => {
      const deltas = pairs.map((p) => p.deltaMaxMinusIndAvg)
      return {
        orgId,
        pairCount: pairs.length,
        medianDeltaMaxPp: computeMedian(deltas),
        minDeltaMaxPp: round2(Math.min(...deltas)),
        maxDeltaMaxPp: round2(Math.max(...deltas)),
        positivePairCount: deltas.filter((d) => d > 0).length,
        negativePairCount: deltas.filter((d) => d < 0).length
      }
    })
    .sort((a, b) => b.pairCount - a.pairCount || a.orgId.localeCompare(b.orgId))

  return {
    matchingRule:
      'Strict exact join on (model_id, benchmark_id, benchmark_version). Quarantines Epoch AI chance-adjusted MCQ lab-self-report rows on 7 legacy benchmarks separately and tracks harnessAttribution to separate third-party leaderboard scaffolds from first-party lab reports.',
    validMatchedPairCount: validMatchedPairs.length,
    scaleMismatchQuarantinedCount: scaleMismatchQuarantinedPairs.length,
    crossVersionUnmatchedCount,
    validMatchedPairs,
    scaleMismatchQuarantinedPairs,
    byOrgSummary
  }
}

export const computeFileDrawerBias = (evalRows: readonly EvalAuditRow[]): FileDrawerBiasResult => {
  // Compute within-benchmark empirical percentiles across all independent/reproduced model-max scores
  const benchModelMax = new Map<string, Map<string, number>>()
  for (const row of evalRows) {
    if (row.source_type !== 'independent' && row.source_type !== 'reproduced') continue
    let modelMap = benchModelMax.get(row.benchmark_id)
    if (!modelMap) {
      modelMap = new Map<string, number>()
      benchModelMax.set(row.benchmark_id, modelMap)
    }
    const prev = modelMap.get(row.model_id)
    if (prev === undefined || row.score > prev) {
      modelMap.set(row.model_id, row.score)
    }
  }

  const benchPercentiles = new Map<string, Map<string, number>>()
  for (const [benchId, modelMap] of benchModelMax.entries()) {
    const scores = [...modelMap.values()].sort((a, b) => a - b)
    const pctMap = new Map<string, number>()
    if (scores.length <= 1) {
      for (const mid of modelMap.keys()) pctMap.set(mid, 50)
    } else {
      for (const [mid, score] of modelMap.entries()) {
        const belowOrEq = scores.filter((s) => s <= score).length
        pctMap.set(mid, round2(((belowOrEq - 1) / (scores.length - 1)) * 100))
      }
    }
    benchPercentiles.set(benchId, pctMap)
  }

  // Group metadata & benchmark sets by model
  const modelMeta = new Map<string, { orgId: string; releaseDate: string | null }>()
  const modelIndBenches = new Map<string, Set<string>>()
  const modelSrBenches = new Map<string, Set<string>>()
  for (const row of evalRows) {
    if (!modelMeta.has(row.model_id)) {
      modelMeta.set(row.model_id, { orgId: row.org_id, releaseDate: row.release_date })
    }
    if (row.source_type === 'independent' || row.source_type === 'reproduced') {
      let s = modelIndBenches.get(row.model_id)
      if (!s) {
        s = new Set<string>()
        modelIndBenches.set(row.model_id, s)
      }
      s.add(row.benchmark_id)
    } else if (row.source_type === 'self_reported') {
      let s = modelSrBenches.get(row.model_id)
      if (!s) {
        s = new Set<string>()
        modelSrBenches.set(row.model_id, s)
      }
      s.add(row.benchmark_id)
    }
  }

  const frontierLabs: FileDrawerOrgRow[] = FRONTIER_LAB_ORG_IDS.map((orgId) => {
    const cohortModels: string[] = []
    for (const [modelId, meta] of modelMeta.entries()) {
      const indCount = modelIndBenches.get(modelId)?.size ?? 0
      if (meta.orgId === orgId && (meta.releaseDate ?? '') >= '2024-01-01' && indCount >= 5) {
        cohortModels.push(modelId)
      }
    }

    let modelsWithAnySelfReport = 0
    let totalIndependentBenchmarks = 0
    let totalSelfReportedBenchmarksOnCohort = 0
    const srPctiles: number[] = []
    const omittedPctiles: number[] = []

    for (const modelId of cohortModels) {
      const indSet = modelIndBenches.get(modelId) ?? new Set<string>()
      const srSet = modelSrBenches.get(modelId) ?? new Set<string>()
      totalIndependentBenchmarks += indSet.size
      totalSelfReportedBenchmarksOnCohort += srSet.size
      if (srSet.size > 0) {
        modelsWithAnySelfReport += 1
        for (const benchId of indSet) {
          const pct = benchPercentiles.get(benchId)?.get(modelId)
          if (pct === undefined) continue
          if (srSet.has(benchId)) srPctiles.push(pct)
          else omittedPctiles.push(pct)
        }
      }
    }

    const meanSrPct = computeMean(srPctiles)
    const meanOmittedPct = computeMean(omittedPctiles)
    return {
      orgId,
      cohortModels: cohortModels.length,
      modelsWithAnySelfReport,
      modelSelfReportCoveragePct:
        cohortModels.length > 0 ? round2((modelsWithAnySelfReport * 100) / cohortModels.length) : null,
      totalIndependentBenchmarks,
      totalSelfReportedBenchmarksOnCohort,
      selfReportToIndependentRatioPct:
        totalIndependentBenchmarks > 0
          ? round2((totalSelfReportedBenchmarksOnCohort * 100) / totalIndependentBenchmarks)
          : null,
      meanIndPercentileOnSelfReported: meanSrPct,
      meanIndPercentileOnOmitted: meanOmittedPct,
      percentileAsymmetryPp: meanSrPct !== null && meanOmittedPct !== null ? round2(meanSrPct - meanOmittedPct) : null,
      confounderWarning:
        'Includes upstream ingestion-coverage absence: a 0% self-report rate means zero lab-submitted rows were ingested by Epoch/SWE-bench/Terminal-Bench/OSWorld, NOT necessarily that a lab omitted every benchmark from its blog.'
    }
  })

  return {
    cohortDefinition:
      'Frontier-lab models released >= 2024-01-01 with >= 5 distinct independent/reproduced benchmarks in canonical evals.',
    confounderNote:
      'Separates lab selective-omission asymmetry (mean percentile of self-reported vs. omitted benchmarks on models with >= 1 self-reported eval) from upstream ingestion-coverage absence.',
    frontierLabs
  }
}

export const computeScaffoldAndTtcInflation = (
  evalRows: readonly EvalAuditRow[],
  minSpreadThresholdPp = 8
): ScaffoldInflationResult => {
  const groups = new Map<string, EvalAuditRow[]>()
  for (const row of evalRows) {
    const bv = row.benchmark_version ?? ''
    const key = `${row.model_id}||${row.benchmark_id}||${bv}`
    const bucket = groups.get(key)
    if (bucket) bucket.push(row)
    else groups.set(key, [row])
  }

  const rows: ScaffoldInflationRow[] = []
  for (const items of groups.values()) {
    if (items.length < 2) continue
    const first = items[0]
    if (!first) continue
    let minRow = first
    let maxRow = first
    for (const r of items) {
      if (r.score < minRow.score) minRow = r
      if (r.score > maxRow.score) maxRow = r
    }
    const spread = round2(maxRow.score - minRow.score)
    if (spread < minSpreadThresholdPp) continue

    const positiveCosts = items
      .map((r) => r.inference_cost_usd_per_task)
      .filter((c): c is number => c !== null && Number.isFinite(c) && c > 0)
    const minCostUsd = positiveCosts.length > 0 ? round4(Math.min(...positiveCosts)) : null
    const maxCostUsd = positiveCosts.length > 0 ? round4(Math.max(...positiveCosts)) : null
    const costMultiplierX =
      positiveCosts.length >= 2 && minCostUsd !== null && minCostUsd > 0 && maxCostUsd !== null
        ? round2(maxCostUsd / minCostUsd)
        : null

    rows.push({
      orgId: first.org_id,
      modelId: first.model_id,
      benchmarkId: first.benchmark_id,
      benchmarkVersion: first.benchmark_version ?? '',
      variantCount: items.length,
      minScore: round2(minRow.score),
      maxScore: round2(maxRow.score),
      scoreSpreadPp: spread,
      minHarness: minRow.harness_name,
      maxHarness: maxRow.harness_name,
      minCostUsd,
      maxCostUsd,
      costMultiplierX
    })
  }

  const topBySpread = [...rows]
    .sort((a, b) => b.scoreSpreadPp - a.scoreSpreadPp || a.modelId.localeCompare(b.modelId))
    .slice(0, 25)
  const withCost = rows.filter((r) => r.costMultiplierX !== null && r.costMultiplierX > 1)
  const topByCostMultiplier = [...withCost]
    .sort((a, b) => (b.costMultiplierX ?? 0) - (a.costMultiplierX ?? 0) || a.modelId.localeCompare(b.modelId))
    .slice(0, 25)

  return {
    groupingRule:
      'Strict exact-version grouping on (model_id, benchmark_id, benchmark_version) so harder cross-version benchmark updates (e.g., Terminal-Bench 2.1 -> 4.1 or OSWorld verified -> v2) are NEVER conflated with scaffold/TTC inflation.',
    minSpreadThresholdPp,
    pairCount: rows.length,
    pairsWithCostMultiplierCount: withCost.length,
    topBySpread,
    topByCostMultiplier
  }
}

interface HoldoutSpec {
  readonly transitionId: string
  readonly label: string
  readonly interpretation: HoldoutTransitionSummary['interpretation']
  readonly isBaseline: (r: EvalAuditRow) => boolean
  readonly isHoldout: (r: EvalAuditRow) => boolean
}

const HOLDOUT_SPECS: readonly HoldoutSpec[] = [
  {
    transitionId: 'arc-agi-1-to-2',
    label: 'ARC-AGI-1 → ARC-AGI-2',
    interpretation: 'difficulty_step_up_and_or_ood',
    isBaseline: (r) => r.benchmark_id === 'bench/arc-agi-1',
    isHoldout: (r) => r.benchmark_id === 'bench/arc-agi-2'
  },
  {
    transitionId: 'frontiermath-t13-to-t4',
    label: 'FrontierMath Tiers 1–3 → Tier 4',
    interpretation: 'difficulty_step_up_and_or_ood',
    isBaseline: (r) => r.benchmark_id === 'bench/frontiermath' && r.benchmark_version.startsWith('tiers-1-3'),
    isHoldout: (r) => r.benchmark_id === 'bench/frontiermath' && r.benchmark_version.startsWith('tier-4')
  },
  {
    transitionId: 'swe-bench-verified-to-full',
    label: 'SWE-bench Verified → Full',
    interpretation: 'contamination_plus_difficulty',
    isBaseline: (r) => r.benchmark_id === 'bench/swe-bench-verified',
    isHoldout: (r) => r.benchmark_id === 'bench/swe-bench-full'
  },
  {
    transitionId: 'mmlu-to-mmlu-pro',
    label: 'MMLU → MMLU-Pro',
    interpretation: 'contamination_plus_difficulty',
    isBaseline: (r) => r.benchmark_id === 'bench/mmlu',
    isHoldout: (r) => r.benchmark_id === 'bench/mmlu-pro'
  },
  {
    transitionId: 'terminal-bench-2x-to-4x',
    label: 'Terminal-Bench 2.x → 4.x',
    interpretation: 'difficulty_step_up_and_or_ood',
    isBaseline: (r) =>
      r.benchmark_id === 'bench/terminal-bench' &&
      (r.benchmark_version === '2.0' || r.benchmark_version === '2.1' || r.benchmark_version === 'v2'),
    isHoldout: (r) =>
      r.benchmark_id === 'bench/terminal-bench' && (r.benchmark_version === '4.0' || r.benchmark_version === '4.1')
  }
]

export const computeHoldoutAndContaminationDrops = (
  evalRows: readonly EvalAuditRow[]
): readonly HoldoutTransitionSummary[] => {
  const indRows = evalRows.filter((r) => r.source_type === 'independent' || r.source_type === 'reproduced')

  return HOLDOUT_SPECS.map((spec) => {
    const baseMax = new Map<string, number>()
    const holdMax = new Map<string, number>()
    for (const row of indRows) {
      if (spec.isBaseline(row)) {
        const prev = baseMax.get(row.model_id)
        if (prev === undefined || row.score > prev) baseMax.set(row.model_id, row.score)
      }
      if (spec.isHoldout(row)) {
        const prev = holdMax.get(row.model_id)
        if (prev === undefined || row.score > prev) holdMax.set(row.model_id, row.score)
      }
    }

    const pairs: { modelId: string; baselineScore: number; holdoutScore: number; deltaPp: number }[] = []
    for (const [modelId, bScore] of baseMax.entries()) {
      const hScore = holdMax.get(modelId)
      if (hScore === undefined) continue
      pairs.push({
        modelId,
        baselineScore: round2(bScore),
        holdoutScore: round2(hScore),
        deltaPp: round2(hScore - bScore)
      })
    }

    pairs.sort((a, b) => a.deltaPp - b.deltaPp || a.modelId.localeCompare(b.modelId))
    const deltas = pairs.map((p) => p.deltaPp)
    const worst = pairs[0] ?? null

    return {
      transitionId: spec.transitionId,
      label: spec.label,
      matchedModelCount: pairs.length,
      meanDeltaPp: computeMean(deltas),
      medianDeltaPp: computeMedian(deltas),
      worstDropPp: worst?.deltaPp ?? null,
      worstDropModelId: worst?.modelId ?? null,
      interpretation: spec.interpretation,
      examples: pairs.slice(0, 8)
    }
  })
}

export const auditClaims = (dbPath: string): ClaimAuditReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    const claimRows = db
      .query(
        `SELECT * FROM v_claim_audits
         WHERE issuer_org_id IN ('openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai')
            OR claim_id = 'claim-tesla-optimus-20k-week'`
      )
      .all() as ClaimAuditViewRow[]
    const evalRows = db
      .query(
        `WITH all_models AS (
          SELECT id, org_id, release_date FROM models
          UNION ALL
          SELECT id, org_id, release_date FROM models_tier2
        )
        SELECT
          e.model_id,
          m.org_id,
          m.release_date,
          e.benchmark_id,
          COALESCE(e.benchmark_version, '') AS benchmark_version,
          e.score,
          e.harness_name,
          e.elicitation_mode,
          e.reasoning_effort,
          e.inference_cost_usd_per_task,
          e.source_type,
          e.observed_at,
          e.source_id
        FROM evals e
        JOIN all_models m ON m.id = e.model_id`
      )
      .all() as EvalAuditRow[]

    const report: ClaimAuditReport = {
      stepId: 'P4.25',
      viewName: 'v_claim_audits',
      ledgerSummary: summarizeClaimLedger(claimRows),
      exactVersionDeltaHype: computeExactVersionDeltaHype(evalRows),
      fileDrawerBias: computeFileDrawerBias(evalRows),
      scaffoldAndTtcInflation: computeScaffoldAndTtcInflation(evalRows),
      holdoutAndContaminationDrops: computeHoldoutAndContaminationDrops(evalRows)
    }

    const serialized = JSON.stringify(report)
    if (serialized.includes('NaN') || serialized.includes('Infinity')) {
      throw new Error('Claim audit report contains non-finite numeric values (NaN/Infinity)')
    }
    return report
  } finally {
    db.close()
  }
}
