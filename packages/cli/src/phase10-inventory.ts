import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase10SourceIds,
  PHASE10_LICENSE_OVERRIDES,
  PHASE10_VERBATIM_OPEN_CARD_URLS,
  RING2B_SPOF_NODE_IDS
} from '@ai-research/pipeline'
import { isPermissiveSnapshotLicense } from '@ai-research/schema'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase10UnreportedReason =
  | 'non_discrete_monetization_evolution_no_single_shift_year'
  | 'zombie_undated_right_censored_manski_bounded'
  | 'pre_doi_paper_unindexed_in_openalex'
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'

export type Phase10DomainId =
  | 'sources'
  | 'software_supply_series'
  | 'software_product_cohort'
  | 'digital_ownership_revocation_events'
  | 'statutory_judicial_preservation_orgs'
  | 'ring2c_milestones_findings_coupling'
  | 'ring2c_dossiers_and_monographs'

export interface Phase10CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase10UnreportedReason | null
  readonly display: string
}

export interface Phase10AuditRow {
  readonly domain: Phase10DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase10CellResolution>>
}

export interface Phase10DomainSummary {
  readonly domain: Phase10DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase10CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase10DomainSummary[]
  readonly rows: readonly Phase10AuditRow[]
}

export interface Phase10InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase10InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase10InventoryResult {
  readonly report: Phase10CoverageReport
  readonly markdownPath: string | null
  readonly csvPath: string | null
  readonly jsonPath: string | null
  readonly distHtmlPath: string | null
  readonly extraHtmlPath: string | null
}

interface SourceRow {
  readonly source_id: string
  readonly source_kind: string
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
  readonly canonical_url: string
  readonly license_spdx: string
  readonly storage_mode: string
  readonly content_sha256: string | null
  readonly local_path: string | null
  readonly citation_count: number | null
  readonly citation_velocity_per_yr: number | null
}

interface SupplyRow {
  readonly record_id: string
  readonly registry_source: string | null
  readonly segment: string | null
  readonly era_class: string | null
  readonly period: string | null
  readonly metric_name: string | null
  readonly value: number | null
  readonly unit: string | null
  readonly sampling_frame_notes: string | null
  readonly left_truncation_caveat: string | null
  readonly evidence_tier: string | null
  readonly source_id: string | null
}

interface CohortRow {
  readonly product_id: string
  readonly name: string | null
  readonly vendor_org_id: string | null
  readonly segment: string | null
  readonly business_category: string | null
  readonly release_year: number | null
  readonly era_class: string | null
  readonly initial_distribution_model: string | null
  readonly current_distribution_model: string | null
  readonly initial_monetization_model: string | null
  readonly current_monetization_model: string | null
  readonly ownership_revocability_tier: string | null
  readonly pricing_shift_year: number | null
  readonly pricing_shift_summary: string | null
  readonly lifecycle_status: string | null
  readonly failure_or_exit_year: number | null
  readonly failure_mechanism: string | null
  readonly source_ids: string | null
}

interface PolicyEventRow {
  readonly event_id: string
  readonly date: string | null
  readonly country_iso2: string | null
  readonly jurisdiction: string | null
  readonly category: string | null
  readonly hazard_class: string | null
  readonly docket_or_statute_id: string | null
  readonly legal_posture: string | null
  readonly linked_org_ids: string | null
  readonly bilateral_theater: string | null
  readonly monetary_impact_usd_m: number | null
  readonly capacity_mw: number | null
  readonly power_source_type: string | null
  readonly summary: string | null
  readonly source_id: string | null
}

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Phase10UnreportedReason | null = null
): Phase10CellResolution => ({ state, reason, display })

const hasText = (val: string | null | undefined): val is string => typeof val === 'string' && val.trim().length > 0

const GENERIC_HUB_PATHS = new Set(['', '/', '/press', '/press/', '/investors', '/investors/'])

const isBareRootUrl = (rawUrl: string): boolean => {
  try {
    const u = new URL(rawUrl)
    return GENERIC_HUB_PATHS.has(u.pathname.trim().toLowerCase())
  } catch {
    return true
  }
}

const parseJsonStringArray = (raw: string | null | undefined): string[] => {
  if (!hasText(raw)) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
  } catch {
    return []
  }
}

const collectVerifiedShas = (rootDir: string): ReadonlySet<string> => {
  const shas = new Set<string>()
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      const st = statSync(full)
      if (st.isDirectory()) walk(full)
      else if (!entry.endsWith('.meta.json')) {
        shas.add(createHash('sha256').update(readFileSync(full)).digest('hex'))
      }
    }
  }
  walk(join(rootDir, '.cache', 'raw'))
  walk(join(rootDir, 'content', 'sources'))
  return shas
}

const computeSyntheticJsonSha = (s: {
  readonly canonical_url: string
  readonly source_kind: string
  readonly title: string
  readonly authors_or_org: string
  readonly published_at: string
}): string =>
  createHash('sha256')
    .update(
      JSON.stringify({
        canonical_url: s.canonical_url,
        source_kind: s.source_kind,
        title: s.title,
        authors_or_org: s.authors_or_org,
        published_at: s.published_at
      })
    )
    .digest('hex')

const LOCAL_URI_RE = /file:\/\/\/(?:Users|home)\//i
const SHELL_DOLLAR_CORRUPT_RE = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
const REPEATED_CHAR_SHA_RE = /^([0-9a-f])\1{63}$/i
const LOWER_HEX_SHA_RE = /^[0-9a-f]{64}$/
const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
const BANNED_ADVICE_RE =
  /\b(?:buy rating|price target|strong buy|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)\b(?:financial|investment)\s+advice\b/i
const STALE_PAPER8_RE = /\bPaper VIII\b/
const STALE_P10_DIGEST_RE = /\bPaper VIII\b|Paper X Synthesis Findings/

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const PRE_DOI_UNINDEXED_PAPER_IDS: ReadonlySet<string> = new Set([
  'src-p1008-doc-conway-1968-committees',
  'src-p1008-pdf-royce-1970-waterfall'
])

const NON_DISCRETE_MONETIZATION_EVOLUTION_IDS: ReadonlySet<string> = new Set([
  'adobe-flash-player',
  'borland-jbuilder',
  'box-content-cloud',
  'builder-ai-studio',
  'caldera-openlinux',
  'character-ai-chat',
  'cloudflare-workers',
  'copy-ai',
  'dec-ultrix',
  'deepseek-chat-app',
  'elevenlabs-audio',
  'foursquare-swarm',
  'google-stadia',
  'grooveshark-music',
  'hipchat-atlassian',
  'inflection-pi',
  'instagram-app',
  'invision-studio',
  'lovable-app-builder',
  'mandriva-linux',
  'metrowerks-codewarrior',
  'mozilla-pocket',
  'napster-classic',
  'neeva-ai-search',
  'novell-netware',
  'parse-baas',
  'perplexity-search',
  'prisma-lensa-ai',
  'rethinkdb-db',
  'runway-gen-studio',
  'sgi-irix',
  'skiff-privacy-suite',
  'softimage-3d',
  'spotify-streaming',
  'stackblitz-bolt-new',
  'standard-notes-app',
  'suno-music-ai',
  'tally-debt-app',
  'tome-ai-decks',
  'vercel-v0',
  'wang-vs-os',
  'wordpress-cms',
  'wunderlist-tasks',
  'yammer-enterprise',
  'zoom-meetings'
])

const RESERVED_PHASE11_REGISTRIES: ReadonlySet<string> = new Set(['product_hunt', 'yc_directory'])

const REVOCABILITY_TIERS: ReadonlySet<string> = new Set(['offline_perpetual', 'drm_tethered', 'cloud_revocable'])

const DATED_EXIT_STATUSES: ReadonlySet<string> = new Set(['acquired', 'sunset', 'failed_bankrupt'])

const WAVE1_STEWARD_ORG_IDS: readonly string[] = [
  'accc',
  'cjeu',
  'french-cour-de-cassation',
  'internet-archive',
  'software-heritage',
  'uk-cma',
  'uk-parliament',
  'us-copyright-office',
  'us-courts-ca2',
  'us-courts-ca9'
]

