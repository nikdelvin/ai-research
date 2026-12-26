import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { FieldTokenStockObservation, PrimarySource, SubProviderRecord } from '@ai-research/schema'
import { HttpFetchError, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'

export const CORE_DATA_PROVIDERS_URL = 'https://core.ac.uk/data-providers'
export const CORE_API_V3_BASE_URL = 'https://api.core.ac.uk/v3'
export const CORE_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

/**
 * Curated Top-7 global scholarly mega-hubs enriched via zero-auth CORE API v3 `/stats`
 * safely within a single anonymous rate-limit burst without triggering sliding 429 penalties.
 */
export const CORE_TOP_10_HUB_IDS: readonly number[] = [
  144, // arXiv.org e-Print Archive (US)
  150, // PubMed Central (US)
  4786, // Crossref (Global)
  645, // Directory of Open Access Journals / DOAJ (Global)
  324, // ZENODO (CH)
  2973, // HAL (FR)
  145, // CiteSeerX (US)
  160, // PhilPapers (GB)
  151, // NASA Technical Reports Server (US)
  636, // CERN Document Server (CH)
  5973, // SciELO (Global)
  1941, // Redalyc (MX)
  178 // DSpace@MIT (US)
]

/** Extended global + institutional hubs automatically enriched when `CORE_API_KEY` is configured. */
export const CORE_EXTENDED_HUB_IDS: readonly number[] = [
  4656, // Europe PubMed Central
  14247, // OSTI SciTec Connect (US)
  660, // Harvard DASH (US)
  183, // UC eScholarship (US)
  88, // Oxford ORA (GB)
  27, // Cambridge Apollo (GB)
  432 // Munich RePEc Personal Archive (DE)
]

const KNOWN_GLOBAL_HUB_ID_SET: ReadonlySet<number> = new Set([
  ...CORE_TOP_10_HUB_IDS,
  ...CORE_EXTENDED_HUB_IDS,
  3116 // Redalyc secondary entry
])

/** Published CORE free full-text corpus ceiling (~226M free full texts; SPEC.md §7.2 & sources.yaml). */
export const CORE_PUBLISHED_FREE_FULLTEXT_CORPUS = 226_000_000
export const CORE_TOKENS_PER_DOC_LOW = 5_000
export const CORE_TOKENS_PER_DOC_MID = 8_000
export const CORE_TOKENS_PER_DOC_HIGH = 12_000

const DATE_DIR_RE = /^\d{4}-\d{2}-\d{2}$/
const ISO2_RE = /^[A-Z]{2}$/

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  aacute: 'á',
  Aacute: 'Á',
  eacute: 'é',
  Eacute: 'É',
  iacute: 'í',
  Iacute: 'Í',
  oacute: 'ó',
  Oacute: 'Ó',
  uacute: 'ú',
  Uacute: 'Ú',
  ntilde: 'ñ',
  Ntilde: 'Ñ',
  uuml: 'ü',
  Uuml: 'Ü',
  ccedil: 'ç',
  Ccedil: 'Ç',
  atilde: 'ã',
  otilde: 'õ',
  acirc: 'â',
  ecirc: 'ê',
  ocirc: 'ô',
  agrave: 'à',
  egrave: 'è',
  rsquo: '’',
  lsquo: '‘',
  ndash: '–',
  mdash: '—'
}

