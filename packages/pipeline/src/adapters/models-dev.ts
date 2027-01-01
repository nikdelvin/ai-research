import type { EntityAlias, PricingPerformancePointInput, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { computeBlended3To1Usd, OPENROUTER_PREFIX_TO_ORG } from './openrouter.ts'

export const MODELS_DEV_CATALOG_URL = 'https://models.dev/catalog.json'

/**
 * Curated 19-provider allowlist inside models.dev/catalog.json:
 * 14 authoritative first-party model-creator APIs + 5 major open-weight inference clouds.
 */
export const MODELS_DEV_FIRST_PARTY_PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'deepseek',
  'xai',
  'mistral',
  'cohere',
  'alibaba',
  'moonshotai',
  'zai',
  'zhipuai',
  'minimax',
  'nvidia',
  'perplexity'
] as const

export const MODELS_DEV_INFERENCE_CLOUD_PROVIDERS = [
  'togetherai',
  'fireworks-ai',
  'groq',
  'cerebras',
  'deepinfra'
] as const

export const MODELS_DEV_TRACKED_PROVIDERS: readonly string[] = [
  ...MODELS_DEV_FIRST_PARTY_PROVIDERS,
  ...MODELS_DEV_INFERENCE_CLOUD_PROVIDERS
]

const MODELS_DEV_PREFIX_TO_ORG: Readonly<Record<string, string>> = {
  ...OPENROUTER_PREFIX_TO_ORG,
  xai: 'xai',
  mistral: 'mistral-ai',
  alibaba: 'alibaba-qwen',
  zai: 'zhipu-ai',
  zhipuai: 'zhipu-ai',
  'zhipu-ai': 'zhipu-ai',
  'google-deepmind': 'google-deepmind',
  'meta-ai': 'meta-ai',
  'moonshot-ai': 'moonshot-ai',
  'mistral-ai': 'mistral-ai',
  'thinking-machines': 'thinking-machines',
  'alibaba-qwen': 'alibaba-qwen'
}

export interface ModelsDevRawEntry {
  readonly id?: string
  readonly name?: string
  readonly canonical_model_id?: string | null
  readonly reasoning?: boolean | null
  readonly tool_call?: boolean | null
  readonly open_weights?: boolean | null
  readonly release_date?: string | null
  readonly limit?: {
    readonly context?: number | null
    readonly output?: number | null
  } | null
  readonly cost?: {
    readonly input?: number | null
    readonly output?: number | null
    readonly cache_read?: number | null
  } | null
}

export interface ModelsDevCatalog {
  readonly providers?: Readonly<
    Record<
      string,
      { readonly id?: string; readonly name?: string; readonly models?: Readonly<Record<string, ModelsDevRawEntry>> }
    >
  >
  readonly models?: Readonly<Record<string, ModelsDevRawEntry>>
}

const round6 = (v: number): number => Math.round(v * 1_000_000) / 1_000_000

const parseNonNegativePrice = (raw: number | null | undefined): number | null => {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return null
  return round6(raw)
}

const normalizeCompact = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '')

const normalizeStripped = (value: string): string =>
  normalizeCompact(value.replace(/-(instruct|chat|preview|latest|turbo|it)$/i, ''))

const mapModelsDevPrefixToOrg = (prefix: string): string | null => {
  const norm = prefix.trim().toLowerCase()
  return MODELS_DEV_PREFIX_TO_ORG[norm] ?? null
}

interface CanonicalLookupIndex {
  readonly allIds: ReadonlySet<string>
  readonly byOrgCompact: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  readonly byOrgStripped: ReadonlyMap<string, ReadonlyMap<string, string | null>>
}

