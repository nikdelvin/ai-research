import type { CompositeIndexPoint, EntityAlias, PricingPerformancePointInput, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { loadCanonicalTable } from '../staging.ts'
import { sanitizeModelSlug } from './epoch-models.ts'
import { rankProviderSku } from './models-dev.ts'
import { computeBlended3To1Usd, OPENROUTER_PREFIX_TO_ORG } from './openrouter.ts'

export const ARTIFICIAL_ANALYSIS_FREE_MODELS_URL = 'https://artificialanalysis.ai/api/v2/language/models/free'
export const ARTIFICIAL_ANALYSIS_PROVIDER_ID = 'artificial-analysis'
export const ARTIFICIAL_ANALYSIS_ENV_KEY = 'ARTIFICIAL_ANALYSIS_API_KEY'
const MAX_PAGINATION_PAGES = 25
const VERSION_RE = /^v\d+(?:\.\d+)*$/

export interface ArtificialAnalysisRawCreator {
  readonly id?: string | null
  readonly name?: string | null
  readonly slug?: string | null
}

export interface ArtificialAnalysisRawEvaluations {
  readonly intelligence_index?: number | null
  readonly artificial_analysis_intelligence_index?: number | null
  readonly agents?: number | null
  readonly artificial_analysis_agentic_index?: number | null
  readonly coding?: number | null
  readonly artificial_analysis_coding_index?: number | null
  readonly scientific_reasoning?: number | null
  readonly general?: number | null
}

export interface ArtificialAnalysisRawPricing {
  readonly input_price_per_million?: number | null
  readonly output_price_per_million?: number | null
  readonly cache_read_price_per_million?: number | null
  readonly price_1m_input_tokens?: number | null
  readonly price_1m_output_tokens?: number | null
  readonly price_1m_cache_hit_tokens?: number | null
  readonly price_1m_blended_3_to_1?: number | null
}

export interface ArtificialAnalysisRawPerformance {
  readonly median_output_tokens_per_second?: number | null
  readonly median_time_to_first_token_seconds?: number | null
}

export interface ArtificialAnalysisRawModel {
  readonly id?: string | null
  readonly name?: string | null
  readonly slug?: string | null
  readonly release_date?: string | null
  readonly model_creator?: ArtificialAnalysisRawCreator | null
  readonly evaluations?: ArtificialAnalysisRawEvaluations | null
  readonly pricing?: ArtificialAnalysisRawPricing | null
  readonly performance_v3?: ArtificialAnalysisRawPerformance | null
  readonly performance?: ArtificialAnalysisRawPerformance | null
}

export interface ArtificialAnalysisPagination {
  readonly page?: number | null
  readonly page_size?: number | null
  readonly total_pages?: number | null
  readonly has_more?: boolean | null
}

export interface ArtificialAnalysisResponseEnvelope {
  readonly tier?: string | null
  readonly intelligence_index_version?: string | number | null
  readonly pagination?: ArtificialAnalysisPagination | null
  readonly data?: readonly ArtificialAnalysisRawModel[] | null
}

export interface ParsedArtificialAnalysisMetrics {
  readonly externalId: string
  readonly slug: string
  readonly creatorSlug: string | null
  readonly intelligenceIndex: number | null
  readonly priceInputPerMUsd: number | null
  readonly priceOutputPerMUsd: number | null
  readonly priceCachedInputPerMUsd: number | null
  readonly blended3To1Usd: number | null
  readonly throughputTokS: number | null
  readonly ttftMs: number | null
}

const AA_CREATOR_TO_ORG: Readonly<Record<string, string>> = {
  ...OPENROUTER_PREFIX_TO_ORG,
  'google-deepmind': 'google-deepmind',
  google: 'google-deepmind',
  'meta-ai': 'meta-ai',
  meta: 'meta-ai',
  mistral: 'mistral-ai',
  'mistral-ai': 'mistral-ai',
  alibaba: 'alibaba-qwen',
  'alibaba-cloud': 'alibaba-qwen',
  'alibaba-qwen': 'alibaba-qwen',
  qwen: 'alibaba-qwen',
  xai: 'xai',
  'x-ai': 'xai',
  zhipu: 'zhipu-ai',
  'zhipu-ai': 'zhipu-ai',
  'z-ai': 'zhipu-ai',
  zai: 'zhipu-ai',
  moonshot: 'moonshot-ai',
  'moonshot-ai': 'moonshot-ai',
  moonshotai: 'moonshot-ai',
  'bytedance-seed': 'bytedance',
  bytedance: 'bytedance',
  'amazon-aws': 'amazon',
  aws: 'amazon',
  'ai21-labs': 'ai21-labs',
  ai21: 'ai21-labs',
  'allen-institute-for-ai': 'allenai',
  allenai: 'allenai',
  ibm: 'ibm',
  'ibm-granite': 'ibm',
  'thinking-machines': 'thinking-machines',
  'thinking-machines-lab': 'thinking-machines',
  'sakana-ai': 'sakana-ai',
  sakana: 'sakana-ai',
  'inflection-ai': 'inflection-ai',
  inflection: 'inflection-ai',
  '01-ai': '01-ai',
  '01ai': '01-ai',
  minimax: 'minimax',
  stepfun: 'stepfun',
  tencent: 'tencent',
  perplexity: 'perplexity',
  cohere: 'cohere',
  nvidia: 'nvidia',
  microsoft: 'microsoft',
  deepseek: 'deepseek',
  openai: 'openai',
  anthropic: 'anthropic'
}

const round6 = (v: number): number => Math.round(v * 1_000_000) / 1_000_000
const round3 = (v: number): number => Math.round(v * 1000) / 1000

const parseFiniteNonNeg = (v: number | null | undefined): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null

const parseFinitePositive = (v: number | null | undefined): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null

/**
 * Normalizes Artificial Analysis `intelligence_index_version` (numeric 5.1 or string "5.1"/"V5.1")
 * into canonical semantic version pin format `^v\d+(?:\.\d+)*$` (e.g. `v5.1`).
 * Returns `null` when missing or malformed so unpinned scores are never written to composites.jsonl.
 */
export const normalizeIntelligenceIndexVersion = (raw: string | number | null | undefined): string | null => {
  if (raw === null || raw === undefined) return null
  const text = typeof raw === 'number' ? (Number.isFinite(raw) ? String(raw) : '') : raw.trim()
  if (text.length === 0) return null
  const normalized = text.toLowerCase().startsWith('v') ? text.toLowerCase() : `v${text.toLowerCase()}`
  return VERSION_RE.test(normalized) ? normalized : null
}

export const mapArtificialAnalysisCreatorToOrg = (
  creatorSlug: string | null | undefined,
  creatorName?: string | null
): string | null => {
  const candidates = [creatorSlug, creatorName].filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
  for (const raw of candidates) {
    const slug = raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    const hit = AA_CREATOR_TO_ORG[slug]
    if (hit) return hit
  }
  return null
}

/**
 * Normalizes both verified Artificial Analysis API v2 field layouts:
 * - Newer `language/models/free` (`evaluations.intelligence_index`, `pricing.input_price_per_million`, `performance_v3`)
 * - Legacy/Pro v2 (`evaluations.artificial_analysis_intelligence_index`, `pricing.price_1m_input_tokens`, `performance`)
 */
export const parseArtificialAnalysisModel = (
  raw: ArtificialAnalysisRawModel
): ParsedArtificialAnalysisMetrics | null => {
  const rawSlug = (raw.slug ?? '').trim()
  const rawId = (raw.id ?? '').trim()
  const externalId = rawSlug.length > 0 ? rawSlug : rawId
  if (externalId.length === 0) return null

  const evals = raw.evaluations
  const rawIndex = evals?.intelligence_index ?? evals?.artificial_analysis_intelligence_index
  const intelligenceIndex =
    typeof rawIndex === 'number' && Number.isFinite(rawIndex) && rawIndex >= 0 && rawIndex <= 100
      ? round3(rawIndex)
      : null

  const pricing = raw.pricing
  const rawIn = parseFiniteNonNeg(pricing?.input_price_per_million ?? pricing?.price_1m_input_tokens)
  const rawOut = parseFiniteNonNeg(pricing?.output_price_per_million ?? pricing?.price_1m_output_tokens)
  const rawCached = parseFiniteNonNeg(pricing?.cache_read_price_per_million ?? pricing?.price_1m_cache_hit_tokens)

  const priceInputPerMUsd = rawIn !== null ? round6(rawIn) : null
  const priceOutputPerMUsd = rawOut !== null ? round6(rawOut) : null
  // Guard Pass 4d: drop dirty upstream cached price if it exceeds standard input price
  const priceCachedInputPerMUsd =
    rawCached !== null && (priceInputPerMUsd === null || rawCached <= priceInputPerMUsd + 0.001)
      ? round6(rawCached)
      : null
  const blended3To1Usd = computeBlended3To1Usd(priceInputPerMUsd, priceOutputPerMUsd)

  const perf = raw.performance_v3 ?? raw.performance
  const rawTps = parseFinitePositive(perf?.median_output_tokens_per_second)
  const rawTtftSec = parseFiniteNonNeg(perf?.median_time_to_first_token_seconds)

  const throughputTokS = rawTps !== null ? round3(rawTps) : null
  const ttftMs = rawTtftSec !== null ? round3(rawTtftSec * 1000) : null

  return {
    externalId,
    slug: rawSlug.length > 0 ? rawSlug : rawId,
    creatorSlug: raw.model_creator?.slug ?? raw.model_creator?.name ?? null,
    intelligenceIndex,
    priceInputPerMUsd,
    priceOutputPerMUsd,
    priceCachedInputPerMUsd,
    blended3To1Usd,
    throughputTokS,
    ttftMs
  }
}

const normalizeCompact = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '')

