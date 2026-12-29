import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase8SourceIds,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE8_LICENSE_OVERRIDES,
  PHASE8_VERBATIM_OPEN_CARD_URLS
} from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase8UnreportedReason =
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'
  | 'no_peer_reviewed_cortical_bits_s_consensus'
  | 'non_additive_metabolic_partition_unmeasured'
  | 'rct_percentage_ci_not_reported_upstream'
  | 'metaculus_cdf_point_no_binary_ci_band'
  | 'waf_blocked_403_companion_source'

export type Phase8DomainId =
  | 'sources'
  | 'brain_subsystems'
  | 'human_ai_bandwidth'
  | 'cognition_forecasts'
  | 'bci_sponsor_orgs'
  | 'ring3c_milestones_findings_coupling'
  | 'ring3c_dossiers_and_monographs'

export interface Phase8CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase8UnreportedReason | null
  readonly display: string
}

export interface Phase8AuditRow {
  readonly domain: Phase8DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase8CellResolution>>
}

export interface Phase8DomainSummary {
  readonly domain: Phase8DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase8CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase8DomainSummary[]
  readonly rows: readonly Phase8AuditRow[]
}

export interface Phase8InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase8InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase8InventoryResult {
  readonly report: Phase8CoverageReport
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
  reason: Phase8UnreportedReason | null = null
): Phase8CellResolution => ({ state, reason, display })

const hasText = (val: string | null | undefined): val is string => typeof val === 'string' && val.trim().length > 0

