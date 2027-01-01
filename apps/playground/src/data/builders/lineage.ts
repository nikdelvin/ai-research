import { Database } from 'bun:sqlite'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export type OpennessCode = 0 | 1 | 2 | 4
export type SourceTypeCode = 0 | 1 | 2 // 0=independent, 1=reproduced, 2=self_reported

export interface LineageMeta {
  readonly totalModels: number
  readonly tier1Count: number
  readonly tier2Count: number
  readonly cohortCount: number
  readonly familyCount: number
  readonly archLineageCount: number
  readonly familyLinkedCount: number
  readonly explicitEdgeCount: number
  readonly dagNodeCount: number
  readonly dagRootCount: number
  readonly dagMaxDepth: number
  readonly dagCycleCount: number
  readonly brokenParentFkCount: number
  readonly crossOrgEdgeCount: number
  readonly crossFamilyEdgeCount: number
  readonly dateInversionCount: number
  readonly effectiveContextPopulatedCount: number
  readonly rulerObsCount: number
  readonly fictionLiveBenchModels: number
  readonly openCardCount: number
  readonly digestCardCount: number
  readonly moeDualParamCount: number
  readonly moeAvgActivePct: number
  readonly moeMinActivePct: number
  readonly moeMaxActivePct: number
  readonly nominalContextPopulatedCount: number
  readonly ctx1mPlusCount: number
  readonly maxNominalContext: number
  readonly maxParamsTotalB: number
  readonly strictHarnessCount: number
  readonly strictEvalTupleCount: number
  readonly cohortEvalCount: number
  readonly totalEvalCount: number
  readonly cohortEvalCoveragePct: number
  readonly opennessCounts: {
    readonly L0: number
    readonly L1: number
    readonly L2: number
    readonly L4: number
  }
  readonly srcKindCounts: Readonly<Record<string, number>>
}

export interface LineageDicts {
  readonly orgs: readonly (readonly [string, string])[] // [orgId, orgName]
  readonly lics: readonly string[]
  readonly archs: readonly string[]
  readonly tags: readonly string[]
  readonly srcKinds: readonly string[]
  readonly benches: readonly (readonly [string, string])[] // [shortId, displayName]
  readonly hnames: readonly string[]
  readonly emodes: readonly string[]
  readonly efforts: readonly string[]
}

/**
 * [id, name, orgIdx, archLineage, firstDate, totalModels]
 */
export type FamilyTuple = readonly [string, string, number, string, string, number]

/**
 * [
 *   0: id,
 *   1: name,
 *   2: orgIdx,
 *   3: famIdx (-1 if none),
 *   4: eraOrder (0..4),
 *   5: tier (1|2),
 *   6: releaseDate (YYYY-MM-DD),
 *   7: parentIdx (-1 if none),
 *   8: opennessCode (0|1|2|4),
 *   9: licIdx (-1 if none),
 *   10: archIdx (-1 if undisclosed),
 *   11: paramsTotalB (null if undisclosed),
 *   12: paramsActiveB (null if undisclosed),
 *   13: contextWindowTokens (null if undisclosed),
 *   14: tagIdxs,
 *   15: eciScore,
 *   16: metr50 (+val = v1.1, -val = v1.0 fallback, null = none),
 *   17: lmarenaText,
 *   18: log10Flops,
 *   19: tokensT,
 *   20: minBlendedUsd,
 *   21: evalCount,
 *   22: distinctBenchmarks,
 *   23: primarySourceId,
 *   24: srcKindIdx (-1 if none),
 *   25: isOpenCard (1=open_card_md, 0=digest_md),
 *   26: citationCount,
 *   27: fictionLiveBenchScore (16k proxy, null if none)
 * ]
 */
export type LineageModelTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  number,
  string,
  number,
  OpennessCode,
  number,
  number,
  number | null,
  number | null,
  number | null,
  readonly number[],
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number,
  string,
  number,
  0 | 1,
  number | null,
  number | null
]

/**
 * [benchIdx, version, hnameIdx, sourceTypeCode, emodeIdx, effortIdx]
 */
export type StrictHarnessTuple = readonly [number, string, number, SourceTypeCode, number, number]

export interface EraArchRollup {
  readonly eraOrder: number
  readonly eraId: string
  readonly shortLabel: string
  readonly n: number
  readonly dense: number
  readonly moe: number
  readonly otherDisclosed: number
  readonly undisclosed: number
  readonly hasParams: number
  readonly closed: number
  readonly open: number
  readonly maxCtx: number | null
}

/**
 * [modelName, orgName, eraOrder, opennessCode, totalB, activeB, activePct]
 */
export type MoeSparsityPoint = readonly [string, string, number, OpennessCode, number, number, number]

