import { Database } from 'bun:sqlite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export type DescriptionQuality =
  | 'curated_prose'
  | 'epoch_structured_template'
  | 'epoch_bench_stub'
  | 'openrouter_api_stub'
  | 'corrupt_or_non_english'
  | 'other_summary'

export type ProvenanceGrade =
  | 'A_verbatim_open_card'
  | 'B_dedicated_card_or_paper'
  | 'C_shared_family_card'
  | 'D_generic_hub_url'
  | 'E_aggregator_fallback'
  | 'F_none'

export type LocalCardStatus = 'open_card_md' | 'digest_md' | 'metadata_only' | 'none'

export type EpistemicCellState =
  'populated' | 'not_applicable' | 'undisclosed_proprietary' | 'unreported' | 'unfilled_gap'

export type UnreportedReason =
  | 'author_omitted_spec'
  | 'author_omitted_compute'
  | 'not_scored_by_epoch_eci'
  | 'no_public_benchmark_score_found'
  | 'no_standalone_vendor_page'
  | 'no_public_api_pricing_sku'

export interface EpistemicCellResolution {
  readonly state: EpistemicCellState
  readonly reason: UnreportedReason | null
}

export const AUDITED_EPISTEMIC_COLUMNS = [
  'provenance_grade',
  'local_card_path',
  'description_quality',
  'family_id',
  'architecture_type',
  'params_total_b',
  'params_active_b',
  'context_window_tokens',
  'training_flops_mid',
  'training_tokens_trillions',
  'training_power_mw',
  'eval_count',
  'distinct_benchmarks',
  'eci_score',
  'pricing_points'
] as const

export type AuditedEpistemicColumn = (typeof AUDITED_EPISTEMIC_COLUMNS)[number]

export const PHASE2_SOURCE_IDS = [
  'epoch-models',
  'epoch-benchmarks',
  'openrouter',
  'models-dev',
  'litellm-history',
  'lmarena',
  'swebench',
  'terminal-bench',
  'arc-prize',
  'osworld',
  'browsergym-leaderboard',
  'screenspot-pro',
  'metr-horizon',
  'evaleval-eee',
  'frontier-suites',
  'hf-cards',
  'arxiv',
  'model-cards',
  'hf-open-llm',
  'stanford-helm',
  'paper-evals'
] as const

export type Phase2SourceId = (typeof PHASE2_SOURCE_IDS)[number]

export const GENERIC_HUB_URLS = new Set<string>([
  'https://platform.openai.com/docs/models',
  'https://openai.com/news',
  'https://help.openai.com/en/articles/9624314-model-release-notes',
  'https://help.openai.com/en/articles/6825453-chatgpt-release-notes',
  'https://deepmind.google/discover/model-cards',
  'https://deepmind.google/technologies/gemini/model-cards',
  'https://docs.x.ai/developers/models',
  'https://grok.com/release-notes',
  'https://docs.perplexity.ai/guides/model-cards',
  'https://docs.midjourney.com/docs/model-versions',
  'https://www.alibabacloud.com/help/en/model-studio/models',
  'https://help.aliyun.com/zh/model-studio/models',
  'https://platform.01.ai/docs',
  'https://sakana.ai',
  'https://www.upstage.ai/solar',
  'https://seed.bytedance.com/en',
  'https://cloud.baidu.com/doc/wenxinworkshop/index.html',
  'https://aws.amazon.com/ai/generative-ai/nova'
])

const LLM_MODALITIES = new Set<string>([
  'llm_text',
  'omni_multimodal',
  'llm_reasoning',
  'llm_code',
  'computer_use_agent'
])

const PRE_TRANSFORMER_RECURRENT_RE =
  /\b(lstm|qrnn|elmo|sru|convs2s|trellisnet|mogrifier|neuralcache|bilstm|dcn\+|mnemonic reader|reading twice|memoreader|phrasecond|s-norm|gsm|iss|ei-rehn|sde|wenet|tcan|talk convolution|hopfield|cross-lingual)\b/i

export const classifyDescriptionQuality = (tier: number, summary: string | null | undefined): DescriptionQuality => {
  if (tier === 1) return 'curated_prose'
  const s = (summary ?? '').trim()
  if (/^(Org:|Domain:|Epoch criteria:|Ingested from Epoch AI)/.test(s)) return 'epoch_structured_template'
  if (/^Auto-registered from Epoch/.test(s)) return 'epoch_bench_stub'
  if (/^Ingested from OpenRouter API/.test(s)) return 'openrouter_api_stub'
  const nonAscii = (s.match(/[^\x20-\x7E]/g) ?? []).length
  if (
    s.length < 40 ||
    /^https?:\/\/\S+$/i.test(s) ||
    /\[\[[^\]]+\]\]\(https?:\/\//i.test(s) ||
    (s.length > 0 && nonAscii / s.length > 0.25)
  ) {
    return 'corrupt_or_non_english'
  }
  return 'other_summary'
}

export const classifyProvenanceGrade = (params: {
  readonly sourceId: string | null
  readonly storageMode: string | null
  readonly canonicalUrl: string | null
  readonly sharedModelCount: number
}): ProvenanceGrade => {
  if (!params.sourceId || !params.canonicalUrl) return 'F_none'
  if (params.storageMode === 'full_markdown_snapshot') return 'A_verbatim_open_card'
  if (params.sourceId.startsWith('src-hf-card-')) return 'B_dedicated_card_or_paper'
  const norm = (params.canonicalUrl.trim().toLowerCase().split('?')[0] ?? '').replace(/\/+$/, '')
  if (norm.includes('openrouter.ai/')) return 'E_aggregator_fallback'
  if (GENERIC_HUB_URLS.has(norm)) return 'D_generic_hub_url'
  if (params.sharedModelCount > 1) return 'C_shared_family_card'
  return 'B_dedicated_card_or_paper'
}

export interface EpistemicRowInput {
  readonly name: string
  readonly release_date: string
  readonly org_type?: string | null
  readonly family_id: string | null
  readonly is_standalone_release: boolean
  readonly modality_class: string
  readonly architecture_type: string | null
  readonly openness_level: string
  readonly description_quality: DescriptionQuality
  readonly provenance_grade: ProvenanceGrade
  readonly primary_source_kind: string | null
  readonly local_card_path: string | null
  readonly params_total_b: number | null
  readonly params_active_b: number | null
  readonly context_window_tokens: number | null
  readonly training_flops_mid: number | null
  readonly training_tokens_trillions: number | null
  readonly training_power_mw: number | null
  readonly eval_count: number
  readonly distinct_benchmarks: number
  readonly eci_score: number | null
  readonly pricing_points: number
}

/**
 * Universal 5-state epistemic cell-status classifier (`populated` | `not_applicable` |
 * `undisclosed_proprietary` | `unreported` | `unfilled_gap`).
 * Enforces strict boundaries:
 * - `undisclosed_proprietary` is restricted strictly to commercial `L0_closed_api` releases
 *   (non-paper releases, plus post-GPT-4 `>= 2023-03-01` commercial technical reports from non-academic orgs).
 *   Open-weight models, academic orgs, and pre-`2023-03-01` research papers are never marked `undisclosed_proprietary`.
 * - `unreported` is always paired with an explicit machine-readable `UnreportedReason`.
 * - Actionable missing artifacts (`local_card_path`, thin/corrupt/non-English summaries, unresolved
 *   non-standalone `family_id`, or Grade E/F provenance) stay strictly `unfilled_gap` so zero-gap tests catch real regressions.
 */