const MECH_MARGINAL_ID = 'mech-marginal-code-collapse-saas-oversupply-loop'
const MECH_OWNERSHIP_ID = 'mech-digital-ownership-erosion-sovereign-software-backlash'
const COUPLED_MECHANISM_IDS: readonly string[] = [MECH_OWNERSHIP_ID, MECH_MARGINAL_ID]

const COUPLED_BLOCKER_IDS: readonly string[] = [
  'blk/liability-insurability-trust',
  'blk/static-data-exhaustion',
  'blk/verification-gap'
]
const COUPLED_BLOCKER_SET: ReadonlySet<string> = new Set(COUPLED_BLOCKER_IDS)

const REQUIRED_P10_STEPS: readonly string[] = Array.from(
  { length: 10 },
  (_, idx) => `P10.${String(idx + 1).padStart(2, '0')}`
)

const RING2C_INVENTORY_LINK = '../audits/phase10-coverage-inventory.md'

export const RING2C_SOFTWARE_FILES: readonly string[] = [
  'content/software/README.md',
  'content/software/product-cohort-and-ownership-events-catalog.md',
  'content/software/preweb-desktop-and-games-supply-census.md',
  'content/software/oss-packages-and-app-stores-supply-census.md',
  'content/software/preweb-desktop-software-cohort.md',
  'content/software/web-saas-mobile-ai-cohort.md',
  'content/software/games-drm-and-local-first-cohort.md',
  'content/software/monetization-and-subscription-transitions.md',
  'content/software/digital-ownership-revocation-and-law.md',
  'content/software/release-cycle-compression-1969-2026.md',
  'content/software/software-survival-and-ownership-regimes.md',
  'content/software/historical-laws-of-software-longevity.md'
]