export interface ContextYearPoint {
  readonly year: number
  readonly nWithCtx: number
  readonly maxCtx: number
  readonly medianCtx: number
  readonly p90Ctx: number
  readonly count1mPlus: number
}

/**
 * [modelName, orgName, releaseDate, ctxTokens, opennessCode]
 */
export type ContextMilestonePoint = readonly [string, string, string, number, OpennessCode]

export interface LineagePresetPair {
  readonly label: string
  readonly idA: string
  readonly idB: string
}

export interface LineagePayload {
  readonly meta: LineageMeta
  readonly dicts: LineageDicts
  readonly families: readonly FamilyTuple[]
  readonly models: readonly LineageModelTuple[]
  readonly strictHarnesses: readonly StrictHarnessTuple[]
  readonly evalsByHarness: readonly (readonly number[])[]
  readonly modelBenchSets: readonly (readonly number[])[]
  readonly eraArchRollups: readonly EraArchRollup[]
  readonly moeSparsityPoints: readonly MoeSparsityPoint[]
  readonly contextByYear: readonly ContextYearPoint[]
  readonly contextMilestones: readonly ContextMilestonePoint[]
  readonly dateInversions: readonly (readonly [number, number])[]
  readonly presets: readonly LineagePresetPair[]
}

const OPENNESS_TO_CODE: Readonly<Record<string, OpennessCode>> = {
  L0_closed_api: 0,
  L1_open_weights_restricted: 1,
  L2_open_weights_permissive: 2,
  L4_fully_open_science: 4
}

const SOURCE_TYPE_TO_CODE: Readonly<Record<string, SourceTypeCode>> = {
  independent: 0,
  reproduced: 1,
  self_reported: 2
}

const PRESET_DEFS: readonly LineagePresetPair[] = [
  { label: 'GPT-4o vs Claude 3.5 Sonnet', idA: 'openai/gpt-4o-2024-05', idB: 'anthropic/claude-3.5-sonnet-2024-06' },
  { label: 'DeepSeek-V3 vs DeepSeek-R1', idA: 'deepseek/deepseek-v3', idB: 'deepseek/deepseek-r1' },
  { label: 'o3 vs Claude Sonnet 4', idA: 'openai/o3', idB: 'anthropic/claude-4-sonnet' },
  {
    label: 'Gemini 3.1 Pro vs Claude Opus 4.6',
    idA: 'google-deepmind/gemini-3.1-pro',
    idB: 'anthropic/claude-opus-4.6'
  },
  { label: 'Llama 3.1 405B vs Qwen 2.5 72B', idA: 'meta-ai/llama-3.1-405b', idB: 'alibaba-qwen/qwen-2.5-72b' },
  {
    label: 'DeepSeek V4.1 Flash vs GPT-6.3 Astra',
    idA: 'deepseek/deepseek-v4.1-flash-1017',
    idB: 'openai/gpt-6.3-astra'
  }
]