const buildCanonicalIndex = (
  tier1Rows: readonly Readonly<Record<string, unknown>>[],
  tier2Rows: readonly Readonly<Record<string, unknown>>[]
): CanonicalLookupIndex => {
  const allIds = new Set<string>()
  const byOrgCompact = new Map<string, Map<string, string | null>>()
  const byOrgStripped = new Map<string, Map<string, string | null>>()

  const add = (id: string, orgId: string): void => {
    allIds.add(id)
    const leaf = id.includes('/') ? (id.split('/')[1] ?? id) : id

    let cMap = byOrgCompact.get(orgId)
    if (!cMap) {
      cMap = new Map()
      byOrgCompact.set(orgId, cMap)
    }
    const cKey = normalizeCompact(leaf)
    if (!cMap.has(cKey)) cMap.set(cKey, id)
    else if (cMap.get(cKey) !== id) cMap.set(cKey, null)

    let sMap = byOrgStripped.get(orgId)
    if (!sMap) {
      sMap = new Map()
      byOrgStripped.set(orgId, sMap)
    }
    const sKey = normalizeStripped(leaf)
    if (!sMap.has(sKey)) sMap.set(sKey, id)
    else if (sMap.get(sKey) !== id) sMap.set(sKey, null)
  }

  for (const r of [...tier1Rows, ...tier2Rows]) {
    if (typeof r.id === 'string' && typeof r.org_id === 'string') {
      add(r.id, r.org_id)
    }
  }

  return { allIds, byOrgCompact, byOrgStripped }
}

const resolveAgainstOrgLeaf = (index: CanonicalLookupIndex, orgId: string, rawLeaf: string): string | null => {
  const sanitized = sanitizeModelSlug(rawLeaf)
  const exact = `${orgId}/${sanitized}`
  if (index.allIds.has(exact)) return exact

  const compactHit = index.byOrgCompact.get(orgId)?.get(normalizeCompact(rawLeaf))
  if (typeof compactHit === 'string') return compactHit

  const strippedHit = index.byOrgStripped.get(orgId)?.get(normalizeStripped(rawLeaf))
  if (typeof strippedHit === 'string') return strippedHit

  return null
}

const reconcileEntry = (params: {
  readonly ctx: SyncContext
  readonly index: CanonicalLookupIndex
  readonly inRunCanonMap: ReadonlyMap<string, string>
  readonly providerKey: string
  readonly modelKey: string
  readonly entry: ModelsDevRawEntry
}): string | null => {
  const { ctx, index, inRunCanonMap, providerKey, modelKey, entry } = params
  const canonId = (entry.canonical_model_id ?? '').trim()

  // 0. Reuse canonical_model_id already resolved earlier in this same run (guarantees Run 1 === Run 2 idempotency)
  if (canonId.length > 0) {
    const inRunHit = inRunCanonMap.get(canonId.toLowerCase())
    if (inRunHit) return inRunHit
  }

  // 1. Direct alias lookups (models-dev, openrouter, huggingface-hub)
  for (const candidate of [canonId, `${providerKey}:${modelKey}`, modelKey]) {
    if (candidate.length === 0) continue
    const mdHit = ctx.aliases.lookup('model', 'models-dev', candidate)
    if (mdHit.resolved) return mdHit.canonicalId
    const orHit = ctx.aliases.lookup('model', 'openrouter', candidate)
    if (orHit.resolved) return orHit.canonicalId
    const hfHit = ctx.aliases.lookup('model', 'huggingface-hub', candidate)
    if (hfHit.resolved) return hfHit.canonicalId
  }

  // 2. Same-org reconciliation via canonical_model_id (preferred — 100% present on inference clouds)
  if (canonId.includes('/')) {
    const [rawPref, ...rest] = canonId.split('/')
    const rawLeaf = rest.join('/')
    const mappedOrg = mapModelsDevPrefixToOrg(rawPref ?? '')
    if (mappedOrg) {
      const hit = resolveAgainstOrgLeaf(index, mappedOrg, rawLeaf)
      if (hit) return hit
    }
    // Also check if canonical_model_id maps to an other-industry model via exact sanitized leaf
    const otherHit = resolveAgainstOrgLeaf(index, 'other-industry', rawLeaf)
    if (otherHit) return otherHit
  }

  // 3. Same-org reconciliation via first-party providerKey + modelKey
  const firstPartyOrg = mapModelsDevPrefixToOrg(providerKey)
  if (firstPartyOrg) {
    const rawLeaf = modelKey.includes('/') ? (modelKey.split('/').slice(1).join('/') ?? modelKey) : modelKey
    const hit = resolveAgainstOrgLeaf(index, firstPartyOrg, rawLeaf)
    if (hit) return hit
  }

  return null
}

