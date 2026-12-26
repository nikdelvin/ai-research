import { Database } from 'bun:sqlite'
import { existsSync } from 'node:fs'
import { fitMultipleOls, fitSimpleOls, tDistributionTwoSidedPValue } from './ring1a-analysis.ts'

export interface FieldBudgetRow {
  readonly fieldId: string
  readonly fieldName: string
  readonly parentGroup: string
  readonly formalization: number
  readonly rlvrVerifiability: number
  readonly wetLabDependency: number
  readonly dcriScore: number
  readonly isTop5: boolean
  readonly wave1OpenLowB: number
  readonly wave1OpenMidB: number
  readonly wave1OpenHighB: number
  readonly wave1NonOpenLowB: number
  readonly wave1NonOpenMidB: number
  readonly wave1NonOpenHighB: number
  readonly wave1TotalLowB: number
  readonly wave1TotalMidB: number
  readonly wave1TotalHighB: number
  readonly openalexProseMidB: number
  readonly wave1OpenSharePct: number | null
  readonly openalexOaSharePct: number | null
  readonly wave2RlvrMidB: number
  readonly wave3TelemetryMidB: number
  readonly linkedBenchmarks: number
  readonly saturatedBenchmarks: number
  readonly activeBenchmarks: number
  readonly evalRows: number
  readonly saturationSharePct: number | null
  readonly frontierMaxNormPct: number | null
  readonly activeFrontierMaxNormPct: number | null
  readonly preO1MaxNormPct: number | null
  readonly postO1MaxNormPct: number | null
  readonly postO1GainPp: number | null
}

export interface SpearmanResult {
  readonly n: number
  readonly rho: number
  readonly tStat: number
  readonly pValue: number
}

export interface PartialVarianceResult {
  readonly outcome: string
  readonly sampleScope: string
  readonly tokenVariant: 'low' | 'mid' | 'high'
  readonly n: number
  readonly fullR2: number
  readonly fullAdjR2: number
  readonly r2TokensOnly: number
  readonly r2FormRlvrOnly: number
  readonly r2WetLabOnly: number
  readonly uniqueDeltaR2Tokens: number
  readonly uniqueDeltaR2FormRlvr: number
  readonly uniqueDeltaR2WetLab: number
  readonly betaTokensLog10: number
  readonly pTokensLog10: number
  readonly betaFormRlvrSum: number
  readonly pFormRlvrSum: number
  readonly betaWetLab: number
  readonly pWetLab: number
}

export interface Top5ComparisonRow {
  readonly metric: string
  readonly top5Mean: number
  readonly nonTop5Mean: number
  readonly ratioOrDiff: number
  readonly mannWhitneyU: number
  readonly zScore: number
}

export interface GlobalEnvelopeReconciliation {
  readonly wave1NonOverlapping28FieldsLowT: number
  readonly wave1NonOverlapping28FieldsMidT: number
  readonly wave1NonOverlapping28FieldsHighT: number
  readonly wave1OpenMidT: number
  readonly wave1NonOpenMidT: number
  readonly wave1OpenSharePct: number
  readonly openalexScholarlyProseMidT: number
  readonly codeSwhAndSeMidT: number
  readonly bioSequenceBanksMidT: number
  readonly patentsUsptoEpoMidT: number
  readonly legalAndSecMidT: number
  readonly commonCrawlFilteredMidT: number
  readonly commonCrawlExactDedupMidT: number
  readonly worldcatUniqueBooksMidT: number
  readonly firstPartyPlatformSilosMidT: number
  readonly combinedWave1PlusSilosMidT: number
  readonly epochAiEnvelopeMidT: number
  readonly epochAiEnvelopeLowT: number
  readonly epochAiEnvelopeHighT: number
  readonly wave2RlvrMidT: number
  readonly wave3TelemetryMidT: number
  readonly openCorpusReferenceProxies: readonly {
    readonly corpusId: string
    readonly slice: string
    readonly tokensT: number
  }[]
}

