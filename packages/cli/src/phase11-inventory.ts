import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase11SourceIds,
  PHASE11_LICENSE_OVERRIDES,
  PHASE11_VERBATIM_OPEN_CARD_URLS,
  RING2B_SPOF_NODE_IDS
} from '@ai-research/pipeline'
import { isPermissiveSnapshotLicense } from '@ai-research/schema'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase11UnreportedReason =
  | 'sec_xbrl_omits_standalone_gm_or_capex_tag'
  | 'exact_ndr_outside_p1102_10k_html_window'
  | 'issuer_ev_outside_yahoo_bvp_or_pre_ipo_delisted'
  | 'sec_xbrl_missing_gm_or_first_year_yoy_cac'
  | 'aggregate_benchmark_partial_gaap_disclosure'
  | 'waf_blocked_403_forecast_source'
  | 'private_survey_summary_omits_cac_payback'
  | 'waf_blocked_403_no_bypass'
  | 'private_survey_summary_omits_public_ev_multiple'
  | 'waf_blocked_403_companion_source'
  | 'rate_limited_429_no_bypass'

export type Phase11DomainId =
  | 'sources'
  | 'saas_market_panel'
  | 'post_ai_archetypes'
  | 'ai_micro_saas_supply_series'
  | 'software_saas_forecasts'
  | 'ring2d_steward_and_vendor_orgs'
  | 'ring2d_milestones_findings_coupling'
  | 'ring2d_dossiers_and_monographs'

export interface Phase11CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase11UnreportedReason | null
  readonly display: string
}

export interface Phase11AuditRow {
  readonly domain: Phase11DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase11CellResolution>>
}

export interface Phase11DomainSummary {
  readonly domain: Phase11DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase11CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase11DomainSummary[]
  readonly rows: readonly Phase11AuditRow[]
}

