import { zstdDecompressSync } from 'node:zlib'
import type { EvalObservation, PrimarySource } from '@ai-research/schema'
import { parquetReadObjects } from 'hyparquet'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const HF_OPEN_LLM_V2_PARQUET_URL =
  'https://huggingface.co/api/datasets/open-llm-leaderboard/contents/parquet/default/train/0.parquet'
export const HF_OPEN_LLM_V1_PARQUET_URL =
  'https://huggingface.co/api/datasets/open-llm-leaderboard-old/contents/parquet/default/train/0.parquet'

export interface HfOpenLlmRow {
  readonly eval_name?: unknown
  readonly fullname?: unknown
  readonly Precision?: unknown
  readonly Flagged?: unknown
  readonly Merged?: unknown
  readonly 'Submission Date'?: unknown
  readonly 'Upload To Hub Date'?: unknown
  readonly date?: unknown
  // v2 Raw accuracy columns ([0, 1] fractions)
  readonly 'IFEval Raw'?: unknown
  readonly 'BBH Raw'?: unknown
  readonly 'MATH Lvl 5 Raw'?: unknown
  readonly 'GPQA Raw'?: unknown
  readonly 'MUSR Raw'?: unknown
  readonly 'MMLU-PRO Raw'?: unknown
  // v1 accuracy columns ([0, 100] percentages)
  readonly ARC?: unknown
  readonly HellaSwag?: unknown
  readonly MMLU?: unknown
  readonly TruthfulQA?: unknown
  readonly Winogrande?: unknown
  readonly GSM8K?: unknown
}

const PRECISION_RANK: Readonly<Record<string, number>> = {
  bfloat16: 0,
  float16: 1,
  float32: 2,
  '8bit': 3,
  '4bit': 4,
  gptq: 5,
  awq: 6
}

const V2_METRIC_MAP: readonly {
  readonly col: keyof HfOpenLlmRow
  readonly benchmarkId: string
  readonly label: string
}[] = [
  { col: 'IFEval Raw', benchmarkId: 'bench/ifeval', label: 'IFEval Raw' },
  { col: 'BBH Raw', benchmarkId: 'bench/bbh', label: 'BBH Raw' },
  { col: 'MATH Lvl 5 Raw', benchmarkId: 'bench/math-level-5', label: 'MATH Lvl 5 Raw' },
  { col: 'GPQA Raw', benchmarkId: 'bench/gpqa-main', label: 'GPQA Main (448Q) Raw' },
  { col: 'MUSR Raw', benchmarkId: 'bench/musr', label: 'MuSR Raw' },
  { col: 'MMLU-PRO Raw', benchmarkId: 'bench/mmlu-pro', label: 'MMLU-Pro Raw' }
]

const V1_METRIC_MAP: readonly {
  readonly col: keyof HfOpenLlmRow
  readonly benchmarkId: string
  readonly label: string
}[] = [
  { col: 'ARC', benchmarkId: 'bench/arc-challenge', label: 'ARC-Challenge (25-shot)' },
  { col: 'HellaSwag', benchmarkId: 'bench/hellaswag', label: 'HellaSwag (10-shot)' },
  { col: 'MMLU', benchmarkId: 'bench/mmlu', label: 'MMLU (5-shot)' },
  { col: 'TruthfulQA', benchmarkId: 'bench/truthfulqa', label: 'TruthfulQA MC2' },
  { col: 'Winogrande', benchmarkId: 'bench/winogrande', label: 'WinoGrande (5-shot)' },
  { col: 'GSM8K', benchmarkId: 'bench/gsm8k', label: 'GSM8K (5-shot)' }
]

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}/

const round2 = (v: number): number => Math.round(v * 100) / 100

export const rankHfPrecision = (raw: unknown): number => {
  const norm = String(raw ?? '')
    .trim()
    .toLowerCase()
  return PRECISION_RANK[norm] ?? 9
}

