import type {
  TimelineDicts,
  TimelineMilestoneTuple,
  TimelinePolicyTuple,
  TimelineProviderRow,
  TimelineSourceTuple
} from '@data/builders/timeline'
import type { CsvPrimitive } from '@lib/csv-export'
import type { TimelineEntityFilter, TimelineShaFilter, TimelineSortMode } from './url-state.ts'

export const FLAG_BITS = {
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

export interface DecodedSourceFlags {
  readonly hasModel: boolean
  readonly hasField: boolean
  readonly hasFieldDirect: boolean
  readonly hasFieldIndirectOnly: boolean
  readonly hasFigure: boolean
  readonly hasBlocker: boolean
  readonly hasMilestone: boolean
  readonly hasFinding: boolean
  readonly hasSha: boolean
  readonly hasWayback: boolean
  readonly isOpenCard: boolean
}

export interface UnpackedSource {
  readonly sourceId: string
  readonly kind: string
  readonly publishedAt: string
  readonly year: number
  readonly title: string
  readonly authors: string
  readonly domain: string
  readonly license: string
  readonly citationCount: number | null
  readonly citationVelocity: number | null
  readonly flags: number
  readonly decoded: DecodedSourceFlags
  readonly refCount: number
  readonly rings: readonly string[]
  readonly ringsCsv: string
  readonly canonicalUrl: string
  readonly waybackUrl: string | null
  readonly sha12: string | null
  readonly modelIds: readonly string[]
  readonly fieldIds: readonly string[]
  readonly figureIds: readonly string[]
  readonly blockerIds: readonly string[]
}

export interface EntityBadge {
  readonly kind: 'model' | 'field' | 'figure' | 'blocker' | 'milestone' | 'finding'
  readonly label: string
  readonly detail?: string
  readonly ids: readonly string[]
}

export interface SourceFilterState {
  readonly q: string
  readonly kind: string
  readonly ring: string
  readonly entity: TimelineEntityFilter
  readonly sha: TimelineShaFilter
  readonly year: string
}

export interface MilestoneFilterState {
  readonly q: string
  readonly epoch: string
  readonly category: string
  readonly year: string
}

export interface PolicyFilterState {
  readonly q: string
  readonly category: string
  readonly year: string
}

export interface ProviderFilterState {
  readonly q: string
  readonly ring: string
  readonly authMode: string
}

export const decodeSourceFlags = (flags: number): DecodedSourceFlags => {
  const hasField = (flags & FLAG_BITS.FIELD) !== 0
  const hasFieldDirect = (flags & FLAG_BITS.FIELD_DIRECT) !== 0
  return {
    hasModel: (flags & FLAG_BITS.MODEL) !== 0,
    hasField,
    hasFieldDirect,
    hasFieldIndirectOnly: hasField && !hasFieldDirect,
    hasFigure: (flags & FLAG_BITS.FIGURE) !== 0,
    hasBlocker: (flags & FLAG_BITS.BLOCKER) !== 0,
    hasMilestone: (flags & FLAG_BITS.MILESTONE) !== 0,
    hasFinding: (flags & FLAG_BITS.FINDING) !== 0,
    hasSha: (flags & FLAG_BITS.HAS_SHA) !== 0,
    hasWayback: (flags & FLAG_BITS.HAS_WAYBACK) !== 0,
    isOpenCard: (flags & FLAG_BITS.OPEN_CARD) !== 0
  }
}

export const unpackSourceTuple = (tuple: TimelineSourceTuple, dicts: TimelineDicts): UnpackedSource => {
  const publishedAt = tuple[2]
  const ringsCsv = tuple[11]
  return {
    sourceId: tuple[0],
    kind: dicts.kinds[tuple[1]] ?? 'unknown',
    publishedAt,
    year: publishedAt.length >= 4 ? Number(publishedAt.slice(0, 4)) : 0,
    title: tuple[3],
    authors: tuple[4],
    domain: dicts.domains[tuple[5]] ?? 'unknown',
    license: dicts.licenses[tuple[6]] ?? 'Unspecified',
    citationCount: tuple[7],
    citationVelocity: tuple[8],
    flags: tuple[9],
    decoded: decodeSourceFlags(tuple[9]),
    refCount: tuple[10],
    ringsCsv,
    rings: ringsCsv.length > 0 ? ringsCsv.split(',') : [],
    canonicalUrl: tuple[12],
    waybackUrl: tuple[13],
    sha12: tuple[14],
    modelIds: tuple[15],
    fieldIds: tuple[16],
    figureIds: tuple[17],
    blockerIds: tuple[18]
  }
}

const matchesYear = (dateStr: string, yearFilter: string): boolean => {
  if (yearFilter.length === 0 || yearFilter === 'all') return true
  if (yearFilter === 'pre-2017') {
    const yr = dateStr.length >= 4 ? Number(dateStr.slice(0, 4)) : 9999
    return yr > 0 && yr < 2017
  }
  return dateStr.startsWith(yearFilter)
}

export const filterSources = (sources: readonly UnpackedSource[], filters: SourceFilterState): UnpackedSource[] => {
  const needle = filters.q.trim().toLowerCase()
  const hasKind = filters.kind.length > 0 && filters.kind !== 'all'
  const hasRing = filters.ring.length > 0 && filters.ring !== 'all'
  const hasEntity = filters.entity !== 'all'
  const hasSha = filters.sha !== 'all'
  const hasYear = filters.year.length > 0 && filters.year !== 'all'

  return sources.filter((src) => {
    if (hasKind && src.kind !== filters.kind) return false
    if (hasRing && !src.rings.includes(filters.ring)) return false
    if (hasYear && !matchesYear(src.publishedAt, filters.year)) return false

    if (hasEntity) {
      const d = src.decoded
      if (filters.entity === 'model' && !d.hasModel) return false
      if (filters.entity === 'field' && !d.hasField) return false
      if (filters.entity === 'figure' && !d.hasFigure) return false
      if (filters.entity === 'blocker' && !d.hasBlocker) return false
      if (filters.entity === 'milestone' && !d.hasMilestone) return false
      if (filters.entity === 'finding' && !d.hasFinding) return false
    }

    if (hasSha) {
      const d = src.decoded
      if (filters.sha === 'verified' && !d.hasSha) return false
      if (filters.sha === 'null' && d.hasSha) return false
      if (filters.sha === 'wayback' && !d.hasWayback) return false
      if (filters.sha === 'open_card' && !d.isOpenCard) return false
    }

    if (needle.length > 0) {
      const hay = [
        src.sourceId,
        src.title,
        src.authors,
        src.domain,
        src.license,
        src.kind,
        src.ringsCsv,
        src.modelIds.join(' '),
        src.fieldIds.join(' '),
        src.figureIds.join(' '),
        src.blockerIds.join(' ')
      ]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(needle)) return false
    }

    return true
  })
}

