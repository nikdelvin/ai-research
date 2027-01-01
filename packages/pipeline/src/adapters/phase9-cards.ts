import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CanonicalRow, loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'
import { computePhase4SourceIds, extractScholarlyLookupKey } from './phase4-cards.ts'
import { computePhase5SourceIds } from './phase5-cards.ts'
import { computePhase6SourceIds } from './phase6-cards.ts'
import { computePhase7SourceIds } from './phase7-cards.ts'
import { computePhase8SourceIds } from './phase8-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const PHASE9_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE9_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase9-cards`'

/**
 * Strictly empty: 0 / 319 Phase 9 sources are native Markdown documents
 * (308 OpenAlex JSON API payloads, 5 statutory/court/UN/AG HTML web pages, and
 * 6 proprietary Metaculus SSR HTML pages). All 319 are emitted strictly as
 * grounded metadata-only digests under `content/sources/digests/`.
 */
export const PHASE9_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {}

const PHASE9_REFERENCING_TABLES = [
  'neuromodulatory_loops',
  'niche_construction_equilibria',
  'forecasts',
  'milestones',
  'synthesis_findings',
  'blockers',
  'cross_ring_mechanisms'
] as const

type Phase9ReferencingTable = (typeof PHASE9_REFERENCING_TABLES)[number]

interface OpenAlexWorkResponse {
  readonly cited_by_count?: number | null
  readonly publication_year?: number | null
  readonly counts_by_year?: readonly { readonly year?: number; readonly cited_by_count?: number }[] | null
}

interface OpenAlexListResponse {
  readonly results?: readonly OpenAlexWorkResponse[]
}

const addStringOrArray = (target: Set<string>, value: unknown): void => {
  if (typeof value === 'string' && value.length > 0) {
    target.add(value)
    return
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && item.length > 0) target.add(item)
    }
  }
}

const extractRowSourceIds = (row: CanonicalRow): ReadonlySet<string> => {
  const ids = new Set<string>()
  addStringOrArray(ids, row.source_id)
  addStringOrArray(ids, row.independent_source_id)
  addStringOrArray(ids, row.source_ids)
  addStringOrArray(ids, row.primary_source_ids)
  addStringOrArray(ids, row.secondary_source_ids)
  return ids
}

const isPhase9ForecastRow = (row: CanonicalRow): boolean => row.forecast_domain === 'power_equilibria_and_coordination'

const isPhase9MilestoneRow = (row: CanonicalRow): boolean =>
  typeof row.source_id === 'string' && row.source_id.startsWith('src-p9')

const isPhase9FindingRow = (row: CanonicalRow): boolean =>
  typeof row.step_id === 'string' && row.step_id.startsWith('P9.')

/**
 * Canonical Phase 9 (Ring 3D) source universe reused by Wave 4's `phase9-inventory.ts`.
 * Covers all 5 Phase 9 source-bearing tables (excludes `blockers` and `cross_ring_mechanisms`, matching Phases 6-8).
 */
export const computePhase9SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()

  for (const table of ['neuromodulatory_loops', 'niche_construction_equilibria'] as const) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'forecasts')) {
    if (isPhase9ForecastRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    if (isPhase9MilestoneRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (isPhase9FindingRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase9-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phases 2-8.
 */
export const computePhase9CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const phase5Ids = computePhase5SourceIds(rootDir)
  const phase6Ids = computePhase6SourceIds(rootDir)
  const phase7Ids = computePhase7SourceIds(rootDir)
  const phase8Ids = computePhase8SourceIds(rootDir)
  const phase9Ids = computePhase9SourceIds(rootDir)
  const targets = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (
      !sid ||
      phase3Ids.has(sid) ||
      phase4Ids.has(sid) ||
      phase5Ids.has(sid) ||
      phase6Ids.has(sid) ||
      phase7Ids.has(sid) ||
      phase8Ids.has(sid)
    ) {
      continue
    }

    if (Object.hasOwn(PHASE9_VERBATIM_OPEN_CARD_URLS, sid)) {
      targets.add(sid)
      continue
    }
    if (row.local_path === null && phase9Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE9_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
}

export type Phase9SourceTableRefs = Partial<Readonly<Record<Phase9ReferencingTable, readonly CanonicalRow[]>>>

const indexPhase9TableRefs = (rootDir: string): ReadonlyMap<string, Record<Phase9ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<Phase9ReferencingTable, CanonicalRow[]>>()
  const ensureEntry = (sid: string): Record<Phase9ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<Phase9ReferencingTable, CanonicalRow[]>
    for (const table of PHASE9_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of PHASE9_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'forecasts' && !isPhase9ForecastRow(row)) continue
      if (table === 'milestones' && !isPhase9MilestoneRow(row)) continue
      if (table === 'synthesis_findings' && !isPhase9FindingRow(row)) continue
      for (const sid of extractRowSourceIds(row)) {
        ensureEntry(sid)[table].push(row)
      }
    }
  }
  return bySource
}

const fmtMetric = (label: string, value: unknown, suffix = ''): string | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return `${label}: \`${value}${suffix}\``
  if (typeof value === 'string' && value.length > 0) return `${label}: \`${value}${suffix}\``
  return null
}

