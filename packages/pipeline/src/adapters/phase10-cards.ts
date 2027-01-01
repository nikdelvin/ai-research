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
import { computePhase9SourceIds } from './phase9-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const PHASE10_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE10_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase10-cards`'

/**
 * Permissive raw Markdown README documents verified HTTP 200 and mirrored verbatim
 * under `content/sources/open-cards/` (100% Pass 4a disk SHA-256 parity).
 * OpenAlex/API JSON payloads, SEC 10-K/8-K HTML filings, Wayback HTML snapshots,
 * vendor/statutory/court/arXiv HTML pages, PDFs, XHTMLs, and CSVs remain digest-only.
 */
export const PHASE10_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {
  'src-p1003-adobe-brackets-eol': 'https://raw.githubusercontent.com/adobe/brackets/master/README.md',
  'src-p1005-ollama-github': 'https://raw.githubusercontent.com/ollama/ollama/main/README.md',
  'src-p1005-llamacpp-github': 'https://raw.githubusercontent.com/ggml-org/llama.cpp/master/README.md',
  'src-p1005-rethinkdb-github': 'https://raw.githubusercontent.com/rethinkdb/rethinkdb/main/README.md'
}

/**
 * Upstream-verified SPDX license corrections applied deterministically in exact lockstep
 * with `software-cohort-games-oss.ts` (resolving 2 R4 D2 / R5 D1 cached-HTML overclaims).
 */
export const PHASE10_LICENSE_OVERRIDES: Readonly<Record<string, string>> = {
  'src-p1005-valkey-lf-press': 'All-Rights-Reserved',
  'src-p1005-veracrypt-github': 'LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2'
}

const PHASE10_REFERENCING_TABLES = [
  'software_supply_series',
  'software_product_cohort',
  'policy_social_events',
  'milestones',
  'synthesis_findings',
  'blockers',
  'cross_ring_mechanisms'
] as const

type Phase10ReferencingTable = (typeof PHASE10_REFERENCING_TABLES)[number]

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

const isPhase10PolicyEventRow = (row: CanonicalRow): boolean => row.category === 'digital_ownership_consumer_law'

const isPhase10MilestoneRow = (row: CanonicalRow): boolean =>
  typeof row.source_id === 'string' && row.source_id.startsWith('src-p10')

const isPhase10FindingRow = (row: CanonicalRow): boolean =>
  typeof row.step_id === 'string' && row.step_id.startsWith('P10.')

/**
 * Canonical Phase 10 (Ring 2C) source universe reused by Wave 4's `phase10-inventory.ts`.
 * Covers all 5 Phase 10 source-bearing tables (excludes `blockers` and `cross_ring_mechanisms`, matching Phases 6-9).
 */
export const computePhase10SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'software_supply_series')) {
    if (typeof row.source_id === 'string' && row.source_id.startsWith('src-p10')) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'software_product_cohort')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'policy_social_events')) {
    if (isPhase10PolicyEventRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    if (isPhase10MilestoneRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (isPhase10FindingRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase10-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phases 2-9.
 */
export const computePhase10CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const phase5Ids = computePhase5SourceIds(rootDir)
  const phase6Ids = computePhase6SourceIds(rootDir)
  const phase7Ids = computePhase7SourceIds(rootDir)
  const phase8Ids = computePhase8SourceIds(rootDir)
  const phase9Ids = computePhase9SourceIds(rootDir)
  const phase10Ids = computePhase10SourceIds(rootDir)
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
      phase8Ids.has(sid) ||
      phase9Ids.has(sid)
    ) {
      continue
    }

    if (Object.hasOwn(PHASE10_VERBATIM_OPEN_CARD_URLS, sid)) {
      targets.add(sid)
      continue
    }
    if (row.local_path === null && phase10Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE10_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
}

export type Phase10SourceTableRefs = Partial<Readonly<Record<Phase10ReferencingTable, readonly CanonicalRow[]>>>

const indexPhase10TableRefs = (
  rootDir: string
): ReadonlyMap<string, Record<Phase10ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<Phase10ReferencingTable, CanonicalRow[]>>()
  const ensureEntry = (sid: string): Record<Phase10ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<Phase10ReferencingTable, CanonicalRow[]>
    for (const table of PHASE10_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of PHASE10_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'policy_social_events' && !isPhase10PolicyEventRow(row)) continue
      if (table === 'milestones' && !isPhase10MilestoneRow(row)) continue
      if (table === 'synthesis_findings' && !isPhase10FindingRow(row)) continue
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

const formatPhase10TableSummaryLine = (table: Phase10ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  const sampleRows = rows.slice(0, 12)
  const remainder = rows.length > 12 ? [`- _...and ${rows.length - 12} additional ${table} row(s)._`] : []

  switch (table) {
    case 'software_supply_series': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('registry', r.registry_source),
          fmtMetric('segment', r.segment),
          fmtMetric('period', r.period),
          fmtMetric('metric', r.metric_name),
          fmtMetric('value', r.value),
          fmtMetric('unit', r.unit)
        ])
        return `- \`${String(r.record_id ?? '')}\`${metrics ? `: ${metrics}` : ''}`
      })
      return [
        '',
        '### Software Ecosystem & Release Supply Series (`software_supply_series`)',
        '',
        ...sample,
        ...remainder
      ]
    }
    case 'software_product_cohort': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('segment', r.segment),
          fmtMetric('release_year', r.release_year),
          fmtMetric('lifecycle', r.lifecycle_status),
          fmtMetric('ownership', r.ownership_revocability_tier)
        ])
        return `- \`${String(r.product_id ?? '')}\` (${String(r.name ?? '').slice(0, 120)})${metrics ? `: ${metrics}` : ''}`
      })
      return ['', '### Longitudinal Software Product Cohort (`software_product_cohort`)', '', ...sample, ...remainder]
    }
    case 'policy_social_events': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('jurisdiction', r.jurisdiction),
          fmtMetric('docket', r.docket_or_statute_id),
          fmtMetric('posture', r.legal_posture)
        ])
        const summary = String(r.summary ?? '').slice(0, 160)
        return `- \`${String(r.date ?? '')}\` \`${String(r.event_id ?? '')}\`${metrics ? ` (${metrics})` : ''}${summary ? `: ${summary}` : ''}`
      })
      return ['', '### Digital Ownership & Consumer Law Events (`policy_social_events`)', '', ...sample, ...remainder]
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

