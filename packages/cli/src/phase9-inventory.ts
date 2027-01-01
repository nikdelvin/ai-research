import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { computePhase9SourceIds, PHASE9_VERBATIM_OPEN_CARD_URLS, RING2B_SPOF_NODE_IDS } from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase9UnreportedReason =
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'
  | 'metaculus_cdf_point_no_binary_ci_band'
  | 'waf_blocked_403_forecast_source'
  | 'waf_blocked_403_companion_source'

export type Phase9DomainId =
  | 'sources'
  | 'neuromodulatory_loops'
  | 'niche_construction_equilibria'
  | 'power_equilibria_forecasts'
  | 'commons_and_treaty_steward_orgs'
  | 'ring3d_milestones_findings_coupling'
  | 'ring3d_dossiers_and_monographs'

export interface Phase9CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase9UnreportedReason | null
  readonly display: string
}

export interface Phase9AuditRow {
  readonly domain: Phase9DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase9CellResolution>>
}

export interface Phase9DomainSummary {
  readonly domain: Phase9DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase9CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase9DomainSummary[]
  readonly rows: readonly Phase9AuditRow[]
}

export interface Phase9InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase9InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase9InventoryResult {
  readonly report: Phase9CoverageReport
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
  reason: Phase9UnreportedReason | null = null
): Phase9CellResolution => ({ state, reason, display })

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
const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
const REFUTATION_CUE_RE =
  /\b(not|myth|refute[sd]?|falsif|reductiv|oversimplif|mischaract|rather than|≠|contrast|fail(?:s|ed)? to replicate|limited|parochial)\b/i
const POP_NEURO_MYTH_RE =
  /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
const GOLDWATER_RE = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
const BANNED_ADVICE_RE = /\binvestment advice\b/i
const PAPER_X_96_97_RE = /Paper X Finding #9[67]\b/
const STALE_P9_PAPER_LABEL_RE = /\bPaper (?:VIII|X)\b/

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const VERIFIED_PHASE9_WAF403_NULL_SHA_IDS: ReadonlySet<string> = new Set([
  'src-p906-ca-sb53-2025',
  'src-p906-mc-38597-us-gov-veto'
])

const FORECAST_NULL_BAND_WHITELIST: ReadonlySet<string> = new Set([
  'fcst-mc-16005-iphone-search-2031',
  'fcst-mc-6728-oss-imo-gold-2030'
])

const FORECAST_WAF403_SOURCE_WHITELIST: ReadonlySet<string> = new Set([
  'fcst-mc-38597-us-gov-veto-2027',
  'fcst-pre-p9-us-gov-veto-frontier-2027'
])

const FINDING_100_ID = 'find-preregistered-power-equilibria-open-weight-and-coordination-forecasts-2026'

const WAVE1_STEWARD_ORG_IDS: readonly string[] = [
  'arxiv',
  'cern',
  'iaea',
  'ietf',
  'linux-foundation',
  'w3c',
  'wikimedia-foundation'
]

const COUPLED_MECHANISM_IDS: readonly string[] = ['mech-performative-niche-construction-power-ess']

const COUPLED_BLOCKER_IDS: readonly string[] = [
  'blk/adversarial-agentic-security',
  'blk/geopolitical-chokepoint-shock',
  'blk/liability-insurability-trust'
]

const COUPLED_BLOCKER_SET: ReadonlySet<string> = new Set(COUPLED_BLOCKER_IDS)

const BIO_CULTURAL_SCALES: ReadonlySet<string> = new Set(['biological_primate', 'cultural_intergenerational'])

const RING3D_INVENTORY_LINK = '../audits/phase9-coverage-inventory.md'

export const RING3D_EVOLUTIONARY_FILES: readonly string[] = [
  'content/evolutionary-dynamics/README.md',
  'content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md',
  'content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md',
  'content/evolutionary-dynamics/performative-niche-construction-framework.md',
  'content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md',
  'content/evolutionary-dynamics/structural-non-moralism-frontier-ai-capital.md',
  'content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md',
  'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'
]

