import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { abortableSleep, RateLimiter } from './rate-limiter.ts'

export type CacheMode = 'cache-first-today' | 'refresh' | 'offline'

export interface CachedFetchMeta {
  readonly url: string
  readonly method?: 'GET' | 'POST'
  readonly body_sha256?: string | null
  readonly provider_id: string
  readonly fetched_at: string
  readonly date_partition: string
  readonly status: number
  readonly etag: string | null
  readonly last_modified: string | null
  readonly content_type: string | null
  readonly sha256: string
  readonly bytes: number
  readonly file_path: string
}

export interface RecordedCacheArtifact extends CachedFetchMeta {
  readonly cache_hit: boolean
  readonly attempts: number
}

export interface CachedFetchResult {
  readonly url: string
  readonly providerId: string
  readonly status: number
  readonly bytes: Uint8Array
  readonly sha256: string
  readonly cacheHit: boolean
  readonly filePath: string
  readonly metaPath: string
  readonly fetchedAt: string
  readonly etag: string | null
  readonly lastModified: string | null
  readonly contentType: string | null
  readonly attempts: number
  readonly text: () => string
  readonly json: <T = unknown>() => T
}

export interface FetchOptions {
  readonly providerId: string
  readonly url: string
  readonly method?: 'GET' | 'POST'
  readonly body?: string
  readonly slug?: string
  readonly extension?: string
  readonly headers?: Readonly<Record<string, string>>
  readonly mode?: CacheMode
  readonly timeoutMs?: number
  readonly maxRetries?: number
  readonly baseBackoffMs?: number
  readonly signal?: AbortSignal
}

export interface HttpCacheClientOptions {
  readonly rootDir: string
  readonly cacheDir?: string
  readonly defaultMode?: CacheMode
  readonly defaultUserAgent?: string
  readonly rateLimiter?: RateLimiter
  readonly fetchFn?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
  readonly nowFn?: () => Date
  readonly sleepFn?: (ms: number, signal?: AbortSignal) => Promise<void>
  readonly env?: Readonly<Record<string, string | undefined>>
}

export class HttpFetchError extends Error {
  readonly url: string
  readonly status: number | null
  readonly providerId: string
  readonly attempts: number

  constructor(message: string, opts: { url: string; status: number | null; providerId: string; attempts: number }) {
    super(message)
    this.name = 'HttpFetchError'
    this.url = opts.url
    this.status = opts.status
    this.providerId = opts.providerId
    this.attempts = opts.attempts
  }
}

export class CacheMissError extends Error {
  readonly url: string
  readonly providerId: string

  constructor(providerId: string, url: string) {
    super(`Offline cache miss for provider "${providerId}" and URL "${url}"`)
    this.name = 'CacheMissError'
    this.providerId = providerId
    this.url = url
  }
}

const DEFAULT_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'
const DEFAULT_TIMEOUT_MS = 30_000
const DEFAULT_MAX_RETRIES = 3
const DEFAULT_BASE_BACKOFF_MS = 500
const MAX_RETRY_AFTER_MS = 120_000
const RETRYABLE_STATUSES = new Set([408, 429, 500, 502, 503, 504])
const DATE_DIR_REGEX = /^\d{4}-\d{2}-\d{2}$/

export const sha256Hex = (data: Uint8Array | string): string => createHash('sha256').update(data).digest('hex')

export const sanitizeSlug = (raw: string, maxLength = 48): string => {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
  return cleaned.length > 0 ? cleaned : 'payload'
}

const deriveSlugFromUrl = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl)
    const segments = parsed.pathname.split('/').filter((s) => s.length > 0)
    const leaf = segments[segments.length - 1] ?? parsed.hostname
    const withoutExt = leaf.replace(/\.[a-zA-Z0-9]{1,8}$/, '')
    return sanitizeSlug(withoutExt || parsed.hostname)
  } catch {
    return 'payload'
  }
}

