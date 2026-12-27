import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase4SourceIds,
  extractScholarlyLookupKey,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_SKIP_LIVE_FETCH_IDS
} from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'

export type Phase4UnreportedReason =
  | 'waf_blocked_403_no_bypass'
  | 'video_media_deferred_p5_03'
  | 'unindexed_non_doi_paper'
  | 'ring2b_deferred_p5_03'
  | 'colocation_or_owner_operated_unsplit'
  | 'epoch_satellite_unobserved'
  | 'sec_xbrl_tag_absent_historical'
  | 'sec_xbrl_quarterly_footnote_omitted'
  | 'asc280_quarterly_or_below_10pct_threshold'
  | 'historical_2000_dotcom_control'
  | 'upstream_study_no_scalar_n'
  | 'metaculus_cdf_horizon_no_iqr'
  | 'wave3_eval_pending_isolated_from_terra'

export type Phase4DomainId =
  | 'sources'
  | 'supply_chokepoints'
  | 'data_centers'
  | 'corporate_financials'
  | 'structured_financing_deals'
  | 'historical_bubbles'
  | 'real_world_rcts'
  | 'claim_audits'
  | 'security_audits'
  | 'forecasts'
  | 'blockers_regimes_tier1'

export interface Phase4CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase4UnreportedReason | null
  readonly display: string
}

export interface Phase4AuditRow {
  readonly domain: Phase4DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase4CellResolution>>
}

export interface Phase4DomainSummary {
  readonly domain: Phase4DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase4CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase4DomainSummary[]
  readonly rows: readonly Phase4AuditRow[]
}

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Phase4UnreportedReason | null = null
): Phase4CellResolution => ({ state, reason, display })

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

const parseJsonSignalEntryCount = (raw: string | null | undefined): number => {
  if (!hasText(raw)) return 0
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0).length
    }
    if (parsed && typeof parsed === 'object') {
      return Object.values(parsed as Record<string, unknown>).filter(
        (val) => typeof val === 'string' && val.trim().length > 0
      ).length
    }
    return 0
  } catch {
    return 0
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

const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/

const RING2B_DEFERRED_CHOKEPOINTS = new Set([
  'dexterous-tactile-hands',
  'ndfeb-rare-earth-magnets',
  'precision-robot-actuators'
])
const SUPPLIER_ORGS = new Set(['nvidia', 'tsmc', 'asml'])
const HYPERSCALER_ORGS = new Set(['alphabet', 'amazon', 'meta-ai', 'microsoft', 'oracle'])
const DOTCOM_CONTROL_IDS = new Set(['deal-hist-lucent-vendor-financing-2000', 'deal-hist-nortel-vendor-financing-2000'])
const PRE_1986_BUBBLES = new Set(['uk-railways-1840s', 'electrification-1890s', 'radio-rca-1920s'])

export interface Phase4InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export const collectLatestCachedHttpStatusByUrl = (dirs: readonly string[]): ReadonlyMap<string, number> => {
  const best = new Map<string, { readonly stamp: string; readonly status: number }>()
  const walk = (dir: string): void => {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir).sort()) {
      const full = join(dir, entry)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.endsWith('.meta.json')) continue
      try {
        const parsed = JSON.parse(readFileSync(full, 'utf-8')) as {
          readonly url?: unknown
          readonly status?: unknown
          readonly fetched_at?: unknown
          readonly date_partition?: unknown
        }
        if (typeof parsed.url !== 'string' || typeof parsed.status !== 'number') continue
        const stamp =
          typeof parsed.fetched_at === 'string' && parsed.fetched_at.length > 0
            ? parsed.fetched_at
            : typeof parsed.date_partition === 'string'
              ? parsed.date_partition
              : ''
        const prev = best.get(parsed.url)
        if (!prev || stamp >= prev.stamp) {
          best.set(parsed.url, { stamp, status: parsed.status })
        }
      } catch {
        // Ignore malformed cache metadata entries
      }
    }
  }
  for (const dir of dirs) walk(dir)
  const statuses = new Map<string, number>()
  for (const [url, rec] of best) statuses.set(url, rec.status)
  return statuses
}