export interface Phase11InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export interface WritePhase11InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase11InventoryResult {
  readonly report: Phase11CoverageReport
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

interface SaasPanelRow {
  readonly snapshot_id: string
  readonly org_id: string | null
  readonly ticker_or_cohort: string
  readonly period: string
  readonly period_kind: string
  readonly period_end_date: string | null
  readonly revenue_usd_m: number | null
  readonly yoy_growth_pct: number | null
  readonly gross_margin_pct: number | null
  readonly fcf_margin_pct: number | null
  readonly net_dollar_retention_pct: number | null
  readonly ndr_disclosure_status: string | null
  readonly rule_of_40_pct: number | null
  readonly cac_payback_months: number | null
  readonly ev_ntm_revenue_multiple: number | null
  readonly pricing_model_type: string | null
  readonly ai_pricing_shift_notes: string | null
  readonly evidence_tier: string | null
  readonly source_id: string
}

interface ArchetypeRow {
  readonly id: string
  readonly name: string
  readonly archetype_class: string
  readonly is_negative_control: number
  readonly code_commoditization_exposure_1_5: number | null
  readonly non_code_moat_strength_1_5: number | null
  readonly ownership_backlash_resilience_1_5: number | null
  readonly distribution_cac_defensibility_1_5: number | null
  readonly target_horizon_window: string | null
  readonly linked_rings: string | null
  readonly linked_blocker_ids: string | null
  readonly empirical_analog_product_ids: string | null
  readonly steelmanned_failure_mode: string | null
  readonly bull_confirmation_trigger: string | null
  readonly bear_falsification_trigger: string | null
  readonly source_ids: string | null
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

interface ForecastRow {
  readonly forecast_id: string
  readonly forecaster_type: string
  readonly question_text: string
  readonly probability_0_to_1: number
  readonly probability_low_0_to_1: number | null
  readonly probability_high_0_to_1: number | null
  readonly outcome_resolved: number | null
  readonly brier_score: number | null
  readonly log_loss: number | null
  readonly question_cluster_id: string | null
  readonly git_commit_or_doi_anchor: string | null
  readonly issuer_org_id: string | null
  readonly linked_regime_ids: string | null
  readonly linked_blocker_ids: string | null
  readonly source_id: string | null
  readonly resolution_threshold: string | null
  readonly resolution_criteria_summary: string | null
  readonly rationale_and_anchor_summary: string | null
  readonly counter_evidence_summary: string | null
}

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Phase11UnreportedReason | null = null
): Phase11CellResolution => ({ state, reason, display })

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
export const GIT_SHA40_RE = /^[0-9a-f]{40}$/
const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
export const BANNED_ADVICE_RE =
  /\b(?:buy rating|price target|strong buy|sell recommendation|outperform rating|underperform rating|guaranteed return|stock pick|portfolio recommendation)\b|(?<!\b(?:not|never|no|nor)\s+)(?<!\b(?:financial|trading)\s+or\s+)(?<!non-)(?<!\binvestment advice\*{0,2},\s+)\b(?:financial|investment)\s+advice\b/i
export const STALE_P11_DIGEST_RE = /\bPaper VIII\b|Paper XI Synthesis Findings/

const hasDisallowedControlOrReplacementChar = (text: string): boolean => {
  for (let idx = 0; idx < text.length; idx += 1) {
    const code = text.charCodeAt(idx)
    if (code === 0xfffd || code <= 0x08 || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
      return true
    }
  }
  return false
}

const VERIFIED_PHASE11_WAF403_NULL_SHA_IDS: ReadonlySet<string> = new Set([
  'src-p1109-ca-ab1921-bill',
  'src-p1109-mc-14145-vscode-2030',
  'src-p1109-mc-20039-adobe-figma-2024',
  'src-p1109-mc-47028-agent-pi-breach'
])

const FORECAST_WAF403_SOURCE_WHITELIST: ReadonlySet<string> = new Set([
  'fcst-mc-14145-vscode-2030',
  'fcst-mc-47028-agent-pi-breach-2029',
  'fcst-pre-p11-agent-pi-breach-10m-2029',
  'fcst-pre-p11-us-states-ab2426-10states-2034',
  'fcst-pre-p11-vscode-top-ide-2030',
  'fcst-retro-p11-mc-20039-adobe-figma-2024'
])

const FINDING_119_ID = 'find-preregistered-software-saas-ownership-and-archetype-forecasts-2026'

export const AGGREGATE_COHORT_TICKERS: ReadonlySet<string> = new Set([
  'BVP-EMCLOUD',
  'BENCHMARKIT-PRIVATE-SAAS',
  'KEYBANC-SAPPHIRE-PRIVATE-SAAS'
])

const COHORT_ANCHOR_TICKERS: ReadonlySet<string> = new Set([
  'BVP-EMCLOUD',
  'BENCHMARKIT-PRIVATE-SAAS',
  'KEYBANC-SAPPHIRE-PRIVATE-SAAS',
  'GTM',
  'INTERCOM-FIN',
  'ZENDESK-AI'
])

export const XBRL_GM_OR_CAPEX_OMIT_ORGS: ReadonlySet<string> = new Set([
  'box-inc',
  'intuit',
  'twilio',
  'veeva',
  'workday'
])

export const UNDISCLOSED_NDR_STATUSES: ReadonlySet<string> = new Set([
  'never_disclosed',
  'qualitative_or_threshold',
  'retired_from_10k'
])

export const EXACT_NDR_OUTSIDE_WINDOW_IDS: ReadonlySet<string> = new Set([
  'saas-bench-issuer-asana-2020',
  'saas-bench-issuer-asana-2021',
  'saas-bench-issuer-asana-2022',
  'saas-bench-issuer-box-inc-2019',
  'saas-bench-issuer-box-inc-2020',
  'saas-bench-issuer-box-inc-2021',
  'saas-bench-issuer-box-inc-2022',
  'saas-bench-issuer-cloudflare-2019',
  'saas-bench-issuer-cloudflare-2020',
  'saas-bench-issuer-cloudflare-2021',
  'saas-bench-issuer-confluent-2020',
  'saas-bench-issuer-confluent-2021',
  'saas-bench-issuer-crowdstrike-2019',
  'saas-bench-issuer-crowdstrike-2020',
  'saas-bench-issuer-crowdstrike-2021',
  'saas-bench-issuer-crowdstrike-2022',
  'saas-bench-issuer-elastic-nv-2019',
  'saas-bench-issuer-elastic-nv-2020',
  'saas-bench-issuer-elastic-nv-2021',
  'saas-bench-issuer-elastic-nv-2022',
  'saas-bench-issuer-freshworks-2020',
  'saas-bench-issuer-freshworks-2021',
  'saas-bench-issuer-gitlab-2021',
  'saas-bench-issuer-gitlab-2022',
  'saas-bench-issuer-hashicorp-2021',
  'saas-bench-issuer-hubspot-2019',
  'saas-bench-issuer-hubspot-2020',
  'saas-bench-issuer-hubspot-2021',
  'saas-bench-issuer-mongodb-2019',
  'saas-bench-issuer-mongodb-2020',
  'saas-bench-issuer-mongodb-2021',
  'saas-bench-issuer-mongodb-2022',
  'saas-bench-issuer-new-relic-2019',
  'saas-bench-issuer-okta-2019',
  'saas-bench-issuer-okta-2020',
  'saas-bench-issuer-okta-2021',
  'saas-bench-issuer-okta-2022',
  'saas-bench-issuer-snowflake-2020',
  'saas-bench-issuer-snowflake-2021',
  'saas-bench-issuer-snowflake-2022',
  'saas-bench-issuer-snowflake-2023',
  'saas-bench-issuer-twilio-2019',
  'saas-bench-issuer-twilio-2020',
  'saas-bench-issuer-twilio-2021',
  'saas-bench-issuer-zoom-video-2019',
  'saas-bench-issuer-zoom-video-2020',
  'saas-bench-issuer-zoom-video-2021',
  'saas-bench-issuer-zoom-video-2022',
  'saas-bench-issuer-zoominfo-2019',
  'saas-bench-issuer-zoominfo-2020',
  'saas-bench-issuer-zoominfo-2021'
])

export const ISSUER_EV_NULL_IDS: ReadonlySet<string> = new Set([
  'saas-bench-issuer-asana-2020',
  'saas-bench-issuer-c3-ai-2020',
  'saas-bench-issuer-confluent-2020',
  'saas-bench-issuer-confluent-2021',
  'saas-bench-issuer-crowdstrike-2019',
  'saas-bench-issuer-duolingo-2025',
  'saas-bench-issuer-figma-2023',
  'saas-bench-issuer-figma-2024',
  'saas-bench-issuer-figma-2025',
  'saas-bench-issuer-freshworks-2020',
  'saas-bench-issuer-gitlab-2021',
  'saas-bench-issuer-hashicorp-2021',
  'saas-bench-issuer-hashicorp-2022',
  'saas-bench-issuer-hashicorp-2023',
  'saas-bench-issuer-hashicorp-2024',
  'saas-bench-issuer-mongodb-2019',
  'saas-bench-issuer-mongodb-2020',
  'saas-bench-issuer-new-relic-2019',
  'saas-bench-issuer-new-relic-2020',
  'saas-bench-issuer-new-relic-2023',
  'saas-bench-issuer-okta-2019',
  'saas-bench-issuer-palantir-2019',
  'saas-bench-issuer-sap-2025',
  'saas-bench-issuer-snowflake-2020',
  'saas-bench-issuer-unity-technologies-2019',
  'saas-bench-issuer-unity-technologies-2025',
  'saas-bench-issuer-zendesk-2019',
  'saas-bench-issuer-zendesk-2020',
  'saas-bench-issuer-zoom-video-2019',
  'saas-bench-issuer-zoominfo-2019',
  'saas-bench-issuer-zoominfo-2020',
  'saas-bench-issuer-zoominfo-2025'
])

export const XBRL_CAC_NULL_IDS: ReadonlySet<string> = new Set([
  'saas-bench-issuer-figma-2023',
  'saas-bench-issuer-intuit-2019',
  'saas-bench-issuer-intuit-2020',
  'saas-bench-issuer-intuit-2021',
  'saas-bench-issuer-intuit-2022',
  'saas-bench-issuer-intuit-2023',
  'saas-bench-issuer-intuit-2024',
  'saas-bench-issuer-intuit-2025',
  'saas-bench-issuer-intuit-2026',
  'saas-bench-issuer-workday-2019',
  'saas-bench-issuer-workday-2020',
  'saas-bench-issuer-workday-2021',
  'saas-bench-issuer-workday-2022',
  'saas-bench-issuer-workday-2023',
  'saas-bench-issuer-workday-2024',
  'saas-bench-issuer-workday-2025',
  'saas-bench-issuer-workday-2026'
])

export const PRIVATE_SURVEY_CAC_NULL_IDS: ReadonlySet<string> = new Set([
  'saas-bench-benchmarkit-2024',
  'saas-bench-benchmarkit-2025',
  'saas-bench-keybanc-sapphire-2024',
  'saas-bench-keybanc-sapphire-2025'
])

export const PRIVATE_SURVEY_EV_NULL_IDS: ReadonlySet<string> = new Set(['saas-bench-keybanc-sapphire-2025'])

export const FIRST_YEAR_NO_PRIOR_FY_IDS: ReadonlySet<string> = new Set([
  'saas-bench-issuer-figma-2023',
  'saas-sec-asana-2019',
  'saas-sec-c3-ai-2019',
  'saas-sec-confluent-2019',
  'saas-sec-duolingo-2020',
  'saas-sec-figma-2023',
  'saas-sec-freshworks-2019',
  'saas-sec-gitlab-2020',
  'saas-sec-hashicorp-2020',
  'saas-sec-snowflake-2019'
])

export const NEG_GROWTH_CAC_NA_IDS: ReadonlySet<string> = new Set([
  'saas-bench-issuer-c3-ai-2026',
  'saas-bench-issuer-chegg-2022',
  'saas-bench-issuer-chegg-2023',
  'saas-bench-issuer-sap-2020',
  'saas-bench-issuer-sap-2021',
  'saas-bench-issuer-unity-technologies-2024',
  'saas-bench-issuer-zoominfo-2024'
])

const PHASE11_ADDED_ORG_IDS: readonly string[] = [
  'benchmarkit',
  'bessemer-venture-partners',
  'chartmogul',
  'confluent',
  'crowdstrike',
  'esma',
  'freshworks',
  'klarna',
  'menlo-ventures',
  'n8n',
  'product-hunt',
  'sapphire-ventures',
  'supabase',
  'us-gsa-fedramp',
  'veeva',
  'zoominfo',
  'zscaler'
]

const EXPECTED_PHASE11_SEC_CIK_ORGS: ReadonlySet<string> = new Set([
  'confluent',
  'crowdstrike',
  'freshworks',
  'klarna',
  'veeva',
  'zoominfo',
  'zscaler'
])

const MECH_MARGINAL_ID = 'mech-marginal-code-collapse-saas-oversupply-loop'
const MECH_OWNERSHIP_ID = 'mech-digital-ownership-erosion-sovereign-software-backlash'
const COUPLED_MECHANISM_IDS: readonly string[] = [MECH_OWNERSHIP_ID, MECH_MARGINAL_ID]

const COUPLED_BLOCKER_IDS: readonly string[] = [
  'blk/liability-insurability-trust',
  'blk/static-data-exhaustion',
  'blk/verification-gap'
]
const COUPLED_BLOCKER_SET: ReadonlySet<string> = new Set(COUPLED_BLOCKER_IDS)

const RING2D_INVENTORY_LINK = '../audits/phase11-coverage-inventory.md'
const RING2C_PRESERVED_MILESTONE = 'Post-Wave 1–4 & R1–R2, `0.10.0-phase10`'

export const RING2D_SOFTWARE_FILES: readonly string[] = [
  'content/software/README.md',
  'content/software/saas-panel-and-archetypes-catalog.md',
  'content/software/sec-edgar-public-saas-panel.md',
  'content/software/saas-retention-valuation-and-pricing-pivots.md',
  'content/software/ai-micro-saas-oversupply-and-churn.md',
  'content/software/build-vs-buy-and-incumbent-moats.md',
  'content/software/local-first-sovereign-software-resurgence.md',
  'content/software/post-ai-product-archetype-matrix.md',
  'content/software/build-now-for-2030-timing-framework.md',
  'content/software/post-ai-software-equilibrium-and-strategy.md',
  'content/software/preregistered-software-saas-forecasts.md'
]

const tickerToCatalogAnchor = (ticker: string): string => {
  const slug = ticker
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return COHORT_ANCHOR_TICKERS.has(ticker) ? `{#cohort-${slug}}` : `{#issuer-${slug}}`
}

export const buildPhase11CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase11InventoryOptions = {}
): Phase11CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase11AuditRow[] = []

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
        if (s.source_id.startsWith('src-p11') && STALE_P11_DIGEST_RE.test(text)) continue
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

    const evaluateP11ShaAnchor = (allIds: readonly string[], allowWaf403FindingId?: string): Phase11CellResolution => {
      const p11Ids = allIds.filter((id) => id.startsWith('src-p11'))
      if (p11Ids.length === 0) {
        return cell('unfilled_gap', 'no_p11_source_anchor')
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
      let verifiedP11 = 0
      const waf403NullIds: string[] = []
      for (const sid of p11Ids) {
        const src = sourceById.get(sid)
        if (!src) return cell('unfilled_gap', `missing_p11_source:${sid}`)
        if (src.content_sha256 === null) {
          if (allowWaf403FindingId === FINDING_119_ID && VERIFIED_PHASE11_WAF403_NULL_SHA_IDS.has(sid)) {
            waf403NullIds.push(sid)
            continue
          }
          return cell('unfilled_gap', `unallowlisted_null_sha:${sid}`)
        }
        if (isVerifiedDiskSha(src)) {
          verifiedP11 += 1
        } else {
          return cell('unfilled_gap', `unbacked_p11_sha:${sid}`)
        }
      }
      if (waf403NullIds.length > 0) {
        return cell(
          'unreported',
          `${verifiedP11}/${p11Ids.length} SHA + ${waf403NullIds.length} WAF-403 null`,
          'waf_blocked_403_companion_source'
        )
      }
      return cell('populated', `${verifiedP11}/${p11Ids.length} src-p11 SHA-verified`)
    }

    // Domain A: Phase 11 PrimarySources (594)
    const p11Ids = Array.from(computePhase11SourceIds(rootDir)).sort()
    const p11Ph = p11Ids.map(() => '?').join(',')
    const p11SourceRows = (
      p11Ids.length > 0
        ? db
            .query(
              `SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, license_spdx, storage_mode, content_sha256, local_path, citation_count, citation_velocity_per_yr FROM sources WHERE source_id IN (${p11Ph}) ORDER BY source_id`
            )
            .all(...p11Ids)
        : []
    ) as SourceRow[]

    for (const s of p11SourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)
      const isVerbatimExpected = Object.hasOwn(PHASE11_VERBATIM_OPEN_CARD_URLS, s.source_id)
      const dupUrl = (urlCounts.get(s.canonical_url) ?? 0) > 1

      let gradeCell: Phase11CellResolution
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

      const localCell: Phase11CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_or_invalid_local_md')

      let shaCell: Phase11CellResolution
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
        } else if (cachedStatus === 403 || VERIFIED_PHASE11_WAF403_NULL_SHA_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
        } else {
          shaCell = cell('unfilled_gap', 'unverified_null_sha_no_403_evidence')
        }
      } else if (verifiedShas.has(s.content_sha256)) {
        shaCell = cell('populated', s.content_sha256.slice(0, 12))
      } else {
        shaCell = cell('unfilled_gap', `unbacked:${s.content_sha256.slice(0, 10)}`)
      }

      let citCell: Phase11CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', `n/a (${s.source_kind})`)
      } else if (s.citation_count !== null && s.citation_velocity_per_yr !== null) {
        citCell = cell('populated', `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr} /yr)`)
      } else {
        citCell = cell('unfilled_gap', s.citation_count === null ? 'missing_openalex_cit' : 'missing_openalex_velocity')
      }

      const expectedLicense = Object.hasOwn(PHASE11_LICENSE_OVERRIDES, s.source_id)
        ? PHASE11_LICENSE_OVERRIDES[s.source_id]
        : undefined
      const licenseCell: Phase11CellResolution = !hasText(s.license_spdx)
        ? cell('unfilled_gap', 'missing')
        : s.license_spdx === 'All-Rights-Reserved-Metadata-Only'
          ? cell('unfilled_gap', 'forbidden_metadata_only_spdx')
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

    const allOrgIds = new Set((db.query('SELECT id FROM orgs').all() as { readonly id: string }[]).map((o) => o.id))
    const referencedOrgIds = new Set<string>()

    // Domain B: Audited SaaS Market Panel (679)
    const saasRows = db
      .query(
        'SELECT snapshot_id, org_id, ticker_or_cohort, period, period_kind, period_end_date, revenue_usd_m, yoy_growth_pct, gross_margin_pct, fcf_margin_pct, net_dollar_retention_pct, ndr_disclosure_status, rule_of_40_pct, cac_payback_months, ev_ntm_revenue_multiple, pricing_model_type, ai_pricing_shift_notes, evidence_tier, source_id FROM saas_market_panel ORDER BY snapshot_id'
      )
      .all() as SaasPanelRow[]

    for (const r of saasRows) {
      if (hasText(r.org_id)) referencedOrgIds.add(r.org_id)
      const isPivot = r.snapshot_id.startsWith('saas-bench-pivot-')
      const isAggCohort = AGGREGATE_COHORT_TICKERS.has(r.ticker_or_cohort)
      const notesOk =
        hasText(r.ai_pricing_shift_notes) &&
        r.ai_pricing_shift_notes.trim().length >= 40 &&
        !hasProseHygieneViolation(r.ai_pricing_shift_notes)
      const metaOk =
        hasText(r.ticker_or_cohort) &&
        hasText(r.period) &&
        hasText(r.period_kind) &&
        hasText(r.pricing_model_type) &&
        hasText(r.evidence_tier) &&
        notesOk

      let idCell: Phase11CellResolution
      if (isAggCohort) {
        idCell =
          r.org_id === null && metaOk
            ? cell('not_applicable', `aggregate cohort (${r.ticker_or_cohort})`)
            : cell('unfilled_gap', 'invalid_aggregate_cohort_identity')
      } else if (hasText(r.org_id) && allOrgIds.has(r.org_id) && metaOk) {
        idCell = cell('populated', `${r.org_id} / ${r.period}`)
      } else {
        idCell = cell('unfilled_gap', 'missing_or_invalid_org_or_notes')
      }

      let gaapCell: Phase11CellResolution
      const allGaapPresent =
        r.revenue_usd_m !== null &&
        r.yoy_growth_pct !== null &&
        r.gross_margin_pct !== null &&
        r.fcf_margin_pct !== null &&
        r.rule_of_40_pct !== null
      if (isPivot) {
        gaapCell = cell('not_applicable', 'pricing pivot event')
      } else if (isAggCohort) {
        gaapCell =
          r.yoy_growth_pct !== null
            ? cell('unreported', 'aggregate cohort partial GAAP', 'aggregate_benchmark_partial_gaap_disclosure')
            : cell('unfilled_gap', 'aggregate_cohort_missing_yoy')
      } else if (allGaapPresent) {
        gaapCell = cell('populated', `R40 ${r.rule_of_40_pct}% / GM ${r.gross_margin_pct}%`)
      } else if (FIRST_YEAR_NO_PRIOR_FY_IDS.has(r.snapshot_id)) {
        gaapCell = cell('not_applicable', 'first-year filing (no prior FY)')
      } else if (
        r.org_id !== null &&
        XBRL_GM_OR_CAPEX_OMIT_ORGS.has(r.org_id) &&
        (r.gross_margin_pct === null || r.fcf_margin_pct === null)
      ) {
        gaapCell = cell(
          'unreported',
          `XBRL omits ${r.gross_margin_pct === null ? 'GM' : 'CapEx/FCF'}`,
          'sec_xbrl_omits_standalone_gm_or_capex_tag'
        )
      } else {
        gaapCell = cell('unfilled_gap', 'unexpected_null_gaap_metric')
      }

      let ndrCell: Phase11CellResolution
      if (r.ndr_disclosure_status !== null && UNDISCLOSED_NDR_STATUSES.has(r.ndr_disclosure_status)) {
        ndrCell =
          r.net_dollar_retention_pct === null
            ? cell('undisclosed_proprietary', r.ndr_disclosure_status)
            : cell('unfilled_gap', `fabricated_ndr_on_${r.ndr_disclosure_status}`)
      } else if (
        r.period_kind === 'annual' ||
        r.period_kind === 'quarterly' ||
        isPivot ||
        r.ticker_or_cohort === 'BVP-EMCLOUD'
      ) {
        ndrCell =
          r.net_dollar_retention_pct === null
            ? cell(
                'not_applicable',
                `n/a (${isPivot ? 'pivot' : r.period_kind === 'benchmark_cohort' ? 'BVP' : r.period_kind})`
              )
            : cell('unfilled_gap', 'unexpected_ndr_on_na_row')
      } else if (r.net_dollar_retention_pct !== null) {
        ndrCell = cell('populated', `${r.net_dollar_retention_pct}% (${r.ndr_disclosure_status ?? 'disclosed'})`)
      } else if (EXACT_NDR_OUTSIDE_WINDOW_IDS.has(r.snapshot_id)) {
        ndrCell = cell('unreported', 'outside P11.02 10-K window', 'exact_ndr_outside_p1102_10k_html_window')
      } else {
        ndrCell = cell('unfilled_gap', 'unwhitelisted_null_ndr')
      }

      let cacCell: Phase11CellResolution
      if (r.cac_payback_months !== null) {
        cacCell = cell('populated', `${r.cac_payback_months} mo`)
      } else if (
        r.period_kind === 'annual' ||
        r.period_kind === 'quarterly' ||
        isPivot ||
        r.ticker_or_cohort === 'BVP-EMCLOUD'
      ) {
        cacCell = cell(
          'not_applicable',
          `n/a (${isPivot ? 'pivot' : r.period_kind === 'benchmark_cohort' ? 'BVP' : r.period_kind})`
        )
      } else if (NEG_GROWTH_CAC_NA_IDS.has(r.snapshot_id)) {
        cacCell = cell('not_applicable', 'negative YoY growth (CAC n/a)')
      } else if (XBRL_CAC_NULL_IDS.has(r.snapshot_id)) {
        cacCell = cell('unreported', 'XBRL GM or 1st-yr YoY missing', 'sec_xbrl_missing_gm_or_first_year_yoy_cac')
      } else if (PRIVATE_SURVEY_CAC_NULL_IDS.has(r.snapshot_id)) {
        cacCell = cell('unreported', 'private survey omits CAC', 'private_survey_summary_omits_cac_payback')
      } else {
        cacCell = cell('unfilled_gap', 'unwhitelisted_null_cac')
      }

      let evCell: Phase11CellResolution
      if (r.ev_ntm_revenue_multiple !== null) {
        evCell = cell('populated', `${r.ev_ntm_revenue_multiple}x`)
      } else if (
        r.period_kind === 'annual' ||
        r.period_kind === 'quarterly' ||
        isPivot ||
        r.ticker_or_cohort === 'BENCHMARKIT-PRIVATE-SAAS'
      ) {
        evCell = cell(
          'not_applicable',
          `n/a (${isPivot ? 'pivot' : r.period_kind === 'benchmark_cohort' ? 'private survey' : r.period_kind})`
        )
      } else if (ISSUER_EV_NULL_IDS.has(r.snapshot_id)) {
        evCell = cell(
          'unreported',
          'outside Yahoo/BVP or pre-IPO/delisted',
          'issuer_ev_outside_yahoo_bvp_or_pre_ipo_delisted'
        )
      } else if (PRIVATE_SURVEY_EV_NULL_IDS.has(r.snapshot_id)) {
        evCell = cell('unreported', 'KeyBanc 2025 omits public EV', 'private_survey_summary_omits_public_ev_multiple')
      } else {
        evCell = cell('unfilled_gap', 'unwhitelisted_null_ev')
      }

      const srcOk =
        hasText(r.source_id) &&
        (r.source_id.startsWith('src-p1101-') || r.source_id.startsWith('src-p1102-')) &&
        allLocalOkSourceIds.has(r.source_id) &&
        isVerifiedDiskSha(sourceById.get(r.source_id))

      rows.push({
        domain: 'saas_market_panel',
        entity_id: r.snapshot_id,
        entity_label: `${r.ticker_or_cohort} / ${r.period}`.slice(0, 90),
        cells: {
          identity_org_and_period: idCell,
          core_gaap_margins_and_r40: gaapCell,
          ndr_disclosure_and_value: ndrCell,
          cac_payback_coverage: cacCell,
          ev_multiple_coverage: evCell,
          source_provenance: srcOk
            ? cell('populated', `${r.source_id} SHA-verified`)
            : cell('unfilled_gap', `invalid_or_unbacked_source:${r.source_id || 'null'}`)
        }
      })
    }

    // Domain C: Post-AI Product Archetypes (9)
    const cohortProductIds = new Set(
      (db.query('SELECT product_id FROM software_product_cohort').all() as { readonly product_id: string }[]).map(
        (x) => x.product_id
      )
    )
    const allBlockerIds = new Set(
      (db.query('SELECT id FROM blockers').all() as { readonly id: string }[]).map((x) => x.id)
    )
    const archRows = db.query('SELECT * FROM post_ai_archetypes ORDER BY id').all() as ArchetypeRow[]
    const archIds = new Set(archRows.map((a) => a.id))

    const isAxis1to5 = (v: number | null): boolean => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5

    for (const a of archRows) {
      const analogs = parseJsonStringArray(a.empirical_analog_product_ids)
      const rings = parseJsonStringArray(a.linked_rings)
      const blks = parseJsonStringArray(a.linked_blocker_ids)
      const srcIds = parseJsonStringArray(a.source_ids)
      const axesOk =
        isAxis1to5(a.code_commoditization_exposure_1_5) &&
        isAxis1to5(a.non_code_moat_strength_1_5) &&
        isAxis1to5(a.ownership_backlash_resilience_1_5) &&
        isAxis1to5(a.distribution_cac_defensibility_1_5)
      const analogsOk = analogs.length === 6 && analogs.every((pid) => cohortProductIds.has(pid))
      const linksOk = rings.length >= 1 && blks.length >= 3 && blks.every((bid) => allBlockerIds.has(bid))
      const falsifyText = [
        a.steelmanned_failure_mode ?? '',
        a.bull_confirmation_trigger ?? '',
        a.bear_falsification_trigger ?? ''
      ].join('\n')
      const falsifyOk =
        hasText(a.steelmanned_failure_mode) &&
        hasText(a.bull_confirmation_trigger) &&
        hasText(a.bear_falsification_trigger) &&
        !hasProseHygieneViolation(falsifyText)
      const srcOk =
        srcIds.length >= 1 &&
        srcIds.every(
          (sid) =>
            sid.startsWith('src-p1106-') && allLocalOkSourceIds.has(sid) && isVerifiedDiskSha(sourceById.get(sid))
        )

      rows.push({
        domain: 'post_ai_archetypes',
        entity_id: a.id,
        entity_label: a.name.slice(0, 90),
        cells: {
          identity_class_and_horizon:
            hasText(a.name) && hasText(a.archetype_class) && hasText(a.target_horizon_window)
              ? cell('populated', `${a.archetype_class}${a.is_negative_control ? ' (control)' : ''}`)
              : cell('unfilled_gap', 'missing_archetype_identity'),
          scored_four_axes: axesOk
            ? cell(
                'populated',
                `${a.code_commoditization_exposure_1_5}/${a.non_code_moat_strength_1_5}/${a.ownership_backlash_resilience_1_5}/${a.distribution_cac_defensibility_1_5}`
              )
            : cell('unfilled_gap', 'invalid_axis_score'),
          empirical_analogs_balanced: analogsOk
            ? cell('populated', `${analogs.length}/6 resolved analogs`)
            : cell('unfilled_gap', `invalid_analogs (${analogs.length})`),
          linked_rings_and_blockers: linksOk
            ? cell('populated', `${rings.length}r / ${blks.length}b`)
            : cell('unfilled_gap', `invalid_links (${rings.length}r/${blks.length}b)`),
          falsification_and_failure_mode: falsifyOk
            ? cell('populated', 'failure+bull+bear clean')
            : cell('unfilled_gap', 'missing_or_dirty_falsification'),
          source_provenance: srcOk
            ? cell('populated', `${srcIds.length} SHA-verified src-p1106*`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${srcIds.length})`)
        }
      })
    }

    // Domain D: AI Micro-SaaS Supply Series (75 disjoint series covering all 200 sup-p1103-* rows)
    const supplyRows = db
      .query(
        "SELECT record_id, registry_source, segment, era_class, period, metric_name, value, unit, sampling_frame_notes, left_truncation_caveat, evidence_tier, source_id FROM software_supply_series WHERE source_id LIKE 'src-p11%' ORDER BY registry_source, metric_name, period, record_id"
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
      const p10Disjoint = grp.every((r) => !hasText(r.source_id) || !r.source_id.startsWith('src-p10'))
      const grpSourceIds = Array.from(new Set(grp.map((r) => r.source_id ?? '')))
      const srcOk =
        grpSourceIds.length > 0 &&
        grpSourceIds.every(
          (sid) =>
            hasText(sid) &&
            sid.startsWith('src-p1103-') &&
            allLocalOkSourceIds.has(sid) &&
            isVerifiedDiskSha(sourceById.get(sid))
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
        domain: 'ai_micro_saas_supply_series',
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
          phase10_disjoint_clean: p10Disjoint
            ? cell('populated', '0 src-p10* overlap')
            : cell('unfilled_gap', 'src_p10_overlap_bleed'),
          source_provenance: srcOk
            ? cell('populated', `${grpSourceIds.length} SHA-verified local .md`)
            : cell('unfilled_gap', `invalid_or_unbacked_sources (${grpSourceIds.length})`)
        }
      })
    }

    // Domain E: Ring 2D Software & SaaS Forecasts (31)
    const fcRows = db
      .query(
        "SELECT forecast_id, forecaster_type, question_text, probability_0_to_1, probability_low_0_to_1, probability_high_0_to_1, outcome_resolved, brier_score, log_loss, question_cluster_id, git_commit_or_doi_anchor, issuer_org_id, linked_regime_ids, linked_blocker_ids, source_id, resolution_threshold, resolution_criteria_summary, rationale_and_anchor_summary, counter_evidence_summary FROM forecasts WHERE forecast_domain = 'software_and_saas_evolution' ORDER BY forecast_id"
      )
      .all() as ForecastRow[]

    for (const f of fcRows) {
      const proseBad = hasProseHygieneViolation(
        [
          f.question_text,
          f.resolution_threshold ?? '',
          f.resolution_criteria_summary ?? '',
          f.rationale_and_anchor_summary ?? '',
          f.counter_evidence_summary ?? ''
        ].join('\n')
      )
      const isMetaculus = f.forecaster_type === 'metaculus_community'
      const pLow = f.probability_low_0_to_1
      const pMid = f.probability_0_to_1
      const pHigh = f.probability_high_0_to_1
      const bandOk =
        pLow !== null &&
        pHigh !== null &&
        (isMetaculus ? pLow <= pMid && pMid <= pHigh && pLow < pHigh : pLow < pMid && pMid < pHigh)

      let resCell: Phase11CellResolution
      if (f.outcome_resolved === null) {
        resCell = cell('not_applicable', 'forward unresolved')
      } else if (
        (f.outcome_resolved === 0 || f.outcome_resolved === 1) &&
        f.brier_score !== null &&
        f.log_loss !== null
      ) {
        resCell = cell('populated', `resolved=${f.outcome_resolved} (Brier ${f.brier_score})`)
      } else {
        resCell = cell('unfilled_gap', 'incomplete_resolution_scoring')
      }

      let issuerCell: Phase11CellResolution
      if (f.forecaster_type === 'ai_research_preregistered') {
        issuerCell =
          f.issuer_org_id === null
            ? cell('not_applicable', 'internal preregistered')
            : cell('unfilled_gap', `unexpected_issuer:${f.issuer_org_id}`)
      } else {
        issuerCell =
          hasText(f.issuer_org_id) && allOrgIds.has(f.issuer_org_id)
            ? cell('populated', f.issuer_org_id)
            : cell('unfilled_gap', 'missing_or_invalid_external_issuer')
      }

      const blks = parseJsonStringArray(f.linked_blocker_ids)
      const regs = parseJsonStringArray(f.linked_regime_ids)
      const sid = f.source_id ?? ''
      const src = sourceById.get(sid)
      const linksOk =
        blks.length >= 1 && regs.length >= 1 && sid.startsWith('src-p1109-') && allLocalOkSourceIds.has(sid)
      let linkShaCell: Phase11CellResolution
      if (!linksOk || !src) {
        linkShaCell = cell('unfilled_gap', `invalid_links_or_source:${sid || 'null'}`)
      } else if (src.content_sha256 === null) {
        if (FORECAST_WAF403_SOURCE_WHITELIST.has(f.forecast_id) && VERIFIED_PHASE11_WAF403_NULL_SHA_IDS.has(sid)) {
          linkShaCell = cell('unreported', `${sid} (WAF/403 null)`, 'waf_blocked_403_forecast_source')
        } else {
          linkShaCell = cell('unfilled_gap', `unwhitelisted_forecast_null_sha:${sid}`)
        }
      } else if (isVerifiedDiskSha(src)) {
        linkShaCell = cell('populated', `${blks.length}b/${regs.length}r + SHA-verified`)
      } else {
        linkShaCell = cell('unfilled_gap', `unbacked_forecast_sha:${sid}`)
      }

      rows.push({
        domain: 'software_saas_forecasts',
        entity_id: f.forecast_id,
        entity_label: f.question_text.slice(0, 90),
        cells: {
          identity_and_probability:
            hasText(f.forecaster_type) && Number.isFinite(pMid) && pMid >= 0 && pMid <= 1 && !proseBad
              ? cell('populated', `${f.forecaster_type} (${pMid})`)
              : cell('unfilled_gap', proseBad ? 'prose_hygiene_violation' : 'invalid_identity_or_prob'),
          probability_band: bandOk
            ? cell('populated', `[${pLow}, ${pHigh}]${isMetaculus ? ' (incl.)' : ''}`)
            : cell('unfilled_gap', `invalid_band [${pLow}, ${pMid}, ${pHigh}]`),
          question_cluster_and_anchor:
            hasText(f.question_cluster_id) &&
            hasText(f.git_commit_or_doi_anchor) &&
            GIT_SHA40_RE.test(f.git_commit_or_doi_anchor)
              ? cell('populated', `${f.question_cluster_id} @ ${f.git_commit_or_doi_anchor.slice(0, 8)}`)
              : cell('unfilled_gap', 'missing_cluster_or_git_sha'),
          resolution_and_scoring: resCell,
          issuer_org_id: issuerCell,
          linkage_and_source_sha: linkShaCell
        }
      })
    }

    // Collect Ring 2D milestones BEFORE Domain F so org references include milestone links
    const msRows = db
      .query(
        "SELECT event_id, date, epoch_id, category, title, summary, linked_entity_ids, source_id FROM milestones WHERE source_id LIKE 'src-p11%' ORDER BY date, event_id"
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

    // Domain F: Phase 11-Added Vendor & Ecosystem Steward Orgs (17)
    const orgPh = PHASE11_ADDED_ORG_IDS.map(() => '?').join(',')
    const orgRows = db
      .query(
        `SELECT id, name, org_type, country_iso2, founded_year, sec_cik, official_urls FROM orgs WHERE id IN (${orgPh}) ORDER BY id`
      )
      .all(...PHASE11_ADDED_ORG_IDS) as {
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
      const expectsCik = EXPECTED_PHASE11_SEC_CIK_ORGS.has(o.id)
      const cikCell: Phase11CellResolution = expectsCik
        ? hasText(o.sec_cik) && /^\d{10}$/.test(o.sec_cik)
          ? cell('populated', `CIK ${o.sec_cik}`)
          : cell('unfilled_gap', `missing_or_invalid_sec_cik:${o.sec_cik ?? 'null'}`)
        : o.sec_cik === null
          ? cell('not_applicable', 'non-SEC steward/private org')
          : cell('unfilled_gap', `unexpected_sec_cik:${o.sec_cik}`)

      rows.push({
        domain: 'ring2d_steward_and_vendor_orgs',
        entity_id: o.id,
        entity_label: o.name,
        cells: {
          org_identity: hasText(o.name) ? cell('populated', o.name) : cell('unfilled_gap', 'missing_name'),
          org_type_and_country:
            hasText(o.org_type) && hasText(o.country_iso2)
              ? cell('populated', `${o.org_type} (${o.country_iso2})`)
              : cell('unfilled_gap', 'missing_type_or_country'),
          founded_year:
            o.founded_year !== null && o.founded_year >= 1900
              ? cell('populated', String(o.founded_year))
              : cell('unfilled_gap', 'missing_or_invalid_founded_year'),
          sec_cik: cikCell,
          official_url_and_referenced:
            httpsUrl && isReferenced
              ? cell('populated', httpsUrl.replace('https://', '').slice(0, 60))
              : cell('unfilled_gap', httpsUrl ? 'unreferenced_phase11_org' : 'missing_https_official_url')
        }
      })
    }

    // Domain G: Ring 2D Milestones (16), Findings (9), Mechanisms (2), Non-Ring-2 Blockers (3) = 30 rows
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
    const pseIds = new Set(
      (db.query('SELECT event_id FROM policy_social_events').all() as { readonly event_id: string }[]).map(
        (x) => x.event_id
      )
    )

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
          caseIds.has(id) ||
          pseIds.has(id)
      )
      const summaryBad = !hasText(m.summary) || hasProseHygieneViolation(`${m.title}\n${m.summary}`)
      rows.push({
        domain: 'ring2d_milestones_findings_coupling',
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
          p11_sha256_anchor_integrity: evaluateP11ShaAnchor([m.source_id]),
          primary_source_citations: allSourcesOk([m.source_id])
            ? cell('populated', m.source_id)
            : cell('unfilled_gap', `missing_local_source:${m.source_id}`)
        }
      })
    }

    const f11Rows = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P11.%' ORDER BY step_id, finding_id")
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
      readonly linked_mechanism_ids: string | null
      readonly linked_blocker_ids: string | null
      readonly linked_regime_ids: string | null
      readonly source_ids: string | null
    }[]

    for (const f of f11Rows) {
      const srcIds = parseJsonStringArray(f.source_ids)
      const allP11Isolated = srcIds.length > 0 && srcIds.every((sid) => sid.startsWith('src-p11'))
      const mechLinks = parseJsonStringArray(f.linked_mechanism_ids)
      const blkLinks = parseJsonStringArray(f.linked_blocker_ids)
      const regLinks = parseJsonStringArray(f.linked_regime_ids)
      const graphLinked = mechLinks.length > 0 && blkLinks.length > 0 && regLinks.length > 0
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
        domain: 'ring2d_milestones_findings_coupling',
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
            hasText(f.falsification_trigger) && hasText(f.baseline_or_prior_refuted) && allP11Isolated && graphLinked
              ? cell('populated', 'trigger + baseline + graph (p11-isolated)')
              : cell(
                  'unfilled_gap',
                  !allP11Isolated
                    ? 'non_p11_source_bleed'
                    : !graphLinked
                      ? 'missing_graph_links'
                      : 'missing_trigger_or_baseline'
                ),
          p11_sha256_anchor_integrity: evaluateP11ShaAnchor(srcIds, f.finding_id),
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
      const p11SrcCount = srcIds.filter((sid) => sid.startsWith('src-p11')).length
      const statusOk = m.empirical_status === 'empirically_observed'
      const blkOk =
        m.id === MECH_MARGINAL_ID
          ? blkIds.length >= 3 && blkIds.includes('blk/static-data-exhaustion')
          : blkIds.length >= 1
      const proseBad = hasProseHygieneViolation(
        [m.name, m.mechanism_summary, m.quantified_elasticity_or_threshold ?? '', m.counter_mechanism_notes].join('\n')
      )

      rows.push({
        domain: 'ring2d_milestones_findings_coupling',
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
            statusOk && blkOk && p10SrcCount >= 18 && p11SrcCount >= 18
              ? cell('populated', `${m.empirical_status} (${blkIds.length}b/${p10SrcCount}p10+${p11SrcCount}p11)`)
              : cell(
                  'unfilled_gap',
                  `mech_guard_fail (status=${m.empirical_status}, b=${blkIds.length}, p10=${p10SrcCount}, p11=${p11SrcCount})`
                ),
          p11_sha256_anchor_integrity: evaluateP11ShaAnchor(srcIds),
          primary_source_citations:
            p10SrcCount >= 18 && p11SrcCount >= 18 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p10SrcCount}p10+${p11SrcCount}p11)`)
              : cell('unfilled_gap', `insufficient_mech_sources (${p10SrcCount}p10+${p11SrcCount}p11)`)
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
    const otherBlockersHaveP11Bleed = allBlockers.some(
      (b) =>
        !COUPLED_BLOCKER_SET.has(b.id) && parseJsonStringArray(b.source_ids).some((sid) => sid.startsWith('src-p11'))
    )

    for (const b of allBlockers.filter((x) => COUPLED_BLOCKER_SET.has(x.id))) {
      const srcIds = parseJsonStringArray(b.source_ids)
      const p11SrcCount = srcIds.filter((sid) => sid.startsWith('src-p11')).length
      const proseBad = hasProseHygieneViolation(
        [b.name, b.mechanism, b.bull_falsification_trigger, b.bear_confirmation_trigger].join('\n')
      )

      rows.push({
        domain: 'ring2d_milestones_findings_coupling',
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
            p11SrcCount >= 8 &&
            !otherBlockersHaveP11Bleed
              ? cell('populated', `ring ${b.ring} bidirectional (0 bleed)`)
              : cell(
                  'unfilled_gap',
                  otherBlockersHaveP11Bleed ? 'non_coupled_blocker_p11_bleed' : 'invalid_blocker_ring_or_isolation'
                ),
          p11_sha256_anchor_integrity: evaluateP11ShaAnchor(srcIds),
          primary_source_citations:
            p11SrcCount >= 8 && allSourcesOk(srcIds)
              ? cell('populated', `${srcIds.length} total (${p11SrcCount} src-p11*)`)
              : cell('unfilled_gap', `insufficient_p11_sources (${p11SrcCount})`)
        }
      })
    }

    // Domain H: Ring 2D Dossiers, Catalog & Unified Master Index (11 files)
    const softwareReadmeAbs = join(rootDir, 'content', 'software', 'README.md')
    const softwareReadmeText = existsSync(softwareReadmeAbs) ? readFileSync(softwareReadmeAbs, 'utf-8') : ''
    const siblingRing2dNames = RING2D_SOFTWARE_FILES.filter((p) => !p.endsWith('/README.md')).map(
      (p) => p.split('/').pop() ?? ''
    )
    const p11MilestoneEventIds = msRows.map((m) => m.event_id)
    const distinctTickers = Array.from(new Set(saasRows.map((r) => r.ticker_or_cohort))).sort()
    const archetypeIdList = Array.from(archIds).sort()

    for (const relPath of RING2D_SOFTWARE_FILES) {
      const fileName = relPath.split('/').pop() ?? relPath
      const absPath = join(rootDir, relPath)
      const isReadme = fileName === 'README.md'
      if (!existsSync(absPath)) {
        rows.push({
          domain: 'ring2d_dossiers_and_monographs',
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
        /non-investment-advice|never investment advice|not investment advice|never financial|constitutes financial or investment advice/i.test(
          text
        )
      const portOk = !LOCAL_URI_RE.test(text) && !hasDisallowedControlOrReplacementChar(text)

      let driftError: string | null = null
      if (SHELL_DOLLAR_CORRUPT_RE.test(text)) {
        driftError = 'bash_dollar_corruption'
      } else if (BANNED_ADVICE_RE.test(text)) {
        driftError = 'banned_advice_phrase_violation'
      } else if (isReadme && text.includes('Post-Wave 1–3')) {
        driftError = 'stale_post_wave_1_3_banner'
      } else if (isReadme && text.includes('Post-Wave 1–4,')) {
        driftError = 'forbidden_post_wave_1_4_comma'
      } else if (isReadme && text.includes('pending Wave 4')) {
        driftError = 'stale_pending_wave_4_banner'
      } else if (isReadme && text.includes('Phase 11 Wave 3 Complete')) {
        driftError = 'stale_phase11_wave3_complete'
      } else if (isReadme && !text.includes(RING2C_PRESERVED_MILESTONE)) {
        driftError = 'missing_ring2c_preserved_milestone'
      } else if (fileName === 'saas-panel-and-archetypes-catalog.md') {
        if (text.includes('Phase 11 Wave 3 Complete')) {
          driftError = 'stale_phase11_wave3_complete'
        } else {
          const missingTickers = distinctTickers.filter((t) => !text.includes(tickerToCatalogAnchor(t)))
          const missingArchs = archetypeIdList.filter((aid) => !text.includes(`{#${aid}}`))
          const missingTotal = missingTickers.length + missingArchs.length
          if (missingTotal > 0) {
            driftError = `missing_catalog_anchors:${missingTotal}`
          }
        }
      }

      let indexCell: Phase11CellResolution
      if (isReadme) {
        const missingDocs = siblingRing2dNames.filter((n) => !text.includes(n))
        const missingMs = p11MilestoneEventIds.filter((eid) => !text.includes(eid))
        const hasInv = text.includes(RING2D_INVENTORY_LINK)
        indexCell =
          missingDocs.length === 0 && missingMs.length === 0 && hasInv
            ? cell('populated', `self-index (10 docs + ${p11MilestoneEventIds.length} ms + inv)`)
            : cell('unfilled_gap', `missing_links (d=${missingDocs.length}, ms=${missingMs.length}, inv=${hasInv})`)
      } else {
        indexCell = softwareReadmeText.includes(fileName)
          ? cell('populated', 'content/software/README.md')
          : cell('unfilled_gap', 'unlinked_in_software_readme')
      }

      rows.push({
        domain: 'ring2d_dossiers_and_monographs',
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
      readonly domain: Phase11DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: `Domain A: Phase 11 PrimarySources (${p11SourceRows.length})`,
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
        domain: 'saas_market_panel',
        title: `Domain B: Audited SaaS Market Panel (${saasRows.length})`,
        cols: [
          'identity_org_and_period',
          'core_gaap_margins_and_r40',
          'ndr_disclosure_and_value',
          'cac_payback_coverage',
          'ev_multiple_coverage',
          'source_provenance'
        ]
      },
      {
        domain: 'post_ai_archetypes',
        title: `Domain C: Post-AI Product Archetypes (${archRows.length})`,
        cols: [
          'identity_class_and_horizon',
          'scored_four_axes',
          'empirical_analogs_balanced',
          'linked_rings_and_blockers',
          'falsification_and_failure_mode',
          'source_provenance'
        ]
      },
      {
        domain: 'ai_micro_saas_supply_series',
        title: `Domain D: AI Micro-SaaS Supply Series (${sortedSeriesKeys.length} series / ${supplyRows.length} rows)`,
        cols: [
          'series_identity_and_frame',
          'period_coverage',
          'numeric_values_complete',
          'sampling_and_truncation_notes',
          'phase10_disjoint_clean',
          'source_provenance'
        ]
      },
      {
        domain: 'software_saas_forecasts',
        title: `Domain E: Software & SaaS Forecasts (${fcRows.length})`,
        cols: [
          'identity_and_probability',
          'probability_band',
          'question_cluster_and_anchor',
          'resolution_and_scoring',
          'issuer_org_id',
          'linkage_and_source_sha'
        ]
      },
      {
        domain: 'ring2d_steward_and_vendor_orgs',
        title: `Domain F: Phase 11 Vendor & Steward Orgs (${orgRows.length})`,
        cols: ['org_identity', 'org_type_and_country', 'founded_year', 'sec_cik', 'official_url_and_referenced']
      },
      {
        domain: 'ring2d_milestones_findings_coupling',
        title: `Domain G: Ring 2D Milestones, Findings & Coupling (${msRows.length + f11Rows.length + mechRows.length + COUPLED_BLOCKER_IDS.length})`,
        cols: [
          'entity_identity_and_kind',
          'quantitative_or_event_summary',
          'counter_evidence_or_notes',
          'falsification_or_isolation',
          'p11_sha256_anchor_integrity',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring2d_dossiers_and_monographs',
        title: `Domain H: Ring 2D Dossiers, Catalog & Master Index (${RING2D_SOFTWARE_FILES.length})`,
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

    const domains: Phase11DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase11InventoryMarkdown = (report: Phase11CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 11 (Ring 2D — Paper XI) 8-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 11 domains (\`${totalEntities.toLocaleString('en-US')}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Compliance & Scope**: Aggregates all `594` Phase 11 canonical `PrimarySources` (`0` verbatim open-cards + `594` grounded digests, `214/214` OpenAlex-cited scholarly papers with count+velocity = `859,595` cumulative cites, `380` non-paper records, `590` disk-verified SHAs + `4` honest WAF-403/JS `null` SHAs, `0` synthetic SHAs, W2 lockstep `src-p1105-fsl-template = All-Rights-Reserved`), `679` `saas_market_panel` rows (`283` annual + `101` quarterly + `295` benchmark; `159` `undisclosed_proprietary` NDR disclosures; verified SEC XBRL / 10-K window / Yahoo-BVP EV / private-survey omissions), `9` `post_ai_archetypes` (`54` balanced analogs), `200` `sup-p1103-*` `software_supply_series` rows grouped into `75` disjoint `(registry_source, metric_name)` series, `31` `software_and_saas_evolution` `forecasts` (`7` resolved + `24` unresolved, Git SHA `7f07bc880991c21f51b44297f0c19c8b2068f6bb`), `17` Phase 11-added vendor & ecosystem steward `orgs` (`7` SEC CIK + `10` non-SEC `null`), `30` coupling rows (`16` milestones + `9` Paper XII `P11.*` findings + `2` `empirically_observed` Ring 2C→2D mechanisms + `3` non-Ring-2 blockers), and `11` Ring 2D `content/software/` Markdown files under strict zero-synthetic-SHA, anti-survivorship, `PLTR`-isolation, and academic non-investment-advice rules. Zero Phase 2–10 base-table duplication.',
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

export const renderPhase11InventoryCsv = (report: Phase11CoverageReport): string => {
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

export const renderPhase11InventoryHtml = (report: Phase11CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 11 (Ring 2D) 8-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 11 (Ring 2D) 8-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 11 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase11-' + activeDomain + '.csv';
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

export const writePhase11InventoryArtifacts = (
  rootDir: string,
  options: WritePhase11InventoryOptions = {}
): WritePhase11InventoryResult => {
  const report = buildPhase11CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase11-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase11InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase11-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase11-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase11-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase11InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase11InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase11InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