export interface CounterEvidenceDiagnostics {
  readonly mathStockParadox: {
    readonly mathOpenAlexProseMidB: number
    readonly mathOpenAlexRankOf26: number
    readonly mathWave1MidB: number
    readonly mathWave1RankOf28: number
    readonly mathWave2RlvrMidB: number
    readonly mathEvalRows: number
    readonly mathLinkedBenchmarks: number
    readonly mathSaturatedBenchmarks: number
    readonly biologyToMathWave1Ratio: number
    readonly socialSciencesToMathOpenAlexRatio: number
  }
  readonly examVsRealitySplit: {
    readonly clinicalMedicineMaxExamPct: number | null
    readonly clinicalMedicineWetLab: number
    readonly lawGovernanceMaxExamPct: number | null
    readonly lawGovernanceRlvr: number
    readonly computerUseWorkArenaL3MaxPct: number | null
    readonly computerUseOsWorldMaxPct: number | null
    readonly rctStudiesCount: number
  }
  readonly benchmarkSelectionBias: {
    readonly totalEvalRows: number
    readonly totalBenchmarkFieldLinks: number
    readonly top5ShareOfFieldEvalLinksPct: number
    readonly top5PlusCsGeneralSharePct: number
    readonly zeroBenchmarkFields: readonly string[]
    readonly zeroBenchmarkCount: number
    readonly lowBenchFieldsLeq2Count: number
    readonly scolaryBioToolSharePct: number | null
  }
}

export interface Ring1bFieldAnalysisReport {
  readonly generatedAt: string
  readonly fields: readonly FieldBudgetRow[]
  readonly globalReconciliation: GlobalEnvelopeReconciliation
  readonly correlations: readonly {
    readonly predictor: string
    readonly outcome: string
    readonly sampleScope: string
    readonly spearman: SpearmanResult
    readonly olsR2: number
  }[]
  readonly partialVarianceDecompositions: readonly PartialVarianceResult[]
  readonly top5VsNonTop5: readonly Top5ComparisonRow[]
  readonly counterEvidence: CounterEvidenceDiagnostics
}

const round = (v: number, digits = 4): number => {
  const factor = 10 ** digits
  return Math.round(v * factor) / factor
}

/** Compute mid-ranks with exact tie averaging (1-indexed). */
export const computeMidRanks = (values: readonly number[]): number[] => {
  const indexed = values.map((v, idx) => ({ v, idx })).sort((a, b) => a.v - b.v)
  const ranks = new Array<number>(values.length).fill(0)
  let i = 0
  while (i < indexed.length) {
    let j = i
    while (j + 1 < indexed.length && indexed[j + 1]?.v === indexed[i]?.v) {
      j += 1
    }
    const avgRank = (i + j) / 2 + 1
    for (let k = i; k <= j; k += 1) {
      const target = indexed[k]
      if (target) ranks[target.idx] = avgRank
    }
    i = j + 1
  }
  return ranks
}

/** Exact Spearman rank correlation with tie handling and Student-t two-sided p-value. */
export const spearmanCorrelation = (xs: readonly number[], ys: readonly number[]): SpearmanResult | null => {
  const n = Math.min(xs.length, ys.length)
  if (n < 4) return null
  const rx = computeMidRanks(xs.slice(0, n))
  const ry = computeMidRanks(ys.slice(0, n))
  const meanX = rx.reduce((a, b) => a + b, 0) / n
  const meanY = ry.reduce((a, b) => a + b, 0) / n
  let sxx = 0
  let syy = 0
  let sxy = 0
  for (let i = 0; i < n; i += 1) {
    const dx = (rx[i] ?? 0) - meanX
    const dy = (ry[i] ?? 0) - meanY
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }
  if (sxx <= 1e-15 || syy <= 1e-15) return null
  const rho = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)))
  const tStat = Math.abs(rho) >= 1 - 1e-12 ? Number.POSITIVE_INFINITY : rho * Math.sqrt((n - 2) / (1 - rho * rho))
  const pValue = Number.isFinite(tStat) ? tDistributionTwoSidedPValue(tStat, n - 2) : 0
  return { n, rho: round(rho, 4), tStat: Number.isFinite(tStat) ? round(tStat, 3) : 999, pValue: round(pValue, 6) }
}

