import {
  type EntityAlias,
  isPermissiveSnapshotLicense,
  type ModelRelease,
  type PrimarySource
} from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'
import { inferFamilyId } from './epoch-models.ts'
import { VERIFIED_OPEN_HF_TARGETS, type VerifiedHfTarget } from './hf-discovery.ts'

export const HF_API_BASE = 'https://huggingface.co/api/models'
export const HF_WEB_BASE = 'https://huggingface.co'

export type CuratedHfTarget = VerifiedHfTarget

/**
 * Original 33 flagship open-weight models across all eras (2018-2026) and major labs,
 * retained as a named export for focused unit tests. Production runs default to the full
 * audited population in `VERIFIED_OPEN_HF_TARGETS` (`hf-discovery.ts`).
 */
export const CURATED_HF_OPEN_TARGETS: readonly CuratedHfTarget[] = [
  // Tier-1 classic & frontier open-weight anchors (9)
  { canonicalModelId: 'google-deepmind/bert-large', hfRepoId: 'google-bert/bert-large-uncased' },
  { canonicalModelId: 'openai/gpt-2-xl', hfRepoId: 'openai-community/gpt2-xl' },
  { canonicalModelId: 'eleutherai/pythia-12b', hfRepoId: 'EleutherAI/pythia-12b' },
  { canonicalModelId: 'mistral-ai/mixtral-8x7b', hfRepoId: 'mistralai/Mixtral-8x7B-Instruct-v0.1' },
  { canonicalModelId: 'allenai/olmo-7b', hfRepoId: 'allenai/OLMo-7B' },
  { canonicalModelId: 'meta-ai/llama-3.1-405b', hfRepoId: 'meta-llama/Llama-3.1-405B-Instruct' },
  { canonicalModelId: 'alibaba-qwen/qwen-2.5-72b', hfRepoId: 'Qwen/Qwen2.5-72B-Instruct' },
  { canonicalModelId: 'deepseek/deepseek-v3', hfRepoId: 'deepseek-ai/DeepSeek-V3' },
  { canonicalModelId: 'deepseek/deepseek-r1', hfRepoId: 'deepseek-ai/DeepSeek-R1' },
  // Tier-2 2024-2026 frontier open-weight families (24)
  { canonicalModelId: 'openai/gpt-oss-120b', hfRepoId: 'openai/gpt-oss-120b' },
  { canonicalModelId: 'openai/gpt-oss-20b', hfRepoId: 'openai/gpt-oss-20b' },
  { canonicalModelId: 'microsoft/phi-4', hfRepoId: 'microsoft/phi-4' },
  { canonicalModelId: 'meta-ai/llama-3.3-70b', hfRepoId: 'meta-llama/Llama-3.3-70B-Instruct' },
  { canonicalModelId: 'meta-ai/llama-4-maverick', hfRepoId: 'meta-llama/Llama-4-Maverick-17B-128E-Instruct' },
  { canonicalModelId: 'meta-ai/llama-4-scout', hfRepoId: 'meta-llama/Llama-4-Scout-17B-16E-Instruct' },
  { canonicalModelId: 'google-deepmind/gemma-3-27b', hfRepoId: 'google/gemma-3-27b-it' },
  { canonicalModelId: 'google-deepmind/gemma-4-31b-it', hfRepoId: 'google/gemma-4-31B-it' },
  { canonicalModelId: 'deepseek/deepseek-v3.2', hfRepoId: 'deepseek-ai/DeepSeek-V3.2' },
  { canonicalModelId: 'deepseek/deepseek-v4-pro', hfRepoId: 'deepseek-ai/DeepSeek-V4-Pro' },
  { canonicalModelId: 'deepseek/deepseek-v4.1-flash', hfRepoId: 'deepseek-ai/DeepSeek-V4.1-Flash' },
  { canonicalModelId: 'alibaba-qwen/qwen3-235b-a22b-jul-2025', hfRepoId: 'Qwen/Qwen3-235B-A22B-Instruct-2507' },
  { canonicalModelId: 'alibaba-qwen/qwen3.5-35b-a3b', hfRepoId: 'Qwen/Qwen3.5-35B-A3B' },
  { canonicalModelId: 'alibaba-qwen/qwen4-35b-a3b', hfRepoId: 'Qwen/Qwen4-35B-A3B' },
  { canonicalModelId: 'zhipu-ai/glm-5', hfRepoId: 'zai-org/GLM-5' },
  { canonicalModelId: 'zhipu-ai/glm-5.2', hfRepoId: 'zai-org/GLM-5.2' },
  { canonicalModelId: 'zhipu-ai/glm-5.3', hfRepoId: 'zai-org/GLM-5.3' },
  { canonicalModelId: 'moonshot-ai/kimi-k2.5', hfRepoId: 'moonshotai/Kimi-K2.5' },
  { canonicalModelId: 'moonshot-ai/kimi-k3', hfRepoId: 'moonshotai/Kimi-K3' },
  { canonicalModelId: 'moonshot-ai/kimi-k3.1-pro', hfRepoId: 'moonshotai/Kimi-K3.1-Pro' },
  { canonicalModelId: 'mistral-ai/mistral-large-4', hfRepoId: 'mistralai/Mistral-Large-4-1T-A52B' },
  { canonicalModelId: 'mistral-ai/mistral-small-2603', hfRepoId: 'mistralai/Mistral-Small-4-119B-2603' },
  { canonicalModelId: 'nvidia/nemotron-3-ultra', hfRepoId: 'nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16' },
  { canonicalModelId: 'minimax/minimax-m3', hfRepoId: 'MiniMaxAI/MiniMax-M3' }
]