export const sortSources = (sources: readonly UnpackedSource[], sort: TimelineSortMode): UnpackedSource[] => {
  const copy = [...sources]
  copy.sort((a, b) => {
    if (sort === 'date_asc') {
      return a.publishedAt.localeCompare(b.publishedAt) || a.sourceId.localeCompare(b.sourceId)
    }
    if (sort === 'citations_desc') {
      return (b.citationCount ?? -1) - (a.citationCount ?? -1) || a.sourceId.localeCompare(b.sourceId)
    }
    if (sort === 'refs_desc') {
      return b.refCount - a.refCount || a.sourceId.localeCompare(b.sourceId)
    }
    return b.publishedAt.localeCompare(a.publishedAt) || a.sourceId.localeCompare(b.sourceId)
  })
  return copy
}

export const filterMilestones = (
  milestones: readonly TimelineMilestoneTuple[],
  filters: MilestoneFilterState
): TimelineMilestoneTuple[] => {
  const needle = filters.q.trim().toLowerCase()
  const hasEpoch = filters.epoch.length > 0 && filters.epoch !== 'all'
  const hasCategory = filters.category.length > 0 && filters.category !== 'all'
  const hasYear = filters.year.length > 0 && filters.year !== 'all'

  return milestones.filter((m) => {
    if (hasEpoch && m[2] !== filters.epoch) return false
    if (hasCategory && m[3] !== filters.category) return false
    if (hasYear && !matchesYear(m[1], filters.year)) return false
    if (needle.length > 0) {
      const hay = `${m[0]} ${m[1]} ${m[2]} ${m[3]} ${m[4]} ${m[5]} ${m[6]}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })
}

export const filterPolicyEvents = (
  events: readonly TimelinePolicyTuple[],
  filters: PolicyFilterState
): TimelinePolicyTuple[] => {
  const needle = filters.q.trim().toLowerCase()
  const hasCategory = filters.category.length > 0 && filters.category !== 'all'
  const hasYear = filters.year.length > 0 && filters.year !== 'all'

  return events.filter((e) => {
    if (hasCategory && e[3] !== filters.category) return false
    if (hasYear && !matchesYear(e[1], filters.year)) return false
    if (needle.length > 0) {
      const hay = `${e[0]} ${e[1]} ${e[2]} ${e[3]} ${e[4]} ${e[5] ?? ''} ${e[6]} ${e[7]}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })
}

export const filterProviders = (
  providers: readonly TimelineProviderRow[],
  filters: ProviderFilterState
): TimelineProviderRow[] => {
  const needle = filters.q.trim().toLowerCase()
  const hasRing = filters.ring.length > 0 && filters.ring !== 'all'
  const hasAuth = filters.authMode.length > 0 && filters.authMode !== 'all'

  return providers.filter((p) => {
    if (hasRing && p.ring !== filters.ring) return false
    if (hasAuth && p.authMode !== filters.authMode) return false
    if (needle.length > 0) {
      const hay = `${p.id} ${p.name} ${p.tier} ${p.ring} ${p.authMode} ${p.format} ${p.licenseSpdx}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })
}

export const buildEntityBadges = (src: UnpackedSource): EntityBadge[] => {
  const badges: EntityBadge[] = []
  const d = src.decoded
  if (d.hasModel) badges.push({ kind: 'model', label: 'model', ids: src.modelIds })
  if (d.hasField) {
    badges.push({
      kind: 'field',
      label: d.hasFieldDirect ? 'field · direct' : 'field · via usage_evidence',
      detail: d.hasFieldDirect
        ? 'Direct field_token_stock / openalex_field_stats citation'
        : 'Indirect link via usage_evidence -> training_sources.primary_field_ids',
      ids: src.fieldIds
    })
  }
  if (d.hasFigure) badges.push({ kind: 'figure', label: 'figure', ids: src.figureIds })
  if (d.hasBlocker) badges.push({ kind: 'blocker', label: 'blocker', ids: src.blockerIds })
  if (d.hasMilestone) badges.push({ kind: 'milestone', label: 'milestone', ids: [] })
  if (d.hasFinding) badges.push({ kind: 'finding', label: 'finding', ids: [] })
  return badges
}

export const buildSourceCsvRows = (sources: readonly UnpackedSource[]): Record<string, CsvPrimitive>[] =>
  sources.map((src) => ({
    source_id: src.sourceId,
    published_at: src.publishedAt,
    kind: src.kind,
    title: src.title,
    authors: src.authors,
    domain: src.domain,
    license_spdx: src.license,
    storage_mode: src.decoded.isOpenCard ? 'full_markdown_snapshot' : 'structured_digest_only',
    sha12: src.sha12 ?? 'null',
    has_wayback: src.decoded.hasWayback,
    citation_count: src.citationCount,
    citation_velocity_per_yr: src.citationVelocity,
    row_refs_48_tables: src.refCount,
    rings: src.ringsCsv,
    field_link_mode: src.decoded.hasField ? (src.decoded.hasFieldDirect ? 'direct' : 'via_usage_evidence') : 'none',
    canonical_url: src.canonicalUrl,
    wayback_url: src.waybackUrl ?? ''
  }))

export const buildMilestoneCsvRows = (milestones: readonly TimelineMilestoneTuple[]): Record<string, CsvPrimitive>[] =>
  milestones.map((m) => ({
    event_id: m[0],
    date: m[1],
    epoch_id: m[2],
    category: m[3],
    title: m[4],
    summary: m[5],
    source_id: m[6],
    linked_entity_count: m[7]
  }))

export const buildPolicyCsvRows = (events: readonly TimelinePolicyTuple[]): Record<string, CsvPrimitive>[] =>
  events.map((e) => ({
    event_id: e[0],
    date: e[1],
    country_iso2: e[2],
    category: e[3],
    impact_direction: e[4],
    docket_or_statute_id: e[5] ?? '',
    summary: e[6],
    source_id: e[7]
  }))

export const buildProviderCsvRows = (providers: readonly TimelineProviderRow[]): Record<string, CsvPrimitive>[] =>
  providers.map((p) => ({
    id: p.id,
    name: p.name,
    tier: p.tier,
    ring: p.ring,
    auth_mode: p.authMode,
    format: p.format,
    license_spdx: p.licenseSpdx,
    refresh_cadence: p.refreshCadence,
    endpoint_or_url: p.url
  }))

export const formatCompactNumber = (value: number): string => {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (abs >= 10_000) return `${(value / 1_000).toFixed(1)}k`
  if (abs >= 1_000) return value.toLocaleString('en-US')
  return String(value)
}

export const humanizeToken = (value: string): string => value.replaceAll('_', ' ')