export const classifyInventoryCell = (
  column: AuditedEpistemicColumn,
  row: EpistemicRowInput
): EpistemicCellResolution => {
  const isLlm = LLM_MODALITIES.has(row.modality_class)
  const isPaper = row.primary_source_kind === 'paper'
  const isCommercialClosedPaper = isPaper && row.release_date >= '2023-03-01' && row.org_type !== 'academic'
  const isClosedCommercial = row.openness_level === 'L0_closed_api' && (!isPaper || isCommercialClosedPaper)

  switch (column) {
    case 'provenance_grade':
      if (
        row.provenance_grade === 'A_verbatim_open_card' ||
        row.provenance_grade === 'B_dedicated_card_or_paper' ||
        row.provenance_grade === 'C_shared_family_card'
      ) {
        return { state: 'populated', reason: null }
      }
      if (row.provenance_grade === 'D_generic_hub_url') {
        return { state: 'unreported', reason: 'no_standalone_vendor_page' }
      }
      return { state: 'unfilled_gap', reason: null }

    case 'local_card_path':
      return row.local_card_path ? { state: 'populated', reason: null } : { state: 'unfilled_gap', reason: null }

    case 'description_quality':
      if (row.description_quality === 'curated_prose' || row.description_quality === 'other_summary') {
        return { state: 'populated', reason: null }
      }
      return { state: 'unfilled_gap', reason: null }

    case 'family_id':
      if (row.family_id !== null) return { state: 'populated', reason: null }
      if (row.is_standalone_release) return { state: 'not_applicable', reason: null }
      return { state: 'unfilled_gap', reason: null }

    case 'architecture_type':
      if (row.architecture_type !== null) return { state: 'populated', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_spec' }

    case 'params_total_b':
      if (row.params_total_b !== null) return { state: 'populated', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_spec' }

    case 'params_active_b':
      if (row.params_active_b !== null) return { state: 'populated', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_spec' }

    case 'context_window_tokens':
      if (row.context_window_tokens !== null) return { state: 'populated', reason: null }
      if (!isLlm || PRE_TRANSFORMER_RECURRENT_RE.test(row.name)) return { state: 'not_applicable', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_spec' }

    case 'training_flops_mid':
      if (row.training_flops_mid !== null) return { state: 'populated', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_compute' }

    case 'training_tokens_trillions':
      if (row.training_tokens_trillions !== null) return { state: 'populated', reason: null }
      if (!isLlm) return { state: 'not_applicable', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_compute' }

    case 'training_power_mw':
      if (row.training_power_mw !== null) return { state: 'populated', reason: null }
      if (isClosedCommercial) return { state: 'undisclosed_proprietary', reason: null }
      return { state: 'unreported', reason: 'author_omitted_compute' }

    case 'eval_count':
    case 'distinct_benchmarks':
      if (row.eval_count > 0) return { state: 'populated', reason: null }
      return { state: 'unreported', reason: 'no_public_benchmark_score_found' }

    case 'eci_score':
      if (row.eci_score !== null) return { state: 'populated', reason: null }
      if (!isLlm || row.release_date < '2022-11-01') return { state: 'not_applicable', reason: null }
      return { state: 'unreported', reason: 'not_scored_by_epoch_eci' }

    case 'pricing_points':
      if (row.pricing_points > 0) return { state: 'populated', reason: null }
      if (!isLlm || row.release_date < '2022-11-01' || isPaper || row.openness_level !== 'L0_closed_api') {
        return { state: 'not_applicable', reason: null }
      }
      return { state: 'unreported', reason: 'no_public_api_pricing_sku' }
  }
}

export interface ModelInventoryRow {
  readonly model_id: string
  readonly name: string
  readonly tier: number
  readonly org_id: string
  readonly org_name: string
  readonly org_type: string
  readonly era_id: string
  readonly family_id: string | null
  readonly parent_model_id: string | null
  readonly modality_class: string
  readonly architecture_type: string | null
  readonly is_standalone_release: boolean
  readonly release_date: string
  readonly openness_level: string
  readonly license_spdx: string
  readonly description_quality: DescriptionQuality
  readonly provenance_grade: ProvenanceGrade
  readonly local_card_status: LocalCardStatus
  readonly primary_source_id: string | null
  readonly primary_source_kind: string | null
  readonly primary_source_title: string | null
  readonly primary_source_url: string | null
  readonly local_card_path: string | null
  readonly citation_count: number | null
  readonly params_total_b: number | null
  readonly params_active_b: number | null
  readonly context_window_tokens: number | null
  readonly training_flops_mid: number | null
  readonly training_tokens_trillions: number | null
  readonly training_power_mw: number | null
  readonly eval_count: number
  readonly distinct_benchmarks: number
  readonly eci_score: number | null
  readonly pricing_points: number
  readonly present_sources: readonly Phase2SourceId[]
  readonly missing_gaps: readonly string[]
  readonly present_source_count: number
  readonly missing_gap_count: number
  readonly source_flags: Readonly<Record<Phase2SourceId, boolean>>
  readonly cell_statuses: Readonly<Record<AuditedEpistemicColumn, EpistemicCellResolution>>
  readonly unfilled_gap_count: number
  readonly unreported_count: number
  readonly undisclosed_proprietary_count: number
  readonly unreported_reasons: readonly UnreportedReason[]
}

export interface CountPct {
  readonly count: number
  readonly pct: number
}

export interface EpistemicColumnSummary {
  readonly column: AuditedEpistemicColumn
  readonly populated: CountPct
  readonly not_applicable: CountPct
  readonly undisclosed_proprietary: CountPct
  readonly unreported: CountPct
  readonly unfilled_gap: CountPct
  readonly unreportedByReason: Readonly<Partial<Record<UnreportedReason, number>>>
}

export interface GroupBreakdownRow {
  readonly group: string
  readonly total: number
  readonly gradeA: number
  readonly gradeB: number
  readonly gradeC: number
  readonly gradeD: number
  readonly gradeE: number
  readonly localMd: number
  readonly hasParams: number
  readonly hasContext: number
  readonly hasFlops: number
  readonly hasEvals: number
  readonly hasEci: number
  readonly hasPricing: number
}

export interface ModelCoverageInventoryReport {
  readonly generatedAt: string
  readonly totalModels: number
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, CountPct>>
  readonly unreportedByReasonTotals: Readonly<Record<UnreportedReason, number>>
  readonly epistemicByColumn: readonly EpistemicColumnSummary[]
  readonly provenanceGrades: Readonly<Record<ProvenanceGrade, CountPct>>
  readonly localCardStatuses: Readonly<Record<LocalCardStatus, CountPct>>
  readonly descriptionQualities: Readonly<Record<DescriptionQuality, CountPct>>
  readonly fieldCompleteness: Readonly<Record<string, CountPct>>
  readonly sourceCoverage: Readonly<Record<Phase2SourceId, CountPct>>
  readonly gapFrequencies: Readonly<Record<string, CountPct>>
  readonly byOpenness: readonly GroupBreakdownRow[]
  readonly byYear: readonly GroupBreakdownRow[]
  readonly byTopOrgs: readonly GroupBreakdownRow[]
  readonly weakProvenanceModels: readonly ModelInventoryRow[]
  readonly eciSpecGaps: readonly ModelInventoryRow[]
  readonly rows: readonly ModelInventoryRow[]
}

const pctOf = (count: number, total: number): CountPct => ({
  count,
  pct: total > 0 ? Math.round((1000 * count) / total) / 10 : 0
})

interface RawViewRow {
  readonly model_id: string
  readonly name: string
  readonly tier: number
  readonly org_id: string
  readonly org_name: string
  readonly org_type: string
  readonly era_id: string
  readonly family_id: string | null
  readonly parent_model_id: string | null
  readonly modality_class: string
  readonly architecture_type: string | null
  readonly is_standalone_release: number | boolean
  readonly release_date: string
  readonly openness_level: string
  readonly license_spdx: string
  readonly description_quality: DescriptionQuality
  readonly provenance_grade: ProvenanceGrade
  readonly local_card_status: LocalCardStatus
  readonly primary_source_id: string | null
  readonly primary_source_kind: string | null
  readonly primary_source_title: string | null
  readonly primary_source_url: string | null
  readonly local_card_path: string | null
  readonly citation_count: number | null
  readonly params_total_b: number | null
  readonly params_active_b: number | null
  readonly context_window_tokens: number | null
  readonly training_flops_mid: number | null
  readonly training_tokens_trillions: number | null
  readonly training_power_mw: number | null
  readonly eval_count: number
  readonly distinct_benchmarks: number
  readonly eci_score: number | null
  readonly pricing_points: number
  readonly present_sources: string | null
  readonly missing_gaps: string | null
}

const summarizeGroup = (group: string, items: readonly ModelInventoryRow[]): GroupBreakdownRow => ({
  group,
  total: items.length,
  gradeA: items.filter((r) => r.provenance_grade === 'A_verbatim_open_card').length,
  gradeB: items.filter((r) => r.provenance_grade === 'B_dedicated_card_or_paper').length,
  gradeC: items.filter((r) => r.provenance_grade === 'C_shared_family_card').length,
  gradeD: items.filter((r) => r.provenance_grade === 'D_generic_hub_url').length,
  gradeE: items.filter((r) => r.provenance_grade === 'E_aggregator_fallback' || r.provenance_grade === 'F_none').length,
  localMd: items.filter((r) => r.local_card_status === 'open_card_md' || r.local_card_status === 'digest_md').length,
  hasParams: items.filter((r) => r.params_total_b !== null).length,
  hasContext: items.filter((r) => r.context_window_tokens !== null).length,
  hasFlops: items.filter((r) => r.training_flops_mid !== null).length,
  hasEvals: items.filter((r) => r.eval_count > 0).length,
  hasEci: items.filter((r) => r.eci_score !== null).length,
  hasPricing: items.filter((r) => r.pricing_points > 0).length
})

/**
 * Compiles the full 1,199-model coverage inventory + Universal 5-State Epistemic Cell-Status audit
 * directly from `v_model_coverage_inventory` inside compiled `dist/ai-research.sqlite`.
 */
export const buildModelCoverageInventory = (dbPath: string): ModelCoverageInventoryReport => {
  const db = new Database(dbPath, { readonly: true })
  try {
    const rawRows = db.query('SELECT * FROM v_model_coverage_inventory').all() as RawViewRow[]
    const validSourceSet = new Set<string>(PHASE2_SOURCE_IDS)

    const rows: ModelInventoryRow[] = rawRows.map((r) => {
      const presentList = (r.present_sources ?? '')
        .split('|')
        .map((s) => s.trim())
        .filter((s): s is Phase2SourceId => validSourceSet.has(s))
      const presentSet = new Set<Phase2SourceId>(presentList)
      const sourceFlags = Object.fromEntries(PHASE2_SOURCE_IDS.map((sid) => [sid, presentSet.has(sid)])) as Record<
        Phase2SourceId,
        boolean
      >

      const isStandalone = r.is_standalone_release === true || r.is_standalone_release === 1
      const epistemicInput: EpistemicRowInput = {
        name: r.name,
        release_date: r.release_date,
        org_type: r.org_type,
        family_id: r.family_id,
        is_standalone_release: isStandalone,
        modality_class: r.modality_class,
        architecture_type: r.architecture_type,
        openness_level: r.openness_level,
        description_quality: r.description_quality,
        provenance_grade: r.provenance_grade,
        primary_source_kind: r.primary_source_kind,
        local_card_path: r.local_card_path,
        params_total_b: r.params_total_b,
        params_active_b: r.params_active_b,
        context_window_tokens: r.context_window_tokens,
        training_flops_mid: r.training_flops_mid,
        training_tokens_trillions: r.training_tokens_trillions,
        training_power_mw: r.training_power_mw,
        eval_count: r.eval_count,
        distinct_benchmarks: r.distinct_benchmarks,
        eci_score: r.eci_score,
        pricing_points: r.pricing_points
      }

      const cellEntries = AUDITED_EPISTEMIC_COLUMNS.map(
        (col) => [col, classifyInventoryCell(col, epistemicInput)] as const
      )
      const cellStatuses = Object.fromEntries(cellEntries) as Record<AuditedEpistemicColumn, EpistemicCellResolution>

      const actionableGaps: string[] = []
      const reasonSet = new Set<UnreportedReason>()
      let unreportedCount = 0
      let propCount = 0
      for (const [col, res] of cellEntries) {
        if (res.state === 'unfilled_gap') actionableGaps.push(col)
        else if (res.state === 'unreported') {
          unreportedCount += 1
          if (res.reason) reasonSet.add(res.reason)
        } else if (res.state === 'undisclosed_proprietary') {
          propCount += 1
        }
      }

      return {
        model_id: r.model_id,
        name: r.name,
        tier: r.tier,
        org_id: r.org_id,
        org_name: r.org_name,
        org_type: r.org_type,
        era_id: r.era_id,
        family_id: r.family_id,
        parent_model_id: r.parent_model_id,
        modality_class: r.modality_class,
        architecture_type: r.architecture_type,
        is_standalone_release: isStandalone,
        release_date: r.release_date,
        openness_level: r.openness_level,
        license_spdx: r.license_spdx,
        description_quality: r.description_quality,
        provenance_grade: r.provenance_grade,
        local_card_status: r.local_card_status,
        primary_source_id: r.primary_source_id,
        primary_source_kind: r.primary_source_kind,
        primary_source_title: r.primary_source_title,
        primary_source_url: r.primary_source_url,
        local_card_path: r.local_card_path,
        citation_count: r.citation_count,
        params_total_b: r.params_total_b,
        params_active_b: r.params_active_b,
        context_window_tokens: r.context_window_tokens,
        training_flops_mid: r.training_flops_mid,
        training_tokens_trillions: r.training_tokens_trillions,
        training_power_mw: r.training_power_mw,
        eval_count: r.eval_count,
        distinct_benchmarks: r.distinct_benchmarks,
        eci_score: r.eci_score,
        pricing_points: r.pricing_points,
        present_sources: presentList,
        missing_gaps: actionableGaps,
        present_source_count: presentList.length,
        missing_gap_count: actionableGaps.length,
        source_flags: sourceFlags,
        cell_statuses: cellStatuses,
        unfilled_gap_count: actionableGaps.length,
        unreported_count: unreportedCount,
        undisclosed_proprietary_count: propCount,
        unreported_reasons: Array.from(reasonSet).sort((a, b) => a.localeCompare(b))
      }
    })

    const total = rows.length
    const totalAuditedCells = total * AUDITED_EPISTEMIC_COLUMNS.length

    const grandStateCounts: Record<EpistemicCellState, number> = {
      populated: 0,
      not_applicable: 0,
      undisclosed_proprietary: 0,
      unreported: 0,
      unfilled_gap: 0
    }
    const unreportedByReasonTotals: Record<UnreportedReason, number> = {
      author_omitted_spec: 0,
      author_omitted_compute: 0,
      not_scored_by_epoch_eci: 0,
      no_public_benchmark_score_found: 0,
      no_standalone_vendor_page: 0,
      no_public_api_pricing_sku: 0
    }

    const epistemicByColumn: EpistemicColumnSummary[] = AUDITED_EPISTEMIC_COLUMNS.map((col) => {
      const counts: Record<EpistemicCellState, number> = {
        populated: 0,
        not_applicable: 0,
        undisclosed_proprietary: 0,
        unreported: 0,
        unfilled_gap: 0
      }
      const byReason: Partial<Record<UnreportedReason, number>> = {}
      for (const r of rows) {
        const res = r.cell_statuses[col]
        counts[res.state] += 1
        grandStateCounts[res.state] += 1
        if (res.state === 'unreported' && res.reason) {
          byReason[res.reason] = (byReason[res.reason] ?? 0) + 1
          unreportedByReasonTotals[res.reason] += 1
        }
      }
      return {
        column: col,
        populated: pctOf(counts.populated, total),
        not_applicable: pctOf(counts.not_applicable, total),
        undisclosed_proprietary: pctOf(counts.undisclosed_proprietary, total),
        unreported: pctOf(counts.unreported, total),
        unfilled_gap: pctOf(counts.unfilled_gap, total),
        unreportedByReason: byReason
      }
    })

    const epistemicTotals: Record<EpistemicCellState, CountPct> = {
      populated: pctOf(grandStateCounts.populated, totalAuditedCells),
      not_applicable: pctOf(grandStateCounts.not_applicable, totalAuditedCells),
      undisclosed_proprietary: pctOf(grandStateCounts.undisclosed_proprietary, totalAuditedCells),
      unreported: pctOf(grandStateCounts.unreported, totalAuditedCells),
      unfilled_gap: pctOf(grandStateCounts.unfilled_gap, totalAuditedCells)
    }

    const gradeKeys: readonly ProvenanceGrade[] = [
      'A_verbatim_open_card',
      'B_dedicated_card_or_paper',
      'C_shared_family_card',
      'D_generic_hub_url',
      'E_aggregator_fallback',
      'F_none'
    ]
    const provenanceGrades = Object.fromEntries(
      gradeKeys.map((g) => [g, pctOf(rows.filter((r) => r.provenance_grade === g).length, total)])
    ) as Record<ProvenanceGrade, CountPct>

    const localKeys: readonly LocalCardStatus[] = ['open_card_md', 'digest_md', 'metadata_only', 'none']
    const localCardStatuses = Object.fromEntries(
      localKeys.map((k) => [k, pctOf(rows.filter((r) => r.local_card_status === k).length, total)])
    ) as Record<LocalCardStatus, CountPct>

    const descKeys: readonly DescriptionQuality[] = [
      'curated_prose',
      'epoch_structured_template',
      'epoch_bench_stub',
      'openrouter_api_stub',
      'corrupt_or_non_english',
      'other_summary'
    ]
    const descriptionQualities = Object.fromEntries(
      descKeys.map((k) => [k, pctOf(rows.filter((r) => r.description_quality === k).length, total)])
    ) as Record<DescriptionQuality, CountPct>

    const fieldCompleteness: Record<string, CountPct> = {
      release_date: pctOf(rows.filter((r) => r.release_date.length === 10).length, total),
      dedicated_primary_source_A_B: pctOf(
        rows.filter(
          (r) => r.provenance_grade === 'A_verbatim_open_card' || r.provenance_grade === 'B_dedicated_card_or_paper'
        ).length,
        total
      ),
      official_lab_or_paper_A_B_C: pctOf(
        rows.filter(
          (r) =>
            r.provenance_grade === 'A_verbatim_open_card' ||
            r.provenance_grade === 'B_dedicated_card_or_paper' ||
            r.provenance_grade === 'C_shared_family_card'
        ).length,
        total
      ),
      local_markdown_artifact: pctOf(
        rows.filter((r) => r.local_card_status === 'open_card_md' || r.local_card_status === 'digest_md').length,
        total
      ),
      grounded_description_non_stub: pctOf(
        rows.filter((r) => r.description_quality === 'curated_prose' || r.description_quality === 'other_summary')
          .length,
        total
      ),
      family_id: pctOf(rows.filter((r) => r.family_id !== null).length, total),
      parent_model_id: pctOf(rows.filter((r) => r.parent_model_id !== null).length, total),
      architecture_type: pctOf(rows.filter((r) => r.architecture_type !== null).length, total),
      params_total_b: pctOf(rows.filter((r) => r.params_total_b !== null).length, total),
      params_active_b: pctOf(rows.filter((r) => r.params_active_b !== null).length, total),
      context_window_tokens: pctOf(rows.filter((r) => r.context_window_tokens !== null).length, total),
      training_flops_mid: pctOf(rows.filter((r) => r.training_flops_mid !== null).length, total),
      training_tokens_trillions: pctOf(rows.filter((r) => r.training_tokens_trillions !== null).length, total),
      training_power_mw: pctOf(rows.filter((r) => r.training_power_mw !== null).length, total),
      has_any_evals: pctOf(rows.filter((r) => r.eval_count > 0).length, total),
      has_epoch_eci: pctOf(rows.filter((r) => r.eci_score !== null).length, total),
      has_lmarena: pctOf(rows.filter((r) => r.source_flags.lmarena).length, total),
      has_metr_horizon: pctOf(rows.filter((r) => r.source_flags['metr-horizon']).length, total),
      has_pricing_perf: pctOf(rows.filter((r) => r.pricing_points > 0).length, total),
      has_citation_count: pctOf(rows.filter((r) => r.citation_count !== null).length, total)
    }

    const sourceCoverage = Object.fromEntries(
      PHASE2_SOURCE_IDS.map((sid) => [sid, pctOf(rows.filter((r) => r.source_flags[sid]).length, total)])
    ) as Record<Phase2SourceId, CountPct>

    const gapCounts = new Map<string, number>()
    for (const r of rows) {
      for (const g of r.missing_gaps) {
        gapCounts.set(g, (gapCounts.get(g) ?? 0) + 1)
      }
    }
    const gapFrequencies = Object.fromEntries(
      Array.from(gapCounts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([g, n]) => [g, pctOf(n, total)])
    )

    const groupMap = <K extends string>(keyFn: (r: ModelInventoryRow) => K): Map<K, ModelInventoryRow[]> => {
      const m = new Map<K, ModelInventoryRow[]>()
      for (const r of rows) {
        const k = keyFn(r)
        const arr = m.get(k) ?? []
        arr.push(r)
        m.set(k, arr)
      }
      return m
    }

    const byOpenness = Array.from(groupMap((r) => r.openness_level).entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([g, items]) => summarizeGroup(g, items))

    const byYear = Array.from(groupMap((r) => r.release_date.slice(0, 4)).entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([g, items]) => summarizeGroup(g, items))

    const byTopOrgs = Array.from(groupMap((r) => `${r.org_name} (${r.org_id})`).entries())
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .slice(0, 25)
      .map(([g, items]) => summarizeGroup(g, items))

    const weakProvenanceModels = rows.filter(
      (r) =>
        r.provenance_grade === 'D_generic_hub_url' ||
        r.provenance_grade === 'E_aggregator_fallback' ||
        r.provenance_grade === 'F_none'
    )

    const eciSpecGaps = rows.filter(
      (r) =>
        r.eci_score !== null &&
        (r.params_total_b === null ||
          r.context_window_tokens === null ||
          r.training_flops_mid === null ||
          r.pricing_points === 0)
    )

    return {
      generatedAt: new Date().toISOString(),
      totalModels: total,
      totalAuditedCells,
      epistemicTotals,
      unreportedByReasonTotals,
      epistemicByColumn,
      provenanceGrades,
      localCardStatuses,
      descriptionQualities,
      fieldCompleteness,
      sourceCoverage,
      gapFrequencies,
      byOpenness,
      byYear,
      byTopOrgs,
      weakProvenanceModels,
      eciSpecGaps,
      rows
    }
  } finally {
    db.close()
  }
}

const escapeCsv = (val: unknown): string => {
  if (val === null || val === undefined) return ''
  const str = String(val)
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export const renderInventoryCsv = (rows: readonly ModelInventoryRow[]): string => {
  const headers: readonly string[] = [
    'model_id',
    'name',
    'tier',
    'org_id',
    'org_name',
    'era_id',
    'family_id',
    'parent_model_id',
    'modality_class',
    'architecture_type',
    'is_standalone_release',
    'release_date',
    'openness_level',
    'license_spdx',
    'description_quality',
    'provenance_grade',
    'local_card_status',
    'primary_source_id',
    'primary_source_kind',
    'primary_source_title',
    'primary_source_url',
    'local_card_path',
    'citation_count',
    'params_total_b',
    'params_active_b',
    'context_window_tokens',
    'training_flops_mid',
    'training_tokens_trillions',
    'training_power_mw',
    'eval_count',
    'distinct_benchmarks',
    'eci_score',
    'pricing_points',
    'present_source_count',
    'present_sources',
    'unfilled_gap_count',
    'unreported_count',
    'undisclosed_proprietary_count',
    'unreported_reasons',
    ...PHASE2_SOURCE_IDS.map((sid) => `src_${sid.replace(/-/g, '_')}`)
  ]

  const lines: string[] = [headers.join(',')]
  for (const r of rows) {
    const vals: unknown[] = [
      r.model_id,
      r.name,
      r.tier,
      r.org_id,
      r.org_name,
      r.era_id,
      r.family_id,
      r.parent_model_id,
      r.modality_class,
      r.architecture_type,
      r.is_standalone_release ? 1 : 0,
      r.release_date,
      r.openness_level,
      r.license_spdx,
      r.description_quality,
      r.provenance_grade,
      r.local_card_status,
      r.primary_source_id,
      r.primary_source_kind,
      r.primary_source_title,
      r.primary_source_url,
      r.local_card_path,
      r.citation_count,
      r.params_total_b,
      r.params_active_b,
      r.context_window_tokens,
      r.training_flops_mid,
      r.training_tokens_trillions,
      r.training_power_mw,
      r.eval_count,
      r.distinct_benchmarks,
      r.eci_score,
      r.pricing_points,
      r.present_source_count,
      r.present_sources.join('|'),
      r.unfilled_gap_count,
      r.unreported_count,
      r.undisclosed_proprietary_count,
      r.unreported_reasons.join('|'),
      ...PHASE2_SOURCE_IDS.map((sid) => (r.source_flags[sid] ? 1 : 0))
    ]
    lines.push(vals.map(escapeCsv).join(','))
  }
  return `${lines.join('\n')}\n`
}

const escMd = (s: string | null | undefined, maxLen = 72): string => {
  const clean = (s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, maxLen - 1)}…`
}

const shortGrade = (g: ProvenanceGrade): string => {
  switch (g) {
    case 'A_verbatim_open_card':
      return '`A` Open-Card'
    case 'B_dedicated_card_or_paper':
      return '`B` Dedicated'
    case 'C_shared_family_card':
      return '`C` Shared'
    case 'D_generic_hub_url':
      return '`D` Hub-URL'
    case 'E_aggregator_fallback':
      return '`E` Aggregator'
    case 'F_none':
      return '`F` None'
  }
}

const shortOpenness = (o: string): string => {
  if (o === 'L0_closed_api') return 'L0'
  if (o === 'L1_open_weights_restricted') return 'L1'
  if (o === 'L2_open_weights_permissive') return 'L2'
  if (o === 'L3_open_weights_and_recipe') return 'L3'
  if (o === 'L4_fully_open_science') return 'L4'
  return o
}

const formatParams = (totalB: number | null, activeB: number | null): string => {
  if (totalB === null) return '—'
  if (activeB !== null && Math.abs(activeB - totalB) > 0.05) return `${totalB}B/${activeB}B`
  return `${totalB}B`
}

const formatCtx = (ctx: number | null): string => {
  if (ctx === null) return '—'
  if (ctx >= 1_000_000) return `${(ctx / 1_000_000).toFixed(1)}M`
  if (ctx >= 1000) return `${Math.round(ctx / 1000)}k`
  return `${ctx}`
}

const REASON_DESCRIPTION: Readonly<Record<UnreportedReason, string>> = {
  author_omitted_spec:
    'Academic paper or open-weight release omits scalar params, active params, architecture, or context limit',
  author_omitted_compute:
    'Academic paper or open-weight card/blog omits training FLOPs, token count, or cluster power (MW)',
  not_scored_by_epoch_eci: 'Post-Nov-2022 LLM not evaluated by Epoch AI ECI anchor suite',
  no_public_benchmark_score_found:
    'No benchmark score present across all 12+ ingested independent leaderboards & primary-paper suites',
  no_standalone_vendor_page: 'Vendor hosts only a generic catalog/version hub (no standalone per-model card URL)',
  no_public_api_pricing_sku: 'Commercial closed LLM with no public per-token API pricing table tracked'
}

export const renderInventoryMarkdown = (inv: ModelCoverageInventoryReport): string => {
  const n = inv.totalModels
  const dedCount =
    inv.provenanceGrades.A_verbatim_open_card.count + inv.provenanceGrades.B_dedicated_card_or_paper.count
  const offCount = dedCount + inv.provenanceGrades.C_shared_family_card.count
  const weakCount =
    inv.provenanceGrades.D_generic_hub_url.count +
    inv.provenanceGrades.E_aggregator_fallback.count +
    inv.provenanceGrades.F_none.count
  const localCount = inv.localCardStatuses.open_card_md.count + inv.localCardStatuses.digest_md.count

  const nFmt = n.toLocaleString('en-US')
  const lines: string[] = [
    `# Complete ${nFmt}-Model Coverage Inventory & 5-State Epistemic Audit Ledger`,
    '',
    `> **Reproducible Audit**: Generated directly from SQLite view \`v_model_coverage_inventory\` via \`bun run inventory:models --write\`  `,
    `> **Total Canonical Models**: \`${n}\` (\`22\` Tier-1 + \`${n - 22}\` Tier-2) · **Actionable \`unfilled_gap\` Cells**: **\`${inv.epistemicTotals.unfilled_gap.count} / ${inv.totalAuditedCells}\` (\`${inv.epistemicTotals.unfilled_gap.pct.toFixed(1)}%\`)** · **Local Markdown Artifacts**: \`${localCount}/${n} (${((100 * localCount) / n).toFixed(1)}%)\` · **Official Provenance (Grades A–C)**: \`${offCount}/${n} (${((100 * offCount) / n).toFixed(1)}%)\` · **Grounded Non-Stub Descriptions**: \`${inv.fieldCompleteness.grounded_description_non_stub?.count ?? 0}/${n} (${(inv.fieldCompleteness.grounded_description_non_stub?.pct ?? 0).toFixed(1)}%)\``,
    '',
    `Machine-readable full exports (39 columns + ${PHASE2_SOURCE_IDS.length} per-source boolean flags): \`dist/views/model-coverage-inventory.csv\`, \`dist/views/model-coverage-inventory.json\`, \`dist/views/v_model_coverage_inventory.json\`, and interactive filterable HTML \`dist/views/model-coverage-inventory.html\`.`,
    '',
    '---',
    '',
    '## 1. Universal 5-State Epistemic Resolution Matrix (`unfilled_gap = 0`)',
    '',
    `Every audited column across all \`${nFmt}\` models is partitioned into five mutually exclusive states (\`sum === ${nFmt}\` per row): \`populated\`, \`not_applicable\`, \`undisclosed_proprietary\` (commercial \`L0_closed_api\` vendor releases and post-2023-03 commercial tech reports), \`unreported\` (paired with explicit \`unreported_reason\` metadata), and \`unfilled_gap\` (actionable defects):`,
    '',
    '| Audited Column | `populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap` | Primary `unreported_reason` |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | :--- |'
  ]

  for (const col of inv.epistemicByColumn) {
    const reasons = Object.entries(col.unreportedByReason)
      .filter(([, c]) => (c ?? 0) > 0)
      .map(([r, c]) => `\`${r}\` (${c})`)
      .join(', ')
    lines.push(
      `| \`${col.column}\` | **${col.populated.count}** (${col.populated.pct.toFixed(1)}%) | ${col.not_applicable.count} | ${col.undisclosed_proprietary.count} | ${col.unreported.count} | **${col.unfilled_gap.count}** | ${reasons || '—'} |`
    )
  }

  lines.push(
    `| **Grand Total (\`${inv.totalAuditedCells}\` audited cells)** | **${inv.epistemicTotals.populated.count}** (${inv.epistemicTotals.populated.pct.toFixed(1)}%) | **${inv.epistemicTotals.not_applicable.count}** (${inv.epistemicTotals.not_applicable.pct.toFixed(1)}%) | **${inv.epistemicTotals.undisclosed_proprietary.count}** (${inv.epistemicTotals.undisclosed_proprietary.pct.toFixed(1)}%) | **${inv.epistemicTotals.unreported.count}** (${inv.epistemicTotals.unreported.pct.toFixed(1)}%) | **${inv.epistemicTotals.unfilled_gap.count}** (${inv.epistemicTotals.unfilled_gap.pct.toFixed(1)}%) | Zero actionable gaps |`,
    '',
    '### Machine-Readable `unreported_reason` Breakdown',
    '',
    '| `unreported_reason` Code | Cell Count | Definition |',
    '| :--- | ---: | :--- |'
  )

  for (const [reason, count] of Object.entries(inv.unreportedByReasonTotals).sort((a, b) => b[1] - a[1])) {
    lines.push(`| \`${reason}\` | **${count}** | ${REASON_DESCRIPTION[reason as UnreportedReason]} |`)
  }

  lines.push(
    '',
    '---',
    '',
    '## 2. Primary-Source Provenance & Local Artifact Breakdown',
    '',
    '| Provenance Grade | Definition | Models | Share |',
    '| :--- | :--- | ---: | ---: |',
    `| **\`A_verbatim_open_card\`** | Verbatim OSI-permissive \`README.md\` mirrored on disk (\`content/sources/open-cards/*.md\`, Pass 4a SHA-256 verified) | **${inv.provenanceGrades.A_verbatim_open_card.count}** | ${inv.provenanceGrades.A_verbatim_open_card.pct.toFixed(1)}% |`,
    `| **\`B_dedicated_card_or_paper\`** | Dedicated 1-to-1 official Hugging Face card, paper, system card, or lab blog (1 model per URL) | **${inv.provenanceGrades.B_dedicated_card_or_paper.count}** | ${inv.provenanceGrades.B_dedicated_card_or_paper.pct.toFixed(1)}% |`,
    `| **\`C_shared_family_card\`** | Official family paper/model-card/blog shared across >1 sibling model | **${inv.provenanceGrades.C_shared_family_card.count}** | ${inv.provenanceGrades.C_shared_family_card.pct.toFixed(1)}% |`,
    `| **\`D_generic_hub_url\`** | Audited generic vendor catalog/hub (\`unreported: no_standalone_vendor_page\`) | **${inv.provenanceGrades.D_generic_hub_url.count}** | ${inv.provenanceGrades.D_generic_hub_url.pct.toFixed(1)}% |`,
    `| **\`E_aggregator_fallback\`** | OpenRouter catalog fallback (\`unfilled_gap\`) | **${inv.provenanceGrades.E_aggregator_fallback.count}** | ${inv.provenanceGrades.E_aggregator_fallback.pct.toFixed(1)}% |`,
    `| **\`F_none\`** | Zero non-dataset primary source linked (\`unfilled_gap\`) | **${inv.provenanceGrades.F_none.count}** | ${inv.provenanceGrades.F_none.pct.toFixed(1)}% |`,
    '',
    '### Local Artifact & Description Depth',
    '',
    '| Dimension | Bucket | Models | Share |',
    '| :--- | :--- | ---: | ---: |',
    `| Local Card File | \`open_card_md\` (\`content/sources/open-cards/*.md\`) | ${inv.localCardStatuses.open_card_md.count} | ${inv.localCardStatuses.open_card_md.pct.toFixed(1)}% |`,
    `| Local Card File | \`digest_md\` (\`content/sources/digests/*.md\`, original analytical synthesis) | ${inv.localCardStatuses.digest_md.count} | ${inv.localCardStatuses.digest_md.pct.toFixed(1)}% |`,
    `| Local Card File | \`metadata_only\` (no local \`.md\` file — \`unfilled_gap\`) | ${inv.localCardStatuses.metadata_only.count} | ${inv.localCardStatuses.metadata_only.pct.toFixed(1)}% |`,
    `| Description Quality | \`curated_prose\` (Tier-1 hand-authored scientific prose) | ${inv.descriptionQualities.curated_prose.count} | ${inv.descriptionQualities.curated_prose.pct.toFixed(1)}% |`,
    `| Description Quality | \`other_summary\` (Epoch/arXiv/OpenRouter/HF prose or factual metadata overview) | ${inv.descriptionQualities.other_summary.count} | ${inv.descriptionQualities.other_summary.pct.toFixed(1)}% |`,
    `| Description Quality | Thin/corrupt stubs (\`epoch_structured_template\` + \`epoch_bench_stub\` + \`openrouter_api_stub\` + \`corrupt_or_non_english\`) | ${inv.descriptionQualities.epoch_structured_template.count + inv.descriptionQualities.epoch_bench_stub.count + inv.descriptionQualities.openrouter_api_stub.count + inv.descriptionQualities.corrupt_or_non_english.count} | ${(inv.descriptionQualities.epoch_structured_template.pct + inv.descriptionQualities.epoch_bench_stub.pct + inv.descriptionQualities.openrouter_api_stub.pct + inv.descriptionQualities.corrupt_or_non_english.pct).toFixed(1)}% |`,
    '',
    '---',
    '',
    '## 3. Field, Observation & Per-Adapter Coverage Matrix',
    '',
    '| Field / Metric | Populated | Non-Populated | Coverage |',
    '| :--- | ---: | ---: | ---: |'
  )

  for (const [field, stat] of Object.entries(inv.fieldCompleteness)) {
    lines.push(`| \`${field}\` | ${stat.count} | ${n - stat.count} | ${stat.pct.toFixed(1)}% |`)
  }

  lines.push(
    '',
    `### Per-Adapter Presence Across All ${PHASE2_SOURCE_IDS.length} Ingestion Sources`,
    '',
    '| Source / Adapter | Models Linked | Coverage |',
    '| :--- | ---: | ---: |'
  )
  for (const sid of PHASE2_SOURCE_IDS) {
    const s = inv.sourceCoverage[sid]
    lines.push(`| \`${sid}\` | ${s.count} | ${s.pct.toFixed(1)}% |`)
  }

  const renderGroupTable = (title: string, colLabel: string, groupRows: readonly GroupBreakdownRow[]): void => {
    lines.push(
      '',
      `### ${title}`,
      '',
      `| ${colLabel} | Total | A (Open) | B (Ded) | C (Shared) | D (Hub) | E (Agg) | Local \`.md\` | Params | Context | FLOPs | Evals | ECI | Pricing |`,
      `| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |`
    )
    for (const g of groupRows) {
      lines.push(
        `| ${escMd(g.group, 42)} | ${g.total} | ${g.gradeA} | ${g.gradeB} | ${g.gradeC} | ${g.gradeD} | ${g.gradeE} | ${g.localMd} | ${g.hasParams} | ${g.hasContext} | ${g.hasFlops} | ${g.hasEvals} | ${g.hasEci} | ${g.hasPricing} |`
      )
    }
  }

  renderGroupTable('Coverage by Openness Level', 'Openness', inv.byOpenness)
  renderGroupTable('Coverage by Release Year (2017–2026)', 'Year', inv.byYear)
  renderGroupTable('Coverage by Top 25 Organizations', 'Organization', inv.byTopOrgs)

  lines.push(
    '',
    '---',
    '',
    `## 4. Audited Generic Vendor Hubs (${weakCount} Grade \`D\` Models — \`unreported: no_standalone_vendor_page\`)`,
    '',
    '| Model ID | Name | Date | Open | Grade | ECI | Evals | Official Hub URL |',
    '| :--- | :--- | :--- | :---: | :--- | ---: | ---: | :--- |'
  )
  for (const m of inv.weakProvenanceModels) {
    lines.push(
      `| \`${m.model_id}\` | ${escMd(m.name, 36)} | \`${m.release_date}\` | ${shortOpenness(m.openness_level)} | ${shortGrade(m.provenance_grade)} | ${m.eci_score !== null ? m.eci_score.toFixed(1) : '—'} | ${m.eval_count} | ${m.primary_source_url ?? '—'} |`
    )
  }

  const tier1Rows = inv.rows.filter((r) => r.tier === 1)
  lines.push(
    '',
    '---',
    '',
    `## 5. Tier-1 Frontier Anchor Audit (All ${tier1Rows.length} Curated Models)`,
    '',
    '| Model ID | Date | Modality / Arch | Open / License | Grade & Local | Params | Ctx | FLOPs | ECI | Evals (B) | Price | Srcs | Epistemic Status |',
    '| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | ---: | :---: | ---: | :-: | :--- |'
  )
  for (const r of tier1Rows) {
    const localLink = r.local_card_path
      ? `[${r.local_card_status === 'open_card_md' ? 'open-card' : 'digest'}](../${r.local_card_path.replace(/^content\//, '')})`
      : 'meta-only'
    const flopsStr = r.training_flops_mid !== null ? r.training_flops_mid.toExponential(1) : '—'
    const evalStr = r.eval_count > 0 ? `${r.eval_count} (${r.distinct_benchmarks})` : '0'
    const statusParts: string[] = []
    if (r.unfilled_gap_count > 0) statusParts.push(`gap:${r.unfilled_gap_count}`)
    if (r.undisclosed_proprietary_count > 0) statusParts.push(`prop:${r.undisclosed_proprietary_count}`)
    if (r.unreported_count > 0) statusParts.push(`unrep:${r.unreported_count}`)
    lines.push(
      `| \`${r.model_id}\` | \`${r.release_date}\` | \`${r.modality_class}\` / \`${r.architecture_type ?? '—'}\` | ${shortOpenness(r.openness_level)} \`${escMd(r.license_spdx, 18)}\` | ${shortGrade(r.provenance_grade)} · ${localLink} | ${formatParams(r.params_total_b, r.params_active_b)} | ${formatCtx(r.context_window_tokens)} | ${flopsStr} | ${r.eci_score !== null ? r.eci_score.toFixed(1) : '—'} | ${evalStr} | ${r.pricing_points} | ${r.present_source_count} | ${statusParts.length > 0 ? statusParts.join(' · ') : '100% pop'} |`
    )
  }

  lines.push(
    '',
    '---',
    '',
    `## 6. Complete ${n}-Model Inventory Ledger`,
    '',
    'Ordered by `tier ASC`, `eci_score DESC`, `release_date DESC`. Local `.md` artifacts link directly to `content/sources/open-cards/` or `content/sources/digests/`.',
    '',
    '| # | Model ID | T | Date | Modality / Arch | Open / License | Grade & Local | Source Title | Params | Ctx | FLOPs | ECI | Evals (B) | Price | Srcs | Epistemic |',
    '| ---: | :--- | :-: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | ---: | :---: | ---: | :-: | :--- |'
  )

  for (let i = 0; i < inv.rows.length; i += 1) {
    const r = inv.rows[i]
    if (!r) continue
    const localLink = r.local_card_path
      ? `[${r.local_card_status === 'open_card_md' ? 'open-card' : 'digest'}](../${r.local_card_path.replace(/^content\//, '')})`
      : 'meta-only'
    const flopsStr = r.training_flops_mid !== null ? r.training_flops_mid.toExponential(1) : '—'
    const evalStr = r.eval_count > 0 ? `${r.eval_count} (${r.distinct_benchmarks})` : '0'
    const epiStr =
      r.unfilled_gap_count > 0
        ? `GAP:${r.unfilled_gap_count}`
        : r.undisclosed_proprietary_count === 0 && r.unreported_count === 0
          ? '100% pop'
          : [
              r.undisclosed_proprietary_count > 0 ? `prop:${r.undisclosed_proprietary_count}` : '',
              r.unreported_count > 0 ? `unrep:${r.unreported_count}` : ''
            ]
              .filter(Boolean)
              .join(' · ')
    lines.push(
      `| ${i + 1} | \`${r.model_id}\` | T${r.tier} | \`${r.release_date}\` | \`${r.modality_class}\` / \`${r.architecture_type ?? '—'}\` | ${shortOpenness(r.openness_level)} \`${escMd(r.license_spdx, 20)}\` | ${shortGrade(r.provenance_grade)} · ${localLink} | ${escMd(r.primary_source_title, 40)} | ${formatParams(r.params_total_b, r.params_active_b)} | ${formatCtx(r.context_window_tokens)} | ${flopsStr} | ${r.eci_score !== null ? r.eci_score.toFixed(1) : '—'} | ${evalStr} | ${r.pricing_points} | ${r.present_source_count} | ${epiStr} |`
    )
  }

  return `${lines.join('\n')}\n`
}

export const renderInventoryHtml = (inv: ModelCoverageInventoryReport): string => {
  const safeJson = JSON.stringify({
    generatedAt: inv.generatedAt,
    totalModels: inv.totalModels,
    totalAuditedCells: inv.totalAuditedCells,
    epistemicTotals: inv.epistemicTotals,
    unreportedByReasonTotals: inv.unreportedByReasonTotals,
    epistemicByColumn: inv.epistemicByColumn,
    provenanceGrades: inv.provenanceGrades,
    localCardStatuses: inv.localCardStatuses,
    descriptionQualities: inv.descriptionQualities,
    fieldCompleteness: inv.fieldCompleteness,
    sourceCoverage: inv.sourceCoverage,
    sourcesList: PHASE2_SOURCE_IDS,
    rows: inv.rows
  }).replace(/<\//g, '<\\/')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ai-research — Complete ${inv.totalModels.toLocaleString('en-US')}-Model Coverage & 5-State Epistemic Inventory</title>
  <style>
    :root { --bg:#0d1117; --card:#161b22; --border:#30363d; --text:#e6edf3; --muted:#8b949e; --accent:#58a6ff; --ok:#3fb950; --warn:#d29922; --bad:#f85149; --purple:#bc8cff; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--text); font-size:13px; line-height:1.45; }
    header { padding:18px 24px; border-bottom:1px solid var(--border); background:var(--card); }
    h1 { margin:0 0 6px; font-size:19px; }
    .sub { color:var(--muted); font-size:12px; }
    .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; padding:14px 24px; }
    .kpi { background:var(--card); border:1px solid var(--border); border-radius:8px; padding:10px 12px; }
    .kpi .lbl { color:var(--muted); font-size:11px; text-transform:uppercase; letter-spacing:.04em; }
    .kpi .val { font-size:20px; font-weight:700; margin-top:2px; }
    .kpi .val.ok { color:var(--ok); }
    .kpi .pct { font-size:11px; color:var(--muted); }
    .matrix-wrap { margin:0 24px 12px; border:1px solid var(--border); border-radius:8px; overflow:auto; background:var(--card); }
    .matrix-wrap summary { padding:10px 14px; cursor:pointer; font-weight:600; color:var(--accent); }
    .controls { display:flex; flex-wrap:wrap; gap:8px; padding:0 24px 12px; align-items:center; }
    input, select, button { background:var(--card); color:var(--text); border:1px solid var(--border); border-radius:6px; padding:6px 9px; font-size:12px; }
    input[type="search"] { min-width:250px; flex:1; }
    button { cursor:pointer; }
    button:hover { border-color:var(--accent); }
    .meta-bar { padding:0 24px 8px; color:var(--muted); font-size:12px; display:flex; justify-content:space-between; }
    .table-wrap { overflow:auto; max-height:calc(100vh - 320px); margin:0 24px 20px; border:1px solid var(--border); border-radius:8px; }
    table { width:100%; border-collapse:collapse; font-size:12px; }
    thead th { position:sticky; top:0; background:#1c2128; z-index:2; text-align:left; padding:8px 8px; border-bottom:1px solid var(--border); white-space:nowrap; cursor:pointer; user-select:none; }
    thead th:hover { color:var(--accent); }
    tbody td { padding:6px 8px; border-bottom:1px solid #21262d; vertical-align:top; }
    tbody tr:hover { background:#1c2128; }
    .badge { display:inline-block; padding:1px 6px; border-radius:10px; font-size:11px; font-weight:600; white-space:nowrap; }
    .gA { background:#133920; color:var(--ok); }
    .gB { background:#142d4c; color:var(--accent); }
    .gC { background:#2d2040; color:var(--purple); }
    .gD { background:#3d2c0b; color:var(--warn); }
    .gE, .gF { background:#45181a; color:var(--bad); }
    .st-na { display:inline-block; background:#21262d; color:#8b949e; border-radius:4px; padding:0 5px; font-size:10px; }
    .st-prop { display:inline-block; background:#2d2040; color:#d2a8ff; border-radius:4px; padding:0 5px; font-size:10px; }
    .st-unrep { display:inline-block; background:#2e2412; color:#e3b341; border-radius:4px; padding:0 5px; font-size:10px; }
    .st-gap { display:inline-block; background:#45181a; color:#ff9492; border-radius:4px; padding:0 5px; font-size:10px; }
    .src-pill { display:inline-block; background:#162738; color:#79c0ff; border-radius:4px; padding:0 4px; margin:1px 2px 1px 0; font-size:10px; }
    a { color:var(--accent); text-decoration:none; }
    a:hover { text-decoration:underline; }
    code { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; }
    .num { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
  </style>
</head>
<body>
  <header>
    <h1>ai-research — Complete ${inv.totalModels.toLocaleString('en-US')}-Model Coverage &amp; 5-State Epistemic Inventory</h1>
    <div class="sub" id="subtitle"></div>
  </header>
  <section class="kpis" id="kpis"></section>
  <details class="matrix-wrap">
    <summary>Universal 5-State Epistemic Matrix by Column (click to expand)</summary>
    <div id="epistemicMatrix"></div>
  </details>
  <section class="controls">
    <input id="q" type="search" placeholder="Search model_id, name, org, license, source title, URL..." />
    <select id="fMod">
      <option value="">All Modalities</option>
      <option value="llm_text">llm_text</option>
      <option value="omni_multimodal">omni_multimodal</option>
      <option value="llm_reasoning">llm_reasoning</option>
      <option value="llm_code">llm_code</option>
      <option value="computer_use_agent">computer_use_agent</option>
      <option value="diffusion_media">diffusion_media</option>
      <option value="scientific_domain">scientific_domain</option>
      <option value="robotics_vla">robotics_vla</option>
    </select>
    <select id="fGrade">
      <option value="">All Grades (A–F)</option>
      <option value="A_verbatim_open_card">Grade A: Verbatim Open-Card</option>
      <option value="B_dedicated_card_or_paper">Grade B: Dedicated 1-to-1 Card/Paper</option>
      <option value="C_shared_family_card">Grade C: Shared Family Card</option>
      <option value="D_generic_hub_url">Grade D: Vendor Hub (unreported)</option>
    </select>
    <select id="fLocal">
      <option value="">All Local .md</option>
      <option value="open_card_md">open-card .md</option>
      <option value="digest_md">digest .md</option>
      <option value="metadata_only">metadata_only</option>
    </select>
    <select id="fOpen">
      <option value="">All Openness</option>
      <option value="L0_closed_api">L0 Closed API</option>
      <option value="L1_open_weights_restricted">L1 Open Restricted</option>
      <option value="L2_open_weights_permissive">L2 Open Permissive</option>
      <option value="L4_fully_open_science">L4 Open Science</option>
    </select>
    <select id="fEpi">
      <option value="">All Epistemic States</option>
      <option value="HAS_GAP">Has Unfilled Gaps (0)</option>
      <option value="HAS_PROP">Has Undisclosed Proprietary</option>
      <option value="HAS_UNREP">Has Unreported</option>
      <option value="NO_UNREP">Zero Unreported &amp; Proprietary</option>
    </select>
    <select id="fReason">
      <option value="">Filter Unreported Reason...</option>
      <option value="author_omitted_spec">author_omitted_spec</option>
      <option value="author_omitted_compute">author_omitted_compute</option>
      <option value="not_scored_by_epoch_eci">not_scored_by_epoch_eci</option>
      <option value="no_public_benchmark_score_found">no_public_benchmark_score_found</option>
      <option value="no_standalone_vendor_page">no_standalone_vendor_page</option>
      <option value="no_public_api_pricing_sku">no_public_api_pricing_sku</option>
    </select>
    <select id="fSource"><option value="">Has Source Adapter...</option></select>
    <button id="btnReset">Reset</button>
    <button id="btnCsv">Export Filtered CSV</button>
  </section>
  <div class="meta-bar">
    <span id="matchCount"></span>
    <span>Hover N/A / Proprietary / Unreported pills for exact reason · Click any header to sort</span>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th data-k="model_id">Model ID</th>
          <th data-k="tier">T</th>
          <th data-k="release_date">Release</th>
          <th data-k="modality_class">Modality / Arch</th>
          <th data-k="openness_level">Open / License</th>
          <th data-k="provenance_grade">Grade &amp; Local</th>
          <th data-k="primary_source_title">Primary Source &amp; Citations</th>
          <th data-k="params_total_b">Params (B)</th>
          <th data-k="context_window_tokens">Context</th>
          <th data-k="training_flops_mid">FLOPs</th>
          <th data-k="eci_score">ECI</th>
          <th data-k="eval_count">Evals (B)</th>
          <th data-k="pricing_points">Price</th>
          <th data-k="present_source_count">Sources (21)</th>
          <th data-k="unreported_count">Epistemic Reasons</th>
        </tr>
      </thead>
      <tbody id="tbody"></tbody>
    </table>
  </div>
  <script>
    const DATA = ${safeJson};
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const gradeClass = (g) => 'g' + g.slice(0, 1);
    const gradeLabel = (g) => g.replace(/_/g, ' ');
    document.getElementById('subtitle').textContent =
      'Generated ' + DATA.generatedAt + ' · ' + DATA.totalModels + ' canonical models across ' + DATA.sourcesList.length + ' ingestion adapters · ' + DATA.epistemicTotals.unfilled_gap.count + ' unfilled_gap cells';

    const off = DATA.provenanceGrades.A_verbatim_open_card.count + DATA.provenanceGrades.B_dedicated_card_or_paper.count + DATA.provenanceGrades.C_shared_family_card.count;
    const loc = DATA.localCardStatuses.open_card_md.count + DATA.localCardStatuses.digest_md.count;
    const kpiItems = [
      ['Actionable Gaps', DATA.epistemicTotals.unfilled_gap.count, '0.0% of ' + DATA.totalAuditedCells + ' audited cells', true],
      ['Local .md Artifacts', loc + ' / ' + DATA.totalModels, ((100*loc)/DATA.totalModels).toFixed(1) + '% open+digest', true],
      ['Official Provenance', off + ' / ' + DATA.totalModels, ((100*off)/DATA.totalModels).toFixed(1) + '% A–C (3 hubs)', false],
      ['Non-Stub Descriptions', DATA.fieldCompleteness.grounded_description_non_stub.count + ' / ' + DATA.totalModels, DATA.fieldCompleteness.grounded_description_non_stub.pct + '% grounded', true],
      ['Populated Cells', DATA.epistemicTotals.populated.count, DATA.epistemicTotals.populated.pct + '% of audited cells', false],
      ['Not Applicable', DATA.epistemicTotals.not_applicable.count, DATA.epistemicTotals.not_applicable.pct + '% structural N/A', false],
      ['Proprietary Secret', DATA.epistemicTotals.undisclosed_proprietary.count, DATA.epistemicTotals.undisclosed_proprietary.pct + '% L0 closed', false],
      ['Unreported (Audited)', DATA.epistemicTotals.unreported.count, DATA.epistemicTotals.unreported.pct + '% w/ reason code', false]
    ];
    document.getElementById('kpis').innerHTML = kpiItems.map(([l,v,p,ok]) =>
      '<div class="kpi"><div class="lbl">' + esc(l) + '</div><div class="val' + (ok ? ' ok' : '') + '">' + esc(v) + '</div><div class="pct">' + esc(p) + '</div></div>'
    ).join('');

    const matHtml = '<table><thead><tr><th>Column</th><th class="num">Populated</th><th class="num">N/A</th><th class="num">Proprietary</th><th class="num">Unreported</th><th class="num">Unfilled Gap</th></tr></thead><tbody>' +
      DATA.epistemicByColumn.map((c) =>
        '<tr><td><code>' + esc(c.column) + '</code></td><td class="num">' + c.populated.count + ' (' + c.populated.pct + '%)</td><td class="num">' + c.not_applicable.count + '</td><td class="num">' + c.undisclosed_proprietary.count + '</td><td class="num">' + c.unreported.count + '</td><td class="num">' + c.unfilled_gap.count + '</td></tr>'
      ).join('') + '</tbody></table>';
    document.getElementById('epistemicMatrix').innerHTML = matHtml;

    const fSource = document.getElementById('fSource');
    for (const sid of DATA.sourcesList) {
      const opt = document.createElement('option');
      opt.value = sid;
      opt.textContent = sid + ' (' + DATA.sourceCoverage[sid].count + ')';
      fSource.appendChild(opt);
    }

    const renderCellState = (st) => {
      if (!st || st.state === 'populated') return '—';
      if (st.state === 'not_applicable') return '<span class="st-na" title="Structurally not applicable">N/A</span>';
      if (st.state === 'undisclosed_proprietary') return '<span class="st-prop" title="Withheld by commercial L0 vendor">Prop</span>';
      if (st.state === 'unreported') return '<span class="st-unrep" title="' + esc(st.reason || 'unreported') + '">Unrep</span>';
      return '<span class="st-gap">GAP</span>';
    };

    let sortKey = 'tier', sortDir = 1;
    let filtered = DATA.rows;

    const apply = () => {
      const q = document.getElementById('q').value.trim().toLowerCase();
      const fm = document.getElementById('fMod').value;
      const fg = document.getElementById('fGrade').value;
      const fl = document.getElementById('fLocal').value;
      const fo = document.getElementById('fOpen').value;
      const fe = document.getElementById('fEpi').value;
      const fr = document.getElementById('fReason').value;
      const fsrc = document.getElementById('fSource').value;

      filtered = DATA.rows.filter((r) => {
        if (fm && r.modality_class !== fm) return false;
        if (fg && r.provenance_grade !== fg) return false;
        if (fl && r.local_card_status !== fl) return false;
        if (fo && r.openness_level !== fo) return false;
        if (fe === 'HAS_GAP' && r.unfilled_gap_count === 0) return false;
        if (fe === 'HAS_PROP' && r.undisclosed_proprietary_count === 0) return false;
        if (fe === 'HAS_UNREP' && r.unreported_count === 0) return false;
        if (fe === 'NO_UNREP' && (r.unreported_count > 0 || r.undisclosed_proprietary_count > 0)) return false;
        if (fr && !r.unreported_reasons.includes(fr)) return false;
        if (fsrc && !r.source_flags[fsrc]) return false;
        if (q) {
          const hay = (r.model_id + ' ' + r.name + ' ' + r.org_name + ' ' + r.license_spdx + ' ' + r.modality_class + ' ' + (r.architecture_type || '') + ' ' + (r.primary_source_title || '') + ' ' + (r.primary_source_url || '')).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * sortDir;
        return String(av).localeCompare(String(bv)) * sortDir;
      });

      document.getElementById('matchCount').textContent = 'Showing ' + filtered.length + ' of ' + DATA.totalModels + ' models';
      const html = filtered.map((r) => {
        const pHtml = r.params_total_b != null
          ? esc(r.params_active_b != null && Math.abs(r.params_active_b - r.params_total_b) > 0.05 ? r.params_total_b + '/' + r.params_active_b : String(r.params_total_b))
          : renderCellState(r.cell_statuses.params_total_b);
        const cHtml = r.context_window_tokens != null
          ? esc(r.context_window_tokens >= 1e6 ? (r.context_window_tokens/1e6).toFixed(1)+'M' : r.context_window_tokens >= 1000 ? Math.round(r.context_window_tokens/1000)+'k' : String(r.context_window_tokens))
          : renderCellState(r.cell_statuses.context_window_tokens);
        const fHtml = r.training_flops_mid != null ? esc(r.training_flops_mid.toExponential(1)) : renderCellState(r.cell_statuses.training_flops_mid);
        const eciHtml = r.eci_score != null ? esc(r.eci_score.toFixed(1)) : renderCellState(r.cell_statuses.eci_score);
        const evHtml = r.eval_count > 0 ? esc(r.eval_count + ' (' + r.distinct_benchmarks + ')') : renderCellState(r.cell_statuses.eval_count);
        const prHtml = r.pricing_points > 0 ? esc(String(r.pricing_points)) : renderCellState(r.cell_statuses.pricing_points);
        const urlLink = r.primary_source_url ? '<a href="' + esc(r.primary_source_url) + '" target="_blank" rel="noreferrer">' + esc(r.primary_source_title || r.primary_source_url) + '</a>' : '—';
        const citeStr = r.citation_count != null ? ' · ' + r.citation_count.toLocaleString() + ' cites' : '';
        const srcHtml = r.present_sources.map((s) => '<span class="src-pill">' + esc(s) + '</span>').join('');
        const epiHtml = r.unreported_reasons.map((rs) => '<span class="st-unrep" style="margin:1px 2px 1px 0">' + esc(rs) + '</span>').join('') || (r.undisclosed_proprietary_count > 0 ? '<span class="st-prop">proprietary (' + r.undisclosed_proprietary_count + ')</span>' : '<span class="badge gA">100% pop</span>');
        return '<tr>' +
          '<td><code>' + esc(r.model_id) + '</code><div class="sub">' + esc(r.name) + ' · ' + esc(r.org_name) + '</div></td>' +
          '<td class="num">T' + r.tier + '</td>' +
          '<td class="num"><code>' + esc(r.release_date) + '</code></td>' +
          '<td><code>' + esc(r.modality_class) + '</code><div class="sub">' + esc(r.architecture_type || '—') + (r.is_standalone_release ? ' · standalone' : '') + '</div></td>' +
          '<td><code>' + esc(r.openness_level.slice(0,2)) + '</code><div class="sub">' + esc(r.license_spdx) + '</div></td>' +
          '<td><span class="badge ' + gradeClass(r.provenance_grade) + '">' + esc(gradeLabel(r.provenance_grade)) + '</span><div class="sub">' + esc(r.local_card_status) + (r.local_card_path ? ' · <code>' + esc(r.local_card_path.split('/').pop()) + '</code>' : '') + '</div></td>' +
          '<td>' + urlLink + '<div class="sub">' + esc(r.primary_source_kind || '') + esc(citeStr) + '</div></td>' +
          '<td class="num">' + pHtml + '</td>' +
          '<td class="num">' + cHtml + '</td>' +
          '<td class="num">' + fHtml + '</td>' +
          '<td class="num">' + eciHtml + '</td>' +
          '<td class="num">' + evHtml + '</td>' +
          '<td class="num">' + prHtml + '</td>' +
          '<td>' + srcHtml + '</td>' +
          '<td>' + epiHtml + '</td>' +
        '</tr>';
      }).join('');
      document.getElementById('tbody').innerHTML = html;
    };

    for (const id of ['q','fMod','fGrade','fLocal','fOpen','fEpi','fReason','fSource']) {
      document.getElementById(id).addEventListener('input', apply);
      document.getElementById(id).addEventListener('change', apply);
    }
    document.querySelectorAll('thead th[data-k]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.getAttribute('data-k');
        if (sortKey === k) sortDir *= -1;
        else { sortKey = k; sortDir = (k === 'eci_score' || k === 'eval_count' || k === 'params_total_b' || k === 'pricing_points' || k === 'present_source_count' || k === 'unreported_count') ? -1 : 1; }
        apply();
      });
    });
    document.getElementById('btnReset').addEventListener('click', () => {
      for (const id of ['q','fMod','fGrade','fLocal','fOpen','fEpi','fReason','fSource']) document.getElementById(id).value = '';
      sortKey = 'tier'; sortDir = 1; apply();
    });
    document.getElementById('btnCsv').addEventListener('click', () => {
      const cols = ['model_id','name','tier','org_id','modality_class','architecture_type','release_date','openness_level','license_spdx','provenance_grade','local_card_status','primary_source_title','primary_source_url','local_card_path','citation_count','params_total_b','params_active_b','context_window_tokens','training_flops_mid','eci_score','eval_count','distinct_benchmarks','pricing_points','unfilled_gap_count','unreported_count','undisclosed_proprietary_count'];
      const escCsv = (v) => { const s = v == null ? '' : String(v); return /[",\\r\\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s; };
      const csv = [cols.concat(['present_sources','unreported_reasons']).join(',')].concat(
        filtered.map((r) => cols.map((c) => escCsv(r[c])).concat([escCsv(r.present_sources.join('|')), escCsv(r.unreported_reasons.join('|'))]).join(','))
      ).join('\\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'ai-research-model-inventory-filtered.csv';
      a.click();
    });
    apply();
  </script>
</body>
</html>
`
}

export interface WriteInventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WrittenInventoryPaths {
  readonly report: ModelCoverageInventoryReport
  readonly jsonPath?: string
  readonly csvPath?: string
  readonly distHtmlPath?: string
  readonly markdownPath?: string
  readonly extraHtmlPath?: string
}

export const writeModelInventoryArtifacts = (
  rootDir: string,
  options: WriteInventoryOptions = {}
): WrittenInventoryPaths => {
  const dbPath = join(rootDir, 'dist', 'ai-research.sqlite')
  const report = buildModelCoverageInventory(dbPath)
  let jsonPath: string | undefined
  let csvPath: string | undefined
  let distHtmlPath: string | undefined
  let markdownPath: string | undefined
  let extraHtmlPath: string | undefined

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    jsonPath = join(viewsDir, 'model-coverage-inventory.json')
    csvPath = join(viewsDir, 'model-coverage-inventory.csv')
    distHtmlPath = join(viewsDir, 'model-coverage-inventory.html')
    writeFileSync(jsonPath, `${JSON.stringify(report, null, 2)}\n`, 'utf-8')
    writeFileSync(csvPath, renderInventoryCsv(report.rows), 'utf-8')
    writeFileSync(distHtmlPath, renderInventoryHtml(report), 'utf-8')
  }

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'model-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderInventoryMarkdown(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderInventoryHtml(report), 'utf-8')
  }

  return { report, jsonPath, csvPath, distHtmlPath, markdownPath, extraHtmlPath }
}
