export interface ProviderRateLimit {
  readonly minIntervalMs: number
  readonly maxConcurrent: number
}

export interface RateLimiterOptions {
  readonly overrides?: Readonly<Record<string, ProviderRateLimit>>
  readonly nowFn?: () => number
  readonly sleepFn?: (ms: number, signal?: AbortSignal) => Promise<void>
}

export const FALLBACK_RATE_LIMIT: ProviderRateLimit = {
  minIntervalMs: 200,
  maxConcurrent: 4
}

/**
 * Default per-provider pacing honoring documented upstream limits in AGENTS.md / SPEC.md.
 */
export const DEFAULT_PROVIDER_LIMITS: Readonly<Record<string, ProviderRateLimit>> = {
  'sec-edgar-xbrl': { minIntervalMs: 120, maxConcurrent: 2 },
  'arxiv-api': { minIntervalMs: 3100, maxConcurrent: 1 },
  'core-ac-uk': { minIntervalMs: 500, maxConcurrent: 2 },
  openalex: { minIntervalMs: 120, maxConcurrent: 4 },
  'huggingface-hub': { minIntervalMs: 250, maxConcurrent: 4 },
  'semantic-scholar': { minIntervalMs: 1100, maxConcurrent: 1 },
  openrouter: { minIntervalMs: 200, maxConcurrent: 4 },
  'cloudflare-radar': { minIntervalMs: 500, maxConcurrent: 2 },
  'software-heritage': { minIntervalMs: 250, maxConcurrent: 2 },
  'github-search': { minIntervalMs: 6500, maxConcurrent: 1 },
  'stack-exchange-de': { minIntervalMs: 400, maxConcurrent: 1 },
  'common-crawl': { minIntervalMs: 150, maxConcurrent: 4 },
  'data-provenance': { minIntervalMs: 250, maxConcurrent: 2 },
  'c2pa-conformance': { minIntervalMs: 200, maxConcurrent: 2 },
  'artificial-analysis': { minIntervalMs: 500, maxConcurrent: 1 },
  'gemini-api': { minIntervalMs: 1000, maxConcurrent: 1 },
  'openrouter-llm': { minIntervalMs: 1000, maxConcurrent: 1 },
  'epoch-datacenters': { minIntervalMs: 250, maxConcurrent: 2 },
  'epoch-chipsales': { minIntervalMs: 250, maxConcurrent: 2 },
  'shiller-cape': { minIntervalMs: 300, maxConcurrent: 1 },
  'fred-bls': { minIntervalMs: 350, maxConcurrent: 2 },
  'yahoo-finance': { minIntervalMs: 300, maxConcurrent: 2 },
  'ssga-spy': { minIntervalMs: 300, maxConcurrent: 1 },
  'gpu-spot-prices': { minIntervalMs: 350, maxConcurrent: 2 },
  'vast-ai': { minIntervalMs: 350, maxConcurrent: 2 },
  runpod: { minIntervalMs: 350, maxConcurrent: 2 },
  coreweave: { minIntervalMs: 400, maxConcurrent: 1 },
  lambda: { minIntervalMs: 400, maxConcurrent: 1 },
  nebius: { minIntervalMs: 400, maxConcurrent: 1 },
  'silicon-data': { minIntervalMs: 350, maxConcurrent: 2 },
  'sf-compute': { minIntervalMs: 400, maxConcurrent: 1 },
  'lbnl-queued-up': { minIntervalMs: 500, maxConcurrent: 1 },
  'iea-eia-energy': { minIntervalMs: 350, maxConcurrent: 2 },
  'phase4-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase5-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase6-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase7-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase8-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase9-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase10-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'phase11-cards': { minIntervalMs: 250, maxConcurrent: 2 },
  'robotics-deployments': { minIntervalMs: 500, maxConcurrent: 2 },
  'ifr-world-robotics': { minIntervalMs: 500, maxConcurrent: 2 },
  'humanoid-shipment-trackers': { minIntervalMs: 500, maxConcurrent: 2 },
  'embodied-vla': { minIntervalMs: 500, maxConcurrent: 2 },
  'embodied-vla-sources': { minIntervalMs: 500, maxConcurrent: 2 },
  'robotics-spof-claims': { minIntervalMs: 500, maxConcurrent: 2 },
  'robotics-spof-audit-sources': { minIntervalMs: 500, maxConcurrent: 2 },
  'labor-unemployment': { minIntervalMs: 350, maxConcurrent: 2 },
  'labor-unemployment-comparative': { minIntervalMs: 350, maxConcurrent: 2 },
  'eurostat-labor': { minIntervalMs: 400, maxConcurrent: 2 },
  ilostat: { minIntervalMs: 400, maxConcurrent: 2 },
  'oecd-labor': { minIntervalMs: 500, maxConcurrent: 1 },
  'world-bank': { minIntervalMs: 300, maxConcurrent: 2 },
  'onet-oews': { minIntervalMs: 400, maxConcurrent: 1 },
  'onet-database': { minIntervalMs: 400, maxConcurrent: 1 },
  'bls-oews': { minIntervalMs: 500, maxConcurrent: 1 },
  'robotics-econometrics': { minIntervalMs: 300, maxConcurrent: 2 },
  'robotics-econometrics-sources': { minIntervalMs: 300, maxConcurrent: 2 },
  'robotics-tco': { minIntervalMs: 500, maxConcurrent: 1 },
  'bls-ecec': { minIntervalMs: 500, maxConcurrent: 1 },
  'jst-maddison-imf': { minIntervalMs: 350, maxConcurrent: 2 },
  'jst-macrohistory': { minIntervalMs: 500, maxConcurrent: 1 },
  'maddison-project': { minIntervalMs: 500, maxConcurrent: 1 },
  'imf-global-debt': { minIntervalMs: 350, maxConcurrent: 2 },
  'un-oecd': { minIntervalMs: 500, maxConcurrent: 1 },
  'un-wpp': { minIntervalMs: 500, maxConcurrent: 1 },
  'oecd-revenue': { minIntervalMs: 400, maxConcurrent: 2 },
  'sipri-defense': { minIntervalMs: 500, maxConcurrent: 1 },
  'sipri-milex': { minIntervalMs: 500, maxConcurrent: 1 },
  nato: { minIntervalMs: 500, maxConcurrent: 1 },
  darpa: { minIntervalMs: 500, maxConcurrent: 1 },
  'ec-presscorner': { minIntervalMs: 400, maxConcurrent: 2 },
  'gov-uk': { minIntervalMs: 300, maxConcurrent: 2 },
  usaspending: { minIntervalMs: 400, maxConcurrent: 2 },
  'metascience-minerals': { minIntervalMs: 300, maxConcurrent: 2 },
  'penn-world-table': { minIntervalMs: 500, maxConcurrent: 1 },
  'dataverse-nl': { minIntervalMs: 500, maxConcurrent: 1 },
  'fda-gov': { minIntervalMs: 400, maxConcurrent: 2 },
  'usgs-sciencebase': { minIntervalMs: 400, maxConcurrent: 2 },
  'bls-gov': { minIntervalMs: 400, maxConcurrent: 2 },
  'oecd-msti': { minIntervalMs: 500, maxConcurrent: 1 },
  'cognition-subsystems-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-subsystems': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-bandwidth-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-bandwidth': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-genomic-recycling-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-genomic-recycling': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-prosthetics-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-prosthetics': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-moravec-theory-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-moravec-theory': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-forecasts-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'cognition-forecasts': { minIntervalMs: 120, maxConcurrent: 4 },
  'evolutionary-neuromodulation-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'evolutionary-neuromodulation': { minIntervalMs: 120, maxConcurrent: 4 },
  'evolutionary-niche-framework-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'evolutionary-niche-framework': { minIntervalMs: 120, maxConcurrent: 4 },
  'evolutionary-equilibria-ledger-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-equilibria-ledger': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-accountability-audit-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-accountability-audit': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-replicator-theory-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-replicator-theory': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-forecasts-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-forecasts': { minIntervalMs: 150, maxConcurrent: 2 },
  'evolutionary-statutory-sources': { minIntervalMs: 350, maxConcurrent: 1 },
  'clinicaltrials-gov': { minIntervalMs: 300, maxConcurrent: 2 },
  'metaculus-ssr': { minIntervalMs: 2200, maxConcurrent: 1 },
  'software-census-preweb-sources': { minIntervalMs: 120, maxConcurrent: 4 },
  'software-census-preweb': { minIntervalMs: 120, maxConcurrent: 4 },
  'wikidata-sparql': { minIntervalMs: 1200, maxConcurrent: 1 },
  'internet-archive-solr': { minIntervalMs: 120, maxConcurrent: 4 },
  'gamalytic-steam': { minIntervalMs: 500, maxConcurrent: 2 },
  'valve-steam': { minIntervalMs: 500, maxConcurrent: 2 },
  'chm-timeline': { minIntervalMs: 300, maxConcurrent: 2 },
  'wikipedia-mediawiki': { minIntervalMs: 300, maxConcurrent: 2 },
  'software-census-ecosystems-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-census-ecosystems': { minIntervalMs: 250, maxConcurrent: 2 },
  'swh-ecosystems': { minIntervalMs: 250, maxConcurrent: 2 },
  'github-search-ecosystems': { minIntervalMs: 8000, maxConcurrent: 1 },
  'github-blog': { minIntervalMs: 500, maxConcurrent: 1 },
  'wayback-archive': { minIntervalMs: 1200, maxConcurrent: 1 },
  'npm-replicate': { minIntervalMs: 250, maxConcurrent: 2 },
  'crates-io': { minIntervalMs: 250, maxConcurrent: 2 },
  'ecosystems-api': { minIntervalMs: 150, maxConcurrent: 3 },
  'debian-org': { minIntervalMs: 300, maxConcurrent: 2 },
  'apple-legal': { minIntervalMs: 500, maxConcurrent: 2 },
  appbrain: { minIntervalMs: 500, maxConcurrent: 1 },
  '42matters': { minIntervalMs: 500, maxConcurrent: 1 },
  'chrome-stats': { minIntervalMs: 500, maxConcurrent: 1 },
  'software-cohort-desktop-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-cohort-web-ai-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-cohort-web-ai': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-cohort-games-oss-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-cohort-games-oss': { minIntervalMs: 250, maxConcurrent: 2 },
  'software-monetization-forensics-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-monetization-forensics': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-ownership-revocation-sources': { minIntervalMs: 180, maxConcurrent: 2 },
  'software-ownership-revocation': { minIntervalMs: 180, maxConcurrent: 2 },
  'software-release-cycles-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-release-cycles': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-survival-methodology-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-survival-methodology': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-longevity-laws-sources': { minIntervalMs: 150, maxConcurrent: 2 },
  'software-longevity-laws': { minIntervalMs: 150, maxConcurrent: 2 },
  'sec-edgar-cohort': { minIntervalMs: 300, maxConcurrent: 1 },
  'wikipedia-cohort': { minIntervalMs: 1200, maxConcurrent: 1 },
  'wayback-cohort': { minIntervalMs: 1200, maxConcurrent: 1 },
  'vendor-docs-cohort': { minIntervalMs: 350, maxConcurrent: 2 },
  'saas-edgar-panel-sources': { minIntervalMs: 120, maxConcurrent: 2 },
  'saas-edgar-panel': { minIntervalMs: 120, maxConcurrent: 2 },
  'saas-benchmarks-pivots': { minIntervalMs: 250, maxConcurrent: 2 },
  'saas-benchmarks-pivots-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'bvp-cloud-index': { minIntervalMs: 500, maxConcurrent: 1 },
  'yahoo-finance-saas': { minIntervalMs: 300, maxConcurrent: 2 },
  'saas-benchmarks-web': { minIntervalMs: 400, maxConcurrent: 2 },
  'ai-micro-saas-oversupply': { minIntervalMs: 250, maxConcurrent: 2 },
  'ai-micro-saas-oversupply-sources': { minIntervalMs: 250, maxConcurrent: 2 },
  'yc-oss': { minIntervalMs: 300, maxConcurrent: 1 },
  'hf-ph-graveyard': { minIntervalMs: 300, maxConcurrent: 1 },
  'github-search-ai': { minIntervalMs: 6500, maxConcurrent: 1 },
  'npm-downloads': { minIntervalMs: 250, maxConcurrent: 2 },
  'saas-saturation-web': { minIntervalMs: 400, maxConcurrent: 2 },
  'build-vs-buy-moats': { minIntervalMs: 250, maxConcurrent: 1 },
  'build-vs-buy-moats-sources': { minIntervalMs: 250, maxConcurrent: 1 },
  'build-vs-buy-sec': { minIntervalMs: 350, maxConcurrent: 1 },
  'build-vs-buy-oa': { minIntervalMs: 250, maxConcurrent: 1 },
  'local-first-sovereign-resurgence': { minIntervalMs: 250, maxConcurrent: 1 },
  'local-first-sovereign-resurgence-sources': { minIntervalMs: 250, maxConcurrent: 1 },
  'software-saas-forecasts-sources': { minIntervalMs: 250, maxConcurrent: 1 },
  'software-saas-forecasts': { minIntervalMs: 250, maxConcurrent: 1 },
  'software-saas-statutory-sources': { minIntervalMs: 2000, maxConcurrent: 1 },
  'sovereign-resurgence-gh': { minIntervalMs: 300, maxConcurrent: 1 },
  'sovereign-resurgence-oa': { minIntervalMs: 250, maxConcurrent: 1 },
  'post-ai-archetypes': { minIntervalMs: 250, maxConcurrent: 1 },
  'post-ai-archetypes-sources': { minIntervalMs: 250, maxConcurrent: 1 },
  'post-ai-archetypes-sec': { minIntervalMs: 350, maxConcurrent: 1 },
  'post-ai-archetypes-oa': { minIntervalMs: 250, maxConcurrent: 1 },
  'platform-timing-framework': { minIntervalMs: 250, maxConcurrent: 1 },
  'platform-timing-framework-sources': { minIntervalMs: 250, maxConcurrent: 1 },
  'platform-timing-sec': { minIntervalMs: 350, maxConcurrent: 1 },
  'platform-timing-oa': { minIntervalMs: 250, maxConcurrent: 1 },
  'platform-timing-wb': { minIntervalMs: 1200, maxConcurrent: 1 },
  'saas-equilibrium-methodology': { minIntervalMs: 250, maxConcurrent: 1 },
  'saas-equilibrium-methodology-sources': { minIntervalMs: 250, maxConcurrent: 1 }
}