/** Exact Mann-Whitney U and normal-approximation z-score (groupA > groupB => positive z). */
export const mannWhitneyU = (groupA: readonly number[], groupB: readonly number[]): { u: number; z: number } => {
  const n1 = groupA.length
  const n2 = groupB.length
  if (n1 === 0 || n2 === 0) return { u: 0, z: 0 }
  let u = 0
  for (const a of groupA) {
    for (const b of groupB) {
      if (a > b) u += 1
      else if (a === b) u += 0.5
    }
  }
  const meanU = (n1 * n2) / 2
  const sdU = Math.sqrt((n1 * n2 * (n1 + n2 + 1)) / 12)
  const z = sdU > 1e-12 ? (u - meanU) / sdU : 0
  return { u: round(u, 2), z: round(z, 3) }
}

const runPartialVariance = (
  rows: readonly FieldBudgetRow[],
  outcomeName: string,
  sampleScope: string,
  tokenVariant: 'low' | 'mid' | 'high',
  getY: (r: FieldBudgetRow) => number | null
): PartialVarianceResult | null => {
  const valid: { xTok: number; xFR: number; xWet: number; y: number }[] = []
  for (const r of rows) {
    const y = getY(r)
    if (y === null || !Number.isFinite(y)) continue
    const rawTokB =
      tokenVariant === 'low' ? r.wave1TotalLowB : tokenVariant === 'high' ? r.wave1TotalHighB : r.wave1TotalMidB
    const xTok = Math.log10(Math.max(0.1, rawTokB))
    const xFR = r.formalization + r.rlvrVerifiability
    const xWet = r.wetLabDependency
    valid.push({ xTok, xFR, xWet, y })
  }
  if (valid.length < 7) return null

  const ys = valid.map((v) => v.y)
  const full = fitMultipleOls(
    valid.map((v) => [1, v.xTok, v.xFR, v.xWet]),
    ys
  )
  const noTok = fitMultipleOls(
    valid.map((v) => [1, v.xFR, v.xWet]),
    ys
  )
  const noFR = fitMultipleOls(
    valid.map((v) => [1, v.xTok, v.xWet]),
    ys
  )
  const noWet = fitMultipleOls(
    valid.map((v) => [1, v.xTok, v.xFR]),
    ys
  )
  const tokOnly = fitSimpleOls(
    valid.map((v) => v.xTok),
    ys
  )
  const frOnly = fitSimpleOls(
    valid.map((v) => v.xFR),
    ys
  )
  const wetOnly = fitSimpleOls(
    valid.map((v) => v.xWet),
    ys
  )

  if (!full || !noTok || !noFR || !noWet || !tokOnly || !frOnly || !wetOnly) return null

  return {
    outcome: outcomeName,
    sampleScope,
    tokenVariant,
    n: valid.length,
    fullR2: round(full.r2, 4),
    fullAdjR2: round(full.adjR2, 4),
    r2TokensOnly: round(tokOnly.r2, 4),
    r2FormRlvrOnly: round(frOnly.r2, 4),
    r2WetLabOnly: round(wetOnly.r2, 4),
    uniqueDeltaR2Tokens: round(Math.max(0, full.r2 - noTok.r2), 4),
    uniqueDeltaR2FormRlvr: round(Math.max(0, full.r2 - noFR.r2), 4),
    uniqueDeltaR2WetLab: round(Math.max(0, full.r2 - noWet.r2), 4),
    betaTokensLog10: round(full.beta[1] ?? 0, 4),
    pTokensLog10: round(full.pValues[1] ?? 1, 6),
    betaFormRlvrSum: round(full.beta[2] ?? 0, 4),
    pFormRlvrSum: round(full.pValues[2] ?? 1, 6),
    betaWetLab: round(full.beta[3] ?? 0, 4),
    pWetLab: round(full.pValues[3] ?? 1, 6)
  }
}