export const decodeHtmlEntities = (raw: string): string =>
  raw
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16)
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : _m
    })
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10)
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : _m
    })
    .replace(/&([a-zA-Z]+);/g, (m, name: string) => NAMED_HTML_ENTITIES[name] ?? m)
    .replace(/Coru\uFFFDa/g, 'Coruña')
    .replace(/\uFFFD+/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export interface RawCoreProviderLocation {
  readonly countryCode?: string | null
  readonly countryName?: string | null
  readonly latitude?: number | null
  readonly longitude?: number | null
}

export interface RawCoreProviderEntry {
  readonly id?: number | string | null
  readonly openDoarId?: number | string | null
  readonly name?: string | null
  readonly normalizedName?: string | null
  readonly urlHomepage?: string | null
  readonly rorId?: string | null
  readonly institutionName?: string | null
  readonly dataProviderLocation?: RawCoreProviderLocation | null
}

export interface CoreStatsPayload {
  readonly id?: number
  readonly countMetadata?: number | null
  readonly countFullText?: number | null
  readonly countFulltext?: number | null
  readonly countDoi?: number | null
}

interface NextDataEnvelope {
  readonly props?: {
    readonly pageProps?: {
      readonly initialState?: {
        readonly dataProviders?: {
          readonly data?: readonly RawCoreProviderEntry[]
        }
      }
    }
  }
}

export interface SanitizedCoords {
  readonly latitude: number | null
  readonly longitude: number | null
  readonly droppedNullIsland: boolean
  readonly droppedOutOfBounds: boolean
}

/**
 * Sanitizes CORE geographic coordinates:
 * - Drops Null-Island `(0, 0)` sentinels (8,672 records in live CORE dump);
 * - Drops out-of-range latitudes (`|lat| > 90`) or longitudes (`|lon| > 180`) and unpaired values.
 */
export const sanitizeCoreCoords = (lat: number | null | undefined, lon: number | null | undefined): SanitizedCoords => {
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { latitude: null, longitude: null, droppedNullIsland: false, droppedOutOfBounds: false }
  }
  if (lat === 0 && lon === 0) {
    return { latitude: null, longitude: null, droppedNullIsland: true, droppedOutOfBounds: false }
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return { latitude: null, longitude: null, droppedNullIsland: false, droppedOutOfBounds: true }
  }
  return {
    latitude: Math.round(lat * 1_000_000) / 1_000_000,
    longitude: Math.round(lon * 1_000_000) / 1_000_000,
    droppedNullIsland: false,
    droppedOutOfBounds: false
  }
}

export type CoreProviderCategory =
  'global_or_subject_hub' | 'institutional_repository' | 'journal_or_ojs_portal' | 'other_provider'

const JOURNAL_NAME_RE =
  /\b(journal|jurnal|revista|dergi|revue|zeitschrift|annals|bulletin|quarterly|review|acta |ij[a-z]{2,}|ejournal|ojs)\b/i
const JOURNAL_URL_RE = /(dergipark|\/ojs|\/journal|\/jurnal|ejournal|ejurnal|pressto\.|revistas\.|journals\.)/i
const INSTITUTIONAL_NAME_RE =
  /\b(repository|repositorio|repositori|dspace|eprints|archive|archiv|library|bibliot|university|universit|college|institute|institut)\b/i

export const classifyCoreProviderCategory = (raw: RawCoreProviderEntry, numericId: number): CoreProviderCategory => {
  if (KNOWN_GLOBAL_HUB_ID_SET.has(numericId)) return 'global_or_subject_hub'
  const nm = raw.name ?? ''
  const url = raw.urlHomepage ?? ''
  const hasOpenDoar = raw.openDoarId !== null && raw.openDoarId !== undefined && String(raw.openDoarId).trim() !== ''
  const isJournal = JOURNAL_NAME_RE.test(nm) || JOURNAL_URL_RE.test(url)
  if (isJournal && !hasOpenDoar) return 'journal_or_ojs_portal'
  const hasInst =
    Boolean(raw.rorId?.trim()) || hasOpenDoar || Boolean(raw.institutionName?.trim()) || INSTITUTIONAL_NAME_RE.test(nm)
  if (hasInst) return 'institutional_repository'
  return 'other_provider'
}

export const extractCoreNextDataProviders = (html: string): readonly RawCoreProviderEntry[] => {
  const match = html.match(/<script\s+id="__NEXT_DATA__"\s+type="application\/json">([\s\S]*?)<\/script>/i)
  if (!match?.[1]) {
    throw new Error('Could not locate <script id="__NEXT_DATA__"> JSON payload in CORE data-providers HTML snapshot')
  }
  const parsed = JSON.parse(match[1]) as NextDataEnvelope
  const data = parsed.props?.pageProps?.initialState?.dataProviders?.data
  if (!Array.isArray(data)) {
    throw new Error('Missing props.pageProps.initialState.dataProviders.data array in CORE __NEXT_DATA__')
  }
  return data
}

interface SnapshotLocation {
  readonly htmlPath: string
  readonly capturedAt: string
  readonly sha256: string
  readonly html: string
}

