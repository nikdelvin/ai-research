import { Database } from 'bun:sqlite'
import { DIST_DB_PATH, parseJsonStringArray } from './shared.ts'

export const SOURCE_FLAG = {
  MODEL: 1,
  FIELD: 2,
  FIGURE: 4,
  BLOCKER: 8,
  MILESTONE: 16,
  FINDING: 32,
  HAS_SHA: 64,
  HAS_WAYBACK: 128,
  OPEN_CARD: 256,
  FIELD_DIRECT: 512
} as const

export const CANONICAL_RING_ORDER = ['1A', '1B', '2', '2B', '2C', '2D', '3A', '3B', '3C', '3D', '4', 'X'] as const
export type TimelineRingCode = (typeof CANONICAL_RING_ORDER)[number]

const SHARD_TARGET_BYTES = 210_000

const TABLE_TO_TIMELINE_RING: Readonly<Record<string, TimelineRingCode>> = {
  models: '1A',
  models_tier2: '1A',
  evals: '1A',
  composites: '1A',
  pricing_perf: '1A',
  compute: '1A',
  milestones: '1A',
  real_world_rcts: '1A',
  usage_evidence: '1B',
  field_token_stock: '1B',
  openalex_field_stats: '1B',
  common_crawl_stats: '1B',
  open_corpus_mixes: '1B',
  data_centers: '2',
  chip_supply: '2',
  corporate_financials: '2',
  equity_valuations: '2',
  structured_financing_deals: '2',
  policy_social_events: '2',
  macro_labor_series: '2',
  historical_bubbles: '2',
  supply_chokepoints: '2',
  robot_platforms: '2B',
  robotics_deployments: '2B',
  occupation_exposure: '2B',
  embodied_models: '2B',
  software_supply_series: '2C',
  software_product_cohort: '2C',
  saas_market_panel: '2D',
  post_ai_archetypes: '2D',
  sovereign_macro: '3A',
  demographics_fiscal: '3A',
  metascience_tfp: '3A',
  defense_budgets: '3A',
  sociology_indicators: '3A',
  key_figures: '3B',
  figure_relationships: '3B',
  figure_stance_shifts: '3B',
  brain_subsystems: '3C',
  human_ai_bandwidth: '3C',
  neuromodulatory_loops: '3D',
  niche_construction_equilibria: '3D',
  blockers: '4',
  claim_audits: '4',
  security_audits: '4',
  forecasts: '4',
  cross_ring_mechanisms: 'X',
  synthesis_findings: 'X'
}

export interface TimelineMeta {
  readonly totalSources: number
  readonly linkedSources: number
  readonly unlinkedSources: number
  readonly referencingTables: number
  readonly totalRowRefs: number
  readonly shaVerifiedCount: number
  readonly shaNullCount: number
  readonly waybackCount: number
  readonly openCardCount: number
  readonly digestCount: number
  readonly citationIndexedCount: number
  readonly totalCitations: number
  readonly uniqueDomains: number
  readonly rawHostnames: number
  readonly bareRootUrls: number
  readonly duplicateUrlGroups: number
  readonly milestoneCount: number
  readonly milestoneDistinctSources: number
  readonly policyEventCount: number
  readonly policyLinkedCount: number
  readonly providerCount: number
  readonly modelLinkedCount: number
  readonly fieldLinkedCount: number
  readonly fieldDirectCount: number
  readonly fieldIndirectOnlyCount: number
  readonly figureLinkedCount: number
  readonly blockerLinkedCount: number
  readonly findingLinkedCount: number
  readonly minPublishedDate: string
  readonly maxPublishedDate: string
  readonly year2026Sources: number
  readonly year2026Citations: number
  readonly shardCount: number
}

export interface TimelineDicts {
  readonly kinds: readonly string[]
  readonly domains: readonly string[]
  readonly licenses: readonly string[]
}

export interface TimelineYearBucket {
  readonly year: number
  readonly total: number
  readonly openCard: number
  readonly digest: number
  readonly shaVerified: number
  readonly citations: number
}

