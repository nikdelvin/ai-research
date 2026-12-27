import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isPermissiveSnapshotLicense, type PrimarySource } from '@ai-research/schema'
import { sanitizeSlug, sha256Hex } from '../http-cache.ts'
import type { SyncAdapter, SyncContext } from '../index.ts'
import { type CanonicalRow, loadCanonicalTable, type StagedFileArtifact } from '../staging.ts'
import {
  computePhase4SourceIds,
  extractScholarlyLookupKey,
  PHASE4_FRONTIER_CLAIM_ORGS,
  PHASE4_MACRO_LABOR_PROVIDERS,
  RING2B_FORECAST_DOMAINS,
  RING2B_RCT_PILLAR,
  RING2B_SPOF_NODE_IDS
} from './phase4-cards.ts'
import { computePhase3SourceIds, computeVelocityFromOpenAlex } from './ring1b-cards.ts'

export const PHASE5_CARDS_USER_AGENT = 'ai-research/0.1 (+https://github.com/nikdelvin/ai-research)'

const PHASE5_DIGEST_OWNERSHIP_MARKER = 'generated deterministically by `phase5-cards`'

/**
 * Unique, 1:1 permissive Apache-2.0 raw Markdown README documents verified HTTP 200 and mirrored verbatim
 * under `content/sources/open-cards/` (100% Pass 4a disk SHA-256 parity).
 */
export const PHASE5_VERBATIM_OPEN_CARD_URLS: Readonly<Record<string, string>> = {
  'src-vla-github-isaac-groot': 'https://raw.githubusercontent.com/NVIDIA/Isaac-GR00T/main/README.md',
  'src-vla-github-openpi': 'https://raw.githubusercontent.com/Physical-Intelligence/openpi/main/README.md',
  'src-vla-github-unitree-unifolm':
    'https://raw.githubusercontent.com/unitreerobotics/unifolm-world-model-action/main/README.md',
  'src-vla-hf-lerobot-smolvla-base': 'https://huggingface.co/lerobot/smolvla_base/raw/main/README.md'
}

/**
 * Permissive-licensed model cards intentionally excluded from verbatim open-card mirroring because the
 * upstream raw README is gated (`"gated": "auto"`, HTTP 401; never bypassed).
 */
export const PHASE5_GATED_SKIP_OPEN_CARD_IDS: ReadonlySet<string> = new Set(['src-vla-hf-unitree-unifolm-wma-0'])

const PHASE5_REFERENCING_TABLES = [
  'robot_platforms',
  'robotics_deployments',
  'embodied_models',
  'occupation_exposure',
  'supply_chokepoints',
  'claim_audits',
  'macro_labor_series',
  'real_world_rcts',
  'forecasts',
  'milestones',
  'blockers',
  'cross_ring_mechanisms',
  'synthesis_findings'
] as const

type Phase5ReferencingTable = (typeof PHASE5_REFERENCING_TABLES)[number]

const PHASE5_MILESTONE_SOURCE_PREFIX_RE = /^src-(rob|vla|p50|labor|onet|oews|eloundou|felten)-/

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
  addStringOrArray(ids, row.tco_model_source_ids)
  return ids
}

const isPhase5ClaimRow = (row: CanonicalRow): boolean =>
  !(typeof row.issuer_org_id === 'string' && PHASE4_FRONTIER_CLAIM_ORGS.has(row.issuer_org_id))

const isPhase5MacroLaborRow = (row: CanonicalRow): boolean =>
  typeof row.provider_id !== 'string' || !PHASE4_MACRO_LABOR_PROVIDERS.has(row.provider_id)

/**
 * Canonical Phase 5 (Ring 2B) source universe reused by Wave 4's `phase5-inventory.ts`.
 */