export const analyzeFields = (dbPath: string): Ring1bFieldAnalysisReport => {
  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database not found at ${dbPath}. Run "bun run build:db" first.`)
  }
  const db = new Database(dbPath, { readonly: true })
  try {
    interface RawBudgetRow {
      field_id: string
      field_name: string
      parent_group: string
      formalization_score_1_5: number
      rlvr_verifiability_score_1_5: number
      wet_lab_physical_dependency_1_5: number
      dcri_score: number
      is_hypothesized_top5: number
      wave1_open_low: number
      wave1_open_mid: number
      wave1_open_high: number
      wave1_nonopen_low: number
      wave1_nonopen_mid: number
      wave1_nonopen_high: number
      wave1_total_low: number
      wave1_total_mid: number
      wave1_total_high: number
      openalex_prose_mid: number
      wave1_open_share_pct: number | null
      openalex_oa_share_pct: number | null
      wave2_rlvr_mid: number
      wave3_telemetry_mid: number
      linked_benchmarks: number
      saturated_benchmarks: number
      active_benchmarks: number
      eval_rows: number
      frontier_max_norm_pct: number | null
      active_frontier_max_norm_pct: number | null
      pre_o1_max_norm_pct: number | null
      post_o1_max_norm_pct: number | null
    }

    const rawRows = db.query('SELECT * FROM v_field_token_budgets').all() as RawBudgetRow[]
    const fields: FieldBudgetRow[] = rawRows.map((r) => {
      const satShare = r.linked_benchmarks > 0 ? round((r.saturated_benchmarks / r.linked_benchmarks) * 100, 2) : null
      const gain =
        r.pre_o1_max_norm_pct !== null && r.post_o1_max_norm_pct !== null
          ? round(r.post_o1_max_norm_pct - r.pre_o1_max_norm_pct, 2)
          : null
      return {
        fieldId: r.field_id,
        fieldName: r.field_name,
        parentGroup: r.parent_group,
        formalization: r.formalization_score_1_5,
        rlvrVerifiability: r.rlvr_verifiability_score_1_5,
        wetLabDependency: r.wet_lab_physical_dependency_1_5,
        dcriScore: r.dcri_score,
        isTop5: r.is_hypothesized_top5 === 1,
        wave1OpenLowB: round(r.wave1_open_low / 1e9, 2),
        wave1OpenMidB: round(r.wave1_open_mid / 1e9, 2),
        wave1OpenHighB: round(r.wave1_open_high / 1e9, 2),
        wave1NonOpenLowB: round(r.wave1_nonopen_low / 1e9, 2),
        wave1NonOpenMidB: round(r.wave1_nonopen_mid / 1e9, 2),
        wave1NonOpenHighB: round(r.wave1_nonopen_high / 1e9, 2),
        wave1TotalLowB: round(r.wave1_total_low / 1e9, 2),
        wave1TotalMidB: round(r.wave1_total_mid / 1e9, 2),
        wave1TotalHighB: round(r.wave1_total_high / 1e9, 2),
        openalexProseMidB: round(r.openalex_prose_mid / 1e9, 2),
        wave1OpenSharePct: r.wave1_open_share_pct,
        openalexOaSharePct: r.openalex_oa_share_pct,
        wave2RlvrMidB: round(r.wave2_rlvr_mid / 1e9, 2),
        wave3TelemetryMidB: round(r.wave3_telemetry_mid / 1e9, 2),
        linkedBenchmarks: r.linked_benchmarks,
        saturatedBenchmarks: r.saturated_benchmarks,
        activeBenchmarks: r.active_benchmarks,
        evalRows: r.eval_rows,
        saturationSharePct: satShare,
        frontierMaxNormPct: r.frontier_max_norm_pct,
        activeFrontierMaxNormPct: r.active_frontier_max_norm_pct,
        preO1MaxNormPct: r.pre_o1_max_norm_pct,
        postO1MaxNormPct: r.post_o1_max_norm_pct,
        postO1GainPp: gain
      }
    })

    // Global reconciliation against Epoch AI ~300T & E1 open-corpus proxies
    const sumB = (fn: (r: FieldBudgetRow) => number): number => fields.reduce((acc, r) => acc + fn(r), 0)
    const w1LowT = round(sumB((r) => r.wave1TotalLowB) / 1000, 2)
    const w1MidT = round(sumB((r) => r.wave1TotalMidB) / 1000, 2)
    const w1HighT = round(sumB((r) => r.wave1TotalHighB) / 1000, 2)
    const w1OpenMidT = round(sumB((r) => r.wave1OpenMidB) / 1000, 2)
    const w1NonOpenMidT = round(sumB((r) => r.wave1NonOpenMidB) / 1000, 2)
    const openalexMidT = round(sumB((r) => r.openalexProseMidB) / 1000, 3)

    const sourceSum = (sql: string): number => {
      const row = db.query(sql).get() as { val: number | null } | null
      return round((row?.val ?? 0) / 1e12, 3)
    }
    const codeSwhAndSeMidT = sourceSum(
      `SELECT SUM(tokens_mid) AS val FROM field_token_stock WHERE source_id IN ('src/software-heritage','src/stack-exchange')`
    )
    const bioSeqMidT = sourceSum(
      `SELECT SUM(tokens_mid) AS val FROM field_token_stock WHERE source_id = 'src/bio-sequence-banks'`
    )
    const patentsMidT = sourceSum(
      `SELECT SUM(tokens_mid) AS val FROM field_token_stock WHERE source_id = 'src/uspto-epo-patents'`
    )
    const legalSecMidT = sourceSum(
      `SELECT SUM(tokens_mid) AS val FROM field_token_stock WHERE source_id IN ('src/courtlistener-eurlex','src/sec-edgar-filings')`
    )
    const ccFilteredMidT = sourceSum(
      `SELECT tokens_mid AS val FROM field_token_stock WHERE obs_id = 'fts-common-crawl-general-multidisciplinary-quality-filtered-2026-12-01'`
    )
    const ccExactDedupMidT = sourceSum(
      `SELECT tokens_mid AS val FROM field_token_stock WHERE obs_id = 'fts-common-crawl-general-multidisciplinary-exact-dedup-2026-12-01'`
    )
    const worldcatBooksMidT = sourceSum(
      `SELECT tokens_mid AS val FROM field_token_stock WHERE obs_id = 'fts-worldcat-global-unique-books-exact-dedup-2026-12-25'`
    )
    const silosMidT = sourceSum(
      `SELECT SUM(tokens_mid) AS val FROM training_sources WHERE source_class = 'first_party_platform_silo'`
    )

    interface CorpusProxyRow {
      corpus_id: string
      slice: string
      tokens_t: number
    }
    const proxyRows = db
      .query(
        `SELECT corpus_id, version || ' (' || dedup_state || ')' AS slice, ROUND(SUM(tokens_billions)/1000.0, 3) AS tokens_t
         FROM open_corpus_mixes
         WHERE (corpus_id = 'fineweb' AND version = 'v1.0' AND dedup_state IN ('quality_filtered', 'exact_dedup'))
            OR (corpus_id = 'nemotron-cc' AND version = 'v1.0' AND dedup_state = 'quality_filtered')
            OR (corpus_id = 'dclm-baseline' AND version = 'v1.0' AND dedup_state = 'quality_filtered')
            OR (corpus_id = 'dolma' AND version = 'v1.6' AND dedup_state = 'exact_dedup')
            OR (corpus_id = 'the-stack-v2' AND version = 'v2.0-train-15b' AND dedup_state = 'quality_filtered')
            OR (corpus_id = 'common-pile-v01' AND version = 'v0.1-comma-1t' AND dedup_state = 'quality_filtered')
            OR (corpus_id = 'pes2o' AND version = 'v2' AND dedup_state = 'quality_filtered')
         GROUP BY corpus_id, version, dedup_state
         ORDER BY tokens_t DESC`
      )
      .all() as CorpusProxyRow[]

    const globalReconciliation: GlobalEnvelopeReconciliation = {
      wave1NonOverlapping28FieldsLowT: w1LowT,
      wave1NonOverlapping28FieldsMidT: w1MidT,
      wave1NonOverlapping28FieldsHighT: w1HighT,
      wave1OpenMidT: w1OpenMidT,
      wave1NonOpenMidT: w1NonOpenMidT,
      wave1OpenSharePct: w1MidT > 0 ? round((w1OpenMidT / w1MidT) * 100, 2) : 0,
      openalexScholarlyProseMidT: openalexMidT,
      codeSwhAndSeMidT,
      bioSequenceBanksMidT: bioSeqMidT,
      patentsUsptoEpoMidT: patentsMidT,
      legalAndSecMidT: legalSecMidT,
      commonCrawlFilteredMidT: ccFilteredMidT,
      commonCrawlExactDedupMidT: ccExactDedupMidT,
      worldcatUniqueBooksMidT: worldcatBooksMidT,
      firstPartyPlatformSilosMidT: silosMidT,
      combinedWave1PlusSilosMidT: round(w1MidT + silosMidT, 2),
      epochAiEnvelopeMidT: 300,
      epochAiEnvelopeLowT: 100,
      epochAiEnvelopeHighT: 1000,
      wave2RlvrMidT: round(sumB((r) => r.wave2RlvrMidB) / 1000, 2),
      wave3TelemetryMidT: round(sumB((r) => r.wave3TelemetryMidB) / 1000, 2),
      openCorpusReferenceProxies: proxyRows.map((p) => ({
        corpusId: p.corpus_id,
        slice: p.slice,
        tokensT: p.tokens_t
      }))
    }

    // Correlation matrix across domain-specific fields (n=27 excluding general-multidisciplinary) & full 28 fields
    const domainFields = fields.filter((f) => f.fieldId !== 'field/general-multidisciplinary')
    const predictorSpecs: readonly { name: string; fn: (r: FieldBudgetRow) => number | null }[] = [
      { name: 'rlvr_verifiability_1_5', fn: (r) => r.rlvrVerifiability },
      { name: 'formalization_1_5', fn: (r) => r.formalization },
      { name: 'form_plus_rlvr', fn: (r) => r.formalization + r.rlvrVerifiability },
      { name: 'dcri_score', fn: (r) => r.dcriScore },
      { name: 'wet_lab_dependency_1_5', fn: (r) => r.wetLabDependency },
      { name: 'log10_wave1_tokens_mid', fn: (r) => Math.log10(Math.max(0.1, r.wave1TotalMidB)) },
      { name: 'log10_wave1_plus_rlvr_mid', fn: (r) => Math.log10(Math.max(0.1, r.wave1TotalMidB + r.wave2RlvrMidB)) },
      { name: 'wave1_open_share_pct', fn: (r) => r.wave1OpenSharePct }
    ]
    const outcomeSpecs: readonly { name: string; fn: (r: FieldBudgetRow) => number | null }[] = [
      { name: 'log10_eval_rows', fn: (r) => Math.log10(1 + r.evalRows) },
      { name: 'linked_benchmarks', fn: (r) => r.linkedBenchmarks },
      { name: 'saturated_benchmarks', fn: (r) => r.saturatedBenchmarks },
      { name: 'post_o1_gain_pp', fn: (r) => r.postO1GainPp }
    ]

    const correlations: {
      readonly predictor: string
      readonly outcome: string
      readonly sampleScope: string
      readonly spearman: SpearmanResult
      readonly olsR2: number
    }[] = []

    for (const scope of [
      { label: '27_domain_fields', data: domainFields },
      { label: 'all_28_fields', data: fields }
    ]) {
      for (const pred of predictorSpecs) {
        for (const out of outcomeSpecs) {
          const xs: number[] = []
          const ys: number[] = []
          for (const row of scope.data) {
            const x = pred.fn(row)
            const y = out.fn(row)
            if (x !== null && y !== null && Number.isFinite(x) && Number.isFinite(y)) {
              xs.push(x)
              ys.push(y)
            }
          }
          const sp = spearmanCorrelation(xs, ys)
          const ols = fitSimpleOls(xs, ys)
          if (sp && ols) {
            correlations.push({
              predictor: pred.name,
              outcome: out.name,
              sampleScope: scope.label,
              spearman: sp,
              olsR2: round(ols.r2, 4)
            })
          }
        }
      }
    }

    // Multiple OLS Partial Variance Decomposition + Low/Mid/High Token Sensitivity Sweep
    const partialVarianceDecompositions: PartialVarianceResult[] = []
    for (const variant of ['low', 'mid', 'high'] as const) {
      const pvDomainEval = runPartialVariance(domainFields, 'log10_eval_rows', '27_domain_fields', variant, (r) =>
        Math.log10(1 + r.evalRows)
      )
      if (pvDomainEval) partialVarianceDecompositions.push(pvDomainEval)

      const pvDomainBench = runPartialVariance(
        domainFields,
        'linked_benchmarks',
        '27_domain_fields',
        variant,
        (r) => r.linkedBenchmarks
      )
      if (pvDomainBench) partialVarianceDecompositions.push(pvDomainBench)

      const pvDomainSat = runPartialVariance(
        domainFields,
        'saturated_benchmarks',
        '27_domain_fields',
        variant,
        (r) => r.saturatedBenchmarks
      )
      if (pvDomainSat) partialVarianceDecompositions.push(pvDomainSat)
    }
    const pvAll28Eval = runPartialVariance(fields, 'log10_eval_rows', 'all_28_fields', 'mid', (r) =>
      Math.log10(1 + r.evalRows)
    )
    if (pvAll28Eval) partialVarianceDecompositions.push(pvAll28Eval)

    // Top-5 vs Non-Top-5 comparisons (domain-specific remaining 22 excluding general-multidisciplinary)
    const top5Rows = domainFields.filter((f) => f.isTop5)
    const otherDomainRows = domainFields.filter((f) => !f.isTop5)
    const mean = (arr: readonly number[]): number => (arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0)

    const compareMetric = (label: string, fn: (r: FieldBudgetRow) => number): Top5ComparisonRow => {
      const a = top5Rows.map(fn)
      const b = otherDomainRows.map(fn)
      const mA = mean(a)
      const mB = mean(b)
      const mw = mannWhitneyU(a, b)
      return {
        metric: label,
        top5Mean: round(mA, 2),
        nonTop5Mean: round(mB, 2),
        ratioOrDiff: mB !== 0 ? round(mA / mB, 2) : round(mA - mB, 2),
        mannWhitneyU: mw.u,
        zScore: mw.z
      }
    }

    const top5VsNonTop5: Top5ComparisonRow[] = [
      compareMetric('rlvr_verifiability_1_5', (r) => r.rlvrVerifiability),
      compareMetric('formalization_1_5', (r) => r.formalization),
      compareMetric('dcri_score', (r) => r.dcriScore),
      compareMetric('linked_benchmarks', (r) => r.linkedBenchmarks),
      compareMetric('eval_rows', (r) => r.evalRows),
      compareMetric('saturated_benchmarks', (r) => r.saturatedBenchmarks),
      compareMetric('wave1_total_mid_b', (r) => r.wave1TotalMidB),
      compareMetric('wave2_rlvr_mid_b', (r) => r.wave2RlvrMidB)
    ]

    // Counter-evidence diagnostics
    const mathRow = fields.find((f) => f.fieldId === 'field/mathematics')
    const bioRow = fields.find((f) => f.fieldId === 'field/biochemistry-molecular-biology')
    const socialRow = fields.find((f) => f.fieldId === 'field/social-sciences')
    const medRow = fields.find((f) => f.fieldId === 'field/medicine')
    const lawRow = fields.find((f) => f.fieldId === 'field/law-governance')

    const openAlexRanked = fields
      .filter((f) => f.openalexProseMidB > 0)
      .sort((a, b) => b.openalexProseMidB - a.openalexProseMidB)
    const mathOaRank = openAlexRanked.findIndex((f) => f.fieldId === 'field/mathematics') + 1

    const wave1Ranked = [...fields].sort((a, b) => b.wave1TotalMidB - a.wave1TotalMidB)
    const mathW1Rank = wave1Ranked.findIndex((f) => f.fieldId === 'field/mathematics') + 1

    const benchMax = (benchId: string): number | null => {
      const row = db.query('SELECT ROUND(MAX(score), 2) AS s FROM evals WHERE benchmark_id = ?').get(benchId) as {
        s: number | null
      } | null
      return row?.s ?? null
    }

    const workArenaL3Row = db
      .query(
        `SELECT ROUND(MAX(score), 2) AS s FROM evals WHERE benchmark_id = 'bench/workarena' AND lower(COALESCE(benchmark_version,'')) LIKE '%l3%'`
      )
      .get() as { s: number | null } | null

    const rctCountRow = db.query('SELECT COUNT(*) AS c FROM real_world_rcts').get() as { c: number }
    const totalEvalRow = db.query('SELECT COUNT(*) AS c FROM evals').get() as { c: number }
    const scolaryStats = db
      .query(
        `SELECT COUNT(*) AS total, SUM(CASE WHEN lower(COALESCE(institution_name,'')) LIKE '%bio%' THEN 1 ELSE 0 END) AS bio FROM scolary_tools`
      )
      .get() as { total: number; bio: number }

    const totalFieldEvalLinks = fields.reduce((acc, f) => acc + f.evalRows, 0)
    const top5EvalLinks = top5Rows.reduce((acc, f) => acc + f.evalRows, 0)
    const top5CsGenEvalLinks = fields
      .filter(
        (f) => f.isTop5 || f.fieldId === 'field/computer-science' || f.fieldId === 'field/general-multidisciplinary'
      )
      .reduce((acc, f) => acc + f.evalRows, 0)
    const zeroBenchmarkFields = fields.filter((f) => f.linkedBenchmarks === 0).map((f) => f.fieldId)

    const counterEvidence: CounterEvidenceDiagnostics = {
      mathStockParadox: {
        mathOpenAlexProseMidB: mathRow?.openalexProseMidB ?? 0,
        mathOpenAlexRankOf26: mathOaRank,
        mathWave1MidB: mathRow?.wave1TotalMidB ?? 0,
        mathWave1RankOf28: mathW1Rank,
        mathWave2RlvrMidB: mathRow?.wave2RlvrMidB ?? 0,
        mathEvalRows: mathRow?.evalRows ?? 0,
        mathLinkedBenchmarks: mathRow?.linkedBenchmarks ?? 0,
        mathSaturatedBenchmarks: mathRow?.saturatedBenchmarks ?? 0,
        biologyToMathWave1Ratio:
          mathRow && mathRow.wave1TotalMidB > 0 ? round((bioRow?.wave1TotalMidB ?? 0) / mathRow.wave1TotalMidB, 1) : 0,
        socialSciencesToMathOpenAlexRatio:
          mathRow && mathRow.openalexProseMidB > 0
            ? round((socialRow?.openalexProseMidB ?? 0) / mathRow.openalexProseMidB, 1)
            : 0
      },
      examVsRealitySplit: {
        clinicalMedicineMaxExamPct: medRow?.frontierMaxNormPct ?? null,
        clinicalMedicineWetLab: medRow?.wetLabDependency ?? 5,
        lawGovernanceMaxExamPct: lawRow?.frontierMaxNormPct ?? null,
        lawGovernanceRlvr: lawRow?.rlvrVerifiability ?? 1,
        computerUseWorkArenaL3MaxPct: workArenaL3Row?.s ?? null,
        computerUseOsWorldMaxPct: benchMax('bench/osworld-verified'),
        rctStudiesCount: rctCountRow.c
      },
      benchmarkSelectionBias: {
        totalEvalRows: totalEvalRow.c,
        totalBenchmarkFieldLinks: totalFieldEvalLinks,
        top5ShareOfFieldEvalLinksPct:
          totalFieldEvalLinks > 0 ? round((top5EvalLinks / totalFieldEvalLinks) * 100, 2) : 0,
        top5PlusCsGeneralSharePct:
          totalFieldEvalLinks > 0 ? round((top5CsGenEvalLinks / totalFieldEvalLinks) * 100, 2) : 0,
        zeroBenchmarkFields,
        zeroBenchmarkCount: zeroBenchmarkFields.length,
        lowBenchFieldsLeq2Count: fields.filter((f) => f.linkedBenchmarks <= 2).length,
        scolaryBioToolSharePct: scolaryStats.total > 0 ? round((scolaryStats.bio / scolaryStats.total) * 100, 2) : null
      }
    }

    return {
      generatedAt: new Date().toISOString(),
      fields,
      globalReconciliation,
      correlations,
      partialVarianceDecompositions,
      top5VsNonTop5,
      counterEvidence
    }
  } finally {
    db.close()
  }
}