const inferExtension = (rawUrl: string, contentType: string | null, explicit?: string): string => {
  if (explicit) return explicit.replace(/^\.+/, '').toLowerCase()
  const mime = (contentType ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
  if (mime === 'application/json' || mime.endsWith('+json')) return 'json'
  if (mime === 'text/csv' || mime === 'application/csv') return 'csv'
  if (mime === 'text/html' || mime === 'application/xhtml+xml') return 'html'
  if (mime === 'text/markdown') return 'md'
  if (mime === 'application/xml' || mime === 'text/xml' || mime.endsWith('+xml')) return 'xml'
  if (mime === 'application/zip') return 'zip'
  if (mime === 'application/pdf') return 'pdf'
  if (mime === 'text/plain') return 'txt'
  try {
    const pathname = new URL(rawUrl).pathname
    const match = pathname.match(/\.([a-zA-Z0-9]{1,8})$/)
    if (match?.[1]) return match[1].toLowerCase()
  } catch {
    // ignore invalid URL
  }
  return 'bin'
}

export const parseRetryAfterMs = (headerValue: string | null, nowMs: number): number | null => {
  if (!headerValue) return null
  const trimmed = headerValue.trim()
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed)
    return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS)
  }
  const parsedDate = Date.parse(trimmed)
  if (!Number.isNaN(parsedDate)) {
    return Math.min(Math.max(0, parsedDate - nowMs), MAX_RETRY_AFTER_MS)
  }
  return null
}

const atomicWriteBytes = (destPath: string, data: Uint8Array): void => {
  const tmpPath = `${destPath}.tmp.${process.pid}.${randomBytes(4).toString('hex')}`
  try {
    writeFileSync(tmpPath, data)
    renameSync(tmpPath, destPath)
  } catch (err) {
    rmSync(tmpPath, { force: true })
    throw err
  }
}

const atomicWriteText = (destPath: string, text: string): void => {
  atomicWriteBytes(destPath, Buffer.from(text, 'utf-8'))
}

interface VerifiedCacheHit {
  readonly meta: CachedFetchMeta
  readonly bytes: Uint8Array
  readonly filePath: string
  readonly metaPath: string
}

const findVerifiedCacheInDateDir = (
  rootDir: string,
  dateDir: string,
  url: string,
  urlHash8: string,
  method: 'GET' | 'POST',
  bodySha256: string | null
): VerifiedCacheHit | null => {
  if (!existsSync(dateDir)) return null
  const suffix = `-${urlHash8}.meta.json`
  const entries = readdirSync(dateDir)
  for (const name of entries) {
    if (!name.endsWith(suffix)) continue
    const metaPath = join(dateDir, name)
    try {
      const meta = JSON.parse(readFileSync(metaPath, 'utf-8')) as CachedFetchMeta
      if (meta.url !== url) continue
      const metaMethod = meta.method ?? 'GET'
      const metaBodySha = meta.body_sha256 ?? null
      if (metaMethod !== method || metaBodySha !== bodySha256) continue
      const filePath = join(rootDir, meta.file_path)
      if (!existsSync(filePath)) continue
      const bytes = new Uint8Array(readFileSync(filePath))
      if (sha256Hex(bytes) !== meta.sha256) continue
      return { meta, bytes, filePath, metaPath }
    } catch {
      // ignore corrupted metadata file and fall through to refetch
    }
  }
  return null
}

const findLatestVerifiedCache = (
  rootDir: string,
  providerDir: string,
  url: string,
  urlHash8: string,
  method: 'GET' | 'POST',
  bodySha256: string | null
): VerifiedCacheHit | null => {
  if (!existsSync(providerDir)) return null
  const dateDirs = readdirSync(providerDir)
    .filter((d) => DATE_DIR_REGEX.test(d))
    .sort((a, b) => b.localeCompare(a))
  for (const dateName of dateDirs) {
    const hit = findVerifiedCacheInDateDir(rootDir, join(providerDir, dateName), url, urlHash8, method, bodySha256)
    if (hit) return hit
  }
  return null
}

const buildResult = (
  meta: CachedFetchMeta,
  bytes: Uint8Array,
  filePath: string,
  metaPath: string,
  cacheHit: boolean,
  attempts: number
): CachedFetchResult => {
  let cachedText: string | null = null
  const text = (): string => {
    if (cachedText === null) {
      cachedText = Buffer.from(bytes).toString('utf-8')
    }
    return cachedText
  }
  return {
    url: meta.url,
    providerId: meta.provider_id,
    status: meta.status,
    bytes,
    sha256: meta.sha256,
    cacheHit,
    filePath,
    metaPath,
    fetchedAt: meta.fetched_at,
    etag: meta.etag,
    lastModified: meta.last_modified,
    contentType: meta.content_type,
    attempts,
    text,
    json: <T = unknown>(): T => JSON.parse(text()) as T
  }
}

