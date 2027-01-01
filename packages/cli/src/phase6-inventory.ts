import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase6SourceIds,
  extractScholarlyLookupKey,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_SKIP_LIVE_FETCH_IDS,
  PHASE6_EXPLICIT_OPENALEX_LOOKUPS
} from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase6UnreportedReason =
  | 'video_media_oembed_only'
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'
  | 'wikipedia_encyclopedia_tagged_paper'
  | 'birth_year_undisclosed_public_record'
  | 'waf_blocked_403_companion_source'

export type Phase6DomainId =
  | 'sources'
  | 'key_figures'
  | 'figure_relationships'
  | 'figure_stance_shifts'
  | 'ring3b_milestones'
  | 'findings_and_mechanisms'
  | 'ring3b_dossiers_and_monographs'

export interface Phase6CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase6UnreportedReason | null
  readonly display: string
}

export interface Phase6AuditRow {
  readonly domain: Phase6DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase6CellResolution>>
}

export interface Phase6DomainSummary {
  readonly domain: Phase6DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase6CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase6DomainSummary[]
  readonly rows: readonly Phase6AuditRow[]
}

export interface Phase6InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase6InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase6InventoryResult {
  readonly report: Phase6CoverageReport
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

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Phase6UnreportedReason | null = null
): Phase6CellResolution => ({ state, reason, display })

const hasText = (val: string | null | undefined): val is string => typeof val === 'string' && val.trim().length > 0

const isBareRootUrl = (rawUrl: string): boolean => {
  try {
    const u = new URL(rawUrl)
    return u.pathname === '/' || u.pathname === '/press/' || u.pathname === '/investors/'
  } catch {
    return true
  }
}