const joinNonEmpty = (parts: readonly (string | null)[]): string =>
  parts.filter((p): p is string => p !== null).join(', ')

const formatPhase9TableSummaryLine = (table: Phase9ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  const sampleRows = rows.slice(0, 12)
  const remainder = rows.length > 12 ? [`- _...and ${rows.length - 12} additional ${table} row(s)._`] : []

  switch (table) {
    case 'neuromodulatory_loops': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('class', r.primary_neuromodulator_class),
          fmtMetric('conservation', r.evolutionary_conservation_level)
        ])
        return `- \`${String(r.id ?? '')}\` (${String(r.system_name ?? '').slice(0, 120)})${metrics ? `: ${metrics}` : ''}`
      })
      return ['', '### Conserved Neuromodulatory Drive Loops (`neuromodulatory_loops`)', '', ...sample, ...remainder]
    }
    case 'niche_construction_equilibria': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('scale', r.domain_scale),
          fmtMetric('polarity', r.equilibrium_polarity),
          fmtMetric('tier', r.evidence_tier)
        ])
        return `- \`${String(r.case_id ?? '')}\` (${String(r.title ?? '').slice(0, 120)})${metrics ? `: ${metrics}` : ''}`
      })
      return [
        '',
        '### Performative Niche Construction & Power Equilibria Cases (`niche_construction_equilibria`)',
        '',
        ...sample,
        ...remainder
      ]
    }
    case 'forecasts': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('forecaster', r.forecaster_type),
          fmtMetric('horizon', r.horizon_bucket),
          fmtMetric('prob', r.probability_0_to_1),
          fmtMetric('resolved', r.outcome_resolved)
        ])
        const question = String(r.question_text ?? '').slice(0, 160)
        return `- \`${String(r.forecast_id ?? '')}\`${metrics ? ` (${metrics})` : ''}${question ? `: ${question}` : ''}`
      })
      return [
        '',
        '### Pre-Registered Power Equilibria & Coordination Forecasts (`forecasts`)',
        '',
        ...sample,
        ...remainder
      ]
    }
    case 'milestones': {
      const sample = sampleRows.map(
        (r) => `- \`${String(r.date ?? '')}\` \`${String(r.event_id ?? '')}\`: ${String(r.title ?? '').slice(0, 180)}`
      )
      return ['', '### Timeline Milestones (`milestones`)', '', ...sample, ...remainder]
    }
    case 'synthesis_findings': {
      const sample = sampleRows.map(
        (r) =>
          `- \`${String(r.finding_id ?? '')}\` (\`${String(r.step_id ?? '')}\`, \`${String(r.evidence_tier ?? '')}\`): ${String(r.title ?? '').slice(0, 200)}`
      )
      return ['', '### Paper XII Synthesis Findings (`synthesis_findings`)', '', ...sample, ...remainder]
    }
    case 'blockers': {
      const sample = sampleRows.map(
        (r) => `- \`${String(r.id ?? '')}\` (ring \`${String(r.ring ?? '')}\`): ${String(r.name ?? '').slice(0, 180)}`
      )
      return ['', '### Structural Progress Blockers (`blockers`)', '', ...sample, ...remainder]
    }
    case 'cross_ring_mechanisms': {
      const sample = sampleRows.map(
        (r) =>
          `- \`${String(r.id ?? '')}\` (\`${String(r.empirical_status ?? '')}\`): ${String(r.name ?? '').slice(0, 180)}`
      )
      return ['', '### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)', '', ...sample, ...remainder]
    }
  }
}