/**
 * Deterministic raw HTTP fetcher with date-partitioned `.cache/raw/<provider>/<YYYY-MM-DD>/` storage,
 * SHA-256 verification, polite retries with Retry-After, and offline replay support.
 */
export class HttpCacheClient {
  private readonly rootDir: string
  private readonly cacheDir: string
  private readonly defaultMode: CacheMode
  private readonly defaultUserAgent: string
  private readonly rateLimiter: RateLimiter
  private readonly fetchFn: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
  private readonly nowFn: () => Date
  private readonly sleepFn: (ms: number, signal?: AbortSignal) => Promise<void>
  private readonly env: Readonly<Record<string, string | undefined>>
  private readonly recorded: RecordedCacheArtifact[] = []

  constructor(options: HttpCacheClientOptions) {
    this.rootDir = options.rootDir
    this.cacheDir = options.cacheDir ?? join(options.rootDir, '.cache', 'raw')
    this.defaultMode = options.defaultMode ?? 'cache-first-today'
    this.defaultUserAgent = options.defaultUserAgent ?? DEFAULT_USER_AGENT
    this.rateLimiter = options.rateLimiter ?? new RateLimiter()
    this.fetchFn = options.fetchFn ?? ((input, init) => fetch(input, init))
    this.nowFn = options.nowFn ?? (() => new Date())
    this.sleepFn = options.sleepFn ?? abortableSleep
    this.env = options.env ?? process.env
  }

  getRecordedArtifacts(): readonly RecordedCacheArtifact[] {
    return this.recorded
  }

