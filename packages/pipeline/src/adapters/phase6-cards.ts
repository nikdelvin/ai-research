import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CanonicalRow, loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'
import { computePhase4SourceIds, extractScholarlyLookupKey } from './phase4-cards.ts'
import { computePhase5SourceIds } from './phase5-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const PHASE6_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE6_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase6-cards`'

/**
 * Unique permissive Apache-2.0 raw Markdown README documents verified HTTP 200 and mirrored verbatim
 * under `content/sources/open-cards/` (100% Pass 4a disk SHA-256 parity).
 * HTML encyclopedia pages, SEC filings, JSON API payloads, arXiv abstracts, and GitHub HTML blob pages
 * are intentionally excluded to preserve repository hygiene and exact raw-artifact SHA-256 parity.
 */
export const PHASE6_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {
  'src-p6w1-github-openpi': 'https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md',
  'src-p6w1-hf-essential-rnj1': 'https://huggingface.co/EssentialAI/rnj-1/raw/main/README.md'
}

/**
 * Authoritative SPDX license normalizations for 36 Phase 6 rows previously tagged
 * `All-Rights-Reserved-Metadata-Only` despite verified permissive or non-exclusive upstream declarations.
 */
export const PHASE6_LICENSE_NORMALIZATIONS: Readonly<Record<string, string>> = {
  // 17 Wikipedia src-p605-* pages -> CC-BY-SA-4.0
  'src-p605-congress-altman-2023': 'CC-BY-SA-4.0',
  'src-p605-google-deepmind-ethics-2014': 'CC-BY-SA-4.0',
  'src-p605-thiel-competition-2014': 'CC-BY-SA-4.0',
  'src-p605-wiki-ai-action-plan': 'CC-BY-SA-4.0',
  'src-p605-wiki-ai-safety-institute': 'CC-BY-SA-4.0',
  'src-p605-wiki-deepseek-r1': 'CC-BY-SA-4.0',
  'src-p605-wiki-eu-ai-act': 'CC-BY-SA-4.0',
  'src-p605-wiki-exec-order-14179': 'CC-BY-SA-4.0',
  'src-p605-wiki-export-controls-china': 'CC-BY-SA-4.0',
  'src-p605-wiki-future-of-life-letter': 'CC-BY-SA-4.0',
  'src-p605-wiki-google-ai-principles-history': 'CC-BY-SA-4.0',
  'src-p605-wiki-microsoft-layoffs-2025': 'CC-BY-SA-4.0',
  'src-p605-wiki-nvidia-china-chips': 'CC-BY-SA-4.0',
  'src-p605-wiki-openai-foundation-pbc': 'CC-BY-SA-4.0',
  'src-p605-wiki-optimus-robot': 'CC-BY-SA-4.0',
  'src-p605-wiki-sb-1047': 'CC-BY-SA-4.0',
  'src-p605-wiki-universal-basic-income-tech': 'CC-BY-SA-4.0',
  // 7 Wikipedia src-p606-* pages -> CC-BY-SA-4.0
  'src-p606-wiki-cuda': 'CC-BY-SA-4.0',
  'src-p606-wiki-fabless': 'CC-BY-SA-4.0',
  'src-p606-wiki-foundry-model': 'CC-BY-SA-4.0',
  'src-p606-wiki-high-flyer': 'CC-BY-SA-4.0',
  'src-p606-wiki-multiple-discovery': 'CC-BY-SA-4.0',
  'src-p606-wiki-pbc': 'CC-BY-SA-4.0',
  'src-p606-wiki-tesla-microarch': 'CC-BY-SA-4.0',
  // 8 OpenAlex API JSON payloads -> CC0-1.0
  'src-p606-oa-arthur-1989-increasing-returns': 'CC0-1.0',
  'src-p606-oa-buck-2004-brook': 'CC0-1.0',
  'src-p606-oa-david-1985-qwerty-aer': 'CC0-1.0',
  'src-p606-oa-dosi-1982-paradigms': 'CC0-1.0',
  'src-p606-oa-jensen-meckling-1976': 'CC0-1.0',
  'src-p606-oa-lindholm-2008-tesla': 'CC0-1.0',
  'src-p606-oa-nickolls-2008-cuda': 'CC0-1.0',
  'src-p606-oa-perez-2010-paradigms': 'CC0-1.0',
  // 1 arXiv preprint (verified HTML license grant)
  'src-p606-arxiv-deepseek-llm-2024': 'arXiv-Non-Exclusive-Distribution',
  // 1 US White House speech (bidenwhitehouse.archives.gov)
  'src-p605-sullivan-scs-2022': 'Public-Domain',
  // 1 European Commission speech (ec.europa.eu)
  'src-p605-ec-vestager-ai-speech-2024': 'CC-BY-4.0',
  // 1 DeepSeek-R1 GitHub blob LICENSE page (kept digest-only pinned to cached HTML SHA)
  'src-p606-github-deepseek-r1-mit-license': 'MIT'
}

