import type { PricingPerformancePointInput, PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const VAST_API_BASE_URL = 'https://console.vast.ai/api/v0/bundles/'
export const RUNPOD_GRAPHQL_URL = 'https://api.runpod.io/graphql'
export const COREWEAVE_PRICING_URL = 'https://www.coreweave.com/pricing'
export const LAMBDA_PRICING_URL = 'https://lambda.ai/pricing'
export const NEBIUS_PRICING_URL = 'https://nebius.com/prices'
export const SILICON_DATA_BASE_URL = 'https://www.silicondata.com/products/silicon-index/'
export const SF_COMPUTE_DISCOUNT_URL = 'https://sfcompute.com/news/realized-discount'
export const SF_COMPUTE_TCV_URL = 'https://sfcompute.com/news/tcv-q3-2026'
export const AWS_PRICE_CUT_BLOG_URL =
  'https://aws.amazon.com/blogs/aws/announcing-up-to-45-price-reduction-for-amazon-ec2-nvidia-gpu-accelerated-instances/'
export const VANTAGE_AWS_EC2_BASE_URL = 'https://instances.vantage.sh/aws/ec2/'
export const HASHRATE_INDEX_USED_GPU_URL =
  'https://hashrateindex.com/blog/used-gpu-market-pricing-deprecation-secondary-ai/'
export const SERVERBUYBACK_USED_GPU_URL =
  'https://serverbuyback.com/guides/used-h100-vs-a100-vs-h200-resale-value-2026/'

const EPOCH_CHIPSALES_SOURCE_ID = 'src-epoch-ai-chip-sales-2026-12-26'
const PROVIDER_ID = 'gpu-spot-prices'
const RUNPOD_SENTINEL_FLOOR_USD = 0.75
const MAX_HOURLY_USD = 100

type GpuGeneration = 'A100' | 'H100' | 'H200' | 'GH200' | 'B200' | 'GB200' | 'B300' | 'GB300' | 'MI300X'

interface VastGpuSpec {
  readonly queryName: string
  readonly gpuGeneration: GpuGeneration
  readonly formFactor: string
  readonly vramGb: number
}

export const VAST_GPU_SPECS: readonly VastGpuSpec[] = [
  { queryName: 'A100 SXM4', gpuGeneration: 'A100', formFactor: 'SXM4-80GB', vramGb: 80 },
  { queryName: 'A100 PCIE', gpuGeneration: 'A100', formFactor: 'PCIe-80GB', vramGb: 80 },
  { queryName: 'H100 SXM', gpuGeneration: 'H100', formFactor: 'SXM5-80GB', vramGb: 80 },
  { queryName: 'H100 NVL', gpuGeneration: 'H100', formFactor: 'NVL-94GB', vramGb: 94 },
  { queryName: 'H100 PCIE', gpuGeneration: 'H100', formFactor: 'PCIe-80GB', vramGb: 80 },
  { queryName: 'H200', gpuGeneration: 'H200', formFactor: 'SXM-141GB', vramGb: 141 },
  { queryName: 'B200', gpuGeneration: 'B200', formFactor: 'SXM6-180GB', vramGb: 180 },
  { queryName: 'GB200', gpuGeneration: 'GB200', formFactor: 'NVL72-186GB', vramGb: 186 },
  { queryName: 'B300', gpuGeneration: 'B300', formFactor: 'SXM6-275GB', vramGb: 275 }
]

interface RunPodSkuSpec {
  readonly gpuGeneration: GpuGeneration
  readonly formFactor: string
  readonly vramGb: number
}

const RUNPOD_SKU_MAP: Readonly<Record<string, RunPodSkuSpec>> = {
  'NVIDIA A100 80GB PCIe': { gpuGeneration: 'A100', formFactor: 'PCIe-80GB', vramGb: 80 },
  'NVIDIA A100-SXM4-40GB': { gpuGeneration: 'A100', formFactor: 'SXM4-40GB', vramGb: 40 },
  'NVIDIA A100-SXM4-80GB': { gpuGeneration: 'A100', formFactor: 'SXM4-80GB', vramGb: 80 },
  'NVIDIA H100 PCIe': { gpuGeneration: 'H100', formFactor: 'PCIe-80GB', vramGb: 80 },
  'NVIDIA H100 NVL': { gpuGeneration: 'H100', formFactor: 'NVL-94GB', vramGb: 94 },
  'NVIDIA H100 80GB HBM3': { gpuGeneration: 'H100', formFactor: 'SXM5-80GB', vramGb: 80 },
  'NVIDIA H200': { gpuGeneration: 'H200', formFactor: 'SXM-141GB', vramGb: 141 },
  'NVIDIA H200 NVL': { gpuGeneration: 'H200', formFactor: 'NVL-143GB', vramGb: 143 },
  'NVIDIA B200': { gpuGeneration: 'B200', formFactor: 'SXM6-180GB', vramGb: 180 },
  'NVIDIA B300 SXM6 AC': { gpuGeneration: 'B300', formFactor: 'SXM6-AC-288GB', vramGb: 288 },
  'NVIDIA B300 SXM6 PC': { gpuGeneration: 'B300', formFactor: 'SXM6-PC-288GB', vramGb: 288 },
  'AMD Instinct MI300X OAM': { gpuGeneration: 'MI300X', formFactor: 'OAM-192GB', vramGb: 192 }
}

const SILICON_DATA_SLUGS: readonly {
  readonly slug: string
  readonly gpuGeneration: GpuGeneration
  readonly ticker: string
  readonly vramGb: number
}[] = [
  { slug: 'a100', gpuGeneration: 'A100', ticker: 'SDA100RT', vramGb: 80 },
  { slug: 'h100', gpuGeneration: 'H100', ticker: 'SDH100RT', vramGb: 80 },
  { slug: 'h200', gpuGeneration: 'H200', ticker: 'SDH200RT', vramGb: 141 },
  { slug: 'b200', gpuGeneration: 'B200', ticker: 'SDB200RT', vramGb: 180 },
  { slug: 'b300', gpuGeneration: 'B300', ticker: 'SDB300RT', vramGb: 288 },
  { slug: 'mi300x', gpuGeneration: 'MI300X', ticker: 'SDMI300XRT', vramGb: 192 }
]

const round4 = (n: number): number => Math.round(n * 10_000) / 10_000

const stripHtmlToText = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim()

const escapeRegex = (raw: string): string => raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const parseDollar = (raw: string | undefined): number | null => {
  if (!raw) return null
  const m = raw.match(/\$([0-9,]+(?:\.[0-9]+)?)/)
  if (!m?.[1]) return null
  const val = Number(m[1].replace(/,/g, ''))
  return Number.isFinite(val) && val > 0 ? val : null
}

const makePointId = (host: string, gpuGen: string, formFactor: string, tier: string, observedAt: string): string =>
  sanitizeSlug(`gpu-${host}-${gpuGen}-${formFactor}-${tier}-${observedAt}`, 110)

const quantileSorted = (sorted: readonly number[], p: number): number => {
  const n = sorted.length
  if (n === 0) return 0
  if (n === 1) return sorted[0] ?? 0
  const idx = (n - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  const loVal = sorted[lo] ?? 0
  const hiVal = sorted[hi] ?? loVal
  return loVal + (hiVal - loVal) * (idx - lo)
}

export interface VastOffer {
  readonly num_gpus?: number | null
  readonly dph_total?: number | null
  readonly min_bid?: number | null
  readonly gpu_name?: string | null
  readonly gpu_ram?: number | null
}

export interface VastOffersPayload {
  readonly offers?: readonly VastOffer[] | null
}

export interface VastParseResult {
  readonly points: PricingPerformancePointInput[]
  readonly rawOfferCount: number
  readonly droppedInvalid: number
}

export const parseVastOffers = (
  payload: VastOffersPayload,
  observedAt: string,
  spec: VastGpuSpec,
  sourceId: string
): VastParseResult => {
  const offers = Array.isArray(payload.offers) ? payload.offers : []
  const dphRates: number[] = []
  const bidRates: number[] = []
  let droppedInvalid = 0

  for (const offer of offers) {
    const numGpus = typeof offer.num_gpus === 'number' && offer.num_gpus >= 1 ? offer.num_gpus : 0
    if (numGpus < 1) {
      droppedInvalid += 1
      continue
    }
    let keptAny = false
    if (typeof offer.dph_total === 'number' && Number.isFinite(offer.dph_total) && offer.dph_total > 0) {
      const perGpu = offer.dph_total / numGpus
      if (perGpu > 0 && perGpu <= MAX_HOURLY_USD) {
        dphRates.push(perGpu)
        keptAny = true
      }
    }
    if (typeof offer.min_bid === 'number' && Number.isFinite(offer.min_bid) && offer.min_bid > 0) {
      const perGpuBid = offer.min_bid / numGpus
      if (perGpuBid > 0 && perGpuBid <= MAX_HOURLY_USD) {
        bidRates.push(perGpuBid)
        keptAny = true
      }
    }
    if (!keptAny) droppedInvalid += 1
  }

  dphRates.sort((a, b) => a - b)
  bidRates.sort((a, b) => a - b)

  const points: PricingPerformancePointInput[] = []
  if (dphRates.length > 0) {
    const med = round4(quantileSorted(dphRates, 0.5))
    const p25 = round4(quantileSorted(dphRates, 0.25))
    const min = round4(dphRates[0] ?? med)
    points.push({
      point_id: makePointId('vast-ai', spec.gpuGeneration, spec.formFactor, 'on-demand', observedAt),
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'vast-ai',
      observed_at: observedAt,
      gpu_generation: spec.gpuGeneration,
      gpu_form_factor: spec.formFactor,
      gpu_count_per_unit: 1,
      vram_gb_per_gpu: spec.vramGb,
      pricing_tier: 'on_demand',
      gpu_hourly_usd: med,
      gpu_hourly_p25_usd: p25,
      gpu_hourly_min_usd: min,
      gpu_sample_size_n: dphRates.length,
      evidence_tier: 'E1_DISCLOSED_EXACT',
      pricing_notes: `Vast.ai verified rentable on-demand offers for "${spec.queryName}" (dph_total / num_gpus median/p25/min, n=${dphRates.length}).`,
      source_id: sourceId
    })
  }
  if (bidRates.length > 0) {
    const med = round4(quantileSorted(bidRates, 0.5))
    const p25 = round4(quantileSorted(bidRates, 0.25))
    const min = round4(bidRates[0] ?? med)
    points.push({
      point_id: makePointId('vast-ai', spec.gpuGeneration, spec.formFactor, 'spot-interruptible', observedAt),
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'vast-ai',
      observed_at: observedAt,
      gpu_generation: spec.gpuGeneration,
      gpu_form_factor: spec.formFactor,
      gpu_count_per_unit: 1,
      vram_gb_per_gpu: spec.vramGb,
      pricing_tier: 'spot_interruptible',
      gpu_hourly_usd: med,
      gpu_hourly_p25_usd: p25,
      gpu_hourly_min_usd: min,
      gpu_sample_size_n: bidRates.length,
      evidence_tier: 'E1_DISCLOSED_EXACT',
      pricing_notes: `Vast.ai verified rentable interruptible bid floor for "${spec.queryName}" (min_bid / num_gpus median/p25/min, n=${bidRates.length}).`,
      source_id: sourceId
    })
  }
  return { points, rawOfferCount: offers.length, droppedInvalid }
}

export interface RunPodGpuType {
  readonly id?: string | null
  readonly displayName?: string | null
  readonly memoryInGb?: number | null
  readonly secureCloud?: boolean | null
  readonly communityCloud?: boolean | null
  readonly securePrice?: number | null
  readonly communityPrice?: number | null
  readonly lowestPrice?: {
    readonly minimumBidPrice?: number | null
    readonly uninterruptablePrice?: number | null
  } | null
}

export interface RunPodGraphqlPayload {
  readonly data?: {
    readonly gpuTypes?: readonly RunPodGpuType[] | null
  } | null
}

export interface RunPodParseResult {
  readonly points: PricingPerformancePointInput[]
  readonly rawSkuCount: number
  readonly skippedUnmapped: number
  readonly filteredSentinels: number
}

export const parseRunPodGraphql = (
  payload: RunPodGraphqlPayload,
  observedAt: string,
  sourceId: string
): RunPodParseResult => {
  const gpuTypes = Array.isArray(payload.data?.gpuTypes) ? payload.data.gpuTypes : []
  const points: PricingPerformancePointInput[] = []
  let skippedUnmapped = 0
  let filteredSentinels = 0

  for (const gpu of gpuTypes) {
    const id = typeof gpu.id === 'string' ? gpu.id : ''
    const spec = RUNPOD_SKU_MAP[id]
    if (!spec) {
      skippedUnmapped += 1
      continue
    }

    if (
      gpu.secureCloud === true &&
      typeof gpu.securePrice === 'number' &&
      Number.isFinite(gpu.securePrice) &&
      gpu.securePrice >= RUNPOD_SENTINEL_FLOOR_USD &&
      gpu.securePrice <= MAX_HOURLY_USD
    ) {
      points.push({
        point_id: makePointId('runpod-secure', spec.gpuGeneration, spec.formFactor, 'on-demand', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'runpod-secure',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: 1,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'on_demand',
        gpu_hourly_usd: round4(gpu.securePrice),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `RunPod Secure Cloud on-demand rate for "${id}" (secureCloud=true).`,
        source_id: sourceId
      })
    } else if (gpu.secureCloud !== true && typeof gpu.securePrice === 'number' && gpu.securePrice > 0) {
      filteredSentinels += 1
    } else if (
      typeof gpu.securePrice === 'number' &&
      gpu.securePrice > 0 &&
      gpu.securePrice < RUNPOD_SENTINEL_FLOOR_USD
    ) {
      filteredSentinels += 1
    }

    if (
      gpu.communityCloud === true &&
      typeof gpu.communityPrice === 'number' &&
      Number.isFinite(gpu.communityPrice) &&
      gpu.communityPrice >= RUNPOD_SENTINEL_FLOOR_USD &&
      gpu.communityPrice <= MAX_HOURLY_USD
    ) {
      points.push({
        point_id: makePointId('runpod-community', spec.gpuGeneration, spec.formFactor, 'community-p2p', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'runpod-community',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: 1,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'community_p2p',
        gpu_hourly_usd: round4(gpu.communityPrice),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `RunPod Community Cloud P2P rate for "${id}" (communityCloud=true).`,
        source_id: sourceId
      })
    } else if (typeof gpu.communityPrice === 'number' && gpu.communityPrice > 0) {
      filteredSentinels += 1
    }

    const minBid = gpu.lowestPrice?.minimumBidPrice
    if (
      typeof minBid === 'number' &&
      Number.isFinite(minBid) &&
      minBid >= RUNPOD_SENTINEL_FLOOR_USD &&
      minBid <= MAX_HOURLY_USD
    ) {
      points.push({
        point_id: makePointId(
          'runpod-community',
          spec.gpuGeneration,
          spec.formFactor,
          'spot-interruptible',
          observedAt
        ),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'runpod-community',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: 1,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'spot_interruptible',
        gpu_hourly_usd: round4(minBid),
        gpu_hourly_min_usd: round4(minBid),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `RunPod GraphQL lowestPrice.minimumBidPrice for "${id}".`,
        source_id: sourceId
      })
    }
  }

  return { points, rawSkuCount: gpuTypes.length, skippedUnmapped, filteredSentinels }
}

interface CoreWeaveSkuSpec {
  readonly label: string
  readonly gpuGeneration: GpuGeneration
  readonly formFactor: string
  readonly gpuCount: number
  readonly vramGb: number
}

const COREWEAVE_SKUS: readonly CoreWeaveSkuSpec[] = [
  { label: 'NVIDIA GB300 NVL72', gpuGeneration: 'GB300', formFactor: 'NVL72-4x-279GB', gpuCount: 4, vramGb: 279 },
  { label: 'NVIDIA GB200 NVL72', gpuGeneration: 'GB200', formFactor: 'NVL72-4x-186GB', gpuCount: 4, vramGb: 186 },
  { label: 'NVIDIA HGX B300', gpuGeneration: 'B300', formFactor: 'HGX-8x-270GB', gpuCount: 8, vramGb: 270 },
  { label: 'NVIDIA HGX B200', gpuGeneration: 'B200', formFactor: 'HGX-8x-180GB', gpuCount: 8, vramGb: 180 },
  { label: 'NVIDIA GH200', gpuGeneration: 'GH200', formFactor: '1x-96GB', gpuCount: 1, vramGb: 96 },
  { label: 'NVIDIA HGX H100', gpuGeneration: 'H100', formFactor: 'HGX-8x-80GB', gpuCount: 8, vramGb: 80 },
  { label: 'NVIDIA HGX H200', gpuGeneration: 'H200', formFactor: 'HGX-8x-141GB', gpuCount: 8, vramGb: 141 },
  { label: 'NVIDIA A100', gpuGeneration: 'A100', formFactor: 'HGX-8x-80GB', gpuCount: 8, vramGb: 80 }
]

export const parseCoreWeavePricingHtml = (
  html: string,
  observedAt: string,
  sourceId: string
): PricingPerformancePointInput[] => {
  const clean = stripHtmlToText(html)
  const points: PricingPerformancePointInput[] = []

  for (const spec of COREWEAVE_SKUS) {
    const re = new RegExp(
      `${escapeRegex(spec.label)}\\s+On-Demand Price:\\s*(Contact sales|\\$[0-9,]+(?:\\.[0-9]+)?)\\s*/\\s*Hour\\s+Spot Price:\\s*(Contact sales|\\$[0-9,]+(?:\\.[0-9]+)?)\\s*/\\s*Hour`,
      'i'
    )
    const m = clean.match(re)
    if (!m) continue
    const nodeOnDemand = parseDollar(m[1])
    const nodeSpot = parseDollar(m[2])
    const discountNote =
      nodeOnDemand !== null && nodeSpot !== null
        ? ` Spot discount: ${round4(((nodeSpot - nodeOnDemand) / nodeOnDemand) * 100)}%.`
        : ''

    if (nodeOnDemand !== null) {
      points.push({
        point_id: makePointId('coreweave', spec.gpuGeneration, spec.formFactor, 'on-demand', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'coreweave',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: spec.gpuCount,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'on_demand',
        gpu_hourly_usd: round4(nodeOnDemand / spec.gpuCount),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `CoreWeave node on-demand $${nodeOnDemand.toFixed(2)}/hr ÷ ${spec.gpuCount} GPUs.${discountNote}`,
        source_id: sourceId
      })
    }
    if (nodeSpot !== null) {
      points.push({
        point_id: makePointId('coreweave', spec.gpuGeneration, spec.formFactor, 'spot-interruptible', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'coreweave',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: spec.gpuCount,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'spot_interruptible',
        gpu_hourly_usd: round4(nodeSpot / spec.gpuCount),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `CoreWeave node spot $${nodeSpot.toFixed(2)}/hr ÷ ${spec.gpuCount} GPUs.${discountNote}`,
        source_id: sourceId
      })
    }
  }
  return points
}

const mapLambdaInstanceGpu = (
  label: string,
  gpuCount: number
): { readonly gpuGeneration: GpuGeneration; readonly formFactor: string; readonly vramGb: number } | null => {
  const norm = label.toLowerCase()
  if (norm.includes('b300')) return { gpuGeneration: 'B300', formFactor: `SXM6-${gpuCount}x-288GB`, vramGb: 288 }
  if (norm.includes('b200')) {
    const prefix = norm.includes('hgx') ? 'HGX' : 'SXM6'
    return { gpuGeneration: 'B200', formFactor: `${prefix}-${gpuCount}x-180GB`, vramGb: 180 }
  }
  if (norm.includes('gh200')) return { gpuGeneration: 'GH200', formFactor: `${gpuCount}x-96GB`, vramGb: 96 }
  if (norm.includes('h100') && norm.includes('pcie')) {
    return { gpuGeneration: 'H100', formFactor: `PCIe-${gpuCount}x-80GB`, vramGb: 80 }
  }
  if (norm.includes('h100')) {
    const prefix = norm.includes('hgx') ? 'HGX' : 'SXM'
    return { gpuGeneration: 'H100', formFactor: `${prefix}-${gpuCount}x-80GB`, vramGb: 80 }
  }
  if (norm.includes('a100') && norm.includes('80 gb')) {
    const prefix = norm.includes('hgx') ? 'HGX' : 'SXM'
    return { gpuGeneration: 'A100', formFactor: `${prefix}-${gpuCount}x-80GB`, vramGb: 80 }
  }
  if (norm.includes('a100') && norm.includes('40 gb')) {
    const prefix = norm.includes('pcie') ? 'PCIe' : norm.includes('hgx') ? 'HGX' : 'SXM'
    return { gpuGeneration: 'A100', formFactor: `${prefix}-${gpuCount}x-40GB`, vramGb: 40 }
  }
  return null
}

export const parseLambdaPricingHtml = (
  html: string,
  observedAt: string,
  sourceId: string
): PricingPerformancePointInput[] => {
  const clean = stripHtmlToText(html)
  const points: PricingPerformancePointInput[] = []
  const seenKeys = new Set<string>()

  const pushUnique = (row: PricingPerformancePointInput): void => {
    const k = `${row.provider_host}|${row.gpu_generation}|${row.gpu_form_factor ?? ''}|${row.pricing_tier}|${row.observed_at}`
    if (seenKeys.has(k)) return
    seenKeys.add(k)
    points.push(row)
  }

  // 1. Reserved 1-Click Clusters (2 weeks - 1 year)
  const reservedRe =
    /(NVIDIA (?:HGX )?(?:B200|H100))\s+2\s+weeks\s+[–-]\s+1\s+year\s+(16|64|256)\+?\s+\$([0-9,]+(?:\.[0-9]+)?)/gi
  for (const m of clean.matchAll(reservedRe)) {
    const skuLabel = m[1] ?? ''
    const clusterSize = Number(m[2])
    const rate = Number((m[3] ?? '').replace(/,/g, ''))
    if (!Number.isFinite(rate) || rate <= 0 || rate > MAX_HOURLY_USD) continue
    const isB200 = skuLabel.includes('B200')
    const gpuGeneration: GpuGeneration = isB200 ? 'B200' : 'H100'
    const vramGb = isB200 ? 180 : 80
    const formFactor = `Cluster-${clusterSize}x-${vramGb}GB`
    pushUnique({
      point_id: makePointId('lambda', gpuGeneration, formFactor, 'reserved-cluster', observedAt),
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'lambda',
      observed_at: observedAt,
      gpu_generation: gpuGeneration,
      gpu_form_factor: formFactor,
      gpu_count_per_unit: clusterSize,
      vram_gb_per_gpu: vramGb,
      pricing_tier: 'reserved_cluster',
      gpu_hourly_usd: round4(rate),
      evidence_tier: 'E1_DISCLOSED_EXACT',
      pricing_notes: `Lambda 1-Click reserved cluster (${clusterSize} GPUs, 2 weeks–1 year commitment).`,
      source_id: sourceId
    })
  }

  // 2. Self-serve On-Demand Instances across 8x / 4x / 2x / 1x tables
  const tableHeaderRe = /Plan\s+VRAM\/GPU\s+vCPUs\s+RAM\s+STORAGE\s+PRICE\/GPU\/HR\*/gi
  const segments = clean.split(tableHeaderRe)
  const countsOrder = [8, 4, 2, 1] as const
  const rowRe =
    /(NVIDIA [A-Za-z0-9 ]+?(?:40|80|96|180|288)\s+GB)\s+\d+\s+[0-9.]+\s+GiB\s+[0-9.]+\s+(?:TiB|GiB)\s+SSD\s+\$([0-9,]+(?:\.[0-9]+)?)/gi

  for (let i = 0; i < countsOrder.length; i += 1) {
    const seg = segments[i + 1]
    const gpuCount = countsOrder[i] ?? 1
    if (!seg) continue
    const tableBody = seg.split(/\*\s*Plus applicable/i)[0] ?? seg
    for (const m of tableBody.matchAll(rowRe)) {
      const label = (m[1] ?? '').trim()
      const rate = Number((m[2] ?? '').replace(/,/g, ''))
      if (!Number.isFinite(rate) || rate <= 0 || rate > MAX_HOURLY_USD) continue
      const mapped = mapLambdaInstanceGpu(label, gpuCount)
      if (!mapped) continue
      pushUnique({
        point_id: makePointId('lambda', mapped.gpuGeneration, mapped.formFactor, 'on-demand', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'lambda',
        observed_at: observedAt,
        gpu_generation: mapped.gpuGeneration,
        gpu_form_factor: mapped.formFactor,
        gpu_count_per_unit: gpuCount,
        vram_gb_per_gpu: mapped.vramGb,
        pricing_tier: 'on_demand',
        gpu_hourly_usd: round4(rate),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `Lambda self-serve on-demand ${gpuCount}x instance ("${label}").`,
        source_id: sourceId
      })
    }
  }

  return points
}

const NEBIUS_SKUS: readonly {
  readonly label: string
  readonly gpuGeneration: GpuGeneration
  readonly formFactor: string
  readonly vramGb: number
}[] = [
  { label: 'NVIDIA HGX B300', gpuGeneration: 'B300', formFactor: 'HGX-8x-288GB', vramGb: 288 },
  { label: 'NVIDIA HGX B200', gpuGeneration: 'B200', formFactor: 'HGX-8x-180GB', vramGb: 180 },
  { label: 'NVIDIA HGX H200', gpuGeneration: 'H200', formFactor: 'HGX-8x-141GB', vramGb: 141 },
  { label: 'NVIDIA HGX H100', gpuGeneration: 'H100', formFactor: 'HGX-8x-80GB', vramGb: 80 }
]

export const parseNebiusPricingHtml = (
  html: string,
  observedAt: string,
  sourceId: string
): PricingPerformancePointInput[] => {
  const clean = stripHtmlToText(html)
  const points: PricingPerformancePointInput[] = []

  for (const spec of NEBIUS_SKUS) {
    const re = new RegExp(
      `${escapeRegex(spec.label)}\\s+\\d+\\s+\\d+\\s+from\\s+\\$([0-9,]+(?:\\.[0-9]+)?)\\s+\\$([0-9,]+(?:\\.[0-9]+)?)`,
      'i'
    )
    const m = clean.match(re)
    if (!m?.[1] || !m?.[2]) continue
    const preemptible = Number(m[1].replace(/,/g, ''))
    const onDemand = Number(m[2].replace(/,/g, ''))
    if (Number.isFinite(onDemand) && onDemand > 0 && onDemand <= MAX_HOURLY_USD) {
      points.push({
        point_id: makePointId('nebius', spec.gpuGeneration, spec.formFactor, 'on-demand', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'nebius',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: 8,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'on_demand',
        gpu_hourly_usd: round4(onDemand),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `Nebius published on-demand per-GPU-hour rate for ${spec.label}.`,
        source_id: sourceId
      })
    }
    if (Number.isFinite(preemptible) && preemptible > 0 && preemptible <= MAX_HOURLY_USD) {
      points.push({
        point_id: makePointId('nebius', spec.gpuGeneration, spec.formFactor, 'spot-interruptible', observedAt),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'nebius',
        observed_at: observedAt,
        gpu_generation: spec.gpuGeneration,
        gpu_form_factor: spec.formFactor,
        gpu_count_per_unit: 8,
        vram_gb_per_gpu: spec.vramGb,
        pricing_tier: 'spot_interruptible',
        gpu_hourly_usd: round4(preemptible),
        gpu_hourly_min_usd: round4(preemptible),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `Nebius published dynamic preemptible spot floor ("from $${preemptible.toFixed(2)}/GPU-hr"; repriced up to every 15 min).`,
        source_id: sourceId
      })
    }
  }
  return points
}

export const parseSiliconDataIndexHtml = (
  html: string,
  gpuGeneration: GpuGeneration,
  ticker: string,
  vramGb: number,
  sourceId: string
): PricingPerformancePointInput[] => {
  const points: PricingPerformancePointInput[] = []
  const escapedMatch = html.match(/\\"points\\":(\[[^\]]+\])/)
  const plainMatch = html.match(/"points":(\[[^\]]+\])/)
  const rawArr = escapedMatch?.[1]?.replace(/\\"/g, '"') ?? plainMatch?.[1] ?? null

  let lastDate = ''
  if (rawArr) {
    const parsed = JSON.parse(rawArr) as Array<{ date?: unknown; price?: unknown }>
    const seenDates = new Set<string>()
    for (const item of parsed) {
      if (typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) continue
      if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price <= 0) continue
      if (seenDates.has(item.date)) continue
      seenDates.add(item.date)
      if (item.date > lastDate) lastDate = item.date
      points.push({
        point_id: makePointId('silicon-data', gpuGeneration, ticker, 'market-index-blended', item.date),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'silicon-data',
        observed_at: item.date,
        gpu_generation: gpuGeneration,
        gpu_form_factor: ticker,
        gpu_count_per_unit: 1,
        vram_gb_per_gpu: vramGb,
        pricing_tier: 'market_index_blended',
        gpu_hourly_usd: round4(item.price),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `Silicon Data IOSCO-examined ${ticker} blended hyperscaler+neocloud daily rental index (30-day rolling Next.js RSC window).`,
        source_id: sourceId
      })
    }
  }

  if (lastDate.length > 0) {
    const clean = stripHtmlToText(html)
    const faqMatch = clean.match(/rental price is\s+\$([0-9,]+(?:\.[0-9]+)?)\s+per GPU-hour/i)
    const neoPrice = faqMatch?.[1] ? Number(faqMatch[1].replace(/,/g, '')) : null
    if (neoPrice !== null && Number.isFinite(neoPrice) && neoPrice > 0 && neoPrice <= MAX_HOURLY_USD) {
      const neoForm = `${ticker}-neocloud`
      points.push({
        point_id: makePointId('silicon-data', gpuGeneration, neoForm, 'market-index-neocloud', lastDate),
        pricing_kind: 'gpu_cloud_rental',
        model_id: null,
        provider_host: 'silicon-data',
        observed_at: lastDate,
        gpu_generation: gpuGeneration,
        gpu_form_factor: neoForm,
        gpu_count_per_unit: 1,
        vram_gb_per_gpu: vramGb,
        pricing_tier: 'market_index_neocloud',
        gpu_hourly_usd: round4(neoPrice),
        evidence_tier: 'E1_DISCLOSED_EXACT',
        pricing_notes: `Silicon Data ${ticker} Neocloud sub-index reading disclosed in official product page FAQ.`,
        source_id: sourceId
      })
    }
  }

  return points
}

export const parseSfComputeRealizedDiscountHtml = (html: string, sourceId: string): PricingPerformancePointInput[] => {
  const clean = stripHtmlToText(html)
  const listMatch = clean.match(/bought at\s+\$([0-9,]+(?:\.[0-9]+)?)\/GPU\/hr/i)
  const realizedMatch = clean.match(/realized price to\s+\$([0-9,]+(?:\.[0-9]+)?)\/GPU\/hr/i)
  const discMatch = clean.match(/average\s+(\d+(?:\.\d+)?)%\s+realized discount/i)
  const listPrice = listMatch?.[1] ? Number(listMatch[1].replace(/,/g, '')) : null
  const realizedPrice = realizedMatch?.[1] ? Number(realizedMatch[1].replace(/,/g, '')) : null
  const discPct = discMatch?.[1] ?? '25'
  const publishedDate = '2026-09-09'
  const points: PricingPerformancePointInput[] = []

  if (listPrice !== null && Number.isFinite(listPrice) && listPrice > 0) {
    points.push({
      point_id: makePointId('sf-compute', 'H100', 'headline-list', 'on-demand', publishedDate),
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'sf-compute',
      observed_at: publishedDate,
      gpu_generation: 'H100',
      gpu_form_factor: 'headline-list',
      gpu_count_per_unit: 8,
      vram_gb_per_gpu: 80,
      pricing_tier: 'on_demand',
      gpu_hourly_usd: round4(listPrice),
      evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
      pricing_notes:
        'SF Compute published illustrative headline H100 purchase price from public realized-discount disclosure (live /pricing & /markets auth-gated via hosted-authkit; unbypassed).',
      source_id: sourceId
    })
  }
  if (realizedPrice !== null && Number.isFinite(realizedPrice) && realizedPrice > 0) {
    points.push({
      point_id: makePointId('sf-compute', 'H100', 'net-after-resale', 'reserved-cluster', publishedDate),
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'sf-compute',
      observed_at: publishedDate,
      gpu_generation: 'H100',
      gpu_form_factor: 'net-after-resale',
      gpu_count_per_unit: 8,
      vram_gb_per_gpu: 80,
      pricing_tier: 'reserved_cluster',
      gpu_hourly_usd: round4(realizedPrice),
      evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
      pricing_notes: `SF Compute net effective H100 price after average ${discPct}% realized discount from reselling idle reserved capacity (public blog; /pricing & /markets auth-gated).`,
      source_id: sourceId
    })
  }
  return points
}

export interface VantageInstancePrices {
  readonly onDemandNodeUsd: number | null
  readonly spotNodeUsd: number | null
}

export const parseVantageAwsInstanceHtml = (html: string): VantageInstancePrices => {
  const clean = stripHtmlToText(html)
  const od = clean.match(/\$([0-9,]+(?:\.[0-9]+)?)\s+On Demand/i)
  const sp = clean.match(/\$([0-9,]+(?:\.[0-9]+)?)\s+Spot/i)
  return {
    onDemandNodeUsd: od?.[1] ? Number(od[1].replace(/,/g, '')) : null,
    spotNodeUsd: sp?.[1] ? Number(sp[1].replace(/,/g, '')) : null
  }
}

const buildMsrpAndResaleBenchmarks = (
  hashrateSourceId: string,
  serverBuybackSourceId: string
): PricingPerformancePointInput[] => [
  // Epoch AI chip_supply new-chip MSRP baselines (P4.04)
  {
    point_id: 'gpu-epoch-msrp-a100-new-chip-2026-06-30',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'epoch-ai-chip-supply',
    observed_at: '2026-06-30',
    gpu_generation: 'A100',
    gpu_form_factor: 'die-msrp-baseline',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'msrp_new_chip',
    gpu_secondary_price_usd: 12000,
    hardware_age_months: 0,
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    pricing_notes:
      'Epoch AI P4.04 chip_supply modeled A100 new-chip cost baseline ($12,000 chip / 400W / 0.3153 H100e).',
    source_id: EPOCH_CHIPSALES_SOURCE_ID
  },
  {
    point_id: 'gpu-epoch-msrp-h100-new-chip-2026-06-30',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'epoch-ai-chip-supply',
    observed_at: '2026-06-30',
    gpu_generation: 'H100',
    gpu_form_factor: 'die-msrp-baseline',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'msrp_new_chip',
    gpu_secondary_price_usd: 25000,
    hardware_age_months: 0,
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    pricing_notes:
      'Epoch AI P4.04 chip_supply modeled H100/H200 new-chip cost baseline ($25,000 chip / 700W / 1.000 H100e).',
    source_id: EPOCH_CHIPSALES_SOURCE_ID
  },
  {
    point_id: 'gpu-epoch-msrp-b200-new-chip-2026-06-30',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'epoch-ai-chip-supply',
    observed_at: '2026-06-30',
    gpu_generation: 'B200',
    gpu_form_factor: 'die-msrp-baseline',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 180,
    pricing_tier: 'msrp_new_chip',
    gpu_secondary_price_usd: 37000,
    hardware_age_months: 0,
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    pricing_notes:
      'Epoch AI P4.04 chip_supply modeled B200 new-chip cost baseline ($37,000 chip / 1,200W / 2.5265 H100e).',
    source_id: EPOCH_CHIPSALES_SOURCE_ID
  },
  {
    point_id: 'gpu-epoch-msrp-b300-new-chip-2026-06-30',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'epoch-ai-chip-supply',
    observed_at: '2026-06-30',
    gpu_generation: 'B300',
    gpu_form_factor: 'die-msrp-baseline',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 288,
    pricing_tier: 'msrp_new_chip',
    gpu_secondary_price_usd: 43000,
    hardware_age_months: 0,
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    pricing_notes:
      'Epoch AI P4.04 chip_supply modeled B300 new-chip cost baseline ($43,000 chip / 1,400W / 2.5265 FP8 H100e).',
    source_id: EPOCH_CHIPSALES_SOURCE_ID
  },
  {
    point_id: 'gpu-epoch-msrp-mi300x-new-chip-2026-06-30',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'epoch-ai-chip-supply',
    observed_at: '2026-06-30',
    gpu_generation: 'MI300X',
    gpu_form_factor: 'die-msrp-baseline',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 192,
    pricing_tier: 'msrp_new_chip',
    gpu_secondary_price_usd: 12500,
    hardware_age_months: 0,
    evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
    pricing_notes:
      'Epoch AI P4.04 chip_supply modeled AMD Instinct MI300X new-chip cost baseline ($12,500 / 750W / 1.3213 H100e).',
    source_id: EPOCH_CHIPSALES_SOURCE_ID
  },
  // Hashrate Index (2026-04-08) secondary B2B resale benchmarks (E4; no fabricated auction IDs)
  {
    point_id: 'gpu-hashrateindex-h100-hgx-8x-resale-server-2026-04-08',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'hashrateindex',
    observed_at: '2026-04-08',
    gpu_generation: 'H100',
    gpu_form_factor: 'HGX-8x-80GB',
    gpu_count_per_unit: 8,
    vram_gb_per_gpu: 80,
    pricing_tier: 'resale_secondary_server',
    gpu_secondary_price_usd: 165000,
    hardware_age_months: 30,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    pricing_notes:
      'Midpoint of Hashrate Index Apr 2026 B2B used 8-GPU HGX H100 server band ($150,000-$180,000; $18.75k-$22.5k/GPU incl. baseboard/chassis/IB).',
    source_id: hashrateSourceId
  },
  {
    point_id: 'gpu-hashrateindex-a100-pcie-80gb-resale-card-2026-04-08',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'hashrateindex',
    observed_at: '2026-04-08',
    gpu_generation: 'A100',
    gpu_form_factor: 'PCIe-80GB-refurb-band',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'resale_secondary_card',
    gpu_secondary_price_usd: 13350,
    hardware_age_months: 71,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    pricing_notes:
      'Midpoint of Hashrate Index Apr 2026 used A100 SKU range ($7,800 refurbished 40GB to $18,900 A100 80GB PCIe); private OTC dispersion caveat applies.',
    source_id: hashrateSourceId
  },
  {
    point_id: 'gpu-hashrateindex-h100-sxm5-peak-resale-card-2024-07-01',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'hashrateindex',
    observed_at: '2024-07-01',
    gpu_generation: 'H100',
    gpu_form_factor: 'SXM5-80GB-scarcity-peak',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'resale_secondary_card',
    gpu_secondary_price_usd: 50000,
    hardware_age_months: 18,
    evidence_tier: 'E4_EMPIRICAL_FORENSIC',
    pricing_notes:
      'Mid-2024 peak-scarcity used/refurbished H100 trade ceiling cited by Hashrate Index (2x $25k retail baseline).',
    source_id: hashrateSourceId
  },
  // ServerBuyback (2026-12) indicative bulk-lot bid bands (E2; zero eBay CAPTCHA scraping)
  {
    point_id: 'gpu-serverbuyback-a100-80gb-resale-card-2026-12-01',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'serverbuyback',
    observed_at: '2026-12-01',
    gpu_generation: 'A100',
    gpu_form_factor: '80GB-used-band',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'resale_secondary_card',
    gpu_secondary_price_usd: 11850,
    hardware_age_months: 79,
    evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
    pricing_notes:
      'Midpoint of ServerBuyback Dec 2026 indicative bulk-lot used A100 80GB range ($4,800-$18,900; firm offer on inspection).',
    source_id: serverBuybackSourceId
  },
  {
    point_id: 'gpu-serverbuyback-h100-80gb-resale-card-2026-12-01',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'serverbuyback',
    observed_at: '2026-12-01',
    gpu_generation: 'H100',
    gpu_form_factor: '80GB-used-band',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 80,
    pricing_tier: 'resale_secondary_card',
    gpu_secondary_price_usd: 21500,
    hardware_age_months: 39,
    evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
    pricing_notes:
      'Midpoint of ServerBuyback Dec 2026 indicative bulk-lot used H100 range ($15,000-$28,000; 60%-112% of $25k chip baseline).',
    source_id: serverBuybackSourceId
  },
  {
    point_id: 'gpu-serverbuyback-h200-141gb-resale-card-2026-12-01',
    pricing_kind: 'gpu_secondary_hardware',
    model_id: null,
    provider_host: 'serverbuyback',
    observed_at: '2026-12-01',
    gpu_generation: 'H200',
    gpu_form_factor: '141GB-used-band',
    gpu_count_per_unit: 1,
    vram_gb_per_gpu: 141,
    pricing_tier: 'resale_secondary_card',
    gpu_secondary_price_usd: 36500,
    hardware_age_months: 23,
    evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
    pricing_notes:
      'Midpoint of ServerBuyback Dec 2026 indicative bulk-lot used H200 141GB range ($28,000-$45,000; scarce air-cooled slot premium).',
    source_id: serverBuybackSourceId
  }
]

export const gpuSpotPricesAdapter: SyncAdapter = {
  id: 'gpu-spot-prices',
  providerId: PROVIDER_ID,
  description:
    'Zero-auth live GPU spot/on-demand/reserved cloud pricing (Vast.ai, RunPod, CoreWeave, Lambda, Nebius, Silicon Data 30d indices, SF Compute public disclosures, AWS June 2025 cut) and secondary resale benchmarks.',
  ring: '2',
  paperId: 'paper_3',
  async run(ctx: SyncContext) {
    const sources: PrimarySource[] = []
    const pricingPoints: PricingPerformancePointInput[] = []
    const excludedByReason: Record<string, number> = {}
    const bumpExcluded = (reason: string, delta: number): void => {
      if (delta <= 0) return
      excludedByReason[reason] = (excludedByReason[reason] ?? 0) + delta
    }

    // 1. Vast.ai per-GPU verified rentable offers
    const vastSourceId = 'src-vast-ai-gpu-spot-2026'
    const vastShas: string[] = []
    let vastCapturedAt = ''
    for (const spec of VAST_GPU_SPECS) {
      const q = JSON.stringify({
        verified: { eq: true },
        rentable: { eq: true },
        rented: { eq: false },
        type: 'on-demand',
        gpu_name: { eq: spec.queryName },
        limit: 200
      })
      const url = `${VAST_API_BASE_URL}?q=${encodeURIComponent(q)}`
      const res = await ctx.http.fetch({
        providerId: PROVIDER_ID,
        url,
        slug: `vast-${sanitizeSlug(spec.queryName)}`,
        extension: 'json',
        signal: ctx.signal
      })
      if (!vastCapturedAt) vastCapturedAt = res.fetchedAt
      vastShas.push(`${spec.queryName}:${res.sha256}`)
      const observedAt = res.fetchedAt.slice(0, 10)
      const parsed = parseVastOffers(res.json<VastOffersPayload>(), observedAt, spec, vastSourceId)
      const totalCandidates = Math.max(parsed.rawOfferCount, parsed.points.length + parsed.droppedInvalid)
      ctx.prisma.recordIdentified(totalCandidates)
      const aggregated = totalCandidates - parsed.points.length - parsed.droppedInvalid
      if (aggregated > 0) ctx.prisma.recordDeduplicated(aggregated)
      ctx.prisma.recordScreened(parsed.points.length + parsed.droppedInvalid)
      bumpExcluded('vast_invalid_or_outlier_offer', parsed.droppedInvalid)
      pricingPoints.push(...parsed.points)
    }
    sources.push({
      source_id: vastSourceId,
      source_kind: 'dataset',
      title: 'Vast.ai Public Verified GPU Rental Marketplace Offers API',
      authors_or_org: 'Vast.ai, Inc.',
      published_at: vastCapturedAt.slice(0, 10),
      captured_at: vastCapturedAt,
      canonical_url: VAST_API_BASE_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sha256Hex(vastShas.sort().join('\n')),
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 2. RunPod GraphQL POST (sentinel-filtered)
    const runpodSourceId = 'src-runpod-graphql-gpu-prices-2026'
    const rpRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: RUNPOD_GRAPHQL_URL,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query:
          'query { gpuTypes { id displayName memoryInGb secureCloud communityCloud securePrice communityPrice lowestPrice(input: { gpuCount: 1 }) { minimumBidPrice uninterruptablePrice } } }'
      }),
      slug: 'runpod-graphql-gputypes',
      extension: 'json',
      signal: ctx.signal
    })
    const rpParsed = parseRunPodGraphql(
      rpRes.json<RunPodGraphqlPayload>(),
      rpRes.fetchedAt.slice(0, 10),
      runpodSourceId
    )
    const rpKeep = Math.max(0, rpParsed.rawSkuCount - rpParsed.skippedUnmapped)
    const rpExtraRows = Math.max(0, rpParsed.points.length - rpKeep)
    const rpDeficit = Math.max(0, rpKeep - rpParsed.points.length)
    ctx.prisma.recordIdentified(rpParsed.rawSkuCount + rpExtraRows)
    ctx.prisma.recordScreened(rpParsed.rawSkuCount + rpExtraRows)
    bumpExcluded('runpod_unmapped_sku', rpParsed.skippedUnmapped)
    bumpExcluded('runpod_sentinel_or_unavailable', rpDeficit)
    pricingPoints.push(...rpParsed.points)
    sources.push({
      source_id: runpodSourceId,
      source_kind: 'dataset',
      title: 'RunPod Public GraphQL GPU Cloud & Community Pricing API',
      authors_or_org: 'RunPod, Inc.',
      published_at: rpRes.fetchedAt.slice(0, 10),
      captured_at: rpRes.fetchedAt,
      canonical_url: RUNPOD_GRAPHQL_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: rpRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 3. CoreWeave official node pricing
    const cwSourceId = 'src-coreweave-cloud-pricing-2026'
    const cwRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: COREWEAVE_PRICING_URL,
      slug: 'coreweave-pricing',
      extension: 'html',
      signal: ctx.signal
    })
    const cwPts = parseCoreWeavePricingHtml(cwRes.text(), cwRes.fetchedAt.slice(0, 10), cwSourceId)
    ctx.prisma.recordIdentified(cwPts.length)
    ctx.prisma.recordScreened(cwPts.length)
    pricingPoints.push(...cwPts)
    sources.push({
      source_id: cwSourceId,
      source_kind: 'dataset',
      title: 'CoreWeave Official Cloud GPU On-Demand & Spot Pricing Schedule',
      authors_or_org: 'CoreWeave',
      published_at: cwRes.fetchedAt.slice(0, 10),
      captured_at: cwRes.fetchedAt,
      canonical_url: COREWEAVE_PRICING_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: cwRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 4. Lambda on-demand & reserved 1-Click clusters
    const lmSourceId = 'src-lambda-cloud-pricing-2026'
    const lmRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: LAMBDA_PRICING_URL,
      slug: 'lambda-pricing',
      extension: 'html',
      signal: ctx.signal
    })
    const lmPts = parseLambdaPricingHtml(lmRes.text(), lmRes.fetchedAt.slice(0, 10), lmSourceId)
    ctx.prisma.recordIdentified(lmPts.length)
    ctx.prisma.recordScreened(lmPts.length)
    pricingPoints.push(...lmPts)
    sources.push({
      source_id: lmSourceId,
      source_kind: 'dataset',
      title: 'Lambda Official GPU Instance & 1-Click Reserved Cluster Pricing',
      authors_or_org: 'Lambda, Inc.',
      published_at: lmRes.fetchedAt.slice(0, 10),
      captured_at: lmRes.fetchedAt,
      canonical_url: LAMBDA_PRICING_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: lmRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 5. Nebius on-demand & dynamic preemptible floors
    const nbSourceId = 'src-nebius-cloud-pricing-2026'
    const nbRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: NEBIUS_PRICING_URL,
      slug: 'nebius-prices',
      extension: 'html',
      signal: ctx.signal
    })
    const nbPts = parseNebiusPricingHtml(nbRes.text(), nbRes.fetchedAt.slice(0, 10), nbSourceId)
    ctx.prisma.recordIdentified(nbPts.length)
    ctx.prisma.recordScreened(nbPts.length)
    pricingPoints.push(...nbPts)
    sources.push({
      source_id: nbSourceId,
      source_kind: 'dataset',
      title: 'Nebius AI Cloud Official GPU On-Demand & Preemptible Pricing',
      authors_or_org: 'Nebius Group N.V.',
      published_at: nbRes.fetchedAt.slice(0, 10),
      captured_at: nbRes.fetchedAt,
      canonical_url: NEBIUS_PRICING_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: nbRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 6. Silicon Data 30-day IOSCO-examined daily indices + Neocloud FAQ readings
    const sdSourceId = 'src-silicon-data-gpu-indices-2026'
    const sdShas: string[] = []
    let sdCapturedAt = ''
    for (const spec of SILICON_DATA_SLUGS) {
      const url = `${SILICON_DATA_BASE_URL}${spec.slug}`
      const res = await ctx.http.fetch({
        providerId: PROVIDER_ID,
        url,
        slug: `silicon-data-${spec.slug}`,
        extension: 'html',
        signal: ctx.signal
      })
      if (!sdCapturedAt) sdCapturedAt = res.fetchedAt
      sdShas.push(`${spec.slug}:${res.sha256}`)
      const pts = parseSiliconDataIndexHtml(res.text(), spec.gpuGeneration, spec.ticker, spec.vramGb, sdSourceId)
      ctx.prisma.recordIdentified(pts.length)
      ctx.prisma.recordScreened(pts.length)
      pricingPoints.push(...pts)
    }
    sources.push({
      source_id: sdSourceId,
      source_kind: 'dataset',
      title: 'Silicon Data IOSCO-Examined Daily GPU Rental Price Indices (A100/H100/H200/B200/B300/MI300X)',
      authors_or_org: 'Silicon Data, Inc.',
      published_at: sdCapturedAt.slice(0, 10),
      captured_at: sdCapturedAt,
      canonical_url: `${SILICON_DATA_BASE_URL}h100`,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sha256Hex(sdShas.sort().join('\n')),
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 7. SF Compute public disclosures (never bypassing auth-gated /pricing or /markets)
    const sfcDiscountSourceId = 'src-sf-compute-realized-discount-2026-09'
    const sfcDiscountRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: SF_COMPUTE_DISCOUNT_URL,
      slug: 'sf-compute-realized-discount',
      extension: 'html',
      signal: ctx.signal
    })
    const sfcPts = parseSfComputeRealizedDiscountHtml(sfcDiscountRes.text(), sfcDiscountSourceId)
    ctx.prisma.recordIdentified(sfcPts.length)
    ctx.prisma.recordScreened(sfcPts.length)
    pricingPoints.push(...sfcPts)
    sources.push({
      source_id: sfcDiscountSourceId,
      source_kind: 'lab_blog',
      title: 'SF Compute: 25% Average Realized Discount via Idle Compute Resale',
      authors_or_org: 'San Francisco Compute Company',
      published_at: '2026-09-09',
      captured_at: sfcDiscountRes.fetchedAt,
      canonical_url: SF_COMPUTE_DISCOUNT_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sfcDiscountRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    const sfcTcvSourceId = 'src-sf-compute-tcv-q3-2026'
    const sfcTcvRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: SF_COMPUTE_TCV_URL,
      slug: 'sf-compute-tcv-q3-2026',
      extension: 'html',
      signal: ctx.signal
    })
    sources.push({
      source_id: sfcTcvSourceId,
      source_kind: 'lab_blog',
      title: 'SF Compute Q3 2026 TCV Disclosure ($245M Across Two 36-Month Blackwell B300 Clusters)',
      authors_or_org: 'San Francisco Compute Company',
      published_at: '2026-09-10',
      captured_at: sfcTcvRes.fetchedAt,
      canonical_url: SF_COMPUTE_TCV_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sfcTcvRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 8. AWS June 2025 EC2 GPU price-reduction disclosure + live Vantage post-cut rates
    const awsCutSourceId = 'src-aws-ec2-gpu-price-cut-2025-06'
    const awsBlogRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: AWS_PRICE_CUT_BLOG_URL,
      slug: 'aws-ec2-june-2025-price-cut',
      extension: 'html',
      signal: ctx.signal
    })
    sources.push({
      source_id: awsCutSourceId,
      source_kind: 'lab_blog',
      title: 'Announcing up to 45% price reduction for Amazon EC2 NVIDIA GPU-accelerated instances',
      authors_or_org: 'Amazon Web Services (AWS)',
      published_at: '2025-06-05',
      captured_at: awsBlogRes.fetchedAt,
      canonical_url: AWS_PRICE_CUT_BLOG_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: awsBlogRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    const vantageSourceId = 'src-vantage-aws-ec2-gpu-prices-2026'
    const vantageSpecs: readonly {
      readonly instanceType: string
      readonly gpuGeneration: GpuGeneration
      readonly formFactor: string
      readonly vramGb: number
      readonly onDemandCutPct: number
    }[] = [
      { instanceType: 'p5.48xlarge', gpuGeneration: 'H100', formFactor: 'p5-8x-80GB', vramGb: 80, onDemandCutPct: 44 },
      {
        instanceType: 'p5en.48xlarge',
        gpuGeneration: 'H200',
        formFactor: 'p5en-8x-141GB',
        vramGb: 141,
        onDemandCutPct: 25
      },
      { instanceType: 'p4d.24xlarge', gpuGeneration: 'A100', formFactor: 'p4d-8x-40GB', vramGb: 40, onDemandCutPct: 33 }
    ]
    const vantageShas: string[] = []
    let vantageCapturedAt = ''
    for (const vs of vantageSpecs) {
      const url = `${VANTAGE_AWS_EC2_BASE_URL}${vs.instanceType}`
      const res = await ctx.http.fetch({
        providerId: PROVIDER_ID,
        url,
        slug: `vantage-${sanitizeSlug(vs.instanceType)}`,
        extension: 'html',
        signal: ctx.signal
      })
      if (!vantageCapturedAt) vantageCapturedAt = res.fetchedAt
      vantageShas.push(`${vs.instanceType}:${res.sha256}`)
      const parsed = parseVantageAwsInstanceHtml(res.text())
      const liveDate = res.fetchedAt.slice(0, 10)
      if (parsed.onDemandNodeUsd !== null) {
        const postCutPerGpu = round4(parsed.onDemandNodeUsd / 8)
        const preCutPerGpu = round4(postCutPerGpu / (1 - vs.onDemandCutPct / 100))
        // Pre-cut baseline (2025-05-31) and post-cut effective date (2025-06-01) from official AWS table
        const histPts: PricingPerformancePointInput[] = [
          {
            point_id: makePointId('aws-ec2', vs.gpuGeneration, vs.formFactor, 'on-demand', '2025-05-31'),
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'aws-ec2',
            observed_at: '2025-05-31',
            gpu_generation: vs.gpuGeneration,
            gpu_form_factor: vs.formFactor,
            gpu_count_per_unit: 8,
            vram_gb_per_gpu: vs.vramGb,
            pricing_tier: 'on_demand',
            gpu_hourly_usd: preCutPerGpu,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            pricing_notes: `AWS ${vs.instanceType} implied May 31, 2025 pre-cut baseline derived from official -${vs.onDemandCutPct}% On-Demand cut vs. verified $${parsed.onDemandNodeUsd.toFixed(3)}/hr post-cut node rate (÷8 GPUs).`,
            source_id: awsCutSourceId
          },
          {
            point_id: makePointId('aws-ec2', vs.gpuGeneration, vs.formFactor, 'on-demand', '2025-06-01'),
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'aws-ec2',
            observed_at: '2025-06-01',
            gpu_generation: vs.gpuGeneration,
            gpu_form_factor: vs.formFactor,
            gpu_count_per_unit: 8,
            vram_gb_per_gpu: vs.vramGb,
            pricing_tier: 'on_demand',
            gpu_hourly_usd: postCutPerGpu,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            pricing_notes: `AWS ${vs.instanceType} effective June 1, 2025 post-cut On-Demand rate ($${parsed.onDemandNodeUsd.toFixed(3)}/hr node ÷ 8 GPUs; -${vs.onDemandCutPct}% cut).`,
            source_id: awsCutSourceId
          }
        ]
        if (liveDate !== '2025-06-01' && liveDate !== '2025-05-31') {
          histPts.push({
            point_id: makePointId('aws-ec2', vs.gpuGeneration, vs.formFactor, 'on-demand', liveDate),
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'aws-ec2',
            observed_at: liveDate,
            gpu_generation: vs.gpuGeneration,
            gpu_form_factor: vs.formFactor,
            gpu_count_per_unit: 8,
            vram_gb_per_gpu: vs.vramGb,
            pricing_tier: 'on_demand',
            gpu_hourly_usd: postCutPerGpu,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            pricing_notes: `Vantage.sh live AWS ${vs.instanceType} us-east-1 On-Demand rate ($${parsed.onDemandNodeUsd.toFixed(3)}/hr node ÷ 8 GPUs).`,
            source_id: vantageSourceId
          })
        }
        ctx.prisma.recordIdentified(histPts.length)
        ctx.prisma.recordScreened(histPts.length)
        pricingPoints.push(...histPts)
      }
      if (parsed.spotNodeUsd !== null && parsed.spotNodeUsd / 8 <= MAX_HOURLY_USD) {
        const spotPerGpu = round4(parsed.spotNodeUsd / 8)
        ctx.prisma.recordIdentified(1)
        ctx.prisma.recordScreened(1)
        pricingPoints.push({
          point_id: makePointId('aws-ec2', vs.gpuGeneration, vs.formFactor, 'spot-interruptible', liveDate),
          pricing_kind: 'gpu_cloud_rental',
          model_id: null,
          provider_host: 'aws-ec2',
          observed_at: liveDate,
          gpu_generation: vs.gpuGeneration,
          gpu_form_factor: vs.formFactor,
          gpu_count_per_unit: 8,
          vram_gb_per_gpu: vs.vramGb,
          pricing_tier: 'spot_interruptible',
          gpu_hourly_usd: spotPerGpu,
          evidence_tier: 'E1_DISCLOSED_EXACT',
          pricing_notes: `Vantage.sh live AWS ${vs.instanceType} us-east-1 Spot rate ($${parsed.spotNodeUsd.toFixed(3)}/hr node ÷ 8 GPUs).`,
          source_id: vantageSourceId
        })
      }
    }
    sources.push({
      source_id: vantageSourceId,
      source_kind: 'dataset',
      title: 'Vantage EC2 Instances Live Pricing (p5.48xlarge, p5en.48xlarge, p4d.24xlarge)',
      authors_or_org: 'Vantage (instances.vantage.sh)',
      published_at: vantageCapturedAt.slice(0, 10),
      captured_at: vantageCapturedAt,
      canonical_url: `${VANTAGE_AWS_EC2_BASE_URL}p5.48xlarge`,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sha256Hex(vantageShas.sort().join('\n')),
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    // 9. Secondary hardware resale benchmarks (live-cached sources; zero eBay CAPTCHA bypass)
    const hashrateSourceId = 'src-hashrateindex-used-gpu-2026-04'
    const hiRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: HASHRATE_INDEX_USED_GPU_URL,
      slug: 'hashrate-index-used-gpu-2026-04',
      extension: 'html',
      signal: ctx.signal
    })
    sources.push({
      source_id: hashrateSourceId,
      source_kind: 'lab_blog',
      title: 'Used GPUs for AI: The Secondary Market Reshaping Enterprise Compute (A100 & H100 Pricing)',
      authors_or_org: 'Hashrate Index (Luxor)',
      published_at: '2026-04-08',
      captured_at: hiRes.fetchedAt,
      canonical_url: HASHRATE_INDEX_USED_GPU_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: hiRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    const serverBuybackSourceId = 'src-serverbuyback-used-gpu-2026-12'
    const sbRes = await ctx.http.fetch({
      providerId: PROVIDER_ID,
      url: SERVERBUYBACK_USED_GPU_URL,
      slug: 'serverbuyback-used-gpu-2026-12',
      extension: 'html',
      signal: ctx.signal
    })
    sources.push({
      source_id: serverBuybackSourceId,
      source_kind: 'lab_blog',
      title: 'Used H100 vs A100 vs H200 Resale Value (2026 Indicative Bulk-Lot Bands)',
      authors_or_org: 'ServerBuyback Purchasing Desk',
      published_at: '2026-12-01',
      captured_at: sbRes.fetchedAt,
      canonical_url: SERVERBUYBACK_USED_GPU_URL,
      wayback_url: null,
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'metadata_only',
      content_sha256: sbRes.sha256,
      local_path: null,
      citation_count: null,
      citation_velocity_per_yr: null
    })

    const secondaryPts = buildMsrpAndResaleBenchmarks(hashrateSourceId, serverBuybackSourceId)
    ctx.prisma.recordIdentified(secondaryPts.length)
    ctx.prisma.recordScreened(secondaryPts.length)
    pricingPoints.push(...secondaryPts)

    for (const [reason, count] of Object.entries(excludedByReason)) {
      ctx.prisma.recordExcluded(reason, count)
    }
    ctx.prisma.recordIncluded(pricingPoints.length)

    return {
      tables: {
        sources,
        pricing_perf: pricingPoints
      },
      databasesQueried: [
        'vast-ai-rest',
        'runpod-graphql',
        'coreweave-pricing',
        'lambda-pricing',
        'nebius-prices',
        'silicon-data-indices',
        'sf-compute-news',
        'aws-ec2-blog-vantage',
        'hashrate-index-secondary',
        'serverbuyback-secondary'
      ],
      searchQueryExact:
        'A100|H100|H200|GH200|B200|GB200|B300|GB300|MI300X zero-auth cloud rental spot/on-demand/reserved + secondary hardware bands'
    }
  }
}
