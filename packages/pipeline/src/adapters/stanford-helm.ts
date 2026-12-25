import type { EntityAlias, EvalObservation, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'

export const HELM_CAPABILITIES_URL =
  'https://storage.googleapis.com/crfm-helm-public/capabilities/benchmark_output/releases/v1.12.0/groups/core_scenarios.json'
export const HELM_LITE_URL =
  'https://storage.googleapis.com/crfm-helm-public/lite/benchmark_output/releases/v1.13.0/groups/core_scenarios.json'

export interface HelmTableCell {
  readonly value?: unknown
}

export interface HelmCoreTable {
  readonly title?: string
  readonly header?: readonly HelmTableCell[]
  readonly rows?: readonly (readonly HelmTableCell[])[]
}

/**
 * Curated, exact mapping from Stanford CRFM HELM display labels to canonical `models ∪ models_tier2` IDs.
 * Unlisted HELM snapshots (e.g. non-canonical commercial SKUs) are cleanly excluded via PRISMA accounting.
 */
export const HELM_MODEL_MAP: Readonly<Record<string, { readonly modelId: string; readonly thinking?: boolean }>> = {
  'Amazon Nova Lite': { modelId: 'amazon/nova-lite-v1' },
  'Amazon Nova Micro': { modelId: 'amazon/nova-micro-v1' },
  'Amazon Nova Pro': { modelId: 'amazon/amazon-nova-pro' },
  'Claude 2.0': { modelId: 'anthropic/claude-2' },
  'Claude 2.1': { modelId: 'anthropic/claude-2.1' },
  'Claude 3 Haiku (20240307)': { modelId: 'anthropic/claude-3-haiku' },
  'Claude 3 Opus (20240229)': { modelId: 'anthropic/claude-3-opus' },
  'Claude 3 Sonnet (20240229)': { modelId: 'anthropic/claude-3-sonnet' },
  'Claude 3.5 Haiku (20241022)': { modelId: 'anthropic/claude-3.5-haiku' },
  'Claude 3.5 Sonnet (20240620)': { modelId: 'anthropic/claude-3.5-sonnet-2024-06' },
  'Claude 3.5 Sonnet (20241022)': { modelId: 'anthropic/claude-3.5-sonnet-october-2024' },
  'Claude 3.7 Sonnet (20250219)': { modelId: 'anthropic/claude-3.7-sonnet' },
  'Claude 4 Opus (20250514)': { modelId: 'anthropic/claude-opus-4' },
  'Claude 4 Opus (20250514, extended thinking)': { modelId: 'anthropic/claude-opus-4', thinking: true },
  'Claude 4 Sonnet (20250514)': { modelId: 'anthropic/claude-4-sonnet' },
  'Claude 4 Sonnet (20250514, extended thinking)': { modelId: 'anthropic/claude-4-sonnet', thinking: true },
  'Claude Instant 1.2': { modelId: 'anthropic/claude-instant' },
  'Claude v1.3': { modelId: 'anthropic/claude' },
  Command: { modelId: 'cohere/cohere-command' },
  'Command R': { modelId: 'cohere/command-r' },
  'Command R Plus': { modelId: 'cohere/command-r-plus' },
  'DBRX Instruct': { modelId: 'other-industry/dbrx' },
  'DeepSeek LLM Chat (67B)': { modelId: 'deepseek/deepseek-llm-67b' },
  'DeepSeek v3': { modelId: 'deepseek/deepseek-v3' },
  'DeepSeek-R1-0528': { modelId: 'deepseek/deepseek-r1-may-2025', thinking: true },
  'Falcon (40B)': { modelId: 'tii/falcon-40b' },
  'Falcon (7B)': { modelId: 'tii/falcon-7b' },
  'GLM-4.5-Air-FP8': { modelId: 'zhipu-ai/glm-4.5-air' },
  'GPT-3.5 (text-davinci-002)': { modelId: 'openai/gpt-3.5-davinci-002' },
  'GPT-3.5 Turbo (0613)': { modelId: 'openai/gpt-3.5-turbo-jun-2023' },
  'GPT-4 (0613)': { modelId: 'openai/gpt-4-jun-2023' },
  'GPT-4 Turbo (1106 preview)': { modelId: 'openai/gpt-4-turbo-nov-2023' },
  'GPT-4 Turbo (2024-04-09)': { modelId: 'openai/gpt-4-turbo-apr-2024' },
  'GPT-4.1 (2025-04-14)': { modelId: 'openai/gpt-4.1' },
  'GPT-4.1 mini (2025-04-14)': { modelId: 'openai/gpt-4.1-mini' },
  'GPT-4.1 nano (2025-04-14)': { modelId: 'openai/gpt-4.1-nano' },
  'GPT-4o (2024-05-13)': { modelId: 'openai/gpt-4o-2024-05' },
  'GPT-4o (2024-08-06)': { modelId: 'openai/gpt-4o-aug-2024' },
  'GPT-4o (2024-11-20)': { modelId: 'openai/gpt-4o-nov-2024' },
  'GPT-4o mini (2024-07-18)': { modelId: 'openai/gpt-4o-mini' },
  'GPT-5 (2025-08-07)': { modelId: 'openai/gpt-5' },
  'GPT-5 mini (2025-08-07)': { modelId: 'openai/gpt-5-mini' },
  'GPT-5 nano (2025-08-07)': { modelId: 'openai/gpt-5-nano' },
  'Gemini 1.0 Pro (002)': { modelId: 'google-deepmind/gemini-1.0-pro' },
  'Gemini 1.5 Flash (001)': { modelId: 'google-deepmind/gemini-1.5-flash-may-2024' },
  'Gemini 1.5 Flash (002)': { modelId: 'google-deepmind/gemini-1.5-flash-sep-2024' },
  'Gemini 1.5 Pro (001)': { modelId: 'google-deepmind/gemini-1.5-pro-may-2024' },
  'Gemini 1.5 Pro (002)': { modelId: 'google-deepmind/gemini-1.5-pro-sept-2024' },
  'Gemini 2.0 Flash': { modelId: 'google-deepmind/gemini-2.0-flash-feb-2025' },
  'Gemini 2.5 Flash (04-17 preview)': { modelId: 'google-deepmind/gemini-2.5-flash-apr-2025' },
  'Gemini 2.5 Flash-Lite': { modelId: 'google-deepmind/gemini-2.5-flash-lite' },
  'Gemini 2.5 Pro (03-25 preview)': { modelId: 'google-deepmind/gemini-2.5-pro-mar-2025' },
  'Gemma (7B)': { modelId: 'google-deepmind/gemma-7b' },
  'Gemma 2 Instruct (27B)': { modelId: 'google-deepmind/gemma-2-27b' },
  'Gemma 2 Instruct (9B)': { modelId: 'google-deepmind/gemma-2-9b' },
  'Grok 3 Beta': { modelId: 'xai/grok-3' },
  'Grok 3 mini Beta': { modelId: 'xai/grok-3-mini' },
  'Grok 4 (0709)': { modelId: 'xai/grok-4' },
  'Jamba 1.5 Large': { modelId: 'ai21-labs/jamba-1.5-large' },
  'Kimi K2 Instruct': { modelId: 'moonshot-ai/kimi-k2' },
  'LLaMA (65B)': { modelId: 'meta-ai/llama-1-65b' },
  'Llama 2 (13B)': { modelId: 'meta-ai/llama-2-13b' },
  'Llama 2 (70B)': { modelId: 'meta-ai/llama-2-70b' },
  'Llama 2 (7B)': { modelId: 'meta-ai/llama-2-7b' },
  'Llama 3 (70B)': { modelId: 'meta-ai/llama-3-70b' },
  'Llama 3 (8B)': { modelId: 'meta-ai/llama-3-8b' },
  'Llama 3.1 Instruct Turbo (405B)': { modelId: 'meta-ai/llama-3.1-405b' },
  'Llama 3.1 Instruct Turbo (70B)': { modelId: 'meta-ai/llama-3.1-70b' },
  'Llama 3.1 Instruct Turbo (8B)': { modelId: 'meta-ai/llama-3.1-8b' },
  'Llama 3.2 Vision Instruct Turbo (11B)': { modelId: 'meta-ai/llama-3.2-11b' },
  'Llama 3.2 Vision Instruct Turbo (90B)': { modelId: 'meta-ai/llama-3.2-90b' },
  'Llama 3.3 Instruct Turbo (70B)': { modelId: 'meta-ai/llama-3.3-70b' },
  'Llama 4 Maverick (17Bx128E) Instruct FP8': { modelId: 'meta-ai/llama-4-maverick' },
  'Llama 4 Scout (17Bx16E) Instruct': { modelId: 'meta-ai/llama-4-scout' },
  'Mistral Instruct v0.3 (7B)': { modelId: 'mistral-ai/mistral-7b-v0.3' },
  'Mistral Large (2402)': { modelId: 'mistral-ai/mistral-large' },
  'Mistral Large (2411)': { modelId: 'mistral-ai/mistral-large-2-nov-2024' },
  'Mistral Large 2 (2407)': { modelId: 'mistral-ai/mistral-large-2' },
  'Mistral NeMo (2402)': { modelId: 'mistral-ai/mistral-nemo' },
  'Mistral Small 3.1 (2503)': { modelId: 'mistral-ai/mistral-small-3.1' },
  'Mistral v0.1 (7B)': { modelId: 'mistral-ai/mistral-7b-v0.1' },
  'Mixtral (8x22B)': { modelId: 'mistral-ai/mixtral-8x22b' },
  'Mixtral (8x7B 32K seqlen)': { modelId: 'mistral-ai/mixtral-8x7b' },
  'Mixtral Instruct (8x22B)': { modelId: 'mistral-ai/mixtral-8x22b' },
  'Mixtral Instruct (8x7B)': { modelId: 'mistral-ai/mixtral-8x7b' },
  'OLMo (7B)': { modelId: 'allenai/olmo-7b' },
  'PaLM-2 (Bison)': { modelId: 'google-deepmind/palm-2-m' },
  'PaLM-2 (Unicorn)': { modelId: 'google-deepmind/palm-2-l' },
  'Palmyra X V3 (72B)': { modelId: 'other-industry/palmyra-x-003' },
  'Palmyra X5': { modelId: 'other-industry/palmyra-x5' },
  'Palmyra-X-004': { modelId: 'other-industry/palmyra-x-004' },
  'Phi-2': { modelId: 'microsoft/phi-2' },
  'Phi-3 (14B)': { modelId: 'microsoft/phi-3-medium-14b' },
  'Phi-3 (7B)': { modelId: 'microsoft/phi-3-small-7.4b' },
  'Qwen1.5 (32B)': { modelId: 'alibaba-qwen/qwen1.5-32b' },
  'Qwen1.5 (72B)': { modelId: 'alibaba-qwen/qwen1.5-72b' },
  'Qwen2 Instruct (72B)': { modelId: 'alibaba-qwen/qwen2-72b' },
  'Qwen2.5 Instruct Turbo (72B)': { modelId: 'alibaba-qwen/qwen-2.5-72b' },
  'Qwen2.5 Instruct Turbo (7B)': { modelId: 'alibaba-qwen/qwen2.5-7b' },
  'Qwen3 235B A22B FP8 Throughput': { modelId: 'alibaba-qwen/qwen3-235b-a22b' },
  'Qwen3 235B A22B Instruct 2507 FP8': { modelId: 'alibaba-qwen/qwen3-235b-a22b-jul-2025' },
  'Yi (34B)': { modelId: '01-ai/yi-34b' },
  'Yi (6B)': { modelId: '01-ai/yi-6b' },
  'Yi Large (Preview)': { modelId: '01-ai/yi-large' },
  'gpt-oss-120b': { modelId: 'openai/gpt-oss-120b' },
  'gpt-oss-20b': { modelId: 'openai/gpt-oss-20b' },
  'o3 (2025-04-16)': { modelId: 'openai/o3', thinking: true },
  'o4-mini (2025-04-16)': { modelId: 'openai/o4-mini', thinking: true }
}

interface HelmColumnMapping {
  readonly headerPrefix: string
  readonly benchmarkId: string
  readonly elicitationMode: EvalObservation['elicitation_mode']
  readonly benchmarkVersionOverride?: string
}

const CAPABILITIES_COLS: readonly HelmColumnMapping[] = [
  { headerPrefix: 'MMLU-Pro', benchmarkId: 'bench/mmlu-pro', elicitationMode: 'cot' },
  // Live-verified via crfm-helm-public/capabilities/.../groups/gpqa.json ("subset: gpqa_main")
  { headerPrefix: 'GPQA', benchmarkId: 'bench/gpqa-main', elicitationMode: 'cot' },
  { headerPrefix: 'IFEval', benchmarkId: 'bench/ifeval', elicitationMode: 'zero_shot' },
  { headerPrefix: 'WildBench', benchmarkId: 'bench/wildbench', elicitationMode: 'zero_shot' },
  { headerPrefix: 'Omni-MATH', benchmarkId: 'bench/omni-math', elicitationMode: 'cot' }
]

const LITE_COLS: readonly HelmColumnMapping[] = [
  // HELM Lite evaluates a 5-subject MMLU subset (~8.4pp harder than full 57-subject MMLU); pin explicitly in version
  {
    headerPrefix: 'MMLU',
    benchmarkId: 'bench/mmlu',
    elicitationMode: 'few_shot',
    benchmarkVersionOverride: 'helm-lite-v1.13.0-5subj'
  },
  { headerPrefix: 'MATH', benchmarkId: 'bench/math', elicitationMode: 'cot' },
  { headerPrefix: 'GSM8K', benchmarkId: 'bench/gsm8k', elicitationMode: 'few_shot' },
  { headerPrefix: 'LegalBench', benchmarkId: 'bench/legalbench', elicitationMode: 'few_shot' },
  { headerPrefix: 'MedQA', benchmarkId: 'bench/medqa', elicitationMode: 'few_shot' },
  // Live-verified via groups/wmt_14.json: averages 5 X->EN pairs (cs/de/fr/hi/ru -> en), NOT en->de
  { headerPrefix: 'WMT 2014', benchmarkId: 'bench/wmt14-5pair-en', elicitationMode: 'few_shot' }
]

const round2 = (v: number): number => Math.round(v * 100) / 100

export const parseHelmScorePct = (raw: unknown): number | null => {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null
  const pct = raw <= 1.0001 ? raw * 100 : raw
  if (pct < 0 || pct > 100) return null
  return round2(pct)
}

export interface StanfordHelmAdapterOptions {
  readonly capabilitiesUrl?: string
  readonly liteUrl?: string
  readonly capabilitiesTablesOverride?: readonly HelmCoreTable[]
  readonly liteTablesOverride?: readonly HelmCoreTable[]
}

export const createStanfordHelmAdapter = (options: StanfordHelmAdapterOptions = {}): SyncAdapter => {
  const capUrl = options.capabilitiesUrl ?? HELM_CAPABILITIES_URL
  const liteUrl = options.liteUrl ?? HELM_LITE_URL

  return {
    id: 'stanford-helm',
    providerId: 'stanford-helm',
    description:
      'Stanford CRFM HELM (Capabilities v1.12.0 & Lite v1.13.0): zero-auth audited multi-benchmark scores across frontier closed and open models',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const modelReleaseById = new Map<string, string>()
      for (const row of [
        ...loadCanonicalTable(ctx.rootDir, 'models'),
        ...loadCanonicalTable(ctx.rootDir, 'models_tier2')
      ]) {
        if (typeof row.id === 'string' && typeof row.release_date === 'string') {
          modelReleaseById.set(row.id, row.release_date)
        }
      }

      let capTables: readonly HelmCoreTable[]
      let liteTables: readonly HelmCoreTable[]
      let capCapturedAt = '2026-12-25T00:00:00Z'
      let liteCapturedAt = '2026-12-25T00:00:00Z'
      let capSha = 'c'.repeat(64)
      let liteSha = 'd'.repeat(64)

      if (options.capabilitiesTablesOverride && options.liteTablesOverride) {
        capTables = options.capabilitiesTablesOverride
        liteTables = options.liteTablesOverride
      } else {
        const [capRes, liteRes] = await Promise.all([
          ctx.http.fetch({
            providerId: 'stanford-helm',
            url: capUrl,
            slug: 'helm-capabilities-v1-12-0',
            extension: 'json',
            signal: ctx.signal
          }),
          ctx.http.fetch({
            providerId: 'stanford-helm',
            url: liteUrl,
            slug: 'helm-lite-v1-13-0',
            extension: 'json',
            signal: ctx.signal
          })
        ])
        capCapturedAt = capRes.fetchedAt
        liteCapturedAt = liteRes.fetchedAt
        capSha = capRes.sha256
        liteSha = liteRes.sha256
        capTables = capRes.json<HelmCoreTable[]>()
        liteTables = liteRes.json<HelmCoreTable[]>()
      }

      const capDate = capCapturedAt.slice(0, 10)
      const liteDate = liteCapturedAt.slice(0, 10)
      const capSourceId = `src-stanford-helm-capabilities-v1-12-0-${capDate}`
      const liteSourceId = `src-stanford-helm-lite-v1-13-0-${liteDate}`

      const sources: PrimarySource[] = [
        {
          source_id: capSourceId,
          source_kind: 'dataset',
          title: `Stanford CRFM HELM Capabilities v1.12.0 Core Scenarios (${capDate})`,
          authors_or_org: 'Stanford CRFM (HELM)',
          published_at: capDate,
          captured_at: capCapturedAt,
          canonical_url: capUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'metadata_only',
          content_sha256: capSha,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: liteSourceId,
          source_kind: 'dataset',
          title: `Stanford CRFM HELM Lite v1.13.0 Core Scenarios (${liteDate})`,
          authors_or_org: 'Stanford CRFM (HELM)',
          published_at: liteDate,
          captured_at: liteCapturedAt,
          canonical_url: liteUrl,
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'metadata_only',
          content_sha256: liteSha,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const evals: EvalObservation[] = []
      const aliases: EntityAlias[] = []
      const seenEvalIds = new Set<string>()
      const seenAliasKeys = new Set<string>()

      // Dedupe against identical Stanford HELM suite observations already ingested via EvalEval EEE
      // (preserving distinct helm-mmlu 57-subject vs helm-lite 5-subject MMLU and genuinely distinct
      // extended-thinking runs whose score is not already captured in EEE).
      const eeeExistingHelmScores = new Map<string, number[]>()
      for (const existing of loadCanonicalTable(ctx.rootDir, 'evals')) {
        const oid = String(existing.obs_id ?? '')
        const mid = String(existing.model_id ?? '')
        const bid = String(existing.benchmark_id ?? '')
        const sc = typeof existing.score === 'number' ? existing.score : null
        if (!mid || !bid) continue
        const suitePrefix = oid.startsWith('obs-eee-helm-capabilities-')
          ? 'cap'
          : oid.startsWith('obs-eee-helm-lite-')
            ? 'lite'
            : null
        if (!suitePrefix) continue
        const key = `${suitePrefix}|${mid}|${bid}`
        const list = eeeExistingHelmScores.get(key)
        if (list) {
          if (sc !== null) list.push(sc)
        } else {
          eeeExistingHelmScores.set(key, sc !== null ? [sc] : [])
        }
      }

      const processSuite = (params: {
        readonly suiteKey: 'cap' | 'lite'
        readonly table: HelmCoreTable | undefined
        readonly colMaps: readonly HelmColumnMapping[]
        readonly sourceId: string
        readonly version: string
        readonly observedDate: string
      }): void => {
        const headers = (params.table?.header ?? []).map((h) => String(h.value ?? '').trim())
        const rows = params.table?.rows ?? []
        const colIdxPairs = params.colMaps
          .map((cm) => ({
            cm,
            idx: headers.findIndex((h) => h.toLowerCase().startsWith(cm.headerPrefix.toLowerCase()))
          }))
          .filter((p) => p.idx >= 0)

        for (const row of rows) {
          ctx.prisma.recordIdentified(1)
          const rawLabel = String(row[0]?.value ?? '').trim()
          if (rawLabel.length === 0) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('missing_model_identifier', 1)
            continue
          }
          const mapped = HELM_MODEL_MAP[rawLabel]
          if (!mapped || !modelReleaseById.has(mapped.modelId)) {
            ctx.prisma.recordScreened(1)
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const releaseDate = modelReleaseById.get(mapped.modelId) ?? '2020-01-01'
          const obsDate = params.observedDate.localeCompare(releaseDate) < 0 ? releaseDate : params.observedDate
          const suffix = mapped.thinking ? '-ttc' : ''
          const isSeparateExtendedThinking = rawLabel.toLowerCase().includes('extended thinking')

          let emitted = 0
          for (const { cm, idx } of colIdxPairs) {
            const score = parseHelmScorePct(row[idx]?.value)
            if (score === null) continue
            const eeeScores = eeeExistingHelmScores.get(`${params.suiteKey}|${mapped.modelId}|${cm.benchmarkId}`)
            if (eeeScores !== undefined) {
              if (!isSeparateExtendedThinking || eeeScores.some((es) => Math.abs(es - score) <= 0.15)) {
                continue
              }
            }
            const obsId = sanitizeSlug(
              `eval-helm-${params.suiteKey}-${mapped.modelId.replace('/', '-')}-${cm.benchmarkId.replace('bench/', '')}${suffix}`,
              120
            )
            if (seenEvalIds.has(obsId)) continue
            seenEvalIds.add(obsId)
            evals.push({
              obs_id: obsId,
              model_id: mapped.modelId,
              benchmark_id: cm.benchmarkId,
              benchmark_version: cm.benchmarkVersionOverride ?? params.version,
              score,
              ci_low: null,
              ci_high: null,
              harness_name: `crfm-helm-${params.suiteKey}`,
              harness_version: params.version,
              elicitation_mode: mapped.thinking ? 'ttc_high' : cm.elicitationMode,
              reasoning_effort: mapped.thinking ? 'high' : 'none',
              inference_cost_usd_per_task: null,
              inference_cost_usd_total: null,
              inference_tokens_per_task: null,
              source_type: 'independent',
              observed_at: obsDate,
              source_id: params.sourceId
            })
            emitted += 1
          }

          ctx.prisma.recordScreened(1)
          if (emitted > 0) {
            ctx.prisma.recordIncluded(1)
            const aKey = rawLabel.toLowerCase()
            if (!seenAliasKeys.has(aKey)) {
              seenAliasKeys.add(aKey)
              aliases.push({
                canonical_id: mapped.modelId,
                entity_type: 'model',
                provider_id: 'stanford-helm',
                external_id: rawLabel
              })
            }
          } else {
            ctx.prisma.recordExcluded('duplicate_or_empty_metric', 1)
          }
        }
      }

      processSuite({
        suiteKey: 'cap',
        table: capTables[0],
        colMaps: CAPABILITIES_COLS,
        sourceId: capSourceId,
        version: 'helm-capabilities-v1.12.0',
        observedDate: capDate
      })
      processSuite({
        suiteKey: 'lite',
        table: liteTables[0],
        colMaps: LITE_COLS,
        sourceId: liteSourceId,
        version: 'helm-lite-v1.13.0',
        observedDate: liteDate
      })

      evals.sort((a, b) => a.obs_id.localeCompare(b.obs_id))
      aliases.sort((a, b) => a.external_id.localeCompare(b.external_id))

      return {
        databasesQueried: ['stanford-helm'],
        searchQueryExact: `GET ${capUrl} + ${liteUrl} | exact HELM_MODEL_MAP canonical join (GPQA mapped strictly to bench/gpqa-main)`,
        tables: {
          sources,
          ...(aliases.length > 0 ? { aliases } : {}),
          ...(evals.length > 0 ? { evals } : {})
        }
      }
    }
  }
}

export const stanfordHelmAdapter: SyncAdapter = createStanfordHelmAdapter()