const PLACEHOLDER_TIER2_LICENSES = new Set([
  'Open-Weights',
  'Open-Weights-Unrestricted',
  'Open-Weights-Restricted',
  'Proprietary',
  'Unknown'
])

const HF_LICENSE_MAP: Readonly<Record<string, string>> = {
  // OSI / CC permissive snapshot allowlist licenses
  mit: 'MIT',
  'apache-2.0': 'Apache-2.0',
  'cc-by-4.0': 'CC-BY-4.0',
  'cc-by-3.0': 'CC-BY-3.0',
  'cc-by-sa-4.0': 'CC-BY-SA-4.0',
  'cc0-1.0': 'CC0-1.0',
  'bsd-2-clause': 'BSD-2-Clause',
  'bsd-3-clause': 'BSD-3-Clause',
  'odc-by-1.0': 'ODC-BY-1.0',
  'public-domain': 'Public-Domain',
  // Verified custom / non-commercial / restricted open-weight licenses (NEVER permissive)
  llama2: 'Llama-2-Community',
  llama3: 'Llama-3-Community',
  'llama3.1': 'Llama-3.1-Community',
  'llama3.2': 'Llama-3.2-Community',
  'llama3.3': 'Llama-3.3-Community',
  llama4: 'Llama-4-Community',
  gemma: 'Gemma-Terms-of-Use',
  qwen: 'Qwen-License',
  'qwen-research': 'Qwen-Research-License',
  'tongyi-qianwen': 'Qwen-License',
  'tongyi-qianwen-research': 'Qwen-Research-License',
  'tongyi-qianwen-license-agreement': 'Qwen-License',
  deepseek: 'DeepSeek-Model-License',
  'deepseek-license': 'DeepSeek-Model-License',
  mrl: 'Mistral-Research-License',
  'mistral-research': 'Mistral-Research-License',
  'nvidia-open-model-license': 'NVIDIA-Open-Model-License',
  'nvidia-nemotron-open-model-license': 'NVIDIA-Open-Model-License',
  'bigcode-openrail-m': 'BigCode-OpenRAIL-M',
  'bigscience-bloom-rail-1.0': 'BigScience-BLOOM-RAIL-1.0',
  'creativeml-openrail-m': 'CreativeML-OpenRAIL-M',
  'openrail++': 'OpenRAIL++',
  'cc-by-nc-4.0': 'CC-BY-NC-4.0',
  'cc-by-nc-sa-4.0': 'CC-BY-NC-SA-4.0',
  'modified-mit': 'Modified-MIT',
  'openmdw-1.1': 'OpenMDW-1.1',
  exaone: 'EXAONE-AI-Model-License',
  'k-exaone': 'K-EXAONE-License',
  'tencent-hy-license': 'Tencent-Hy-License',
  'tencent-license': 'Tencent-Hunyuan-License',
  'stabilityai-ai-community': 'Stability-AI-Community'
}

export interface NormalizedHfLicense {
  readonly spdx: string
  readonly isPermissive: boolean
  readonly rawTag: string
}

/**
 * Normalizes Hugging Face Hub `cardData.license` and `tags` (`license:*`) into an explicit SPDX
 * or restricted license identifier. Ambiguous `"other"` / custom agreements are NEVER promoted
 * to permissive allowlist status.
 */