export const normalizeHfOpenLlmScore = (raw: unknown, suite: 'v1' | 'v2'): number | null => {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null
  // v2 Raw columns are [0, 1] fractions; v1 columns are [0, 100] percentages
  const pct = suite === 'v2' ? (raw <= 1.0001 ? raw * 100 : raw) : raw
  if (pct < 0 || pct > 100) return null
  return round2(pct)
}

export const resolveEvalDate = (rawDate: unknown, modelReleaseDate: string, fallbackDate: string): string => {
  let candidate = fallbackDate
  if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
    candidate = rawDate.toISOString().slice(0, 10)
  } else if (typeof rawDate === 'string' && ISO_DATE_RE.test(rawDate.trim())) {
    candidate = rawDate.trim().slice(0, 10)
  }
  return candidate < modelReleaseDate ? modelReleaseDate : candidate
}

const decodeParquetRows = async (bytes: Uint8Array): Promise<HfOpenLlmRow[]> => {
  const arrayBuf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  const rows = await parquetReadObjects({
    file: arrayBuf,
    compressors: {
      ZSTD: (input: Uint8Array) => new Uint8Array(zstdDecompressSync(input))
    }
  })
  return rows as HfOpenLlmRow[]
}

export interface HfOpenLlmAdapterOptions {
  readonly v2ParquetUrl?: string
  readonly v1ParquetUrl?: string
  readonly v2RowsOverride?: readonly HfOpenLlmRow[]
  readonly v1RowsOverride?: readonly HfOpenLlmRow[]
}