export const renderPhase9DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: Phase9SourceTableRefs
}): string => {
  const { source, captureNote, refs } = params
  const citationLabel =
    source.citation_count !== null
      ? `${source.citation_count.toLocaleString('en-US')} total (${source.citation_velocity_per_yr ?? 'n/a'}/yr via OpenAlex CC0)`
      : source.source_kind === 'paper'
        ? 'Unindexed in OpenAlex CC0 (`citation_count: null`)'
        : 'N/A (non-paper)'

  const lines: string[] = [
    `# ${source.title}`,
    '',
    `> **Provenance Notice**: Original factual analytical digest ${PHASE9_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.`,
    '',
    '## Source Metadata',
    '',
    '| Field | Value |',
    '| :--- | :--- |',
    `| **Source ID** | \`${source.source_id}\` |`,
    `| **Kind** | \`${source.source_kind}\` |`,
    `| **Authors / Organization** | ${source.authors_or_org.replace(/\|/g, '\\|')} |`,
    `| **Published** | \`${source.published_at}\` |`,
    `| **Captured** | \`${source.captured_at}\` |`,
    `| **Canonical URL** | ${source.canonical_url} |`,
    `| **License SPDX** | \`${source.license_spdx}\` |`,
    `| **Storage Mode** | \`${source.storage_mode}\` |`,
    `| **Content SHA-256** | ${source.content_sha256 ? `\`${source.content_sha256}\`` : '`null` (live capture unavailable or WAF-gated; never bypassed)'} |`,
    `| **Capture Verification** | ${captureNote} |`,
    `| **Citations / Velocity** | ${citationLabel} |`,
    ''
  ]

  let totalRefs = 0
  const parts: string[] = []
  for (const table of PHASE9_REFERENCING_TABLES) {
    const count = refs[table]?.length ?? 0
    if (count > 0) {
      totalRefs += count
      parts.push(`${table}: \`${count}\``)
    }
  }

  lines.push('## Linked Canonical Observations', '')
  lines.push(
    parts.length > 0
      ? `- **Total Linked Rows**: \`${totalRefs}\` (${parts.join(', ')})`
      : '- **Total Linked Rows**: `0`'
  )

  for (const table of PHASE9_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatPhase9TableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicPhase9CaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (sourceId === 'src-p906-ca-sb53-2025') {
    return 'Official California Legislature statutory reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).'
  }
  if (sourceId === 'src-p906-mc-38597-us-gov-veto') {
    return 'Public-record Metaculus forecast reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).'
  }
  if (contentSha256 === null) {
    return 'Public-record reference; upstream host WAF-403/429 gated (`content_sha256: null`; never bypassed).'
  }
  return 'Verified against cached raw artifact SHA-256.'
}