interface SnapshotMetaSidecar {
  readonly fetched_at?: string
  readonly sha256?: string
}

const findLatestCachedSnapshot = (rootDir: string, explicitPath?: string): SnapshotLocation => {
  if (explicitPath) {
    if (!existsSync(explicitPath)) {
      throw new Error(`Explicit CORE snapshot file not found at "${explicitPath}"`)
    }
    const bytes = readFileSync(explicitPath)
    const sha256 = sha256Hex(bytes)
    const metaPath = explicitPath.replace(/\.html$/i, '.meta.json')
    let capturedAt = '2026-12-24T05:52:00Z'
    if (existsSync(metaPath)) {
      const meta = JSON.parse(readFileSync(metaPath, 'utf-8')) as SnapshotMetaSidecar
      if (meta.fetched_at) capturedAt = meta.fetched_at
    }
    return { htmlPath: explicitPath, capturedAt, sha256, html: bytes.toString('utf-8') }
  }

  const providerCacheDir = join(rootDir, '.cache', 'raw', 'core-ac-uk')
  if (existsSync(providerCacheDir)) {
    const dateDirs = readdirSync(providerCacheDir)
      .filter((d) => DATE_DIR_RE.test(d))
      .sort((a, b) => b.localeCompare(a))
    for (const day of dateDirs) {
      const dayDir = join(providerCacheDir, day)
      const htmlFile = readdirSync(dayDir).find((f) => f.endsWith('.html') && f.includes('data-providers'))
      if (!htmlFile) continue
      const htmlPath = join(dayDir, htmlFile)
      const bytes = readFileSync(htmlPath)
      const sha256 = sha256Hex(bytes)
      const metaPath = htmlPath.replace(/\.html$/i, '.meta.json')
      let capturedAt = `${day}T00:00:00Z`
      if (existsSync(metaPath)) {
        const meta = JSON.parse(readFileSync(metaPath, 'utf-8')) as SnapshotMetaSidecar
        if (meta.sha256 && meta.sha256 !== sha256) {
          throw new Error(`SHA-256 mismatch on cached CORE snapshot ${htmlPath}`)
        }
        if (meta.fetched_at) capturedAt = meta.fetched_at
      }
      return { htmlPath, capturedAt, sha256, html: bytes.toString('utf-8') }
    }
  }

  throw new Error(
    `No cached CORE __NEXT_DATA__ HTML snapshot found under .cache/raw/core-ac-uk/<YYYY-MM-DD>/. ` +
      `Because https://core.ac.uk/data-providers is gated by Cloudflare Managed Challenge, save the page manually from a browser to ` +
      `.cache/raw/core-ac-uk/<YYYY-MM-DD>/data-providers-next-data.html (never bypass Cloudflare).`
  )
}

const cleanOptionalString = (val: string | null | undefined): string | null => {
  if (typeof val !== 'string') return null
  const decoded = decodeHtmlEntities(val)
  return decoded.length > 0 ? decoded : null
}

const cleanCountryCode = (val: string | null | undefined): string | null => {
  if (typeof val !== 'string') return null
  const upper = val.trim().toUpperCase()
  return ISO2_RE.test(upper) ? upper : null
}

const cleanOpenDoarId = (val: number | string | null | undefined): number | string | null => {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 0) return val
  if (typeof val === 'string') {
    const trimmed = val.trim()
    if (!trimmed) return null
    if (/^\d+$/.test(trimmed)) return Number.parseInt(trimmed, 10)
    return trimmed
  }
  return null
}

export interface CoreProvidersAdapterOptions {
  readonly apiBaseUrl?: string
  readonly snapshotPath?: string
  readonly hubIds?: readonly number[]
  readonly enrichStats?: boolean
  readonly idPrefix?: string
}

