import type { EntityAlias, ModelRelease, PricingPerformancePointInput, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { inferEraId, inferFamilyId, inferParamsFromModelName, sanitizeModelSlug } from './epoch-models.ts'

export const OPENROUTER_MODELS_API_URL = 'https://openrouter.ai/api/v1/models'

export interface OpenRouterRawPricing {
  readonly prompt?: string | number | null
  readonly completion?: string | number | null
  readonly input_cache_read?: string | number | null
  readonly input_cache_write?: string | number | null
}

export interface OpenRouterRawModel {
  readonly id?: string
  readonly canonical_slug?: string | null
  readonly hugging_face_id?: string | null
  readonly is_open_weight?: boolean | null
  readonly name?: string
  readonly created?: number | null
  readonly description?: string | null
  readonly context_length?: number | null
  readonly architecture?: {
    readonly input_modalities?: readonly string[]
    readonly output_modalities?: readonly string[]
  } | null
  readonly pricing?: OpenRouterRawPricing | null
  readonly reasoning?: {
    readonly default_enabled?: boolean | null
    readonly supported_efforts?: readonly string[] | null
  } | null
}

export interface ParsedOpenRouterPricing {
  readonly isDynamicSentinel: boolean
  readonly priceInputPerMUsd: number | null
  readonly priceOutputPerMUsd: number | null
  readonly priceCachedInputPerMUsd: number | null
  readonly blended3To1Usd: number | null
}

export const OPENROUTER_PREFIX_TO_ORG: Readonly<Record<string, string>> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google-deepmind',
  qwen: 'alibaba-qwen',
  'z-ai': 'zhipu-ai',
  mistralai: 'mistral-ai',
  deepseek: 'deepseek',
  meta: 'meta-ai',
  'meta-llama': 'meta-ai',
  'x-ai': 'xai',
  moonshotai: 'moonshot-ai',
  amazon: 'amazon',
  cohere: 'cohere',
  nvidia: 'nvidia',
  microsoft: 'microsoft',
  tencent: 'tencent',
  minimax: 'minimax',
  xiaomi: 'xiaomi',
  thinkingmachines: 'thinking-machines',
  bytedance: 'bytedance',
  'bytedance-seed': 'bytedance',
  baidu: 'baidu',
  'ibm-granite': 'ibm',
  allenai: 'allenai',
  perplexity: 'perplexity',
  upstage: 'upstage',
  sakana: 'sakana-ai',
  stepfun: 'stepfun',
  inflection: 'inflection-ai',
  '01-ai': '01-ai',
  ai21: 'ai21-labs',
  huggingface: 'huggingface',
  eleutherai: 'eleutherai',
  bigcode: 'bigcode',
  apple: 'apple',
  huawei: 'huawei',
  naver: 'naver',
  baichuan: 'baichuan',
  cursor: 'cursor',
  databricks: 'databricks',
  cerebras: 'cerebras'
}

const round6 = (v: number): number => Math.round(v * 1_000_000) / 1_000_000

const parseRawTokenPrice = (raw: string | number | null | undefined): number | null => {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'string' && raw.trim().length === 0) return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

export const computeBlended3To1Usd = (inputPerM: number | null, outputPerM: number | null): number | null => {
  if (inputPerM === null || outputPerM === null) return null
  return round6((3 * inputPerM + outputPerM) / 4)
}

/**
 * Parses OpenRouter per-token USD strings into $/M tokens + 3:1 blended price.
 * Mechanically converts negative dynamic router sentinels (e.g. "-1") into
 * `{ isDynamicSentinel: true, price*: null }` per AGENTS.md §6.
 */
export const parseOpenRouterPricing = (pricing: OpenRouterRawPricing | null | undefined): ParsedOpenRouterPricing => {
  const promptTok = parseRawTokenPrice(pricing?.prompt)
  const completionTok = parseRawTokenPrice(pricing?.completion)
  const cacheReadTok = parseRawTokenPrice(pricing?.input_cache_read)

  if (
    (promptTok !== null && promptTok < 0) ||
    (completionTok !== null && completionTok < 0) ||
    (cacheReadTok !== null && cacheReadTok < 0)
  ) {
    return {
      isDynamicSentinel: true,
      priceInputPerMUsd: null,
      priceOutputPerMUsd: null,
      priceCachedInputPerMUsd: null,
      blended3To1Usd: null
    }
  }

  const priceInputPerMUsd = promptTok !== null ? round6(promptTok * 1_000_000) : null
  const priceOutputPerMUsd = completionTok !== null ? round6(completionTok * 1_000_000) : null
  const priceCachedInputPerMUsd = cacheReadTok !== null ? round6(cacheReadTok * 1_000_000) : null
  const blended3To1Usd = computeBlended3To1Usd(priceInputPerMUsd, priceOutputPerMUsd)

  return {
    isDynamicSentinel: false,
    priceInputPerMUsd,
    priceOutputPerMUsd,
    priceCachedInputPerMUsd,
    blended3To1Usd
  }
}