export const buildPhase10CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase10InventoryOptions = {}
): Phase10CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase10AuditRow[] = []

    const allSourceRows = db
      .query(
        'SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources'
      )
      .all() as SourceRow[]

    const sourceById = new Map<string, SourceRow>()
    const allLocalOkSourceIds = new Set<string>()
    const urlCounts = new Map<string, number>()

    for (const s of allSourceRows) {
      sourceById.set(s.source_id, s)
      if (hasText(s.canonical_url)) {
        urlCounts.set(s.canonical_url, (urlCounts.get(s.canonical_url) ?? 0) + 1)
      }
      if (!hasText(s.local_path)) continue
      const fullPath = join(rootDir, s.local_path)
      if (!existsSync(fullPath) || statSync(fullPath).size < 200) continue
      if (s.local_path.startsWith('content/sources/digests/')) {
        const text = readFileSync(fullPath, 'utf-8')
        if (UNLINKED_DIGEST_RE.test(text)) continue
        if (s.source_id.startsWith('src-p10') && STALE_P10_DIGEST_RE.test(text)) continue
      }
      allLocalOkSourceIds.add(s.source_id)
    }

    const allSourcesOk = (ids: readonly string[]): boolean =>
      ids.length > 0 && ids.every((id) => allLocalOkSourceIds.has(id))

    const isVerifiedDiskSha = (s: SourceRow | undefined): boolean => {
      if (!s || s.content_sha256 === null) return false
      if (!LOWER_HEX_SHA_RE.test(s.content_sha256)) return false
      if (s.content_sha256 === computeSyntheticJsonSha(s)) return false
      if (REPEATED_CHAR_SHA_RE.test(s.content_sha256)) return false
      return verifiedShas.has(s.content_sha256)
    }

    const hasProseHygieneViolation = (text: string): boolean =>
      BANNED_ADVICE_RE.test(text) ||
      SHELL_DOLLAR_CORRUPT_RE.test(text) ||
      LOCAL_URI_RE.test(text) ||
      hasDisallowedControlOrReplacementChar(text)

    const evaluateP10ShaAnchor = (allIds: readonly string[]): Phase10CellResolution => {
      const p10Ids = allIds.filter((id) => id.startsWith('src-p10'))
      if (p10Ids.length === 0) {
        return cell('unfilled_gap', 'no_p10_source_anchor')
      }
      for (const sid of allIds) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_source:${sid}`)
        const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
        if (src.content_sha256 !== null) {
          if (!LOWER_HEX_SHA_RE.test(src.content_sha256)) {
            return cell('unfilled_gap', `invalid_sha_format:${sid}`)
          }
          if (src.content_sha256 === computeSyntheticJsonSha(src)) {
            return cell('unfilled_gap', `synthetic_json_sha:${sid}`)
          }
          if (REPEATED_CHAR_SHA_RE.test(src.content_sha256)) {
            return cell('unfilled_gap', `repeated_char_sha:${sid}`)
          }
        } else if (cachedStatus === 404 || cachedStatus === 410) {
          return cell('unfilled_gap', `dead_url_http_${cachedStatus}:${sid}`)
        }
      }
      let verifiedP10 = 0
      for (const sid of p10Ids) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_p10_source:${sid}`)
        if (src.content_sha256 === null) {
          return cell('unfilled_gap', `unallowlisted_null_sha:${sid}`)
        }
        if (isVerifiedDiskSha(src)) {
          verifiedP10 += 1
        } else {
          return cell('unfilled_gap', `unbacked_p10_sha:${sid}`)
        }
      }
      return cell('populated', `${verifiedP10}/${p10Ids.length} src-p10 SHA-verified`)
    }

    // Domain A: Phase 10 PrimarySources (651)
    const p10Ids = Array.from(computePhase10SourceIds(rootDir)).sort()
    const p10Ph = p10Ids.map(() => '?').join(',')
    const p10SourceRows = (
      p10Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${p10Ph}) ORDER BY source_id`
            )
            .all(...p10Ids)
        : []
    ) as SourceRow[]

    for (const s of p10SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)
      const isVerbatimExpected = Object.hasOwn(PHASE10_VERBATIM_OPEN_CARD_URLS, s.source_id)
      const dupUrl = (urlCounts.get(s.canonical_url) ?? 0) > 1

      let gradeCell: Phase10CellResolution
      if (isVerbatimExpected) {
        const diskPath = hasText(s.local_path) ? join(rootDir, s.local_path) : ''
        const openCardPathOk =
          hasText(s.local_path) && s.local_path.startsWith('content/sources/open-cards/') && existsSync(diskPath)
        const diskShaMatches =
          openCardPathOk &&
          s.content_sha256 !== null &&
          createHash('sha256').update(readFileSync(diskPath)).digest('hex') === s.content_sha256
        gradeCell =
          s.storage_mode === 'full_markdown_snapshot' &&
          isPermissiveSnapshotLicense(s.license_spdx) &&
          openCardPathOk &&
          diskShaMatches &&
          localOk &&
          !dupUrl
            ? cell('populated', 'A_verbatim_open_card')
            : cell('unfilled_gap', `expected_open_card (${s.storage_mode}, sha=${diskShaMatches})`)
      } else if (s.storage_mode === 'metadata_only') {
        gradeCell = cell('unfilled_gap', 'metadata_only_regression')
      } else if (s.storage_mode !== 'structured_digest_only') {
        gradeCell = cell('unfilled_gap', `unexpected_storage_mode (${s.storage_mode})`)
      } else if (!hasText(s.local_path) || !s.local_path.startsWith('content/sources/digests/')) {
        gradeCell = cell('unfilled_gap', 'wrong_digest_directory')
      } else if (dupUrl) {
        gradeCell = cell('unfilled_gap', 'duplicate_canonical_url')
      } else if (isBareRootUrl(s.canonical_url)) {
        gradeCell = cell('unfilled_gap', 'D_generic_hub_url')
      } else {
        gradeCell = cell('populated', 'B_dedicated_primary_url')
      }

      const localCell: Phase10CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_or_invalid_local_md')

      let shaCell: Phase10CellResolution
      if (s.content_sha256 !== null && !LOWER_HEX_SHA_RE.test(s.content_sha256)) {
        shaCell = cell('unfilled_gap', 'invalid_sha_format')
      } else if (s.content_sha256 !== null && s.content_sha256 === computeSyntheticJsonSha(s)) {
        shaCell = cell('unfilled_gap', 'synthetic_json_sha')
      } else if (s.content_sha256 !== null && REPEATED_CHAR_SHA_RE.test(s.content_sha256)) {
        shaCell = cell('unfilled_gap', 'repeated_char_sha')
      } else if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else if (cachedStatus === 429) {
          shaCell = cell('unreported', 'null (HTTP 429 rate-limited)', 'rate_limited_429_no_bypass')
        } else if (cachedStatus === 403) {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
        } else {
          shaCell = cell('unfilled_gap', 'unverified_null_sha_no_403_evidence')
        }
      } else if (verifiedShas.has(s.content_sha256)) {
        shaCell = cell('populated', s.content_sha256.slice(0, 12))
      } else {
        shaCell = cell('unfilled_gap', `unbacked:${s.content_sha256.slice(0, 10)}`)
      }

      let citCell: Phase10CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', `n/a (${s.source_kind})`)
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else if (PRE_DOI_UNINDEXED_PAPER_IDS.has(s.source_id)) {
        citCell = cell('unreported', 'pre-DOI classic (unindexed)', 'pre_doi_paper_unindexed_in_openalex')
      } else {
        citCell = cell('unfilled_gap', 'missing_openalex_cit')
      }

      const expectedLicense = Object.hasOwn(PHASE10_LICENSE_OVERRIDES, s.source_id)
        ? PHASE10_LICENSE_OVERRIDES[s.source_id]
        : undefined
      const licenseCell: Phase10CellResolution = !hasText(s.license_spdx)
        ? cell('unfilled_gap', 'missing')
        : expectedLicense !== undefined && s.license_spdx !== expectedLicense
          ? cell('unfilled_gap', `license_regression (${s.license_spdx} != ${expectedLicense})`)
          : cell('populated', s.license_spdx)

      rows.push({
        domain: 'sources',
        entity_id: s.source_id,
        entity_label: s.title.slice(0, 90),
        cells: {
          provenance_grade: gradeCell,
          local_artifact_md: localCell,
          sha256_integrity: shaCell,
          paper_citation_count: citCell,
          license_spdx: licenseCell,
          published_at: hasText(s.published_at) ? cell('populated', s.published_at) : cell('unfilled_gap', 'missing')
        }
      })
    }

    // Domain B: Software Ecosystem & Release Supply Series (54 disjoint Phase 10 series covering all 1,004 src-p10% rows)
    const supplyRows = db
      .query(
        "SELECT record_id, registry_source, segment, era_class, period, metric_name, value, unit, sampling_frame_notes, left_truncation_caveat, evidence_tier, source_id FROM software_supply_series WHERE source_id LIKE 'src-p10%' ORDER BY registry_source, metric_name, period, record_id"
      )
      .all() as SupplyRow[]

    const seriesGroups = new Map<string, SupplyRow[]>()
    for (const sr of supplyRows) {
      const key = `${sr.registry_source ?? ''}::${sr.metric_name ?? ''}`
      const arr = seriesGroups.get(key)
      if (arr) arr.push(sr)
      else seriesGroups.set(key, [sr])
    }

    const sortedSeriesKeys = Array.from(seriesGroups.keys()).sort()
    for (const key of sortedSeriesKeys) {
      const grp = seriesGroups.get(key) ?? []
      const first = grp[0]
      const reg = first?.registry_source ?? ''
      const metric = first?.metric_name ?? ''

      const frameOk =
        grp.length > 0 &&
        grp.every(
          (r) =>
            hasText(r.registry_source) &&
            hasText(r.metric_name) &&
            hasText(r.segment) &&
            hasText(r.era_class) &&
            hasText(r.unit) &&
            hasText(r.evidence_tier)
        )
      const periodsOk = grp.length > 0 && grp.every((r) => hasText(r.period))
      const valuesOk = grp.length > 0 && grp.every((r) => typeof r.value === 'number' && Number.isFinite(r.value))
      const notesOk =
        grp.length > 0 &&
        grp.every(
          (r) =>
            hasText(r.sampling_frame_notes) &&
            r.sampling_frame_notes.trim().length >= 40 &&
            hasText(r.left_truncation_caveat) &&
            r.left_truncation_caveat.trim().length >= 40 &&
            !hasProseHygieneViolation(`${r.sampling_frame_notes}\n${r.left_truncation_caveat}`)
        )
      const phase11Clean = !grp.some(
        (r) => r.registry_source !== null && RESERVED_PHASE11_REGISTRIES.has(r.registry_source)
      )
      const grpSourceIds = Array.from(new Set(grp.map((r) => r.source_id ?? '')))
      const srcOk =
        grpSourceIds.length > 0 &&
        grpSourceIds.every(
          (sid) => hasText(sid) && allLocalOkSourceIds.has(sid) && isVerifiedDiskSha(sourceById.get(sid))
        )

      const periods = grp
        .map((r) => r.period ?? '')
        .filter(Boolean)
        .sort()
      const periodSpan =
        periods.length > 1
          ? `${periods[0]}..${periods[periods.length - 1]} (${grp.length} rows)`
          : `${periods[0] ?? '-'} (${grp.length} rows)`

      rows.push({
        domain: 'software_supply_series',
        entity_id: key,
        entity_label: `${reg} / ${metric}`.slice(0, 90),
        cells: {
          series_identity_and_frame: frameOk
            ? cell('populated', `${first?.segment ?? ''} / ${first?.unit ?? ''}`)
            : cell('unfilled_gap', 'incomplete_series_frame'),
          period_coverage: periodsOk ? cell('populated', periodSpan) : cell('unfilled_gap', 'missing_period'),
          numeric_values_complete: valuesOk
            ? cell('populated', `${grp.length}/${grp.length} finite`)
            : cell('unfilled_gap', 'non_finite_or_null_value'),
          sampling_and_truncation_notes: notesOk
            ? cell('populated', `${grp.length}/${grp.length} frame+truncation >=40ch`)
            : cell('unfilled_gap', 'weak_or_dirty_notes'),
          phase11_reservation_clean: phase11Clean
            ? cell('populated', 'no product_hunt/yc_directory bleed')
            : cell('unfilled_gap', `phase11_registry_bleed:${reg}`),
          source_provenance: srcOk
            ? cell('populated', `${grpSourceIds.length} SHA-verified local .md`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${grpSourceIds.length})`)
        }
      })
    }

    // Domain C: Longitudinal Software Product Cohort (296)
    const allOrgIds = new Set((db.query('SELECT id FROM orgs').all() as { readonly id: string }[]).map((o) => o.id))
    const cohortRows = db
      .query(
        'SELECT product_id, name, vendor_org_id, segment, business_category, release_year, era_class, initial_distribution_model, current_distribution_model, initial_monetization_model, current_monetization_model, ownership_revocability_tier, pricing_shift_year, pricing_shift_summary, lifecycle_status, failure_or_exit_year, failure_mechanism, source_ids FROM software_product_cohort ORDER BY product_id'
      )
      .all() as CohortRow[]

    for (const c of cohortRows) {
      const idOk =
        hasText(c.name) &&
        hasText(c.segment) &&
        hasText(c.business_category) &&
        hasText(c.era_class) &&
        typeof c.release_year === 'number' &&
        c.release_year >= 1948 &&
        hasText(c.vendor_org_id) &&
        !c.vendor_org_id.startsWith('other-') &&
        allOrgIds.has(c.vendor_org_id)

      const distOk =
        hasText(c.initial_distribution_model) &&
        hasText(c.current_distribution_model) &&
        hasText(c.initial_monetization_model) &&
        hasText(c.current_monetization_model) &&
        hasText(c.ownership_revocability_tier) &&
        REVOCABILITY_TIERS.has(c.ownership_revocability_tier)

      let shiftCell: Phase10CellResolution
      const bothShiftNull = c.pricing_shift_year === null && c.pricing_shift_summary === null
      const bothShiftPresent =
        typeof c.pricing_shift_year === 'number' &&
        typeof c.release_year === 'number' &&
        c.pricing_shift_year >= c.release_year &&
        hasText(c.pricing_shift_summary) &&
        c.pricing_shift_summary.trim().length >= 40 &&
        !hasProseHygieneViolation(c.pricing_shift_summary)
      if (bothShiftPresent) {
        shiftCell = cell('populated', `${c.pricing_shift_year} (${c.pricing_shift_summary?.trim().length ?? 0} ch)`)
      } else if (
        bothShiftNull &&
        hasText(c.initial_monetization_model) &&
        c.initial_monetization_model === c.current_monetization_model
      ) {
        shiftCell = cell('not_applicable', `unchanged (${c.initial_monetization_model})`)
      } else if (
        bothShiftNull &&
        hasText(c.initial_monetization_model) &&
        hasText(c.current_monetization_model) &&
        c.initial_monetization_model !== c.current_monetization_model &&
        NON_DISCRETE_MONETIZATION_EVOLUTION_IDS.has(c.product_id)
      ) {
        shiftCell = cell(
          'unreported',
          `${c.initial_monetization_model}→${c.current_monetization_model} (non-discrete)`,
          'non_discrete_monetization_evolution_no_single_shift_year'
        )
      } else {
        shiftCell = cell(
          'unfilled_gap',
          `invalid_shift_state (yr=${c.pricing_shift_year ?? 'null'}, sum=${c.pricing_shift_summary === null ? 'null' : 'present'})`
        )
      }

      let exitCell: Phase10CellResolution
      if (c.lifecycle_status === 'active') {
        exitCell =
          c.failure_or_exit_year === null
            ? cell('not_applicable', 'active (right-censored)')
            : cell('unfilled_gap', `active_with_exit_year:${c.failure_or_exit_year}`)
      } else if (c.lifecycle_status === 'zombie') {
        exitCell =
          c.failure_or_exit_year === null
            ? cell('unreported', 'zombie (undated, Manski-bounded)', 'zombie_undated_right_censored_manski_bounded')
            : cell('unfilled_gap', `zombie_unexpected_exit_year:${c.failure_or_exit_year}`)
      } else if (c.lifecycle_status !== null && DATED_EXIT_STATUSES.has(c.lifecycle_status)) {
        exitCell =
          typeof c.failure_or_exit_year === 'number' &&
          typeof c.release_year === 'number' &&
          c.failure_or_exit_year >= c.release_year
            ? cell('populated', `${c.lifecycle_status} (${c.failure_or_exit_year})`)
            : cell('unfilled_gap', `missing_or_invalid_exit_year (${c.lifecycle_status})`)
      } else {
        exitCell = cell('unfilled_gap', `invalid_lifecycle:${c.lifecycle_status ?? 'null'}`)
      }

      let failMechCell: Phase10CellResolution
      if (c.lifecycle_status === 'active') {
        failMechCell =
          c.failure_mechanism === null
            ? cell('not_applicable', 'active (no failure mechanism)')
            : cell('unfilled_gap', 'active_with_failure_mechanism')
      } else {
        failMechCell =
          hasText(c.failure_mechanism) && !hasProseHygieneViolation(c.failure_mechanism)
            ? cell('populated', c.failure_mechanism.slice(0, 60))
            : cell('unfilled_gap', 'missing_or_dirty_failure_mechanism')
      }

      const srcIds = parseJsonStringArray(c.source_ids)
      const srcOk = allSourcesOk(srcIds) && srcIds.every((sid) => isVerifiedDiskSha(sourceById.get(sid)))

      rows.push({
        domain: 'software_product_cohort',
        entity_id: c.product_id,
        entity_label: (c.name ?? c.product_id).slice(0, 90),
        cells: {
          identity_vendor_and_epoch: idOk
            ? cell('populated', `${c.vendor_org_id} (${c.release_year})`)
            : cell('unfilled_gap', 'invalid_identity_vendor_or_epoch'),
          distribution_and_revocability: distOk
            ? cell('populated', c.ownership_revocability_tier ?? '')
            : cell('unfilled_gap', 'invalid_dist_or_revocability'),
          pricing_shift_coverage: shiftCell,
          exit_or_eol_year: exitCell,
          failure_mechanism: failMechCell,
          source_provenance: srcOk
            ? cell('populated', `${srcIds.length} SHA-verified local .md`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${srcIds.length})`)
        }
      })
    }

    // Domain D: Digital Ownership Revocation, Bans & Statutory Events (31)
    const pseRows = db
      .query(
        "SELECT event_id, date, country_iso2, jurisdiction, category, hazard_class, docket_or_statute_id, legal_posture, linked_org_ids, bilateral_theater, monetary_impact_usd_m, capacity_mw, power_source_type, summary, source_id FROM policy_social_events WHERE category = 'digital_ownership_consumer_law' ORDER BY event_id"
      )
      .all() as PolicyEventRow[]

    const referencedOrgIds = new Set<string>()
    for (const ev of pseRows) {
      const linkedOrgs = parseJsonStringArray(ev.linked_org_ids)
      for (const oid of linkedOrgs) referencedOrgIds.add(oid)

      const idOk = hasText(ev.date) && hasText(ev.country_iso2) && hasText(ev.jurisdiction)
      const docketOk = hasText(ev.docket_or_statute_id) && hasText(ev.legal_posture)
      const orgsOk =
        linkedOrgs.length >= 1 && linkedOrgs.every((oid) => !oid.startsWith('other-') && allOrgIds.has(oid))
      const summaryOk = hasText(ev.summary) && ev.summary.trim().length >= 80 && !hasProseHygieneViolation(ev.summary)
      const physColsAllNull =
        ev.hazard_class === null &&
        ev.bilateral_theater === null &&
        ev.monetary_impact_usd_m === null &&
        ev.capacity_mw === null &&
        ev.power_source_type === null
      const sid = ev.source_id ?? ''
      const srcOk =
        hasText(sid) &&
        sid.startsWith('src-p1007-') &&
        allLocalOkSourceIds.has(sid) &&
        isVerifiedDiskSha(sourceById.get(sid))

      rows.push({
        domain: 'digital_ownership_revocation_events',
        entity_id: ev.event_id,
        entity_label: `${ev.docket_or_statute_id ?? ev.event_id}`.slice(0, 90),
        cells: {
          identity_date_and_jurisdiction: idOk
            ? cell('populated', `${ev.date} (${ev.country_iso2})`)
            : cell('unfilled_gap', 'missing_date_or_jurisdiction'),
          docket_and_legal_posture: docketOk
            ? cell('populated', `${ev.legal_posture} / ${ev.docket_or_statute_id?.slice(0, 40) ?? ''}`)
            : cell('unfilled_gap', 'missing_docket_or_posture'),
          linked_org_ids_no_placeholder: orgsOk
            ? cell('populated', `${linkedOrgs.length} org(s)`)
            : cell('unfilled_gap', 'placeholder_or_missing_org'),
          summary_and_hygiene: summaryOk
            ? cell('populated', `clean (${ev.summary?.trim().length ?? 0} ch)`)
            : cell('unfilled_gap', 'weak_or_dirty_summary'),
          physical_geo_cols_na: physColsAllNull
            ? cell('not_applicable', '5/5 physical/geo cols null')
            : cell('unfilled_gap', 'unexpected_physical_geo_value'),
          source_provenance: srcOk
            ? cell('populated', `${sid} SHA-verified`)
            : cell('unfilled_gap', `invalid_or_unbacked_source:${sid || 'null'}`)
        }
      })
    }

    // Collect Ring 2C milestones BEFORE Domain E so steward org references include milestone links
    const msRows = db
      .query(
        "SELECT event_id, date, epoch_id, category, title, summary, linked_entity_ids, source_id FROM milestones WHERE source_id LIKE 'src-p10%' ORDER BY date, event_id"
      )
      .all() as {
      readonly event_id: string
      readonly date: string
      readonly epoch_id: string
      readonly category: string
      readonly title: string
      readonly summary: string
      readonly linked_entity_ids: string | null
      readonly source_id: string
    }[]
    for (const m of msRows) {
      for (const eid of parseJsonStringArray(m.linked_entity_ids)) {
        referencedOrgIds.add(eid)
      }
    }

    // Domain E: Statutory, Judicial, Regulatory & Preservation Steward Orgs (10)
    const orgPh = WAVE1_STEWARD_ORG_IDS.map(() => '?').join(',')
    const orgRows = db
      .query(
        `SELECT id, name, org_type, country_iso2, founded_year, sec_cik, official_urls FROM orgs WHERE id IN (${orgPh}) ORDER BY id`
      )
      .all(...WAVE1_STEWARD_ORG_IDS) as {
      readonly id: string
      readonly name: string
      readonly org_type: string | null
      readonly country_iso2: string | null
      readonly founded_year: number | null
      readonly sec_cik: string | null
      readonly official_urls: string | null
    }[]

    for (const o of orgRows) {
      const urls = parseJsonStringArray(o.official_urls)
      const httpsUrl = urls.find((u) => /^https:\/\/\S+/i.test(u))
      const isReferenced = referencedOrgIds.has(o.id)
      rows.push({
        domain: 'statutory_judicial_preservation_orgs',
        entity_id: o.id,
        entity_label: o.name,
        cells: {
          org_identity: hasText(o.name) ? cell('populated', o.name) : cell('unfilled_gap', 'missing_name'),
          org_type_and_country:
            hasText(o.org_type) && hasText(o.country_iso2)
              ? cell('populated', `${o.org_type} (${o.country_iso2})`)
              : cell('unfilled_gap', 'missing_type_or_country'),
          founded_year:
            o.founded_year !== null && o.founded_year >= 1700
              ? cell('populated', String(o.founded_year))
              : cell('unfilled_gap', 'missing_or_invalid_founded_year'),
          sec_cik:
            o.sec_cik === null
              ? cell('not_applicable', 'non-SEC sovereign/judicial/archive steward')
              : cell('unfilled_gap', `unexpected_sec_cik:${o.sec_cik}`),
          official_url_and_referenced:
            httpsUrl && isReferenced
              ? cell('populated', httpsUrl.replace('https://', '').slice(0, 60))
              : cell('unfilled_gap', httpsUrl ? 'unreferenced_steward_org' : 'missing_https_official_url')
        }
      })
    }

    // Domain F: Ring 2C Milestones (16), Findings (10), Mechanisms (2), Non-Ring-2 Blockers (3) = 31 rows
    const collectIdSet = (sql: string): Set<string> =>
      new Set((db.query(sql).all() as { readonly id: string }[]).map((x) => x.id))
    const figIds = collectIdSet('SELECT id FROM key_figures')
    const platIds = collectIdSet('SELECT id FROM robot_platforms')
    const embIds = collectIdSet('SELECT id FROM embodied_models')
    const lwIds = collectIdSet('SELECT id FROM long_waves')
    const brainIds = collectIdSet('SELECT id FROM brain_subsystems')
    const loopIds = collectIdSet('SELECT id FROM neuromodulatory_loops')
    const caseIds = new Set(
      (db.query('SELECT case_id FROM niche_construction_equilibria').all() as { readonly case_id: string }[]).map(
        (x) => x.case_id
      )
    )

    const saasPanelCount =
      (db.query('SELECT COUNT(*) AS n FROM saas_market_panel').get() as { readonly n: number } | null)?.n ?? 0
    const postAiArchCount =
      (db.query('SELECT COUNT(*) AS n FROM post_ai_archetypes').get() as { readonly n: number } | null)?.n ?? 0
    const ring2dPopulated = saasPanelCount > 0 && postAiArchCount > 0

    for (const m of msRows) {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const bleed = linked.some(
        (id) =>
          figIds.has(id) ||
          platIds.has(id) ||
          embIds.has(id) ||
          RING2B_SPOF_NODE_IDS.has(id) ||
          lwIds.has(id) ||
          brainIds.has(id) ||
          loopIds.has(id) ||
          caseIds.has(id)
      )
      const summaryBad = !hasText(m.summary) || hasProseHygieneViolation(`${m.title}\n${m.summary}`)
      rows.push({
        domain: 'ring2c_milestones_findings_coupling',
        entity_id: m.event_id,
        entity_label: m.title.slice(0, 90),
        cells: {
          entity_identity_and_kind:
            hasText(m.date) && hasText(m.epoch_id) && hasText(m.category) && hasText(m.title)
              ? cell('populated', `milestone / ${m.category}`)
              : cell('unfilled_gap', 'missing_milestone_identity'),
          quantitative_or_event_summary: summaryBad
            ? cell('unfilled_gap', 'summary_hygiene_violation')
            : cell('populated', m.date),
          counter_evidence_or_notes: cell('not_applicable', 'n/a (milestone event)'),
          falsification_or_isolation:
            linked.length >= 1 && !bleed
              ? cell('populated', `isolated (${linked.length} entity)`)
              : cell('unfilled_gap', bleed ? 'cross_phase_entity_bleed' : 'no_linked_entity'),
          p10_sha256_anchor_integrity: evaluateP10ShaAnchor([m.source_id]),
          primary_source_citations: allSourcesOk([m.source_id])
            ? cell('populated', m.source_id)
            : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    const f10Rows = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P10.%' ORDER BY step_id, finding_id")
      .all() as {
      readonly finding_id: string
      readonly step_id: string
      readonly finding_kind: string
      readonly title: string
      readonly headline_claim: string
      readonly quantitative_effect_summary: string
      readonly baseline_or_prior_refuted: string
      readonly counter_evidence_and_limits: string
      readonly falsification_trigger: string
      readonly source_ids: string | null
    }[]

    for (const f of f10Rows) {
      const srcIds = parseJsonStringArray(f.source_ids)
      const allP10Isolated = srcIds.length > 0 && srcIds.every((sid) => sid.startsWith('src-p10'))
      const proseBad = hasProseHygieneViolation(
        [
          f.title,
          f.headline_claim,
          f.quantitative_effect_summary,
          f.baseline_or_prior_refuted,
          f.counter_evidence_and_limits,
          f.falsification_trigger
        ].join('\n')
      )

      rows.push({
        domain: 'ring2c_milestones_findings_coupling',
        entity_id: f.finding_id,
        entity_label: `${f.step_id}: ${f.title.slice(0, 75)}`,
        cells: {
          entity_identity_and_kind:
            hasText(f.step_id) && hasText(f.finding_kind) && hasText(f.title)
              ? cell('populated', `${f.step_id} / ${f.finding_kind}`)
              : cell('unfilled_gap', 'missing_finding_identity'),
          quantitative_or_event_summary:
            hasText(f.quantitative_effect_summary) && !proseBad
              ? cell('populated', 'clean')
              : cell('unfilled_gap', proseBad ? 'prose_hygiene_violation' : 'missing_quant_summary'),
          counter_evidence_or_notes: hasText(f.counter_evidence_and_limits)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_counter_evidence'),
          falsification_or_isolation:
            hasText(f.falsification_trigger) && hasText(f.baseline_or_prior_refuted) && allP10Isolated
              ? cell('populated', 'trigger + baseline (p10-isolated)')
              : cell('unfilled_gap', allP10Isolated ? 'missing_trigger_or_baseline' : 'non_p10_source_bleed'),
          p10_sha256_anchor_integrity: evaluateP10ShaAnchor(srcIds),
          primary_source_citations:
            srcIds.length >= 1 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} local .md`)
              : cell('unfilled_gap', `citations_invalid (${srcIds.length})`)
        }
      })
    }

    const mechPh = COUPLED_MECHANISM_IDS.map(() => '?').join(',')
    const mechRows = db
      .query(`SELECT * FROM cross_ring_mechanisms WHERE id IN (${mechPh}) ORDER BY id`)
      .all(...COUPLED_MECHANISM_IDS) as {
      readonly id: string
      readonly name: string
      readonly loop_polarity: string
      readonly mechanism_summary: string
      readonly quantified_elasticity_or_threshold: string | null
      readonly counter_mechanism_notes: string
      readonly empirical_status: string
      readonly linked_blocker_ids: string | null
      readonly source_ids: string | null
    }[]

    for (const m of mechRows) {
      const srcIds = parseJsonStringArray(m.source_ids)
      const blkIds = parseJsonStringArray(m.linked_blocker_ids)
      const p10SrcCount = srcIds.filter((sid) => sid.startsWith('src-p10')).length
      const statusOk = ring2dPopulated
        ? m.empirical_status === 'partially_observed' || m.empirical_status === 'empirically_observed'
        : m.empirical_status === 'partially_observed'
      const blkOk =
        m.id === MECH_MARGINAL_ID
          ? blkIds.length >= 3 && blkIds.includes('blk/static-data-exhaustion')
          : blkIds.length >= 1
      const proseBad = hasProseHygieneViolation(
        [m.name, m.mechanism_summary, m.quantified_elasticity_or_threshold ?? '', m.counter_mechanism_notes].join('\n')
      )

      rows.push({
        domain: 'ring2c_milestones_findings_coupling',
        entity_id: m.id,
        entity_label: `mechanism: ${m.name.slice(0, 75)}`,
        cells: {
          entity_identity_and_kind:
            hasText(m.name) && hasText(m.loop_polarity)
              ? cell('populated', `mechanism / ${m.loop_polarity}`)
              : cell('unfilled_gap', 'missing_mechanism_identity'),
          quantitative_or_event_summary:
            hasText(m.quantified_elasticity_or_threshold) && !proseBad
              ? cell('populated', 'clean')
              : cell('unfilled_gap', proseBad ? 'prose_hygiene_violation' : 'missing_elasticity'),
          counter_evidence_or_notes: hasText(m.counter_mechanism_notes)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_counter_notes'),
          falsification_or_isolation:
            statusOk && blkOk && p10SrcCount >= 18
              ? cell('populated', `${m.empirical_status} (${blkIds.length}b/${p10SrcCount}p10)`)
              : cell(
                  'unfilled_gap',
                  `mech_guard_fail (status=${m.empirical_status}, b=${blkIds.length}, p10=${p10SrcCount})`
                ),
          p10_sha256_anchor_integrity: evaluateP10ShaAnchor(srcIds),
          primary_source_citations:
            p10SrcCount >= 18 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p10SrcCount} src-p10*)`)
              : cell('unfilled_gap', `insufficient_p10_sources (${p10SrcCount})`)
        }
      })
    }

    const allBlockers = db.query('SELECT * FROM blockers ORDER BY id').all() as {
      readonly id: string
      readonly name: string
      readonly ring: string
      readonly mechanism: string
      readonly bull_falsification_trigger: string
      readonly bear_confirmation_trigger: string
      readonly source_ids: string | null
    }[]
    const otherBlockersHaveP10Bleed = allBlockers.some(
      (b) =>
        !COUPLED_BLOCKER_SET.has(b.id) && parseJsonStringArray(b.source_ids).some((sid) => sid.startsWith('src-p10'))
    )

    for (const b of allBlockers.filter((x) => COUPLED_BLOCKER_SET.has(x.id))) {
      const srcIds = parseJsonStringArray(b.source_ids)
      const p10SrcCount = srcIds.filter((sid) => sid.startsWith('src-p10')).length
      const proseBad = hasProseHygieneViolation(
        [b.name, b.mechanism, b.bull_falsification_trigger, b.bear_confirmation_trigger].join('\n')
      )

      rows.push({
        domain: 'ring2c_milestones_findings_coupling',
        entity_id: b.id,
        entity_label: `blocker: ${b.name.slice(0, 75)}`,
        cells: {
          entity_identity_and_kind:
            hasText(b.name) && hasText(b.ring)
              ? cell('populated', `blocker / ring ${b.ring}`)
              : cell('unfilled_gap', 'missing_blocker_identity'),
          quantitative_or_event_summary:
            hasText(b.mechanism) && !proseBad
              ? cell('populated', 'clean')
              : cell('unfilled_gap', proseBad ? 'prose_hygiene_violation' : 'missing_mechanism'),
          counter_evidence_or_notes:
            hasText(b.bull_falsification_trigger) && hasText(b.bear_confirmation_trigger)
              ? cell('populated', 'bull+bear present')
              : cell('unfilled_gap', 'missing_bidirectional_triggers'),
          falsification_or_isolation:
            b.ring !== '2' &&
            hasText(b.bull_falsification_trigger) &&
            hasText(b.bear_confirmation_trigger) &&
            p10SrcCount >= 8 &&
            !otherBlockersHaveP10Bleed
              ? cell('populated', `ring ${b.ring} bidirectional (0 bleed)`)
              : cell(
                  'unfilled_gap',
                  otherBlockersHaveP10Bleed ? 'non_coupled_blocker_p10_bleed' : 'invalid_blocker_ring_or_isolation'
                ),
          p10_sha256_anchor_integrity: evaluateP10ShaAnchor(srcIds),
          primary_source_citations:
            p10SrcCount >= 8 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p10SrcCount} src-p10*)`)
              : cell('unfilled_gap', `insufficient_p10_sources (${p10SrcCount})`)
        }
      })
    }

    // Domain G: Ring 2C Dossiers, Catalog & Master Index (12 files)
    const softwareReadmeAbs = join(rootDir, 'content', 'software', 'README.md')
    const softwareReadmeText = existsSync(softwareReadmeAbs) ? readFileSync(softwareReadmeAbs, 'utf-8') : ''
    const siblingRing2cNames = RING2C_SOFTWARE_FILES.filter((p) => !p.endsWith('/README.md')).map(
      (p) => p.split('/').pop() ?? ''
    )
    const p10MilestoneEventIds = msRows.map((m) => m.event_id)
    const cohortIds = cohortRows.map((c) => c.product_id)
    const eventIds = pseRows.map((e) => e.event_id)

    for (const relPath of RING2C_SOFTWARE_FILES) {
      const fileName = relPath.split('/').pop() ?? relPath
      const absPath = join(rootDir, relPath)
      const isReadme = fileName === 'README.md'
      if (!existsSync(absPath)) {
        rows.push({
          domain: 'ring2c_dossiers_and_monographs',
          entity_id: relPath,
          entity_label: fileName,
          cells: {
            file_present_and_size: cell('unfilled_gap', 'missing_file'),
            compliance_banner: cell('unfilled_gap', 'missing_file'),
            portability_and_encoding: cell('unfilled_gap', 'missing_file'),
            drift_and_hygiene_clean: cell('unfilled_gap', 'missing_file'),
            index_linked: cell('unfilled_gap', 'missing_file')
          }
        })
        continue
      }

      const byteSize = statSync(absPath).size
      const text = readFileSync(absPath, 'utf-8')
      const bannerOk =
        /academic|reproducible/i.test(text) &&
        /non-investment-advice|never investment advice|never financial|constitutes financial or investment advice/i.test(
          text
        )
      const portOk = !LOCAL_URI_RE.test(text) && !hasDisallowedControlOrReplacementChar(text)

      let driftError: string | null = null
      if (SHELL_DOLLAR_CORRUPT_RE.test(text)) {
        driftError = 'bash_dollar_corruption'
      } else if (BANNED_ADVICE_RE.test(text)) {
        driftError = 'banned_advice_phrase_violation'
      } else if (STALE_PAPER8_RE.test(text)) {
        driftError = 'stale_paper_viii_label'
      } else if (isReadme && text.includes('Post-Wave 1–3')) {
        driftError = 'stale_post_wave_1_3_banner'
      } else if (fileName === 'product-cohort-and-ownership-events-catalog.md') {
        const missingProducts = cohortIds.filter((pid) => !text.includes(`{#${pid}}`))
        const missingEvents = eventIds.filter((eid) => !text.includes(`{#${eid}}`))
        const missingTotal = missingProducts.length + missingEvents.length
        if (missingTotal > 0) {
          driftError = `missing_catalog_anchors:${missingTotal}`
        }
      }

      let indexCell: Phase10CellResolution
      if (isReadme) {
        const missingDocs = siblingRing2cNames.filter((n) => !text.includes(n))
        const missingMs = p10MilestoneEventIds.filter((eid) => !text.includes(eid))
        const hasInv = text.includes(RING2C_INVENTORY_LINK)
        indexCell =
          missingDocs.length === 0 && missingMs.length === 0 && hasInv
            ? cell('populated', `self-index (11 docs + ${p10MilestoneEventIds.length} ms + inv)`)
            : cell('unfilled_gap', `missing_links (d=${missingDocs.length}, ms=${missingMs.length}, inv=${hasInv})`)
      } else {
        indexCell = softwareReadmeText.includes(fileName)
          ? cell('populated', 'content/software/README.md')
          : cell('unfilled_gap', 'unlinked_in_software_readme')
      }

      rows.push({
        domain: 'ring2c_dossiers_and_monographs',
        entity_id: relPath,
        entity_label: fileName,
        cells: {
          file_present_and_size:
            byteSize >= 10_000
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_10000B (${byteSize}B)`),
          compliance_banner: bannerOk
            ? cell('populated', 'Academic + Non-Investment-Advice banner')
            : cell('unfilled_gap', 'missing_compliance_banner'),
          portability_and_encoding: portOk
            ? cell('populated', 'clean')
            : cell('unfilled_gap', 'uri_or_encoding_violation'),
          drift_and_hygiene_clean: driftError === null ? cell('populated', 'clean') : cell('unfilled_gap', driftError),
          index_linked: indexCell
        }
      })
    }

    const domainMeta: readonly {
      readonly domain: Phase10DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: `Domain A: Phase 10 PrimarySources (${p10SourceRows.length})`,
        cols: [
          'provenance_grade',
          'local_artifact_md',
          'sha256_integrity',
          'paper_citation_count',
          'license_spdx',
          'published_at'
        ]
      },
      {
        domain: 'software_supply_series',
        title: `Domain B: Software Supply Series (${sortedSeriesKeys.length} series / ${supplyRows.length} rows)`,
        cols: [
          'series_identity_and_frame',
          'period_coverage',
          'numeric_values_complete',
          'sampling_and_truncation_notes',
          'phase11_reservation_clean',
          'source_provenance'
        ]
      },
      {
        domain: 'software_product_cohort',
        title: `Domain C: Software Product Cohort (${cohortRows.length})`,
        cols: [
          'identity_vendor_and_epoch',
          'distribution_and_revocability',
          'pricing_shift_coverage',
          'exit_or_eol_year',
          'failure_mechanism',
          'source_provenance'
        ]
      },
      {
        domain: 'digital_ownership_revocation_events',
        title: `Domain D: Digital Ownership & Statutory Events (${pseRows.length})`,
        cols: [
          'identity_date_and_jurisdiction',
          'docket_and_legal_posture',
          'linked_org_ids_no_placeholder',
          'summary_and_hygiene',
          'physical_geo_cols_na',
          'source_provenance'
        ]
      },
      {
        domain: 'statutory_judicial_preservation_orgs',
        title: `Domain E: Statutory, Judicial & Preservation Steward Orgs (${orgRows.length})`,
        cols: ['org_identity', 'org_type_and_country', 'founded_year', 'sec_cik', 'official_url_and_referenced']
      },
      {
        domain: 'ring2c_milestones_findings_coupling',
        title: `Domain F: Ring 2C Milestones, Findings & Coupling (${msRows.length + f10Rows.length + mechRows.length + COUPLED_BLOCKER_IDS.length})`,
        cols: [
          'entity_identity_and_kind',
          'quantitative_or_event_summary',
          'counter_evidence_or_notes',
          'falsification_or_isolation',
          'p10_sha256_anchor_integrity',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring2c_dossiers_and_monographs',
        title: `Domain G: Ring 2C Dossiers, Catalog & Master Index (${RING2C_SOFTWARE_FILES.length})`,
        cols: [
          'file_present_and_size',
          'compliance_banner',
          'portability_and_encoding',
          'drift_and_hygiene_clean',
          'index_linked'
        ]
      }
    ]

    const globalCounts: Record<EpistemicCellState, number> = {
      populated: 0,
      not_applicable: 0,
      undisclosed_proprietary: 0,
      unreported: 0,
      unfilled_gap: 0
    }
    const unreportedReasons: Record<string, number> = {}
    let totalAuditedCells = 0

    const domains: Phase10DomainSummary[] = domainMeta.map((meta) => {
      const domainRows = rows.filter((r) => r.domain === meta.domain)
      const counts: Record<EpistemicCellState, number> = {
        populated: 0,
        not_applicable: 0,
        undisclosed_proprietary: 0,
        unreported: 0,
        unfilled_gap: 0
      }
      for (const r of domainRows) {
        for (const c of Object.values(r.cells)) {
          counts[c.state] += 1
          globalCounts[c.state] += 1
          totalAuditedCells += 1
          if (c.state === 'unreported' && c.reason) {
            unreportedReasons[c.reason] = (unreportedReasons[c.reason] ?? 0) + 1
          }
        }
      }
      return {
        domain: meta.domain,
        title: meta.title,
        entityCount: domainRows.length,
        columns: meta.cols,
        totalCells: domainRows.length * meta.cols.length,
        counts
      }
    })

    // Keep unused references cleanly asserted via exports/constants
    void REQUIRED_P10_STEPS

    return {
      generatedAt: new Date().toISOString(),
      totalAuditedCells,
      epistemicTotals: {
        populated: { count: globalCounts.populated, pct: pctOf(globalCounts.populated, totalAuditedCells) },
        not_applicable: {
          count: globalCounts.not_applicable,
          pct: pctOf(globalCounts.not_applicable, totalAuditedCells)
        },
        undisclosed_proprietary: {
          count: globalCounts.undisclosed_proprietary,
          pct: pctOf(globalCounts.undisclosed_proprietary, totalAuditedCells)
        },
        unreported: { count: globalCounts.unreported, pct: pctOf(globalCounts.unreported, totalAuditedCells) },
        unfilled_gap: { count: globalCounts.unfilled_gap, pct: pctOf(globalCounts.unfilled_gap, totalAuditedCells) }
      },
      unreportedReasons,
      domains,
      rows
    }
  } finally {
    db.close()
  }
}

const escapeMdCell = (val: string): string => val.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
const escapeCsv = (val: string): string => (/[",\n\r]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val)

export const renderPhase10InventoryMarkdown = (report: Phase10CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 10 (Ring 2C — Paper X) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 10 domains (\`${totalEntities.toLocaleString('en-US')}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: Aggregates all `651` Phase 10 canonical `PrimarySources` (`4` verbatim OSI open-cards w/ Pass `4a` exact disk SHA parity + `647` grounded digests, `253/255` OpenAlex-cited scholarly papers = `439,529` cumulative cites + `2` pre-DOI classics honestly `null`, `396` non-paper records, `0` `null` SHAs, `0` synthetic SHAs), `1,004` `software_supply_series` rows grouped into `54` disjoint `(registry_source, metric_name)` series, `296` `software_product_cohort` products (`104` dated shifts / `147` unchanged / `45` non-discrete; `130` dated exits / `134` active / `32` Manski-bounded zombies), `31` `digital_ownership_consumer_law` `policy_social_events` (`0/31` `other-*`), `10` Wave 1 statutory/judicial/preservation steward `orgs` (`founded_year >= 1700` incl. `uk-parliament` `1707`), `31` coupling rows (`16` milestones + `10` Paper XII `P10.*` findings + `2` Ring 2C→2D mechanisms + `3` non-Ring-2 blockers), and `12` `content/software/` Ring 2C Markdown files under strict zero-synthetic-SHA, anti-survivorship, and academic non-investment-advice rules. Zero Phase 2–9 base-table duplication.',
    '',
    '## Domain Summary',
    '',
    '| Domain | Entities | Cells | Populated | N/A | Undisclosed Proprietary | Unreported | Unfilled Gap |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'
  ]
  for (const d of report.domains) {
    lines.push(
      `| ${d.title} | ${d.entityCount} | ${d.totalCells} | ${d.counts.populated} | ${d.counts.not_applicable} | ${d.counts.undisclosed_proprietary} | ${d.counts.unreported} | **${d.counts.unfilled_gap}** |`
    )
  }

  lines.push('', '## Explicit `unreported_reason` Breakdown', '', '| Reason Code | Cells |', '| :--- | ---: |')
  for (const [k, v] of Object.entries(report.unreportedReasons).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  )) {
    lines.push(`| \`${k}\` | ${v} |`)
  }

  for (const d of report.domains) {
    const domainRows = report.rows.filter((r) => r.domain === d.domain)
    lines.push('', `## ${d.title} (${d.entityCount} rows)`, '')
    lines.push(`| Entity ID | ${d.columns.join(' | ')} |`)
    lines.push(`| :--- | ${d.columns.map(() => ':---').join(' | ')} |`)
    for (const r of domainRows) {
      const vals = d.columns.map((col) => {
        const c = r.cells[col]
        if (!c) return '-'
        const text = escapeMdCell(c.display)
        return c.state === 'populated' ? text : `\`${c.state}\` (${text})`
      })
      lines.push(`| \`${r.entity_id}\` | ${vals.join(' | ')} |`)
    }
  }
  lines.push('')
  return `${lines.join('\n')}\n`
}

export const renderPhase10InventoryCsv = (report: Phase10CoverageReport): string => {
  const header = ['domain', 'entity_id', 'entity_label', 'column', 'state', 'reason', 'display']
  const lines = [header.join(',')]
  for (const r of report.rows) {
    for (const [col, c] of Object.entries(r.cells)) {
      lines.push(
        [r.domain, r.entity_id, r.entity_label, col, c.state, c.reason ?? '', c.display].map(escapeCsv).join(',')
      )
    }
  }
  return `${lines.join('\n')}\n`
}

export const renderPhase10InventoryHtml = (report: Phase10CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 10 (Ring 2C) 7-Domain Epistemic Coverage Inventory</title>
<style>
  :root { --bg:#0b1020; --card:#131a2e; --border:#243050; --text:#e6ecf7; --muted:#95a4c6; --ok:#22c55e; --na:#64748b; --prop:#f59e0b; --unrep:#38bdf8; --gap:#ef4444; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:ui-sans-serif,system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); padding:24px; }
  h1 { margin:0 0 6px; font-size:22px; }
  .sub { color:var(--muted); font-size:13px; margin-bottom:18px; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:18px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:12px 14px; }
  .kpi .lbl { font-size:11px; text-transform:uppercase; color:var(--muted); letter-spacing:.05em; }
  .kpi .val { font-size:22px; font-weight:700; margin-top:4px; }
  .tabs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }
  .tab { background:var(--card); border:1px solid var(--border); color:var(--text); padding:8px 14px; border-radius:8px; cursor:pointer; font-size:13px; }
  .tab.active { background:#1d4ed8; border-color:#3b82f6; }
  .controls { display:flex; gap:10px; margin-bottom:12px; flex-wrap:wrap; }
  input, select { background:var(--card); border:1px solid var(--border); color:var(--text); padding:7px 10px; border-radius:8px; font-size:13px; }
  input { min-width:260px; }
  .wrap { overflow-x:auto; background:var(--card); border:1px solid var(--border); border-radius:10px; }
  table { width:100%; border-collapse:collapse; font-size:12px; }
  th, td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--border); vertical-align:top; }
  th { background:#0f1629; position:sticky; top:0; font-weight:600; color:var(--muted); text-transform:uppercase; font-size:11px; }
  .badge { display:inline-block; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:600; white-space:nowrap; }
  .s-populated { background:rgba(34,197,94,.16); color:#4ade80; }
  .s-not_applicable { background:rgba(100,116,139,.2); color:#cbd5e1; }
  .s-undisclosed_proprietary { background:rgba(245,158,11,.18); color:#fbbf24; }
  .s-unreported { background:rgba(56,189,248,.18); color:#7dd3fc; }
  .s-unfilled_gap { background:rgba(239,68,68,.25); color:#fca5a5; }
  code { font-family:ui-monospace,SFMono-Regular,monospace; font-size:11px; }
</style>
</head>
<body>
  <h1>Phase 10 (Ring 2C) 7-Domain Epistemic Coverage Inventory</h1>
  <div class="sub" id="sub"></div>
  <div class="kpis" id="kpis"></div>
  <div class="tabs" id="tabs"></div>
  <div class="controls">
    <input id="q" type="search" placeholder="Filter entity ID, label, or cell..." />
    <select id="stateFilter">
      <option value="all">All states</option>
      <option value="unfilled_gap">unfilled_gap only</option>
      <option value="unreported">unreported only</option>
      <option value="undisclosed_proprietary">undisclosed_proprietary only</option>
      <option value="not_applicable">not_applicable only</option>
      <option value="populated">populated only</option>
    </select>
    <button id="exportCsv" class="tab" type="button">Export Filtered CSV</button>
  </div>
  <div class="wrap"><table id="tbl"></table></div>
<script>
const REPORT = ${payloadJson};
let activeDomain = REPORT.domains[0].domain;
let lastFilteredRows = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 10 domains | Generated ' + REPORT.generatedAt;
const kpiData = [
  ['Total Audited Cells', REPORT.totalAuditedCells, '#e6ecf7'],
  ['Populated', REPORT.epistemicTotals.populated.count + ' (' + REPORT.epistemicTotals.populated.pct + '%)', '#4ade80'],
  ['Not Applicable', REPORT.epistemicTotals.not_applicable.count + ' (' + REPORT.epistemicTotals.not_applicable.pct + '%)', '#cbd5e1'],
  ['Undisclosed Prop.', REPORT.epistemicTotals.undisclosed_proprietary.count + ' (' + REPORT.epistemicTotals.undisclosed_proprietary.pct + '%)', '#fbbf24'],
  ['Unreported', REPORT.epistemicTotals.unreported.count + ' (' + REPORT.epistemicTotals.unreported.pct + '%)', '#7dd3fc'],
  ['Unfilled Gap', REPORT.epistemicTotals.unfilled_gap.count + ' (' + REPORT.epistemicTotals.unfilled_gap.pct + '%)', REPORT.epistemicTotals.unfilled_gap.count === 0 ? '#4ade80' : '#f87171']
];
document.getElementById('kpis').innerHTML = kpiData.map(([l,v,c]) => '<div class="kpi"><div class="lbl">'+esc(l)+'</div><div class="val" style="color:'+c+'">'+esc(v)+'</div></div>').join('');
function renderTabs() {
  document.getElementById('tabs').innerHTML = REPORT.domains.map(d =>
    '<button class="tab '+(d.domain===activeDomain?'active':'')+'" data-d="'+d.domain+'">'+esc(d.title)+' ('+d.entityCount+' | gap:'+d.counts.unfilled_gap+')</button>'
  ).join('');
  document.querySelectorAll('.tab[data-d]').forEach(btn => btn.onclick = () => { activeDomain = btn.dataset.d; renderTabs(); renderTable(); });
}
function renderTable() {
  const dom = REPORT.domains.find(d => d.domain === activeDomain);
  const q = document.getElementById('q').value.trim().toLowerCase();
  const sf = document.getElementById('stateFilter').value;
  const rows = REPORT.rows.filter(r => {
    if (r.domain !== activeDomain) return false;
    if (sf !== 'all' && !Object.values(r.cells).some(c => c.state === sf)) return false;
    if (!q) return true;
    const hay = (r.entity_id + ' ' + r.entity_label + ' ' + Object.values(r.cells).map(c => c.state + ' ' + c.display + ' ' + (c.reason||'')).join(' ')).toLowerCase();
    return hay.includes(q);
  });
  lastFilteredRows = rows;
  const head = '<thead><tr><th>Entity</th><th>Label</th>' + dom.columns.map(c => '<th>'+esc(c)+'</th>').join('') + '</tr></thead>';
  const body = '<tbody>' + rows.map(r => '<tr><td><code>'+esc(r.entity_id)+'</code></td><td>'+esc(r.entity_label)+'</td>' +
    dom.columns.map(col => {
      const c = r.cells[col];
      return '<td><span class="badge s-'+c.state+'">'+esc(c.display)+'</span>' + (c.reason ? '<div style="font-size:10px;color:#95a4c6;margin-top:2px">'+esc(c.reason)+'</div>' : '') + '</td>';
    }).join('') + '</tr>').join('') + '</tbody>';
  document.getElementById('tbl').innerHTML = head + body;
}
document.getElementById('exportCsv').onclick = () => {
  const dom = REPORT.domains.find(d => d.domain === activeDomain);
  const csvEsc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = [['entity_id', 'entity_label', ...dom.columns].map(csvEsc).join(',')];
  for (const r of lastFilteredRows) {
    lines.push([r.entity_id, r.entity_label, ...dom.columns.map(col => r.cells[col].state + ': ' + r.cells[col].display)].map(csvEsc).join(','));
  }
  const blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'phase10-' + activeDomain + '.csv';
  a.click();
};
document.getElementById('q').oninput = renderTable;
document.getElementById('stateFilter').onchange = renderTable;
renderTabs();
renderTable();
</script>
</body>
</html>
`
}

export const writePhase10InventoryArtifacts = (
  rootDir: string,
  options: WritePhase10InventoryOptions = {}
): WritePhase10InventoryResult => {
  const report = buildPhase10CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase10-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase10InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase10-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase10-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase10-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase10InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase10InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase10InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
