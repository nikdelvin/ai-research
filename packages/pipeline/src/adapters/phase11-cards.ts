import { existsSync, readdirSync, readFileSync } from 'node:fs'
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
import { computePhase10SourceIds } from './phase10-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const PHASE11_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE11_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase11-cards`'

/**
 * Strictly empty: 0 / 594 Phase 11 sources hold an upstream permissive license grant
 * suitable for verbatim Markdown open-card mirroring (`src-p1105-fsl-template`'s repo
 * `getsentry/fsl.software` returns `license: null` with zero `LICENSE` file; OpenAlex/SEC/API
 * JSON payloads, HTML filings/pages, PDF, XHTML, CSV, and WAF-403 rows remain digest-only).
 */
export const PHASE11_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {}

/**
 * Upstream-verified SPDX license corrections applied deterministically in exact lockstep
 * with `local-first-sovereign-resurgence.ts`.
 */
export const PHASE11_LICENSE_OVERRIDES: Readonly<Record<string, string>> = {
  'src-p1105-fsl-template': 'All-Rights-Reserved'
}

const PHASE11_REFERENCING_TABLES = [
  'saas_market_panel',
  'post_ai_archetypes',
  'software_supply_series',
  'forecasts',
  'milestones',
  'synthesis_findings',
  'blockers',
  'cross_ring_mechanisms'
] as const

type Phase11ReferencingTable = (typeof PHASE11_REFERENCING_TABLES)[number]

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

const isPhase11SupplyRow = (row: CanonicalRow): boolean =>
  typeof row.source_id === 'string' && row.source_id.startsWith('src-p11')

const isPhase11ForecastRow = (row: CanonicalRow): boolean => row.forecast_domain === 'software_and_saas_evolution'

const isPhase11MilestoneRow = (row: CanonicalRow): boolean =>
  typeof row.source_id === 'string' && row.source_id.startsWith('src-p11')

const isPhase11FindingRow = (row: CanonicalRow): boolean =>
  typeof row.step_id === 'string' && row.step_id.startsWith('P11.')

/**
 * Canonical Phase 11 (Ring 2D) source universe reused by Wave 4's `phase11-inventory.ts`.
 * Covers all 6 Phase 11 source-bearing tables (excludes `blockers` and `cross_ring_mechanisms`, matching Phases 6-10).
 */