export const createHfOpenLlmAdapter = (options: HfOpenLlmAdapterOptions = {}): SyncAdapter => {
  const v2Url = options.v2ParquetUrl ?? HF_OPEN_LLM_V2_PARQUET_URL
  const v1Url = options.v1ParquetUrl ?? HF_OPEN_LLM_V1_PARQUET_URL

  return {
    id: 'hf-open-llm',
    providerId: 'hf-open-llm',
    description:
      'Hugging Face Open LLM Leaderboard v1 & v2 (Zero-Auth Parquet): independent lm-evaluation-harness benchmarks across official HF open-weight models',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      // Load canonical models (for release_date temporal floor) & verified huggingface-hub aliases
      const modelReleaseById = new Map<string, string>()
      for (const row of [
        ...loadCanonicalTable(ctx.rootDir, 'models'),
        ...loadCanonicalTable(ctx.rootDir, 'models_tier2')
      ]) {
        if (typeof row.id === 'string' && typeof row.release_date === 'string') {
          modelReleaseById.set(row.id, row.release_date)
        }
      }

      const hfAliasToModel = new Map<string, string>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'aliases')) {
        if (
          row.entity_type === 'model' &&
          row.provider_id === 'huggingface-hub' &&
          typeof row.external_id === 'string' &&
          typeof row.canonical_id === 'string' &&
          modelReleaseById.has(row.canonical_id)
        ) {
          hfAliasToModel.set(row.external_id.trim().toLowerCase(), row.canonical_id)
        }
      }

      // Track (model_id, benchmark_id) already ingested from EvalEval EEE's hf-open-llm-v2 mirror to prevent duplicates
      const existingEeeHfV2Keys = new Set<string>()
      for (const row of loadCanonicalTable(ctx.rootDir, 'evals')) {
        if (
          typeof row.source_id === 'string' &&
          row.source_id.startsWith('src-evaleval-') &&
          `${String(row.harness_name ?? '')} ${String(row.harness_version ?? '')}`
            .toLowerCase()
            .includes('hf-open-llm-v2') &&
          typeof row.model_id === 'string' &&
          typeof row.benchmark_id === 'string'
        ) {
          existingEeeHfV2Keys.add(`${row.model_id}::${row.benchmark_id}`)
          if (row.benchmark_id === 'bench/math' && row.benchmark_version === 'level-5') {
            existingEeeHfV2Keys.add(`${row.model_id}::bench/math-level-5`)
          }
        }
      }

      let v2Rows: readonly HfOpenLlmRow[]
      let v1Rows: readonly HfOpenLlmRow[]
      let v2CapturedAt = '2026-12-25T00:00:00Z'
      let v1CapturedAt = '2026-12-25T00:00:00Z'
      let v2Sha = 'a'.repeat(64)
      let v1Sha = 'b'.repeat(64)

      if (options.v2RowsOverride && options.v1RowsOverride) {
        v2Rows = options.v2RowsOverride
        v1Rows = options.v1RowsOverride
      } else {
        const [v2Res, v1Res] = await Promise.all([
          ctx.http.fetch({
            providerId: 'hf-open-llm',
            url: v2Url,
            slug: 'open-llm-v2-contents',
            extension: 'parquet',
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'hf-open-llm',
            url: v1Url,
            slug: 'open-llm-v1-contents',
            extension: 'parquet',
            signal: ctx.signal
          })
        ])
        v2CapturedAt = v2Res.fetchedAt
        v1CapturedAt = v1Res.fetchedAt
        v2Sha = v2Res.sha256
        v1Sha = v1Res.sha256
        v2Rows = await decodeParquetRows(v2Res.bytes)
        v1Rows = await decodeParquetRows(v1Res.bytes)
      }

      const v2Date = v2CapturedAt.slice(0, 10)
      const v1Date = v1CapturedAt.slice(0, 10)
      const v2SourceId = `src-hf-open-llm-v2-${v2Date}`
      const v1SourceId = `src-hf-open-llm-v1-${v1Date}`

      const sources: PrimarySource[] = [
        {
          source_id: v2SourceId,
          source_kind: 'dataset',
          title: `Hugging Face Open LLM Leaderboard v2 Official Parquet Snapshot (${v2Date})`,
          authors_or_org: 'Hugging Face Open LLM Leaderboard',
          published_at: v2Date,
          captured_at: v2CapturedAt,
          canonical_url: 'https://huggingface.co/datasets/open-llm-leaderboard/contents',
          wayback_url: null,
          license_spdx: 'ODC-BY-1.0',
          storage_mode: 'metadata_only',
          content_sha256: v2Sha,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: v1SourceId,
          source_kind: 'dataset',
          title: `Hugging Face Open LLM Leaderboard v1 Archived Parquet Snapshot (${v1Date})`,
          authors_or_org: 'Hugging Face Open LLM Leaderboard',
          published_at: '2024-06-26',
          captured_at: v1CapturedAt,
          canonical_url: 'https://huggingface.co/datasets/open-llm-leaderboard-old/contents',
          wayback_url: null,
          license_spdx: 'ODC-BY-1.0',
          storage_mode: 'metadata_only',
          content_sha256: v1Sha,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Pick best precision row per canonical model for each suite (v2 filters live Flagged/Merged;
      // v1 archival export marks all rows Flagged/Merged=true so allowlist join on official HF repos is the filter).
      // Enforce exact PRISMA conservation: n_identified - n_deduplicated === n_screened === n_included + sum(excluded).
      const selectBestByModel = (
        rows: readonly HfOpenLlmRow[],
        suite: 'v1' | 'v2'
      ): Map<string, { readonly row: HfOpenLlmRow; readonly precision: string }> => {
        const best = new Map<
          string,
          { readonly row: HfOpenLlmRow; readonly rank: number; readonly precision: string }
        >()
        for (const r of rows) {
          ctx.prisma.recordIdentified(1)
          if (suite === 'v2' && (r.Flagged === true || r.Merged === true)) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('flagged_or_merged_checkpoint', 1)
            continue
          }
          const fn = String(r.fullname ?? '')
            .trim()
            .toLowerCase()
          if (fn.length === 0) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('missing_model_identifier', 1)
            continue
          }
          const modelId = hfAliasToModel.get(fn)
          if (!modelId) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }
          const rank = rankHfPrecision(r.Precision)
          const precision = String(r.Precision ?? 'unknown').trim() || 'unknown'
          const prev = best.get(modelId)
          if (!prev) {
            ctx.prisma.recordScreened(1)
            best.set(modelId, { row: r, rank, precision })
          } else {
            ctx.prisma.recordDeduplicated(1)
            if (rank < prev.rank) {
              best.set(modelId, { row: r, rank, precision })
            }
          }
        }
        return best
      }

      const bestV2 = selectBestByModel(v2Rows, 'v2')
      const bestV1 = selectBestByModel(v1Rows, 'v1')

      const evals: EvalObservation[] = []
      const seenEvalIds = new Set<string>()

      const emitSuiteEvals = (
        selected: Map<string, { readonly row: HfOpenLlmRow; readonly precision: string }>,
        suite: 'v1' | 'v2',
        metricMap: typeof V2_METRIC_MAP,
        sourceId: string,
        fallbackDate: string
      ): void => {
        for (const [modelId, entry] of Array.from(selected.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
          const releaseDate = modelReleaseById.get(modelId) ?? '2020-01-01'
          const evalDate = resolveEvalDate(
            suite === 'v2' ? (entry.row['Submission Date'] ?? entry.row['Upload To Hub Date']) : entry.row.date,
            releaseDate,
            fallbackDate
          )
          let emittedForModel = 0
          for (const m of metricMap) {
            if (suite === 'v2' && existingEeeHfV2Keys.has(`${modelId}::${m.benchmarkId}`)) {
              continue
            }
            const score = normalizeHfOpenLlmScore(entry.row[m.col], suite)
            if (score === null) continue
            const obsId = sanitizeSlug(
              `eval-hf-open-llm-${suite}-${modelId.replace('/', '-')}-${m.benchmarkId.replace('bench/', '')}`,
              120
            )
            if (seenEvalIds.has(obsId)) continue
            seenEvalIds.add(obsId)
            evals.push({
              obs_id: obsId,
              model_id: modelId,
              benchmark_id: m.benchmarkId,
              benchmark_version: suite === 'v2' ? 'hf-open-llm-v2-raw' : 'hf-open-llm-v1',
              score,
              ci_low: null,
              ci_high: null,
              harness_name: `hf-open-llm-${suite}`,
              harness_version: `lm-evaluation-harness (${entry.precision})`,
              elicitation_mode: m.benchmarkId === 'bench/ifeval' ? 'zero_shot' : 'few_shot',
              reasoning_effort: 'none',
              inference_cost_usd_per_task: null,
              inference_cost_usd_total: null,
              inference_tokens_per_task: null,
              source_type: 'independent',
              observed_at: evalDate,
              source_id: sourceId
            })
            emittedForModel += 1
          }
          if (emittedForModel > 0) ctx.prisma.recordIncluded(1)
          else ctx.prisma.recordExcluded('duplicate_evaleval_eee_coverage', 1)
        }
      }

      emitSuiteEvals(bestV2, 'v2', V2_METRIC_MAP, v2SourceId, v2Date)
      emitSuiteEvals(bestV1, 'v1', V1_METRIC_MAP, v1SourceId, '2024-06-26')

      evals.sort((a, b) => a.obs_id.localeCompare(b.obs_id))

      return {
        databasesQueried: ['hf-open-llm'],
        searchQueryExact: `GET ${v2Url} + ${v1Url} | official huggingface-hub alias allowlist (v2 unnormalized Raw + v1 archived; deduped vs evaleval-eee)`,
        tables: {
          sources,
          ...(evals.length > 0 ? { evals } : {})
        }
      }
    }
  }
}

export const hfOpenLlmAdapter: SyncAdapter = createHfOpenLlmAdapter()