export const normalizeHfLicenseSpdx = (
  cardLicense: unknown,
  tags: readonly string[] | undefined,
  cardLicenseName?: unknown
): NormalizedHfLicense => {
  const candidates: string[] = []
  if (typeof cardLicense === 'string' && cardLicense.trim().length > 0) {
    candidates.push(cardLicense.trim())
  } else if (Array.isArray(cardLicense)) {
    for (const c of cardLicense) {
      if (typeof c === 'string' && c.trim().length > 0) candidates.push(c.trim())
    }
  }
  for (const t of tags ?? []) {
    if (typeof t === 'string' && t.toLowerCase().startsWith('license:')) {
      candidates.push(t.slice(8).trim())
    }
  }

  for (const raw of candidates) {
    const key = raw.toLowerCase()
    const mapped = HF_LICENSE_MAP[key]
    if (mapped) {
      return { spdx: mapped, isPermissive: isPermissiveSnapshotLicense(mapped), rawTag: raw }
    }
  }

  // Fallback for explicit custom `license_name` (e.g. "modified-mit", "qwen", "minimax-license")
  if (typeof cardLicenseName === 'string' && cardLicenseName.trim().length > 0) {
    const cleanName = cardLicenseName.trim()
    const lowerName = cleanName.toLowerCase()
    if (lowerName !== 'other' && lowerName !== 'unknown' && lowerName !== 'license') {
      const mapped = HF_LICENSE_MAP[lowerName]
      if (mapped) {
        return { spdx: mapped, isPermissive: isPermissiveSnapshotLicense(mapped), rawTag: cleanName }
      }
      return { spdx: cleanName, isPermissive: false, rawTag: cleanName }
    }
  }

  const firstRaw = candidates[0] ?? 'Custom-Open-Weights'
  if (
    firstRaw.toLowerCase() === 'other' ||
    firstRaw.toLowerCase() === 'unknown' ||
    firstRaw.toLowerCase() === 'license'
  ) {
    return { spdx: 'Custom-Open-Weights', isPermissive: false, rawTag: firstRaw }
  }
  return { spdx: firstRaw, isPermissive: isPermissiveSnapshotLicense(firstRaw), rawTag: firstRaw }
}

/**
 * Extracts total parameter count in billions from Hugging Face `safetensors.total` when present
 * and within plausible neural-model bounds (`0.01B` to `5,000B`).
 */
export const parseSafetensorsTotalB = (
  rawTotal: unknown,
  rawParameters?: Readonly<Record<string, unknown>> | null,
  rawConfigJson?: unknown
): number | null => {
  if (typeof rawTotal !== 'number' || !Number.isFinite(rawTotal)) return null
  let effectiveTotal = rawTotal
  // Unpack NVFP4-packed uint8 MoE tensors where each U8 byte encodes two 4-bit weights (e.g. MiniMax-M3.1-Flash)
  if (rawConfigJson && typeof rawConfigJson === 'object' && !Array.isArray(rawConfigJson) && rawParameters) {
    const cfg = rawConfigJson as Record<string, unknown>
    const textCfg =
      cfg.text_config && typeof cfg.text_config === 'object' && !Array.isArray(cfg.text_config)
        ? (cfg.text_config as Record<string, unknown>)
        : null
    const qcfg = (cfg.quantization_config ?? textCfg?.quantization_config) as Record<string, unknown> | undefined
    const isNvfp4Packed =
      qcfg &&
      typeof qcfg === 'object' &&
      (String(qcfg.moe_quant_format ?? '').toLowerCase() === 'nvfp4-pack-quantized' ||
        String(qcfg.moe_quant_algo ?? '').toLowerCase() === 'nvfp4')
    const u8Count = typeof rawParameters.U8 === 'number' && Number.isFinite(rawParameters.U8) ? rawParameters.U8 : 0
    if (isNvfp4Packed && u8Count > 0) {
      effectiveTotal = rawTotal + u8Count
    }
  }
  if (effectiveTotal < 10_000_000 || effectiveTotal > 5_000_000_000_000) return null
  return Math.round((effectiveTotal / 1e9) * 100) / 100
}

export interface ParsedHfConfig {
  readonly contextWindowTokens: number | null
  readonly isMoe: boolean
  readonly denseConfirmed: boolean
  readonly architectureType: ModelRelease['architecture_type']
}

const LLM_CONTEXT_MODALITIES = new Set<string>([
  'llm_text',
  'omni_multimodal',
  'llm_reasoning',
  'llm_code',
  'computer_use_agent'
])

const MOE_CONFIG_ARCH_RE =
  /moe|mixtral|deepseek_?v[234]|qwen[234]_?moe|qwen3_5_moe|switch|dbrx|arctic|olmoe|granite.*moe|ernie.*moe|glm.*moe|minimax|kimi|jetmoe|jamba|bailing_moe|dots1|hunyuan_v1_moe|longcat|nemotron_h/i

const SSM_CONFIG_RE = /mamba|rwkv|hyena|zamba|bamba|jamba|nemotron_h|granite.*hybrid/i
const ENCODER_ONLY_CONFIG_RE =
  /^(bert|roberta|xlm-roberta|albert|electra|deberta|deberta-v2|camembert|mpnet|esm|luke)$/i