export interface TimelineKindSummary {
  readonly kind: string
  readonly count: number
  readonly citedCount: number
  readonly shaNullCount: number
  readonly openCardCount: number
}

export interface TimelineRingSummary {
  readonly ring: TimelineRingCode
  readonly count: number
}

export interface TimelineNamedCount {
  readonly label: string
  readonly count: number
}

export interface TimelineLicenseSummary {
  readonly license: string
  readonly count: number
  readonly openCardCount: number
  readonly digestCount: number
}

export interface TimelineTopCitedRow {
  readonly sourceId: string
  readonly title: string
  readonly year: number
  readonly kind: string
  readonly citations: number
  readonly velocityPerYr: number | null
}

export interface TimelineEraRow {
  readonly id: string
  readonly order: number
  readonly shortLabel: string
  readonly name: string
  readonly startYear: number
  readonly endYear: number | null
  readonly anchor: string
}

/**
 * [eventId, date, epochId, category, title, summary, sourceId, linkedEntityCount]
 */
export type TimelineMilestoneTuple = readonly [string, string, string, string, string, string, string, number]

/**
 * [eventId, date, countryIso2, category, impactDirection, docketOrStatuteId, summary, sourceId]
 */
export type TimelinePolicyTuple = readonly [string, string, string, string, string, string | null, string, string]

export interface TimelineProviderRow {
  readonly id: string
  readonly name: string
  readonly tier: string
  readonly ring: string
  readonly authMode: string
  readonly format: string
  readonly licenseSpdx: string
  readonly refreshCadence: string
  readonly url: string
}

export interface TimelineShardMeta {
  readonly shardIndex: number
  readonly fileName: string
  readonly url: string
  readonly count: number
  readonly minDate: string
  readonly maxDate: string
  readonly bytes: number
}

/**
 * [sourceId, kindIdx, publishedAt, title, authors, domainIdx, licenseIdx,
 *  citationCount, citationVelocity, flags, refCount, ringsCsv,
 *  canonicalUrl, waybackUrl, sha12, modelIds, fieldIds, figureIds, blockerIds]
 */
export type TimelineSourceTuple = readonly [
  string,
  number,
  string,
  string,
  string,
  number,
  number,
  number | null,
  number | null,
  number,
  number,
  string,
  string,
  string | null,
  string | null,
  readonly string[],
  readonly string[],
  readonly string[],
  readonly string[]
]

export interface TimelinePayload {
  readonly meta: TimelineMeta
  readonly dicts: TimelineDicts
  readonly yearSeries: readonly TimelineYearBucket[]
  readonly kindCounts: readonly TimelineKindSummary[]
  readonly ringCounts: readonly TimelineRingSummary[]
  readonly topDomains: readonly TimelineNamedCount[]
  readonly licenseCounts: readonly TimelineLicenseSummary[]
  readonly topCited: readonly TimelineTopCitedRow[]
  readonly eras: readonly TimelineEraRow[]
  readonly milestones: readonly TimelineMilestoneTuple[]
  readonly policyEvents: readonly TimelinePolicyTuple[]
  readonly providers: readonly TimelineProviderRow[]
  readonly shards: readonly TimelineShardMeta[]
}

export interface TimelineShardPayload {
  readonly shardIndex: number
  readonly count: number
  readonly minDate: string
  readonly maxDate: string
  readonly items: readonly TimelineSourceTuple[]
}

export interface TimelineBuildOutput {
  readonly core: TimelinePayload
  readonly shards: readonly TimelineShardPayload[]
}

interface RawSourceRow {
  readonly source_id: string
  readonly source_kind: string
  readonly title: string
  readonly authors_or_org: string | null
  readonly published_at: string | null
  readonly canonical_url: string
  readonly wayback_url: string | null
  readonly license_spdx: string | null
  readonly storage_mode: string
  readonly content_sha256: string | null
  readonly citation_count: number | null
  readonly citation_velocity_per_yr: number | null
}

interface RawEraDbRow {
  readonly id: string
  readonly order: number
  readonly name: string
  readonly start_year: number
  readonly end_year: number | null
  readonly anchor_milestone: string
}