export const mapOpenRouterPrefixToOrg = (openRouterId: string): string => {
  const prefix = (openRouterId.split('/')[0] ?? '').trim().toLowerCase()
  return OPENROUTER_PREFIX_TO_ORG[prefix] ?? 'other-industry'
}

const normalizeCompactLeaf = (leaf: string): string => leaf.toLowerCase().replace(/[^a-z0-9]+/g, '')

const normalizeStrippedLeaf = (leaf: string): string =>
  normalizeCompactLeaf(
    leaf
      .replace(/-20\d{2}-\d{2}-\d{2}$/i, '')
      .replace(/-(instruct|chat|preview|latest|it)$/i, '')
      .replace(/-\d+b-a\d+b$/i, '')
      .replace(/-\d+b-(instruct|chat)(-\d{4})?$/i, '')
      .replace(/-0$/i, '')
  )

const RESTRICTED_OPEN_WEIGHT_RE =
  /(^|[/-])(gemma-[23]\b|llama-3|llama-4|mistral-large-4|nemotron-3-ultra|glm-5\.3|kimi-k3|minimax-m3|amazon-ergo|ergo-1\.0)/i

const inferOpenRouterOpenness = (
  orId: string,
  isOpenWeight: boolean
): { readonly opennessLevel: ModelRelease['openness_level']; readonly licenseSpdx: string } => {
  if (!isOpenWeight) return { opennessLevel: 'L0_closed_api', licenseSpdx: 'Proprietary' }
  const lower = orId.toLowerCase()
  if (/(^|[/-])gemma-[23]\b/.test(lower)) {
    return { opennessLevel: 'L1_open_weights_restricted', licenseSpdx: 'Gemma-Terms-of-Use' }
  }
  if (RESTRICTED_OPEN_WEIGHT_RE.test(lower)) {
    return { opennessLevel: 'L1_open_weights_restricted', licenseSpdx: 'Open-Weights-Restricted' }
  }
  return { opennessLevel: 'L2_open_weights_permissive', licenseSpdx: 'Open-Weights' }
}

const mapOpenRouterModalities = (
  rawList: readonly string[] | undefined,
  fallback: readonly ModelRelease['input_modalities'][number][]
): ModelRelease['input_modalities'] => {
  if (!rawList || rawList.length === 0) return [...fallback]
  const valid = new Set<ModelRelease['input_modalities'][number]>()
  for (const item of rawList) {
    const norm = item.trim().toLowerCase()
    if (norm === 'text' || norm === 'file') valid.add('text')
    else if (norm === 'image') valid.add('image')
    else if (norm === 'audio') valid.add('audio')
    else if (norm === 'video') valid.add('video')
    else if (norm === 'embeddings') valid.add('embeddings')
  }
  return valid.size > 0 ? Array.from(valid) : [...fallback]
}

const inferModalityClassFromOpenRouter = (
  modelName: string,
  inputs: readonly ModelRelease['input_modalities'][number][],
  outputs: readonly ModelRelease['output_modalities'][number][],
  hasReasoning: boolean
): ModelRelease['modality_class'] => {
  const hasMultiMedia =
    inputs.includes('image') ||
    inputs.includes('audio') ||
    inputs.includes('video') ||
    outputs.includes('image') ||
    outputs.includes('audio') ||
    outputs.includes('video')
  if (hasMultiMedia) return 'omni_multimodal'
  if (/\b(code|codex|coder|devstral|starcoder)\b/i.test(modelName)) return 'llm_code'
  if (hasReasoning || /(^|\b)(o1|o3|o4|r1|qwq|think|reasoning)\b/i.test(modelName)) return 'llm_reasoning'
  return 'llm_text'
}