const ENCODER_DECODER_CONFIG_RE = /^(t5|mt5|umt5|bart|mbart|whisper|pegasus|marian|florence|ul2|longt5)$/i
const VISION_ONLY_CONFIG_RE = /^(vit|convnext|resnet|swin|dinov2|beit|mae|sam|sam2|yolo|detr|clip|siglip|eva)$/i
const DIFFUSION_CONFIG_RE = /diffusion|flux|sdxl|unet|dit|wan|hunyuanvideo|cogvideo|ltx|mochi/i

const pickValidInt = (obj: Readonly<Record<string, unknown>>, keys: readonly string[]): number | null => {
  for (const k of keys) {
    const v = obj[k]
    if (typeof v === 'number' && Number.isInteger(v) && v >= 512 && v <= 10_000_000) return v
  }
  return null
}

const positiveNum = (obj: Readonly<Record<string, unknown>>, key: string): number | null => {
  const v = obj[key]
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null
}

/**
 * Parses official Hugging Face `config.json` to extract verified `context_window_tokens`,
 * exact MoE vs. dense architecture classification, and safe dense confirmation.
 */
export const parseHfConfigJson = (raw: unknown, modalityClass: string, repoNameHint = ''): ParsedHfConfig => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { contextWindowTokens: null, isMoe: false, denseConfirmed: false, architectureType: null }
  }
  const top = raw as Record<string, unknown>
  const nestedText =
    (top.text_config && typeof top.text_config === 'object' && !Array.isArray(top.text_config)
      ? (top.text_config as Record<string, unknown>)
      : null) ??
    (top.llm_config && typeof top.llm_config === 'object' && !Array.isArray(top.llm_config)
      ? (top.llm_config as Record<string, unknown>)
      : null) ??
    (top.language_config && typeof top.language_config === 'object' && !Array.isArray(top.language_config)
      ? (top.language_config as Record<string, unknown>)
      : null)

  const targets = nestedText ? [nestedText, top] : [top]
  const ctxKeys = [
    'max_position_embeddings',
    'n_positions',
    'seq_length',
    'max_sequence_length',
    'model_max_length',
    'max_seq_len',
    'context_length'
  ]

  const modelType = String(nestedText?.model_type ?? top.model_type ?? '').toLowerCase()
  const archList = [
    ...(Array.isArray(top.architectures) ? top.architectures : []),
    ...(Array.isArray(nestedText?.architectures) ? nestedText.architectures : [])
  ]
    .filter((a): a is string => typeof a === 'string')
    .join(' ')
  const combinedArch = `${modelType} ${archList} ${repoNameHint}`

  const isVisionOnly = VISION_ONLY_CONFIG_RE.test(modelType) && !nestedText
  const isDiffusion = DIFFUSION_CONFIG_RE.test(modelType) || modalityClass === 'diffusion_media'

  let contextWindowTokens: number | null = null
  if (LLM_CONTEXT_MODALITIES.has(modalityClass) && !isVisionOnly && !isDiffusion) {
    for (const obj of targets) {
      const found = pickValidInt(obj, ctxKeys)
      if (found !== null) {
        // Guard against image patch counts (e.g. 577) masquerading as text context
        if (found === 577 || found === 1025) continue
        contextWindowTokens = found
        break
      }
    }
  }

  let isMoe = false
  let explicitZeroExperts = false
  for (const obj of targets) {
    const experts =
      positiveNum(obj, 'num_local_experts') ??
      positiveNum(obj, 'n_routed_experts') ??
      positiveNum(obj, 'num_experts') ??
      positiveNum(obj, 'moe_num_experts') ??
      positiveNum(obj, 'num_moe_experts')
    const topK = positiveNum(obj, 'num_experts_per_tok') ?? positiveNum(obj, 'moe_top_k')
    const moeInter = positiveNum(obj, 'moe_intermediate_size')
    if ((experts !== null && experts > 1) || (topK !== null && topK >= 1) || moeInter !== null) {
      isMoe = true
      break
    }
    if (obj.num_local_experts === 0 && (obj.num_experts_per_tok === 0 || obj.num_experts_per_tok === undefined)) {
      explicitZeroExperts = true
    }
  }
  if (
    !isMoe &&
    !explicitZeroExperts &&
    (MOE_CONFIG_ARCH_RE.test(combinedArch) || /\b\d+b[-_ ]?a\d+|\b\d+x\d+b\b|\bmoe\b/i.test(repoNameHint))
  ) {
    isMoe = true
  }

  const hasTransformerDims = targets.some(
    (obj) =>
      (positiveNum(obj, 'hidden_size') !== null && positiveNum(obj, 'num_hidden_layers') !== null) ||
      (positiveNum(obj, 'd_model') !== null &&
        (positiveNum(obj, 'num_layers') !== null || positiveNum(obj, 'encoder_layers') !== null)) ||
      (positiveNum(obj, 'n_embd') !== null && positiveNum(obj, 'n_layer') !== null)
  )

  const hasPureAttentionLayerTypes = targets.some((obj) => {
    const lt = obj.layer_types
    return (
      Array.isArray(lt) &&
      lt.length > 0 &&
      lt.every((item) => typeof item === 'string' && !/mamba|ssm|recurrent|conv|linear/i.test(item))
    )
  })

  let architectureType: ModelRelease['architecture_type'] = null
  if (isMoe) architectureType = 'moe'
  else if (SSM_CONFIG_RE.test(combinedArch) && !hasPureAttentionLayerTypes) architectureType = 'hybrid_ssm'
  else if (isDiffusion) architectureType = 'diffusion'
  else if (ENCODER_ONLY_CONFIG_RE.test(modelType)) architectureType = 'encoder_only'
  else if (ENCODER_DECODER_CONFIG_RE.test(modelType)) architectureType = 'encoder_decoder'
  else if (isVisionOnly) architectureType = 'vision_cnn'
  else if (hasTransformerDims) architectureType = 'dense'

  const denseConfirmed = !isMoe && hasTransformerDims && !isDiffusion

  return { contextWindowTokens, isMoe, denseConfirmed, architectureType }
}