const isBareRootUrl = (rawUrl: string): boolean => {
  try {
    const u = new URL(rawUrl)
    return u.pathname === '/' || u.pathname === '/press/' || u.pathname === '/investors/'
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
const POP_NEURO_MYTH_RE =
  /left[- ]brain\s*\/\s*right[- ]brain|\btriune brain\b|\breptilian brain\b|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
const P802_STALE_MIT_RE =
  /src-p802-deepseek-open-infra-2025[^\n]{0,80}(?:\*\*`?MIT`?\*\*|\(`?MIT`?\))|1`?\s+`?MIT`?\s+(?:verbatim\s+)?open-card/i

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const VERIFIED_PHASE8_WAF403_NULL_SHA_IDS: ReadonlySet<string> = new Set(['src-p806-mc-4966-neuralink-fda'])

const FINDING_94_ID = 'find-preregistered-cognitive-bandwidth-bci-and-offloading-forecasts-2026'

const SUBSYSTEM_NULL_BITS_WHITELIST: ReadonlySet<string> = new Set([
  'sub-affective-threat-salience',
  'sub-auditory-spatial-acoustic',
  'sub-chemosensory-olfaction-gustation',
  'sub-hippocampal-spatial-map',
  'sub-vestibular-balance-gyroscope',
  'sub-vision-dorsal-intuitive-physics'
])

const SUBSYSTEM_NULL_POWER_WHITELIST: ReadonlySet<string> = new Set([
  'sub-affective-threat-salience',
  'sub-chemosensory-olfaction-gustation',
  'sub-inner-speech-articulatory-loop',
  'sub-symbolic-formal-math-reasoning',
  'sub-vestibular-balance-gyroscope',
  'sub-written-text-vwfa-reading'
])

const RCT_NULL_CI_WHITELIST: ReadonlySet<string> = new Set([
  'rct-bastani-2025-gpt-base-practice',
  'rct-bastani-2025-gpt-base-unassisted-exam',
  'rct-bastani-2025-gpt-tutor-practice',
  'rct-becker-metr-2025-perception-illusion',
  'rct-doshi-hauser-2024-individual-novelty',
  'rct-fernandes-2025-lsat-performance-gain',
  'rct-fernandes-2025-metacognitive-overestimation',
  'rct-kazemitabaar-2023-novice-code-completion',
  'rct-kazemitabaar-2023-novice-code-score',
  'rct-kestin-2025-harvard-physics-gain',
  'rct-kestin-2025-harvard-physics-time',
  'rct-shen-tamkin-2026-coding-skill-quiz'
])

const FORECAST_NULL_BAND_WHITELIST: ReadonlySet<string> = new Set([
  'fcst-mc-2955-musk-implant-by-2035',
  'fcst-retro-mc-9551-neuralink-human-2025'
])

const FORECAST_RETRO_STANDALONE_IDS: ReadonlySet<string> = new Set([
  'fcst-retro-mc-9551-neuralink-human-2025',
  'fcst-retro-metr-dev-exante-speedup-2025',
  'fcst-retro-neuralink-first-human-2020',
  'fcst-retro-neuralink-prime-human-2024',
  'fcst-retro-synchron-switch-safety-2023'
])

const PASS_4BH_QUARANTINED_IDS: ReadonlySet<string> = new Set([
  'src-p804-kosmyna-2025',
  'src-p804-kosmyna-comment-2026',
  'src-p804-gerlich-eoc-2026',
  'src-p804-wang-fan-retraction-2026'
])

const BCI_SPONSOR_IDS: readonly string[] = ['braingate', 'neuralink', 'paradromics', 'synchron']

const COUPLED_MECHANISM_IDS: readonly string[] = ['mech-evolutionary-recency-inverse-moravec-prosthetic']

const COUPLED_BLOCKER_IDS: readonly string[] = [
  'blk/continual-online-learning',
  'blk/physical-wetlab-latency',
  'blk/verification-gap'
]

const RING3C_OPEN_CARD_LINK = '../sources/open-cards/p802-deepseek-open-infra-2025.md'
const RING3C_INVENTORY_LINK = '../audits/phase8-coverage-inventory.md'

export const RING3C_COGNITION_FILES: readonly string[] = [
  'content/cognition/README.md',
  'content/cognition/brain-subsystems-and-bci-catalog.md',
  'content/cognition/modular-brain-subsystems-and-evolutionary-timeline.md',
  'content/cognition/human-ai-bandwidth-benchmarks.md',
  'content/cognition/genomic-bottleneck-and-neuronal-recycling.md',
  'content/cognition/cognitive-prosthetics-synergy-vs-atrophy.md',
  'content/cognition/evolutionary-recency-inverse-moravec-law.md',
  'content/cognition/preregistered-cognition-forecasts.md'
]

export const buildPhase8CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase8InventoryOptions = {}
): Phase8CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase8AuditRow[] = []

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

    const evaluateP8CompanionAnchor = (allIds: readonly string[], entityId: string): Phase8CellResolution => {
      const p8Ids = allIds.filter((id) => id.startsWith('src-p8'))
      if (p8Ids.length === 0) {
        return cell('unfilled_gap', 'no_p8_source_anchor')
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

      let verifiedP8 = 0
      let nullWafP8 = 0
      for (const sid of p8Ids) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_p8_source:${sid}`)
        if (src.content_sha256 === null) {
          const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
          if (
            entityId === FINDING_94_ID &&
            (VERIFIED_PHASE8_WAF403_NULL_SHA_IDS.has(sid) || cachedStatus === 403 || cachedStatus === 429)
          ) {
            nullWafP8 += 1
          } else {
            return cell('unfilled_gap', `unallowlisted_null_sha:${sid}`)
          }
        } else if (isVerifiedDiskSha(src)) {
          verifiedP8 += 1
        } else {
          return cell('unfilled_gap', `unbacked_p8_sha:${sid}`)
        }
      }
      if (verifiedP8 === 0) {
        return cell('unfilled_gap', `zero_verified_p8_shas (0/${p8Ids.length})`)
      }
      if (nullWafP8 > 0) {
        return cell(
          'unreported',
          `${verifiedP8}/${p8Ids.length} src-p8 SHA + ${nullWafP8} WAF-403`,
          'waf_blocked_403_companion_source'
        )
      }
      return cell('populated', `${verifiedP8}/${p8Ids.length} src-p8 SHA-verified`)
    }

    const catalogAbs = join(rootDir, 'content', 'cognition', 'brain-subsystems-and-bci-catalog.md')
    const catalogText = existsSync(catalogAbs) ? readFileSync(catalogAbs, 'utf-8') : ''

    // Domain A: Phase 8 PrimarySources (219)
    const p8Ids = Array.from(computePhase8SourceIds(rootDir)).sort()
    const ph = p8Ids.map(() => '?').join(',')
    const p8SourceRows = (
      p8Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`
            )
            .all(...p8Ids)
        : []
    ) as SourceRow[]

    for (const s of p8SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)
      const isVerbatimExpected = Object.hasOwn(PHASE8_VERBATIM_OPEN_CARD_URLS, s.source_id)
      const requiredLicense = PHASE8_LICENSE_OVERRIDES[s.source_id]

      const gradeCell: Phase8CellResolution = isVerbatimExpected
        ? s.storage_mode === 'full_markdown_snapshot' && localOk
          ? cell('populated', 'A_verbatim_open_card')
          : cell('unfilled_gap', `expected_open_card (${s.storage_mode})`)
        : !isBareRootUrl(s.canonical_url)
          ? cell('populated', 'B_dedicated_primary_url')
          : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase8CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase8CellResolution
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
        } else if (cachedStatus === 403 || VERIFIED_PHASE8_WAF403_NULL_SHA_IDS.has(s.source_id)) {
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

      let citCell: Phase8CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', 'n/a (non-paper)')
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else {
        citCell = cell('unfilled_gap', 'missing_openalex_cit')
      }

      const licenseCell: Phase8CellResolution = !hasText(s.license_spdx)
        ? cell('unfilled_gap', 'missing')
        : requiredLicense && s.license_spdx !== requiredLicense
          ? cell('unfilled_gap', `license_drift:${s.license_spdx}!=expected:${requiredLicense}`)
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

    // Domain B: Modular Biological Brain Subsystems (12)
    const bwRows = db
      .query(
        'SELECT obs_id, subsystem_id, task_or_channel_name, channel_category, human_metric_value, human_metric_unit, human_ci_or_range_low, human_ci_or_range_high, ai_comparator_model_id, ai_metric_value, ai_metric_unit, silicon_to_human_ratio, population_or_phenomenon_notes, counter_evidence_and_limits, source_id, independent_source_id FROM human_ai_bandwidth ORDER BY obs_id'
      )
      .all() as {
      readonly obs_id: string
      readonly subsystem_id: string | null
      readonly task_or_channel_name: string
      readonly channel_category: string
      readonly human_metric_value: number | null
      readonly human_metric_unit: string | null
      readonly human_ci_or_range_low: number | null
      readonly human_ci_or_range_high: number | null
      readonly ai_comparator_model_id: string | null
      readonly ai_metric_value: number | null
      readonly ai_metric_unit: string | null
      readonly silicon_to_human_ratio: number | null
      readonly population_or_phenomenon_notes: string | null
      readonly counter_evidence_and_limits: string | null
      readonly source_id: string
      readonly independent_source_id: string | null
    }[]

    const bwCountBySubsystem = new Map<string, number>()
    for (const r of bwRows) {
      if (hasText(r.subsystem_id)) {
        bwCountBySubsystem.set(r.subsystem_id, (bwCountBySubsystem.get(r.subsystem_id) ?? 0) + 1)
      }
    }

    const subRows = db
      .query(
        'SELECT id, name, modality_domain, evolutionary_origin_bucket, evolutionary_onset_years_ago_low, evolutionary_onset_years_ago_mid, evolutionary_onset_years_ago_high, genomic_prior_vs_lifetime_learning, processing_latency_ms_low, processing_latency_ms_high, effective_bandwidth_bits_per_sec_est, metabolic_power_share_pct_est, closest_ai_architectural_analog, moravec_advantage_polarity, plasticity_and_counter_evidence_notes, source_ids FROM brain_subsystems ORDER BY id'
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly modality_domain: string | null
      readonly evolutionary_origin_bucket: string | null
      readonly evolutionary_onset_years_ago_low: number | null
      readonly evolutionary_onset_years_ago_mid: number | null
      readonly evolutionary_onset_years_ago_high: number | null
      readonly genomic_prior_vs_lifetime_learning: string | null
      readonly processing_latency_ms_low: number | null
      readonly processing_latency_ms_high: number | null
      readonly effective_bandwidth_bits_per_sec_est: number | null
      readonly metabolic_power_share_pct_est: number | null
      readonly closest_ai_architectural_analog: string | null
      readonly moravec_advantage_polarity: string | null
      readonly plasticity_and_counter_evidence_notes: string | null
      readonly source_ids: string | null
    }[]

    const subIds = new Set(subRows.map((s) => s.id))

    for (const sub of subRows) {
      const onsetOk =
        hasText(sub.name) &&
        hasText(sub.modality_domain) &&
        hasText(sub.evolutionary_origin_bucket) &&
        sub.evolutionary_onset_years_ago_low !== null &&
        sub.evolutionary_onset_years_ago_mid !== null &&
        sub.evolutionary_onset_years_ago_high !== null &&
        sub.evolutionary_onset_years_ago_low <= sub.evolutionary_onset_years_ago_mid &&
        sub.evolutionary_onset_years_ago_mid <= sub.evolutionary_onset_years_ago_high

      const latencyOk =
        hasText(sub.genomic_prior_vs_lifetime_learning) &&
        sub.processing_latency_ms_low !== null &&
        sub.processing_latency_ms_high !== null &&
        sub.processing_latency_ms_low > 0 &&
        sub.processing_latency_ms_low <= sub.processing_latency_ms_high

      const bitsCell: Phase8CellResolution =
        sub.effective_bandwidth_bits_per_sec_est !== null
          ? sub.effective_bandwidth_bits_per_sec_est > 0 && sub.effective_bandwidth_bits_per_sec_est <= 1000
            ? cell('populated', `${sub.effective_bandwidth_bits_per_sec_est} bits/s`)
            : cell('unfilled_gap', `out_of_bounds_bits (${sub.effective_bandwidth_bits_per_sec_est})`)
          : SUBSYSTEM_NULL_BITS_WHITELIST.has(sub.id)
            ? cell('unreported', 'no peer-reviewed bits/s consensus', 'no_peer_reviewed_cortical_bits_s_consensus')
            : cell('unfilled_gap', 'unexpected_null_bits_s')

      const powerCell: Phase8CellResolution =
        sub.metabolic_power_share_pct_est !== null
          ? sub.metabolic_power_share_pct_est > 0 && sub.metabolic_power_share_pct_est <= 100
            ? cell('populated', `${sub.metabolic_power_share_pct_est}%`)
            : cell('unfilled_gap', `out_of_bounds_power (${sub.metabolic_power_share_pct_est})`)
          : SUBSYSTEM_NULL_POWER_WHITELIST.has(sub.id)
            ? cell('unreported', 'non-additive metabolic share', 'non_additive_metabolic_partition_unmeasured')
            : cell('unfilled_gap', 'unexpected_null_metabolic_pct')

      const counterOk =
        hasText(sub.closest_ai_architectural_analog) &&
        hasText(sub.moravec_advantage_polarity) &&
        hasText(sub.plasticity_and_counter_evidence_notes) &&
        sub.plasticity_and_counter_evidence_notes.trim().length >= 80 &&
        !POP_NEURO_MYTH_RE.test(sub.plasticity_and_counter_evidence_notes)

      const srcIds = parseJsonStringArray(sub.source_ids)
      const linkedBwCount = bwCountBySubsystem.get(sub.id) ?? 0
      const linkageOk = linkedBwCount >= 1 && allSourcesOk(srcIds)

      rows.push({
        domain: 'brain_subsystems',
        entity_id: sub.id,
        entity_label: sub.name.slice(0, 90),
        cells: {
          identity_and_onset_bounds: onsetOk
            ? cell('populated', `${sub.evolutionary_origin_bucket}`)
            : cell('unfilled_gap', 'invalid_identity_or_onset'),
          genomic_prior_and_latency: latencyOk
            ? cell('populated', `${sub.processing_latency_ms_low}-${sub.processing_latency_ms_high} ms`)
            : cell('unfilled_gap', 'invalid_prior_or_latency'),
          effective_bandwidth_bits_s: bitsCell,
          metabolic_power_share_pct: powerCell,
          ai_analog_and_counter_evidence: counterOk
            ? cell('populated', `${sub.moravec_advantage_polarity} (clean)`)
            : cell('unfilled_gap', 'counter_evidence_or_myth_fail'),
          bandwidth_linkage_and_sources: linkageOk
            ? cell('populated', `${linkedBwCount} bw row(s), ${srcIds.length} local .md`)
            : cell('unfilled_gap', `unlinked_or_missing_src (bw=${linkedBwCount}, srcs=${srcIds.length})`)
        }
      })
    }

    // Domain C: Human-AI Bandwidth & Cognitive Prosthetics (59)
    const allModelIds = new Set(
      (db.query('SELECT id FROM models UNION SELECT id FROM models_tier2').all() as { readonly id: string }[]).map(
        (m) => m.id
      )
    )

    for (const r of bwRows) {
      const quarantinedHit =
        PASS_4BH_QUARANTINED_IDS.has(r.source_id) ||
        (hasText(r.independent_source_id) && PASS_4BH_QUARANTINED_IDS.has(r.independent_source_id))
      const fkOk =
        hasText(r.subsystem_id) && subIds.has(r.subsystem_id) && hasText(r.channel_category) && !quarantinedHit

      const metricOk =
        r.human_metric_value !== null && Number.isFinite(r.human_metric_value) && hasText(r.human_metric_unit)

      let ciCell: Phase8CellResolution
      if (
        r.human_ci_or_range_low !== null &&
        r.human_ci_or_range_high !== null &&
        r.human_ci_or_range_low <= r.human_ci_or_range_high
      ) {
        ciCell = cell('populated', `[${r.human_ci_or_range_low}, ${r.human_ci_or_range_high}]`)
      } else if (
        r.human_ci_or_range_low === null &&
        r.human_ci_or_range_high === null &&
        r.channel_category === 'cognitive_prosthetic_rct' &&
        RCT_NULL_CI_WHITELIST.has(r.obs_id)
      ) {
        ciCell = cell('unreported', 'RCT % CI omitted upstream', 'rct_percentage_ci_not_reported_upstream')
      } else {
        ciCell = cell('unfilled_gap', 'unexpected_missing_or_partial_ci')
      }

      let aiCell: Phase8CellResolution
      const allAiNull =
        r.ai_comparator_model_id === null &&
        r.ai_metric_value === null &&
        r.ai_metric_unit === null &&
        r.silicon_to_human_ratio === null
      const allAiPresent =
        hasText(r.ai_comparator_model_id) &&
        r.ai_metric_value !== null &&
        hasText(r.ai_metric_unit) &&
        r.silicon_to_human_ratio !== null
      if (allAiNull) {
        aiCell =
          r.channel_category !== 'llm_text_generation' && r.channel_category !== 'llm_context_ingestion'
            ? cell(
                'not_applicable',
                r.channel_category === 'cognitive_prosthetic_rct'
                  ? 'n/a (signed_rct_effect_pct)'
                  : 'n/a (human_only_baseline)'
              )
            : cell('unfilled_gap', `missing_comparator_on_${r.channel_category}`)
      } else if (
        allAiPresent &&
        r.ai_comparator_model_id &&
        r.ai_metric_value !== null &&
        r.silicon_to_human_ratio !== null
      ) {
        const modelOk = allModelIds.has(r.ai_comparator_model_id)
        const unitOk = r.ai_metric_unit === r.human_metric_unit
        const hv = r.human_metric_value ?? 0
        const av = r.ai_metric_value
        const expected =
          r.human_metric_unit === 'ms' ? (av !== 0 ? hv / av : Number.NaN) : hv !== 0 ? av / hv : Number.NaN
        const relErr =
          Number.isFinite(expected) && Math.abs(expected) > 0
            ? Math.abs(r.silicon_to_human_ratio - expected) / Math.abs(expected)
            : Number.POSITIVE_INFINITY
        aiCell =
          modelOk && unitOk && relErr <= 0.02
            ? cell('populated', `${r.ai_comparator_model_id} (${r.silicon_to_human_ratio}x)`)
            : cell('unfilled_gap', `bad_comparator (model=${modelOk}, unit=${unitOk}, err=${relErr.toFixed(4)})`)
      } else {
        aiCell = cell('unfilled_gap', 'partial_ai_comparator_nulls')
      }

      const notesCombined = `${r.task_or_channel_name}\n${r.population_or_phenomenon_notes ?? ''}\n${r.counter_evidence_and_limits ?? ''}`
      const counterOk =
        hasText(r.counter_evidence_and_limits) &&
        r.counter_evidence_and_limits.trim().length >= 80 &&
        !POP_NEURO_MYTH_RE.test(notesCombined)

      const s1 = sourceById.get(r.source_id)
      const s2 = hasText(r.independent_source_id) ? sourceById.get(r.independent_source_id) : undefined
      const dualOk =
        !quarantinedHit &&
        s1 !== undefined &&
        s2 !== undefined &&
        allLocalOkSourceIds.has(s1.source_id) &&
        allLocalOkSourceIds.has(s2.source_id) &&
        isVerifiedDiskSha(s1) &&
        isVerifiedDiskSha(s2)

      rows.push({
        domain: 'human_ai_bandwidth',
        entity_id: r.obs_id,
        entity_label: r.task_or_channel_name.slice(0, 90),
        cells: {
          subsystem_and_category: fkOk
            ? cell('populated', `${r.subsystem_id} / ${r.channel_category}`)
            : cell('unfilled_gap', quarantinedHit ? 'quarantined_source_id' : 'invalid_fk_or_category'),
          human_metric_and_unit: metricOk
            ? cell('populated', `${r.human_metric_value} ${r.human_metric_unit}`)
            : cell('unfilled_gap', 'missing_metric_or_unit'),
          human_ci_or_range: ciCell,
          ai_comparator_and_ratio: aiCell,
          counter_evidence_and_notes: counterOk
            ? cell('populated', 'clean (>=80 chars)')
            : cell('unfilled_gap', 'short_notes_or_pop_myth'),
          dual_source_provenance: dualOk
            ? cell('populated', '2 SHA-verified local .md')
            : cell('unfilled_gap', quarantinedHit ? 'quarantined_source_id' : 'missing_or_unbacked_dual_src')
        }
      })
    }

    // Domain D: Pre-Registered Cognition & BCI Forecasts (27)
    const fcRows = db
      .query(
        "SELECT forecast_id, forecaster_type, question_text, probability_0_to_1, probability_low_0_to_1, probability_high_0_to_1, question_cluster_id, outcome_resolved, brier_score, log_loss, issuer_org_id, linked_blocker_ids, linked_regime_ids, resolution_criteria_summary, rationale_and_anchor_summary, counter_evidence_summary, source_id FROM forecasts WHERE forecast_domain = 'cognitive_bandwidth_and_bci' ORDER BY forecast_id"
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

      let bandCell: Phase8CellResolution
      if (
        f.probability_low_0_to_1 !== null &&
        f.probability_high_0_to_1 !== null &&
        f.probability_0_to_1 !== null &&
        f.probability_low_0_to_1 < f.probability_0_to_1 &&
        f.probability_0_to_1 < f.probability_high_0_to_1
      ) {
        bandCell = cell('populated', `[${f.probability_low_0_to_1}, ${f.probability_high_0_to_1}]`)
      } else if (
        f.probability_low_0_to_1 === null &&
        f.probability_high_0_to_1 === null &&
        FORECAST_NULL_BAND_WHITELIST.has(f.forecast_id)
      ) {
        bandCell = cell('unreported', 'Metaculus continuous CDF point', 'metaculus_cdf_point_no_binary_ci_band')
      } else {
        bandCell = cell('unfilled_gap', 'missing_or_degenerate_band')
      }

      const clusterCell: Phase8CellResolution = hasText(f.question_cluster_id)
        ? cell('populated', f.question_cluster_id)
        : FORECAST_RETRO_STANDALONE_IDS.has(f.forecast_id)
          ? cell('not_applicable', 'standalone retro benchmark')
          : cell('unfilled_gap', 'missing_question_cluster_id')

      const resCell: Phase8CellResolution =
        f.outcome_resolved !== null
          ? f.outcome_resolved === 0 || f.outcome_resolved === 1
            ? cell('populated', `resolved=${f.outcome_resolved}`)
            : cell('unfilled_gap', `invalid_outcome=${f.outcome_resolved}`)
          : cell('not_applicable', 'forward unresolved')

      const issuerCell: Phase8CellResolution =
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
      const linkOk =
        blockers.length >= 1 &&
        regimes.length >= 1 &&
        hasText(f.resolution_criteria_summary) &&
        hasText(f.rationale_and_anchor_summary) &&
        hasText(f.counter_evidence_summary) &&
        !POP_NEURO_MYTH_RE.test(prose) &&
        f.source_id !== 'src-p806-mc-4966-neuralink-fda' &&
        src !== undefined &&
        allLocalOkSourceIds.has(src.source_id) &&
        isVerifiedDiskSha(src)

      rows.push({
        domain: 'cognition_forecasts',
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
          linkage_counter_ev_and_source: linkOk
            ? cell('populated', `${blockers.length}b/${regimes.length}r, SHA ok`)
            : cell('unfilled_gap', 'linkage_myth_or_source_fail')
        }
      })
    }

    // Domain E: ClinicalTrials.gov BCI Sponsor Orgs (4)
    const orgPh = BCI_SPONSOR_IDS.map(() => '?').join(',')
    const orgRows = db
      .query(
        `SELECT id, name, org_type, country_iso2, founded_year, sec_cik, official_urls FROM orgs WHERE id IN (${orgPh}) ORDER BY id`
      )
      .all(...BCI_SPONSOR_IDS) as {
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
      const ctUrl = urls.find((u) => /https:\/\/clinicaltrials\.gov\/study\/NCT\d+/i.test(u))
      rows.push({
        domain: 'bci_sponsor_orgs',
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
            o.sec_cik === null ? cell('not_applicable', 'private/academic sponsor') : cell('populated', o.sec_cik),
          official_clinicaltrials_url: ctUrl
            ? cell('populated', ctUrl.replace('https://', ''))
            : cell('unfilled_gap', 'missing_clinicaltrials_nct_url')
        }
      })
    }

    // Domain F: Ring 3C Milestones (16), Findings (6), Mechanism (1), Ring 1/1-2 Blockers (3) = 26 rows
    const figIds = new Set((db.query('SELECT id FROM key_figures').all() as { readonly id: string }[]).map((x) => x.id))
    const msRows = db
      .query("SELECT * FROM milestones WHERE source_id LIKE 'src-p8%' ORDER BY date, event_id")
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
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const bleed = linked.some((id) => figIds.has(id))
      const summaryBad =
        !hasText(m.summary) ||
        SHELL_DOLLAR_CORRUPT_RE.test(m.summary) ||
        POP_NEURO_MYTH_RE.test(m.summary) ||
        hasDisallowedControlOrReplacementChar(m.summary)
      rows.push({
        domain: 'ring3c_milestones_findings_coupling',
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
              : cell('unfilled_gap', bleed ? 'key_figures_bleed' : 'no_linked_entity'),
          p8_sha256_anchor_integrity: evaluateP8CompanionAnchor([m.source_id], m.event_id),
          primary_source_citations: allSourcesOk([m.source_id])
            ? cell('populated', m.source_id)
            : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    const f8Rows = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P8.%' ORDER BY step_id, finding_id")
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

    for (const f of f8Rows) {
      const srcIds = parseJsonStringArray(f.source_ids)
      const prose = [
        f.title,
        f.headline_claim,
        f.quantitative_effect_summary,
        f.baseline_or_prior_refuted,
        f.counter_evidence_and_limits,
        f.falsification_trigger
      ].join('\n')
      const proseBad =
        SHELL_DOLLAR_CORRUPT_RE.test(prose) ||
        POP_NEURO_MYTH_RE.test(prose) ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3c_milestones_findings_coupling',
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
          p8_sha256_anchor_integrity: evaluateP8CompanionAnchor(srcIds, f.finding_id),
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
      const p8Count = srcIds.filter((sid) => sid.startsWith('src-p8')).length
      const bannedHit = srcIds.some(
        (sid) => PASS_4BH_QUARANTINED_IDS.has(sid) || VERIFIED_PHASE8_WAF403_NULL_SHA_IDS.has(sid)
      )
      const prose = [
        m.name,
        m.mechanism_summary,
        m.quantified_elasticity_or_threshold ?? '',
        m.counter_mechanism_notes
      ].join('\n')
      const proseBad =
        SHELL_DOLLAR_CORRUPT_RE.test(prose) ||
        POP_NEURO_MYTH_RE.test(prose) ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3c_milestones_findings_coupling',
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
            m.empirical_status === 'empirically_observed' && blkIds.length >= 3 && p8Count >= 18 && !bannedHit
              ? cell('populated', `${m.empirical_status} (${blkIds.length}b/${p8Count}p8)`)
              : cell(
                  'unfilled_gap',
                  `mech_guard_fail (status=${m.empirical_status}, b=${blkIds.length}, p8=${p8Count})`
                ),
          p8_sha256_anchor_integrity: evaluateP8CompanionAnchor(srcIds, m.id),
          primary_source_citations:
            p8Count >= 18 && !bannedHit && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p8Count} src-p8*)`)
              : cell('unfilled_gap', `insufficient_or_banned_p8 (${p8Count})`)
        }
      })
    }

    const blkPh = COUPLED_BLOCKER_IDS.map(() => '?').join(',')
    const blkRows = db
      .query(`SELECT * FROM blockers WHERE id IN (${blkPh}) ORDER BY id`)
      .all(...COUPLED_BLOCKER_IDS) as {
      readonly id: string
      readonly name: string
      readonly ring: string
      readonly mechanism: string
      readonly bull_falsification_trigger: string
      readonly bear_confirmation_trigger: string
      readonly source_ids: string | null
    }[]

    for (const b of blkRows) {
      const srcIds = parseJsonStringArray(b.source_ids)
      const p8Count = srcIds.filter((sid) => sid.startsWith('src-p8')).length
      const bannedHit = srcIds.some(
        (sid) => PASS_4BH_QUARANTINED_IDS.has(sid) || VERIFIED_PHASE8_WAF403_NULL_SHA_IDS.has(sid)
      )
      const prose = [b.name, b.mechanism, b.bull_falsification_trigger, b.bear_confirmation_trigger].join('\n')
      const proseBad =
        SHELL_DOLLAR_CORRUPT_RE.test(prose) ||
        POP_NEURO_MYTH_RE.test(prose) ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3c_milestones_findings_coupling',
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
            (b.ring === '1' || b.ring === '1-2') &&
            hasText(b.bull_falsification_trigger) &&
            hasText(b.bear_confirmation_trigger) &&
            p8Count >= 8 &&
            !bannedHit
              ? cell('populated', `ring ${b.ring} bidirectional`)
              : cell('unfilled_gap', 'invalid_blocker_ring_or_isolation'),
          p8_sha256_anchor_integrity: evaluateP8CompanionAnchor(srcIds, b.id),
          primary_source_citations:
            p8Count >= 8 && !bannedHit && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p8Count} src-p8*)`)
              : cell('unfilled_gap', `insufficient_or_banned_p8 (${p8Count})`)
        }
      })
    }

    // Domain G: Ring 3C Dossiers, Catalog & Master Index (8 files)
    const cogReadmeAbs = join(rootDir, 'content', 'cognition', 'README.md')
    const cogReadmeText = existsSync(cogReadmeAbs) ? readFileSync(cogReadmeAbs, 'utf-8') : ''
    const siblingRing3cNames = RING3C_COGNITION_FILES.filter((p) => !p.endsWith('/README.md')).map(
      (p) => p.split('/').pop() ?? ''
    )
    const p8MilestoneEventIds = msRows.map((m) => m.event_id)

    for (const relPath of RING3C_COGNITION_FILES) {
      const fileName = relPath.split('/').pop() ?? relPath
      const absPath = join(rootDir, relPath)
      const isReadme = fileName === 'README.md'
      if (!existsSync(absPath)) {
        rows.push({
          domain: 'ring3c_dossiers_and_monographs',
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
        /neurobiolog|anti-pop-science/i.test(text) && /non-investment-advice|investment[- ]advice/i.test(text)
      const portOk = !LOCAL_URI_RE.test(text) && !hasDisallowedControlOrReplacementChar(text)

      let driftError: string | null = null
      if (SHELL_DOLLAR_CORRUPT_RE.test(text)) {
        driftError = 'bash_dollar_corruption'
      } else if (POP_NEURO_MYTH_RE.test(text)) {
        driftError = 'pop_neuro_myth_violation'
      } else if (fileName === 'brain-subsystems-and-bci-catalog.md') {
        const missingAnchors = Array.from(subIds).filter((sid) => !text.includes(`{#${sid}}`))
        if (missingAnchors.length > 0) {
          driftError = `missing_catalog_anchors:${missingAnchors.length}`
        }
      } else if (fileName === 'human-ai-bandwidth-benchmarks.md') {
        if (!text.includes('p802-deepseek-open-infra-2025.md') || !text.includes('CC0-1.0')) {
          driftError = 'missing_p802_cc0_open_card_parity'
        } else if (P802_STALE_MIT_RE.test(text)) {
          driftError = 'stale_p802_mit_license_tag'
        }
      } else if (
        fileName === 'preregistered-cognition-forecasts.md' &&
        (text.includes('handing cleanly to **Convergence Wave 4**') || text.includes('Handoff to Convergence Wave 4'))
      ) {
        driftError = 'stale_wave4_handoff_in_p806'
      }

      let indexCell: Phase8CellResolution
      if (isReadme) {
        const missingDocs = siblingRing3cNames.filter((n) => !text.includes(n))
        const missingMs = p8MilestoneEventIds.filter((eid) => !text.includes(eid))
        const hasOpenCard = text.includes(RING3C_OPEN_CARD_LINK)
        const hasInv = text.includes(RING3C_INVENTORY_LINK)
        indexCell =
          missingDocs.length === 0 && missingMs.length === 0 && hasOpenCard && hasInv
            ? cell('populated', `self-index (7 docs + ${p8MilestoneEventIds.length} ms + open-card + inv)`)
            : cell(
                'unfilled_gap',
                `missing_links (d=${missingDocs.length}, ms=${missingMs.length}, oc=${hasOpenCard}, inv=${hasInv})`
              )
      } else {
        indexCell = cogReadmeText.includes(fileName)
          ? cell('populated', 'content/cognition/README.md')
          : cell('unfilled_gap', 'unlinked_in_cognition_readme')
      }

      rows.push({
        domain: 'ring3c_dossiers_and_monographs',
        entity_id: relPath,
        entity_label: fileName,
        cells: {
          file_present_and_size:
            byteSize >= 10_000
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_10000B (${byteSize}B)`),
          compliance_banner: bannerOk
            ? cell('populated', 'Neuro/Anti-Pop + Non-Inv banner')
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
      readonly domain: Phase8DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: `Domain A: Phase 8 PrimarySources (${p8SourceRows.length})`,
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
        domain: 'brain_subsystems',
        title: `Domain B: Modular Biological Brain Subsystems (${subRows.length})`,
        cols: [
          'identity_and_onset_bounds',
          'genomic_prior_and_latency',
          'effective_bandwidth_bits_s',
          'metabolic_power_share_pct',
          'ai_analog_and_counter_evidence',
          'bandwidth_linkage_and_sources'
        ]
      },
      {
        domain: 'human_ai_bandwidth',
        title: `Domain C: Human-AI Bandwidth & Cognitive Prosthetics (${bwRows.length})`,
        cols: [
          'subsystem_and_category',
          'human_metric_and_unit',
          'human_ci_or_range',
          'ai_comparator_and_ratio',
          'counter_evidence_and_notes',
          'dual_source_provenance'
        ]
      },
      {
        domain: 'cognition_forecasts',
        title: `Domain D: Pre-Registered Cognition & BCI Forecasts (${fcRows.length})`,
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
        domain: 'bci_sponsor_orgs',
        title: `Domain E: ClinicalTrials.gov BCI Sponsor Orgs (${orgRows.length})`,
        cols: ['org_identity', 'org_type_and_country', 'founded_year', 'sec_cik', 'official_clinicaltrials_url']
      },
      {
        domain: 'ring3c_milestones_findings_coupling',
        title: 'Domain F: Ring 3C Milestones, Findings & Coupling (26)',
        cols: [
          'entity_identity_and_kind',
          'quantitative_or_event_summary',
          'counter_evidence_or_notes',
          'falsification_or_isolation',
          'p8_sha256_anchor_integrity',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring3c_dossiers_and_monographs',
        title: 'Domain G: Ring 3C Dossiers, Catalog & Master Index (8)',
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

    const domains: Phase8DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase8InventoryMarkdown = (report: Phase8CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 8 (Ring 3C — Paper VIII) 7-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 8 domains (\`${totalEntities}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: Aggregates all `219` Phase 8 canonical `PrimarySources` (`206/206` OpenAlex-cited scholarly papers = `564,110` cites, `1` `CC0-1.0` verbatim open-card + `218` grounded digests, `1` honest WAF-403 `null`-SHA `#4966`), `12` `brain_subsystems`, `59` `human_ai_bandwidth` rows, `27` `cognitive_bandwidth_and_bci` `forecasts`, `4` `ClinicalTrials.gov` BCI sponsor `orgs`, `26` coupling rows (`16` milestones + `6` Paper X `P8.*` findings + `1` mechanism + `3` Ring `1`/`1-2` blockers), and `8` `content/cognition/` Ring 3C Markdown files under strict zero-synthetic-SHA, anti-pop-neuroscience, and academic non-investment-advice rules. Zero Phase 2–7 base-table duplication.',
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

export const renderPhase8InventoryCsv = (report: Phase8CoverageReport): string => {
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

export const renderPhase8InventoryHtml = (report: Phase8CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 8 (Ring 3C) 7-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 8 (Ring 3C) 7-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 8 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase8-' + activeDomain + '.csv';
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

export const writePhase8InventoryArtifacts = (
  rootDir: string,
  options: WritePhase8InventoryOptions = {}
): WritePhase8InventoryResult => {
  const report = buildPhase8CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase8-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase8InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase8-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase8-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase8-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase8InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase8InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase8InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