const normalizeStripped = (value: string): string =>
  normalizeCompact(
    value
      .replace(/-20\d{2}-\d{2}-\d{2}$/i, '')
      .replace(/-(instruct|chat|preview|latest|turbo|it|reasoning|non-reasoning)$/i, '')
      .replace(/-\d+b-a\d+b$/i, '')
  )

const diffDaysIso = (aIso: string, bIso: string): number => (Date.parse(aIso) - Date.parse(bIso)) / 86_400_000

interface CanonicalModelIndex {
  readonly allIds: ReadonlySet<string>
  readonly releaseDateById: ReadonlyMap<string, string>
  readonly byOrgCompact: ReadonlyMap<string, ReadonlyMap<string, string | null>>
  readonly byOrgStripped: ReadonlyMap<string, ReadonlyMap<string, string | null>>
}

const buildCanonicalModelIndex = (
  tier1Rows: readonly Readonly<Record<string, unknown>>[],
  tier2Rows: readonly Readonly<Record<string, unknown>>[]
): CanonicalModelIndex => {
  const allIds = new Set<string>()
  const releaseDateById = new Map<string, string>()
  const byOrgCompact = new Map<string, Map<string, string | null>>()
  const byOrgStripped = new Map<string, Map<string, string | null>>()

  const register = (id: string, orgId: string, releaseDate: string | null): void => {
    allIds.add(id)
    if (releaseDate) releaseDateById.set(id, releaseDate)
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

  for (const row of [...tier1Rows, ...tier2Rows]) {
    if (typeof row.id === 'string' && typeof row.org_id === 'string') {
      register(row.id, row.org_id, typeof row.release_date === 'string' ? row.release_date : null)
    }
  }

  return { allIds, releaseDateById, byOrgCompact, byOrgStripped }
}

const resolveCanonicalModelId = (
  ctx: SyncContext,
  index: CanonicalModelIndex,
  raw: ArtificialAnalysisRawModel,
  parsed: ParsedArtificialAnalysisMetrics
): string | null => {
  const orgId = mapArtificialAnalysisCreatorToOrg(raw.model_creator?.slug, raw.model_creator?.name)
  const creatorSlug = (raw.model_creator?.slug ?? '').trim().toLowerCase()
  const rawName = (raw.name ?? '').trim()

  const candidates = [
    parsed.slug,
    (raw.id ?? '').trim(),
    creatorSlug.length > 0 ? `${creatorSlug}/${parsed.slug}` : '',
    orgId ? `${orgId}/${parsed.slug}` : ''
  ].filter((s) => s.length > 0)

  for (const ext of candidates) {
    for (const provider of [ARTIFICIAL_ANALYSIS_PROVIDER_ID, 'openrouter', 'models-dev', 'huggingface-hub'] as const) {
      const hit = ctx.aliases.lookup('model', provider, ext)
      if (hit.resolved && index.allIds.has(hit.canonicalId)) {
        return hit.canonicalId
      }
    }
  }

  if (rawName.length > 0) {
    const epochHit = ctx.aliases.lookup('model', 'epoch-models', rawName)
    if (epochHit.resolved && index.allIds.has(epochHit.canonicalId)) {
      return epochHit.canonicalId
    }
  }

  if (!orgId) return null

  const rawLeaf = parsed.slug.includes('/') ? (parsed.slug.split('/').slice(1).join('-') ?? parsed.slug) : parsed.slug
  const exactCandidate = `${orgId}/${sanitizeModelSlug(rawLeaf)}`
  if (index.allIds.has(exactCandidate)) return exactCandidate

  const compactHit = index.byOrgCompact.get(orgId)?.get(normalizeCompact(rawLeaf))
  if (typeof compactHit === 'string') return compactHit

  const strippedHit = index.byOrgStripped.get(orgId)?.get(normalizeStripped(rawLeaf))
  if (typeof strippedHit === 'string') return strippedHit

  return null
}

const buildPageUrl = (baseUrl: string, page: number): string => {
  if (page <= 1) return baseUrl
  const u = new URL(baseUrl)
  u.searchParams.set('page', String(page))
  return u.toString()
}

export interface ArtificialAnalysisAdapterOptions {
  readonly modelsUrl?: string
  readonly maxPages?: number
}

export const createArtificialAnalysisAdapter = (options: ArtificialAnalysisAdapterOptions = {}): SyncAdapter => {
  const modelsUrl = options.modelsUrl ?? ARTIFICIAL_ANALYSIS_FREE_MODELS_URL
  const maxPages = options.maxPages ?? MAX_PAGINATION_PAGES

  return {
    id: ARTIFICIAL_ANALYSIS_PROVIDER_ID,
    providerId: ARTIFICIAL_ANALYSIS_PROVIDER_ID,
    description:
      'Artificial Analysis API v2 (optional .env x-api-key): version-pinned aa_intelligence composites, throughput (tok/s), TTFT (ms), and pricing',
    ring: '1A',
    paperId: 'paper_1',
    requiredEnvVars: [ARTIFICIAL_ANALYSIS_ENV_KEY],
    run: async (ctx: SyncContext) => {
      const apiKey = ctx.env[ARTIFICIAL_ANALYSIS_ENV_KEY]?.trim() ?? ''
      if (apiKey.length === 0) {
        throw new Error(`Missing required environment variable ${ARTIFICIAL_ANALYSIS_ENV_KEY}`)
      }

      const rawPages: ArtificialAnalysisResponseEnvelope[] = []
      const pageSha256s: string[] = []
      let fetchedAt = ''
      let pinnedVersion: string | null = null
      let tierLabel = 'free'

      for (let page = 1; page <= maxPages; page += 1) {
        const pageUrl = buildPageUrl(modelsUrl, page)
        const res = await ctx.http.fetch({
          providerId: ARTIFICIAL_ANALYSIS_PROVIDER_ID,
          url: pageUrl,
          slug: `language-models-p${page}`,
          extension: 'json',
          headers: {
            'x-api-key': apiKey,
            Accept: 'application/json'
          },
          signal: ctx.signal
        })

        if (page === 1) fetchedAt = res.fetchedAt
        pageSha256s.push(res.sha256)

        const envelope = res.json<ArtificialAnalysisResponseEnvelope>()
        rawPages.push(envelope)

        if (typeof envelope.tier === 'string' && envelope.tier.trim().length > 0) {
          tierLabel = envelope.tier.trim().toLowerCase()
        }

        const pageVersion = normalizeIntelligenceIndexVersion(envelope.intelligence_index_version)
        if (pageVersion !== null) {
          if (pinnedVersion === null) {
            pinnedVersion = pageVersion
          } else if (pinnedVersion !== pageVersion) {
            throw new Error(
              `Artificial Analysis pagination returned conflicting intelligence_index_version values: "${pinnedVersion}" vs "${pageVersion}" on page ${page}`
            )
          }
        }

        const pagination = envelope.pagination
        const totalPages =
          typeof pagination?.total_pages === 'number' && Number.isInteger(pagination.total_pages)
            ? pagination.total_pages
            : null
        const hasMore = pagination?.has_more === true || (totalPages !== null && page < totalPages)
        if (!hasMore) break
      }

      const capturedDate = fetchedAt.slice(0, 10)
      const combinedSha256 = pageSha256s.length === 1 ? (pageSha256s[0] ?? '') : sha256Hex(pageSha256s.join(':'))
      const sourceId = sanitizeSlug(`src-artificial-analysis-v2-${capturedDate}`, 100)

      const sources: PrimarySource[] = [
        {
          source_id: sourceId,
          source_kind: 'dataset',
          title: `Artificial Analysis API v2 Language Models Snapshot (${capturedDate}, tier=${tierLabel}${pinnedVersion ? `, index=${pinnedVersion}` : ''})`,
          authors_or_org: 'Artificial Analysis',
          published_at: capturedDate,
          captured_at: fetchedAt,
          canonical_url: modelsUrl,
          wayback_url: null,
          license_spdx: 'AA-API-Attribution',
          storage_mode: 'metadata_only',
          content_sha256: combinedSha256,
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }
      ]

      const tier1Rows = loadCanonicalTable(ctx.rootDir, 'models')
      const tier2Rows = loadCanonicalTable(ctx.rootDir, 'models_tier2')
      const index = buildCanonicalModelIndex(tier1Rows, tier2Rows)

      const allRawModels = rawPages.flatMap((p) => p.data ?? [])
      ctx.prisma.recordIdentified(allRawModels.length)

      const seenExternalIds = new Set<string>()
      const uniqueItems: {
        readonly raw: ArtificialAnalysisRawModel
        readonly parsed: ParsedArtificialAnalysisMetrics
      }[] = []
      let dupCount = 0

      for (const raw of allRawModels) {
        const parsed = parseArtificialAnalysisModel(raw)
        if (!parsed) {
          dupCount += 1
          continue
        }
        const key = parsed.externalId.toLowerCase()
        if (seenExternalIds.has(key)) {
          dupCount += 1
          continue
        }
        seenExternalIds.add(key)
        uniqueItems.push({ raw, parsed })
      }
      ctx.prisma.recordDeduplicated(dupCount)
      ctx.prisma.recordScreened(uniqueItems.length)

      // Deterministic ordering so standard SKUs beat dated/preview variants when two slugs map to one canonical model
      uniqueItems.sort((a, b) => {
        const ra = rankProviderSku(a.parsed.slug)
        const rb = rankProviderSku(b.parsed.slug)
        if (ra[0] !== rb[0]) return ra[0] - rb[0]
        if (ra[1] !== rb[1]) return ra[1] - rb[1]
        if (ra[2] !== rb[2]) return ra[2] - rb[2]
        return ra[3].localeCompare(rb[3])
      })

      const composites: CompositeIndexPoint[] = []
      const pricingPerf: PricingPerformancePointInput[] = []
      const aliases: EntityAlias[] = []
      const matchedCanonicalIds = new Set<string>()
      const emittedAliasKeys = new Set<string>()

      for (const { raw, parsed } of uniqueItems) {
        const canonicalModelId = resolveCanonicalModelId(ctx, index, raw, parsed)
        if (!canonicalModelId) {
          ctx.aliases.resolve('model', ARTIFICIAL_ANALYSIS_PROVIDER_ID, parsed.slug)
          ctx.prisma.recordExcluded('unmatched_canonical_model', 1)
          continue
        }

        if (matchedCanonicalIds.has(canonicalModelId)) {
          ctx.prisma.recordExcluded('duplicate_canonical_model', 1)
          continue
        }

        const releaseDate = index.releaseDateById.get(canonicalModelId)
        if (releaseDate && diffDaysIso(capturedDate, releaseDate) < -90) {
          ctx.prisma.recordExcluded('observed_before_model_release', 1)
          continue
        }

        const hasComposite = parsed.intelligenceIndex !== null && pinnedVersion !== null
        const hasPricingOrPerf =
          parsed.priceInputPerMUsd !== null ||
          parsed.priceOutputPerMUsd !== null ||
          parsed.throughputTokS !== null ||
          parsed.ttftMs !== null

        if (!hasComposite && !hasPricingOrPerf) {
          const reason =
            parsed.intelligenceIndex !== null && pinnedVersion === null
              ? 'missing_intelligence_index_version'
              : 'no_extractable_metrics'
          ctx.prisma.recordExcluded(reason, 1)
          continue
        }

        matchedCanonicalIds.add(canonicalModelId)

        const aliasKey = `${canonicalModelId}|${parsed.slug}`
        if (!emittedAliasKeys.has(aliasKey)) {
          emittedAliasKeys.add(aliasKey)
          aliases.push({
            canonical_id: canonicalModelId,
            entity_type: 'model',
            provider_id: ARTIFICIAL_ANALYSIS_PROVIDER_ID,
            external_id: parsed.slug
          })
        }

        if (hasComposite && parsed.intelligenceIndex !== null && pinnedVersion !== null) {
          composites.push({
            point_id: sanitizeSlug(`comp-aa-${pinnedVersion}-${canonicalModelId}-${capturedDate}`, 118),
            model_id: canonicalModelId,
            index_id: 'aa_intelligence',
            index_version: pinnedVersion,
            value: parsed.intelligenceIndex,
            ci_low: null,
            ci_high: null,
            vote_count: null,
            elicitation_mode: null,
            observed_at: capturedDate,
            source_id: sourceId
          })
        }

        if (hasPricingOrPerf) {
          pricingPerf.push({
            point_id: sanitizeSlug(`price-aa-${canonicalModelId}-${capturedDate}`, 118),
            model_id: canonicalModelId,
            provider_host: ARTIFICIAL_ANALYSIS_PROVIDER_ID,
            observed_at: capturedDate,
            price_input_per_m_usd: parsed.priceInputPerMUsd,
            price_output_per_m_usd: parsed.priceOutputPerMUsd,
            price_cached_input_per_m_usd: parsed.priceCachedInputPerMUsd,
            blended_3to1_usd: parsed.blended3To1Usd,
            throughput_tok_s: parsed.throughputTokS,
            ttft_ms: parsed.ttftMs,
            is_dynamic_sentinel: false,
            source_id: sourceId
          })
        }

        ctx.prisma.recordIncluded(1)
      }

      return {
        tables: {
          sources,
          aliases,
          ...(composites.length > 0 ? { composites } : {}),
          ...(pricingPerf.length > 0 ? { pricing_perf: pricingPerf } : {})
        },
        databasesQueried: [ARTIFICIAL_ANALYSIS_PROVIDER_ID],
        searchQueryExact: `GET ${modelsUrl} (pages=${rawPages.length}, tier=${tierLabel}, version=${pinnedVersion ?? 'unversioned'})`
      }
    }
  }
}

export const artificialAnalysisAdapter: SyncAdapter = createArtificialAnalysisAdapter()