interface RawMilestoneDbRow {
  readonly event_id: string
  readonly date: string
  readonly epoch_id: string
  readonly category: string
  readonly title: string
  readonly summary: string
  readonly linked_entity_ids: string | null
  readonly source_id: string
}

interface RawPolicyDbRow {
  readonly event_id: string
  readonly date: string
  readonly country_iso2: string
  readonly category: string
  readonly impact_direction: string
  readonly docket_or_statute_id: string | null
  readonly summary: string
  readonly source_id: string
}

interface RawProviderDbRow {
  readonly id: string
  readonly name: string
  readonly tier: string
  readonly ring: string
  readonly auth_mode: string
  readonly format: string
  readonly license_spdx: string
  readonly refresh_cadence: string
  readonly endpoint_or_url: string
}

const isCanonicalTable = (name: string): boolean =>
  !name.startsWith('sqlite_') &&
  !name.startsWith('fts_') &&
  !name.endsWith('_fts') &&
  !name.includes('_fts_') &&
  name !== 'sources'

const truncate = (text: string, maxChars: number): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

const pushCapped = (map: Map<string, string[]>, sourceId: string, entityId: string, limit: number): void => {
  let list = map.get(sourceId)
  if (!list) {
    list = []
    map.set(sourceId, list)
  }
  if (list.length >= limit || list.includes(entityId)) return
  list.push(entityId)
}

const extractIdsFromCell = (value: unknown, validSourceIds: ReadonlySet<string>): string[] => {
  if (typeof value !== 'string' || value.length === 0) return []
  if (value.trimStart().startsWith('[')) {
    const out: string[] = []
    for (const item of parseJsonStringArray(value)) {
      if (validSourceIds.has(item)) out.push(item)
    }
    return out
  }
  return validSourceIds.has(value) ? [value] : []
}

const normalizeDomain = (
  urlStr: string
): { readonly rawHost: string; readonly domain: string; readonly bare: boolean } => {
  try {
    const parsed = new URL(urlStr)
    const rawHost = parsed.hostname.toLowerCase()
    const domain = rawHost.replace(/^www\./, '')
    const bare = parsed.pathname === '/' || parsed.pathname === ''
    return { rawHost, domain, bare }
  } catch {
    return { rawHost: 'unknown', domain: 'unknown', bare: false }
  }
}

const internString = (value: string, map: Map<string, number>, list: string[]): number => {
  const existing = map.get(value)
  if (existing !== undefined) return existing
  const idx = list.length
  list.push(value)
  map.set(value, idx)
  return idx
}

const packShards = (
  tuples: readonly TimelineSourceTuple[]
): {
  readonly shards: TimelineShardPayload[]
  readonly shardMetas: TimelineShardMeta[]
} => {
  const shards: TimelineShardPayload[] = []
  const shardMetas: TimelineShardMeta[] = []
  let cursor = 0
  let shardIndex = 0

  while (cursor < tuples.length) {
    const items: TimelineSourceTuple[] = []
    let minDate = ''
    let maxDate = ''
    let approxBytes = 96

    while (cursor < tuples.length) {
      const tuple = tuples[cursor]
      if (!tuple) break
      const tupleBytes = Buffer.byteLength(JSON.stringify(tuple), 'utf-8') + (items.length > 0 ? 1 : 0)
      if (items.length > 0 && approxBytes + tupleBytes > SHARD_TARGET_BYTES) {
        const candidate: TimelineShardPayload = { shardIndex, count: items.length, minDate, maxDate, items }
        const exactBytes = Buffer.byteLength(`${JSON.stringify(candidate)}\n`, 'utf-8')
        if (exactBytes + tupleBytes > SHARD_TARGET_BYTES) break
        approxBytes = exactBytes
      }
      items.push(tuple)
      const pubDate = tuple[2]
      if (pubDate.length > 0) {
        if (minDate.length === 0 || pubDate < minDate) minDate = pubDate
        if (maxDate.length === 0 || pubDate > maxDate) maxDate = pubDate
      }
      approxBytes += tupleBytes
      cursor += 1
    }

    const payload: TimelineShardPayload = { shardIndex, count: items.length, minDate, maxDate, items }
    const bytes = Buffer.byteLength(`${JSON.stringify(payload)}\n`, 'utf-8')
    shards.push(payload)
    shardMetas.push({
      shardIndex,
      fileName: `sources-${shardIndex}.json`,
      url: `/data/timeline/sources-${shardIndex}.json`,
      count: items.length,
      minDate,
      maxDate,
      bytes
    })
    shardIndex += 1
  }

  return { shards, shardMetas }
}