const createAbortError = (signal: AbortSignal): Error => {
  if (signal.reason instanceof Error) return signal.reason
  return new DOMException(typeof signal.reason === 'string' ? signal.reason : 'Operation aborted', 'AbortError')
}

export const abortableSleep = (ms: number, signal?: AbortSignal): Promise<void> => {
  if (ms <= 0) {
    if (signal?.aborted) return Promise.reject(createAbortError(signal))
    return Promise.resolve()
  }
  if (signal?.aborted) {
    return Promise.reject(createAbortError(signal))
  }
  return new Promise<void>((resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timer)
      reject(createAbortError(signal as AbortSignal))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

interface BucketState {
  active: number
  nextAllowedAt: number
  readonly waiters: Array<() => void>
}

/**
 * Per-key concurrency and minimum-interval rate limiter with dynamic Retry-After penalty support.
 */
export class RateLimiter {
  private readonly limits: Readonly<Record<string, ProviderRateLimit>>
  private readonly nowFn: () => number
  private readonly sleepFn: (ms: number, signal?: AbortSignal) => Promise<void>
  private readonly buckets = new Map<string, BucketState>()

  constructor(options: RateLimiterOptions = {}) {
    this.limits = { ...DEFAULT_PROVIDER_LIMITS, ...options.overrides }
    this.nowFn = options.nowFn ?? (() => Date.now())
    this.sleepFn = options.sleepFn ?? abortableSleep
  }

  getLimit(key: string): ProviderRateLimit {
    return this.limits[key] ?? FALLBACK_RATE_LIMIT
  }

  penalize(key: string, delayMs: number): void {
    if (delayMs <= 0) return
    const state = this.getOrCreateBucket(key)
    const until = this.nowFn() + delayMs
    if (until > state.nextAllowedAt) {
      state.nextAllowedAt = until
    }
  }

  async acquire(key: string, signal?: AbortSignal): Promise<() => void> {
    if (signal?.aborted) {
      throw createAbortError(signal)
    }
    const limit = this.getLimit(key)
    const state = this.getOrCreateBucket(key)

    while (state.active >= limit.maxConcurrent) {
      await this.waitForSlot(state, signal)
    }

    state.active += 1
    let released = false
    const release = (): void => {
      if (released) return
      released = true
      state.active -= 1
      const next = state.waiters.shift()
      if (next) next()
    }

    try {
      const now = this.nowFn()
      const scheduledAt = Math.max(now, state.nextAllowedAt)
      state.nextAllowedAt = scheduledAt + limit.minIntervalMs
      const waitMs = scheduledAt - now
      if (waitMs > 0) {
        await this.sleepFn(waitMs, signal)
      }
      return release
    } catch (err) {
      release()
      throw err
    }
  }

  async schedule<T>(key: string, fn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const release = await this.acquire(key, signal)
    try {
      return await fn()
    } finally {
      release()
    }
  }

  private getOrCreateBucket(key: string): BucketState {
    const existing = this.buckets.get(key)
    if (existing) return existing
    const created: BucketState = { active: 0, nextAllowedAt: 0, waiters: [] }
    this.buckets.set(key, created)
    return created
  }

  private waitForSlot(state: BucketState, signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) {
      return Promise.reject(createAbortError(signal))
    }
    return new Promise<void>((resolve, reject) => {
      const wake = (): void => {
        signal?.removeEventListener('abort', onAbort)
        resolve()
      }
      const onAbort = (): void => {
        const idx = state.waiters.indexOf(wake)
        if (idx !== -1) state.waiters.splice(idx, 1)
        reject(createAbortError(signal as AbortSignal))
      }
      state.waiters.push(wake)
      signal?.addEventListener('abort', onAbort, { once: true })
    })
  }
}