const getHostname = (rawUrl: string): string => {
  try {
    return new URL(rawUrl).hostname.toLowerCase()
  } catch {
    return ''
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

const GOLDWATER_CLINICAL_RE =
  /\b(narcissistic personality disorder|bipolar disorder|borderline personality|antisocial personality|paranoid schizophrenia|major depressive disorder|psychopath|sociopath|autism spectrum diagnosis|mental illness)\b/i
const PII_EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
const PII_SSN_RE = /\b\d{3}-\d{2}-\d{4}\b/
const PII_PHONE_RE = /(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/
const LOCAL_URI_RE = /file:\/\/\/(?:Users|home)\//i
const SHELL_DOLLAR_CORRUPT_RE = /(?:^|[\s(])[+-]?\.\d+[BMKT]\b/
const REPEATED_CHAR_SHA_RE = /^([0-9a-f])\1{63}$/i
const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
const PHASE6_MILESTONE_SOURCE_PREFIX_RE = /^src-p6/

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const hasGoldwaterOrPiiHit = (text: string): string | null => {
  const clinHit = text.match(GOLDWATER_CLINICAL_RE)
  if (clinHit) return `clinical:${clinHit[0]}`
  const piiHit = text.match(PII_EMAIL_RE) ?? text.match(PII_SSN_RE) ?? text.match(PII_PHONE_RE)
  if (piiHit) return `pii:${piiHit[0]}`
  return null
}

const UNDISCLOSED_BIRTH_YEAR_IDS: ReadonlySet<string> = new Set([
  'bernt-bornich',
  'beth-barnes',
  'doug-ostrover',
  'ian-hogarth',
  'karol-hausman',
  'sergey-levine'
])

const EMPTY_AFFILIATED_ORGS_ALLOWED_IDS: ReadonlySet<string> = new Set(['peter-wennink', 'ren-zhengfei'])

const VERIFIED_PHASE6_WAF403_NULL_SHA_IDS: ReadonlySet<string> = new Set([
  'src-adept-update-blog-2024',
  'src-amkor-tsmc-arizona-packaging-2026',
  'src-ftc-6b-ai-inquiry-launch-2024',
  'src-ftc-6b-ai-partnerships-report-2025',
  'src-ftc-doj-ec-cma-joint-2024',
  'src-ftc-doj-reverse-acquihire-policy-2026',
  'src-p601-acm-turing-2024-press',
  'src-p601-turing-2018-bengio',
  'src-p601-turing-2018-hinton',
  'src-p601-turing-2018-lecun',
  'src-p603-commerce-raimondo'
])

export const buildPhase6CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase6InventoryOptions = {}
): Phase6CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase6AuditRow[] = []

    const allSourceRows = db
      .query(
        'SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources'
      )
      .all() as SourceRow[]

    const sourceById = new Map<string, SourceRow>()
    const allLocalOkSourceIds = new Set<string>()
    for (const s of allSourceRows) {
      sourceById.set(s.source_id, s)
      if (!hasText(s.local_path)) continue
      const fullPath = join(rootDir, s.local_path)
      if (!existsSync(fullPath) || statSync(fullPath).size < 200) continue
      if (s.local_path.startsWith('content/sources/digests/')) {
        const text = readFileSync(fullPath, 'utf-8')
        if (UNLINKED_DIGEST_RE.test(text)) continue
      }
      allLocalOkSourceIds.add(s.source_id)
    }

    const allSourcesOk = (ids: readonly string[]): boolean =>
      ids.length > 0 && ids.every((id) => allLocalOkSourceIds.has(id))

    const isVerifiedDiskSha = (s: SourceRow): boolean => {
      if (s.content_sha256 === null) return false
      if (s.content_sha256 === computeSyntheticJsonSha(s)) return false
      if (REPEATED_CHAR_SHA_RE.test(s.content_sha256)) return false
      if (verifiedShas.has(s.content_sha256)) return true
      return PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS.has(s.source_id) || MULTI_FILE_ADAPTER_SOURCE_IDS.has(s.source_id)
    }

    // Domain A: Phase 6 PrimarySources (326)
    const p6Ids = Array.from(computePhase6SourceIds(rootDir)).sort()
    const ph = p6Ids.map(() => '?').join(',')
    const p6SourceRows = (
      p6Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`
            )
            .all(...p6Ids)
        : []
    ) as SourceRow[]

    for (const s of p6SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)

      const gradeCell: Phase6CellResolution =
        s.storage_mode === 'full_markdown_snapshot' && localOk
          ? cell('populated', 'A_verbatim_open_card')
          : !isBareRootUrl(s.canonical_url)
            ? cell('populated', 'B_dedicated_primary_url')
            : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase6CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase6CellResolution
      if (s.content_sha256 !== null && s.content_sha256 === computeSyntheticJsonSha(s)) {
        shaCell = cell('unfilled_gap', 'synthetic_json_sha')
      } else if (s.content_sha256 !== null && REPEATED_CHAR_SHA_RE.test(s.content_sha256)) {
        shaCell = cell('unfilled_gap', 'repeated_char_sha')
      } else if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (PHASE4_SKIP_LIVE_FETCH_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (video oEmbed only)', 'video_media_oembed_only')
        } else if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else if (cachedStatus === 429) {
          shaCell = cell('unreported', 'null (HTTP 429 rate-limited)', 'rate_limited_429_no_bypass')
        } else if (cachedStatus === 403 || VERIFIED_PHASE6_WAF403_NULL_SHA_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
        } else {
          shaCell = cell('unfilled_gap', 'unverified_null_sha_no_403_evidence')
        }
      } else if (verifiedShas.has(s.content_sha256)) {
        shaCell = cell('populated', s.content_sha256.slice(0, 12))
      } else if (
        PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS.has(s.source_id) ||
        MULTI_FILE_ADAPTER_SOURCE_IDS.has(s.source_id)
      ) {
        shaCell = cell('populated', `${s.content_sha256.slice(0, 12)} (composite)`)
      } else {
        shaCell = cell('unfilled_gap', `unbacked:${s.content_sha256.slice(0, 10)}`)
      }

      let citCell: Phase6CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', 'n/a (non-paper)')
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else if (
        getHostname(s.canonical_url) === 'en.wikipedia.org' &&
        extractScholarlyLookupKey(s.canonical_url) === null &&
        !Object.hasOwn(PHASE6_EXPLICIT_OPENALEX_LOOKUPS, s.source_id)
      ) {
        citCell = cell(
          'unreported',
          'Wikipedia encyclopedic summary tagged paper',
          'wikipedia_encyclopedia_tagged_paper'
        )
      } else {
        citCell = cell('unfilled_gap', 'missing_openalex_cit')
      }

      rows.push({
        domain: 'sources',
        entity_id: s.source_id,
        entity_label: s.title.slice(0, 90),
        cells: {
          provenance_grade: gradeCell,
          local_artifact_md: localCell,
          sha256_integrity: shaCell,
          paper_citation_count: citCell,
          license_spdx: hasText(s.license_spdx) ? cell('populated', s.license_spdx) : cell('unfilled_gap', 'missing'),
          published_at: hasText(s.published_at) ? cell('populated', s.published_at) : cell('unfilled_gap', 'missing')
        }
      })
    }

    // Domain B: Ring 3B Key Figures (59)
    const figureRows = db.query('SELECT * FROM key_figures ORDER BY id').all() as {
      readonly id: string
      readonly full_name: string
      readonly birth_year: number | null
      readonly cohorts: string | null
      readonly primary_org_id: string | null
      readonly affiliated_org_ids: string | null
      readonly formative_background_summary: string | null
      readonly personal_growth_trajectory: string | null
      readonly decision_style_notes: string | null
      readonly governance_control_notes: string | null
      readonly key_tension_points: string | null
      readonly dossier_path: string | null
      readonly primary_source_ids: string | null
    }[]
    const figureIds = new Set(figureRows.map((f) => f.id))

    for (const f of figureRows) {
      const cohorts = parseJsonStringArray(f.cohorts)
      const affiliated = parseJsonStringArray(f.affiliated_org_ids)
      const tensions = parseJsonStringArray(f.key_tension_points)
      const srcIds = parseJsonStringArray(f.primary_source_ids)

      const identityOk =
        hasText(f.full_name) &&
        hasText(f.primary_org_id) &&
        f.primary_org_id !== 'other-industry' &&
        cohorts.length >= 1

      let birthCell: Phase6CellResolution
      if (f.birth_year !== null) {
        birthCell = cell('populated', String(f.birth_year))
      } else if (UNDISCLOSED_BIRTH_YEAR_IDS.has(f.id)) {
        birthCell = cell('unreported', 'null (undisclosed public record)', 'birth_year_undisclosed_public_record')
      } else {
        birthCell = cell('unfilled_gap', 'missing_birth_year')
      }

      let affilCell: Phase6CellResolution
      if (affiliated.length >= 1) {
        affilCell = cell('populated', `${affiliated.length} org(s)`)
      } else if (EMPTY_AFFILIATED_ORGS_ALLOWED_IDS.has(f.id)) {
        affilCell = cell('not_applicable', 'n/a (single-org tenure)')
      } else {
        affilCell = cell('unfilled_gap', 'missing_affiliated_orgs')
      }

      const bioFields = [
        f.formative_background_summary,
        f.personal_growth_trajectory,
        f.decision_style_notes,
        f.governance_control_notes
      ]
      const bioComplete = bioFields.every((val) => hasText(val))
      const bioText = bioFields.filter(hasText).join('\n')
      const bioHygieneHit = hasGoldwaterOrPiiHit(bioText)
      const bioCtrlHit = hasDisallowedControlOrReplacementChar(bioText)
      const bioCell: Phase6CellResolution = !bioComplete
        ? cell('unfilled_gap', 'missing_bio_fields')
        : bioHygieneHit !== null || bioCtrlHit
          ? cell('unfilled_gap', bioHygieneHit !== null ? 'goldwater_or_pii_violation' : 'control_char_violation')
          : cell('populated', '4/4 fields (Goldwater clean)')

      const expectedDossierRel = `content/people/figures/${f.id}.md`
      const dossierAbs = join(rootDir, expectedDossierRel)
      const dossierOk =
        f.dossier_path === expectedDossierRel && existsSync(dossierAbs) && statSync(dossierAbs).size >= 800
      const tensionCell: Phase6CellResolution =
        tensions.length >= 1 && dossierOk
          ? cell('populated', `${tensions.length} tension(s), ${statSync(dossierAbs).size.toLocaleString('en-US')} B`)
          : tensions.length < 1
            ? cell('unfilled_gap', 'missing_tension_points')
            : cell('unfilled_gap', 'missing_or_short_dossier')

      rows.push({
        domain: 'key_figures',
        entity_id: f.id,
        entity_label: f.full_name,
        cells: {
          identity_and_cohorts: identityOk
            ? cell('populated', `${f.primary_org_id} (${cohorts.length} cohort${cohorts.length === 1 ? '' : 's'})`)
            : cell('unfilled_gap', 'invalid_identity_or_placeholder_org'),
          birth_year_record: birthCell,
          org_affiliations: affilCell,
          biography_and_governance: bioCell,
          tension_points_and_dossier: tensionCell,
          primary_source_citations:
            srcIds.length >= 2 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} local .md`)
              : cell('unfilled_gap', `citations_invalid (${srcIds.length})`)
        }
      })
    }

    // Domain C: Interpersonal & Capital Relationships (117)
    const relRows = db.query('SELECT * FROM figure_relationships ORDER BY edge_id').all() as {
      readonly edge_id: string
      readonly source_figure_id: string
      readonly target_figure_id: string
      readonly relation_type: string
      readonly start_year: number | null
      readonly end_year: number | null
      readonly tension_or_alliance: string
      readonly summary: string
      readonly source_id: string
    }[]

    for (const r of relRows) {
      const endpointsOk =
        r.source_figure_id !== r.target_figure_id &&
        figureIds.has(r.source_figure_id) &&
        figureIds.has(r.target_figure_id)

      const endYearCell: Phase6CellResolution =
        r.end_year !== null
          ? cell('populated', String(r.end_year))
          : r.start_year !== null
            ? cell('not_applicable', 'ongoing')
            : cell('unfilled_gap', 'missing_start_and_end_year')

      const summaryHygieneHit = hasText(r.summary) ? hasGoldwaterOrPiiHit(r.summary) : null
      const summaryCtrlHit = hasText(r.summary) ? hasDisallowedControlOrReplacementChar(r.summary) : false

      rows.push({
        domain: 'figure_relationships',
        entity_id: r.edge_id,
        entity_label: `${r.source_figure_id} -> ${r.target_figure_id}`,
        cells: {
          endpoints_and_cohorts: endpointsOk
            ? cell('populated', `${r.source_figure_id} -> ${r.target_figure_id}`)
            : cell('unfilled_gap', 'invalid_endpoints'),
          relation_and_polarity:
            hasText(r.relation_type) && hasText(r.tension_or_alliance)
              ? cell('populated', `${r.relation_type} (${r.tension_or_alliance})`)
              : cell('unfilled_gap', 'missing_type_or_polarity'),
          temporal_start_year:
            r.start_year !== null
              ? cell('populated', String(r.start_year))
              : cell('unfilled_gap', 'missing_start_year'),
          temporal_end_year: endYearCell,
          summary_and_hygiene: !hasText(r.summary)
            ? cell('unfilled_gap', 'missing_summary')
            : summaryHygieneHit !== null || summaryCtrlHit
              ? cell(
                  'unfilled_gap',
                  summaryHygieneHit !== null ? 'goldwater_or_pii_violation' : 'control_char_violation'
                )
              : cell('populated', 'clean'),
          primary_source_verified:
            hasText(r.source_id) && allLocalOkSourceIds.has(r.source_id)
              ? cell('populated', r.source_id)
              : cell('unfilled_gap', `missing_local_source:${r.source_id}`)
        }
      })
    }

    // Domain D: Longitudinal Worldview & Stance Shifts (81)
    const shiftRows = db.query('SELECT * FROM figure_stance_shifts ORDER BY shift_id').all() as {
      readonly shift_id: string
      readonly figure_id: string
      readonly topic: string
      readonly earlier_date: string
      readonly earlier_stated_position: string
      readonly later_date: string
      readonly later_stated_or_revealed_position: string
      readonly catalyst_event: string
      readonly revealed_action_alignment: string
      readonly source_ids: string | null
    }[]

    for (const sh of shiftRows) {
      const srcIds = parseJsonStringArray(sh.source_ids)
      const chronoOk =
        hasText(sh.earlier_date) &&
        hasText(sh.later_date) &&
        sh.earlier_date < sh.later_date &&
        sh.later_date <= '2026-12-31'

      let dualShaCell: Phase6CellResolution
      if (srcIds.length < 2 || !allSourcesOk(srcIds)) {
        dualShaCell = cell('unfilled_gap', `missing_or_unlinked_sources (${srcIds.length})`)
      } else {
        let verifiedCount = 0
        let nullWafCount = 0
        let hasBadCompanion = false
        for (const sid of srcIds) {
          const src = sourceById.get(sid)
          if (!src) {
            hasBadCompanion = true
            break
          }
          if (src.content_sha256 === null) {
            const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
            if (cachedStatus === 404 || cachedStatus === 410) {
              hasBadCompanion = true
              break
            }
            if (
              PHASE4_SKIP_LIVE_FETCH_IDS.has(sid) ||
              cachedStatus === 403 ||
              cachedStatus === 429 ||
              VERIFIED_PHASE6_WAF403_NULL_SHA_IDS.has(sid)
            ) {
              nullWafCount += 1
            } else {
              hasBadCompanion = true
              break
            }
          } else if (isVerifiedDiskSha(src)) {
            verifiedCount += 1
          } else {
            hasBadCompanion = true
            break
          }
        }
        if (hasBadCompanion || verifiedCount === 0) {
          dualShaCell = cell('unfilled_gap', `bad_sha_anchor (${verifiedCount}/${srcIds.length})`)
        } else if (nullWafCount === 0) {
          dualShaCell = cell('populated', `${verifiedCount}/${srcIds.length} SHA-verified`)
        } else {
          dualShaCell = cell(
            'unreported',
            `${verifiedCount}/${srcIds.length} SHA + ${nullWafCount} WAF-403`,
            'waf_blocked_403_companion_source'
          )
        }
      }

      const prose = [sh.earlier_stated_position, sh.later_stated_or_revealed_position, sh.catalyst_event].join('\n')
      const proseHit = hasGoldwaterOrPiiHit(prose)
      const proseCtrl = hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'figure_stance_shifts',
        entity_id: sh.shift_id,
        entity_label: `${sh.figure_id} (${sh.topic})`,
        cells: {
          figure_and_topic:
            figureIds.has(sh.figure_id) && hasText(sh.topic)
              ? cell('populated', `${sh.figure_id} / ${sh.topic}`)
              : cell('unfilled_gap', 'invalid_figure_or_topic'),
          chronology_interval: chronoOk
            ? cell('populated', `${sh.earlier_date} -> ${sh.later_date}`)
            : cell('unfilled_gap', 'invalid_chronology'),
          positions_and_catalyst:
            hasText(sh.earlier_stated_position) &&
            hasText(sh.later_stated_or_revealed_position) &&
            hasText(sh.catalyst_event)
              ? cell('populated', 'complete')
              : cell('unfilled_gap', 'missing_position_or_catalyst'),
          alignment_classification: hasText(sh.revealed_action_alignment)
            ? cell('populated', sh.revealed_action_alignment)
            : cell('unfilled_gap', 'missing_alignment'),
          dual_source_sha_anchoring: dualShaCell,
          goldwater_pii_clean:
            proseHit !== null || proseCtrl
              ? cell('unfilled_gap', proseHit !== null ? 'goldwater_or_pii_violation' : 'control_char_violation')
              : cell('populated', 'clean')
        }
      })
    }

    // Domain E: Ring 3B Milestones (14)
    const allMilestones = db.query('SELECT * FROM milestones ORDER BY date, event_id').all() as {
      readonly event_id: string
      readonly date: string
      readonly epoch_id: string | null
      readonly category: string
      readonly title: string
      readonly summary: string
      readonly linked_entity_ids: string | null
      readonly source_id: string
    }[]
    const ring3bMilestones = allMilestones.filter((m) => {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      return linked.some((id) => figureIds.has(id)) || PHASE6_MILESTONE_SOURCE_PREFIX_RE.test(m.source_id)
    })

    for (const m of ring3bMilestones) {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const summaryHit = hasText(m.summary) ? hasGoldwaterOrPiiHit(m.summary) : null
      const summaryBad =
        !hasText(m.summary) ||
        summaryHit !== null ||
        SHELL_DOLLAR_CORRUPT_RE.test(m.summary) ||
        hasDisallowedControlOrReplacementChar(m.summary)

      rows.push({
        domain: 'ring3b_milestones',
        entity_id: m.event_id,
        entity_label: m.title.slice(0, 90),
        cells: {
          date_and_epoch:
            hasText(m.date) && hasText(m.epoch_id)
              ? cell('populated', `${m.date} (${m.epoch_id})`)
              : cell('unfilled_gap', 'missing_date_or_epoch'),
          category_and_title:
            hasText(m.category) && hasText(m.title)
              ? cell('populated', `${m.category}`)
              : cell('unfilled_gap', 'missing_category_or_title'),
          summary_hygiene: summaryBad ? cell('unfilled_gap', 'summary_hygiene_violation') : cell('populated', 'clean'),
          linked_entities:
            linked.length >= 1
              ? cell('populated', `${linked.length} entity`)
              : cell('unfilled_gap', 'no_linked_entity'),
          primary_source_verified:
            hasText(m.source_id) && allLocalOkSourceIds.has(m.source_id)
              ? cell('populated', m.source_id)
              : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    // Domain F: Paper X P6.* Findings (6) & Coupled Mechanism (1)
    const p6Findings = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P6.%' ORDER BY step_id, finding_id")
      .all() as {
      readonly finding_id: string
      readonly step_id: string
      readonly finding_kind: string
      readonly title: string
      readonly rings: string | null
      readonly headline_claim: string
      readonly quantitative_effect_summary: string
      readonly baseline_or_prior_refuted: string
      readonly counter_evidence_and_limits: string
      readonly falsification_trigger: string
      readonly source_ids: string | null
    }[]

    for (const f of p6Findings) {
      const rings = parseJsonStringArray(f.rings)
      const srcIds = parseJsonStringArray(f.source_ids)
      const allText = [
        f.title,
        f.headline_claim,
        f.quantitative_effect_summary,
        f.baseline_or_prior_refuted,
        f.counter_evidence_and_limits,
        f.falsification_trigger
      ].join('\n')
      const hygieneBad =
        SHELL_DOLLAR_CORRUPT_RE.test(allText) ||
        allText.includes('Paper VIII') ||
        hasDisallowedControlOrReplacementChar(allText) ||
        !rings.includes('3B')

      rows.push({
        domain: 'findings_and_mechanisms',
        entity_id: f.finding_id,
        entity_label: `${f.step_id}: ${f.title.slice(0, 75)}`,
        cells: {
          identity_and_kind:
            hasText(f.step_id) && hasText(f.finding_kind) && hasText(f.title)
              ? cell('populated', `${f.step_id} / ${f.finding_kind}`)
              : cell('unfilled_gap', 'missing_identity_or_kind'),
          quantitative_summary: hasText(f.quantitative_effect_summary)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_quant_summary'),
          counter_evidence_or_notes: hasText(f.counter_evidence_and_limits)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_counter_evidence'),
          falsification_or_status: hasText(f.falsification_trigger)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_falsification_trigger'),
          ring_span_and_hygiene: hygieneBad
            ? cell('unfilled_gap', 'ring_or_hygiene_violation')
            : cell('populated', `rings:[${rings.join(',')}]`),
          primary_source_citations:
            srcIds.length >= 1 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} local .md`)
              : cell('unfilled_gap', `citations_invalid (${srcIds.length})`)
        }
      })
    }

    const mechRow = db
      .query("SELECT * FROM cross_ring_mechanisms WHERE id = 'mech-founder-concentration-governance-drift'")
      .get() as {
      readonly id: string
      readonly name: string
      readonly loop_polarity: string
      readonly source_rings: string | null
      readonly target_rings: string | null
      readonly mechanism_summary: string
      readonly quantified_elasticity_or_threshold: string | null
      readonly counter_mechanism_notes: string
      readonly empirical_status: string
      readonly source_ids: string | null
    } | null

    if (mechRow) {
      const srcRings = parseJsonStringArray(mechRow.source_rings)
      const tgtRings = parseJsonStringArray(mechRow.target_rings)
      const srcIds = parseJsonStringArray(mechRow.source_ids)
      const p6MechCount = srcIds.filter((id) => id.startsWith('src-p6')).length
      const mechText = [
        mechRow.name,
        mechRow.mechanism_summary,
        mechRow.quantified_elasticity_or_threshold ?? '',
        mechRow.counter_mechanism_notes
      ].join('\n')
      const mechBad =
        SHELL_DOLLAR_CORRUPT_RE.test(mechText) ||
        mechText.includes('Paper VIII') ||
        hasDisallowedControlOrReplacementChar(mechText) ||
        srcRings.length < 1 ||
        tgtRings.length < 1

      rows.push({
        domain: 'findings_and_mechanisms',
        entity_id: mechRow.id,
        entity_label: `mechanism: ${mechRow.name.slice(0, 75)}`,
        cells: {
          identity_and_kind:
            hasText(mechRow.name) && hasText(mechRow.loop_polarity)
              ? cell('populated', `mechanism / ${mechRow.loop_polarity}`)
              : cell('unfilled_gap', 'missing_mechanism_identity'),
          quantitative_summary: hasText(mechRow.quantified_elasticity_or_threshold)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_elasticity'),
          counter_evidence_or_notes: hasText(mechRow.counter_mechanism_notes)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_counter_notes'),
          falsification_or_status: hasText(mechRow.empirical_status)
            ? cell('populated', mechRow.empirical_status)
            : cell('unfilled_gap', 'missing_status'),
          ring_span_and_hygiene: mechBad
            ? cell('unfilled_gap', 'ring_or_hygiene_violation')
            : cell('populated', `${srcRings.join(',')}->${tgtRings.join(',')}`),
          primary_source_citations:
            p6MechCount >= 10 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p6MechCount} src-p6*)`)
              : cell('unfilled_gap', `insufficient_p6_sources (${p6MechCount})`)
        }
      })
    }

    // Domain G: Ring 3B Dossiers & Monographs (66)
    const peopleDir = join(rootDir, 'content', 'people')
    const figuresDir = join(peopleDir, 'figures')
    const peopleReadmeAbs = join(peopleDir, 'README.md')
    const peopleReadmeText = existsSync(peopleReadmeAbs) ? readFileSync(peopleReadmeAbs, 'utf-8') : ''

    const topFiles = existsSync(peopleDir)
      ? readdirSync(peopleDir)
          .filter((f) => f.endsWith('.md'))
          .sort()
          .map((fileName) => ({
            relPath: `content/people/${fileName}`,
            absPath: join(peopleDir, fileName),
            fileName,
            isFigure: false,
            isReadme: fileName === 'README.md'
          }))
      : []

    const figureFiles = existsSync(figuresDir)
      ? readdirSync(figuresDir)
          .filter((f) => f.endsWith('.md'))
          .sort()
          .map((fileName) => ({
            relPath: `content/people/figures/${fileName}`,
            absPath: join(figuresDir, fileName),
            fileName,
            isFigure: true,
            isReadme: false
          }))
      : []

    const figureById = new Map(figureRows.map((f) => [f.id, f]))
    const connectedFigureIds = new Set<string>()
    for (const r of relRows) {
      if (hasText(r.source_figure_id)) connectedFigureIds.add(r.source_figure_id)
      if (hasText(r.target_figure_id)) connectedFigureIds.add(r.target_figure_id)
    }

    for (const item of [...topFiles, ...figureFiles]) {
      const byteSize = statSync(item.absPath).size
      const text = readFileSync(item.absPath, 'utf-8')
      const minBytes = item.isFigure ? 800 : 2000
      const gpHit = hasGoldwaterOrPiiHit(text)
      const portBad =
        LOCAL_URI_RE.test(text) ||
        hasDisallowedControlOrReplacementChar(text) ||
        text.includes('Paper VIII') ||
        SHELL_DOLLAR_CORRUPT_RE.test(text)
      let hygieneError: string | null = portBad ? 'hygiene_violation' : null
      if (hygieneError === null && item.isFigure) {
        const figId = item.fileName.replace(/\.md$/, '')
        const fig = figureById.get(figId)
        if (/\n\n\n/.test(text)) {
          hygieneError = 'blank_section_hole'
        } else if (
          fig &&
          hasText(fig.formative_background_summary) &&
          !text.includes(fig.formative_background_summary.trim())
        ) {
          hygieneError = 'missing_formative_prose'
        } else if (
          fig &&
          hasText(fig.personal_growth_trajectory) &&
          !text.includes(fig.personal_growth_trajectory.trim())
        ) {
          hygieneError = 'missing_trajectory_prose'
        } else if (
          connectedFigureIds.has(figId) &&
          (text.includes('isolated — no edges') || text.includes('unique neighbors: `0`'))
        ) {
          hygieneError = 'false_isolate_dossier'
        }
      } else if (hygieneError === null && item.isReadme) {
        const readmeLines = text.split('\n')
        for (const fid of connectedFigureIds) {
          const marker = `\`${fid}\``
          if (readmeLines.some((line) => line.includes(marker) && line.includes('iso (`0.00`)'))) {
            hygieneError = 'false_isolate_in_readme'
            break
          }
        }
      }
      const linkedOk = item.isReadme
        ? true
        : item.isFigure
          ? peopleReadmeText.includes(`./figures/${item.fileName}`)
          : peopleReadmeText.includes(item.fileName)

      rows.push({
        domain: 'ring3b_dossiers_and_monographs',
        entity_id: item.relPath,
        entity_label: item.fileName,
        cells: {
          file_present_and_size:
            byteSize >= minBytes
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_${minBytes}B (${byteSize}B)`),
          compliance_banner: /goldwater/i.test(text)
            ? cell('populated', 'Goldwater banner present')
            : cell('unfilled_gap', 'missing_goldwater_banner'),
          goldwater_pii_clean:
            gpHit === null ? cell('populated', 'clean') : cell('unfilled_gap', `violation:${gpHit.slice(0, 32)}`),
          portability_and_hygiene:
            hygieneError !== null ? cell('unfilled_gap', hygieneError) : cell('populated', 'clean'),
          index_linked: linkedOk
            ? cell('populated', item.isReadme ? 'self-index' : 'content/people/README.md')
            : cell('unfilled_gap', 'unlinked_in_people_readme')
        }
      })
    }

    const domainMeta: readonly {
      readonly domain: Phase6DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: 'Domain A: Phase 6 PrimarySources (326)',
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
        domain: 'key_figures',
        title: 'Domain B: Ring 3B Key Figures (59)',
        cols: [
          'identity_and_cohorts',
          'birth_year_record',
          'org_affiliations',
          'biography_and_governance',
          'tension_points_and_dossier',
          'primary_source_citations'
        ]
      },
      {
        domain: 'figure_relationships',
        title: 'Domain C: Interpersonal & Capital Relationships (117)',
        cols: [
          'endpoints_and_cohorts',
          'relation_and_polarity',
          'temporal_start_year',
          'temporal_end_year',
          'summary_and_hygiene',
          'primary_source_verified'
        ]
      },
      {
        domain: 'figure_stance_shifts',
        title: 'Domain D: Longitudinal Worldview & Stance Shifts (81)',
        cols: [
          'figure_and_topic',
          'chronology_interval',
          'positions_and_catalyst',
          'alignment_classification',
          'dual_source_sha_anchoring',
          'goldwater_pii_clean'
        ]
      },
      {
        domain: 'ring3b_milestones',
        title: 'Domain E: Ring 3B Milestones (14)',
        cols: ['date_and_epoch', 'category_and_title', 'summary_hygiene', 'linked_entities', 'primary_source_verified']
      },
      {
        domain: 'findings_and_mechanisms',
        title: 'Domain F: Paper X P6.* Findings & Coupled Mechanism (7)',
        cols: [
          'identity_and_kind',
          'quantitative_summary',
          'counter_evidence_or_notes',
          'falsification_or_status',
          'ring_span_and_hygiene',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring3b_dossiers_and_monographs',
        title: 'Domain G: Ring 3B Dossiers & Monographs (66)',
        cols: [
          'file_present_and_size',
          'compliance_banner',
          'goldwater_pii_clean',
          'portability_and_hygiene',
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

    const domains: Phase6DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase6InventoryMarkdown = (report: Phase6CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 6 (Ring 3B — Paper VII) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 6 domains (\`${totalEntities}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: All `59` Ring 3B decision-maker profiles, `117` multiplex edges, `81` stance shifts, `14` milestones, `6` Paper X `P6.*` findings + `mech-founder-concentration-governance-drift`, and `66` `content/people/` Markdown files are audited under strict Goldwater-Rule, anti-doxxing, and zero-synthetic-SHA rules. Cross-ring `orgs`, `claim_audits`, and `corporate_financials` tables remain audited inside Phases 4–5 without duplication.',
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
  for (const [k, v] of Object.entries(report.unreportedReasons).sort((a, b) => b[1] - a[1])) {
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

export const renderPhase6InventoryCsv = (report: Phase6CoverageReport): string => {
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

export const renderPhase6InventoryHtml = (report: Phase6CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 6 (Ring 3B) 7-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 6 (Ring 3B) 7-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 6 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase6-' + activeDomain + '.csv';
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

export const writePhase6InventoryArtifacts = (
  rootDir: string,
  options: WritePhase6InventoryOptions = {}
): WritePhase6InventoryResult => {
  const report = buildPhase6CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase6-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase6InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase6-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase6-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase6-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase6InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase6InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase6InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