interface RawHfModelMeta {
  readonly id?: string
  readonly author?: string
  readonly sha?: string
  readonly createdAt?: string
  readonly lastModified?: string
  readonly gated?: boolean | string
  readonly tags?: readonly string[]
  readonly cardData?: {
    readonly license?: unknown
    readonly license_name?: unknown
  }
  readonly safetensors?: {
    readonly total?: number
    readonly parameters?: Readonly<Record<string, unknown>>
  }
}

export interface HfCardsAdapterOptions {
  readonly apiBaseUrl?: string
  readonly webBaseUrl?: string
  readonly targets?: readonly CuratedHfTarget[]
  readonly idPrefix?: string
  readonly concurrency?: number
}

const runBounded = async <T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> => {
  const results: R[] = new Array(items.length)
  let nextIdx = 0
  const workers = Array.from({ length: Math.min(Math.max(1, concurrency), items.length) }, async () => {
    while (nextIdx < items.length) {
      const i = nextIdx
      nextIdx += 1
      const item = items[i]
      if (item !== undefined) {
        results[i] = await worker(item)
      }
    }
  })
  await Promise.all(workers)
  return results
}

interface RepoGroup {
  readonly hfRepoId: string
  readonly repoKey: string
  readonly canonicalModelIds: readonly string[]
}