  async fetch(options: FetchOptions): Promise<CachedFetchResult> {
    const mode = options.mode ?? this.defaultMode
    const method = options.method ?? 'GET'
    const body = options.body
    const bodySha256 = method === 'POST' ? sha256Hex(body ?? '') : null
    const now = this.nowFn()
    const datePartition = now.toISOString().slice(0, 10)
    const providerDir = join(this.cacheDir, sanitizeSlug(options.providerId))
    const todayDir = join(providerDir, datePartition)
    const urlHash8 =
      method === 'POST'
        ? sha256Hex(`POST:${options.url}:${body ?? ''}`).slice(0, 8)
        : sha256Hex(options.url).slice(0, 8)

    if (mode === 'offline') {
      const hit = findLatestVerifiedCache(this.rootDir, providerDir, options.url, urlHash8, method, bodySha256)
      if (!hit) {
        throw new CacheMissError(options.providerId, options.url)
      }
      this.record(hit.meta, true, 0)
      return buildResult(hit.meta, hit.bytes, hit.filePath, hit.metaPath, true, 0)
    }

    if (mode === 'cache-first-today') {
      const hit = findVerifiedCacheInDateDir(this.rootDir, todayDir, options.url, urlHash8, method, bodySha256)
      if (hit) {
        this.record(hit.meta, true, 0)
        return buildResult(hit.meta, hit.bytes, hit.filePath, hit.metaPath, true, 0)
      }
    }

    const previousHit =
      mode === 'refresh' && method === 'GET'
        ? findLatestVerifiedCache(this.rootDir, providerDir, options.url, urlHash8, method, bodySha256)
        : null

    const headers = this.buildRequestHeaders(options, previousHit?.meta ?? null)
    const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
    const baseBackoffMs = options.baseBackoffMs ?? DEFAULT_BASE_BACKOFF_MS

    let lastStatus: number | null = null
    let lastErrorMessage = 'Unknown fetch error'

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      const attemptNum = attempt + 1
      let retryDelayMs: number | null = null

      try {
        const outcome = await this.rateLimiter.schedule(
          options.providerId,
          async () => this.executeAttempt(options.url, method, headers, body, timeoutMs, options.signal),
          options.signal
        )

        if (outcome.status === 304 && previousHit) {
          const slug = sanitizeSlug(options.slug ?? deriveSlugFromUrl(options.url))
          const ext = inferExtension(
            options.url,
            outcome.contentType ?? previousHit.meta.content_type,
            options.extension
          )
          const saved = this.persistArtifact({
            todayDir,
            datePartition,
            slug,
            urlHash8,
            ext,
            url: options.url,
            method,
            bodySha256,
            providerId: options.providerId,
            status: 304,
            bytes: previousHit.bytes,
            etag: outcome.etag ?? previousHit.meta.etag,
            lastModified: outcome.lastModified ?? previousHit.meta.last_modified,
            contentType: outcome.contentType ?? previousHit.meta.content_type
          })
          this.record(saved.meta, true, attemptNum)
          return buildResult(saved.meta, previousHit.bytes, saved.filePath, saved.metaPath, true, attemptNum)
        }

        if (RETRYABLE_STATUSES.has(outcome.status)) {
          lastStatus = outcome.status
          lastErrorMessage = `HTTP ${outcome.status} from ${options.url}`
          if (attempt < maxRetries) {
            const parsedRetryAfter = parseRetryAfterMs(outcome.retryAfter, this.nowFn().getTime())
            retryDelayMs = parsedRetryAfter ?? Math.round(baseBackoffMs * 2 ** attempt)
            if (outcome.status === 429) {
              this.rateLimiter.penalize(options.providerId, retryDelayMs)
            }
          } else {
            throw new HttpFetchError(lastErrorMessage, {
              url: options.url,
              status: outcome.status,
              providerId: options.providerId,
              attempts: attemptNum
            })
          }
        } else if (outcome.status < 200 || outcome.status >= 300) {
          throw new HttpFetchError(`HTTP ${outcome.status} from ${options.url}`, {
            url: options.url,
            status: outcome.status,
            providerId: options.providerId,
            attempts: attemptNum
          })
        } else {
          const slug = sanitizeSlug(options.slug ?? deriveSlugFromUrl(options.url))
          const ext = inferExtension(options.url, outcome.contentType, options.extension)
          const saved = this.persistArtifact({
            todayDir,
            datePartition,
            slug,
            urlHash8,
            ext,
            url: options.url,
            method,
            bodySha256,
            providerId: options.providerId,
            status: outcome.status,
            bytes: outcome.bytes,
            etag: outcome.etag,
            lastModified: outcome.lastModified,
            contentType: outcome.contentType
          })
          this.record(saved.meta, false, attemptNum)
          return buildResult(saved.meta, outcome.bytes, saved.filePath, saved.metaPath, false, attemptNum)
        }
      } catch (err) {
        if (err instanceof HttpFetchError) {
          throw err
        }
        if (options.signal?.aborted) {
          throw err
        }
        lastErrorMessage = err instanceof Error ? err.message : String(err)
        if (attempt < maxRetries) {
          retryDelayMs = Math.round(baseBackoffMs * 2 ** attempt)
        } else {
          throw new HttpFetchError(`Fetch failed after ${attemptNum} attempt(s): ${lastErrorMessage}`, {
            url: options.url,
            status: lastStatus,
            providerId: options.providerId,
            attempts: attemptNum
          })
        }
      }

      if (retryDelayMs !== null) {
        await this.sleepFn(retryDelayMs, options.signal)
      }
    }