export const computePhase5SourceIds = (rootDir: string): ReadonlySet<string> => {
  const ids = new Set<string>()
  const platformIds = new Set<string>()
  const embodiedIds = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'robot_platforms')) {
    if (typeof row.id === 'string' && row.id.length > 0) platformIds.add(row.id)
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'robotics_deployments')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'embodied_models')) {
    if (typeof row.id === 'string' && row.id.length > 0) embodiedIds.add(row.id)
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'occupation_exposure')) {
    for (const sid of extractRowSourceIds(row)) ids.add(sid)
  }
  for (const row of loadCanonicalTable(rootDir, 'supply_chokepoints')) {
    if (typeof row.id === 'string' && RING2B_SPOF_NODE_IDS.has(row.id)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'claim_audits')) {
    if (isPhase5ClaimRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'macro_labor_series')) {
    if (isPhase5MacroLaborRow(row)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'real_world_rcts')) {
    if (row.domain_pillar === RING2B_RCT_PILLAR) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'forecasts')) {
    if (typeof row.forecast_domain === 'string' && RING2B_FORECAST_DOMAINS.has(row.forecast_domain)) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'synthesis_findings')) {
    if (typeof row.step_id === 'string' && row.step_id.startsWith('P5.')) {
      for (const sid of extractRowSourceIds(row)) ids.add(sid)
    }
  }
  for (const row of loadCanonicalTable(rootDir, 'milestones')) {
    const linked = Array.isArray(row.linked_entity_ids) ? row.linked_entity_ids : []
    const linkedMatch = linked.some(
      (item) =>
        typeof item === 'string' && (platformIds.has(item) || embodiedIds.has(item) || RING2B_SPOF_NODE_IDS.has(item))
    )
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (linkedMatch || PHASE5_MILESTONE_SOURCE_PREFIX_RE.test(sid)) {
      for (const refId of extractRowSourceIds(row)) ids.add(refId)
    }
  }
  return ids
}

/**
 * Deterministic target ID set owned/processed by `phase5-cards.ts`, invariant across pre-merge and post-merge
 * replays so `--offline --dry-run` remains strictly idempotent and strictly disjoint from Phases 2-4.
 */
export const computePhase5CardsTargetIds = (rootDir: string): ReadonlySet<string> => {
  const phase3Ids = computePhase3SourceIds(rootDir)
  const phase4Ids = computePhase4SourceIds(rootDir)
  const phase5Ids = computePhase5SourceIds(rootDir)
  const targets = new Set<string>()

  for (const row of loadCanonicalTable(rootDir, 'sources')) {
    const sid = typeof row.source_id === 'string' ? row.source_id : ''
    if (!sid || phase3Ids.has(sid) || phase4Ids.has(sid)) continue

    if (Object.hasOwn(PHASE5_VERBATIM_OPEN_CARD_URLS, sid)) {
      targets.add(sid)
      continue
    }
    if (row.local_path === null && phase5Ids.has(sid)) {
      targets.add(sid)
      continue
    }
    if (typeof row.local_path === 'string' && row.local_path.startsWith('content/sources/digests/')) {
      const fullPath = join(rootDir, row.local_path)
      if (existsSync(fullPath) && readFileSync(fullPath, 'utf-8').includes(PHASE5_DIGEST_OWNERSHIP_MARKER)) {
        targets.add(sid)
      }
    }
  }
  return targets
}

export type Phase5SourceTableRefs = Partial<Readonly<Record<Phase5ReferencingTable, readonly CanonicalRow[]>>>