const cleanDisplayName = (rawName: string | undefined, fallbackId: string): string => {
  const trimmed = (rawName ?? '').trim()
  if (trimmed.length === 0) return fallbackId
  const colonIdx = trimmed.indexOf(': ')
  return colonIdx > 0 && colonIdx < 32 ? trimmed.slice(colonIdx + 2).trim() || trimmed : trimmed
}

export interface OpenRouterAdapterUrls {
  readonly modelsUrl?: string
}

export const createOpenRouterAdapter = (urls: OpenRouterAdapterUrls = {}): SyncAdapter => {
  const modelsUrl = urls.modelsUrl ?? OPENROUTER_MODELS_API_URL

  return {
    id: 'openrouter',
    providerId: 'openrouter',
    description:
      'OpenRouter Public Models & Live Pricing API (zero auth): $/M tokens, 3:1 blended pricing, cached input prices, context backfill, and Epoch slug reconciliation',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const res = await ctx.http.fetch({
        providerId: 'openrouter',
        url: modelsUrl,
        slug: 'models',
        extension: 'json',
        signal: ctx.signal
      })

      const payload = res.json<{ readonly data?: readonly OpenRouterRawModel[] }>()
      const rawModels = payload.data ?? []

      const capturedDate = res.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-openrouter-models-${capturedDate}`, 100)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `OpenRouter Public Models & Pricing API Snapshot (${capturedDate})`,
          authors_or_org: 'OpenRouter',
          published_at: capturedDate,
          captured_at: res.fetchedAt,
          canonical_url: modelsUrl,
          wayback_url: null,
          license_spdx: 'Public-API-Terms',
          storage_mode: 'metadata_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      // Load canonical models for same-org reconciliation and null context_window_tokens backfill
      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const tier2ById = new Map<string, Record<string, unknown>>()
      const allCanonicalIds = new Set<string>()
      const byOrgCompactLeaf = new Map<string, Map<string, string | null>>()
      const byOrgStrippedLeaf = new Map<string, Map<string, string | null>>()

      const registerCanonicalForReconcile = (id: string, orgId: string): void => {
        allCanonicalIds.add(id)
        const leaf = id.includes('/') ? (id.split('/')[1] ?? id) : id

        let compactMap = byOrgCompactLeaf.get(orgId)
        if (!compactMap) {
          compactMap = new Map()
          byOrgCompactLeaf.set(orgId, compactMap)
        }
        const cKey = normalizeCompactLeaf(leaf)
        if (!compactMap.has(cKey)) compactMap.set(cKey, id)
        else if (compactMap.get(cKey) !== id) compactMap.set(cKey, null)

        let strippedMap = byOrgStrippedLeaf.get(orgId)
        if (!strippedMap) {
          strippedMap = new Map()
          byOrgStrippedLeaf.set(orgId, strippedMap)
        }
        const sKey = normalizeStrippedLeaf(leaf)
        if (!strippedMap.has(sKey)) strippedMap.set(sKey, id)
        else if (strippedMap.get(sKey) !== id) strippedMap.set(sKey, null)
      }

      for (const row of tier1Rows) {
        if (typeof row.id === 'string' && typeof row.org_id === 'string') {
          registerCanonicalForReconcile(row.id, row.org_id)
        }
      }
      for (const row of tier2Rows) {
        if (typeof row.id === 'string' && typeof row.org_id === 'string') {
          tier2ById.set(row.id, { ...row })
          registerCanonicalForReconcile(row.id, row.org_id)
        }
      }

      const modelsTier2Stage: Record<string, unknown>[] = []
      const newAliases: EntityAlias[] = []
      const pricingPoints: PricingPerformancePointInput[] = []

      const usedModelIds = new Set<string>(allCanonicalIds)
      const emittedTier2Ids = new Set<string>()
      const seenPricingPointIds = new Set<string>()
      const emittedOrAliases = new Set<string>()
      const emittedHfAliases = new Set<string>()

      ctx.prisma.recordIdentified(rawModels.length)
      let deduped = 0
      const seenRawIds = new Set<string>()
      const uniqueRaw: OpenRouterRawModel[] = []
      for (const m of rawModels) {
        const id = (m.id ?? '').trim()
        if (id.length === 0 || seenRawIds.has(id)) {
          deduped += 1
          continue
        }
        seenRawIds.add(id)
        uniqueRaw.push(m)
      }
      ctx.prisma.recordDeduplicated(deduped)
      ctx.prisma.recordScreened(uniqueRaw.length)

      for (const raw of uniqueRaw) {
        const orId = (raw.id ?? '').trim()

        // Exclude hosting variants (:batch, :tee, :free) and rolling ~ aliases
        if (orId.includes(':') || orId.startsWith('~')) {
          ctx.prisma.recordExcluded('variant_or_rolling_alias', 1)
          continue
        }

        const parsedPrice = parseOpenRouterPricing(raw.pricing)
        const prefix = (orId.split('/')[0] ?? '').toLowerCase()

        // Exclude dynamic meta-routers returning -1 sentinels (and openrouter/* meta-routes)
        if (parsedPrice.isDynamicSentinel || prefix === 'openrouter') {
          ctx.prisma.recordExcluded('dynamic_pricing_sentinel', 1)
          continue
        }

        const orgId = mapOpenRouterPrefixToOrg(orId)
        const rawLeaf = orId.includes('/') ? (orId.split('/').slice(1).join('-') ?? orId) : orId
        const sanitizedLeaf = sanitizeModelSlug(rawLeaf)

        // 3-step same-org canonical reconciliation
        let canonicalModelId: string | null = null
        const aliasHit = ctx.aliases.lookup('model', 'openrouter', orId)
        if (aliasHit.resolved) {
          canonicalModelId = aliasHit.canonicalId
        } else {
          const exactCandidate = `${orgId}/${sanitizedLeaf}`
          if (allCanonicalIds.has(exactCandidate)) {
            canonicalModelId = exactCandidate
          } else {
            const compactHit = byOrgCompactLeaf.get(orgId)?.get(normalizeCompactLeaf(rawLeaf))
            if (typeof compactHit === 'string') {
              canonicalModelId = compactHit
            } else {
              const strippedHit = byOrgStrippedLeaf.get(orgId)?.get(normalizeStrippedLeaf(rawLeaf))
              if (typeof strippedHit === 'string') {
                canonicalModelId = strippedHit
              }
            }
          }
        }

        const ctxLen =
          typeof raw.context_length === 'number' && Number.isInteger(raw.context_length) && raw.context_length > 0
            ? raw.context_length
            : null

        if (canonicalModelId !== null) {
          // Non-destructive backfill of context_window_tokens ONLY when currently null on Tier-2
          const existingT2 = tier2ById.get(canonicalModelId)
          if (
            existingT2 &&
            (existingT2.context_window_tokens === null || existingT2.context_window_tokens === undefined) &&
            ctxLen !== null &&
            !emittedTier2Ids.has(canonicalModelId)
          ) {
            emittedTier2Ids.add(canonicalModelId)
            modelsTier2Stage.push({ ...existingT2, context_window_tokens: ctxLen })
          }
        } else {
          // Auto-mint new live commercial/open API model into models_tier2
          const createdDate =
            typeof raw.created === 'number' && Number.isFinite(raw.created) && raw.created > 0
              ? new Date(raw.created * 1000).toISOString().slice(0, 10)
              : capturedDate
          const year = createdDate.slice(0, 4)

          let candidateId = `${orgId}/${sanitizedLeaf}`
          if (usedModelIds.has(candidateId)) {
            candidateId = `${orgId}/${sanitizedLeaf}-${year}`
          }
          let suffix = 2
          while (usedModelIds.has(candidateId)) {
            candidateId = `${orgId}/${sanitizedLeaf}-${year}-${suffix}`
            suffix += 1
          }
          usedModelIds.add(candidateId)
          emittedTier2Ids.add(candidateId)
          canonicalModelId = candidateId

          const displayName = cleanDisplayName(raw.name, orId)
          const inputModalities = mapOpenRouterModalities(raw.architecture?.input_modalities, ['text'])
          const outputModalities = mapOpenRouterModalities(raw.architecture?.output_modalities, ['text'])
          const hasReasoning = Boolean(
            raw.reasoning?.default_enabled || (raw.reasoning?.supported_efforts?.length ?? 0) > 0
          )
          const modalityClass = inferModalityClassFromOpenRouter(
            displayName,
            inputModalities,
            outputModalities,
            hasReasoning
          )
          const isOpenWeight = raw.is_open_weight === true
          const { opennessLevel, licenseSpdx } = inferOpenRouterOpenness(orId, isOpenWeight)
          const postTrainingTags: ModelRelease['post_training_tags'] = hasReasoning ? ['rlvr_grpo', 'ttc'] : []
          const inferredParams = isOpenWeight
            ? inferParamsFromModelName(`${displayName} ${orId}`)
            : { totalB: null, activeB: null }

          const newModel: ModelRelease = {
            id: canonicalModelId,
            family_id: inferFamilyId(displayName, orgId),
            org_id: orgId,
            era_id: inferEraId(createdDate, displayName),
            tier: 2,
            name: displayName,
            release_date: createdDate,
            parent_model_id: null,
            modality_class: modalityClass,
            input_modalities: inputModalities,
            output_modalities: outputModalities,
            openness_level: opennessLevel,
            license_spdx: licenseSpdx,
            architecture_type: null,
            is_standalone_release: false,
            params_total_b: inferredParams.totalB,
            params_active_b: inferredParams.activeB,
            context_window_tokens: ctxLen,
            effective_context_95pct: null,
            post_training_tags: postTrainingTags,
            consumer_hw_runnable_date: null,
            primary_source_ids: [sourceId],
            summary: `Ingested from OpenRouter API (${orId})`
          }
          modelsTier2Stage.push(newModel)
        }

        // Emit openrouter alias if not yet registered in aliases.yaml
        const existingOrAlias = ctx.aliases.lookup('model', 'openrouter', orId)
        const hasExactOrAlias =
          existingOrAlias.resolved &&
          (existingOrAlias.matchKind === 'alias_exact' || existingOrAlias.matchKind === 'alias_case_insensitive')
        if (!hasExactOrAlias && !emittedOrAliases.has(orId.toLowerCase())) {
          emittedOrAliases.add(orId.toLowerCase())
          newAliases.push({
            canonical_id: canonicalModelId,
            entity_type: 'model',
            provider_id: 'openrouter',
            external_id: orId
          })
        }

        // Emit huggingface-hub alias when hugging_face_id is present and not already aliased
        const hfId = (raw.hugging_face_id ?? '').trim()
        if (hfId.length > 0 && !emittedHfAliases.has(hfId.toLowerCase())) {
          const existingHfAlias = ctx.aliases.lookup('model', 'huggingface-hub', hfId)
          const hasExactHfAlias =
            existingHfAlias.resolved &&
            (existingHfAlias.matchKind === 'alias_exact' || existingHfAlias.matchKind === 'alias_case_insensitive')
          if (!hasExactHfAlias) {
            emittedHfAliases.add(hfId.toLowerCase())
            newAliases.push({
              canonical_id: canonicalModelId,
              entity_type: 'model',
              provider_id: 'huggingface-hub',
              external_id: hfId
            })
          }
        }

        // Emit point-in-time pricing observation (deduplicated per canonical model per snapshot date)
        const pointId = sanitizeSlug(`price-or-${canonicalModelId.replace('/', '-')}-${capturedDate}`, 118)
        if (seenPricingPointIds.has(pointId)) {
          ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
          continue
        }
        seenPricingPointIds.add(pointId)

        pricingPoints.push({
          point_id: pointId,
          model_id: canonicalModelId,
          provider_host: 'openrouter',
          observed_at: capturedDate,
          price_input_per_m_usd: parsedPrice.priceInputPerMUsd,
          price_output_per_m_usd: parsedPrice.priceOutputPerMUsd,
          price_cached_input_per_m_usd: parsedPrice.priceCachedInputPerMUsd,
          blended_3to1_usd: parsedPrice.blended3To1Usd,
          throughput_tok_s: null,
          ttft_ms: null,
          is_dynamic_sentinel: parsedPrice.isDynamicSentinel,
          source_id: sourceId
        })
        ctx.prisma.recordIncluded(1)
      }

      return {
        databasesQueried: ['openrouter'],
        searchQueryExact: `GET ${modelsUrl} | filter: exclude :batch/:tee/:free/~ rolling & -1 routers`,
        tables: {
          sources,
          models_tier2: modelsTier2Stage,
          aliases: newAliases,
          pricing_perf: pricingPoints
        }
      }
    }
  }
}

export const openRouterAdapter: SyncAdapter = createOpenRouterAdapter()