    throw new HttpFetchError(`Fetch failed: ${lastErrorMessage}`, {
      url: options.url,
      status: lastStatus,
      providerId: options.providerId,
      attempts: maxRetries + 1
    })
  }

  private buildRequestHeaders(options: FetchOptions, previousMeta: CachedFetchMeta | null): Record<string, string> {
    const merged: Record<string, string> = {}
    if (options.headers) {
      for (const [k, v] of Object.entries(options.headers)) {
        merged[k] = v
      }
    }

    const hasExplicitUserAgent = Object.keys(merged).some((k) => k.toLowerCase() === 'user-agent')
    if (!hasExplicitUserAgent) {
      if (options.providerId === 'sec-edgar-xbrl') {
        const secUa = this.env.SEC_EDGAR_USER_AGENT?.trim() ?? ''
        if (secUa.length < 5) {
          throw new Error(
            'SEC EDGAR requires a descriptive User-Agent header. Set SEC_EDGAR_USER_AGENT (e.g. "ai-research/0.1 (contact@example.com)") in .env.'
          )
        }
        merged['User-Agent'] = secUa
      } else {
        merged['User-Agent'] = this.defaultUserAgent
      }
    }

    if (previousMeta?.etag && !Object.keys(merged).some((k) => k.toLowerCase() === 'if-none-match')) {
      merged['If-None-Match'] = previousMeta.etag
    }
    if (previousMeta?.last_modified && !Object.keys(merged).some((k) => k.toLowerCase() === 'if-modified-since')) {
      merged['If-Modified-Since'] = previousMeta.last_modified
    }

    return merged
  }

  private async executeAttempt(
    url: string,
    method: 'GET' | 'POST',
    headers: Record<string, string>,
    body: string | undefined,
    timeoutMs: number,
    externalSignal?: AbortSignal
  ): Promise<{
    readonly status: number
    readonly bytes: Uint8Array
    readonly etag: string | null
    readonly lastModified: string | null
    readonly contentType: string | null
    readonly retryAfter: string | null
  }> {
    const controller = new AbortController()
    const onExternalAbort = (): void => {
      controller.abort(externalSignal?.reason ?? new DOMException('Aborted', 'AbortError'))
    }
    if (externalSignal) {
      if (externalSignal.aborted) {
        onExternalAbort()
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true })
      }
    }
    const timer = setTimeout(() => {
      controller.abort(new Error(`Request timed out after ${timeoutMs}ms`))
    }, timeoutMs)

    try {
      const response = await this.fetchFn(url, {
        method,
        headers,
        ...(body !== undefined ? { body } : {}),
        signal: controller.signal
      })
      const status = response.status
      const etag = response.headers.get('etag')
      const lastModified = response.headers.get('last-modified')
      const contentType = response.headers.get('content-type')
      const retryAfter = response.headers.get('retry-after')

      if (status === 304 || RETRYABLE_STATUSES.has(status) || status < 200 || status >= 300) {
        await response.body?.cancel().catch(() => undefined)
        return { status, bytes: new Uint8Array(), etag, lastModified, contentType, retryAfter }
      }

      const bytes = new Uint8Array(await response.arrayBuffer())
      return { status, bytes, etag, lastModified, contentType, retryAfter }
    } finally {
      clearTimeout(timer)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    }
  }

  private persistArtifact(params: {
    readonly todayDir: string
    readonly datePartition: string
    readonly slug: string
    readonly urlHash8: string
    readonly ext: string
    readonly url: string
    readonly method: 'GET' | 'POST'
    readonly bodySha256: string | null
    readonly providerId: string
    readonly status: number
    readonly bytes: Uint8Array
    readonly etag: string | null
    readonly lastModified: string | null
    readonly contentType: string | null
  }): { readonly meta: CachedFetchMeta; readonly filePath: string; readonly metaPath: string } {
    mkdirSync(params.todayDir, { recursive: true })
    const baseName = `${params.slug}-${params.urlHash8}`
    const filePath = join(params.todayDir, `${baseName}.${params.ext}`)
    const metaPath = join(params.todayDir, `${baseName}.meta.json`)
    const sha256 = sha256Hex(params.bytes)
    const relPath = relative(this.rootDir, filePath).split('\\').join('/')

    const meta: CachedFetchMeta = {
      url: params.url,
      ...(params.method === 'POST' ? { method: 'POST' as const, body_sha256: params.bodySha256 } : {}),
      provider_id: params.providerId,
      fetched_at: this.nowFn().toISOString(),
      date_partition: params.datePartition,
      status: params.status,
      etag: params.etag,
      last_modified: params.lastModified,
      content_type: params.contentType,
      sha256,
      bytes: params.bytes.byteLength,
      file_path: relPath
    }

    atomicWriteBytes(filePath, params.bytes)
    atomicWriteText(metaPath, `${JSON.stringify(meta, null, 2)}\n`)
    return { meta, filePath, metaPath }
  }

  private record(meta: CachedFetchMeta, cacheHit: boolean, attempts: number): void {
    this.recorded.push({ ...meta, cache_hit: cacheHit, attempts })
  }
}