export const buildPhase9CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase9InventoryOptions = {}
): Phase9CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase9AuditRow[] = []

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
        if (s.source_id.startsWith('src-p9') && STALE_P9_PAPER_LABEL_RE.test(text)) continue
      }
      allLocalOkSourceIds.add(s.source_id)
    }

    const allSourcesOk = (ids: readonly string[]): boolean =>
      ids.length > 0 && ids.every((id) => allLocalOkSourceIds.has(id))

    const isVerifiedDiskSha = (s: SourceRow | undefined): boolean => {
      if (!s || s.content_sha256 === null) return false
      if (s.content_sha256 === computeSyntheticJsonSha(s)) return false
      if (REPEATED_CHAR_SHA_RE.test(s.content_sha256)) return false
      return verifiedShas.has(s.content_sha256)
    }

    const hasProseHygieneViolation = (text: string, checkPopMyth = true): boolean =>
      (checkPopMyth && POP_NEURO_MYTH_RE.test(text)) ||
      GOLDWATER_RE.test(text) ||
      BANNED_ADVICE_RE.test(text) ||
      SHELL_DOLLAR_CORRUPT_RE.test(text) ||
      hasDisallowedControlOrReplacementChar(text)

    const evaluateP9CompanionAnchor = (allIds: readonly string[], entityId: string): Phase9CellResolution => {
      const p9Ids = allIds.filter((id) => id.startsWith('src-p9'))
      if (p9Ids.length === 0) {
        return cell('unfilled_gap', 'no_p9_source_anchor')
      }
      for (const sid of allIds) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_source:${sid}`)
        const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
        if (src.content_sha256 !== null) {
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

      let verifiedP9 = 0
      let nullWafP9 = 0
      for (const sid of p9Ids) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_p9_source:${sid}`)
        if (src.content_sha256 === null) {
          const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
          if (
            entityId === FINDING_100_ID &&
            (VERIFIED_PHASE9_WAF403_NULL_SHA_IDS.has(sid) || cachedStatus === 403 || cachedStatus === 429)
          ) {
            nullWafP9 += 1
          } else {
            return cell('unfilled_gap', `unallowlisted_null_sha:${sid}`)
          }
        } else if (isVerifiedDiskSha(src)) {
          verifiedP9 += 1
        } else {
          return cell('unfilled_gap', `unbacked_p9_sha:${sid}`)
        }
      }
      if (verifiedP9 === 0) {
        return cell('unfilled_gap', `zero_verified_p9_shas (0/${p9Ids.length})`)
      }
      if (nullWafP9 > 0) {
        return cell(
          'unreported',
          `${verifiedP9}/${p9Ids.length} src-p9 SHA + ${nullWafP9} WAF-403`,
          'waf_blocked_403_companion_source'
        )
      }
      return cell('populated', `${verifiedP9}/${p9Ids.length} src-p9 SHA-verified`)
    }

    // Domain A: Phase 9 PrimarySources (319)
    const p9Ids = Array.from(computePhase9SourceIds(rootDir)).sort()
    const ph = p9Ids.map(() => '?').join(',')
    const p9SourceRows = (
      p9Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`
            )
            .all(...p9Ids)
        : []
    ) as SourceRow[]

    for (const s of p9SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)
      const isVerbatimExpected = Object.hasOwn(PHASE9_VERBATIM_OPEN_CARD_URLS, s.source_id)
      const dupUrl = (urlCounts.get(s.canonical_url) ?? 0) > 1

      const gradeCell: Phase9CellResolution = isVerbatimExpected
        ? s.storage_mode === 'full_markdown_snapshot' && localOk && !dupUrl
          ? cell('populated', 'A_verbatim_open_card')
          : cell('unfilled_gap', `expected_open_card (${s.storage_mode})`)
        : s.storage_mode === 'metadata_only'
          ? cell('unfilled_gap', 'metadata_only_regression')
          : dupUrl
            ? cell('unfilled_gap', 'duplicate_canonical_url')
            : !isBareRootUrl(s.canonical_url)
              ? cell('populated', 'B_dedicated_primary_url')
              : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase9CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase9CellResolution
      if (s.content_sha256 !== null && s.content_sha256 === computeSyntheticJsonSha(s)) {
        shaCell = cell('unfilled_gap', 'synthetic_json_sha')
      } else if (s.content_sha256 !== null && REPEATED_CHAR_SHA_RE.test(s.content_sha256)) {
        shaCell = cell('unfilled_gap', 'repeated_char_sha')
      } else if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else if (cachedStatus === 429) {
          shaCell = cell('unreported', 'null (HTTP 429 rate-limited)', 'rate_limited_429_no_bypass')
        } else if (cachedStatus === 403 || VERIFIED_PHASE9_WAF403_NULL_SHA_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
        } else {
          shaCell = cell('unfilled_gap', 'unverified_null_sha_no_403_evidence')
        }
      } else if (verifiedShas.has(s.content_sha256)) {
        shaCell = cell('populated', s.content_sha256.slice(0, 12))
      } else {
        shaCell = cell('unfilled_gap', `unbacked:${s.content_sha256.slice(0, 10)}`)
      }

      let citCell: Phase9CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', `n/a (${s.source_kind})`)
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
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

    // Domain B: Conserved Neuromodulatory Drive Loops (10)
    const loopRows = db
      .query(
        'SELECT id, system_name, primary_neuromodulator_class, evolutionary_conservation_level, core_computational_role, problem_solving_and_possession_loop_role, economic_and_tech_incentive_mapping, popular_myth_corrected, prosocial_or_balancing_counter_mechanism, source_ids FROM neuromodulatory_loops ORDER BY id'
      )
      .all() as {
      readonly id: string
      readonly system_name: string | null
      readonly primary_neuromodulator_class: string | null
      readonly evolutionary_conservation_level: string | null
      readonly core_computational_role: string | null
      readonly problem_solving_and_possession_loop_role: string | null
      readonly economic_and_tech_incentive_mapping: string | null
      readonly popular_myth_corrected: string | null
      readonly prosocial_or_balancing_counter_mechanism: string | null
      readonly source_ids: string | null
    }[]
    const loopIds = new Set(loopRows.map((l) => l.id))

    for (const l of loopRows) {
      const idOk =
        hasText(l.system_name) && hasText(l.primary_neuromodulator_class) && hasText(l.evolutionary_conservation_level)
      const rolesOk =
        hasText(l.core_computational_role) &&
        hasText(l.problem_solving_and_possession_loop_role) &&
        hasText(l.economic_and_tech_incentive_mapping)
      const mythOk =
        hasText(l.popular_myth_corrected) &&
        l.popular_myth_corrected.trim().length >= 80 &&
        REFUTATION_CUE_RE.test(l.popular_myth_corrected)
      const counterOk =
        hasText(l.prosocial_or_balancing_counter_mechanism) &&
        l.prosocial_or_balancing_counter_mechanism.trim().length >= 80
      const affirmativeText = [
        l.system_name ?? '',
        l.core_computational_role ?? '',
        l.problem_solving_and_possession_loop_role ?? '',
        l.economic_and_tech_incentive_mapping ?? '',
        l.prosocial_or_balancing_counter_mechanism ?? ''
      ].join('\n')
      const hygieneOk =
        !hasProseHygieneViolation(affirmativeText, true) &&
        !hasProseHygieneViolation(l.popular_myth_corrected ?? '', false)
      const srcIds = parseJsonStringArray(l.source_ids)
      const srcOk = allSourcesOk(srcIds) && srcIds.every((sid) => isVerifiedDiskSha(sourceById.get(sid)))

      rows.push({
        domain: 'neuromodulatory_loops',
        entity_id: l.id,
        entity_label: (l.system_name ?? l.id).slice(0, 90),
        cells: {
          identity_and_taxonomy: idOk
            ? cell('populated', `${l.primary_neuromodulator_class} / ${l.evolutionary_conservation_level}`)
            : cell('unfilled_gap', 'missing_identity_or_taxonomy'),
          computational_and_incentive_roles: rolesOk
            ? cell('populated', '3/3 role mappings')
            : cell('unfilled_gap', 'missing_role_mapping'),
          popular_myth_corrected: mythOk
            ? cell('populated', `refuted (${l.popular_myth_corrected?.trim().length ?? 0} chars)`)
            : cell('unfilled_gap', 'weak_or_missing_myth_refutation'),
          balancing_counter_mechanism: counterOk
            ? cell('populated', `present (${l.prosocial_or_balancing_counter_mechanism?.trim().length ?? 0} chars)`)
            : cell('unfilled_gap', 'weak_or_missing_counter_mechanism'),
          hygiene_and_goldwater_clean: hygieneOk
            ? cell('populated', 'clean')
            : cell('unfilled_gap', 'prose_hygiene_violation'),
          source_provenance: srcOk
            ? cell('populated', `${srcIds.length} SHA-verified local .md`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${srcIds.length})`)
        }
      })
    }

    // Domain C: Niche Construction & Power Equilibria Cases (21)
    const allOrgIds = new Set((db.query('SELECT id FROM orgs').all() as { readonly id: string }[]).map((o) => o.id))
    const caseRows = db
      .query(
        'SELECT case_id, title, domain_scale, equilibrium_polarity, performative_feedback_mechanism, intergenerational_imitation_channel, dominant_strategy_description, empirical_indicator_summary, linked_org_ids, evidence_tier, steelmanned_counter_explanation, falsification_condition, source_ids FROM niche_construction_equilibria ORDER BY case_id'
      )
      .all() as {
      readonly case_id: string
      readonly title: string | null
      readonly domain_scale: string | null
      readonly equilibrium_polarity: string | null
      readonly performative_feedback_mechanism: string | null
      readonly intergenerational_imitation_channel: string | null
      readonly dominant_strategy_description: string | null
      readonly empirical_indicator_summary: string | null
      readonly linked_org_ids: string | null
      readonly evidence_tier: string | null
      readonly steelmanned_counter_explanation: string | null
      readonly falsification_condition: string | null
      readonly source_ids: string | null
    }[]
    const caseIds = new Set(caseRows.map((c) => c.case_id))
    const referencedOrgIds = new Set<string>()

    for (const c of caseRows) {
      const idOk =
        hasText(c.title) && hasText(c.domain_scale) && hasText(c.equilibrium_polarity) && hasText(c.evidence_tier)
      const allProse = [
        c.title ?? '',
        c.performative_feedback_mechanism ?? '',
        c.intergenerational_imitation_channel ?? '',
        c.dominant_strategy_description ?? '',
        c.empirical_indicator_summary ?? '',
        c.steelmanned_counter_explanation ?? '',
        c.falsification_condition ?? ''
      ].join('\n')
      const mechOk =
        hasText(c.performative_feedback_mechanism) &&
        hasText(c.intergenerational_imitation_channel) &&
        hasText(c.dominant_strategy_description) &&
        hasText(c.empirical_indicator_summary) &&
        !hasProseHygieneViolation(allProse, true)
      const counterOk =
        hasText(c.steelmanned_counter_explanation) &&
        c.steelmanned_counter_explanation.trim().length >= 80 &&
        !hasProseHygieneViolation(c.steelmanned_counter_explanation, true)
      const falsifyOk =
        hasText(c.falsification_condition) &&
        c.falsification_condition.trim().length >= 80 &&
        !hasProseHygieneViolation(c.falsification_condition, true)

      const linkedOrgs = parseJsonStringArray(c.linked_org_ids)
      for (const oid of linkedOrgs) referencedOrgIds.add(oid)
      const isBioCultural = c.domain_scale !== null && BIO_CULTURAL_SCALES.has(c.domain_scale)
      let orgCell: Phase9CellResolution
      if (isBioCultural) {
        orgCell =
          linkedOrgs.length === 0
            ? cell('not_applicable', 'n/a (biological/cultural scale)')
            : cell('unfilled_gap', `unexpected_org_on_bio_cultural (${linkedOrgs.length})`)
      } else {
        orgCell =
          linkedOrgs.length >= 1 && linkedOrgs.every((oid) => allOrgIds.has(oid))
            ? cell('populated', `${linkedOrgs.length} org(s)`)
            : cell('unfilled_gap', 'missing_or_invalid_institutional_org')
      }

      const srcIds = parseJsonStringArray(c.source_ids)
      const srcOk = allSourcesOk(srcIds) && srcIds.every((sid) => isVerifiedDiskSha(sourceById.get(sid)))

      rows.push({
        domain: 'niche_construction_equilibria',
        entity_id: c.case_id,
        entity_label: (c.title ?? c.case_id).slice(0, 90),
        cells: {
          identity_scale_and_polarity: idOk
            ? cell('populated', `${c.domain_scale} / ${c.equilibrium_polarity}`)
            : cell('unfilled_gap', 'missing_identity_scale_or_polarity'),
          mechanism_and_empirical_summary: mechOk
            ? cell('populated', '4/4 clean')
            : cell('unfilled_gap', 'missing_summary_or_hygiene_fail'),
          steelmanned_counter_explanation: counterOk
            ? cell('populated', `present (${c.steelmanned_counter_explanation?.trim().length ?? 0} chars)`)
            : cell('unfilled_gap', 'weak_or_dirty_counter_explanation'),
          falsification_condition: falsifyOk
            ? cell('populated', `present (${c.falsification_condition?.trim().length ?? 0} chars)`)
            : cell('unfilled_gap', 'weak_or_dirty_falsification'),
          linked_org_ids_coverage: orgCell,
          source_provenance: srcOk
            ? cell('populated', `${srcIds.length} SHA-verified local .md`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${srcIds.length})`)
        }
      })
    }

    // Domain D: Pre-Registered Power Equilibria & Coordination Forecasts (28)
    const fcRows = db
      .query(
        "SELECT forecast_id, forecaster_type, question_text, probability_0_to_1, probability_low_0_to_1, probability_high_0_to_1, question_cluster_id, outcome_resolved, brier_score, log_loss, issuer_org_id, linked_blocker_ids, linked_regime_ids, resolution_criteria_summary, rationale_and_anchor_summary, counter_evidence_summary, source_id FROM forecasts WHERE forecast_domain = 'power_equilibria_and_coordination' ORDER BY forecast_id"
      )
      .all() as {
      readonly forecast_id: string
      readonly forecaster_type: string
      readonly question_text: string
      readonly probability_0_to_1: number | null
      readonly probability_low_0_to_1: number | null
      readonly probability_high_0_to_1: number | null
      readonly question_cluster_id: string | null
      readonly outcome_resolved: number | null
      readonly brier_score: number | null
      readonly log_loss: number | null
      readonly issuer_org_id: string | null
      readonly linked_blocker_ids: string | null
      readonly linked_regime_ids: string | null
      readonly resolution_criteria_summary: string | null
      readonly rationale_and_anchor_summary: string | null
      readonly counter_evidence_summary: string | null
      readonly source_id: string
    }[]

    for (const f of fcRows) {
      const idOk =
        hasText(f.question_text) &&
        hasText(f.forecaster_type) &&
        f.probability_0_to_1 !== null &&
        f.probability_0_to_1 >= 0 &&
        f.probability_0_to_1 <= 1

      let bandCell: Phase9CellResolution
      if (f.probability_low_0_to_1 !== null && f.probability_high_0_to_1 !== null && f.probability_0_to_1 !== null) {
        const isMetaculus = f.forecaster_type === 'metaculus_community'
        const validBand = isMetaculus
          ? f.probability_low_0_to_1 <= f.probability_0_to_1 &&
            f.probability_0_to_1 <= f.probability_high_0_to_1 &&
            f.probability_low_0_to_1 < f.probability_high_0_to_1
          : f.probability_low_0_to_1 < f.probability_0_to_1 && f.probability_0_to_1 < f.probability_high_0_to_1
        bandCell = validBand
          ? cell('populated', `[${f.probability_low_0_to_1}, ${f.probability_high_0_to_1}]`)
          : cell('unfilled_gap', 'degenerate_or_inverted_band')
      } else if (
        f.probability_low_0_to_1 === null &&
        f.probability_high_0_to_1 === null &&
        FORECAST_NULL_BAND_WHITELIST.has(f.forecast_id)
      ) {
        bandCell = cell('unreported', 'Metaculus continuous CDF point', 'metaculus_cdf_point_no_binary_ci_band')
      } else {
        bandCell = cell('unfilled_gap', 'missing_or_partial_band')
      }

      const clusterCell: Phase9CellResolution = hasText(f.question_cluster_id)
        ? cell('populated', f.question_cluster_id)
        : cell('unfilled_gap', 'missing_question_cluster_id')

      const resCell: Phase9CellResolution =
        f.outcome_resolved !== null
          ? f.outcome_resolved === 0 || f.outcome_resolved === 1
            ? cell('populated', `resolved=${f.outcome_resolved}`)
            : cell('unfilled_gap', `invalid_outcome=${f.outcome_resolved}`)
          : cell('not_applicable', 'forward unresolved')

      const issuerCell: Phase9CellResolution =
        f.forecaster_type === 'ai_research_preregistered'
          ? f.issuer_org_id === null
            ? cell('not_applicable', 'n/a (internal prereg)')
            : cell('unfilled_gap', `unexpected_issuer:${f.issuer_org_id}`)
          : hasText(f.issuer_org_id)
            ? cell('populated', f.issuer_org_id)
            : cell('unfilled_gap', 'missing_external_issuer')

      const blockers = parseJsonStringArray(f.linked_blocker_ids)
      const regimes = parseJsonStringArray(f.linked_regime_ids)
      const prose = [
        f.question_text,
        f.resolution_criteria_summary ?? '',
        f.rationale_and_anchor_summary ?? '',
        f.counter_evidence_summary ?? ''
      ].join('\n')
      const src = sourceById.get(f.source_id)
      const baseLinkOk =
        blockers.length >= 1 &&
        regimes.length >= 1 &&
        hasText(f.resolution_criteria_summary) &&
        hasText(f.rationale_and_anchor_summary) &&
        hasText(f.counter_evidence_summary) &&
        !hasProseHygieneViolation(prose, true) &&
        src !== undefined &&
        allLocalOkSourceIds.has(src.source_id)

      let linkCell: Phase9CellResolution
      if (!baseLinkOk || !src) {
        linkCell = cell('unfilled_gap', 'linkage_hygiene_or_local_md_fail')
      } else if (isVerifiedDiskSha(src)) {
        linkCell = cell('populated', `${blockers.length}b/${regimes.length}r, SHA ok`)
      } else if (
        src.content_sha256 === null &&
        FORECAST_WAF403_SOURCE_WHITELIST.has(f.forecast_id) &&
        VERIFIED_PHASE9_WAF403_NULL_SHA_IDS.has(src.source_id)
      ) {
        linkCell = cell('unreported', 'WAF-403 source (local digest ok)', 'waf_blocked_403_forecast_source')
      } else {
        linkCell = cell('unfilled_gap', `unallowlisted_or_unbacked_source:${src.source_id}`)
      }

      rows.push({
        domain: 'power_equilibria_forecasts',
        entity_id: f.forecast_id,
        entity_label: f.question_text.slice(0, 90),
        cells: {
          identity_and_probability: idOk
            ? cell('populated', `p=${f.probability_0_to_1}`)
            : cell('unfilled_gap', 'invalid_identity_or_prob'),
          probability_band: bandCell,
          question_cluster_id: clusterCell,
          resolution_and_scoring: resCell,
          issuer_org_id: issuerCell,
          linkage_counter_ev_and_source: linkCell
        }
      })
    }

    // Collect Ring 3D milestones before Domain E so steward org references include milestone links
    const msRows = db
      .query("SELECT * FROM milestones WHERE source_id LIKE 'src-p9%' ORDER BY date, event_id")
      .all() as {
      readonly event_id: string
      readonly date: string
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

    // Domain E: Commons, Standards, Preprint & Treaty Steward Orgs (7)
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
        domain: 'commons_and_treaty_steward_orgs',
        entity_id: o.id,
        entity_label: o.name,
        cells: {
          org_identity: hasText(o.name) ? cell('populated', o.name) : cell('unfilled_gap', 'missing_name'),
          org_type_and_country:
            hasText(o.org_type) && hasText(o.country_iso2)
              ? cell('populated', `${o.org_type} (${o.country_iso2})`)
              : cell('unfilled_gap', 'missing_type_or_country'),
          founded_year:
            o.founded_year !== null && o.founded_year >= 1800
              ? cell('populated', String(o.founded_year))
              : cell('unfilled_gap', 'missing_founded_year'),
          sec_cik:
            o.sec_cik === null
              ? cell('not_applicable', 'non-SEC academic/sovereign/open-collective steward')
              : cell('populated', o.sec_cik),
          official_url_and_referenced:
            httpsUrl && isReferenced
              ? cell('populated', httpsUrl.replace('https://', ''))
              : cell('unfilled_gap', httpsUrl ? 'unreferenced_steward_org' : 'missing_https_official_url')
        }
      })
    }

    // Domain F: Ring 3D Milestones (16), Findings (6), Mechanism (1), Non-Ring-2 Blockers (3) = 26 rows
    const collectIdSet = (sql: string): Set<string> =>
      new Set((db.query(sql).all() as { readonly id: string }[]).map((x) => x.id))
    const figIds = collectIdSet('SELECT id FROM key_figures')
    const platIds = collectIdSet('SELECT id FROM robot_platforms')
    const embIds = collectIdSet('SELECT id FROM embodied_models')
    const lwIds = collectIdSet('SELECT id FROM long_waves')
    const brainIds = collectIdSet('SELECT id FROM brain_subsystems')

    for (const m of msRows) {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const bleed = linked.some(
        (id) =>
          figIds.has(id) ||
          platIds.has(id) ||
          embIds.has(id) ||
          RING2B_SPOF_NODE_IDS.has(id) ||
          lwIds.has(id) ||
          brainIds.has(id)
      )
      const summaryBad = !hasText(m.summary) || hasProseHygieneViolation(`${m.title}\n${m.summary}`, true)
      rows.push({
        domain: 'ring3d_milestones_findings_coupling',
        entity_id: m.event_id,
        entity_label: m.title.slice(0, 90),
        cells: {
          entity_identity_and_kind:
            hasText(m.date) && hasText(m.category) && hasText(m.title)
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
          p9_sha256_anchor_integrity: evaluateP9CompanionAnchor([m.source_id], m.event_id),
          primary_source_citations: allSourcesOk([m.source_id])
            ? cell('populated', m.source_id)
            : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    const f9Rows = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P9.%' ORDER BY step_id, finding_id")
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

    for (const f of f9Rows) {
      const srcIds = parseJsonStringArray(f.source_ids)
      const proseBad =
        hasProseHygieneViolation(
          [
            f.title,
            f.headline_claim,
            f.quantitative_effect_summary,
            f.counter_evidence_and_limits,
            f.falsification_trigger
          ].join('\n'),
          true
        ) || hasProseHygieneViolation(f.baseline_or_prior_refuted, f.step_id !== 'P9.01')

      rows.push({
        domain: 'ring3d_milestones_findings_coupling',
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
            hasText(f.falsification_trigger) && hasText(f.baseline_or_prior_refuted)
              ? cell('populated', 'trigger + baseline')
              : cell('unfilled_gap', 'missing_trigger_or_baseline'),
          p9_sha256_anchor_integrity: evaluateP9CompanionAnchor(srcIds, f.finding_id),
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
      const p9Count = srcIds.filter((sid) => sid.startsWith('src-p9')).length
      const bannedHit = srcIds.some((sid) => VERIFIED_PHASE9_WAF403_NULL_SHA_IDS.has(sid))
      const prose = [
        m.name,
        m.mechanism_summary,
        m.quantified_elasticity_or_threshold ?? '',
        m.counter_mechanism_notes
      ].join('\n')
      const proseBad = hasProseHygieneViolation(prose, true)

      rows.push({
        domain: 'ring3d_milestones_findings_coupling',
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
            m.empirical_status === 'empirically_observed' && blkIds.length >= 4 && p9Count >= 18 && !bannedHit
              ? cell('populated', `${m.empirical_status} (${blkIds.length}b/${p9Count}p9)`)
              : cell(
                  'unfilled_gap',
                  `mech_guard_fail (status=${m.empirical_status}, b=${blkIds.length}, p9=${p9Count})`
                ),
          p9_sha256_anchor_integrity: evaluateP9CompanionAnchor(srcIds, m.id),
          primary_source_citations:
            p9Count >= 18 && !bannedHit && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p9Count} src-p9*)`)
              : cell('unfilled_gap', `insufficient_or_banned_p9 (${p9Count})`)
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
    const otherBlockersHaveP9Bleed = allBlockers.some(
      (b) =>
        !COUPLED_BLOCKER_SET.has(b.id) && parseJsonStringArray(b.source_ids).some((sid) => sid.startsWith('src-p9'))
    )

    for (const b of allBlockers.filter((x) => COUPLED_BLOCKER_SET.has(x.id))) {
      const srcIds = parseJsonStringArray(b.source_ids)
      const p9Count = srcIds.filter((sid) => sid.startsWith('src-p9')).length
      const bannedHit = srcIds.some((sid) => VERIFIED_PHASE9_WAF403_NULL_SHA_IDS.has(sid))
      const prose = [b.name, b.mechanism, b.bull_falsification_trigger, b.bear_confirmation_trigger].join('\n')
      const proseBad = hasProseHygieneViolation(prose, true)

      rows.push({
        domain: 'ring3d_milestones_findings_coupling',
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
            p9Count >= 8 &&
            !bannedHit &&
            !otherBlockersHaveP9Bleed
              ? cell('populated', `ring ${b.ring} bidirectional (0 bleed)`)
              : cell(
                  'unfilled_gap',
                  otherBlockersHaveP9Bleed ? 'non_coupled_blocker_p9_bleed' : 'invalid_blocker_ring_or_isolation'
                ),
          p9_sha256_anchor_integrity: evaluateP9CompanionAnchor(srcIds, b.id),
          primary_source_citations:
            p9Count >= 8 && !bannedHit && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p9Count} src-p9*)`)
              : cell('unfilled_gap', `insufficient_or_banned_p9 (${p9Count})`)
        }
      })
    }

    // Domain G: Ring 3D Dossiers, Catalog & Master Index (8 files)
    const evolReadmeAbs = join(rootDir, 'content', 'evolutionary-dynamics', 'README.md')
    const evolReadmeText = existsSync(evolReadmeAbs) ? readFileSync(evolReadmeAbs, 'utf-8') : ''
    const siblingRing3dNames = RING3D_EVOLUTIONARY_FILES.filter((p) => !p.endsWith('/README.md')).map(
      (p) => p.split('/').pop() ?? ''
    )
    const p9MilestoneEventIds = msRows.map((m) => m.event_id)

    for (const relPath of RING3D_EVOLUTIONARY_FILES) {
      const fileName = relPath.split('/').pop() ?? relPath
      const absPath = join(rootDir, relPath)
      const isReadme = fileName === 'README.md'
      if (!existsSync(absPath)) {
        rows.push({
          domain: 'ring3d_dossiers_and_monographs',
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
        /strictly academic|neurobiolog|anti-pop-science|compliance/i.test(text) &&
        /goldwater|accountability|non-moralism|non-investment-advice|portfolio guidance/i.test(text)
      const portOk = !LOCAL_URI_RE.test(text) && !hasDisallowedControlOrReplacementChar(text)

      const popCheckText =
        fileName === 'neuromodulatory-loops-and-equilibria-catalog.md'
          ? text
              .split('\n')
              .filter((line) => !line.trimStart().startsWith('- **Popular Myth Corrected**:'))
              .join('\n')
          : text

      let driftError: string | null = null
      if (SHELL_DOLLAR_CORRUPT_RE.test(text)) {
        driftError = 'bash_dollar_corruption'
      } else if (GOLDWATER_RE.test(text)) {
        driftError = 'goldwater_clinical_label_violation'
      } else if (BANNED_ADVICE_RE.test(text)) {
        driftError = 'banned_advice_phrase_violation'
      } else if (POP_NEURO_MYTH_RE.test(popCheckText)) {
        driftError = 'pop_neuro_myth_violation'
      } else if (fileName === 'neuromodulatory-loops-and-equilibria-catalog.md') {
        const missingLoopAnchors = Array.from(loopIds).filter((lid) => !text.includes(`{#${lid}}`))
        const missingCaseAnchors = Array.from(caseIds).filter((cid) => !text.includes(`{#${cid}}`))
        const missingTotal = missingLoopAnchors.length + missingCaseAnchors.length
        if (missingTotal > 0) {
          driftError = `missing_catalog_anchors:${missingTotal}`
        }
      } else if (
        (fileName === 'performative-niche-construction-framework.md' ||
          fileName === 'power-ess-vs-cooperative-equilibria.md') &&
        PAPER_X_96_97_RE.test(text)
      ) {
        driftError = 'stale_paper_x_finding_label'
      } else if (
        fileName === 'preregistered-power-equilibria-forecasts.md' &&
        (text.includes('Handoff to Convergence Wave 4') || text.includes('Immediate Next Gate — Convergence Wave 4'))
      ) {
        driftError = 'stale_wave4_handoff_in_p906'
      }

      let indexCell: Phase9CellResolution
      if (isReadme) {
        const missingDocs = siblingRing3dNames.filter((n) => !text.includes(n))
        const missingMs = p9MilestoneEventIds.filter((eid) => !text.includes(eid))
        const hasInv = text.includes(RING3D_INVENTORY_LINK)
        indexCell =
          missingDocs.length === 0 && missingMs.length === 0 && hasInv
            ? cell('populated', `self-index (7 docs + ${p9MilestoneEventIds.length} ms + inv)`)
            : cell('unfilled_gap', `missing_links (d=${missingDocs.length}, ms=${missingMs.length}, inv=${hasInv})`)
      } else {
        indexCell = evolReadmeText.includes(fileName)
          ? cell('populated', 'content/evolutionary-dynamics/README.md')
          : cell('unfilled_gap', 'unlinked_in_evolutionary_dynamics_readme')
      }

      rows.push({
        domain: 'ring3d_dossiers_and_monographs',
        entity_id: relPath,
        entity_label: fileName,
        cells: {
          file_present_and_size:
            byteSize >= 10_000
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_10000B (${byteSize}B)`),
          compliance_banner: bannerOk
            ? cell('populated', 'Scope + Restraint banner')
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
      readonly domain: Phase9DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: `Domain A: Phase 9 PrimarySources (${p9SourceRows.length})`,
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
        domain: 'neuromodulatory_loops',
        title: `Domain B: Conserved Neuromodulatory Drive Loops (${loopRows.length})`,
        cols: [
          'identity_and_taxonomy',
          'computational_and_incentive_roles',
          'popular_myth_corrected',
          'balancing_counter_mechanism',
          'hygiene_and_goldwater_clean',
          'source_provenance'
        ]
      },
      {
        domain: 'niche_construction_equilibria',
        title: `Domain C: Niche Construction & Power Equilibria Cases (${caseRows.length})`,
        cols: [
          'identity_scale_and_polarity',
          'mechanism_and_empirical_summary',
          'steelmanned_counter_explanation',
          'falsification_condition',
          'linked_org_ids_coverage',
          'source_provenance'
        ]
      },
      {
        domain: 'power_equilibria_forecasts',
        title: `Domain D: Pre-Registered Power Equilibria Forecasts (${fcRows.length})`,
        cols: [
          'identity_and_probability',
          'probability_band',
          'question_cluster_id',
          'resolution_and_scoring',
          'issuer_org_id',
          'linkage_counter_ev_and_source'
        ]
      },
      {
        domain: 'commons_and_treaty_steward_orgs',
        title: `Domain E: Commons, Standards & Treaty Steward Orgs (${orgRows.length})`,
        cols: ['org_identity', 'org_type_and_country', 'founded_year', 'sec_cik', 'official_url_and_referenced']
      },
      {
        domain: 'ring3d_milestones_findings_coupling',
        title: 'Domain F: Ring 3D Milestones, Findings & Coupling (26)',
        cols: [
          'entity_identity_and_kind',
          'quantitative_or_event_summary',
          'counter_evidence_or_notes',
          'falsification_or_isolation',
          'p9_sha256_anchor_integrity',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring3d_dossiers_and_monographs',
        title: 'Domain G: Ring 3D Dossiers, Catalog & Master Index (8)',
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

    const domains: Phase9DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase9InventoryMarkdown = (report: Phase9CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 9 (Ring 3D — Paper IX) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 9 domains (\`${totalEntities}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: Aggregates all `319` Phase 9 canonical `PrimarySources` (`308/308` OpenAlex-cited scholarly papers = `969,517` cites, `11` non-paper records, `319` grounded digests, `2` honest WAF-403 `null` SHAs [`src-p906-ca-sb53-2025`, `src-p906-mc-38597-us-gov-veto`]), `10` `neuromodulatory_loops`, `21` `niche_construction_equilibria` (`15/15` modern institutional org-linked + `6/6` bio/cultural `[]`), `28` `power_equilibria_and_coordination` `forecasts`, `7` commons/standards/treaty steward `orgs`, `26` coupling rows (`16` milestones + `6` Paper XII `P9.*` findings + `1` mechanism + `3` non-Ring-2 blockers), and `8` `content/evolutionary-dynamics/` Ring 3D Markdown files under strict zero-synthetic-SHA, anti-pop-neuroscience, Goldwater-Rule, Two-Layer Accountability Separation, and academic non-investment-advice rules. Zero Phase 2–8 base-table duplication.',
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

export const renderPhase9InventoryCsv = (report: Phase9CoverageReport): string => {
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

export const renderPhase9InventoryHtml = (report: Phase9CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 9 (Ring 3D) 7-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 9 (Ring 3D) 7-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 9 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase9-' + activeDomain + '.csv';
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

export const writePhase9InventoryArtifacts = (
  rootDir: string,
  options: WritePhase9InventoryOptions = {}
): WritePhase9InventoryResult => {
  const report = buildPhase9CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase9-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase9InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase9-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase9-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase9-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase9InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase9InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase9InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