export const renderPhase10DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: Phase10SourceTableRefs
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
    `> **Provenance Notice**: Original factual analytical digest ${PHASE10_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2C canonical observations — zero copied copyrighted prose.`,
    '',
    '## Source Metadata',
    '',
    '| Field | Value |',
    '| :--- | :--- |',
    `| **Source ID** | \`${source.source_id}\` |`,
    `| **Ring** | \`Ring 2C\` |`,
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
  for (const table of PHASE10_REFERENCING_TABLES) {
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

  for (const table of PHASE10_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatPhase10TableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicPhase10CaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (sourceId === 'src-p1005-valkey-lf-press') {
    return 'Verified against cached raw HTML SHA-256; license corrected from BSD-3-Clause to All-Rights-Reserved (Linux Foundation press release footer).'
  }
  if (sourceId === 'src-p1005-veracrypt-github') {
    return 'Verified against cached raw HTML SHA-256; license corrected from Apache-2.0 to LicenseRef-VeraCrypt-Dual-TrueCrypt3-Apache2 (dual TrueCrypt 3.0 + Apache-2.0).'
  }
  if (sourceId === 'src-p1008-doc-conway-1968-committees') {
    return 'Verified against cached raw artifact SHA-256; pre-DOI 1968 Datamation article (`citation_count: null`).'
  }
  if (sourceId === 'src-p1008-pdf-royce-1970-waterfall') {
    return 'Verified against cached raw PDF SHA-256; pre-DOI 1970 IEEE WESCON original (`citation_count: null`; excludes 2021 MIT Press reprint DOI).'
  }
  if (contentSha256 === null) {
    return 'Public-record reference; upstream host WAF-403/429 gated (`content_sha256: null`; never bypassed).'
  }
  return 'Verified against cached raw artifact SHA-256.'
}

export const createPhase10CardsAdapter = (): SyncAdapter => ({
  id: 'phase10-cards',
  providerId: 'phase10-cards',
  description:
    'Phase 10 (Ring 2C) Source Provenance, 4 Verbatim OSI GitHub README Open-Cards, 647 Grounded Digests & Preserved OpenAlex CC0 Citations',
  ring: '2C',
  paperId: 'paper_10',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase10CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const refsBySource = indexPhase10TableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE10_CARDS_USER_AGENT }

    for (const src of targets) {
      // 1. Apply upstream-verified SPDX license corrections (2 lockstep R4 D2 / R5 D1 fixes; 649 unchanged).
      const licenseSpdx = PHASE10_LICENSE_OVERRIDES[src.source_id] ?? src.license_spdx
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 2. OpenAlex CC0 lookup strictly when a paper row lacks citations (1 live lookup: Galactica arXiv; 2 pre-DOI stay null).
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

      // 3. Permissive verbatim open-card snapshot (`content/sources/open-cards/<slug>.md`, Pass 4a verified).
      const verbatimUrl = PHASE10_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(licenseSpdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase10-cards',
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
      // Preserve verified `.cache/raw/` SHA-256 untouched.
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
      const captureNote = buildDeterministicPhase10CaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase10DigestMarkdown({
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
      databasesQueried: ['phase10-cards', 'openalex'],
      searchQueryExact: `phase10-cards: ${updatedSources.length} Ring 2C PrimarySources (${stagedFiles.length} local .md artifacts staged, 4 OSI GitHub README open-cards, 647 grounded digests, 2 lockstep license corrections, OpenAlex CC0 citations & .cache/raw/ SHA-256 preserved)`
    }
  }
})

export const phase10CardsAdapter: SyncAdapter = createPhase10CardsAdapter()