export interface ExplicitOpenAlexLookup {
  readonly workId: string
  readonly openAlexUrl: string
  readonly cacheSlug: string
}

/**
 * Live-verified OpenAlex CC0 Work IDs for classic non-arXiv Phase 6 papers lacking DOI/arXiv URL keys.
 */
export const PHASE6_EXPLICIT_OPENALEX_LOOKUPS: Readonly<Record<string, ExplicitOpenAlexLookup>> = {
  'src-p604-neurips-2012-alexnet': {
    workId: 'W3147600416',
    openAlexUrl: 'https://api.openalex.org/works/W3147600416?select=cited_by_count,counts_by_year,publication_year',
    cacheSlug: 'oa-work-w3147600416'
  },
  'src-p605-khan-amazon-paradox-2017': {
    workId: 'W3122148702',
    openAlexUrl: 'https://api.openalex.org/works/W3122148702?select=cited_by_count,counts_by_year,publication_year',
    cacheSlug: 'oa-work-w3122148702'
  }
}

const PHASE6_REFERENCING_TABLES = [
  'key_figures',
  'figure_relationships',
  'figure_stance_shifts',
  'synthesis_findings',
  'milestones',
  'blockers',
  'cross_ring_mechanisms'
] as const

type Phase6ReferencingTable = (typeof PHASE6_REFERENCING_TABLES)[number]

const PHASE6_MILESTONE_SOURCE_PREFIX_RE = /^src-p6/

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

const loadPhase6FigureIds = (rootDir: string): ReadonlySet<string> => {
  const figureIds = new Set<string>()
  for (const row of loadCanonicalTable(rootDir, 'key_figures')) {
    if (typeof row.id === 'string' && row.id.length > 0) figureIds.add(row.id)
  }
  return figureIds
}

const isPhase6Milestone = (row: CanonicalRow, figureIds: ReadonlySet<string>): boolean => {
  const linked = Array.isArray(row.linked_entity_ids) ? row.linked_entity_ids : []
  const linkedMatch = linked.some((item) => typeof item === 'string' && figureIds.has(item))
  const sid = typeof row.source_id === 'string' ? row.source_id : ''
  return linkedMatch || PHASE6_MILESTONE_SOURCE_PREFIX_RE.test(sid)
}

/**
 * Canonical Phase 6 (Ring 3B — Paper VII) source universe reused by Wave 4's `phase6-inventory.ts`.
 */
export const computePhase6SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()
  const figureIds = loadPhase6FigureIds(rootDir)

  for (const row of loadCanonicalTable(rootDir, 'key_figures')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'figure_relationships')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'figure_stance_shifts')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (typeof row.step_id === 'string' && row.step_id.startsWith('P6.')) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    if (isPhase6Milestone(row, figureIds)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase6-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phases 2-5.
 */
export const computePhase6CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const phase5Ids = computePhase5SourceIds(rootDir)
  const phase6Ids = computePhase6SourceIds(rootDir)
  const targets = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (!sid || phase3Ids.has(sid) || phase4Ids.has(sid) || phase5Ids.has(sid)) continue

    if (Object.hasOwn(PHASE6_VERBATIM_OPEN_CARD_URLS, sid)) {
      targets.add(sid)
      continue
    }
    if (row.local_path === null && phase6Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE6_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
}

export type Phase6SourceTableRefs = Partial<Readonly<Record<Phase6ReferencingTable, readonly CanonicalRow[]>>>

const indexPhase6TableRefs = (rootDir: string): ReadonlyMap<string, Record<Phase6ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<Phase6ReferencingTable, CanonicalRow[]>>()
  const figureIds = loadPhase6FigureIds(rootDir)
  const ensureEntry = (sid: string): Record<Phase6ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<Phase6ReferencingTable, CanonicalRow[]>
    for (const table of PHASE6_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of PHASE6_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'synthesis_findings' && (typeof row.step_id !== 'string' || !row.step_id.startsWith('P6.'))) {
        continue
      }
      if (table === 'milestones' && !isPhase6Milestone(row, figureIds)) {
        continue
      }
      for (const sid of extractRowSourceIds(row)) {
        ensureEntry(sid)[table].push(row)
      }
    }
  }
  return bySource
}