const roundOrNull = (val: number | null | undefined, digits: number): number | null => {
  if (val === null || val === undefined || !Number.isFinite(val)) return null
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const roundNum = (val: number, digits: number): number => {
  const factor = 10 ** digits
  return Math.round(val * factor) / factor
}

const percentile = (sorted: readonly number[], p: number): number => {
  if (sorted.length === 0) return 0
  if (sorted.length === 1) return sorted[0] ?? 0
  const idx = (sorted.length - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  const loVal = sorted[lo] ?? 0
  const hiVal = sorted[hi] ?? loVal
  return loVal + (hiVal - loVal) * (idx - lo)
}

const shortBenchId = (fullId: string): string => (fullId.startsWith('bench/') ? fullId.slice(6) : fullId)

const parseOpennessCode = (raw: string | null): OpennessCode => {
  if (raw && raw in OPENNESS_TO_CODE) {
    return OPENNESS_TO_CODE[raw] ?? 0
  }
  return 0
}

interface RawModelRow {
  readonly id: string
  readonly family_id: string | null
  readonly org_id: string
  readonly era_id: string
  readonly tier: number
  readonly name: string
  readonly release_date: string
  readonly parent_model_id: string | null
  readonly openness_level: string
  readonly license_spdx: string | null
  readonly architecture_type: string | null
  readonly params_total_b: number | null
  readonly params_active_b: number | null
  readonly context_window_tokens: number | null
  readonly effective_context_95pct: string | null
  readonly post_training_tags: string | null
}

interface RawCoverageRow {
  readonly model_id: string
  readonly org_name: string | null
  readonly local_card_status: string | null
  readonly primary_source_id: string | null
  readonly primary_source_kind: string | null
  readonly citation_count: number | null
  readonly training_flops_mid: number | string | null
  readonly training_tokens_trillions: number | null
  readonly eval_count: number | null
  readonly distinct_benchmarks: number | null
  readonly eci_score: number | null
}

interface RawOrgRow {
  readonly id: string
  readonly name: string
}

interface RawFamilyRow {
  readonly id: string
  readonly org_id: string
  readonly name: string
  readonly architecture_lineage: string
  readonly first_release_date: string
}

interface RawEraRow {
  readonly id: string
  readonly era_order: number
}

interface RawCompositeRow {
  readonly model_id: string
  readonly index_id: string
  readonly index_version: string
  readonly value: number
  readonly observed_at: string
}

interface RawEvalRow {
  readonly model_id: string
  readonly benchmark_id: string
  readonly benchmark_version: string
  readonly harness_name: string
  readonly source_type: string
  readonly elicitation_mode: string
  readonly reasoning_effort: string
  readonly score: number
}

interface RawBenchRow {
  readonly id: string
  readonly name: string
}

interface RawPriceRow {
  readonly model_id: string
  readonly min_usd: number
}

const createInterner = () => {
  const map = new Map<string, number>()
  const list: string[] = []
  return {
    intern: (val: string): number => {
      const existing = map.get(val)
      if (existing !== undefined) return existing
      const idx = list.length
      map.set(val, idx)
      list.push(val)
      return idx
    },
    list
  }
}

export const buildLineageData = (paths?: { readonly dbPath?: string }): LineagePayload => {
  const dbPath = paths?.dbPath ?? DIST_DB_PATH
  const db = new Database(dbPath, { readonly: true })

  try {
    const allModels = db
      .query(
        `SELECT id, family_id, org_id, era_id, tier, name, release_date, parent_model_id,
                openness_level, license_spdx, architecture_type, params_total_b, params_active_b,
                context_window_tokens, effective_context_95pct, post_training_tags
         FROM (
           SELECT id, family_id, org_id, era_id, tier, name, release_date, parent_model_id,
                  openness_level, license_spdx, architecture_type, params_total_b, params_active_b,
                  context_window_tokens, effective_context_95pct, post_training_tags
           FROM models
           UNION ALL
           SELECT id, family_id, org_id, era_id, tier, name, release_date, parent_model_id,
                  openness_level, license_spdx, architecture_type, params_total_b, params_active_b,
                  context_window_tokens, effective_context_95pct, post_training_tags
           FROM models_tier2
         )
         ORDER BY release_date ASC, id ASC`
      )
      .all() as RawModelRow[]

    const orgRows = db.query('SELECT id, name FROM orgs').all() as RawOrgRow[]
    const orgNameById = new Map(orgRows.map((o) => [o.id, o.name]))

    const eraRows = db.query('SELECT id, "order" AS era_order FROM eras ORDER BY "order" ASC').all() as RawEraRow[]
    const eraOrderById = new Map(eraRows.map((e) => [e.id, e.era_order]))

    const familyRows = db
      .query('SELECT id, org_id, name, architecture_lineage, first_release_date FROM families')
      .all() as RawFamilyRow[]

    const coverageRows = db
      .query(
        `SELECT model_id, org_name, local_card_status, primary_source_id, primary_source_kind,
                citation_count, training_flops_mid, training_tokens_trillions,
                eval_count, distinct_benchmarks, eci_score
         FROM v_model_coverage_inventory`
      )
      .all() as RawCoverageRow[]
    const coverageById = new Map(coverageRows.map((r) => [r.model_id, r]))

    const benchRows = db.query('SELECT id, name FROM benchmarks').all() as RawBenchRow[]
    const benchNameById = new Map(benchRows.map((b) => [b.id, b.name]))

    const priceRows = db
      .query(
        `SELECT model_id, MIN(blended_3to1_usd) AS min_usd
         FROM pricing_perf
         WHERE pricing_kind = 'llm_api_token' AND blended_3to1_usd > 0 AND model_id IS NOT NULL
         GROUP BY model_id`
      )
      .all() as RawPriceRow[]
    const minPriceById = new Map(priceRows.map((r) => [r.model_id, r.min_usd]))

    const fictionRows = db
      .query(
        `SELECT model_id, MAX(score) AS sc
         FROM evals
         WHERE benchmark_id = 'bench/fiction-livebench' AND source_type = 'independent'
         GROUP BY model_id`
      )
      .all() as { model_id: string; sc: number }[]
    const fictionById = new Map(fictionRows.map((r) => [r.model_id, r.sc]))

    const rulerRow = db.query("SELECT COUNT(*) AS n FROM evals WHERE benchmark_id = 'bench/ruler'").get() as {
      n: number
    }

    const totalEvalRow = db.query('SELECT COUNT(*) AS n FROM evals').get() as { n: number }

    const compRows = db
      .query(
        `SELECT model_id, index_id, index_version, value, observed_at
         FROM composites
         WHERE index_id IN ('epoch_eci', 'metr_horizon_50', 'lmarena_text')
         ORDER BY observed_at DESC, index_version DESC`
      )
      .all() as RawCompositeRow[]

    const eciById = new Map<string, number>()
    const metrV11ById = new Map<string, number>()
    const metrV10ById = new Map<string, number>()
    const lmarenaById = new Map<string, number>()

    for (const c of compRows) {
      if (c.index_id === 'epoch_eci') {
        if (!eciById.has(c.model_id)) eciById.set(c.model_id, c.value)
      } else if (c.index_id === 'metr_horizon_50') {
        if (c.index_version === 'v1.1' && !metrV11ById.has(c.model_id)) {
          metrV11ById.set(c.model_id, c.value)
        } else if (c.index_version === 'v1.0' && !metrV10ById.has(c.model_id)) {
          metrV10ById.set(c.model_id, c.value)
        }
      } else if (c.index_id === 'lmarena_text') {
        if (!lmarenaById.has(c.model_id)) lmarenaById.set(c.model_id, c.value)
      }
    }

    // Corpus-wide metrics & DAG invariants
    const modelById = new Map(allModels.map((m) => [m.id, m]))
    const familyModelCount = new Map<string, number>()
    let tier1Count = 0
    let tier2Count = 0
    let familyLinkedCount = 0
    let explicitEdgeCount = 0
    let brokenParentFkCount = 0
    let crossOrgEdgeCount = 0
    let crossFamilyEdgeCount = 0
    let effectiveContextPopulatedCount = 0
    let nominalContextPopulatedCount = 0
    let ctx1mPlusCount = 0
    let maxNominalContext = 0
    let maxParamsTotalB = 0
    let openCardCount = 0
    let digestCardCount = 0

    const opennessCounts = { L0: 0, L1: 0, L2: 0, L4: 0 }
    const srcKindCounts: Record<string, number> = {}
    const dagNodeIds = new Set<string>()
    const inversionPairsIds: Array<[string, string]> = []
    const moeSparsityPoints: MoeSparsityPoint[] = []
    let moePctSum = 0
    let moePctMin = Number.POSITIVE_INFINITY
    let moePctMax = Number.NEGATIVE_INFINITY

    const ctxValuesByYear = new Map<number, number[]>()
    const ctxCandidates: ContextMilestonePoint[] = []

    const eraBuckets = new Map<
      number,
      {
        eraId: string
        n: number
        dense: number
        moe: number
        otherDisclosed: number
        undisclosed: number
        hasParams: number
        closed: number
        open: number
        maxCtx: number | null
      }
    >()
    for (const era of eraRows) {
      eraBuckets.set(era.era_order, {
        eraId: era.id,
        n: 0,
        dense: 0,
        moe: 0,
        otherDisclosed: 0,
        undisclosed: 0,
        hasParams: 0,
        closed: 0,
        open: 0,
        maxCtx: null
      })
    }

    for (const m of allModels) {
      if (m.tier === 1) tier1Count += 1
      else tier2Count += 1

      if (m.family_id) {
        familyLinkedCount += 1
        familyModelCount.set(m.family_id, (familyModelCount.get(m.family_id) ?? 0) + 1)
      }

      if (m.parent_model_id) {
        explicitEdgeCount += 1
        dagNodeIds.add(m.id)
        dagNodeIds.add(m.parent_model_id)
        const parent = modelById.get(m.parent_model_id)
        if (!parent) {
          brokenParentFkCount += 1
        } else {
          if (m.org_id !== parent.org_id) crossOrgEdgeCount += 1
          if ((m.family_id ?? '') !== (parent.family_id ?? '')) crossFamilyEdgeCount += 1
          if (m.release_date < parent.release_date) {
            inversionPairsIds.push([m.id, parent.id])
          }
        }
      }

      if (m.effective_context_95pct !== null && m.effective_context_95pct !== '') {
        effectiveContextPopulatedCount += 1
      }

      const openCode = parseOpennessCode(m.openness_level)
      if (openCode === 0) opennessCounts.L0 += 1
      else if (openCode === 1) opennessCounts.L1 += 1
      else if (openCode === 2) opennessCounts.L2 += 1
      else opennessCounts.L4 += 1

      const cov = coverageById.get(m.id)
      if (cov?.local_card_status === 'open_card_md') openCardCount += 1
      else digestCardCount += 1
      if (cov?.primary_source_kind) {
        srcKindCounts[cov.primary_source_kind] = (srcKindCounts[cov.primary_source_kind] ?? 0) + 1
      }

      const eraOrder = eraOrderById.get(m.era_id) ?? 0
      const bucket = eraBuckets.get(eraOrder)
      if (bucket) {
        bucket.n += 1
        if (m.architecture_type === 'dense') bucket.dense += 1
        else if (m.architecture_type === 'moe') bucket.moe += 1
        else if (m.architecture_type === null) bucket.undisclosed += 1
        else bucket.otherDisclosed += 1
        if (m.params_total_b !== null) bucket.hasParams += 1
        if (openCode === 0) bucket.closed += 1
        else bucket.open += 1
        if (m.context_window_tokens !== null && (bucket.maxCtx === null || m.context_window_tokens > bucket.maxCtx)) {
          bucket.maxCtx = m.context_window_tokens
        }
      }

      if (m.params_total_b !== null && m.params_total_b > maxParamsTotalB) {
        maxParamsTotalB = m.params_total_b
      }

      if (
        m.architecture_type === 'moe' &&
        m.params_total_b !== null &&
        m.params_total_b > 0 &&
        m.params_active_b !== null &&
        m.params_active_b > 0
      ) {
        const activePct = roundNum((m.params_active_b / m.params_total_b) * 100, 2)
        moePctSum += (m.params_active_b / m.params_total_b) * 100
        if (activePct < moePctMin) moePctMin = activePct
        if (activePct > moePctMax) moePctMax = activePct
        const orgLabel = orgNameById.get(m.org_id) ?? m.org_id
        moeSparsityPoints.push([
          m.name,
          orgLabel,
          eraOrder,
          openCode,
          roundNum(m.params_total_b, 2),
          roundNum(m.params_active_b, 2),
          activePct
        ])
      }

      if (m.context_window_tokens !== null && m.context_window_tokens > 0) {
        nominalContextPopulatedCount += 1
        if (m.context_window_tokens >= 1_000_000) ctx1mPlusCount += 1
        if (m.context_window_tokens > maxNominalContext) maxNominalContext = m.context_window_tokens
        const yr = Number(m.release_date.slice(0, 4))
        if (Number.isFinite(yr) && yr >= 2017 && yr <= 2026) {
          const arr = ctxValuesByYear.get(yr) ?? []
          arr.push(m.context_window_tokens)
          ctxValuesByYear.set(yr, arr)
        }
        const orgLabel = orgNameById.get(m.org_id) ?? m.org_id
        ctxCandidates.push([m.name, orgLabel, m.release_date, m.context_window_tokens, openCode])
      }
    }

    // DAG cycle detection & exact max depth / root count
    const dagRootCount = Array.from(dagNodeIds).filter((id) => {
      const m = modelById.get(id)
      return !m?.parent_model_id || !modelById.has(m.parent_model_id)
    }).length

    let dagCycleCount = 0
    const memoDepth = new Map<string, number>()
    const visiting = new Set<string>()
    const computeDepth = (id: string): number => {
      const cached = memoDepth.get(id)
      if (cached !== undefined) return cached
      if (visiting.has(id)) {
        dagCycleCount += 1
        return 0
      }
      const m = modelById.get(id)
      const p = m?.parent_model_id
      if (!p || !modelById.has(p)) {
        memoDepth.set(id, 0)
        return 0
      }
      visiting.add(id)
      const d = 1 + computeDepth(p)
      visiting.delete(id)
      memoDepth.set(id, d)
      return d
    }

    let dagMaxDepth = 0
    for (const id of dagNodeIds) {
      const d = computeDepth(id)
      if (d > dagMaxDepth) dagMaxDepth = d
    }

    // Cohort = Tier-1 ∪ DAG nodes ∪ Epoch-ECI
    const cohortIdSet = new Set<string>()
    for (const m of allModels) {
      if (m.tier === 1 || dagNodeIds.has(m.id) || eciById.has(m.id)) {
        cohortIdSet.add(m.id)
      }
    }
    const cohortModels = allModels.filter((m) => cohortIdSet.has(m.id))
    const cohortIdxById = new Map(cohortModels.map((m, idx) => [m.id, idx]))

    // Dictionary interners
    const orgIntern = createInterner()
    const orgTuples: Array<[string, string]> = []
    const internOrg = (orgId: string): number => {
      const prevLen = orgIntern.list.length
      const idx = orgIntern.intern(orgId)
      if (idx === prevLen) {
        orgTuples.push([orgId, orgNameById.get(orgId) ?? orgId])
      }
      return idx
    }

    const licIntern = createInterner()
    const archIntern = createInterner()
    const tagIntern = createInterner()
    const srcKindIntern = createInterner()
    const benchIntern = createInterner()
    const benchTuples: Array<[string, string]> = []
    const internBench = (fullBenchId: string): number => {
      const prevLen = benchIntern.list.length
      const idx = benchIntern.intern(fullBenchId)
      if (idx === prevLen) {
        benchTuples.push([shortBenchId(fullBenchId), benchNameById.get(fullBenchId) ?? shortBenchId(fullBenchId)])
      }
      return idx
    }
    const hnameIntern = createInterner()
    const emodeIntern = createInterner()
    const effortIntern = createInterner()

    // Families sorted by totalModels DESC, first_release_date ASC
    const sortedFamilies = [...familyRows].sort((a, b) => {
      const ca = familyModelCount.get(a.id) ?? 0
      const cb = familyModelCount.get(b.id) ?? 0
      if (cb !== ca) return cb - ca
      if (a.first_release_date !== b.first_release_date) return a.first_release_date.localeCompare(b.first_release_date)
      return a.id.localeCompare(b.id)
    })
    const archLineages = new Set(sortedFamilies.map((f) => f.architecture_lineage))
    const famIdxById = new Map(sortedFamilies.map((f, idx) => [f.id, idx]))
    const families: FamilyTuple[] = sortedFamilies.map((f) => [
      f.id,
      f.name,
      internOrg(f.org_id),
      f.architecture_lineage,
      f.first_release_date,
      familyModelCount.get(f.id) ?? 0
    ])

    // Pack cohort models
    const models: LineageModelTuple[] = cohortModels.map((m) => {
      const cov = coverageById.get(m.id)
      const orgIdx = internOrg(m.org_id)
      const famIdx = m.family_id ? (famIdxById.get(m.family_id) ?? -1) : -1
      const eraOrder = eraOrderById.get(m.era_id) ?? 0
      const parentIdx = m.parent_model_id ? (cohortIdxById.get(m.parent_model_id) ?? -1) : -1
      const openCode = parseOpennessCode(m.openness_level)
      const licIdx = m.license_spdx ? licIntern.intern(m.license_spdx) : -1
      const archIdx = m.architecture_type ? archIntern.intern(m.architecture_type) : -1
      const tagIdxs = parseJsonStringArray(m.post_training_tags).map((t) => tagIntern.intern(t))
      const eciScore = roundOrNull(eciById.get(m.id) ?? cov?.eci_score ?? null, 2)
      const v11 = metrV11ById.get(m.id)
      const v10 = metrV10ById.get(m.id)
      const metr50 = v11 !== undefined ? roundNum(v11, 2) : v10 !== undefined ? -roundNum(Math.abs(v10), 2) : null
      const lmarenaText = roundOrNull(lmarenaById.get(m.id) ?? null, 1)
      const rawFlops = cov?.training_flops_mid
      const flopsNum = typeof rawFlops === 'number' ? rawFlops : typeof rawFlops === 'string' ? Number(rawFlops) : NaN
      const log10Flops = Number.isFinite(flopsNum) && flopsNum > 0 ? roundNum(Math.log10(flopsNum), 2) : null
      const tokensT = roundOrNull(cov?.training_tokens_trillions ?? null, 2)
      const minBlendedUsd = roundOrNull(minPriceById.get(m.id) ?? null, 4)
      const srcKindIdx = cov?.primary_source_kind ? srcKindIntern.intern(cov.primary_source_kind) : -1
      const isOpenCard: 0 | 1 = cov?.local_card_status === 'open_card_md' ? 1 : 0
      const fictionScore = roundOrNull(fictionById.get(m.id) ?? null, 1)

      return [
        m.id,
        m.name,
        orgIdx,
        famIdx,
        eraOrder,
        m.tier,
        m.release_date,
        parentIdx,
        openCode,
        licIdx,
        archIdx,
        roundOrNull(m.params_total_b, 3),
        roundOrNull(m.params_active_b, 3),
        m.context_window_tokens,
        tagIdxs,
        eciScore,
        metr50,
        lmarenaText,
        log10Flops,
        tokensT,
        minBlendedUsd,
        cov?.eval_count ?? 0,
        cov?.distinct_benchmarks ?? 0,
        cov?.primary_source_id ?? '',
        srcKindIdx,
        isOpenCard,
        cov?.citation_count ?? null,
        fictionScore
      ]
    })

    // Query all cohort evals deduplicated by (model_id, 6-key strict harness) keeping MAX(score)
    const cohortEvalRows = db
      .query(
        `WITH all_m AS (
           SELECT id, tier, parent_model_id FROM models
           UNION ALL
           SELECT id, tier, parent_model_id FROM models_tier2
         ),
         dag AS (
           SELECT id FROM all_m WHERE parent_model_id IS NOT NULL
           UNION
           SELECT parent_model_id AS id FROM all_m WHERE parent_model_id IS NOT NULL
         ),
         eci AS (SELECT DISTINCT model_id AS id FROM composites WHERE index_id = 'epoch_eci'),
         cohort AS (
           SELECT id FROM all_m WHERE tier = 1
           UNION
           SELECT id FROM dag
           UNION
           SELECT id FROM eci
         )
         SELECT e.model_id,
                e.benchmark_id,
                COALESCE(e.benchmark_version, '') AS benchmark_version,
                COALESCE(e.harness_name, '') AS harness_name,
                COALESCE(e.source_type, 'independent') AS source_type,
                COALESCE(e.elicitation_mode, '') AS elicitation_mode,
                COALESCE(e.reasoning_effort, '') AS reasoning_effort,
                MAX(e.score) AS score
         FROM evals e
         INNER JOIN cohort c ON c.id = e.model_id
         GROUP BY 1, 2, 3, 4, 5, 6, 7
         ORDER BY 2, 3, 4, 5, 6, 7, 1`
      )
      .all() as RawEvalRow[]

    const cohortEvalCountRow = db
      .query(
        `WITH all_m AS (
           SELECT id, tier, parent_model_id FROM models
           UNION ALL
           SELECT id, tier, parent_model_id FROM models_tier2
         ),
         dag AS (
           SELECT id FROM all_m WHERE parent_model_id IS NOT NULL
           UNION
           SELECT parent_model_id AS id FROM all_m WHERE parent_model_id IS NOT NULL
         ),
         eci AS (SELECT DISTINCT model_id AS id FROM composites WHERE index_id = 'epoch_eci'),
         cohort AS (
           SELECT id FROM all_m WHERE tier = 1
           UNION
           SELECT id FROM dag
           UNION
           SELECT id FROM eci
         )
         SELECT COUNT(*) AS n FROM evals WHERE model_id IN (SELECT id FROM cohort)`
      )
      .get() as { n: number }

    // Group by 6-key strict harness and track all shared benchmarks across cohort models
    const harnessGroups = new Map<
      string,
      {
        readonly benchmarkId: string
        readonly version: string
        readonly harnessName: string
        readonly sourceType: string
        readonly elicitationMode: string
        readonly reasoningEffort: string
        readonly entries: Array<[number, number]>
      }
    >()

    const benchModelSets = new Map<string, Set<number>>()

    for (const row of cohortEvalRows) {
      const mIdx = cohortIdxById.get(row.model_id)
      if (mIdx === undefined) continue
      let bModels = benchModelSets.get(row.benchmark_id)
      if (!bModels) {
        bModels = new Set<number>()
        benchModelSets.set(row.benchmark_id, bModels)
      }
      bModels.add(mIdx)

      const key = `${row.benchmark_id}\u0000${row.benchmark_version}\u0000${row.harness_name}\u0000${row.source_type}\u0000${row.elicitation_mode}\u0000${row.reasoning_effort}`
      let group = harnessGroups.get(key)
      if (!group) {
        group = {
          benchmarkId: row.benchmark_id,
          version: row.benchmark_version,
          harnessName: row.harness_name,
          sourceType: row.source_type,
          elicitationMode: row.elicitation_mode,
          reasoningEffort: row.reasoning_effort,
          entries: []
        }
        harnessGroups.set(key, group)
      }
      group.entries.push([mIdx, roundNum(row.score, 2)])
    }

    const strictHarnesses: StrictHarnessTuple[] = []
    const evalsByHarness: number[][] = []
    let strictEvalTupleCount = 0

    const sortedGroups = Array.from(harnessGroups.values()).filter((g) => g.entries.length >= 2)
    for (const g of sortedGroups) {
      const bIdx = internBench(g.benchmarkId)
      const hIdx = hnameIntern.intern(g.harnessName)
      const sCode = SOURCE_TYPE_TO_CODE[g.sourceType] ?? 0
      const emIdx = emodeIntern.intern(g.elicitationMode)
      const efIdx = effortIntern.intern(g.reasoningEffort)
      strictHarnesses.push([bIdx, g.version, hIdx, sCode, emIdx, efIdx])
      const flat: number[] = []
      g.entries.sort((a, b) => a[0] - b[0])
      for (const [mIdx, sc] of g.entries) {
        flat.push(mIdx, sc)
      }
      evalsByHarness.push(flat)
      strictEvalTupleCount += g.entries.length
    }

    // Track distinct benchmark IDs per model (only benchmarks shared by >=2 cohort models)
    const modelBenchSetsMut: number[][] = cohortModels.map(() => [])
    for (const [benchId, modelSet] of benchModelSets.entries()) {
      if (modelSet.size < 2) continue
      const bIdx = internBench(benchId)
      for (const mIdx of modelSet) {
        modelBenchSetsMut[mIdx]?.push(bIdx)
      }
    }
    const modelBenchSets = modelBenchSetsMut.map((arr) => arr.sort((a, b) => a - b))

    // Era architecture rollups
    const eraArchRollups: EraArchRollup[] = []
    for (const era of eraRows) {
      const b = eraBuckets.get(era.era_order)
      if (!b) continue
      eraArchRollups.push({
        eraOrder: era.era_order,
        eraId: era.id,
        shortLabel: `E${era.era_order}`,
        n: b.n,
        dense: b.dense,
        moe: b.moe,
        otherDisclosed: b.otherDisclosed,
        undisclosed: b.undisclosed,
        hasParams: b.hasParams,
        closed: b.closed,
        open: b.open,
        maxCtx: b.maxCtx
      })
    }

    // Context by year (2017–2026)
    const contextByYear: ContextYearPoint[] = []
    for (let yr = 2017; yr <= 2026; yr += 1) {
      const vals = (ctxValuesByYear.get(yr) ?? []).sort((a, b) => a - b)
      if (vals.length === 0) continue
      contextByYear.push({
        year: yr,
        nWithCtx: vals.length,
        maxCtx: vals[vals.length - 1] ?? 0,
        medianCtx: Math.round(percentile(vals, 0.5)),
        p90Ctx: Math.round(percentile(vals, 0.9)),
        count1mPlus: vals.filter((v) => v >= 1_000_000).length
      })
    }

    // Keep progressive frontier nominal-context milestones (<= 30 points)
    ctxCandidates.sort((a, b) => {
      if (a[2] !== b[2]) return a[2].localeCompare(b[2])
      return b[3] - a[3]
    })
    const contextMilestones: ContextMilestonePoint[] = []
    let runningMaxCtx = 0
    for (const pt of ctxCandidates) {
      if (pt[3] > runningMaxCtx) {
        runningMaxCtx = pt[3]
        contextMilestones.push(pt)
      }
    }

    const dateInversions: Array<[number, number]> = []
    for (const [childId, parentId] of inversionPairsIds) {
      const cIdx = cohortIdxById.get(childId)
      const pIdx = cohortIdxById.get(parentId)
      if (cIdx !== undefined && pIdx !== undefined) {
        dateInversions.push([cIdx, pIdx])
      }
    }

    const moeAvgActivePct = moeSparsityPoints.length > 0 ? roundNum(moePctSum / moeSparsityPoints.length, 2) : 0
    const cohortEvalCoveragePct = totalEvalRow.n > 0 ? roundNum((cohortEvalCountRow.n / totalEvalRow.n) * 100, 1) : 0

    return {
      meta: {
        totalModels: allModels.length,
        tier1Count,
        tier2Count,
        cohortCount: cohortModels.length,
        familyCount: sortedFamilies.length,
        archLineageCount: archLineages.size,
        familyLinkedCount,
        explicitEdgeCount,
        dagNodeCount: dagNodeIds.size,
        dagRootCount,
        dagMaxDepth,
        dagCycleCount,
        brokenParentFkCount,
        crossOrgEdgeCount,
        crossFamilyEdgeCount,
        dateInversionCount: dateInversions.length,
        effectiveContextPopulatedCount,
        rulerObsCount: rulerRow.n,
        fictionLiveBenchModels: fictionRows.length,
        openCardCount,
        digestCardCount,
        moeDualParamCount: moeSparsityPoints.length,
        moeAvgActivePct,
        moeMinActivePct: Number.isFinite(moePctMin) ? moePctMin : 0,
        moeMaxActivePct: Number.isFinite(moePctMax) ? moePctMax : 0,
        nominalContextPopulatedCount,
        ctx1mPlusCount,
        maxNominalContext,
        maxParamsTotalB: roundNum(maxParamsTotalB, 2),
        strictHarnessCount: strictHarnesses.length,
        strictEvalTupleCount,
        cohortEvalCount: cohortEvalCountRow.n,
        totalEvalCount: totalEvalRow.n,
        cohortEvalCoveragePct,
        opennessCounts,
        srcKindCounts
      },
      dicts: {
        orgs: orgTuples,
        lics: licIntern.list,
        archs: archIntern.list,
        tags: tagIntern.list,
        srcKinds: srcKindIntern.list,
        benches: benchTuples,
        hnames: hnameIntern.list,
        emodes: emodeIntern.list,
        efforts: effortIntern.list
      },
      families,
      models,
      strictHarnesses,
      evalsByHarness,
      modelBenchSets,
      eraArchRollups,
      moeSparsityPoints,
      contextByYear,
      contextMilestones,
      dateInversions,
      presets: PRESET_DEFS
    }
  } finally {
    db.close()
  }
}