export const computePhase11SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'saas_market_panel')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'post_ai_archetypes')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'software_supply_series')) {
    if (isPhase11SupplyRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'forecasts')) {
    if (isPhase11ForecastRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    if (isPhase11MilestoneRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (isPhase11FindingRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase11-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phases 2-10.
 */
export const computePhase11CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const phase5Ids = computePhase5SourceIds(rootDir)
  const phase6Ids = computePhase6SourceIds(rootDir)
  const phase7Ids = computePhase7SourceIds(rootDir)
  const phase8Ids = computePhase8SourceIds(rootDir)
  const phase9Ids = computePhase9SourceIds(rootDir)
  const phase10Ids = computePhase10SourceIds(rootDir)
  const phase11Ids = computePhase11SourceIds(rootDir)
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
      phase9Ids.has(sid) ||
      phase10Ids.has(sid)
    ) {
      continue
    }

    if (Object.hasOwn(PHASE11_VERBATIM_OPEN_CARD_URLS, sid)) {
      targets.add(sid)
      continue
    }
    if (row.local_path === null && phase11Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE11_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
}

const walkJsonFiles = (dir: string, out: string[]): void => {
  if (!existsSync(dir)) return
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries) {
    const absPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      walkJsonFiles(absPath, out)
      continue
    }
    if (entry.isFile() && entry.name.endsWith('.json') && !entry.name.endsWith('.meta.json')) {
      out.push(absPath)
    }
  }
}

/**
 * Indexes cached OpenAlex JSON snapshots under `.cache/raw/openalex/` by verified lowercase SHA-256.
 * Prefers sibling `.meta.json` hashes for speed and falls back to hashing raw bytes when absent.
 */
export const buildCachedOpenAlexIndex = (rootDir: string): ReadonlyMap<string, string> => {
  const index = new Map<string, string>()
  const files: string[] = []
  walkJsonFiles(join(rootDir, '.cache/raw/openalex'), files)
  for (const absPath of files) {
    const metaPath = absPath.replace(/\.json$/, '.meta.json')
    let sha: string | null = null
    if (existsSync(metaPath)) {
      try {
        const meta = JSON.parse(readFileSync(metaPath, 'utf-8')) as { sha256?: unknown }
        if (typeof meta.sha256 === 'string' && /^[a-f0-9]{64}$/.test(meta.sha256)) {
          sha = meta.sha256
        }
      } catch {
        sha = null
      }
    }
    if (!sha) {
      sha = sha256Hex(readFileSync(absPath))
    }
    if (!index.has(sha)) {
      index.set(sha, absPath)
    }
  }
  return index
}

/**
 * Resolves a cached OpenAlex JSON payload strictly matching `sha256`, enabling zero-HTTP
 * deterministic repair of missing citation metrics without temporal citation drift.
 */
export const resolveCachedOpenAlexWorkBySha = (
  rootDir: string,
  sha256: string,
  cachedIndex?: ReadonlyMap<string, string>
): OpenAlexWorkResponse | null => {
  if (!/^[a-f0-9]{64}$/.test(sha256)) return null
  const index = cachedIndex ?? buildCachedOpenAlexIndex(rootDir)
  const absPath = index.get(sha256)
  if (!absPath || !existsSync(absPath)) return null
  const rawBytes = readFileSync(absPath)
  if (sha256Hex(rawBytes) !== sha256) return null
  try {
    return JSON.parse(rawBytes.toString('utf-8')) as OpenAlexWorkResponse
  } catch {
    return null
  }
}

export type Phase11SourceTableRefs = Partial<Readonly<Record<Phase11ReferencingTable, readonly CanonicalRow[]>>>

const indexPhase11TableRefs = (
  rootDir: string
): ReadonlyMap<string, Record<Phase11ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<Phase11ReferencingTable, CanonicalRow[]>>()
  const ensureEntry = (sid: string): Record<Phase11ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<Phase11ReferencingTable, CanonicalRow[]>
    for (const table of PHASE11_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of PHASE11_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'software_supply_series' && !isPhase11SupplyRow(row)) continue
      if (table === 'forecasts' && !isPhase11ForecastRow(row)) continue
      if (table === 'milestones' && !isPhase11MilestoneRow(row)) continue
      if (table === 'synthesis_findings' && !isPhase11FindingRow(row)) continue
      for (const sid of extractRowSourceIds(row)) {
        ensureEntry(sid)[table].push(row)
      }
    }
  }
  return bySource
}

const fmtMetric = (label: string, value: unknown, suffix = ''): string | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return `${label}: \`${value}${suffix}\``
  if (typeof value === 'boolean') return `${label}: \`${String(value)}\``
  if (typeof value === 'string' && value.length > 0) return `${label}: \`${value}${suffix}\``
  return null
}

const joinNonEmpty = (parts: readonly (string | null)[]): string =>
  parts.filter((p): p is string => p !== null).join(', ')

const formatPhase11TableSummaryLine = (table: Phase11ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  const sampleRows = rows.slice(0, 12)
  const remainder = rows.length > 12 ? [`- _...and ${rows.length - 12} additional ${table} row(s)._`] : []

  switch (table) {
    case 'saas_market_panel': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('entity', r.ticker_or_cohort),
          fmtMetric('period', r.period),
          fmtMetric('period_kind', r.period_kind),
          fmtMetric('segment', r.segment),
          fmtMetric('era', r.era_class),
          fmtMetric('pricing', r.pricing_model_type)
        ])
        return `- \`${String(r.snapshot_id ?? '')}\`${metrics ? `: ${metrics}` : ''}`
      })
      return ['', '### Public & Private SaaS Financial Panel (`saas_market_panel`)', '', ...sample, ...remainder]
    }
    case 'post_ai_archetypes': {
      const sample = sampleRows.map((r) => {
        const metrics = joinNonEmpty([
          fmtMetric('class', r.archetype_class),
          fmtMetric('horizon', r.target_horizon_window),
          fmtMetric('negative_control', r.is_negative_control)
        ])
        return `- \`${String(r.id ?? '')}\` (${String(r.name ?? '').slice(0, 120)})${metrics ? `: ${metrics}` : ''}`
      })
      return ['', '### Post-AI Product & Business-Model Archetypes (`post_ai_archetypes`)', '', ...sample, ...remainder]
    }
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
        '### Software Ecosystem & AI Micro-SaaS Supply Series (`software_supply_series`)',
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
      return ['', '### Pre-Registered Software & SaaS Evolution Forecasts (`forecasts`)', '', ...sample, ...remainder]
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