export const buildTimelineData = (paths: { readonly dbPath?: string } = {}): TimelineBuildOutput => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const db = new Database(dbPath, { readonly: true })

  try {
    const sources = db
      .query<RawSourceRow, []>(
        `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url,
                wayback_url, license_spdx, storage_mode, content_sha256,
                citation_count, citation_velocity_per_yr
         FROM sources
         ORDER BY COALESCE(published_at, '') DESC, source_id ASC`
      )
      .all()

    const validSourceIds = new Set(sources.map((row) => row.source_id))
    const refCounts = new Map<string, number>()
    const sourceRings = new Map<string, Set<TimelineRingCode>>()

    // Strict JS FTS filter avoids SQLite's `NOT LIKE '%_fts%'` underscore-wildcard bug
    // that silently drops `figure_stance_shifts` (contains substring `ifts`).
    const allTables = db
      .query<{ name: string }, []>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((r) => r.name)
      .filter(isCanonicalTable)

    let referencingTables = 0
    let totalRowRefs = 0
    const linkedSourceSet = new Set<string>()
    const tableSourceSets = new Map<string, Set<string>>()

    for (const table of allTables) {
      const cols = db
        .query<{ name: string }, []>(`PRAGMA table_info("${table}")`)
        .all()
        .map((c) => c.name)
        .filter((c) => c.includes('source_id') || c.includes('evidence_source'))
      if (cols.length === 0) continue

      const selectExpr = cols.map((c) => `"${c}"`).join(', ')
      const rows = db.query<Record<string, unknown>, []>(`SELECT ${selectExpr} FROM "${table}"`).all()
      const ring = TABLE_TO_TIMELINE_RING[table]
      let tableHits = 0
      const tableSources = new Set<string>()

      for (const row of rows) {
        for (const col of cols) {
          const ids = extractIdsFromCell(row[col], validSourceIds)
          for (const sid of ids) {
            tableHits += 1
            totalRowRefs += 1
            linkedSourceSet.add(sid)
            tableSources.add(sid)
            refCounts.set(sid, (refCounts.get(sid) ?? 0) + 1)
            if (ring) {
              let set = sourceRings.get(sid)
              if (!set) {
                set = new Set()
                sourceRings.set(sid, set)
              }
              set.add(ring)
            }
          }
        }
      }

      if (tableHits > 0) {
        referencingTables += 1
        tableSourceSets.set(table, tableSources)
        if (!ring) {
          throw new Error(`Unmapped source-referencing table "${table}". Update TABLE_TO_TIMELINE_RING.`)
        }
      }
    }

    // Reverse entity linkages with exact canonical filtering.
    const modelLinked = new Set<string>()
    const modelSamples = new Map<string, string[]>()
    for (const q of [
      'SELECT id AS eid, primary_source_ids AS s FROM models',
      'SELECT id AS eid, primary_source_ids AS s FROM models_tier2',
      'SELECT model_id AS eid, source_id AS s FROM evals WHERE model_id IS NOT NULL',
      'SELECT model_id AS eid, source_id AS s FROM composites WHERE model_id IS NOT NULL',
      'SELECT model_id AS eid, source_id AS s FROM pricing_perf WHERE model_id IS NOT NULL',
      'SELECT model_id AS eid, source_id AS s FROM compute WHERE model_id IS NOT NULL'
    ]) {
      for (const r of db.query<{ eid: string; s: string | null }, []>(q).all()) {
        for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
          modelLinked.add(sid)
          pushCapped(modelSamples, sid, r.eid, 3)
        }
      }
    }

    const fieldDirect = new Set<string>()
    const fieldLinked = new Set<string>()
    const fieldSamples = new Map<string, string[]>()

    for (const r of db
      .query<{ field_id: string; s: string | null }, []>(
        'SELECT field_id, source_id_citation AS s FROM field_token_stock WHERE source_id_citation IS NOT NULL'
      )
      .all()) {
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        fieldDirect.add(sid)
        fieldLinked.add(sid)
        pushCapped(fieldSamples, sid, r.field_id, 2)
      }
    }
    for (const r of db
      .query<{ fids: string | null; s: string | null }, []>(
        'SELECT canonical_field_ids AS fids, source_id AS s FROM openalex_field_stats WHERE source_id IS NOT NULL'
      )
      .all()) {
      const fids = parseJsonStringArray(r.fids)
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        fieldDirect.add(sid)
        fieldLinked.add(sid)
        for (const fid of fids) pushCapped(fieldSamples, sid, fid, 2)
      }
    }
    for (const r of db
      .query<{ fids: string | null; s: string | null }, []>(
        `SELECT ue.source_id_citation AS s, ts.primary_field_ids AS fids
         FROM usage_evidence ue
         JOIN training_sources ts ON ue.source_id = ts.id
         WHERE ue.source_id_citation IS NOT NULL`
      )
      .all()) {
      const fids = parseJsonStringArray(r.fids)
      if (fids.length === 0) continue
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        fieldLinked.add(sid)
        for (const fid of fids) pushCapped(fieldSamples, sid, fid, 2)
      }
    }
    const fieldIndirectOnlyCount = [...fieldLinked].filter((sid) => !fieldDirect.has(sid)).length

    const figureLinked = new Set<string>()
    const figureSamples = new Map<string, string[]>()
    for (const r of db
      .query<{ id: string; s: string | null }, []>('SELECT id, primary_source_ids AS s FROM key_figures')
      .all()) {
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        figureLinked.add(sid)
        pushCapped(figureSamples, sid, r.id, 3)
      }
    }
    for (const r of db
      .query<{ src: string; dst: string; s: string | null }, []>(
        'SELECT source_figure_id AS src, target_figure_id AS dst, source_id AS s FROM figure_relationships'
      )
      .all()) {
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        figureLinked.add(sid)
        pushCapped(figureSamples, sid, r.src, 3)
        pushCapped(figureSamples, sid, r.dst, 3)
      }
    }
    for (const r of db
      .query<{ fid: string; s: string | null }, []>(
        'SELECT figure_id AS fid, source_ids AS s FROM figure_stance_shifts'
      )
      .all()) {
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        figureLinked.add(sid)
        pushCapped(figureSamples, sid, r.fid, 3)
      }
    }

    const blockerLinked = new Set<string>()
    const blockerSamples = new Map<string, string[]>()
    for (const r of db.query<{ id: string; s: string | null }, []>('SELECT id, source_ids AS s FROM blockers').all()) {
      for (const sid of extractIdsFromCell(r.s, validSourceIds)) {
        blockerLinked.add(sid)
        pushCapped(blockerSamples, sid, r.id, 2)
      }
    }

    const milestoneLinked = tableSourceSets.get('milestones') ?? new Set<string>()
    const findingLinked = tableSourceSets.get('synthesis_findings') ?? new Set<string>()
    const policyLinked = tableSourceSets.get('policy_social_events') ?? new Set<string>()

    const erasRaw = db
      .query<RawEraDbRow, []>(
        'SELECT id, "order", name, start_year, end_year, anchor_milestone FROM eras ORDER BY "order" ASC'
      )
      .all()
    const eras: TimelineEraRow[] = erasRaw.map((era) => ({
      id: era.id,
      order: era.order,
      shortLabel: `E${era.order}`,
      name: truncate(era.name.replace(/^Epoch \d+:\s*/, '').replace(/\s*\([^)]*\)$/, ''), 36),
      startYear: era.start_year,
      endYear: era.end_year,
      anchor: truncate(era.anchor_milestone, 56)
    }))

    const milestonesRaw = db
      .query<RawMilestoneDbRow, []>(
        `SELECT event_id, date, epoch_id, category, title, summary, linked_entity_ids, source_id
         FROM milestones
         ORDER BY date DESC, event_id ASC`
      )
      .all()
    const milestones: TimelineMilestoneTuple[] = milestonesRaw.map((m) => [
      m.event_id,
      m.date,
      m.epoch_id,
      m.category,
      truncate(m.title, 110),
      truncate(m.summary, 200),
      m.source_id,
      parseJsonStringArray(m.linked_entity_ids).length
    ])

    const policyRaw = db
      .query<RawPolicyDbRow, []>(
        `SELECT event_id, date, country_iso2, category, impact_direction, docket_or_statute_id, summary, source_id
         FROM policy_social_events
         ORDER BY date DESC, event_id ASC`
      )
      .all()
    const policyEvents: TimelinePolicyTuple[] = policyRaw.map((p) => [
      p.event_id,
      p.date,
      p.country_iso2,
      p.category,
      p.impact_direction,
      p.docket_or_statute_id,
      truncate(p.summary, 190),
      p.source_id
    ])

    const providersRaw = db
      .query<RawProviderDbRow, []>(
        `SELECT id, name, tier, ring, auth_mode, format, license_spdx, refresh_cadence, endpoint_or_url
         FROM v_provider_catalog
         ORDER BY ring ASC, id ASC`
      )
      .all()
    const providers: TimelineProviderRow[] = providersRaw.map((p) => ({
      id: p.id,
      name: p.name,
      tier: p.tier,
      ring: p.ring,
      authMode: p.auth_mode,
      format: p.format,
      licenseSpdx: p.license_spdx,
      refreshCadence: p.refresh_cadence,
      url: p.endpoint_or_url
    }))

    // Aggregates, dictionaries & tuples.
    const kindList: string[] = []
    const kindMap = new Map<string, number>()
    const domainList: string[] = []
    const domainMap = new Map<string, number>()
    const licenseList: string[] = []
    const licenseMap = new Map<string, number>()

    const rawHostSet = new Set<string>()
    const domainSet = new Set<string>()
    const urlCounts = new Map<string, number>()
    const yearAgg = new Map<
      number,
      { total: number; openCard: number; digest: number; shaVerified: number; citations: number }
    >()
    const kindAgg = new Map<
      string,
      { count: number; citedCount: number; shaNullCount: number; openCardCount: number }
    >()
    const domainAgg = new Map<string, number>()
    const licenseAgg = new Map<string, { count: number; openCardCount: number; digestCount: number }>()

    let shaVerifiedCount = 0
    let shaNullCount = 0
    let waybackCount = 0
    let openCardCount = 0
    let digestCount = 0
    let citationIndexedCount = 0
    let totalCitations = 0
    let bareRootUrls = 0
    let minPublishedDate = ''
    let maxPublishedDate = ''
    let year2026Sources = 0
    let year2026Citations = 0

    const tuples: TimelineSourceTuple[] = []

    for (const src of sources) {
      const pubDate = src.published_at ?? ''
      if (pubDate.length > 0) {
        if (minPublishedDate.length === 0 || pubDate < minPublishedDate) minPublishedDate = pubDate
        if (maxPublishedDate.length === 0 || pubDate > maxPublishedDate) maxPublishedDate = pubDate
      }
      const year = pubDate.length >= 4 ? Number(pubDate.slice(0, 4)) : 0
      const hasSha = src.content_sha256 !== null && src.content_sha256.length > 0
      const hasWayback = src.wayback_url !== null && src.wayback_url.length > 0
      const isOpenCard = src.storage_mode === 'full_markdown_snapshot'
      const cited = src.citation_count !== null

      if (hasSha) shaVerifiedCount += 1
      else shaNullCount += 1
      if (hasWayback) waybackCount += 1
      if (isOpenCard) openCardCount += 1
      else digestCount += 1
      if (cited) {
        citationIndexedCount += 1
        totalCitations += src.citation_count ?? 0
      }

      if (year === 2026) {
        year2026Sources += 1
        year2026Citations += src.citation_count ?? 0
      }

      if (year >= 1800) {
        const yBucket = yearAgg.get(year) ?? { total: 0, openCard: 0, digest: 0, shaVerified: 0, citations: 0 }
        yBucket.total += 1
        if (isOpenCard) yBucket.openCard += 1
        else yBucket.digest += 1
        if (hasSha) yBucket.shaVerified += 1
        yBucket.citations += src.citation_count ?? 0
        yearAgg.set(year, yBucket)
      }

      const kBucket = kindAgg.get(src.source_kind) ?? { count: 0, citedCount: 0, shaNullCount: 0, openCardCount: 0 }
      kBucket.count += 1
      if (cited) kBucket.citedCount += 1
      if (!hasSha) kBucket.shaNullCount += 1
      if (isOpenCard) kBucket.openCardCount += 1
      kindAgg.set(src.source_kind, kBucket)

      const { rawHost, domain, bare } = normalizeDomain(src.canonical_url)
      rawHostSet.add(rawHost)
      domainSet.add(domain)
      if (bare) bareRootUrls += 1
      domainAgg.set(domain, (domainAgg.get(domain) ?? 0) + 1)
      urlCounts.set(src.canonical_url, (urlCounts.get(src.canonical_url) ?? 0) + 1)

      const license = src.license_spdx ?? 'Unspecified'
      const lBucket = licenseAgg.get(license) ?? { count: 0, openCardCount: 0, digestCount: 0 }
      lBucket.count += 1
      if (isOpenCard) lBucket.openCardCount += 1
      else lBucket.digestCount += 1
      licenseAgg.set(license, lBucket)

      let flags = 0
      if (modelLinked.has(src.source_id)) flags |= SOURCE_FLAG.MODEL
      if (fieldLinked.has(src.source_id)) flags |= SOURCE_FLAG.FIELD
      if (figureLinked.has(src.source_id)) flags |= SOURCE_FLAG.FIGURE
      if (blockerLinked.has(src.source_id)) flags |= SOURCE_FLAG.BLOCKER
      if (milestoneLinked.has(src.source_id)) flags |= SOURCE_FLAG.MILESTONE
      if (findingLinked.has(src.source_id)) flags |= SOURCE_FLAG.FINDING
      if (hasSha) flags |= SOURCE_FLAG.HAS_SHA
      if (hasWayback) flags |= SOURCE_FLAG.HAS_WAYBACK
      if (isOpenCard) flags |= SOURCE_FLAG.OPEN_CARD
      if (fieldDirect.has(src.source_id)) flags |= SOURCE_FLAG.FIELD_DIRECT

      const ringSet = sourceRings.get(src.source_id)
      const ringsCsv = ringSet ? CANONICAL_RING_ORDER.filter((r) => ringSet.has(r)).join(',') : ''

      tuples.push([
        src.source_id,
        internString(src.source_kind, kindMap, kindList),
        pubDate,
        truncate(src.title, 180),
        truncate(src.authors_or_org ?? '', 80),
        internString(domain, domainMap, domainList),
        internString(license, licenseMap, licenseList),
        src.citation_count,
        src.citation_velocity_per_yr !== null ? Number(src.citation_velocity_per_yr.toFixed(1)) : null,
        flags,
        refCounts.get(src.source_id) ?? 0,
        ringsCsv,
        src.canonical_url,
        src.wayback_url,
        hasSha ? (src.content_sha256 ?? '').slice(0, 12) : null,
        modelSamples.get(src.source_id) ?? [],
        fieldSamples.get(src.source_id) ?? [],
        figureSamples.get(src.source_id) ?? [],
        blockerSamples.get(src.source_id) ?? []
      ])
    }

    let duplicateUrlGroups = 0
    for (const cnt of urlCounts.values()) {
      if (cnt > 1) duplicateUrlGroups += 1
    }

    const yearSeries: TimelineYearBucket[] = [...yearAgg.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([year, v]) => ({
        year,
        total: v.total,
        openCard: v.openCard,
        digest: v.digest,
        shaVerified: v.shaVerified,
        citations: v.citations
      }))

    const kindCounts: TimelineKindSummary[] = [...kindAgg.entries()]
      .sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
      .map(([kind, v]) => ({
        kind,
        count: v.count,
        citedCount: v.citedCount,
        shaNullCount: v.shaNullCount,
        openCardCount: v.openCardCount
      }))

    const ringCountMap = new Map<TimelineRingCode, number>()
    for (const ringSet of sourceRings.values()) {
      for (const r of ringSet) {
        ringCountMap.set(r, (ringCountMap.get(r) ?? 0) + 1)
      }
    }
    const ringCounts: TimelineRingSummary[] = CANONICAL_RING_ORDER.map((ring) => ({
      ring,
      count: ringCountMap.get(ring) ?? 0
    }))

    const topDomains: TimelineNamedCount[] = [...domainAgg.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 15)
      .map(([label, count]) => ({ label, count }))

    const sortedLicenses = [...licenseAgg.entries()].sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
    const licenseCounts: TimelineLicenseSummary[] = sortedLicenses.slice(0, 12).map(([license, v]) => ({
      license,
      count: v.count,
      openCardCount: v.openCardCount,
      digestCount: v.digestCount
    }))
    if (sortedLicenses.length > 12) {
      let otherTotal = 0
      let otherOpen = 0
      let otherDigest = 0
      for (const [, v] of sortedLicenses.slice(12)) {
        otherTotal += v.count
        otherOpen += v.openCardCount
        otherDigest += v.digestCount
      }
      licenseCounts.push({
        license: 'Other',
        count: otherTotal,
        openCardCount: otherOpen,
        digestCount: otherDigest
      })
    }

    const topCited: TimelineTopCitedRow[] = [...sources]
      .filter((s) => s.citation_count !== null)
      .sort((a, b) => (b.citation_count ?? 0) - (a.citation_count ?? 0) || a.source_id.localeCompare(b.source_id))
      .slice(0, 15)
      .map((s) => ({
        sourceId: s.source_id,
        title: truncate(s.title, 72),
        year: s.published_at ? Number(s.published_at.slice(0, 4)) : 0,
        kind: s.source_kind,
        citations: s.citation_count ?? 0,
        velocityPerYr: s.citation_velocity_per_yr !== null ? Number(s.citation_velocity_per_yr.toFixed(1)) : null
      }))

    const { shards, shardMetas } = packShards(tuples)

    const meta: TimelineMeta = {
      totalSources: sources.length,
      linkedSources: linkedSourceSet.size,
      unlinkedSources: sources.length - linkedSourceSet.size,
      referencingTables,
      totalRowRefs,
      shaVerifiedCount,
      shaNullCount,
      waybackCount,
      openCardCount,
      digestCount,
      citationIndexedCount,
      totalCitations,
      uniqueDomains: domainSet.size,
      rawHostnames: rawHostSet.size,
      bareRootUrls,
      duplicateUrlGroups,
      milestoneCount: milestones.length,
      milestoneDistinctSources: milestoneLinked.size,
      policyEventCount: policyEvents.length,
      policyLinkedCount: policyLinked.size,
      providerCount: providers.length,
      modelLinkedCount: modelLinked.size,
      fieldLinkedCount: fieldLinked.size,
      fieldDirectCount: fieldDirect.size,
      fieldIndirectOnlyCount,
      figureLinkedCount: figureLinked.size,
      blockerLinkedCount: blockerLinked.size,
      findingLinkedCount: findingLinked.size,
      minPublishedDate,
      maxPublishedDate,
      year2026Sources,
      year2026Citations,
      shardCount: shards.length
    }

    const core: TimelinePayload = {
      meta,
      dicts: {
        kinds: kindList,
        domains: domainList,
        licenses: licenseList
      },
      yearSeries,
      kindCounts,
      ringCounts,
      topDomains,
      licenseCounts,
      topCited,
      eras,
      milestones,
      policyEvents,
      providers,
      shards: shardMetas
    }

    return { core, shards }
  } finally {
    db.close()
  }
}