const formatYearRange = (start: unknown, end: unknown): string => {
  if (typeof start === 'number' && Number.isFinite(start)) {
    return typeof end === 'number' && Number.isFinite(end) ? `${start}-${end}` : `${start}-present`
  }
  if (typeof end === 'number' && Number.isFinite(end)) {
    return `through-${end}`
  }
  return 'undated'
}

const formatPhase6TableSummaryLine = (table: Phase6ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  switch (table) {
    case 'key_figures': {
      const sample = rows.slice(0, 12).map((r) => {
        const cohorts = Array.isArray(r.cohorts) ? r.cohorts.map((c) => String(c)).join(', ') : 'none'
        return `- \`${String(r.id ?? '')}\` (\`${String(r.primary_org_id ?? '')}\`, cohorts: \`${cohorts}\`): ${String(r.full_name ?? '').slice(0, 180)}`
      })
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional key figure row(s)._`)
      return ['', '### Key Figures (`key_figures`)', '', ...sample]
    }
    case 'figure_relationships': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.edge_id ?? '')}\` (\`${String(r.source_figure_id ?? '')}\` -> \`${String(r.target_figure_id ?? '')}\`, \`${String(r.relation_type ?? '')}\`, \`${String(r.tension_or_alliance ?? '')}\`, \`${formatYearRange(r.start_year, r.end_year)}\`): ${String(r.summary ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional relationship edge row(s)._`)
      return ['', '### Interpersonal Lineage & Governance Edges (`figure_relationships`)', '', ...sample]
    }
    case 'figure_stance_shifts': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.shift_id ?? '')}\` (\`${String(r.figure_id ?? '')}\`, \`${String(r.topic ?? '')}\`, \`${String(r.earlier_date ?? '')}\` -> \`${String(r.later_date ?? '')}\`, \`${String(r.revealed_action_alignment ?? '')}\`): ${String(r.catalyst_event ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional stance-shift row(s)._`)
      return ['', '### Worldview & Revealed-Preference Shifts (`figure_stance_shifts`)', '', ...sample]
    }
    case 'synthesis_findings': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.finding_id ?? '')}\` (\`${String(r.step_id ?? '')}\`, \`${String(r.evidence_tier ?? '')}\`): ${String(r.title ?? '').slice(0, 200)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional synthesis finding row(s)._`)
      return ['', '### Paper X Synthesis Findings (`synthesis_findings`)', '', ...sample]
    }
    case 'milestones': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) => `- \`${String(r.date ?? '')}\` \`${String(r.event_id ?? '')}\`: ${String(r.title ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional milestone row(s)._`)
      return ['', '### Timeline Milestones (`milestones`)', '', ...sample]
    }
    case 'blockers': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) => `- \`${String(r.id ?? '')}\` (ring \`${String(r.ring ?? '')}\`): ${String(r.name ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional blocker row(s)._`)
      return ['', '### Structural Progress Blockers (`blockers`)', '', ...sample]
    }
    case 'cross_ring_mechanisms': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.id ?? '')}\` (\`${String(r.empirical_status ?? '')}\`): ${String(r.name ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional mechanism row(s)._`)
      return ['', '### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)', '', ...sample]
    }
  }
}