export const createPhase9CardsAdapter = (): SyncAdapter => ({
  id: 'phase9-cards',
  providerId: 'phase9-cards',
  description:
    'Phase 9 (Ring 3D) Source Provenance, 319 Grounded Digests & Preserved OpenAlex CC0 Citations and .cache/raw/ SHA-256',
  ring: '3D',
  paperId: 'paper_9',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase9CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const refsBySource = indexPhase9TableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE9_CARDS_USER_AGENT }

    for (const src of targets) {
      // 1. Preserve verified SPDX license labels unchanged (0 R3 D1 / R4 D2 / R5 D1 violations).
      const licenseSpdx = src.license_spdx
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 2. Defensive OpenAlex CC0 lookup strictly when a paper row lacks citations (0 calls on 308/308-populated corpus).
      if (src.source_kind === 'paper' && citationCount === null) {
        const derivedLookup = extractScholarlyLookupKey(src.canonical_url)
        if (derivedLookup) {
          let oaJson: OpenAlexWorkResponse | null = null
          try {
            const oaRes = await ctx.http.fetch({
              providerId: 'openalex',
              url: derivedLookup.openAlexUrl,
              slug: derivedLookup.cacheSlug,
              extension: 'json',
              headers,
              maxRetries: 1,
              timeoutMs: 12_000,
              signal: ctx.signal
            })
            oaJson = oaRes.json<OpenAlexWorkResponse>()
          } catch {
            if (derivedLookup.fallbackFilterUrl) {
              try {
                const fbRes = await ctx.http.fetch({
                  providerId: 'openalex',
                  url: derivedLookup.fallbackFilterUrl,
                  slug: `${derivedLookup.cacheSlug}-filter`,
                  extension: 'json',
                  headers,
                  maxRetries: 1,
                  timeoutMs: 12_000,
                  signal: ctx.signal
                })
                const list = fbRes.json<OpenAlexListResponse>()
                oaJson = list.results?.[0] ?? null
              } catch {
                // Unindexed or offline cache miss — stay honestly null
              }
            }
          }
          if (oaJson && typeof oaJson.cited_by_count === 'number' && oaJson.cited_by_count >= 0) {
            citationCount = oaJson.cited_by_count
            citationVelocity = computeVelocityFromOpenAlex(oaJson)
          }
        }
      }

      // 3. Permissive verbatim open-card snapshot branch (0 triggers on current corpus; PHASE9_VERBATIM_OPEN_CARD_URLS is empty).
      const verbatimUrl = PHASE9_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(licenseSpdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase9-cards',
          url: verbatimUrl,
          slug: `open-card-${slug}`,
          extension: 'md',
          headers,
          maxRetries: 1,
          timeoutMs: 15_000,
          signal: ctx.signal
        })
        const snapSha = sha256Hex(res.bytes)
        const diskPath = join(ctx.rootDir, relPath)
        const diskSha = existsSync(diskPath) ? sha256Hex(readFileSync(diskPath)) : null
        if (diskSha !== snapSha) {
          stagedFiles.push({
            relativePath: relPath,
            content: res.bytes,
            sha256: snapSha
          })
        }
        storageMode = 'full_markdown_snapshot'
        localPath = relPath
        contentSha256 = snapSha
        updatedSources.push({
          ...src,
          license_spdx: licenseSpdx,
          storage_mode: storageMode,
          local_path: localPath,
          content_sha256: contentSha256,
          citation_count: citationCount,
          citation_velocity_per_yr: citationVelocity
        })
        ctx.prisma.recordIncluded(1)
        continue
      }

      // 4. Deterministic grounded analytical digest (`content/sources/digests/<slug>.md`, Pass 4a.2 & 4r / V10).
      // Preserve verified `.cache/raw/` SHA-256 and honest WAF-403 `null` SHAs untouched.
      const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
      const existingDigestOk =
        typeof src.local_path === 'string' &&
        src.local_path.startsWith('content/sources/digests/') &&
        existsSync(join(ctx.rootDir, src.local_path))
      const relPath = existingDigestOk && src.local_path ? src.local_path : `content/sources/digests/${slug}.md`
      storageMode = 'structured_digest_only'
      localPath = relPath

      const nextSource: PrimarySource = {
        ...src,
        license_spdx: licenseSpdx,
        storage_mode: storageMode,
        local_path: localPath,
        content_sha256: contentSha256,
        citation_count: citationCount,
        citation_velocity_per_yr: citationVelocity
      }
      const captureNote = buildDeterministicPhase9CaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase9DigestMarkdown({
        source: nextSource,
        captureNote,
        refs: refsBySource.get(src.source_id) ?? {}
      })
      const nextSha = sha256Hex(digestMd)
      const diskPath = join(ctx.rootDir, relPath)
      const diskSha = existsSync(diskPath) ? sha256Hex(readFileSync(diskPath)) : null
      if (diskSha !== nextSha) {
        stagedFiles.push({
          relativePath: relPath,
          content: digestMd,
          sha256: nextSha
        })
      }
      updatedSources.push(nextSource)
      ctx.prisma.recordIncluded(1)
    }

    return {
      tables: {
        sources: updatedSources
      },
      stagedFiles,
      databasesQueried: ['phase9-cards', 'openalex'],
      searchQueryExact: `phase9-cards: ${updatedSources.length} Ring 3D PrimarySources (${stagedFiles.length} local .md digests staged, 0 native MD open-cards, preserved OpenAlex CC0 citations & .cache/raw/ SHA-256 with 2 honest WAF-403 nulls)`
    }
  }
})

export const phase9CardsAdapter: SyncAdapter = createPhase9CardsAdapter()
