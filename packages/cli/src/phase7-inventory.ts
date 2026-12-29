import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase7SourceIds,
  extractScholarlyLookupKey,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE7_EXPLICIT_OPENALEX_LOOKUPS
} from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase7UnreportedReason =
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'
  | 'unindexed_working_paper_pdf'
  | 'imf_fpp_no_10y_yield_series'
  | 'imf_fpp_fiscal_flow_absent'
  | 'oecd_revenue_stats_unreported_economy'
  | 'sipri_uae_post_2014_omitted'
  | 'no_line_item_sovereign_ai_budget_disclosed'
  | 'waf_blocked_403_companion_source'
  | 'usgs_mcs2026_quartz_global_table_omitted'
  | 'wb_wdi_msti_rd_absent_for_w1_pwt_entity'
  | 'oecd_msti_wdi_researchers_unreported'
  | 'wb_wdi_patents_absent_for_entity'

export type Phase7DomainId =
  | 'sources'
  | 'long_waves'
  | 'sovereign_macro_panel'
  | 'demographics_fiscal_panel'
  | 'defense_budgets_panel'
  | 'china_spof_and_usgs_minerals'
  | 'metascience_tfp_panel'
  | 'stem_credentials_panel'
  | 'ring3a_milestones_findings_coupling'
  | 'ring3a_dossiers_and_monographs'

export interface Phase7CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase7UnreportedReason | null
  readonly display: string
}

export interface Phase7AuditRow {
  readonly domain: Phase7DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase7CellResolution>>
}

export interface Phase7DomainSummary {
  readonly domain: Phase7DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase7CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase7DomainSummary[]
  readonly rows: readonly Phase7AuditRow[]
}

export interface Phase7InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase7InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase7InventoryResult {
  readonly report: Phase7CoverageReport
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
  reason: Phase7UnreportedReason | null = null
): Phase7CellResolution => ({ state, reason, display })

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
const RESERVED_CN_2026_RE = /\*\(Reserved\)\*[^\n]*CN 2026|CN 2026[^\n]*\*\(Reserved\)\*/i

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const VERIFIED_PHASE7_WAF403_NULL_SHA_IDS: ReadonlySet<string> = new Set(['src-p703-dod-fy2026-budget-overview'])

const UNINDEXED_WORKING_PAPER_PDF_IDS: ReadonlySet<string> = new Set(['src-p706-stanford-canaries-2025'])

const NO_10Y_YIELD_ECONOMIES: ReadonlySet<string> = new Set(['AE', 'SA', 'SG', 'TW'])
const NO_FPP_FLOW_ECONOMIES: ReadonlySet<string> = new Set(['SG', 'TW'])
const NON_JST_ECONOMIES: ReadonlySet<string> = new Set([
  'AE',
  'CN',
  'IL',
  'IN',
  'KR',
  'PL',
  'RU',
  'SA',
  'SG',
  'TR',
  'TW',
  'UA'
])

const NON_WPP_DEMO_ENTITIES: ReadonlySet<string> = new Set(['OECD'])
const NON_TAX_DEMO_BLOCS: ReadonlySet<string> = new Set(['EU', 'GLOBAL', 'SSA'])
const UNREPORTED_OECD_TAX_ECONOMIES: ReadonlySet<string> = new Set(['AE', 'ET', 'IN', 'RU', 'SA', 'TW', 'UA'])

const SIPRI_UAE_OMITTED_ENTITIES: ReadonlySet<string> = new Set(['AE'])
const DEFENSE_CONST_NA_ENTITIES: ReadonlySet<string> = new Set(['EU'])
const DEFENSE_AI_NA_ENTITIES: ReadonlySet<string> = new Set(['GLOBAL'])
const NO_SOVEREIGN_AI_BUDGET_ENTITIES: ReadonlySet<string> = new Set([
  'AU',
  'DE',
  'ES',
  'FR',
  'IL',
  'IT',
  'JP',
  'KR',
  'NL',
  'NO',
  'PL',
  'RU',
  'SE',
  'SG',
  'TR',
  'TW',
  'UA'
])

const USGS_MINERAL_SPOF_IDS: ReadonlySet<string> = new Set([
  'copper-supply',
  'gallium-germanium',
  'japan-wafers-photoresists',
  'ndfeb-rare-earth-magnets',
  'spruce-pine-quartz'
])
const USGS_QUARTZ_OMITTED_SPOF_IDS: ReadonlySet<string> = new Set(['spruce-pine-quartz'])

const NON_PWT_TFP_ENTITIES: ReadonlySet<string> = new Set(['EU', 'GLOBAL'])
const UNREPORTED_RD_ENTITIES: ReadonlySet<string> = new Set(['SA', 'UA'])
const UNREPORTED_RESEARCHER_ENTITIES: ReadonlySet<string> = new Set(['IL', 'SA', 'UA'])
const NON_PATENT_ENTITIES: ReadonlySet<string> = new Set(['EU'])
const UNREPORTED_PATENT_ENTITIES: ReadonlySet<string> = new Set(['NO', 'SA', 'TR', 'TW', 'UA'])
const FRONTIER_OVERLAY_ENTITIES: ReadonlySet<string> = new Set(['US', 'GLOBAL'])

const COUPLED_MECHANISM_IDS: readonly string[] = [
  'mech-deflation-capex-margin-squeeze',
  'mech-dual-front-displacement-fiscal-contraction',
  'mech-spof-geopolitics-vs-defense-floor'
]

const COUPLED_BLOCKER_IDS: readonly string[] = ['blk/geopolitical-chokepoint-shock', 'blk/macro-demand-fiscal-shock']

const RING3A_OPEN_CARD_LINKS: readonly string[] = [
  '../sources/open-cards/p704-github-vllm-ascend.md',
  '../sources/open-cards/p704-github-deepseek-v3.md',
  '../sources/open-cards/p704-github-qwen3.md'
]

export const RING3A_MACRO_FILES: readonly string[] = [
  'content/macro/README.md',
  'content/macro/sovereign-debt-fiscal-headroom-1870-2026.md',
  'content/macro/demographics-labor-tax-collision-1950-2100.md',
  'content/macro/sovereign-defense-floor-1949-2026.md',
  'content/macro/china-sovereign-silicon-open-weight-weapon.md',
  'content/macro/metascience-tfp-and-critical-minerals-1950-2026.md',
  'content/macro/long-duree-geopolitics-and-metascience.md',
  'content/macro/long-waves-and-stem-credential-catalog.md'
]