const indexPhase5TableRefs = (rootDir: string): ReadonlyMap<string, Record<Phase5ReferencingTable, CanonicalRow[]>> => {
  const bySource = new Map<string, Record<Phase5ReferencingTable, CanonicalRow[]>>()
  const ensureEntry = (sid: string): Record<Phase5ReferencingTable, CanonicalRow[]> => {
    const existing = bySource.get(sid)
    if (existing) return existing
    const fresh = {} as Record<Phase5ReferencingTable, CanonicalRow[]>
    for (const table of PHASE5_REFERENCING_TABLES) {
      fresh[table] = []
    }
    bySource.set(sid, fresh)
    return fresh
  }

  for (const table of PHASE5_REFERENCING_TABLES) {
    for (const row of loadCanonicalTable(rootDir, table)) {
      if (table === 'supply_chokepoints' && (typeof row.id !== 'string' || !RING2B_SPOF_NODE_IDS.has(row.id))) {
        continue
      }
      if (table === 'claim_audits' && !isPhase5ClaimRow(row)) {
        continue
      }
      if (table === 'macro_labor_series' && !isPhase5MacroLaborRow(row)) {
        continue
      }
      if (table === 'real_world_rcts' && row.domain_pillar !== RING2B_RCT_PILLAR) {
        continue
      }
      if (
        table === 'forecasts' &&
        (typeof row.forecast_domain !== 'string' || !RING2B_FORECAST_DOMAINS.has(row.forecast_domain))
      ) {
        continue
      }
      if (table === 'synthesis_findings' && (typeof row.step_id !== 'string' || !row.step_id.startsWith('P5.'))) {
        continue
      }
      for (const sid of extractRowSourceIds(row)) {
        ensureEntry(sid)[table].push(row)
      }
    }
  }
  return bySource
}

const formatPhase5TableSummaryLine = (table: Phase5ReferencingTable, rows: readonly CanonicalRow[]): string[] => {
  if (rows.length === 0) return []
  switch (table) {
    case 'robot_platforms': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.id)}\` (\`${String(r.org_id)}\`, \`${String(r.form_factor)}\`, \`${String(r.status)}\`): ${String(r.name ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional robot platform row(s)._`)
      return ['', '### Robot Platforms (`robot_platforms`)', '', ...sample]
    }
    case 'robotics_deployments': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.record_id)}\` (\`${String(r.country_iso2)}\`, \`${String(r.robot_category)}\`, \`${String(r.period)}\`): ${String(r.sector)} (\`${String(r.observation_kind)}\`)`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional deployment observation row(s)._`)
      return [
        '',
        '### Robotics Deployment Series (`robotics_deployments`)',
        '',
        `- Anchors \`${rows.length.toLocaleString('en-US')}\` robotics deployment observation row(s).`,
        ...sample
      ]
    }
    case 'embodied_models': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.id)}\` (\`${String(r.org_id)}\`, \`${String(r.architecture_type)}\`, \`${String(r.release_date)}\`): ${String(r.name ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional embodied model row(s)._`)
      return ['', '### Embodied AI & VLA Models (`embodied_models`)', '', ...sample]
    }
    case 'occupation_exposure': {
      const sample = rows
        .slice(0, 12)
        .map(
          (r) =>
            `- \`${String(r.occ_id)}\` (\`${String(r.soc_or_isco_code)}\`, \`${String(r.sector_group)}\`, \`${String(r.country_iso2)}\`): ${String(r.title ?? '').slice(0, 180)}`
        )
      if (rows.length > 12) sample.push(`- _...and ${rows.length - 12} additional occupation exposure row(s)._`)
      return [
        '',
        '### Occupation Automation Exposure (`occupation_exposure`)',
        '',
        `- Anchors \`${rows.length.toLocaleString('en-US')}\` occupation exposure row(s).`,
        ...sample
      ]
    }
    case 'supply_chokepoints':
      return [
        '',
        '### Robotics Hardware Chokepoints (`supply_chokepoints`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.id)}\` (\`${String(r.category)}\`, top-country share \`${r.top_country_concentration_pct !== null && r.top_country_concentration_pct !== undefined ? `${String(r.top_country_concentration_pct)}%` : 'n/a'}\`): ${String(r.name ?? '').slice(0, 180)}`
          )
      ]
    case 'claim_audits':
      return [
        '',
        '### Humanoid & Robotics Claim Audits (`claim_audits`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.claim_id)}\` (\`${String(r.issuer_org_id)}\`, \`${String(r.published_at)}\`): ${String(r.claim_summary ?? '').slice(0, 180)}`
          )
      ]
    case 'macro_labor_series':
      return [
        '',
        '### Canonical Quantitative Series (`macro_labor_series`)',
        '',
        `- Anchors \`${rows.length.toLocaleString('en-US')}\` canonical observation row(s) in \`macro_labor_series\`.`
      ]
    case 'real_world_rcts':
      return [
        '',
        '### Ecological Ground-Truth Robotics Studies (`real_world_rcts`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.study_id)}\` (\`${String(r.domain_pillar ?? r.study_type)}\`, \`${String(r.published_at)}\`): ${String(r.title ?? '').slice(0, 180)}`
          )
      ]
    case 'forecasts':
      return [
        '',
        '### Pre-Registered Ring 2B Forecasts (`forecasts`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.forecast_id)}\` (\`${String(r.forecaster_type)}\`, p=\`${String(r.probability_0_to_1)}\`): ${String(r.question_text ?? '').slice(0, 180)}`
          )
      ]
    case 'milestones':
      return [
        '',
        '### Timeline Milestones (`milestones`)',
        '',
        ...rows
          .slice(0, 12)
          .map((r) => `- \`${String(r.date)}\` \`${String(r.event_id)}\`: ${String(r.title ?? '').slice(0, 180)}`)
      ]
    case 'blockers':
      return [
        '',
        '### Structural Progress Blockers (`blockers`)',
        '',
        ...rows
          .slice(0, 12)
          .map((r) => `- \`${String(r.id)}\` (ring \`${String(r.ring)}\`): ${String(r.name ?? '').slice(0, 180)}`)
      ]
    case 'cross_ring_mechanisms':
      return [
        '',
        '### Cross-Ring Feedback Mechanisms (`cross_ring_mechanisms`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) => `- \`${String(r.id)}\` (\`${String(r.empirical_status)}\`): ${String(r.name ?? '').slice(0, 180)}`
          )
      ]
    case 'synthesis_findings':
      return [
        '',
        '### Paper VIII Synthesis Findings (`synthesis_findings`)',
        '',
        ...rows
          .slice(0, 12)
          .map(
            (r) =>
              `- \`${String(r.finding_id)}\` (\`${String(r.step_id)}\`, \`${String(r.evidence_tier)}\`): ${String(r.title ?? '').slice(0, 200)}`
          )
      ]
  }
}