export const createCoreProvidersAdapter = (options: CoreProvidersAdapterOptions = {}): SyncAdapter => {
  const apiBaseUrl = (options.apiBaseUrl ?? CORE_API_V3_BASE_URL).replace(/\/+$/, '')
  const enrichStats = options.enrichStats ?? true
  const idPrefix = options.idPrefix ?? ''

  return {
    id: 'core-providers',
    providerId: 'core-ac-uk',
    description:
      'CORE 16,260 Data Providers (__NEXT_DATA__ cached snapshot parser + official API v3 /stats mega-hub enrichment)',
    ring: '1B',
    paperId: 'paper_2',
    optionalEnvVars: ['CORE_API_KEY'],
    run: async (ctx: SyncContext) => {
      const snapshot = findLatestCachedSnapshot(ctx.rootDir, options.snapshotPath)
      const rawEntries = extractCoreNextDataProviders(snapshot.html)
      const capturedAt = snapshot.capturedAt
      const observedAt = capturedAt.slice(0, 10)
      const sourceId = `${idPrefix}src-core-data-providers-${observedAt.slice(0, 4)}`

      // 1. Optional API v3 `/v3/data-providers/{id}/stats` enrichment (Top-10 zero-auth; Top-20 with CORE_API_KEY)
      const apiKey = ctx.env.CORE_API_KEY?.trim()
      const headers: Record<string, string> = {
        'User-Agent': CORE_USER_AGENT,
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
      }
      const targetHubIds =
        options.hubIds ?? (apiKey ? [...CORE_TOP_10_HUB_IDS, ...CORE_EXTENDED_HUB_IDS] : CORE_TOP_10_HUB_IDS)

      const statsById = new Map<
        number,
        { readonly metadata: number | null; readonly fulltext: number | null; readonly doi: number | null }
      >()
      const statsDigests: string[] = []

      if (enrichStats) {
        // Reuse any previously cached stats before spending CORE's tight 10 req / 10-min anonymous burst
        for (const hubId of targetHubIds) {
          const statsUrl = `${apiBaseUrl}/data-providers/${hubId}/stats`
          try {
            let res: Awaited<ReturnType<typeof ctx.http.fetch>>
            try {
              res = await ctx.http.fetch({
                providerId: 'core-ac-uk',
                url: statsUrl,
                slug: `provider-stats-${hubId}`,
                extension: 'json',
                headers,
                mode: 'offline',
                maxRetries: 0,
                signal: ctx.signal
              })
            } catch {
              res = await ctx.http.fetch({
                providerId: 'core-ac-uk',
                url: statsUrl,
                slug: `provider-stats-${hubId}`,
                extension: 'json',
                headers,
                maxRetries: 0,
                signal: ctx.signal
              })
            }
            const payload = res.json<CoreStatsPayload>()
            const meta =
              typeof payload.countMetadata === 'number' &&
              Number.isFinite(payload.countMetadata) &&
              payload.countMetadata >= 0
                ? Math.round(payload.countMetadata)
                : null
            const rawFt = payload.countFullText ?? payload.countFulltext
            const ft = typeof rawFt === 'number' && Number.isFinite(rawFt) && rawFt >= 0 ? Math.round(rawFt) : null
            const doi =
              typeof payload.countDoi === 'number' && Number.isFinite(payload.countDoi) && payload.countDoi >= 0
                ? Math.round(payload.countDoi)
                : null
            statsById.set(hubId, { metadata: meta, fulltext: ft, doi })
            statsDigests.push(`${hubId}:${meta ?? 'null'}:${ft ?? 'null'}:${doi ?? 'null'}`)
          } catch (err) {
            // CORE API v3 anonymous 429s extend the 10-minute sliding penalty window — stop immediately on 429
            if (err instanceof HttpFetchError && err.status === 429) {
              break
            }
            // Graceful degradation if an individual hub is absent from offline cache or temporarily unavailable
          }
        }
      }

      // 2. Transform and deduplicate all ~16,260 providers cleanly
      const seenIds = new Set<number>()
      const records: SubProviderRecord[] = []

      for (const raw of rawEntries) {
        ctx.prisma.recordIdentified(1)
        const numericId = typeof raw.id === 'number' ? raw.id : typeof raw.id === 'string' ? Number(raw.id) : Number.NaN
        if (!Number.isInteger(numericId) || numericId <= 0) {
          ctx.prisma.recordScreened(1)
          ctx.prisma.recordExcluded('invalid_provider_id', 1)
          continue
        }
        if (seenIds.has(numericId)) {
          ctx.prisma.recordDeduplicated(1)
          continue
        }
        seenIds.add(numericId)
        ctx.prisma.recordScreened(1)

        const name = cleanOptionalString(raw.name)
        if (!name) {
          ctx.prisma.recordExcluded('empty_provider_name', 1)
          continue
        }
        const normalizedName = cleanOptionalString(raw.normalizedName) ?? name
        const loc = raw.dataProviderLocation
        const coords = sanitizeCoreCoords(loc?.latitude, loc?.longitude)
        const stats = statsById.get(numericId)

        records.push({
          record_id: `${idPrefix}core-${numericId}`,
          directory_source: 'core_ac_uk',
          external_id: String(numericId),
          name,
          normalized_name: normalizedName,
          homepage_url: cleanOptionalString(raw.urlHomepage),
          institution_name: cleanOptionalString(raw.institutionName),
          country_iso2: cleanCountryCode(loc?.countryCode),
          latitude: coords.latitude,
          longitude: coords.longitude,
          ror_id: cleanOptionalString(raw.rorId),
          opendoar_id: cleanOpenDoarId(raw.openDoarId),
          category: classifyCoreProviderCategory(raw, numericId),
          is_free: true,
          is_open_source: null,
          description: null,
          metadata_count: stats?.metadata ?? null,
          fulltext_count: stats?.fulltext ?? null,
          doi_count: stats?.doi ?? null,
          captured_at: capturedAt
        })
        ctx.prisma.recordIncluded(1)
      }

      records.sort((a, b) => Number(a.external_id) - Number(b.external_id))

      // 3. Emit 1 aggregate multi-repository triangulation row into `field_token_stock`
      const aggregateTokenStock: FieldTokenStockObservation = {
        obs_id: `${idPrefix}fts-core-ac-uk-general-multidisciplinary-open-access-restricted-raw-${observedAt}`,
        field_id: 'field/general-multidisciplinary',
        source_id: 'src/core-ac-uk',
        observed_at: observedAt,
        access_bucket: 'open_access_restricted',
        dedup_state: 'raw',
        doc_count: CORE_PUBLISHED_FREE_FULLTEXT_CORPUS,
        avg_tokens_per_doc_prior: CORE_TOKENS_PER_DOC_MID,
        tokens_low: CORE_PUBLISHED_FREE_FULLTEXT_CORPUS * CORE_TOKENS_PER_DOC_LOW,
        tokens_mid: CORE_PUBLISHED_FREE_FULLTEXT_CORPUS * CORE_TOKENS_PER_DOC_MID,
        tokens_high: CORE_PUBLISHED_FREE_FULLTEXT_CORPUS * CORE_TOKENS_PER_DOC_HIGH,
        effective_epoch_multiplier: 1,
        estimation_method: 'doc_count_x_avg_tokens',
        confidence: 'low',
        source_id_citation: sourceId
      }
      ctx.prisma.recordIdentified(1)
      ctx.prisma.recordScreened(1)
      ctx.prisma.recordIncluded(1)

      // 4. Emit canonical PrimarySource snapshot
      const primarySource: PrimarySource = {
        source_id: sourceId,
        source_kind: 'dataset',
        title: `CORE Global Data Providers Directory (${records.length.toLocaleString()} Repositories) & API v3 Hub Stats (${observedAt})`,
        authors_or_org: 'CORE (The Open University & Jisc)',
        published_at: observedAt,
        captured_at: capturedAt,
        canonical_url: CORE_DATA_PROVIDERS_URL,
        wayback_url: null,
        license_spdx: 'Open-Access-Metadata',
        storage_mode: 'metadata_only',
        content_sha256: sha256Hex(`${snapshot.sha256}::${statsDigests.sort().join('|')}`),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }

      return {
        tables: {
          sources: [primarySource],
          core_data_providers: records,
          field_token_stock: [aggregateTokenStock]
        },
        databasesQueried: ['core-ac-uk'],
        searchQueryExact: `core.ac.uk/data-providers (__NEXT_DATA__ snapshot, N=${records.length}) + api.core.ac.uk/v3/data-providers/{id}/stats (${statsById.size}/${targetHubIds.length} mega-hubs)`
      }
    }
  }
}

export const coreProvidersAdapter: SyncAdapter = createCoreProvidersAdapter()