const NON_STANDARD_SKU_TIER_RE =
  /(?:^|\/)routers\/|(?:^|[-_/])(spot|fast|ultrafast|flex|prime|highspeed|ultra|us|preview|latest|exp|turbo)(?:$|[-_/])/i

const DATED_SKU_RE = /\d{4}[-.]?\d{2}[-.]?\d{2}|\d{8}$/

/**
 * Ranks provider SKUs so canonical standard-tier endpoints win deterministically over
 * premium (-prime, -fast, -ultrafast, -highspeed, -ultra, -us), discounted (-spot, -flex),
 * routing aliases (/routers/, -latest, -preview), and dated checkpoint snapshots.
 */
export const rankProviderSku = (key: string): readonly [number, number, number, string] => {
  const tierPenalty = NON_STANDARD_SKU_TIER_RE.test(key) ? 10 : 0
  const datedPenalty = DATED_SKU_RE.test(key) ? 5 : 0
  const leaf = key.includes('/') ? (key.split('/').at(-1) ?? key) : key
  return [tierPenalty + datedPenalty, leaf.length, key.length, key]
}

const compareProviderSku = (a: string, b: string): number => {
  const ra = rankProviderSku(a)
  const rb = rankProviderSku(b)
  if (ra[0] !== rb[0]) return ra[0] - rb[0]
  if (ra[1] !== rb[1]) return ra[1] - rb[1]
  if (ra[2] !== rb[2]) return ra[2] - rb[2]
  return ra[3].localeCompare(rb[3])
}

export interface ModelsDevAdapterUrls {
  readonly catalogUrl?: string
}