export const renderPhase6DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: Phase6SourceTableRefs
}): string => {
  const { source, captureNote, refs } = params
  const lines: string[] = [
    `# ${source.title}`,
    '',
    `> **Provenance Notice**: Original factual analytical digest ${PHASE6_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.`,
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
    `| **Citations / Velocity** | ${source.citation_count !== null ? `${source.citation_count.toLocaleString('en-US')} total (${source.citation_velocity_per_yr ?? 'n/a'}/yr via OpenAlex CC0)` : 'N/A (non-paper or unindexed)'} |`,
    ''
  ]

  let totalRefs = 0
  const parts: string[] = []
  for (const table of PHASE6_REFERENCING_TABLES) {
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
      : `- **Total Linked Rows**: \`0\``
  )

  for (const table of PHASE6_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatPhase6TableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicPhase6CaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (sourceId === 'src-p606-github-deepseek-r1-mit-license') {
    return 'Permissive MIT GitHub HTML blob LICENSE page; pinned to verified cached HTML artifact SHA-256 (not mirrored as raw Markdown README).'
  }
  if (sourceId === 'src-p601-sutton-bitter-lesson-2019') {
    return 'Verified against cached raw HTTP artifact SHA-256 (upstream HTTPS fails TLS verification with self-signed certificate).'
  }
  if (contentSha256 !== null) {
    return 'Verified against cached raw artifact SHA-256.'
  }
  return 'Public-record documentary reference; upstream host WAF-403 gated (`content_sha256: null`; never bypassed).'
}

export const createPhase6CardsAdapter = (): SyncAdapter => ({
  id: 'phase6-cards',
  providerId: 'phase6-cards',
  description:
    'Phase 6 (Ring 3B) Source Provenance, 2 Verbatim Apache-2.0 Open-Cards, 288 Grounded Digests, 36 SPDX Normalizations & OpenAlex CC0 Citations',
  ring: '3B',
  paperId: 'paper_7',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase6CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const refsBySource = indexPhase6TableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE6_CARDS_USER_AGENT }

    for (const src of targets) {
      const licenseSpdx = PHASE6_LICENSE_NORMALIZATIONS[src.source_id] ?? src.license_spdx
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 1. Live OpenAlex CC0 citation lookup for unpopulated Phase 6 academic papers (11 arXiv + 2 classic Work IDs)
      if (src.source_kind === 'paper' && citationCount === null) {
        const derivedLookup = extractScholarlyLookupKey(src.canonical_url)
        const explicitLookup = PHASE6_EXPLICIT_OPENALEX_LOOKUPS[src.source_id]
        const openAlexUrl = explicitLookup?.openAlexUrl ?? derivedLookup?.openAlexUrl ?? null
        const fallbackFilterUrl = explicitLookup ? undefined : derivedLookup?.fallbackFilterUrl
        const cacheSlug = explicitLookup?.cacheSlug ?? derivedLookup?.cacheSlug ?? null

        if (openAlexUrl && cacheSlug) {
          let oaJson: OpenAlexWorkResponse | null = null
          try {
            const oaRes = await ctx.http.fetch({
              providerId: 'openalex',
              url: openAlexUrl,
              slug: cacheSlug,
              extension: 'json',
              headers,
              maxRetries: 1,
              timeoutMs: 12_000,
              signal: ctx.signal
            })
            oaJson = oaRes.json<OpenAlexWorkResponse>()
          } catch {
            if (fallbackFilterUrl) {
              try {
                const fbRes = await ctx.http.fetch({
                  providerId: 'openalex',
                  url: fallbackFilterUrl,
                  slug: `${cacheSlug}-filter`,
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

      // 2. Permissive verbatim open-card snapshot (`content/sources/open-cards/<slug>.md`, Pass 4a verified)
      const verbatimUrl = PHASE6_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(licenseSpdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase6-cards',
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

      // 3. Deterministic grounded analytical digest (`content/sources/digests/<slug>.md`, Pass 4a.2 & 4r / V10)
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
      const captureNote = buildDeterministicPhase6CaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase6DigestMarkdown({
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
      databasesQueried: ['phase6-cards', 'openalex', 'github-raw', 'huggingface-hub'],
      searchQueryExact: `phase6-cards: ${updatedSources.length} Ring 3B PrimarySources (${stagedFiles.length} local .md open-cards & digests staged, 2 Apache-2.0 READMEs, 36 SPDX normalizations, OpenAlex CC0 citations & preserved .cache/raw/ SHA-256)`
    }
  }
})

export const phase6CardsAdapter: SyncAdapter = createPhase6CardsAdapter()