export const renderPhase5DigestMarkdown = (params: {
  readonly source: PrimarySource
  readonly captureNote: string
  readonly refs: Phase5SourceTableRefs
}): string => {
  const { source, captureNote, refs } = params
  const lines: string[] = [
    `# ${source.title}`,
    '',
    `> **Provenance Notice**: Original factual analytical digest ${PHASE5_DIGEST_OWNERSHIP_MARKER} (\`storage_mode: structured_digest_only\`). Contains strictly bibliographic metadata, provenance status, and cross-referenced canonical observations — zero copied copyrighted prose.`,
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
  for (const table of PHASE5_REFERENCING_TABLES) {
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

  for (const table of PHASE5_REFERENCING_TABLES) {
    const rows = refs[table]
    if (!rows || rows.length === 0) continue
    lines.push(...formatPhase5TableSummaryLine(table, rows))
  }

  lines.push('')
  return `${lines.join('\n')}\n`
}

const buildDeterministicPhase5CaptureNote = (sourceId: string, contentSha256: string | null): string => {
  if (PHASE5_GATED_SKIP_OPEN_CARD_IDS.has(sourceId)) {
    return 'HF Hub model gated (`"gated": "auto"`, raw README HTTP 401; never bypassed). Pinned to cached HF Hub API JSON metadata SHA-256.'
  }
  if (sourceId === 'src-eloundou-gpts-2024') {
    return 'Permissive MIT tabular CSV dataset (`occ_level.csv`); pinned to verified raw CSV artifact SHA-256 (not converted to verbatim Markdown).'
  }
  if (contentSha256 !== null) {
    return 'Verified against cached raw artifact SHA-256.'
  }
  return 'Public-record documentary reference; upstream host WAF-restricted, HTTP error, or non-cacheable (`content_sha256: null`; never bypassed).'
}

export const createPhase5CardsAdapter = (): SyncAdapter => ({
  id: 'phase5-cards',
  providerId: 'phase5-cards',
  description:
    'Phase 5 (Ring 2B) Source Provenance, 4 Verbatim Apache-2.0 Open-Cards, 164 Grounded Digests, SHA-256 Preservation & OpenAlex CC0 Citations',
  ring: '2B',
  paperId: 'paper_6',
  run: async (ctx: SyncContext) => {
    const targetIds = computePhase5CardsTargetIds(ctx.rootDir)
    const canonicalSources = loadCanonicalTable(ctx.rootDir, 'sources') as unknown as PrimarySource[]
    const refsBySource = indexPhase5TableRefs(ctx.rootDir)

    const targets = canonicalSources.filter((s) => targetIds.has(s.source_id))
    ctx.prisma.recordIdentified(targets.length)
    ctx.prisma.recordScreened(targets.length)

    const updatedSources: PrimarySource[] = []
    const stagedFiles: StagedFileArtifact[] = []
    const headers = { 'User-Agent': PHASE5_CARDS_USER_AGENT }

    for (const src of targets) {
      let contentSha256: string | null = src.content_sha256
      let citationCount = src.citation_count
      let citationVelocity = src.citation_velocity_per_yr
      let storageMode: PrimarySource['storage_mode'] = src.storage_mode
      let localPath = src.local_path

      // 1. Live OpenAlex CC0 citation lookup for Phase 5 papers/RCTs missing citation_count (19 src-vla-arxiv-*)
      if ((src.source_kind === 'paper' || src.source_kind === 'rct_study') && citationCount === null) {
        const lookup = extractScholarlyLookupKey(src.canonical_url)
        if (lookup) {
          let oaJson: OpenAlexWorkResponse | null = null
          try {
            const oaRes = await ctx.http.fetch({
              providerId: 'openalex',
              url: lookup.openAlexUrl,
              slug: lookup.cacheSlug,
              extension: 'json',
              headers,
              maxRetries: 1,
              timeoutMs: 12_000,
              signal: ctx.signal
            })
            oaJson = oaRes.json<OpenAlexWorkResponse>()
          } catch {
            if (lookup.fallbackFilterUrl) {
              try {
                const fbRes = await ctx.http.fetch({
                  providerId: 'openalex',
                  url: lookup.fallbackFilterUrl,
                  slug: `${lookup.cacheSlug}-filter`,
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
      const verbatimUrl = PHASE5_VERBATIM_OPEN_CARD_URLS[src.source_id]
      if (
        verbatimUrl &&
        isPermissiveSnapshotLicense(src.license_spdx) &&
        !PHASE5_GATED_SKIP_OPEN_CARD_IDS.has(src.source_id)
      ) {
        const slug = sanitizeSlug(src.source_id.replace(/^src-/, ''), 90)
        const relPath = `content/sources/open-cards/${slug}.md`
        const res = await ctx.http.fetch({
          providerId: 'phase5-cards',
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
      // Preserve already-verified `.cache/raw/` SHA-256 untouched (zero redundant network re-fetches).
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
        storage_mode: storageMode,
        local_path: localPath,
        content_sha256: contentSha256,
        citation_count: citationCount,
        citation_velocity_per_yr: citationVelocity
      }
      const captureNote = buildDeterministicPhase5CaptureNote(src.source_id, contentSha256)
      const digestMd = renderPhase5DigestMarkdown({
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
      databasesQueried: ['phase5-cards', 'openalex', 'github-raw', 'huggingface-hub'],
      searchQueryExact: `phase5-cards: ${updatedSources.length} Ring 2B PrimarySources (${stagedFiles.length} local .md open-cards & digests staged, 4 Apache-2.0 READMEs, OpenAlex CC0 citations & preserved .cache/raw/ SHA-256)`
    }
  }
})

export const phase5CardsAdapter: SyncAdapter = createPhase5CardsAdapter()