export const buildPhase4CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase4InventoryOptions = {}
): Phase4CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase4AuditRow[] = []

    const allSourceLocalRows = db.query('SELECT source_id, local_path FROM sources').all() as {
      readonly source_id: string
      readonly local_path: string | null
    }[]
    const allLocalOkSourceIds = new Set<string>()
    for (const s of allSourceLocalRows) {
      if (!hasText(s.local_path)) continue
      const fullPath = join(rootDir, s.local_path)
      if (!existsSync(fullPath) || statSync(fullPath).size < 200) continue
      if (s.local_path.startsWith('content/sources/digests/')) {
        const text = readFileSync(fullPath, 'utf-8')
        if (UNLINKED_DIGEST_RE.test(text)) continue
      }
      allLocalOkSourceIds.add(s.source_id)
    }

    // Domain A: Phase 4 PrimarySources
    const p4Ids = Array.from(computePhase4SourceIds(rootDir)).sort()
    const ph = p4Ids.map(() => '?').join(',')
    const sourceRows = (
      p4Ids.length > 0
        ? db.query(`SELECT * FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`).all(...p4Ids)
        : []
    ) as {
      readonly source_id: string
      readonly source_kind: string
      readonly title: string
      readonly published_at: string
      readonly canonical_url: string
      readonly license_spdx: string
      readonly storage_mode: string
      readonly content_sha256: string | null
      readonly local_path: string | null
      readonly citation_count: number | null
      readonly citation_velocity_per_yr: number | null
    }[]

    for (const s of sourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)

      const gradeCell: Phase4CellResolution =
        s.storage_mode === 'full_markdown_snapshot' && localOk
          ? cell('populated', 'A_verbatim_open_card')
          : !isBareRootUrl(s.canonical_url)
            ? cell('populated', 'B_dedicated_primary_url')
            : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase4CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase4CellResolution
      if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (PHASE4_SKIP_LIVE_FETCH_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (video deferred P5.03)', 'video_media_deferred_p5_03')
        } else if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else {
          shaCell = cell('unreported', 'null (WAF/403)', 'waf_blocked_403_no_bypass')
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

      let citCell: Phase4CellResolution
      if (s.source_kind !== 'paper') {
        citCell = cell('not_applicable', 'n/a (non-paper)')
      } else if (s.citation_count !== null) {
        citCell = cell(
          'populated',
          `${s.citation_count.toLocaleString('en-US')} (${s.citation_velocity_per_yr ?? '-'} /yr)`
        )
      } else if (extractScholarlyLookupKey(s.canonical_url) === null) {
        citCell = cell('unreported', 'unindexed non-DOI paper', 'unindexed_non_doi_paper')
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

    // Domain B: supply_chokepoints (19)
    const spofRows = db.query('SELECT * FROM supply_chokepoints ORDER BY id').all() as {
      readonly id: string
      readonly name: string
      readonly annual_capacity_ceiling: string | null
      readonly lead_time_years_low: number | null
      readonly lead_time_to_diversify_years: number | null
      readonly lead_time_years_high: number | null
      readonly halt_months_low: number | null
      readonly estimated_global_halt_months_if_failed: number | null
      readonly halt_months_high: number | null
      readonly natural_hazard_risk_level: string | null
      readonly primary_hazard_types: string | null
      readonly primary_source_ids: string | null
      readonly last_audited_at: string | null
    }[]

    for (const cp of spofRows) {
      const deferred = RING2B_DEFERRED_CHOKEPOINTS.has(cp.id)
      const hazardTypes = parseJsonStringArray(cp.primary_hazard_types)
      const srcIds = parseJsonStringArray(cp.primary_source_ids)

      const deferredOrGap = (missingLabel: string): Phase4CellResolution =>
        deferred ? cell('unreported', 'deferred P5.03', 'ring2b_deferred_p5_03') : cell('unfilled_gap', missingLabel)

      const hasLead =
        cp.lead_time_years_low !== null && cp.lead_time_to_diversify_years !== null && cp.lead_time_years_high !== null
      const hasHalt =
        cp.halt_months_low !== null &&
        cp.estimated_global_halt_months_if_failed !== null &&
        cp.halt_months_high !== null
      const allSrcOk = srcIds.length > 0 && srcIds.every((id) => allLocalOkSourceIds.has(id))

      rows.push({
        domain: 'supply_chokepoints',
        entity_id: cp.id,
        entity_label: cp.name,
        cells: {
          capacity_ceiling: hasText(cp.annual_capacity_ceiling)
            ? cell('populated', cp.annual_capacity_ceiling.slice(0, 60))
            : deferredOrGap('missing_capacity_ceiling'),
          lead_time_bounds: hasLead
            ? cell(
                'populated',
                `${cp.lead_time_years_low}-${cp.lead_time_to_diversify_years}-${cp.lead_time_years_high} yr`
              )
            : deferredOrGap('missing_lead_time_bounds'),
          halt_months_bounds: hasHalt
            ? cell(
                'populated',
                `${cp.halt_months_low}-${cp.estimated_global_halt_months_if_failed}-${cp.halt_months_high} mo`
              )
            : deferredOrGap('missing_halt_bounds'),
          hazard_classification:
            hasText(cp.natural_hazard_risk_level) && hazardTypes.length > 0
              ? cell('populated', `${cp.natural_hazard_risk_level} (${hazardTypes.length})`)
              : cell('unfilled_gap', 'missing_hazard_classification'),
          primary_source_citations: allSrcOk
            ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
            : deferredOrGap('missing_primary_sources'),
          last_audited_at: hasText(cp.last_audited_at)
            ? cell('populated', cp.last_audited_at)
            : deferredOrGap('missing_last_audited_at')
        }
      })
    }

    // Domain C: data_centers (101)
    const dcRows = db.query('SELECT * FROM data_centers ORDER BY facility_id').all() as {
      readonly facility_id: string
      readonly name: string
      readonly owner_org_id: string | null
      readonly owner_confidence: string | null
      readonly operator_org_id: string | null
      readonly status: string
      readonly power_capacity_mw: number | null
      readonly pue_est: number | null
      readonly h100_equivalents_est: number | null
      readonly capex_usd_b: number | null
      readonly cooling_notes: string | null
      readonly water_usage_m_gal_yr: number | null
      readonly actual_online_date: string | null
      readonly target_online_date: string | null
    }[]

    for (const dc of dcRows) {
      const ownerCell: Phase4CellResolution =
        hasText(dc.owner_org_id) && hasText(dc.owner_confidence)
          ? cell('populated', `${dc.owner_org_id} (${dc.owner_confidence})`)
          : cell('unfilled_gap', 'missing_owner_or_confidence')

      let opCell: Phase4CellResolution
      if (hasText(dc.operator_org_id)) {
        opCell = cell('populated', dc.operator_org_id)
      } else if (dc.owner_confidence === 'unreported') {
        opCell = cell('undisclosed_proprietary', 'colocation owner undisclosed')
      } else if (hasText(dc.owner_org_id)) {
        opCell = cell('unreported', 'owner-operated / unsplit', 'colocation_or_owner_operated_unsplit')
      } else {
        opCell = cell('unfilled_gap', 'missing_operator')
      }

      let coolCell: Phase4CellResolution
      if (dc.water_usage_m_gal_yr !== null) {
        coolCell = cell('populated', `${dc.water_usage_m_gal_yr} Mgal/yr`)
      } else if (hasText(dc.cooling_notes)) {
        coolCell = cell('undisclosed_proprietary', 'cooling notes; water undisclosed')
      } else {
        coolCell = cell('unreported', 'satellite unobserved', 'epoch_satellite_unobserved')
      }

      let onlineCell: Phase4CellResolution
      if (dc.status === 'operational' && hasText(dc.actual_online_date)) {
        onlineCell = cell('populated', dc.actual_online_date)
      } else if (dc.status === 'under_construction' && hasText(dc.target_online_date)) {
        onlineCell = cell('populated', `target ${dc.target_online_date}`)
      } else {
        onlineCell = cell('unfilled_gap', `missing_online_date (${dc.status})`)
      }

      rows.push({
        domain: 'data_centers',
        entity_id: dc.facility_id,
        entity_label: dc.name.slice(0, 90),
        cells: {
          owner_and_confidence: ownerCell,
          operator_org_id: opCell,
          power_and_pue:
            dc.power_capacity_mw !== null && dc.pue_est !== null
              ? cell('populated', `${dc.power_capacity_mw} MW / PUE ${dc.pue_est}`)
              : cell('unfilled_gap', 'missing_power_or_pue'),
          h100e_and_capex:
            dc.h100_equivalents_est !== null && dc.capex_usd_b !== null
              ? cell('populated', `${dc.h100_equivalents_est.toLocaleString('en-US')} / $${dc.capex_usd_b}B`)
              : cell('unfilled_gap', 'missing_h100e_or_capex'),
          cooling_and_water: coolCell,
          online_timeline_date: onlineCell
        }
      })
    }

    // Domain D: corporate_financials (121)
    const cfRows = db
      .query('SELECT * FROM corporate_financials ORDER BY org_id, period_end_date, snapshot_id')
      .all() as {
      readonly snapshot_id: string
      readonly org_id: string
      readonly fiscal_period: string
      readonly filing_type: string
      readonly period_end_date: string | null
      readonly total_revenue_usd_b: number | null
      readonly total_debt_usd_b: number | null
      readonly capex_usd_b: number | null
      readonly free_cash_flow_usd_b: number | null
      readonly gpu_useful_life_years_accounting: number | null
      readonly operating_lease_liability_usd_b: number | null
      readonly top_customers_count_disclosed: number | null
      readonly top_customers_revenue_share_pct: number | null
      readonly sec_accession_number: string | null
      readonly source_id: string | null
    }[]

    for (const cf of cfRows) {
      let capexCell: Phase4CellResolution
      if (cf.capex_usd_b !== null && cf.free_cash_flow_usd_b !== null) {
        capexCell = cell('populated', `CapEx $${cf.capex_usd_b}B / FCF $${cf.free_cash_flow_usd_b}B`)
      } else if (cf.org_id === 'nvidia' && hasText(cf.period_end_date) && cf.period_end_date < '2023-01-01') {
        capexCell = cell('unreported', 'pre-FY24 XBRL capex absent', 'sec_xbrl_tag_absent_historical')
      } else {
        capexCell = cell('unfilled_gap', 'missing_capex_or_fcf')
      }

      let gpuLifeCell: Phase4CellResolution
      if (cf.gpu_useful_life_years_accounting !== null) {
        gpuLifeCell = cell('populated', `${cf.gpu_useful_life_years_accounting} yr`)
      } else if (SUPPLIER_ORGS.has(cf.org_id)) {
        gpuLifeCell = cell('not_applicable', 'n/a (supplier)')
      } else {
        gpuLifeCell = cell('unfilled_gap', 'missing_gpu_useful_life')
      }

      let leaseCell: Phase4CellResolution
      if (cf.operating_lease_liability_usd_b !== null) {
        leaseCell = cell('populated', `$${cf.operating_lease_liability_usd_b}B op-lease`)
      } else if (
        (cf.org_id === 'asml' && cf.filing_type === '20-F') ||
        (cf.org_id === 'oracle' && cf.filing_type === '10-Q')
      ) {
        leaseCell = cell('unreported', 'XBRL lease tag omitted', 'sec_xbrl_quarterly_footnote_omitted')
      } else {
        leaseCell = cell('unfilled_gap', 'missing_lease_footnote')
      }

      let asc280Cell: Phase4CellResolution
      if (cf.top_customers_count_disclosed !== null) {
        asc280Cell = cell(
          'populated',
          `n=${cf.top_customers_count_disclosed}${cf.top_customers_revenue_share_pct !== null ? ` (${cf.top_customers_revenue_share_pct}%)` : ''}`
        )
      } else if (HYPERSCALER_ORGS.has(cf.org_id)) {
        asc280Cell = cell('not_applicable', 'n/a (diversified hyperscaler)')
      } else if (SUPPLIER_ORGS.has(cf.org_id)) {
        asc280Cell = cell('unreported', 'interim / <10% threshold', 'asc280_quarterly_or_below_10pct_threshold')
      } else {
        asc280Cell = cell('unfilled_gap', 'missing_asc280')
      }

      rows.push({
        domain: 'corporate_financials',
        entity_id: cf.snapshot_id,
        entity_label: `${cf.org_id} ${cf.fiscal_period} (${cf.filing_type})`,
        cells: {
          revenue_and_debt:
            cf.total_revenue_usd_b !== null && cf.total_debt_usd_b !== null
              ? cell('populated', `Rev $${cf.total_revenue_usd_b}B / Debt $${cf.total_debt_usd_b}B`)
              : cell('unfilled_gap', 'missing_rev_or_debt'),
          capex_and_fcf: capexCell,
          gpu_useful_life: gpuLifeCell,
          lease_and_off_bs_footnotes: leaseCell,
          asc280_customer_concentration: asc280Cell,
          sec_provenance_anchor:
            hasText(cf.sec_accession_number) && hasText(cf.source_id) && allLocalOkSourceIds.has(cf.source_id)
              ? cell('populated', cf.sec_accession_number)
              : cell('unfilled_gap', 'missing_sec_provenance')
        }
      })
    }

    // Domain E: structured_financing_deals (52)
    const dealRows = db.query('SELECT * FROM structured_financing_deals ORDER BY deal_id').all() as {
      readonly deal_id: string
      readonly deal_name: string
      readonly deal_status: string | null
      readonly principal_or_commitment_usd_b: number | null
      readonly on_balance_sheet_recognized_usd_b: number | null
      readonly off_balance_sheet_contingent_usd_b: number | null
      readonly gaap_accounting_mechanism: string | null
      readonly sec_accession_number: string | null
      readonly economic_risk_holder_notes: string | null
      readonly evidence_tier: string | null
      readonly source_id: string | null
    }[]

    for (const d of dealRows) {
      let splitCell: Phase4CellResolution
      if (d.on_balance_sheet_recognized_usd_b !== null || d.off_balance_sheet_contingent_usd_b !== null) {
        splitCell = cell(
          'populated',
          `on=$${d.on_balance_sheet_recognized_usd_b ?? 'null'}B / off=$${d.off_balance_sheet_contingent_usd_b ?? 'null'}B`
        )
      } else if (DOTCOM_CONTROL_IDS.has(d.deal_id)) {
        splitCell = cell('unreported', '2000 dot-com control', 'historical_2000_dotcom_control')
      } else {
        splitCell = cell('unfilled_gap', 'missing_on_off_bs_split')
      }

      let accCell: Phase4CellResolution
      if (hasText(d.sec_accession_number)) {
        accCell = cell('populated', d.sec_accession_number)
      } else if (d.deal_status === 'historical_benchmark') {
        accCell = cell('not_applicable', 'n/a (historical benchmark control)')
      } else {
        accCell = cell('undisclosed_proprietary', 'private / non-EDGAR deal')
      }

      const mechs = parseJsonStringArray(d.gaap_accounting_mechanism)
      rows.push({
        domain: 'structured_financing_deals',
        entity_id: d.deal_id,
        entity_label: d.deal_name.slice(0, 90),
        cells: {
          principal_or_commitment:
            d.principal_or_commitment_usd_b !== null
              ? cell('populated', `$${d.principal_or_commitment_usd_b}B`)
              : cell('unfilled_gap', 'missing_principal'),
          on_vs_off_bs_split: splitCell,
          gaap_mechanism:
            mechs.length > 0
              ? cell('populated', mechs.join(', ').slice(0, 70))
              : cell('unfilled_gap', 'missing_gaap_mech'),
          sec_accession_or_filing: accCell,
          risk_holder_notes: hasText(d.economic_risk_holder_notes)
            ? cell('populated', 'documented')
            : cell('unfilled_gap', 'missing_risk_notes'),
          evidence_tier_and_source:
            hasText(d.evidence_tier) && hasText(d.source_id) && allLocalOkSourceIds.has(d.source_id)
              ? cell('populated', `${d.evidence_tier} (${d.source_id})`)
              : cell('unfilled_gap', 'missing_evidence_or_source')
        }
      })
    }

    // Domain F: historical_bubbles (8)
    const bubbleRows = db.query('SELECT * FROM historical_bubbles ORDER BY era_start_year, id').all() as {
      readonly id: string
      readonly name: string
      readonly peak_year: number | null
      readonly trough_year: number | null
      readonly peak_capex_pct_gdp_low: number | null
      readonly peak_capex_pct_gdp_high: number | null
      readonly asset_useful_life_years: number | null
      readonly equity_drawdown_pct: number | null
      readonly peak_shiller_cape: number | null
      readonly peak_credit_spread_bps: number | null
      readonly source_ids: string | null
    }[]

    for (const b of bubbleRows) {
      const srcIds = parseJsonStringArray(b.source_ids)
      const isOngoing = b.id === 'ai-cycle-2022-present'

      rows.push({
        domain: 'historical_bubbles',
        entity_id: b.id,
        entity_label: b.name,
        cells: {
          capex_and_useful_life:
            (b.peak_capex_pct_gdp_low !== null || b.peak_capex_pct_gdp_high !== null) &&
            b.asset_useful_life_years !== null
              ? cell(
                  'populated',
                  `${b.peak_capex_pct_gdp_low ?? '?'}-${b.peak_capex_pct_gdp_high ?? '?'}% / ${b.asset_useful_life_years} yr`
                )
              : cell('unfilled_gap', 'missing_capex_or_life'),
          peak_trough_chronology:
            b.peak_year !== null && b.trough_year !== null
              ? cell('populated', `${b.peak_year}-${b.trough_year}`)
              : isOngoing
                ? cell('not_applicable', 'n/a (right-censored ongoing)')
                : cell('unfilled_gap', 'missing_peak_trough'),
          equity_drawdown_pct:
            b.equity_drawdown_pct !== null
              ? cell('populated', `${b.equity_drawdown_pct}%`)
              : isOngoing
                ? cell('not_applicable', 'n/a (right-censored ongoing)')
                : cell('unfilled_gap', 'missing_drawdown'),
          shiller_cape_bridge:
            b.peak_shiller_cape !== null
              ? cell('populated', String(b.peak_shiller_cape))
              : b.id === 'uk-railways-1840s'
                ? cell('not_applicable', 'n/a (pre-1881 Shiller CAPE)')
                : cell('unfilled_gap', 'missing_shiller_cape'),
          credit_spread_bps_bridge:
            b.peak_credit_spread_bps !== null
              ? cell('populated', `${b.peak_credit_spread_bps} bps`)
              : PRE_1986_BUBBLES.has(b.id)
                ? cell('not_applicable', 'n/a (pre-1986 FRED BAA10Y)')
                : cell('unfilled_gap', 'missing_credit_spread'),
          primary_source_citations:
            srcIds.length > 0 && srcIds.every((id) => allLocalOkSourceIds.has(id))
              ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
              : cell('unfilled_gap', 'missing_primary_sources')
        }
      })
    }

    // Domain G: real_world_rcts (47 — excluding Ring 2B physical_robotics rows added in P5.06)
    const rctRows = db
      .query(
        "SELECT * FROM real_world_rcts WHERE domain_pillar IS NULL OR domain_pillar != 'physical_robotics' ORDER BY domain_pillar, study_id"
      )
      .all() as {
      readonly study_id: string
      readonly title: string
      readonly domain_pillar: string | null
      readonly study_design: string | null
      readonly sample_size_n: number | null
      readonly measured_effect_pct: number | null
      readonly control_baseline: string | null
      readonly outcome_metric: string | null
      readonly evidence_tier: string | null
      readonly source_id: string | null
    }[]

    for (const r of rctRows) {
      let nCell: Phase4CellResolution
      if (r.sample_size_n !== null) {
        nCell = cell('populated', r.sample_size_n.toLocaleString('en-US'))
      } else if (
        r.study_design === 'scientific_discovery_benchmark' ||
        r.study_design === 'scientific_discovery_experimental'
      ) {
        nCell = cell('not_applicable', 'n/a (discovery benchmark/exp)')
      } else {
        nCell = cell('unreported', 'no scalar participant n', 'upstream_study_no_scalar_n')
      }

      let effectCell: Phase4CellResolution
      if (r.measured_effect_pct !== null) {
        effectCell = cell('populated', `${r.measured_effect_pct}%`)
      } else if (r.study_design === 'observational_enterprise_audit') {
        effectCell = cell('not_applicable', 'n/a (Pass 4ac observational)')
      } else if (hasText(r.outcome_metric)) {
        effectCell = cell('not_applicable', 'n/a (discrete/non-scalar metric)')
      } else {
        effectCell = cell('unfilled_gap', 'missing_effect_and_metric')
      }

      rows.push({
        domain: 'real_world_rcts',
        entity_id: r.study_id,
        entity_label: r.title.slice(0, 90),
        cells: {
          domain_and_design:
            hasText(r.domain_pillar) && hasText(r.study_design)
              ? cell('populated', `${r.domain_pillar} / ${r.study_design}`)
              : cell('unfilled_gap', 'missing_domain_or_design'),
          sample_size_n: nCell,
          measured_effect_or_discrete: effectCell,
          control_and_outcome_spec:
            hasText(r.control_baseline) && hasText(r.outcome_metric)
              ? cell('populated', r.outcome_metric.slice(0, 60))
              : cell('unfilled_gap', 'missing_control_or_outcome'),
          evidence_tier: hasText(r.evidence_tier)
            ? cell('populated', r.evidence_tier)
            : cell('unfilled_gap', 'missing_evidence_tier'),
          primary_source_citation:
            hasText(r.source_id) && allLocalOkSourceIds.has(r.source_id)
              ? cell('populated', r.source_id)
              : cell('unfilled_gap', 'missing_primary_source')
        }
      })
    }

    // Domain H: claim_audits (39 Phase 4 frontier-lab + legacy tesla anchor)
    const claimRows = db
      .query(
        `SELECT * FROM claim_audits
         WHERE issuer_org_id IN ('openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai')
            OR claim_id = 'claim-tesla-optimus-20k-week'
         ORDER BY issuer_org_id, claim_id`
      )
      .all() as {
      readonly claim_id: string
      readonly issuer_org_id: string
      readonly claim_summary: string
      readonly audit_dimension: string | null
      readonly metric_unit: string | null
      readonly verification_status: string | null
      readonly hype_delta: number | null
      readonly independent_source_id: string | null
      readonly evidence_tier: string | null
      readonly counter_evidence_summary: string | null
    }[]

    for (const c of claimRows) {
      const isTesla = c.claim_id === 'claim-tesla-optimus-20k-week'
      const teslaOrGap = (missingLabel: string): Phase4CellResolution =>
        isTesla ? cell('unreported', 'deferred P5.03', 'ring2b_deferred_p5_03') : cell('unfilled_gap', missingLabel)

      let hdCell: Phase4CellResolution
      if (c.hype_delta !== null) {
        hdCell = cell('populated', String(c.hype_delta))
      } else if (isTesla) {
        hdCell = cell('unreported', 'deferred P5.03', 'ring2b_deferred_p5_03')
      } else if (c.claim_id === 'claim-xai-southaven-colossus2-deployment-suit-2026') {
        hdCell = cell('not_applicable', 'n/a (pending litigation)')
      } else if (c.verification_status === 'unverifiable') {
        hdCell = cell('undisclosed_proprietary', 'unverifiable / closed')
      } else if (hasText(c.verification_status) && c.verification_status !== 'pending') {
        hdCell = cell('not_applicable', 'n/a (qualitative/asymmetric)')
      } else {
        hdCell = cell('unfilled_gap', 'missing_hype_delta')
      }

      rows.push({
        domain: 'claim_audits',
        entity_id: c.claim_id,
        entity_label: `${c.issuer_org_id}: ${c.claim_summary.slice(0, 75)}`,
        cells: {
          audit_dimension_and_unit: hasText(c.audit_dimension)
            ? cell('populated', `${c.audit_dimension} (${c.metric_unit ?? 'qualitative'})`)
            : teslaOrGap('missing_audit_dimension'),
          verification_status: hasText(c.verification_status)
            ? cell('populated', c.verification_status)
            : cell('unfilled_gap', 'missing_verification_status'),
          quantitative_hype_delta: hdCell,
          independent_source_citation:
            hasText(c.independent_source_id) && allLocalOkSourceIds.has(c.independent_source_id)
              ? cell('populated', c.independent_source_id)
              : teslaOrGap('missing_independent_source'),
          evidence_tier: hasText(c.evidence_tier)
            ? cell('populated', c.evidence_tier)
            : teslaOrGap('missing_evidence_tier'),
          counter_evidence_summary: hasText(c.counter_evidence_summary)
            ? cell('populated', 'documented')
            : teslaOrGap('missing_counter_evidence')
        }
      })
    }

    // Domain I: security_audits (181)
    const secRows = db.query('SELECT * FROM security_audits ORDER BY security_domain, audit_id').all() as {
      readonly audit_id: string
      readonly target_system: string
      readonly security_domain: string | null
      readonly empirical_metric_name: string | null
      readonly empirical_metric_value: number | null
      readonly empirical_metric_unit: string | null
      readonly baseline_metric_value: number | null
      readonly baseline_metric_unit: string | null
      readonly baseline_comparison_notes: string | null
      readonly defensive_countermeasure_maturity: string | null
      readonly linked_blocker_ids: string | null
      readonly evidence_tier: string | null
      readonly source_id: string | null
      readonly counter_evidence_summary: string | null
    }[]

    for (const s of secRows) {
      const blockerIds = parseJsonStringArray(s.linked_blocker_ids)
      rows.push({
        domain: 'security_audits',
        entity_id: s.audit_id,
        entity_label: s.target_system.slice(0, 90),
        cells: {
          security_domain: hasText(s.security_domain)
            ? cell('populated', s.security_domain)
            : cell('unfilled_gap', 'missing_domain'),
          empirical_metric:
            s.empirical_metric_value !== null
              ? cell('populated', `${s.empirical_metric_value} ${s.empirical_metric_unit ?? ''}`.trim())
              : hasText(s.empirical_metric_name)
                ? cell('not_applicable', 'n/a (qualitative/named metric)')
                : cell('unfilled_gap', 'missing_empirical_metric'),
          baseline_comparison:
            s.baseline_metric_value !== null
              ? cell('populated', `${s.baseline_metric_value} ${s.baseline_metric_unit ?? ''}`.trim())
              : hasText(s.baseline_comparison_notes)
                ? cell('not_applicable', 'n/a (narrative baseline)')
                : cell('unfilled_gap', 'missing_baseline'),
          defensive_maturity: hasText(s.defensive_countermeasure_maturity)
            ? cell('populated', s.defensive_countermeasure_maturity)
            : cell('unfilled_gap', 'missing_maturity'),
          linked_blockers_and_tier:
            hasText(s.evidence_tier) &&
            blockerIds.length > 0 &&
            hasText(s.source_id) &&
            allLocalOkSourceIds.has(s.source_id)
              ? cell('populated', `${s.evidence_tier} (${blockerIds.length} blk)`)
              : cell('unfilled_gap', 'missing_blocker_tier_or_source'),
          counter_evidence_summary: hasText(s.counter_evidence_summary)
            ? cell('populated', 'documented')
            : cell('unfilled_gap', 'missing_counter_evidence')
        }
      })
    }

    // Domain J: forecasts (56 Phase 4 rows; exclude Ring 2B P5.09 forecast domains)
    const fcRows = db
      .query(
        "SELECT * FROM forecasts WHERE forecast_domain IS NULL OR forecast_domain NOT IN ('robotics_scaling_and_spof', 'embodied_autonomy_and_workspace', 'regional_unemployment_and_fiscal') ORDER BY forecaster_type, forecast_id"
      )
      .all() as {
      readonly forecast_id: string
      readonly forecaster_type: string
      readonly question_text: string
      readonly horizon_bucket: string | null
      readonly git_commit_or_doi_anchor: string | null
      readonly probability_0_to_1: number | null
      readonly probability_low_0_to_1: number | null
      readonly probability_high_0_to_1: number | null
      readonly brier_score: number | null
      readonly log_loss: number | null
      readonly resolution_criteria_summary: string | null
      readonly rationale_and_anchor_summary: string | null
      readonly counter_evidence_summary: string | null
      readonly source_id: string | null
      readonly linked_regime_ids: string | null
    }[]

    const regimeVerifiedSourceIds = new Map<string, string[]>()
    for (const f of fcRows) {
      if (!hasText(f.source_id) || !allLocalOkSourceIds.has(f.source_id)) continue
      for (const rid of parseJsonStringArray(f.linked_regime_ids)) {
        const list = regimeVerifiedSourceIds.get(rid) ?? []
        list.push(f.source_id)
        regimeVerifiedSourceIds.set(rid, list)
      }
    }

    for (const f of fcRows) {
      let probCell: Phase4CellResolution
      if (f.probability_0_to_1 !== null && f.probability_low_0_to_1 !== null && f.probability_high_0_to_1 !== null) {
        probCell = cell(
          'populated',
          `${f.probability_0_to_1} [${f.probability_low_0_to_1}, ${f.probability_high_0_to_1}]`
        )
      } else if (f.probability_0_to_1 !== null && f.forecaster_type === 'metaculus_community') {
        probCell = cell('unreported', 'Metaculus CDF horizon (no IQR)', 'metaculus_cdf_horizon_no_iqr')
      } else {
        probCell = cell('unfilled_gap', 'missing_prob_or_band')
      }

      let brierCell: Phase4CellResolution
      if (f.horizon_bucket === 'retrospective_scored') {
        brierCell =
          f.brier_score !== null && f.log_loss !== null
            ? cell('populated', `Brier ${f.brier_score} / LL ${f.log_loss}`)
            : cell('unfilled_gap', 'missing_brier_or_log_loss')
      } else {
        brierCell = cell('not_applicable', 'n/a (future 2027-2040+)')
      }

      rows.push({
        domain: 'forecasts',
        entity_id: f.forecast_id,
        entity_label: f.question_text.slice(0, 90),
        cells: {
          git_sha_or_doi_anchor: hasText(f.git_commit_or_doi_anchor)
            ? cell('populated', f.git_commit_or_doi_anchor.slice(0, 18))
            : cell('unfilled_gap', 'missing_anchor'),
          probability_and_band: probCell,
          brier_resolution_state: brierCell,
          resolution_criteria: hasText(f.resolution_criteria_summary)
            ? cell('populated', 'documented')
            : cell('unfilled_gap', 'missing_resolution_criteria'),
          rationale_and_counter:
            hasText(f.rationale_and_anchor_summary) && hasText(f.counter_evidence_summary)
              ? cell('populated', 'documented')
              : cell('unfilled_gap', 'missing_rationale_or_counter'),
          primary_source_citation:
            hasText(f.source_id) && allLocalOkSourceIds.has(f.source_id)
              ? cell('populated', f.source_id)
              : cell('unfilled_gap', 'missing_primary_source')
        }
      })
    }

    // Domain K: blockers_regimes_tier1 (13 blockers + 5 regimes + 22 Tier-1 models = 40)
    const blkRegimeDossierPath = join(rootDir, 'content', 'audits', 'structural-blockers-and-regimes.md')
    const blkRegimeDossierOk = existsSync(blkRegimeDossierPath) && statSync(blkRegimeDossierPath).size >= 1000
    const blkRegimeDossierText = blkRegimeDossierOk ? readFileSync(blkRegimeDossierPath, 'utf-8') : ''
    const auditsReadmePath = join(rootDir, 'content', 'audits', 'README.md')
    const auditsReadmeText = existsSync(auditsReadmePath) ? readFileSync(auditsReadmePath, 'utf-8') : ''
    const modelsReadmePath = join(rootDir, 'content', 'models', 'README.md')
    const modelsReadmeText = existsSync(modelsReadmePath) ? readFileSync(modelsReadmePath, 'utf-8') : ''

    const blockerRows = db.query('SELECT * FROM blockers ORDER BY "order", id').all() as {
      readonly id: string
      readonly name: string
      readonly source_ids: string | null
      readonly bull_falsification_trigger: string | null
      readonly bear_confirmation_trigger: string | null
    }[]
    for (const b of blockerRows) {
      const srcIds = parseJsonStringArray(b.source_ids)
      rows.push({
        domain: 'blockers_regimes_tier1',
        entity_id: b.id,
        entity_label: b.name,
        cells: {
          entity_kind: cell('populated', 'blocker'),
          dossier_md_present:
            blkRegimeDossierOk && blkRegimeDossierText.includes(b.id)
              ? cell('populated', 'structural-blockers-and-regimes.md')
              : cell('unfilled_gap', 'missing_in_dossier'),
          primary_source_citations:
            srcIds.length > 0 && srcIds.every((id) => allLocalOkSourceIds.has(id))
              ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
              : cell('unfilled_gap', 'missing_blocker_sources'),
          falsification_or_eval_anchor:
            hasText(b.bull_falsification_trigger) && hasText(b.bear_confirmation_trigger)
              ? cell('populated', 'bull+bear triggers')
              : cell('unfilled_gap', 'missing_triggers'),
          index_linked: auditsReadmeText.includes('structural-blockers-and-regimes.md')
            ? cell('populated', 'content/audits/README.md')
            : cell('unfilled_gap', 'unlinked_in_audits_readme')
        }
      })
    }

    const regimeRows = db.query('SELECT * FROM regimes ORDER BY code, id').all() as {
      readonly id: string
      readonly name: string
      readonly confirming_signals_by_year: string | null
      readonly falsifying_signals_by_year: string | null
    }[]
    for (const r of regimeRows) {
      const linkedSources = regimeVerifiedSourceIds.get(r.id) ?? []
      const confCount = parseJsonSignalEntryCount(r.confirming_signals_by_year)
      const falsCount = parseJsonSignalEntryCount(r.falsifying_signals_by_year)
      rows.push({
        domain: 'blockers_regimes_tier1',
        entity_id: r.id,
        entity_label: r.name,
        cells: {
          entity_kind: cell('populated', 'regime'),
          dossier_md_present:
            blkRegimeDossierOk && blkRegimeDossierText.includes(r.id)
              ? cell('populated', 'structural-blockers-and-regimes.md')
              : cell('unfilled_gap', 'missing_in_dossier'),
          primary_source_citations:
            linkedSources.length > 0
              ? cell('populated', `${linkedSources.length} forecast src(s)`)
              : cell('unfilled_gap', 'no_linked_forecast_source'),
          falsification_or_eval_anchor:
            confCount > 0 && falsCount > 0
              ? cell('populated', `confirm=${confCount} / falsify=${falsCount}`)
              : cell('unfilled_gap', 'missing_regime_signals'),
          index_linked: auditsReadmeText.includes('structural-blockers-and-regimes.md')
            ? cell('populated', 'content/audits/README.md')
            : cell('unfilled_gap', 'unlinked_in_audits_readme')
        }
      })
    }

    const tier1Rows = db
      .query(
        `SELECT m.id, m.name, m.primary_source_ids,
          (SELECT COUNT(*) FROM evals e WHERE e.model_id = m.id) AS eval_cnt,
          (SELECT COUNT(*) FROM composites c WHERE c.model_id = m.id) AS comp_cnt
         FROM models m ORDER BY m.release_date, m.id`
      )
      .all() as {
      readonly id: string
      readonly name: string
      readonly primary_source_ids: string | null
      readonly eval_cnt: number
      readonly comp_cnt: number
    }[]
    for (const m of tier1Rows) {
      const dossierRel = `content/models/${m.id}.md`
      const dossierAbs = join(rootDir, dossierRel)
      const hasDossier = existsSync(dossierAbs) && statSync(dossierAbs).size >= 1000
      const srcIds = parseJsonStringArray(m.primary_source_ids)
      const allSrcOk = srcIds.length > 0 && srcIds.every((id) => allLocalOkSourceIds.has(id))
      const totalEvalAnchor = m.eval_cnt + m.comp_cnt

      let evalCell: Phase4CellResolution
      if (totalEvalAnchor > 0) {
        evalCell = cell('populated', `evals=${m.eval_cnt}, comp=${m.comp_cnt}`)
      } else if (m.id === 'openai/gpt-6.1-skydive') {
        evalCell = cell(
          'unreported',
          'Wave 3 eval pending (isolated from Terra)',
          'wave3_eval_pending_isolated_from_terra'
        )
      } else {
        evalCell = cell('unfilled_gap', '0_evals_and_composites')
      }

      rows.push({
        domain: 'blockers_regimes_tier1',
        entity_id: m.id,
        entity_label: m.name,
        cells: {
          entity_kind: cell('populated', 'tier1_model'),
          dossier_md_present: hasDossier
            ? cell('populated', dossierRel)
            : cell('unfilled_gap', 'missing_tier1_dossier'),
          primary_source_citations: allSrcOk
            ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
            : cell('unfilled_gap', 'missing_model_sources'),
          falsification_or_eval_anchor: evalCell,
          index_linked: modelsReadmeText.includes(m.id)
            ? cell('populated', 'content/models/README.md')
            : cell('unfilled_gap', 'unlinked_in_models_readme')
        }
      })
    }

    const domainMeta: readonly {
      readonly domain: Phase4DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: 'Domain A: Phase 4 PrimarySources',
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
        domain: 'supply_chokepoints',
        title: 'Domain B: Supply Chokepoints DAG (19)',
        cols: [
          'capacity_ceiling',
          'lead_time_bounds',
          'halt_months_bounds',
          'hazard_classification',
          'primary_source_citations',
          'last_audited_at'
        ]
      },
      {
        domain: 'data_centers',
        title: 'Domain C: Frontier Data Centers (101)',
        cols: [
          'owner_and_confidence',
          'operator_org_id',
          'power_and_pue',
          'h100e_and_capex',
          'cooling_and_water',
          'online_timeline_date'
        ]
      },
      {
        domain: 'corporate_financials',
        title: 'Domain D: Corporate Financials (121)',
        cols: [
          'revenue_and_debt',
          'capex_and_fcf',
          'gpu_useful_life',
          'lease_and_off_bs_footnotes',
          'asc280_customer_concentration',
          'sec_provenance_anchor'
        ]
      },
      {
        domain: 'structured_financing_deals',
        title: 'Domain E: Structured Financing Deals (52)',
        cols: [
          'principal_or_commitment',
          'on_vs_off_bs_split',
          'gaap_mechanism',
          'sec_accession_or_filing',
          'risk_holder_notes',
          'evidence_tier_and_source'
        ]
      },
      {
        domain: 'historical_bubbles',
        title: 'Domain F: Historical Bubbles Cliometrics (8)',
        cols: [
          'capex_and_useful_life',
          'peak_trough_chronology',
          'equity_drawdown_pct',
          'shiller_cape_bridge',
          'credit_spread_bps_bridge',
          'primary_source_citations'
        ]
      },
      {
        domain: 'real_world_rcts',
        title: 'Domain G: Ecological Ground-Truth RCTs (47)',
        cols: [
          'domain_and_design',
          'sample_size_n',
          'measured_effect_or_discrete',
          'control_and_outcome_spec',
          'evidence_tier',
          'primary_source_citation'
        ]
      },
      {
        domain: 'claim_audits',
        title: 'Domain H: Frontier-Lab Claim Audits (39)',
        cols: [
          'audit_dimension_and_unit',
          'verification_status',
          'quantitative_hype_delta',
          'independent_source_citation',
          'evidence_tier',
          'counter_evidence_summary'
        ]
      },
      {
        domain: 'security_audits',
        title: 'Domain I: Defensive AI Security Audits (181)',
        cols: [
          'security_domain',
          'empirical_metric',
          'baseline_comparison',
          'defensive_maturity',
          'linked_blockers_and_tier',
          'counter_evidence_summary'
        ]
      },
      {
        domain: 'forecasts',
        title: 'Domain J: Pre-Registered Forecasts (56)',
        cols: [
          'git_sha_or_doi_anchor',
          'probability_and_band',
          'brier_resolution_state',
          'resolution_criteria',
          'rationale_and_counter',
          'primary_source_citation'
        ]
      },
      {
        domain: 'blockers_regimes_tier1',
        title: 'Domain K: Blockers, Regimes & Tier-1 Models (40)',
        cols: [
          'entity_kind',
          'dossier_md_present',
          'primary_source_citations',
          'falsification_or_eval_anchor',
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

    const domains: Phase4DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase4InventoryMarkdown = (report: Phase4CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const lines: string[] = [
    '# Phase 4 (Rings 2 & 4) 11-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 4 domains  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**`,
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

export const renderPhase4InventoryCsv = (report: Phase4CoverageReport): string => {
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

export const renderPhase4InventoryHtml = (report: Phase4CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 4 (Rings 2 &amp; 4) 11-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 4 (Rings 2 &amp; 4) 11-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 4 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase4-' + activeDomain + '.csv';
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

export interface WritePhase4InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase4InventoryResult {
  readonly report: Phase4CoverageReport
  readonly markdownPath: string | null
  readonly csvPath: string | null
  readonly jsonPath: string | null
  readonly distHtmlPath: string | null
  readonly extraHtmlPath: string | null
}

export const writePhase4InventoryArtifacts = (
  rootDir: string,
  options: WritePhase4InventoryOptions = {}
): WritePhase4InventoryResult => {
  const report = buildPhase4CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase4-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase4InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase4-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase4-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase4-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase4InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase4InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase4InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