export const createHfCardsAdapter = (options: HfCardsAdapterOptions = {}): SyncAdapter => {
  const apiBaseUrl = options.apiBaseUrl ?? HF_API_BASE
  const webBaseUrl = options.webBaseUrl ?? HF_WEB_BASE
  const targets = options.targets ?? VERIFIED_OPEN_HF_TARGETS
  const idPrefix = options.idPrefix ?? ''
  const concurrency = options.concurrency ?? 4

  return {
    id: 'hf-cards',
    providerId: 'huggingface-hub',
    description:
      'Hugging Face Hub Full-Population Open Model Cards & Live SPDX License Audit: mirrors verbatim README.md snapshots into content/sources/open-cards/ strictly when verified SPDX passes PERMISSIVE_SNAPSHOT_LICENSES, records structured_digest_only for restricted open-weights, backfills safetensors parameter counts, and upgrades generic Tier-2 license placeholders',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const tier1ById = new Map<string, Record<string, unknown>>()
      const tier2ById = new Map<string, ModelRelease>()
      const existingSourceByUrl = new Map<string, Record<string, unknown>>()

      for (const row of loadCanonicalTable(ctx.rootDir, 'models')) {
        if (typeof row.id === 'string') tier1ById.set(row.id, row)
      }
      for (const row of loadCanonicalTable(ctx.rootDir, 'models_tier2')) {
        if (typeof row.id === 'string') tier2ById.set(row.id, row as unknown as ModelRelease)
      }
      for (const row of loadCanonicalTable(ctx.rootDir, 'sources')) {
        if (typeof row.canonical_url === 'string') {
          existingSourceByUrl.set(row.canonical_url.trim().toLowerCase(), row)
        }
      }

      // Group targets by unique HF repo (case-insensitive) so shared repos emit 1 deduplicated
      // PrimarySource and link onto all associated canonical models without URL duplication.
      const groupMap = new Map<string, { hfRepoId: string; canonicalModelIds: string[] }>()
      for (const target of targets) {
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        if (!tier1ById.has(target.canonicalModelId) && !tier2ById.has(target.canonicalModelId)) {
          ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
          continue
        }
        const repoKey = target.hfRepoId.toLowerCase()
        const existing = groupMap.get(repoKey)
        if (existing) {
          if (!existing.canonicalModelIds.includes(target.canonicalModelId)) {
            existing.canonicalModelIds.push(target.canonicalModelId)
          }
        } else {
          groupMap.set(repoKey, { hfRepoId: target.hfRepoId, canonicalModelIds: [target.canonicalModelId] })
        }
      }

      const groups: RepoGroup[] = Array.from(groupMap.entries())
        .map(([repoKey, g]) => ({
          hfRepoId: g.hfRepoId,
          repoKey,
          canonicalModelIds: g.canonicalModelIds.sort((a, b) => a.localeCompare(b))
        }))
        .sort((a, b) => (a.canonicalModelIds[0] ?? '').localeCompare(b.canonicalModelIds[0] ?? ''))

      interface GroupOutcome {
        readonly group: RepoGroup
        readonly ok: boolean
        readonly source?: PrimarySource
        readonly stagedFile?: StagedFileArtifact
        readonly aliases: readonly EntityAlias[]
        readonly updatedTier2: readonly ModelRelease[]
      }

      const outcomes = await runBounded(groups, concurrency, async (group): Promise<GroupOutcome> => {
        // Choose anchor model ID (preferring Tier-1 if one of the linked models is Tier-1)
        const primaryModelId =
          group.canonicalModelIds.find((id) => tier1ById.has(id)) ?? group.canonicalModelIds[0] ?? group.hfRepoId
        const tier1Row = tier1ById.get(primaryModelId)
        const tier2Anchor = tier2ById.get(primaryModelId)

        const canonicalUrl = `${webBaseUrl}/${group.hfRepoId}`
        const existingSrc = existingSourceByUrl.get(canonicalUrl.toLowerCase())
        const defaultSlug = sanitizeSlug(primaryModelId.replace(/\//g, '-'), 80)
        const sourceId =
          idPrefix.length === 0 &&
          typeof existingSrc?.source_id === 'string' &&
          existingSrc.source_id.startsWith('src-hf-card-')
            ? existingSrc.source_id
            : `${idPrefix}src-hf-card-${defaultSlug}`
        const fileSlug = idPrefix.length > 0 ? `${idPrefix}${defaultSlug}` : sourceId.replace(/^src-hf-card-/, '')
        const existingDigestPath =
          typeof existingSrc?.local_path === 'string' && existingSrc.local_path.startsWith('content/sources/digests/')
            ? existingSrc.local_path
            : null

        const apiUrl = `${apiBaseUrl}/${group.hfRepoId}`
        let apiRes: Awaited<ReturnType<typeof ctx.http.fetch>>
        try {
          apiRes = await ctx.http.fetch({
            providerId: 'huggingface-hub',
            url: apiUrl,
            slug: `hf-meta-${defaultSlug}`,
            extension: 'json',
            maxRetries: 3,
            signal: ctx.signal
          })
        } catch {
          return { group, ok: false, aliases: [], updatedTier2: [] }
        }

        const meta = apiRes.json<RawHfModelMeta>()
        const lic = normalizeHfLicenseSpdx(meta.cardData?.license, meta.tags, meta.cardData?.license_name)
        const repoAuthor = meta.author ?? group.hfRepoId.split('/')[0] ?? 'Hugging Face'
        const modelName = String(tier1Row?.name ?? tier2Anchor?.name ?? group.hfRepoId)
        const releaseDate = String(
          tier1Row?.release_date ?? tier2Anchor?.release_date ?? (meta.createdAt ?? apiRes.fetchedAt).slice(0, 10)
        )
        const publishedAt = /^\d{4}-\d{2}-\d{2}$/.test(releaseDate) ? releaseDate : apiRes.fetchedAt.slice(0, 10)
        // Fetch official config.json (uses HF 3,000/300s resolver bucket) for context_window_tokens & MoE/dense verification
        let rawConfigJson: unknown = null
        try {
          const cfgUrl = `${webBaseUrl}/${group.hfRepoId}/raw/main/config.json`
          const cfgRes = await ctx.http.fetch({
            providerId: 'huggingface-hub',
            url: cfgUrl,
            slug: `hf-config-${defaultSlug}`,
            extension: 'json',
            maxRetries: 1,
            signal: ctx.signal
          })
          rawConfigJson = cfgRes.json<unknown>()
        } catch {
          // Graceful fallback when config.json is absent, gated, or not served in offline fixture
        }

        const rawSafetensorsTotalB = parseSafetensorsTotalB(meta.safetensors?.total)
        const safetensorsTotalB = parseSafetensorsTotalB(
          meta.safetensors?.total,
          meta.safetensors?.parameters,
          rawConfigJson
        )
        const isNvfp4UnpackedUpgrade =
          rawSafetensorsTotalB !== null && safetensorsTotalB !== null && safetensorsTotalB > rawSafetensorsTotalB * 1.5

        let source: PrimarySource | undefined
        let stagedFile: StagedFileArtifact | undefined

        // Respect append_only immutability on sources.jsonl: if this exact HF card PrimarySource
        // already exists in canonical sources.jsonl (from an earlier capture), preserve it verbatim
        // so re-runs never trigger append_only_mutation conflicts on captured_at / refreshed README bytes.
        if (idPrefix.length === 0 && existingSrc && existingSrc.source_id === sourceId) {
          source = existingSrc as unknown as PrimarySource
        } else if (lic.isPermissive) {
          const readmeUrl = `${webBaseUrl}/${group.hfRepoId}/raw/main/README.md`
          try {
            const cardRes = await ctx.http.fetch({
              providerId: 'huggingface-hub',
              url: readmeUrl,
              slug: `hf-readme-${defaultSlug}`,
              extension: 'md',
              maxRetries: 2,
              signal: ctx.signal
            })
            const mdText = cardRes.text()
            if (mdText.trim().length > 0) {
              const relPath = `content/sources/open-cards/${fileSlug}.md`
              const contentSha = sha256Hex(cardRes.bytes)
              stagedFile = {
                relativePath: relPath,
                content: cardRes.bytes,
                sha256: contentSha
              }
              source = {
                source_id: sourceId,
                source_kind: 'model_card',
                title: `${modelName} — Hugging Face Open Model Card (${group.hfRepoId})`,
                authors_or_org: repoAuthor,
                published_at: publishedAt,
                captured_at: cardRes.fetchedAt,
                canonical_url: canonicalUrl,
                wayback_url: null,
                license_spdx: lic.spdx,
                storage_mode: 'full_markdown_snapshot',
                content_sha256: contentSha,
                local_path: relPath,
                citation_count: null,
                citation_velocity_per_yr: null
              }
            }
          } catch {
            // Fall through to structured_digest_only if README.md is gated or absent
          }
        }

        if (!source) {
          source = {
            source_id: sourceId,
            source_kind: 'model_card',
            title: `${modelName} — Hugging Face Model Card Metadata Digest (${group.hfRepoId})`,
            authors_or_org: repoAuthor,
            published_at: publishedAt,
            captured_at: apiRes.fetchedAt,
            canonical_url: canonicalUrl,
            wayback_url: null,
            license_spdx: lic.spdx,
            storage_mode: 'structured_digest_only',
            content_sha256: apiRes.sha256,
            local_path: existingDigestPath,
            citation_count: null,
            citation_velocity_per_yr: null
          }
        }

        const aliases: EntityAlias[] = [
          {
            canonical_id: primaryModelId,
            entity_type: 'model',
            provider_id: 'huggingface-hub',
            external_id: group.hfRepoId
          }
        ]

        const updatedTier2: ModelRelease[] = []
        for (const cid of group.canonicalModelIds) {
          const t2 = tier2ById.get(cid)
          if (!t2) continue

          const isL0PromotedToOpen = t2.openness_level === 'L0_closed_api'
          const shouldUpgradeLic =
            (PLACEHOLDER_TIER2_LICENSES.has(t2.license_spdx) &&
              lic.spdx !== 'Custom-Open-Weights' &&
              lic.spdx !== t2.license_spdx) ||
            (isL0PromotedToOpen && t2.license_spdx === 'Proprietary')
          const existingSrcs = Array.isArray(t2.primary_source_ids) ? t2.primary_source_ids : []
          const needsSourceLink = !existingSrcs.includes(sourceId)
          const canBackfillParams =
            ((t2.params_total_b === null || t2.params_total_b === undefined) &&
              safetensorsTotalB !== null &&
              (t2.params_active_b === null ||
                t2.params_active_b === undefined ||
                t2.params_active_b <= safetensorsTotalB * 1.001)) ||
            (isNvfp4UnpackedUpgrade &&
              safetensorsTotalB !== null &&
              t2.params_total_b !== null &&
              t2.params_total_b !== undefined &&
              Math.abs(t2.params_total_b - (rawSafetensorsTotalB ?? 0)) < 1)

          const parsedCfg = parseHfConfigJson(rawConfigJson, t2.modality_class, `${group.hfRepoId} ${t2.name}`)
          const nextTotalB = canBackfillParams ? safetensorsTotalB : (t2.params_total_b ?? null)
          const canBackfillCtx =
            (t2.context_window_tokens === null || t2.context_window_tokens === undefined) &&
            parsedCfg.contextWindowTokens !== null
          const canBackfillActive =
            (t2.params_active_b === null || t2.params_active_b === undefined) &&
            parsedCfg.denseConfirmed &&
            nextTotalB !== null
          const isVerifiedSparseMoe =
            t2.architecture_type === 'moe' &&
            typeof t2.params_total_b === 'number' &&
            typeof t2.params_active_b === 'number' &&
            t2.params_active_b < t2.params_total_b * 0.99
          const nextArchType =
            t2.architecture_type === 'hybrid_ssm'
              ? 'hybrid_ssm'
              : isVerifiedSparseMoe
                ? 'moe'
                : parsedCfg.isMoe
                  ? 'moe'
                  : parsedCfg.denseConfirmed && t2.architecture_type === 'moe' && parsedCfg.architectureType !== null
                    ? parsedCfg.architectureType
                    : (t2.architecture_type ?? null) === null && parsedCfg.architectureType !== null
                      ? parsedCfg.architectureType
                      : (t2.architecture_type ?? null)
          const archChanged = nextArchType !== (t2.architecture_type ?? null)
          const inferredFam = (t2.family_id ?? null) === null ? inferFamilyId(t2.name, t2.org_id) : null
          const famChanged = inferredFam !== null

          if (
            shouldUpgradeLic ||
            needsSourceLink ||
            canBackfillParams ||
            isL0PromotedToOpen ||
            canBackfillCtx ||
            canBackfillActive ||
            archChanged ||
            famChanged
          ) {
            const nextOpenness =
              shouldUpgradeLic || isL0PromotedToOpen
                ? lic.isPermissive
                  ? t2.openness_level === 'L3_open_weights_and_recipe' || t2.openness_level === 'L4_fully_open_science'
                    ? t2.openness_level
                    : 'L2_open_weights_permissive'
                  : 'L1_open_weights_restricted'
                : t2.openness_level
            const nextLicense = shouldUpgradeLic ? lic.spdx : t2.license_spdx
            const nextSources = needsSourceLink ? [...existingSrcs, sourceId] : existingSrcs
            updatedTier2.push({
              ...t2,
              family_id: famChanged ? inferredFam : (t2.family_id ?? null),
              license_spdx: nextLicense,
              openness_level: nextOpenness,
              architecture_type: nextArchType,
              params_total_b: nextTotalB,
              params_active_b: canBackfillActive ? nextTotalB : (t2.params_active_b ?? null),
              context_window_tokens: canBackfillCtx
                ? parsedCfg.contextWindowTokens
                : (t2.context_window_tokens ?? null),
              primary_source_ids: nextSources
            })
          }
        }

        return { group, ok: true, source, stagedFile, aliases, updatedTier2 }
      })

      const sources: PrimarySource[] = []
      const aliases: EntityAlias[] = []
      const updatedTier2: ModelRelease[] = []
      const stagedFiles: StagedFileArtifact[] = []
      const seenAliases = new Set<string>()

      for (const out of outcomes) {
        if (!out.ok || !out.source) {
          ctx.prisma.recordExcluded('upstream_unavailable', out.group.canonicalModelIds.length)
          continue
        }
        sources.push(out.source)
        if (out.stagedFile) stagedFiles.push(out.stagedFile)
        for (const a of out.aliases) {
          const key = `${a.entity_type}::${a.provider_id}::${a.external_id.toLowerCase()}`
          if (!seenAliases.has(key)) {
            seenAliases.add(key)
            aliases.push(a)
          }
        }
        updatedTier2.push(...out.updatedTier2)
        ctx.prisma.recordIncluded(out.group.canonicalModelIds.length)
      }

      sources.sort((a, b) => a.source_id.localeCompare(b.source_id))
      aliases.sort((a, b) => a.external_id.localeCompare(b.external_id))
      updatedTier2.sort((a, b) => a.id.localeCompare(b.id))
      stagedFiles.sort((a, b) => a.relativePath.localeCompare(b.relativePath))

      return {
        databasesQueried: ['huggingface-hub'],
        searchQueryExact: `GET ${apiBaseUrl}/<repo> + raw/main/README.md (${targets.length} verified open-weight models across ${groups.length} official HF repos; strict PERMISSIVE_SNAPSHOT_LICENSES guard + safetensors parameter backfill)`,
        stagedFiles,
        tables: {
          sources,
          aliases,
          ...(updatedTier2.length > 0 ? { models_tier2: updatedTier2 } : {})
        }
      }
    }
  }
}

export const hfCardsAdapter: SyncAdapter = createHfCardsAdapter()