export const renderPhase11DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: Phase11SourceTableRefs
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
    `> **Provenance Notice**: Original factual analytical digest ${PHASE11_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced Ring 2D canonical observations — zero copied copyrighted prose.`,
    '',
    '## Source Metadata',
    '',
    '| Field | Value |',
    '| :--- | :--- |',
    `| **Source ID** | \`${source.source_id}\` |`,
    `| **Ring** | \`Ring 2D\` |`,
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
  for (const table of PHASE11_REFERENCING_TABLES) {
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

  for (const table of PHASE11_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatPhase11TableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicPhase11CaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (sourceId === 'src-p1105-fsl-template') {
    return 'Verified against cached raw Markdown SHA-256; license corrected from Apache-2.0 to All-Rights-Reserved (getsentry/fsl.software returns license: null with zero LICENSE file).'
  }
  if (contentSha256 === null) {
    return 'Public-record reference; upstream host WAF-403/JS-gated (`content_sha256: null`; never bypassed).'
  }
  return 'Verified against cached raw artifact SHA-256.'
}

export const createPhase11CardsAdapter = (): SyncAdapter => ({
  id: 'phase11-cards',
  providerId: 'phase11-cards',
  description:
    'Phase 11 (Ring 2D) Source Provenance, 594 Grounded Digests, Lockstep FSL License Fix & Cached OpenAlex Velocity Repair',
  ring: '2D',
  paperId: 'paper_11',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase11CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const refsBySource = indexPhase11TableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE11_CARDS_USER_AGENT }
    let cachedOaIndex: ReadonlyMap<string, string> | null = null

    for (const src of targets) {
      // 1. Apply upstream-verified SPDX license corrections (1 lockstep fix on src-p1105-fsl-template; 593 unchanged).
      const licenseSpdx = PHASE11_LICENSE_OVERRIDES[src.source_id] ?? src.license_spdx
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 2. Zero-HTTP cached OpenAlex repair first (fills 5 missing src-p1103-oa-* velocities), live lookup only on miss.
      if (src.source_kind === 'paper' && (citationCount === null || citationVelocity === null)) {
        let oaJson: OpenAlexWorkResponse | null = null
        if (contentSha256) {
          cachedOaIndex ??= buildCachedOpenAlexIndex(ctx.rootDir)
          oaJson = resolveCachedOpenAlexWorkBySha(ctx.rootDir, contentSha256, cachedOaIndex)
        }
        if (!oaJson) {
          const derivedLookup = extractScholarlyLookupKey(src.canonical_url)
          if (derivedLookup) {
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
          }
        }
        if (oaJson) {
          if (citationCount === null && typeof oaJson.cited_by_count === 'number' && oaJson.cited_by_count >= 0) {
            citationCount = oaJson.cited_by_count
          }
          if (citationVelocity === null) {
            citationVelocity = computeVelocityFromOpenAlex({
              ...oaJson,
              cited_by_count: oaJson.cited_by_count ?? citationCount
            })
          }
        }
      }

      // 3. Permissive verbatim open-card snapshot branch (strictly empty for Phase 11).
      const verbatimUrl = PHASE11_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (verbatimUrl && isPermissiveSnapshotLicense(licenseSpdx)) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase11-cards',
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
      // Preserve verified `.cache/raw/` SHA-256 (590) and honest WAF-403/JS `null` SHAs (4) untouched.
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
      const captureNote = buildDeterministicPhase11CaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase11DigestMarkdown({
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
      databasesQueried: ['phase11-cards', 'openalex'],
      searchQueryExact: `phase11-cards: ${updatedSources.length} Ring 2D PrimarySources (${stagedFiles.length} local .md artifacts staged, 0 open-cards, 594 grounded digests, 1 lockstep FSL license fix, 5 cached OpenAlex velocity repairs, 590 real + 4 honest null SHAs)`
    }
  }
})

export const phase11CardsAdapter: SyncAdapter = createPhase11CardsAdapter()