export const createModelsDevAdapter = (urls: ModelsDevAdapterUrls = {}): SyncAdapter => {
  const catalogUrl = urls.catalogUrl ?? MODELS_DEV_CATALOG_URL

  return {
    id: 'models-dev',
    providerId: 'models-dev',
    description:
      'Models.dev Open Catalog (14 first-party APIs + 5 open-weight inference clouds): multi-host list pricing, null context backfill, and OpenRouter cross-verification',
    ring: '1A',
    paperId: 'paper_1',
    run: async (ctx: SyncContext) => {
      const res = await ctx.http.fetch({
        providerId: 'models-dev',
        url: catalogUrl,
        slug: 'catalog',
        extension: 'json',
        signal: ctx.signal
      })

      const catalog = res.json<ModelsDevCatalog>()
      const providersObj = catalog.providers ?? {}

      const capturedDate = res.fetchedAt.slice(0, 10)
      const sourceId = sanitizeSlug(`src-models-dev-catalog-${capturedDate}`, 100)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Models.dev Open Model Catalog Snapshot (${capturedDate})`,
          authors_or_org: 'Models.dev (Anomaly)',
          published_at: capturedDate,
          captured_at: res.fetchedAt,
          canonical_url: catalogUrl,
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'metadata_only',
          content_sha256: res.sha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const tier2ById = new Map<string, Record<string, unknown>>(
        tier2Rows.filter((r) => typeof r.id === 'string').map((r) => [String(r.id), { ...r }])
      )
      const index = buildCanonicalIndex(tier1Rows, tier2Rows)

      const pricingPoints: PricingPerformancePointInput[] = []
      const newAliases: EntityAlias[] = []
      const tier2ContextBackfills: Record<string, unknown>[] = []

      const seenPointIds = new Set<string>()
      const emittedAliases = new Set<string>()
      const backfilledIds = new Set<string>()
      const inRunCanonMap = new Map<string, string>()

      for (const providerKey of MODELS_DEV_TRACKED_PROVIDERS) {
        const provider = providersObj[providerKey]
        if (!provider?.models) continue

        // Prefer standard base SKUs over premium/spot/router/dated variants when multiple SKUs map to one canonical model
        const sortedEntries = Object.entries(provider.models).sort((a, b) => compareProviderSku(a[0], b[0]))

        for (const [modelKey, entry] of sortedEntries) {
          ctx.prisma.recordIdentified(1)
          ctx.prisma.recordScreened(1)

          const inputPerM = parseNonNegativePrice(entry.cost?.input)
          const outputPerM = parseNonNegativePrice(entry.cost?.output)
          if (inputPerM === null || outputPerM === null) {
            ctx.prisma.recordExcluded('missing_pricing', 1)
            continue
          }

          const canonicalModelId = reconcileEntry({ ctx, index, inRunCanonMap, providerKey, modelKey, entry })
          if (!canonicalModelId) {
            ctx.prisma.recordExcluded('unmapped_provider_sku', 1)
            continue
          }

          const rawCanonId = (entry.canonical_model_id ?? '').trim()
          if (rawCanonId.length > 0 && !inRunCanonMap.has(rawCanonId.toLowerCase())) {
            inRunCanonMap.set(rawCanonId.toLowerCase(), canonicalModelId)
          }

          // Non-destructive backfill of null context_window_tokens on matched Tier-2 models (even on duplicate provider checkpoints)
          const ctxLen = entry.limit?.context
          const existingT2 = tier2ById.get(canonicalModelId)
          if (
            existingT2 &&
            (existingT2.context_window_tokens === null || existingT2.context_window_tokens === undefined) &&
            typeof ctxLen === 'number' &&
            Number.isInteger(ctxLen) &&
            ctxLen >= 512 &&
            ctxLen <= 10_000_000 &&
            !backfilledIds.has(canonicalModelId)
          ) {
            backfilledIds.add(canonicalModelId)
            tier2ContextBackfills.push({ ...existingT2, context_window_tokens: ctxLen })
          }

          const pointId = sanitizeSlug(
            `price-md-${providerKey}-${canonicalModelId.replace('/', '-')}-${capturedDate}`,
            118
          )
          if (seenPointIds.has(pointId)) {
            ctx.prisma.recordExcluded('duplicate_checkpoint', 1)
            continue
          }
          seenPointIds.add(pointId)

          const cacheReadPerM = parseNonNegativePrice(entry.cost?.cache_read)
          const blended = computeBlended3To1Usd(inputPerM, outputPerM)

          pricingPoints.push({
            point_id: pointId,
            model_id: canonicalModelId,
            provider_host: `models-dev:${providerKey}`,
            observed_at: capturedDate,
            price_input_per_m_usd: inputPerM,
            price_output_per_m_usd: outputPerM,
            price_cached_input_per_m_usd: cacheReadPerM,
            blended_3to1_usd: blended,
            throughput_tok_s: null,
            ttft_ms: null,
            is_dynamic_sentinel: false,
            source_id: sourceId
          })

          // Emit models-dev alias using canonical_model_id when present, else provider:modelKey
          const aliasExternalId = (entry.canonical_model_id ?? '').trim() || `${providerKey}:${modelKey}`
          const aliasKeyLower = aliasExternalId.toLowerCase()
          if (!emittedAliases.has(aliasKeyLower)) {
            const existingAlias = ctx.aliases.lookup('model', 'models-dev', aliasExternalId)
            const isExactAlias =
              existingAlias.resolved &&
              (existingAlias.matchKind === 'alias_exact' || existingAlias.matchKind === 'alias_case_insensitive')
            if (!isExactAlias) {
              emittedAliases.add(aliasKeyLower)
              newAliases.push({
                canonical_id: canonicalModelId,
                entity_type: 'model',
                provider_id: 'models-dev',
                external_id: aliasExternalId
              })
            }
          }

          ctx.prisma.recordIncluded(1)
        }
      }

      return {
        databasesQueried: ['models-dev'],
        searchQueryExact: `GET ${catalogUrl} | 19 curated providers (14 first-party + 5 inference clouds) matched to canonical models`,
        tables: {
          sources,
          models_tier2: tier2ContextBackfills,
          aliases: newAliases,
          pricing_perf: pricingPoints
        }
      }
    }
  }
}

export const modelsDevAdapter: SyncAdapter = createModelsDevAdapter()