export const buildPhase7CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase7InventoryOptions = {}
): Phase7CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase7AuditRow[] = []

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

    const evaluateP7CompanionAnchor = (allIds: readonly string[]): Phase7CellResolution => {
      const p7Ids = allIds.filter((id) => id.startsWith('src-p7'))
      if (p7Ids.length === 0) {
        return cell('unfilled_gap', 'no_p7_source_anchor')
      }
      // Verify zero synthetic SHA, repeated-char SHA, or cached 404/410 across ALL linked sources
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

      let verifiedP7 = 0
      let nullWafP7 = 0
      for (const sid of p7Ids) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_p7_source:${sid}`)
        if (src.content_sha256 === null) {
          const cachedStatus = latestHttpStatusByUrl.get(src.canonical_url)
          if (cachedStatus === 403 || cachedStatus === 429 || VERIFIED_PHASE7_WAF403_NULL_SHA_IDS.has(sid)) {
            nullWafP7 += 1
          } else {
            return cell('unfilled_gap', `unallowlisted_null_sha:${sid}`)
          }
        } else if (isVerifiedDiskSha(src)) {
          verifiedP7 += 1
        } else {
          return cell('unfilled_gap', `unbacked_p7_sha:${sid}`)
        }
      }
      if (verifiedP7 === 0) {
        return cell('unfilled_gap', `zero_verified_p7_shas (0/${p7Ids.length})`)
      }
      if (nullWafP7 > 0) {
        return cell(
          'unreported',
          `${verifiedP7}/${p7Ids.length} src-p7 SHA + ${nullWafP7} WAF-403`,
          'waf_blocked_403_companion_source'
        )
      }
      return cell('populated', `${verifiedP7}/${p7Ids.length} src-p7 SHA-verified`)
    }

    const catalogAbs = join(rootDir, 'content', 'macro', 'long-waves-and-stem-credential-catalog.md')
    const catalogText = existsSync(catalogAbs) ? readFileSync(catalogAbs, 'utf-8') : ''

    // Domain A: Phase 7 PrimarySources (104)
    const p7Ids = Array.from(computePhase7SourceIds(rootDir)).sort()
    const ph = p7Ids.map(() => '?').join(',')
    const p7SourceRows = (
      p7Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`
            )
            .all(...p7Ids)
        : []
    ) as SourceRow[]

    for (const s of p7SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)

      const gradeCell: Phase7CellResolution =
        s.storage_mode === 'full_markdown_snapshot' && localOk
          ? cell('populated', 'A_verbatim_open_card')
          : !isBareRootUrl(s.canonical_url)
            ? cell('populated', 'B_dedicated_primary_url')
            : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase7CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase7CellResolution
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
        } else if (cachedStatus === 403 || VERIFIED_PHASE7_WAF403_NULL_SHA_IDS.has(s.source_id)) {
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

      let citCell: Phase7CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', 'n/a (non-paper)')
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else if (
        UNINDEXED_WORKING_PAPER_PDF_IDS.has(s.source_id) &&
        extractScholarlyLookupKey(s.canonical_url) === null &&
        !Object.hasOwn(PHASE7_EXPLICIT_OPENALEX_LOOKUPS, s.source_id)
      ) {
        citCell = cell('unreported', 'unindexed working paper PDF', 'unindexed_working_paper_pdf')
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

    // Domain B: Kondratiev / Perez Long Waves (7)
    const waveRows = db
      .query(
        'SELECT id, wave_number, name, core_gpt_technology, installation_start_year, turning_point_year, deployment_end_year, dominant_hegemon, institutional_reforms_required FROM long_waves ORDER BY wave_number, id'
      )
      .all() as {
      readonly id: string
      readonly wave_number: number
      readonly name: string
      readonly core_gpt_technology: string | null
      readonly installation_start_year: number | null
      readonly turning_point_year: number | null
      readonly deployment_end_year: number | null
      readonly dominant_hegemon: string | null
      readonly institutional_reforms_required: string | null
    }[]

    for (const w of waveRows) {
      let chronologyCell: Phase7CellResolution
      if (w.id === 'wave-6-ai-biotech-energy') {
        chronologyCell =
          w.turning_point_year === null && w.deployment_end_year === null
            ? cell('not_applicable', 'ongoing (right-censored)')
            : cell('unfilled_gap', `premature_closed_wave6 (${w.turning_point_year}/${w.deployment_end_year})`)
      } else if (
        w.installation_start_year !== null &&
        w.turning_point_year !== null &&
        w.deployment_end_year !== null &&
        w.installation_start_year <= w.turning_point_year &&
        w.turning_point_year <= w.deployment_end_year
      ) {
        chronologyCell = cell('populated', `${w.turning_point_year} -> ${w.deployment_end_year}`)
      } else {
        chronologyCell = cell('unfilled_gap', 'invalid_wave_chronology')
      }

      rows.push({
        domain: 'long_waves',
        entity_id: w.id,
        entity_label: `Wave ${w.wave_number}: ${w.name}`,
        cells: {
          identity_and_gpt:
            hasText(w.name) && hasText(w.core_gpt_technology)
              ? cell('populated', `Wave ${w.wave_number}`)
              : cell('unfilled_gap', 'missing_name_or_gpt'),
          installation_start_year:
            w.installation_start_year !== null
              ? cell('populated', String(w.installation_start_year))
              : cell('unfilled_gap', 'missing_start_year'),
          wave_chronology_closed: chronologyCell,
          dominant_hegemon: hasText(w.dominant_hegemon)
            ? cell('populated', w.dominant_hegemon.slice(0, 48))
            : cell('unfilled_gap', 'missing_hegemon'),
          institutional_reforms: hasText(w.institutional_reforms_required)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_reforms'),
          catalog_anchor: catalogText.includes(`{#${w.id}}`)
            ? cell('populated', `{#${w.id}}`)
            : cell('unfilled_gap', 'missing_catalog_anchor')
        }
      })
    }

    // Domain C: Sovereign Macro Panel (30 economies aggregating 4,048 rows)
    const smSrcRows = db.query('SELECT country_iso2, source_id, secondary_source_ids FROM sovereign_macro').all() as {
      readonly country_iso2: string
      readonly source_id: string
      readonly secondary_source_ids: string | null
    }[]
    const smSrcsByIso = new Map<string, Set<string>>()
    for (const r of smSrcRows) {
      const set = smSrcsByIso.get(r.country_iso2) ?? new Set<string>()
      set.add(r.source_id)
      for (const s2 of parseJsonStringArray(r.secondary_source_ids)) set.add(s2)
      smSrcsByIso.set(r.country_iso2, set)
    }

    const smRows = db
      .query(
        `SELECT country_iso2,
          COUNT(*) AS n,
          MAX(CASE WHEN year = 2026 AND public_debt_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS has_2026_debt,
          SUM(CASE WHEN gdp_per_capita_ppp IS NOT NULL THEN 1 ELSE 0 END) AS ppp_n,
          SUM(CASE WHEN real_long_rate_pct IS NOT NULL THEN 1 ELSE 0 END) AS r10_n,
          SUM(CASE WHEN interest_payments_pct_gdp IS NOT NULL OR primary_balance_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS fpp_n,
          MAX(CASE WHEN crisis_series_covered = 1 THEN 1 ELSE 0 END) AS jst_cov,
          SUM(CASE WHEN year > 2022 AND gdp_per_capita_ppp IS NOT NULL THEN 1 ELSE 0 END) AS bad_ppp,
          SUM(CASE WHEN year > 2024 AND interest_payments_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS bad_int,
          SUM(CASE WHEN crisis_series_covered = 0 AND financial_crisis_flag = 1 THEN 1 ELSE 0 END) AS bad_crisis
        FROM sovereign_macro GROUP BY country_iso2 ORDER BY country_iso2`
      )
      .all() as {
      readonly country_iso2: string
      readonly n: number
      readonly has_2026_debt: number
      readonly ppp_n: number
      readonly r10_n: number
      readonly fpp_n: number
      readonly jst_cov: number
      readonly bad_ppp: number
      readonly bad_int: number
      readonly bad_crisis: number
    }[]

    for (const r of smRows) {
      const srcs = Array.from(smSrcsByIso.get(r.country_iso2) ?? [])
      const hygieneOk = r.bad_ppp === 0 && r.bad_int === 0 && r.bad_crisis === 0 && allSourcesOk(srcs)
      const r10Cell: Phase7CellResolution =
        r.r10_n > 0
          ? cell('populated', `${r.r10_n} yrs`)
          : NO_10Y_YIELD_ECONOMIES.has(r.country_iso2)
            ? cell('unreported', 'no 10Y yield series in IMF FPP', 'imf_fpp_no_10y_yield_series')
            : cell('unfilled_gap', 'unexpected_missing_10y_yield')
      const fppCell: Phase7CellResolution =
        r.fpp_n > 0
          ? cell('populated', `${r.fpp_n} yrs`)
          : NO_FPP_FLOW_ECONOMIES.has(r.country_iso2)
            ? cell('unreported', 'no fiscal flow series in IMF FPP', 'imf_fpp_fiscal_flow_absent')
            : cell('unfilled_gap', 'unexpected_missing_fpp_flow')
      const jstCell: Phase7CellResolution =
        r.jst_cov === 1
          ? cell('populated', 'JST crisis covered')
          : NON_JST_ECONOMIES.has(r.country_iso2)
            ? cell('not_applicable', 'non-JST economy')
            : cell('unfilled_gap', 'missing_jst_crisis_coverage')

      rows.push({
        domain: 'sovereign_macro_panel',
        entity_id: r.country_iso2,
        entity_label: `${r.country_iso2} (${r.n} rows)`,
        cells: {
          debt_2026_coverage:
            r.has_2026_debt === 1 ? cell('populated', '2026 WEO present') : cell('unfilled_gap', 'missing_2026_debt'),
          maddison_ppp_series:
            r.ppp_n > 0 ? cell('populated', `${r.ppp_n} yrs`) : cell('unfilled_gap', 'missing_maddison_ppp'),
          real_long_rate_10y: r10Cell,
          fpp_interest_primary_balance: fppCell,
          jst_crisis_coverage: jstCell,
          basis_and_source_hygiene: hygieneOk
            ? cell('populated', `${srcs.length} local .md, clean`)
            : cell('unfilled_gap', `hygiene_or_source_fail (${r.bad_ppp}/${r.bad_int}/${r.bad_crisis})`)
        }
      })
    }

    // Domain D: Demographics & OECD Fiscal Panel (44 entities aggregating 6,554 rows)
    const dfSrcRows = db
      .query('SELECT country_iso2, source_id, secondary_source_ids FROM demographics_fiscal')
      .all() as {
      readonly country_iso2: string
      readonly source_id: string
      readonly secondary_source_ids: string | null
    }[]
    const dfSrcsByIso = new Map<string, Set<string>>()
    for (const r of dfSrcRows) {
      const set = dfSrcsByIso.get(r.country_iso2) ?? new Set<string>()
      set.add(r.source_id)
      for (const s2 of parseJsonStringArray(r.secondary_source_ids)) set.add(s2)
      dfSrcsByIso.set(r.country_iso2, set)
    }

    const dfRows = db
      .query(
        `SELECT country_iso2,
          COUNT(*) AS n,
          SUM(CASE WHEN working_age_share_15_64_pct IS NOT NULL AND old_age_dependency_ratio IS NOT NULL THEN 1 ELSE 0 END) AS wpp_n,
          SUM(CASE WHEN total_fertility_rate IS NOT NULL AND median_age_years IS NOT NULL THEN 1 ELSE 0 END) AS fert_n,
          SUM(CASE WHEN labor_payroll_tax_share_of_total_rev_pct IS NOT NULL THEN 1 ELSE 0 END) AS labor_tax_n,
          SUM(CASE WHEN tax_to_gdp_pct IS NOT NULL THEN 1 ELSE 0 END) AS ttg_n,
          MAX(old_age_dependency_ratio) AS max_oadr,
          SUM(CASE WHEN year > 2025 AND (labor_payroll_tax_share_of_total_rev_pct IS NOT NULL OR tax_to_gdp_pct IS NOT NULL) THEN 1 ELSE 0 END) AS bad_tax_yr,
          SUM(CASE WHEN region_group IS NULL OR TRIM(region_group) = '' THEN 1 ELSE 0 END) AS missing_rg
        FROM demographics_fiscal GROUP BY country_iso2 ORDER BY country_iso2`
      )
      .all() as {
      readonly country_iso2: string
      readonly n: number
      readonly wpp_n: number
      readonly fert_n: number
      readonly labor_tax_n: number
      readonly ttg_n: number
      readonly max_oadr: number | null
      readonly bad_tax_yr: number
      readonly missing_rg: number
    }[]

    for (const r of dfRows) {
      const srcs = Array.from(dfSrcsByIso.get(r.country_iso2) ?? [])
      const wppCell: Phase7CellResolution =
        r.wpp_n >= 151
          ? cell('populated', `${r.wpp_n} yrs`)
          : NON_WPP_DEMO_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'OECD tax-only aggregate')
            : cell('unfilled_gap', `incomplete_wpp (${r.wpp_n})`)
      const fertCell: Phase7CellResolution =
        r.fert_n >= 151
          ? cell('populated', `${r.fert_n} yrs`)
          : NON_WPP_DEMO_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'OECD tax-only aggregate')
            : cell('unfilled_gap', `incomplete_fert (${r.fert_n})`)
      const taxShareCell: Phase7CellResolution =
        r.labor_tax_n > 0
          ? cell('populated', `${r.labor_tax_n} yrs`)
          : NON_TAX_DEMO_BLOCS.has(r.country_iso2)
            ? cell('not_applicable', 'non-tax geographic bloc')
            : UNREPORTED_OECD_TAX_ECONOMIES.has(r.country_iso2)
              ? cell('unreported', 'absent in OECD Revenue Statistics', 'oecd_revenue_stats_unreported_economy')
              : cell('unfilled_gap', 'unexpected_missing_labor_tax')
      const taxGdpCell: Phase7CellResolution =
        r.ttg_n > 0
          ? cell('populated', `${r.ttg_n} yrs`)
          : NON_TAX_DEMO_BLOCS.has(r.country_iso2)
            ? cell('not_applicable', 'non-tax geographic bloc')
            : UNREPORTED_OECD_TAX_ECONOMIES.has(r.country_iso2)
              ? cell('unreported', 'absent in OECD Revenue Statistics', 'oecd_revenue_stats_unreported_economy')
              : cell('unfilled_gap', 'unexpected_missing_tax_to_gdp')

      rows.push({
        domain: 'demographics_fiscal_panel',
        entity_id: r.country_iso2,
        entity_label: `${r.country_iso2} (${r.n} rows)`,
        cells: {
          un_wpp_151yr_coverage: wppCell,
          fertility_and_median_age: fertCell,
          oecd_labor_tax_shares: taxShareCell,
          oecd_tax_to_gdp: taxGdpCell,
          regime_and_bounds_hygiene:
            (r.max_oadr ?? 0) <= 150 && r.bad_tax_yr === 0 && r.missing_rg === 0
              ? cell('populated', `max OADR ${r.max_oadr !== null ? r.max_oadr.toFixed(1) : 'n/a'}`)
              : cell('unfilled_gap', `bounds_fail (oadr=${r.max_oadr}, taxYr=${r.bad_tax_yr}, rg=${r.missing_rg})`),
          source_provenance_verified: allSourcesOk(srcs)
            ? cell('populated', `${srcs.length} local .md`)
            : cell('unfilled_gap', 'missing_local_source')
        }
      })
    }

    // Domain E: Defense Budgets & Sovereign AI Panel (26 entities aggregating 1,704 rows)
    const defSrcRows = db.query('SELECT country_iso2, source_id, secondary_source_ids FROM defense_budgets').all() as {
      readonly country_iso2: string
      readonly source_id: string
      readonly secondary_source_ids: string | null
    }[]
    const defSrcsByIso = new Map<string, Set<string>>()
    for (const r of defSrcRows) {
      const set = defSrcsByIso.get(r.country_iso2) ?? new Set<string>()
      set.add(r.source_id)
      for (const s2 of parseJsonStringArray(r.secondary_source_ids)) set.add(s2)
      defSrcsByIso.set(r.country_iso2, set)
    }

    const defRows = db
      .query(
        `SELECT country_iso2,
          COUNT(*) AS n,
          MAX(CASE WHEN year = 2025 AND military_spend_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS has_2025,
          SUM(CASE WHEN military_spend_const_2024_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS const_n,
          SUM(CASE WHEN military_spend_pct_gdp IS NOT NULL AND geopolitical_bloc IS NOT NULL THEN 1 ELSE 0 END) AS pct_bloc_n,
          SUM(CASE WHEN ai_autonomy_defense_budget_usd_b IS NOT NULL OR sovereign_compute_fund_usd_b IS NOT NULL OR sovereign_compute_pledge_total_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS ai_n
        FROM defense_budgets GROUP BY country_iso2 ORDER BY country_iso2`
      )
      .all() as {
      readonly country_iso2: string
      readonly n: number
      readonly has_2025: number
      readonly const_n: number
      readonly pct_bloc_n: number
      readonly ai_n: number
    }[]

    for (const r of defRows) {
      const srcs = Array.from(defSrcsByIso.get(r.country_iso2) ?? [])
      const sipriCell: Phase7CellResolution =
        r.has_2025 === 1
          ? cell('populated', '2025 SIPRI/WB present')
          : SIPRI_UAE_OMITTED_ENTITIES.has(r.country_iso2)
            ? cell('unreported', 'SIPRI Footnote 98 (post-2014 omitted)', 'sipri_uae_post_2014_omitted')
            : cell('unfilled_gap', 'missing_2025_milex')
      const constCell: Phase7CellResolution =
        r.const_n > 0
          ? cell('populated', `${r.const_n} yrs`)
          : DEFENSE_CONST_NA_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'WB EU current-USD-only')
            : cell('unfilled_gap', 'missing_const_2024_series')
      const aiCell: Phase7CellResolution =
        r.ai_n > 0
          ? cell('populated', `${r.ai_n} overlay yr(s)`)
          : DEFENSE_AI_NA_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'global aggregate')
            : NO_SOVEREIGN_AI_BUDGET_ENTITIES.has(r.country_iso2)
              ? cell('unreported', 'no line-item sovereign AI budget', 'no_line_item_sovereign_ai_budget_disclosed')
              : cell('unfilled_gap', 'unexpected_missing_ai_overlay')

      rows.push({
        domain: 'defense_budgets_panel',
        entity_id: r.country_iso2,
        entity_label: `${r.country_iso2} (${r.n} rows)`,
        cells: {
          sipri_2025_current_usd: sipriCell,
          const_2024_usd_series: constCell,
          pct_gdp_and_bloc:
            r.pct_bloc_n > 0 ? cell('populated', `${r.pct_bloc_n} yrs`) : cell('unfilled_gap', 'missing_pct_or_bloc'),
          sovereign_ai_compute_overlay: aiCell,
          scope_and_waf_anchor: evaluateP7CompanionAnchor(srcs),
          source_provenance_verified: allSourcesOk(srcs)
            ? cell('populated', `${srcs.length} local .md`)
            : cell('unfilled_gap', 'missing_local_source')
        }
      })
    }

    // Domain F: China Parallel Stack & USGS MCS 2026 Overlays (19 SPOFs — additive Ring 3A fields only)
    const spofRows = db
      .query(
        'SELECT id, name, china_parallel_status, china_domestic_champions, china_gap_vs_frontier_years_low, china_gap_vs_frontier_years_high, china_parallel_assessment, china_parallel_source_ids, usgs_mineral_audit_edition, usgs_mine_top_share_pct, usgs_mine_hhi_0_to_10000, usgs_refining_top_share_pct, usgs_refining_hhi_0_to_10000, usgs_mineral_audit_summary, usgs_mineral_source_ids FROM supply_chokepoints ORDER BY id'
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly china_parallel_status: string | null
      readonly china_domestic_champions: string | null
      readonly china_gap_vs_frontier_years_low: number | null
      readonly china_gap_vs_frontier_years_high: number | null
      readonly china_parallel_assessment: string | null
      readonly china_parallel_source_ids: string | null
      readonly usgs_mineral_audit_edition: string | null
      readonly usgs_mine_top_share_pct: number | null
      readonly usgs_mine_hhi_0_to_10000: number | null
      readonly usgs_refining_top_share_pct: number | null
      readonly usgs_refining_hhi_0_to_10000: number | null
      readonly usgs_mineral_audit_summary: string | null
      readonly usgs_mineral_source_ids: string | null
    }[]

    for (const sp of spofRows) {
      const champs = parseJsonStringArray(sp.china_domestic_champions)
      const cnSrcs = parseJsonStringArray(sp.china_parallel_source_ids)
      const usgsSrcs = parseJsonStringArray(sp.usgs_mineral_source_ids)
      const isMineral = USGS_MINERAL_SPOF_IDS.has(sp.id)

      const gapCell: Phase7CellResolution =
        sp.china_parallel_status === 'not_applicable'
          ? sp.china_gap_vs_frontier_years_low === null && sp.china_gap_vs_frontier_years_high === null
            ? cell('not_applicable', 'n/a (non-industrial)')
            : cell('unfilled_gap', 'unexpected_gap_on_na_node')
          : sp.china_gap_vs_frontier_years_low !== null &&
              sp.china_gap_vs_frontier_years_high !== null &&
              sp.china_gap_vs_frontier_years_low <= sp.china_gap_vs_frontier_years_high
            ? cell('populated', `${sp.china_gap_vs_frontier_years_low}-${sp.china_gap_vs_frontier_years_high} yr`)
            : cell('unfilled_gap', 'invalid_or_missing_gap_bounds')

      const champsAndSrcsOk =
        hasText(sp.china_parallel_assessment) &&
        (sp.china_parallel_status === 'not_applicable' || champs.length >= 1) &&
        allSourcesOk(cnSrcs)

      const usgsEdCell: Phase7CellResolution = !isMineral
        ? cell('not_applicable', 'non-mineral SPOF')
        : sp.usgs_mineral_audit_edition === 'MCS2026' && hasText(sp.usgs_mineral_audit_summary)
          ? cell('populated', 'MCS2026')
          : cell('unfilled_gap', 'missing_usgs_edition_or_summary')

      const sharesValid =
        (sp.usgs_mine_top_share_pct === null ||
          (sp.usgs_mine_top_share_pct >= 0 && sp.usgs_mine_top_share_pct <= 100)) &&
        (sp.usgs_refining_top_share_pct === null ||
          (sp.usgs_refining_top_share_pct >= 0 && sp.usgs_refining_top_share_pct <= 100)) &&
        (sp.usgs_mine_hhi_0_to_10000 === null ||
          (sp.usgs_mine_hhi_0_to_10000 >= 0 && sp.usgs_mine_hhi_0_to_10000 <= 10_000)) &&
        (sp.usgs_refining_hhi_0_to_10000 === null ||
          (sp.usgs_refining_hhi_0_to_10000 >= 0 && sp.usgs_refining_hhi_0_to_10000 <= 10_000))

      let usgsNumCell: Phase7CellResolution
      if (!isMineral) {
        usgsNumCell = cell('not_applicable', 'non-mineral SPOF')
      } else if (!sharesValid) {
        usgsNumCell = cell('unfilled_gap', 'usgs_share_or_hhi_out_of_bounds')
      } else if (sp.usgs_mine_top_share_pct !== null || sp.usgs_refining_top_share_pct !== null) {
        usgsNumCell = cell(
          'populated',
          `mine:${sp.usgs_mine_top_share_pct ?? '-'}% / ref:${sp.usgs_refining_top_share_pct ?? '-'}%`
        )
      } else if (USGS_QUARTZ_OMITTED_SPOF_IDS.has(sp.id)) {
        usgsNumCell = cell(
          'unreported',
          'MCS2026 omits global quartz table',
          'usgs_mcs2026_quartz_global_table_omitted'
        )
      } else {
        usgsNumCell = cell('unfilled_gap', 'missing_usgs_numeric_share')
      }

      const usgsSrcCell: Phase7CellResolution = !isMineral
        ? cell('not_applicable', 'non-mineral SPOF')
        : usgsSrcs.length >= 1 && usgsSrcs.every((sid) => sid.startsWith('src-p705-')) && allSourcesOk(usgsSrcs)
          ? cell('populated', `${usgsSrcs.length} src-p705*`)
          : cell('unfilled_gap', 'invalid_usgs_source_citations')

      rows.push({
        domain: 'china_spof_and_usgs_minerals',
        entity_id: sp.id,
        entity_label: sp.name.slice(0, 90),
        cells: {
          china_parallel_status: hasText(sp.china_parallel_status)
            ? cell('populated', sp.china_parallel_status)
            : cell('unfilled_gap', 'missing_china_parallel_status'),
          china_gap_years_bounds: gapCell,
          china_champions_and_sources: champsAndSrcsOk
            ? cell('populated', `${champs.length} champ(s), ${cnSrcs.length} local .md`)
            : cell('unfilled_gap', 'missing_champions_or_sources'),
          usgs_mcs2026_edition_summary: usgsEdCell,
          usgs_numeric_share_hhi: usgsNumCell,
          usgs_mineral_source_citations: usgsSrcCell
        }
      })
    }

    // Domain G: Metascience & TFP Panel (29 entities aggregating 1,890 rows)
    const mtSrcRows = db.query('SELECT country_iso2, source_id, secondary_source_ids FROM metascience_tfp').all() as {
      readonly country_iso2: string
      readonly source_id: string
      readonly secondary_source_ids: string | null
    }[]
    const mtSrcsByIso = new Map<string, Set<string>>()
    for (const r of mtSrcRows) {
      const set = mtSrcsByIso.get(r.country_iso2) ?? new Set<string>()
      set.add(r.source_id)
      for (const s2 of parseJsonStringArray(r.secondary_source_ids)) set.add(s2)
      mtSrcsByIso.set(r.country_iso2, set)
    }

    const mtRows = db
      .query(
        `SELECT country_iso2,
          COUNT(*) AS n,
          SUM(CASE WHEN tfp_index IS NOT NULL THEN 1 ELSE 0 END) AS pwt_n,
          SUM(CASE WHEN rd_spend_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS rd_n,
          SUM(CASE WHEN researchers_per_million IS NOT NULL THEN 1 ELSE 0 END) AS res_n,
          SUM(CASE WHEN resident_patent_applications IS NOT NULL THEN 1 ELSE 0 END) AS pat_n,
          SUM(CASE WHEN bls_us_nonfarm_tfp_index_2017_100 IS NOT NULL OR novel_fda_nme_approvals IS NOT NULL OR uspto_utility_patents_granted IS NOT NULL OR patent_cd_disruptiveness_index IS NOT NULL OR academic_share_of_frontier_ai_pct IS NOT NULL THEN 1 ELSE 0 END) AS ov_n,
          MAX(rd_spend_pct_gdp) AS max_rd,
          SUM(CASE WHEN year > 2023 AND tfp_index IS NOT NULL THEN 1 ELSE 0 END) AS bad_pwt_yr
        FROM metascience_tfp GROUP BY country_iso2 ORDER BY country_iso2`
      )
      .all() as {
      readonly country_iso2: string
      readonly n: number
      readonly pwt_n: number
      readonly rd_n: number
      readonly res_n: number
      readonly pat_n: number
      readonly ov_n: number
      readonly max_rd: number | null
      readonly bad_pwt_yr: number
    }[]

    for (const r of mtRows) {
      const srcs = Array.from(mtSrcsByIso.get(r.country_iso2) ?? [])
      const pwtCell: Phase7CellResolution =
        r.pwt_n > 0
          ? cell('populated', `${r.pwt_n} yrs`)
          : NON_PWT_TFP_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'aggregate outside PWT 11.0')
            : cell('unfilled_gap', 'missing_pwt_tfp')
      const rdCell: Phase7CellResolution =
        r.rd_n > 0
          ? cell('populated', `${r.rd_n} yrs`)
          : UNREPORTED_RD_ENTITIES.has(r.country_iso2)
            ? cell('unreported', 'absent in WB WDI/MSTI', 'wb_wdi_msti_rd_absent_for_w1_pwt_entity')
            : cell('unfilled_gap', 'unexpected_missing_rd')
      const resCell: Phase7CellResolution =
        r.res_n > 0
          ? cell('populated', `${r.res_n} yrs`)
          : UNREPORTED_RESEARCHER_ENTITIES.has(r.country_iso2)
            ? cell('unreported', 'absent in OECD MSTI/WDI', 'oecd_msti_wdi_researchers_unreported')
            : cell('unfilled_gap', 'unexpected_missing_researchers')
      const patCell: Phase7CellResolution =
        r.pat_n > 0
          ? cell('populated', `${r.pat_n} yrs`)
          : NON_PATENT_ENTITIES.has(r.country_iso2)
            ? cell('not_applicable', 'EU aggregate (no WIPO national)')
            : UNREPORTED_PATENT_ENTITIES.has(r.country_iso2)
              ? cell('unreported', 'absent in WB WDI WIPO patents', 'wb_wdi_patents_absent_for_entity')
              : cell('unfilled_gap', 'unexpected_missing_patents')
      const ovCell: Phase7CellResolution = FRONTIER_OVERLAY_ENTITIES.has(r.country_iso2)
        ? r.ov_n > 0
          ? cell('populated', `${r.ov_n} overlay yr(s)`)
          : cell('unfilled_gap', 'missing_frontier_overlay')
        : cell('not_applicable', 'non-US/global')

      rows.push({
        domain: 'metascience_tfp_panel',
        entity_id: r.country_iso2,
        entity_label: `${r.country_iso2} (${r.n} rows)`,
        cells: {
          pwt_11_0_rtfpna_series: pwtCell,
          rd_spend_pct_gdp: rdCell,
          researchers_per_million: resCell,
          wipo_resident_patents: patCell,
          frontier_or_us_overlays: ovCell,
          source_hygiene_verified:
            (r.max_rd ?? 0) <= 15 && r.bad_pwt_yr === 0 && allSourcesOk(srcs)
              ? cell('populated', `${srcs.length} local .md, clean`)
              : cell('unfilled_gap', `hygiene_fail (rd=${r.max_rd}, pwtYr=${r.bad_pwt_yr})`)
        }
      })
    }

    // Domain H: Tertiary STEM Credentials Panel (20 countries aggregating 243 rows)
    const stemRows = db
      .query(
        `SELECT country_iso2,
          COUNT(*) AS n,
          SUM(CASE WHEN source_id LIKE '%oecd-eag%' THEN 1 ELSE 0 END) AS oecd_n,
          SUM(CASE WHEN source_id LIKE '%nces%' THEN 1 ELSE 0 END) AS nces_n,
          SUM(CASE WHEN unit IS NULL OR TRIM(unit) = '' OR value < 0 OR value > 100 THEN 1 ELSE 0 END) AS bad_val,
          GROUP_CONCAT(DISTINCT source_id) AS src_csv
        FROM sociology_indicators
        WHERE metric_name = 'tertiary_stem_grad_ratio'
        GROUP BY country_iso2 ORDER BY country_iso2`
      )
      .all() as {
      readonly country_iso2: string
      readonly n: number
      readonly oecd_n: number
      readonly nces_n: number
      readonly bad_val: number
      readonly src_csv: string | null
    }[]

    for (const r of stemRows) {
      const srcs = hasText(r.src_csv) ? r.src_csv.split(',').filter(hasText) : []
      rows.push({
        domain: 'stem_credentials_panel',
        entity_id: r.country_iso2,
        entity_label: `${r.country_iso2} (${r.n} rows)`,
        cells: {
          oecd_eag_f05t07_series:
            r.oecd_n > 0 ? cell('populated', `${r.oecd_n} yrs`) : cell('unfilled_gap', 'missing_oecd_eag'),
          nces_table_322_10_series:
            r.country_iso2 === 'US'
              ? r.nces_n >= 48
                ? cell('populated', `${r.nces_n} yrs`)
                : cell('unfilled_gap', `incomplete_nces (${r.nces_n})`)
              : cell('not_applicable', 'non-US OECD member'),
          unit_and_bounds_clean:
            r.bad_val === 0 ? cell('populated', 'clean [0,100]') : cell('unfilled_gap', `bad_values (${r.bad_val})`),
          catalog_table_present: catalogText.includes(`\`${r.country_iso2}\``)
            ? cell('populated', 'in catalog')
            : cell('unfilled_gap', 'missing_from_catalog'),
          primary_source_verified: allSourcesOk(srcs)
            ? cell('populated', `${srcs.length} local .md`)
            : cell('unfilled_gap', 'missing_local_source')
        }
      })
    }

    // Domain I: Ring 3A Milestones (16), Findings (6), Mechanisms (3), Blockers (2) = 27 rows
    const figIds = new Set((db.query('SELECT id FROM key_figures').all() as { readonly id: string }[]).map((x) => x.id))
    const robPlatIds = new Set(
      (db.query('SELECT id FROM robot_platforms').all() as { readonly id: string }[]).map((x) => x.id)
    )
    const embModelIds = new Set(
      (db.query('SELECT id FROM embodied_models').all() as { readonly id: string }[]).map((x) => x.id)
    )

    const msRows = db
      .query("SELECT * FROM milestones WHERE source_id LIKE 'src-p7%' ORDER BY date, event_id")
      .all() as {
      readonly event_id: string
      readonly date: string
      readonly epoch_id: string | null
      readonly category: string
      readonly title: string
      readonly summary: string
      readonly linked_entity_ids: string | null
      readonly source_id: string
    }[]

    for (const m of msRows) {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const bleed = linked.some((id) => figIds.has(id) || robPlatIds.has(id) || embModelIds.has(id))
      const summaryBad =
        !hasText(m.summary) ||
        SHELL_DOLLAR_CORRUPT_RE.test(m.summary) ||
        hasDisallowedControlOrReplacementChar(m.summary)
      rows.push({
        domain: 'ring3a_milestones_findings_coupling',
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
              : cell('unfilled_gap', bleed ? 'cross_ring_entity_bleed' : 'no_linked_entity'),
          p7_sha256_anchor_integrity: evaluateP7CompanionAnchor([m.source_id]),
          primary_source_citations: allSourcesOk([m.source_id])
            ? cell('populated', m.source_id)
            : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    const f7Rows = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P7.%' ORDER BY step_id, finding_id")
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

    for (const f of f7Rows) {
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
        prose.includes('Paper VIII') ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3a_milestones_findings_coupling',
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
          falsification_or_isolation: hasText(f.falsification_trigger)
            ? cell('populated', 'present')
            : cell('unfilled_gap', 'missing_falsification_trigger'),
          p7_sha256_anchor_integrity: evaluateP7CompanionAnchor(srcIds),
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
      readonly source_ids: string | null
    }[]

    for (const m of mechRows) {
      const srcIds = parseJsonStringArray(m.source_ids)
      const p7Count = srcIds.filter((sid) => sid.startsWith('src-p7')).length
      const prose = [
        m.name,
        m.mechanism_summary,
        m.quantified_elasticity_or_threshold ?? '',
        m.counter_mechanism_notes
      ].join('\n')
      const proseBad =
        SHELL_DOLLAR_CORRUPT_RE.test(prose) ||
        prose.includes('Paper VIII') ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3a_milestones_findings_coupling',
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
          falsification_or_isolation: hasText(m.empirical_status)
            ? cell('populated', m.empirical_status)
            : cell('unfilled_gap', 'missing_status'),
          p7_sha256_anchor_integrity: evaluateP7CompanionAnchor(srcIds),
          primary_source_citations:
            p7Count >= 5 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p7Count} src-p7*)`)
              : cell('unfilled_gap', `insufficient_p7_sources (${p7Count})`)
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
      const p7Count = srcIds.filter((sid) => sid.startsWith('src-p7')).length
      const prose = [b.name, b.mechanism, b.bull_falsification_trigger, b.bear_confirmation_trigger].join('\n')
      const proseBad =
        SHELL_DOLLAR_CORRUPT_RE.test(prose) ||
        prose.includes('Paper VIII') ||
        hasDisallowedControlOrReplacementChar(prose)

      rows.push({
        domain: 'ring3a_milestones_findings_coupling',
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
            (b.ring === '2-3' || b.ring === '3') &&
            hasText(b.bull_falsification_trigger) &&
            hasText(b.bear_confirmation_trigger)
              ? cell('populated', `ring ${b.ring} bidirectional`)
              : cell('unfilled_gap', 'invalid_blocker_ring_or_triggers'),
          p7_sha256_anchor_integrity: evaluateP7CompanionAnchor(srcIds),
          primary_source_citations:
            p7Count >= 8 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p7Count} src-p7*)`)
              : cell('unfilled_gap', `insufficient_p7_sources (${p7Count})`)
        }
      })
    }

    // Domain J: Ring 3A Dossiers, Catalog & Master Index (8 files)
    const macroReadmeAbs = join(rootDir, 'content', 'macro', 'README.md')
    const macroReadmeText = existsSync(macroReadmeAbs) ? readFileSync(macroReadmeAbs, 'utf-8') : ''
    const siblingRing3aNames = RING3A_MACRO_FILES.filter((p) => !p.endsWith('/README.md')).map(
      (p) => p.split('/').pop() ?? ''
    )

    for (const relPath of RING3A_MACRO_FILES) {
      const fileName = relPath.split('/').pop() ?? relPath
      const absPath = join(rootDir, relPath)
      const isReadme = fileName === 'README.md'
      if (!existsSync(absPath)) {
        rows.push({
          domain: 'ring3a_dossiers_and_monographs',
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
      const bannerOk = /academic/i.test(text) && /investment[- ]advice/i.test(text)
      const portOk = !LOCAL_URI_RE.test(text) && !hasDisallowedControlOrReplacementChar(text)

      let driftError: string | null = null
      if (SHELL_DOLLAR_CORRUPT_RE.test(text)) {
        driftError = 'bash_dollar_corruption'
      } else if (text.includes('Paper VIII')) {
        driftError = 'stale_paper_viii_label'
      } else if (fileName === 'sovereign-defense-floor-1949-2026.md' && RESERVED_CN_2026_RE.test(text)) {
        driftError = 'stale_reserved_cn_2026'
      } else if (fileName === 'long-duree-geopolitics-and-metascience.md') {
        const noLine = text.split('\n').find((line) => line.includes('| **`NO`** |'))
        if (!text.includes('0.9810') || !text.includes('1.85%')) {
          driftError = 'missing_no_pwt_or_rd_value'
        } else if (noLine && (!noLine.includes('0.9810') || !noLine.includes('1.85%'))) {
          driftError = 'stale_no_null_in_p706_table'
        }
      }

      let indexCell: Phase7CellResolution
      if (isReadme) {
        const missingDocs = siblingRing3aNames.filter((n) => !text.includes(n))
        const missingCards = RING3A_OPEN_CARD_LINKS.filter((l) => !text.includes(l))
        indexCell =
          missingDocs.length === 0 && missingCards.length === 0
            ? cell('populated', 'self-index (7 docs + 3 open-cards)')
            : cell('unfilled_gap', `missing_links (${missingDocs.length}d/${missingCards.length}c)`)
      } else {
        indexCell = macroReadmeText.includes(fileName)
          ? cell('populated', 'content/macro/README.md')
          : cell('unfilled_gap', 'unlinked_in_macro_readme')
      }

      rows.push({
        domain: 'ring3a_dossiers_and_monographs',
        entity_id: relPath,
        entity_label: fileName,
        cells: {
          file_present_and_size:
            byteSize >= 4000
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_4000B (${byteSize}B)`),
          compliance_banner: bannerOk
            ? cell('populated', 'Academic/non-investment banner')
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
      readonly domain: Phase7DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: 'Domain A: Phase 7 PrimarySources (104)',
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
        domain: 'long_waves',
        title: 'Domain B: Kondratiev / Perez Long Waves (7)',
        cols: [
          'identity_and_gpt',
          'installation_start_year',
          'wave_chronology_closed',
          'dominant_hegemon',
          'institutional_reforms',
          'catalog_anchor'
        ]
      },
      {
        domain: 'sovereign_macro_panel',
        title: 'Domain C: Sovereign Macro Panel (30 Economies, 4,048 Rows)',
        cols: [
          'debt_2026_coverage',
          'maddison_ppp_series',
          'real_long_rate_10y',
          'fpp_interest_primary_balance',
          'jst_crisis_coverage',
          'basis_and_source_hygiene'
        ]
      },
      {
        domain: 'demographics_fiscal_panel',
        title: 'Domain D: Demographics & OECD Fiscal Panel (44 Entities, 6,554 Rows)',
        cols: [
          'un_wpp_151yr_coverage',
          'fertility_and_median_age',
          'oecd_labor_tax_shares',
          'oecd_tax_to_gdp',
          'regime_and_bounds_hygiene',
          'source_provenance_verified'
        ]
      },
      {
        domain: 'defense_budgets_panel',
        title: 'Domain E: Defense Budgets & Sovereign AI Panel (26 Entities, 1,704 Rows)',
        cols: [
          'sipri_2025_current_usd',
          'const_2024_usd_series',
          'pct_gdp_and_bloc',
          'sovereign_ai_compute_overlay',
          'scope_and_waf_anchor',
          'source_provenance_verified'
        ]
      },
      {
        domain: 'china_spof_and_usgs_minerals',
        title: 'Domain F: China Parallel Stack & USGS MCS 2026 Overlays (19 SPOFs)',
        cols: [
          'china_parallel_status',
          'china_gap_years_bounds',
          'china_champions_and_sources',
          'usgs_mcs2026_edition_summary',
          'usgs_numeric_share_hhi',
          'usgs_mineral_source_citations'
        ]
      },
      {
        domain: 'metascience_tfp_panel',
        title: 'Domain G: Metascience & TFP Panel (29 Entities, 1,890 Rows)',
        cols: [
          'pwt_11_0_rtfpna_series',
          'rd_spend_pct_gdp',
          'researchers_per_million',
          'wipo_resident_patents',
          'frontier_or_us_overlays',
          'source_hygiene_verified'
        ]
      },
      {
        domain: 'stem_credentials_panel',
        title: 'Domain H: Tertiary STEM Credentials Panel (20 Countries, 243 Rows)',
        cols: [
          'oecd_eag_f05t07_series',
          'nces_table_322_10_series',
          'unit_and_bounds_clean',
          'catalog_table_present',
          'primary_source_verified'
        ]
      },
      {
        domain: 'ring3a_milestones_findings_coupling',
        title: 'Domain I: Ring 3A Milestones, Findings & Coupling (27)',
        cols: [
          'entity_identity_and_kind',
          'quantitative_or_event_summary',
          'counter_evidence_or_notes',
          'falsification_or_isolation',
          'p7_sha256_anchor_integrity',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring3a_dossiers_and_monographs',
        title: 'Domain J: Ring 3A Dossiers, Catalog & Master Index (8)',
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

    const domains: Phase7DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase7InventoryMarkdown = (report: Phase7CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 7 (Ring 3A — Paper IV) 10-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 7 domains (\`${totalEntities}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: Aggregates all `104` Phase 7 canonical `PrimarySources`, `7` Kondratiev/Perez `long_waves`, `14,439` longitudinal panel rows (`sovereign_macro` `4,048`, `demographics_fiscal` `6,554`, `defense_budgets` `1,704`, `metascience_tfp` `1,890`, `tertiary_stem_grad_ratio` `243`), `19` additive `supply_chokepoints` Ring 3A/USGS overlays, `16` milestones, `6` Paper X `P7.*` findings, `3` coupled mechanisms, `2` Ring `2-3`/`3` blockers, and `8` `content/macro/` Ring 3A Markdown files under strict zero-synthetic-SHA, zero-splice, and academic non-investment-advice rules. Base `supply_chokepoints` fields remain audited inside Phase 4 without duplication.',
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

export const renderPhase7InventoryCsv = (report: Phase7CoverageReport): string => {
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

export const renderPhase7InventoryHtml = (report: Phase7CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 7 (Ring 3A) 10-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 7 (Ring 3A) 10-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 7 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase7-' + activeDomain + '.csv';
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

export const writePhase7InventoryArtifacts = (
  rootDir: string,
  options: WritePhase7InventoryOptions = {}
): WritePhase7InventoryResult => {
  const report = buildPhase7CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase7-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase7InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase7-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase7-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase7-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase7InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase7InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase7InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
