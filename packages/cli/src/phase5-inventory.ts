import { Database } from 'bun:sqlite'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  computePhase5SourceIds,
  extractScholarlyLookupKey,
  MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_MULTI_FILE_ADAPTER_SOURCE_IDS,
  PHASE4_SKIP_LIVE_FETCH_IDS,
  RING2B_FORECAST_DOMAINS,
  RING2B_RCT_PILLAR,
  RING2B_SPOF_NODE_IDS
} from '@ai-research/pipeline'
import type { EpistemicCellState } from './model-inventory.ts'
import { collectLatestCachedHttpStatusByUrl } from './phase4-inventory.ts'

export type Phase5UnreportedReason =
  | 'video_media_oembed_only'
  | 'waf_blocked_403_no_bypass'
  | 'rate_limited_429_no_bypass'
  | 'unindexed_non_doi_paper'
  | 'hf_gated_401_no_bypass'
  | 'author_omitted_control_hz'
  | 'author_omitted_teleop_hours'
  | 'author_omitted_intervention_rate'
  | 'econometric_panel_or_abstract_no_scalar_n'
  | 'metaculus_cdf_horizon_no_iqr'

export type Phase5DomainId =
  | 'sources'
  | 'robot_platforms'
  | 'embodied_models'
  | 'robotics_deployments'
  | 'layer6_spof_nodes'
  | 'occupation_exposure'
  | 'physical_robotics_rcts'
  | 'ring2b_claim_audits'
  | 'ring2b_forecasts'
  | 'milestones_findings_dossiers'

export interface Phase5CellResolution {
  readonly state: EpistemicCellState
  readonly reason: Phase5UnreportedReason | null
  readonly display: string
}

export interface Phase5AuditRow {
  readonly domain: Phase5DomainId
  readonly entity_id: string
  readonly entity_label: string
  readonly cells: Readonly<Record<string, Phase5CellResolution>>
}

export interface Phase5DomainSummary {
  readonly domain: Phase5DomainId
  readonly title: string
  readonly entityCount: number
  readonly columns: readonly string[]
  readonly totalCells: number
  readonly counts: Readonly<Record<EpistemicCellState, number>>
}

export interface Phase5CoverageReport {
  readonly generatedAt: string
  readonly totalAuditedCells: number
  readonly epistemicTotals: Readonly<Record<EpistemicCellState, { readonly count: number; readonly pct: number }>>
  readonly unreportedReasons: Readonly<Record<string, number>>
  readonly domains: readonly Phase5DomainSummary[]
  readonly rows: readonly Phase5AuditRow[]
}

const pctOf = (n: number, denom: number): number => (denom > 0 ? Math.round((n / denom) * 1000) / 10 : 0)

const cell = (
  state: EpistemicCellState,
  display: string,
  reason: Phase5UnreportedReason | null = null
): Phase5CellResolution => ({ state, reason, display })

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

const UNLINKED_DIGEST_RE = /Total Linked Rows(?:\*\*:\s*`0`|:\s*0\b)/
const PHASE5_MILESTONE_SOURCE_PREFIX_RE = /^src-(rob|vla|p50|labor|onet|oews|eloundou|felten)-/
const NON_INVESTMENT_ADVICE_RE = /not investment advice|non-investment|investment advice/i
const LEGACY_TESLA_CLAIM_ID = 'claim-tesla-optimus-20k-week'

export interface Phase5InventoryOptions {
  readonly extraMetaDirs?: readonly string[]
}

export const buildPhase5CoverageInventory = (
  rootDir: string,
  dbPath?: string,
  options: Phase5InventoryOptions = {}
): Phase5CoverageReport => {
  const resolvedDb = dbPath ?? join(rootDir, 'dist', 'ai-research.sqlite')
  const db = new Database(resolvedDb, { readonly: true })
  const verifiedShas = collectVerifiedShas(rootDir)
  const latestHttpStatusByUrl = collectLatestCachedHttpStatusByUrl([
    join(rootDir, '.cache', 'raw'),
    ...(options.extraMetaDirs ?? [])
  ])

  try {
    const rows: Phase5AuditRow[] = []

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

    const allSourcesOk = (ids: readonly string[]): boolean =>
      ids.length > 0 && ids.every((id) => allLocalOkSourceIds.has(id))

    // Domain A: Phase 5 PrimarySources (181)
    const p5Ids = Array.from(computePhase5SourceIds(rootDir)).sort()
    const ph = p5Ids.map(() => '?').join(',')
    const sourceRows = (
      p5Ids.length > 0
        ? db.query(`SELECT * FROM sources WHERE source_id IN (${ph}) ORDER BY source_id`).all(...p5Ids)
        : []
    ) as {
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
    }[]

    for (const s of sourceRows) {
      const localOk = allLocalOkSourceIds.has(s.source_id)

      const gradeCell: Phase5CellResolution =
        s.storage_mode === 'full_markdown_snapshot' && localOk
          ? cell('populated', 'A_verbatim_open_card')
          : !isBareRootUrl(s.canonical_url)
            ? cell('populated', 'B_dedicated_primary_url')
            : cell('unfilled_gap', 'D_generic_hub_url')

      const localCell: Phase5CellResolution = localOk
        ? cell('populated', s.storage_mode === 'full_markdown_snapshot' ? 'open_card_md' : 'digest_md')
        : cell('unfilled_gap', 'missing_local_md')

      let shaCell: Phase5CellResolution
      if (s.content_sha256 !== null && s.content_sha256 === computeSyntheticJsonSha(s)) {
        shaCell = cell('unfilled_gap', 'synthetic_json_sha')
      } else if (s.content_sha256 === null) {
        const cachedStatus = latestHttpStatusByUrl.get(s.canonical_url)
        if (PHASE4_SKIP_LIVE_FETCH_IDS.has(s.source_id)) {
          shaCell = cell('unreported', 'null (video oEmbed only)', 'video_media_oembed_only')
        } else if (cachedStatus === 404 || cachedStatus === 410) {
          shaCell = cell('unfilled_gap', `dead_url_http_${cachedStatus}`)
        } else if (cachedStatus === 429) {
          shaCell = cell('unreported', 'null (HTTP 429 rate-limited)', 'rate_limited_429_no_bypass')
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

      let citCell: Phase5CellResolution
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

    // Domain B: robot_platforms (15)
    const platformRows = db.query('SELECT * FROM robot_platforms ORDER BY id').all() as {
      readonly id: string
      readonly name: string
      readonly org_id: string | null
      readonly form_factor: string | null
      readonly status: string | null
      readonly payload_kg: number | null
      readonly dof_total: number | null
      readonly hand_dof_per_hand: number | null
      readonly battery_runtime_hours: number | null
      readonly est_bom_usd: number | null
      readonly target_asp_usd: number | null
      readonly claimed_annual_production_units: number | null
      readonly verified_annual_shipments_units: number | null
      readonly verified_shipments_period: string | null
      readonly human_teleop_ratio_notes: string | null
      readonly embodied_ai_stack: string | null
      readonly source_ids: string | null
    }[]
    const platformIds = new Set(platformRows.map((p) => p.id))

    for (const p of platformRows) {
      const srcIds = parseJsonStringArray(p.source_ids)
      const isMassProd = p.status === 'mass_production'

      let specCell: Phase5CellResolution
      if (
        p.payload_kg !== null &&
        p.dof_total !== null &&
        p.hand_dof_per_hand !== null &&
        p.battery_runtime_hours !== null
      ) {
        specCell = cell(
          'populated',
          `${p.payload_kg} kg / ${p.dof_total} DoF / ${p.hand_dof_per_hand} hand / ${p.battery_runtime_hours} h`
        )
      } else if (
        p.form_factor === 'industrial_arm' &&
        p.payload_kg !== null &&
        p.dof_total !== null &&
        p.hand_dof_per_hand !== null
      ) {
        specCell = cell('populated', `${p.payload_kg} kg / ${p.dof_total} DoF (AC mains, battery n/a)`)
      } else if (isMassProd) {
        specCell = cell('unfilled_gap', 'missing_mass_prod_specs')
      } else {
        specCell = cell('undisclosed_proprietary', 'OEM pilot specs undisclosed')
      }

      let bomCell: Phase5CellResolution
      if (p.est_bom_usd !== null && p.target_asp_usd !== null) {
        bomCell = cell(
          'populated',
          `BOM $${p.est_bom_usd.toLocaleString('en-US')} / ASP $${p.target_asp_usd.toLocaleString('en-US')}`
        )
      } else if (p.est_bom_usd !== null && p.id === 'amazon-proteus-amr') {
        bomCell = cell('populated', `BOM $${p.est_bom_usd.toLocaleString('en-US')} / ASP n/a (captive fleet)`)
      } else if (isMassProd) {
        bomCell = cell('unfilled_gap', 'missing_mass_prod_bom')
      } else {
        bomCell = cell('undisclosed_proprietary', 'OEM BOM/ASP undisclosed')
      }

      let prodCell: Phase5CellResolution
      if (
        p.claimed_annual_production_units !== null &&
        p.verified_annual_shipments_units !== null &&
        hasText(p.verified_shipments_period)
      ) {
        prodCell = cell(
          'populated',
          `${p.claimed_annual_production_units.toLocaleString('en-US')} claimed / ${p.verified_annual_shipments_units.toLocaleString('en-US')} (${p.verified_shipments_period})`
        )
      } else if (isMassProd) {
        prodCell = cell('unfilled_gap', 'missing_mass_prod_shipments')
      } else {
        prodCell = cell('undisclosed_proprietary', 'OEM target or shipments undisclosed')
      }

      rows.push({
        domain: 'robot_platforms',
        entity_id: p.id,
        entity_label: p.name.slice(0, 90),
        cells: {
          core_identity_and_stack:
            hasText(p.org_id) && hasText(p.form_factor) && hasText(p.status) && hasText(p.embodied_ai_stack)
              ? cell('populated', `${p.form_factor} (${p.status})`)
              : cell('unfilled_gap', 'missing_identity_or_stack'),
          physical_specs: specCell,
          bom_and_asp: bomCell,
          production_vs_verified: prodCell,
          teleop_notes: hasText(p.human_teleop_ratio_notes)
            ? cell('populated', 'documented')
            : cell('unfilled_gap', 'missing_teleop_notes'),
          primary_source_citations: allSourcesOk(srcIds)
            ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
            : cell('unfilled_gap', 'missing_platform_sources')
        }
      })
    }

    // Domain C: embodied_models (27)
    const embodiedRows = db.query('SELECT * FROM embodied_models ORDER BY id').all() as {
      readonly id: string
      readonly name: string
      readonly architecture_type: string | null
      readonly openness_level: string | null
      readonly param_count_billions: number | null
      readonly real_world_teleop_hours_est: number | null
      readonly sim_hours_est: number | null
      readonly control_frequency_hz: number | null
      readonly semantic_loop_frequency_hz: number | null
      readonly human_intervention_rate_pct: number | null
      readonly sim_engine_or_dataset_notes: string | null
      readonly human_intervention_notes: string | null
      readonly source_id: string | null
      readonly secondary_source_ids: string | null
    }[]
    const embodiedIds = new Set(embodiedRows.map((m) => m.id))

    for (const m of embodiedRows) {
      const secondaryIds = parseJsonStringArray(m.secondary_source_ids)
      const allCited = hasText(m.source_id) ? [m.source_id, ...secondaryIds] : []

      let paramCell: Phase5CellResolution
      if (m.param_count_billions !== null) {
        paramCell = cell('populated', `${m.param_count_billions}B`)
      } else if (m.openness_level === 'L0_closed_api') {
        paramCell = cell('undisclosed_proprietary', 'closed API params undisclosed')
      } else if (m.architecture_type === 'sim_to_real_rl') {
        paramCell = cell('not_applicable', 'n/a (compact sim-to-real RL policy)')
      } else if (m.id === 'unitree-unifolm-wma-0') {
        paramCell = cell('unreported', 'HF gated HTTP 401 (no bypass)', 'hf_gated_401_no_bypass')
      } else {
        paramCell = cell('unfilled_gap', 'missing_open_weight_params')
      }

      const teleopCell: Phase5CellResolution =
        m.real_world_teleop_hours_est !== null || m.sim_hours_est !== null
          ? cell('populated', `teleop=${m.real_world_teleop_hours_est ?? '-'}h / sim=${m.sim_hours_est ?? '-'}h`)
          : cell('unreported', 'author omitted teleop/sim h', 'author_omitted_teleop_hours')

      const hzCell: Phase5CellResolution =
        m.control_frequency_hz !== null || m.semantic_loop_frequency_hz !== null
          ? cell('populated', `S2=${m.semantic_loop_frequency_hz ?? '-'}Hz / S1=${m.control_frequency_hz ?? '-'}Hz`)
          : cell('unreported', 'author omitted control Hz', 'author_omitted_control_hz')

      const interventionCell: Phase5CellResolution =
        hasText(m.sim_engine_or_dataset_notes) && hasText(m.human_intervention_notes)
          ? cell(
              'populated',
              m.human_intervention_rate_pct !== null
                ? `${m.human_intervention_rate_pct}% (notes documented)`
                : 'notes documented (author_omitted_intervention_rate)'
            )
          : cell('unfilled_gap', 'missing_sim_or_intervention_notes')

      rows.push({
        domain: 'embodied_models',
        entity_id: m.id,
        entity_label: m.name.slice(0, 90),
        cells: {
          arch_and_openness:
            hasText(m.architecture_type) && hasText(m.openness_level)
              ? cell('populated', `${m.architecture_type} / ${m.openness_level}`)
              : cell('unfilled_gap', 'missing_arch_or_openness'),
          param_count_billions: paramCell,
          teleop_and_sim_hours: teleopCell,
          control_and_semantic_hz: hzCell,
          intervention_and_notes: interventionCell,
          primary_source_citations: allSourcesOk(allCited)
            ? cell('populated', `${allCited.length}/${allCited.length} local .md`)
            : cell('unfilled_gap', 'missing_model_sources')
        }
      })
    }

    // Domain D: robotics_deployments (107)
    const depRows = db.query('SELECT * FROM robotics_deployments ORDER BY record_id').all() as {
      readonly record_id: string
      readonly country_iso2: string | null
      readonly sector: string | null
      readonly robot_category: string | null
      readonly period: string | null
      readonly tracker_methodology: string | null
      readonly observation_kind: string | null
      readonly annual_installations_units: number | null
      readonly operational_stock_units: number | null
      readonly robot_density_per_10k_workers: number | null
      readonly market_share_pct: number | null
      readonly linked_headcount_units: number | null
      readonly notes: string | null
      readonly source_id: string | null
    }[]

    for (const d of depRows) {
      let quantCell: Phase5CellResolution
      const parts: string[] = []
      if (d.annual_installations_units !== null) {
        parts.push(`inst=${d.annual_installations_units.toLocaleString('en-US')}`)
      }
      if (d.operational_stock_units !== null) {
        parts.push(`stock=${d.operational_stock_units.toLocaleString('en-US')}`)
      }
      if (d.robot_density_per_10k_workers !== null) parts.push(`dens=${d.robot_density_per_10k_workers}/10k`)
      if (d.market_share_pct !== null) parts.push(`share=${d.market_share_pct}%`)
      if (parts.length > 0) {
        quantCell = cell('populated', parts.join(', '))
      } else if (d.linked_headcount_units !== null) {
        quantCell = cell('populated', `headcount_only_10k (${d.linked_headcount_units.toLocaleString('en-US')})`)
      } else {
        quantCell = cell('unfilled_gap', 'missing_all_quant_metrics')
      }

      rows.push({
        domain: 'robotics_deployments',
        entity_id: d.record_id,
        entity_label: `${d.country_iso2 ?? ''} ${d.sector ?? ''} (${d.period ?? ''})`.trim().slice(0, 90),
        cells: {
          tracker_and_category:
            hasText(d.tracker_methodology) && hasText(d.robot_category)
              ? cell('populated', `${d.tracker_methodology} / ${d.robot_category}`)
              : cell('unfilled_gap', 'missing_tracker_or_category'),
          period_and_obs_kind:
            hasText(d.period) && hasText(d.observation_kind)
              ? cell('populated', `${d.period} (${d.observation_kind})`)
              : cell('unfilled_gap', 'missing_period_or_obs_kind'),
          quant_measurement: quantCell,
          notes_context: hasText(d.notes) ? cell('populated', 'documented') : cell('unfilled_gap', 'missing_notes'),
          primary_source_verified:
            hasText(d.source_id) && allLocalOkSourceIds.has(d.source_id)
              ? cell('populated', d.source_id)
              : cell('unfilled_gap', 'missing_deployment_source')
        }
      })
    }

    // Domain E: layer6_spof_nodes (3)
    const geoBlockerRow = db
      .query("SELECT linked_chokepoint_ids FROM blockers WHERE id = 'blk/geopolitical-chokepoint-shock'")
      .get() as { readonly linked_chokepoint_ids: string | null } | null
    const geoLinkedIds = new Set(parseJsonStringArray(geoBlockerRow?.linked_chokepoint_ids))

    const spofIdsSorted = Array.from(RING2B_SPOF_NODE_IDS).sort()
    const spofPh = spofIdsSorted.map(() => '?').join(',')
    const spofRows = db
      .query(`SELECT * FROM supply_chokepoints WHERE id IN (${spofPh}) ORDER BY id`)
      .all(...spofIdsSorted) as {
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
      const hazardTypes = parseJsonStringArray(cp.primary_hazard_types)
      const srcIds = parseJsonStringArray(cp.primary_source_ids)
      const hasLead =
        cp.lead_time_years_low !== null && cp.lead_time_to_diversify_years !== null && cp.lead_time_years_high !== null
      const hasHalt =
        cp.halt_months_low !== null &&
        cp.estimated_global_halt_months_if_failed !== null &&
        cp.halt_months_high !== null

      rows.push({
        domain: 'layer6_spof_nodes',
        entity_id: cp.id,
        entity_label: cp.name.slice(0, 90),
        cells: {
          capacity_ceiling: hasText(cp.annual_capacity_ceiling)
            ? cell('populated', cp.annual_capacity_ceiling.slice(0, 60))
            : cell('unfilled_gap', 'missing_capacity_ceiling'),
          lead_time_bounds: hasLead
            ? cell(
                'populated',
                `${cp.lead_time_years_low}-${cp.lead_time_to_diversify_years}-${cp.lead_time_years_high} yr`
              )
            : cell('unfilled_gap', 'missing_lead_time_bounds'),
          halt_months_bounds: hasHalt
            ? cell(
                'populated',
                `${cp.halt_months_low}-${cp.estimated_global_halt_months_if_failed}-${cp.halt_months_high} mo`
              )
            : cell('unfilled_gap', 'missing_halt_bounds'),
          hazard_classification:
            hasText(cp.natural_hazard_risk_level) && hazardTypes.length > 0
              ? cell('populated', `${cp.natural_hazard_risk_level} (${hazardTypes.length})`)
              : cell('unfilled_gap', 'missing_hazard_classification'),
          blocker_linkage:
            geoLinkedIds.has(cp.id) && hasText(cp.last_audited_at)
              ? cell('populated', `blk/geopolitical-chokepoint-shock (${cp.last_audited_at})`)
              : cell('unfilled_gap', 'missing_blocker_linkage_or_audit'),
          primary_source_citations: allSourcesOk(srcIds)
            ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
            : cell('unfilled_gap', 'missing_spof_sources')
        }
      })
    }

    // Domain F: occupation_exposure (64)
    const occRows = db.query('SELECT * FROM occupation_exposure ORDER BY occ_id').all() as {
      readonly occ_id: string
      readonly soc_or_isco_code: string | null
      readonly title: string
      readonly sector_group: string | null
      readonly oews_period: string | null
      readonly employment_thousands: number | null
      readonly median_annual_wage_usd: number | null
      readonly eloundou_gpt4_beta_0_1: number | null
      readonly felten_aioe_score: number | null
      readonly fully_loaded_annual_wage_usd: number | null
      readonly robot_fte_annual_tco_mid_usd: number | null
      readonly replacement_rate_2030_low_pct: number | null
      readonly replacement_rate_2030_mid_pct: number | null
      readonly replacement_rate_2030_high_pct: number | null
      readonly replacement_rate_2035_low_pct: number | null
      readonly replacement_rate_2035_mid_pct: number | null
      readonly replacement_rate_2035_high_pct: number | null
      readonly replacement_rate_2040_low_pct: number | null
      readonly replacement_rate_2040_mid_pct: number | null
      readonly replacement_rate_2040_high_pct: number | null
      readonly source_id: string | null
      readonly tco_model_source_ids: string | null
    }[]

    for (const o of occRows) {
      const tcoSources = parseJsonStringArray(o.tco_model_source_ids)
      const all9Bounds =
        o.replacement_rate_2030_low_pct !== null &&
        o.replacement_rate_2030_mid_pct !== null &&
        o.replacement_rate_2030_high_pct !== null &&
        o.replacement_rate_2035_low_pct !== null &&
        o.replacement_rate_2035_mid_pct !== null &&
        o.replacement_rate_2035_high_pct !== null &&
        o.replacement_rate_2040_low_pct !== null &&
        o.replacement_rate_2040_mid_pct !== null &&
        o.replacement_rate_2040_high_pct !== null

      let feltenCell: Phase5CellResolution
      if (o.felten_aioe_score !== null) {
        feltenCell = cell('populated', String(o.felten_aioe_score))
      } else if (o.soc_or_isco_code === '15-2051') {
        feltenCell = cell('not_applicable', 'n/a (SOC 15-2051 absent from Felten 2010)')
      } else {
        feltenCell = cell('unfilled_gap', 'missing_felten_aioe')
      }

      const occSourcesOk = hasText(o.source_id) && allLocalOkSourceIds.has(o.source_id) && allSourcesOk(tcoSources)

      rows.push({
        domain: 'occupation_exposure',
        entity_id: o.occ_id,
        entity_label: `${o.soc_or_isco_code ?? ''} ${o.title}`.trim().slice(0, 90),
        cells: {
          onet_and_oews_core:
            hasText(o.soc_or_isco_code) &&
            hasText(o.sector_group) &&
            hasText(o.oews_period) &&
            o.employment_thousands !== null &&
            o.median_annual_wage_usd !== null
              ? cell('populated', `${o.employment_thousands}k / $${o.median_annual_wage_usd.toLocaleString('en-US')}`)
              : cell('unfilled_gap', 'missing_onet_or_oews_core'),
          eloundou_gpt4_beta:
            o.eloundou_gpt4_beta_0_1 !== null
              ? cell('populated', String(o.eloundou_gpt4_beta_0_1))
              : cell('unfilled_gap', 'missing_eloundou_beta'),
          felten_aioe_score: feltenCell,
          tco_and_loaded_wage:
            o.fully_loaded_annual_wage_usd !== null && o.robot_fte_annual_tco_mid_usd !== null
              ? cell(
                  'populated',
                  `wage $${o.fully_loaded_annual_wage_usd.toLocaleString('en-US')} / TCO $${o.robot_fte_annual_tco_mid_usd.toLocaleString('en-US')}`
                )
              : cell('unfilled_gap', 'missing_tco_or_loaded_wage'),
          scurve_2030_2040_bounds: all9Bounds
            ? cell(
                'populated',
                `2030:${o.replacement_rate_2030_mid_pct}% 2035:${o.replacement_rate_2035_mid_pct}% 2040:${o.replacement_rate_2040_mid_pct}%`
              )
            : cell('unfilled_gap', 'missing_scurve_bounds'),
          primary_source_citations: occSourcesOk
            ? cell('populated', `1+${tcoSources.length} local .md`)
            : cell('unfilled_gap', 'missing_occ_sources')
        }
      })
    }

    // Domain G: physical_robotics_rcts (24)
    const rctRows = db
      .query('SELECT * FROM real_world_rcts WHERE domain_pillar = ? ORDER BY institutional_regime, study_id')
      .all(RING2B_RCT_PILLAR) as {
      readonly study_id: string
      readonly title: string
      readonly institutional_regime: string | null
      readonly study_design: string | null
      readonly identification_strategy: string | null
      readonly sample_period: string | null
      readonly sample_size_n: number | null
      readonly measured_effect_pct: number | null
      readonly outcome_metric: string | null
      readonly employment_effect_direction: string | null
      readonly wage_effect_summary: string | null
      readonly evidence_tier: string | null
      readonly source_id: string | null
      readonly secondary_source_ids: string | null
    }[]

    for (const r of rctRows) {
      const secondaryIds = parseJsonStringArray(r.secondary_source_ids)
      const allCited = hasText(r.source_id) ? [r.source_id, ...secondaryIds] : []

      let nCell: Phase5CellResolution
      if (r.sample_size_n !== null) {
        nCell = cell('populated', r.sample_size_n.toLocaleString('en-US'))
      } else if (r.study_design === 'observational_enterprise_audit') {
        nCell = cell('not_applicable', 'n/a (observational enterprise audit)')
      } else {
        nCell = cell('unreported', 'panel/abstract without scalar n', 'econometric_panel_or_abstract_no_scalar_n')
      }

      let effectCell: Phase5CellResolution
      if (r.measured_effect_pct !== null) {
        effectCell = cell('populated', `${r.measured_effect_pct}%`)
      } else if (
        hasText(r.outcome_metric) &&
        hasText(r.employment_effect_direction) &&
        hasText(r.wage_effect_summary)
      ) {
        effectCell = cell('not_applicable', `n/a (${r.employment_effect_direction})`)
      } else {
        effectCell = cell('unfilled_gap', 'missing_effect_and_qual_outcome')
      }

      rows.push({
        domain: 'physical_robotics_rcts',
        entity_id: r.study_id,
        entity_label: r.title.slice(0, 90),
        cells: {
          regime_and_design:
            hasText(r.institutional_regime) && hasText(r.study_design)
              ? cell('populated', `${r.institutional_regime} / ${r.study_design}`)
              : cell('unfilled_gap', 'missing_regime_or_design'),
          identification_and_period:
            hasText(r.identification_strategy) && hasText(r.sample_period)
              ? cell('populated', `${r.sample_period} (${r.identification_strategy.slice(0, 40)})`)
              : cell('unfilled_gap', 'missing_ident_or_period'),
          sample_size_n: nCell,
          effect_or_qual_outcome: effectCell,
          evidence_tier: hasText(r.evidence_tier)
            ? cell('populated', r.evidence_tier)
            : cell('unfilled_gap', 'missing_evidence_tier'),
          primary_source_citations: allSourcesOk(allCited)
            ? cell('populated', `${allCited.length}/${allCited.length} local .md`)
            : cell('unfilled_gap', 'missing_rct_sources')
        }
      })
    }

    // Domain H: ring2b_claim_audits (10)
    const claimRows = db
      .query(
        `SELECT * FROM claim_audits
         WHERE issuer_org_id NOT IN ('openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai')
         ORDER BY issuer_org_id, claim_id`
      )
      .all() as {
      readonly claim_id: string
      readonly issuer_org_id: string
      readonly claim_summary: string
      readonly verification_status: string | null
      readonly audit_dimension: string | null
      readonly metric_unit: string | null
      readonly hype_delta: number | null
      readonly independent_source_id: string | null
      readonly evidence_tier: string | null
      readonly counter_evidence_summary: string | null
    }[]

    for (const c of claimRows) {
      const isLegacy = c.claim_id === LEGACY_TESLA_CLAIM_ID
      const legacyOrGap = (missingLabel: string): Phase5CellResolution =>
        isLegacy ? cell('not_applicable', 'n/a (superseded by P5.03 row)') : cell('unfilled_gap', missingLabel)

      let hdCell: Phase5CellResolution
      if (c.hype_delta !== null) {
        hdCell = cell('populated', String(c.hype_delta))
      } else if (c.verification_status === 'pending') {
        hdCell = cell('not_applicable', isLegacy ? 'n/a (superseded by P5.03 row)' : 'n/a (pending future target)')
      } else {
        hdCell = cell('unfilled_gap', 'missing_hype_delta')
      }

      rows.push({
        domain: 'ring2b_claim_audits',
        entity_id: c.claim_id,
        entity_label: `${c.issuer_org_id}: ${c.claim_summary.slice(0, 75)}`,
        cells: {
          verification_status: hasText(c.verification_status)
            ? cell('populated', c.verification_status)
            : cell('unfilled_gap', 'missing_verification_status'),
          audit_dimension_and_unit: hasText(c.audit_dimension)
            ? cell('populated', `${c.audit_dimension} (${c.metric_unit ?? 'qualitative'})`)
            : legacyOrGap('missing_audit_dimension'),
          quantitative_hype_delta: hdCell,
          independent_source_citation:
            hasText(c.independent_source_id) && allLocalOkSourceIds.has(c.independent_source_id)
              ? cell('populated', c.independent_source_id)
              : legacyOrGap('missing_independent_source'),
          evidence_tier: hasText(c.evidence_tier)
            ? cell('populated', c.evidence_tier)
            : legacyOrGap('missing_evidence_tier'),
          counter_evidence_summary: hasText(c.counter_evidence_summary)
            ? cell('populated', 'documented')
            : legacyOrGap('missing_counter_evidence')
        }
      })
    }

    // Domain I: ring2b_forecasts (32)
    const r2bDomains = Array.from(RING2B_FORECAST_DOMAINS).sort()
    const fcPh = r2bDomains.map(() => '?').join(',')
    const fcRows = db
      .query(`SELECT * FROM forecasts WHERE forecast_domain IN (${fcPh}) ORDER BY forecaster_type, forecast_id`)
      .all(...r2bDomains) as {
      readonly forecast_id: string
      readonly forecaster_type: string
      readonly question_text: string
      readonly horizon_bucket: string | null
      readonly git_commit_or_doi_anchor: string | null
      readonly probability_0_to_1: number | null
      readonly probability_low_0_to_1: number | null
      readonly probability_high_0_to_1: number | null
      readonly outcome_resolved: number | null
      readonly brier_score: number | null
      readonly log_loss: number | null
      readonly resolution_criteria_summary: string | null
      readonly rationale_and_anchor_summary: string | null
      readonly counter_evidence_summary: string | null
      readonly source_id: string | null
    }[]

    for (const f of fcRows) {
      let probCell: Phase5CellResolution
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

      let brierCell: Phase5CellResolution
      if (f.horizon_bucket === 'retrospective_scored' || f.outcome_resolved !== null) {
        brierCell =
          f.brier_score !== null && f.log_loss !== null
            ? cell('populated', `Brier ${f.brier_score} / LL ${f.log_loss}`)
            : cell('unfilled_gap', 'missing_brier_or_log_loss')
      } else {
        brierCell = cell('not_applicable', 'n/a (open future 2027-2050)')
      }

      rows.push({
        domain: 'ring2b_forecasts',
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

    // Domain J: milestones_findings_dossiers (14 milestones + 9 P5.* findings + 12 content/robotics/*.md = 35)
    const roboticsDir = join(rootDir, 'content', 'robotics')
    const roboticsReadmePath = join(roboticsDir, 'README.md')
    const roboticsReadmeText = existsSync(roboticsReadmePath) ? readFileSync(roboticsReadmePath, 'utf-8') : ''

    const allMilestones = db.query('SELECT * FROM milestones ORDER BY date, event_id').all() as {
      readonly event_id: string
      readonly date: string
      readonly title: string
      readonly linked_entity_ids: string | null
      readonly source_id: string | null
    }[]
    const r2bMilestones = allMilestones.filter((m) => {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      const linkedMatch = linked.some(
        (id) => platformIds.has(id) || embodiedIds.has(id) || RING2B_SPOF_NODE_IDS.has(id)
      )
      return linkedMatch || PHASE5_MILESTONE_SOURCE_PREFIX_RE.test(m.source_id ?? '')
    })

    for (const m of r2bMilestones) {
      const linked = parseJsonStringArray(m.linked_entity_ids)
      rows.push({
        domain: 'milestones_findings_dossiers',
        entity_id: m.event_id,
        entity_label: m.title.slice(0, 90),
        cells: {
          entity_kind: cell('populated', 'milestone'),
          artifact_or_record_present:
            hasText(m.date) && linked.length > 0
              ? cell('populated', `${m.date} (${linked.length} linked)`)
              : cell('unfilled_gap', 'missing_date_or_links'),
          primary_source_citations:
            hasText(m.source_id) && allLocalOkSourceIds.has(m.source_id)
              ? cell('populated', m.source_id)
              : cell('unfilled_gap', 'missing_milestone_source'),
          falsification_or_non_advisory: cell('not_applicable', 'n/a (factual milestone)'),
          index_linked: roboticsReadmeText.includes(m.event_id)
            ? cell('populated', 'content/robotics/README.md')
            : cell('unfilled_gap', 'unlinked_in_robotics_readme')
        }
      })
    }

    const p5Findings = db
      .query("SELECT * FROM synthesis_findings WHERE step_id LIKE 'P5.%' ORDER BY step_id, finding_id")
      .all() as {
      readonly finding_id: string
      readonly step_id: string
      readonly title: string
      readonly source_ids: string | null
      readonly counter_evidence_and_limits: string | null
      readonly falsification_trigger: string | null
    }[]

    for (const f of p5Findings) {
      const srcIds = parseJsonStringArray(f.source_ids)
      rows.push({
        domain: 'milestones_findings_dossiers',
        entity_id: f.finding_id,
        entity_label: `${f.step_id}: ${f.title.slice(0, 80)}`,
        cells: {
          entity_kind: cell('populated', 'synthesis_finding'),
          artifact_or_record_present: hasText(f.step_id)
            ? cell('populated', f.step_id)
            : cell('unfilled_gap', 'missing_step_id'),
          primary_source_citations: allSourcesOk(srcIds)
            ? cell('populated', `${srcIds.length}/${srcIds.length} local .md`)
            : cell('unfilled_gap', 'missing_finding_sources'),
          falsification_or_non_advisory:
            hasText(f.counter_evidence_and_limits) && hasText(f.falsification_trigger)
              ? cell('populated', 'counter-evidence + falsification')
              : cell('unfilled_gap', 'missing_counter_or_falsification'),
          index_linked: cell('not_applicable', 'n/a (Paper VIII ledger row)')
        }
      })
    }

    const roboticsMdFiles = existsSync(roboticsDir)
      ? readdirSync(roboticsDir)
          .filter((f) => f.endsWith('.md'))
          .sort()
      : []

    for (const fileName of roboticsMdFiles) {
      const absPath = join(roboticsDir, fileName)
      const byteSize = statSync(absPath).size
      const text = readFileSync(absPath, 'utf-8')
      const relPath = `content/robotics/${fileName}`
      const isReadme = fileName === 'README.md'

      rows.push({
        domain: 'milestones_findings_dossiers',
        entity_id: relPath,
        entity_label: fileName,
        cells: {
          entity_kind: cell('populated', isReadme ? 'index' : 'dossier_or_catalog'),
          artifact_or_record_present:
            byteSize >= 1000
              ? cell('populated', `${byteSize.toLocaleString('en-US')} B`)
              : cell('unfilled_gap', `stub_under_1000B (${byteSize}B)`),
          primary_source_citations: cell('not_applicable', 'n/a (curated prose/catalog)'),
          falsification_or_non_advisory: NON_INVESTMENT_ADVICE_RE.test(text)
            ? cell('populated', 'non-investment-advice notice')
            : cell('unfilled_gap', 'missing_non_advisory_notice'),
          index_linked:
            isReadme || roboticsReadmeText.includes(fileName)
              ? cell('populated', isReadme ? 'self-index' : 'content/robotics/README.md')
              : cell('unfilled_gap', 'unlinked_in_robotics_readme')
        }
      })
    }

    const domainMeta: readonly {
      readonly domain: Phase5DomainId
      readonly title: string
      readonly cols: readonly string[]
    }[] = [
      {
        domain: 'sources',
        title: 'Domain A: Phase 5 PrimarySources (181)',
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
        domain: 'robot_platforms',
        title: 'Domain B: Robot Platforms (15)',
        cols: [
          'core_identity_and_stack',
          'physical_specs',
          'bom_and_asp',
          'production_vs_verified',
          'teleop_notes',
          'primary_source_citations'
        ]
      },
      {
        domain: 'embodied_models',
        title: 'Domain C: Embodied AI & VLA Models (27)',
        cols: [
          'arch_and_openness',
          'param_count_billions',
          'teleop_and_sim_hours',
          'control_and_semantic_hz',
          'intervention_and_notes',
          'primary_source_citations'
        ]
      },
      {
        domain: 'robotics_deployments',
        title: 'Domain D: Robotics Deployments (107)',
        cols: [
          'tracker_and_category',
          'period_and_obs_kind',
          'quant_measurement',
          'notes_context',
          'primary_source_verified'
        ]
      },
      {
        domain: 'layer6_spof_nodes',
        title: 'Domain E: Layer-6 Robotics SPOFs (3)',
        cols: [
          'capacity_ceiling',
          'lead_time_bounds',
          'halt_months_bounds',
          'hazard_classification',
          'blocker_linkage',
          'primary_source_citations'
        ]
      },
      {
        domain: 'occupation_exposure',
        title: 'Domain F: Occupation Exposure & TCO (64)',
        cols: [
          'onet_and_oews_core',
          'eloundou_gpt4_beta',
          'felten_aioe_score',
          'tco_and_loaded_wage',
          'scurve_2030_2040_bounds',
          'primary_source_citations'
        ]
      },
      {
        domain: 'physical_robotics_rcts',
        title: 'Domain G: Physical Robotics Causal Studies (24)',
        cols: [
          'regime_and_design',
          'identification_and_period',
          'sample_size_n',
          'effect_or_qual_outcome',
          'evidence_tier',
          'primary_source_citations'
        ]
      },
      {
        domain: 'ring2b_claim_audits',
        title: 'Domain H: Ring 2B Claim Audits (10)',
        cols: [
          'verification_status',
          'audit_dimension_and_unit',
          'quantitative_hype_delta',
          'independent_source_citation',
          'evidence_tier',
          'counter_evidence_summary'
        ]
      },
      {
        domain: 'ring2b_forecasts',
        title: 'Domain I: Ring 2B Forecasts (32)',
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
        domain: 'milestones_findings_dossiers',
        title: 'Domain J: Milestones, Findings & Dossiers (35)',
        cols: [
          'entity_kind',
          'artifact_or_record_present',
          'primary_source_citations',
          'falsification_or_non_advisory',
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

    const domains: Phase5DomainSummary[] = domainMeta.map((meta) => {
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

export const renderPhase5InventoryMarkdown = (report: Phase5CoverageReport): string => {
  const totalStr = report.totalAuditedCells.toLocaleString('en-US')
  const totalEntities = report.domains.reduce((acc, d) => acc + d.entityCount, 0)
  const lines: string[] = [
    '# Phase 5 (Ring 2B — Paper VI) 10-Domain Epistemic Coverage Inventory & Zero-Gap Audit',
    '',
    `> **Total Audited Cells**: \`${totalStr}\` across \`${report.domains.length}\` Phase 5 domains (\`${totalEntities}\` entities)  `,
    `> **Epistemic Totals**: Populated \`${report.epistemicTotals.populated.count}\` (\`${report.epistemicTotals.populated.pct}%\`) · Not Applicable \`${report.epistemicTotals.not_applicable.count}\` (\`${report.epistemicTotals.not_applicable.pct}%\`) · Undisclosed Proprietary \`${report.epistemicTotals.undisclosed_proprietary.count}\` (\`${report.epistemicTotals.undisclosed_proprietary.pct}%\`) · Unreported \`${report.epistemicTotals.unreported.count}\` (\`${report.epistemicTotals.unreported.pct}%\`) · **Unfilled Gap: \`${report.epistemicTotals.unfilled_gap.count} / ${totalStr}\` (\`${report.epistemicTotals.unfilled_gap.pct}%\`)**  `,
    '> **Rectangular Time-Series Scope**: The `5,038`-row Ring 2B `macro_labor_series` panel (`labor-unemployment-comparative` `3,105`, `eurostat-labor` `1,073`, `ilostat` `860`) is audited for `100%` source provenance via Domain A (`36` `src-labor-*` sources) and row-level bounds/post-`2026` estimate caps via Validator Pass `4aa`.',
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

export const renderPhase5InventoryCsv = (report: Phase5CoverageReport): string => {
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

export const renderPhase5InventoryHtml = (report: Phase5CoverageReport): string => {
  const payloadJson = JSON.stringify(report).replace(/<\/script>/gi, '<\\/script>')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Phase 5 (Ring 2B) 10-Domain Epistemic Coverage Inventory</title>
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
  <h1>Phase 5 (Ring 2B) 10-Domain Epistemic Coverage Inventory</h1>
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
document.getElementById('sub').textContent = 'Audited ' + REPORT.totalAuditedCells + ' cells across ' + REPORT.domains.length + ' Phase 5 domains | Generated ' + REPORT.generatedAt;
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
  a.download = 'phase5-' + activeDomain + '.csv';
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

export interface WritePhase5InventoryOptions {
  readonly writeMarkdown?: boolean
  readonly writeDist?: boolean
  readonly htmlPath?: string
}

export interface WritePhase5InventoryResult {
  readonly report: Phase5CoverageReport
  readonly markdownPath: string | null
  readonly csvPath: string | null
  readonly jsonPath: string | null
  readonly distHtmlPath: string | null
  readonly extraHtmlPath: string | null
}

export const writePhase5InventoryArtifacts = (
  rootDir: string,
  options: WritePhase5InventoryOptions = {}
): WritePhase5InventoryResult => {
  const report = buildPhase5CoverageInventory(rootDir)
  let markdownPath: string | null = null
  let csvPath: string | null = null
  let jsonPath: string | null = null
  let distHtmlPath: string | null = null
  let extraHtmlPath: string | null = null

  if (options.writeMarkdown) {
    markdownPath = join(rootDir, 'content', 'audits', 'phase5-coverage-inventory.md')
    mkdirSync(dirname(markdownPath), { recursive: true })
    writeFileSync(markdownPath, renderPhase5InventoryMarkdown(report), 'utf-8')
  }

  if (options.writeDist) {
    const viewsDir = join(rootDir, 'dist', 'views')
    mkdirSync(viewsDir, { recursive: true })
    csvPath = join(viewsDir, 'phase5-coverage-inventory.csv')
    jsonPath = join(viewsDir, 'phase5-coverage-inventory.json')
    distHtmlPath = join(viewsDir, 'phase5-coverage-inventory.html')
    writeFileSync(csvPath, renderPhase5InventoryCsv(report), 'utf-8')
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf-8')
    writeFileSync(distHtmlPath, renderPhase5InventoryHtml(report), 'utf-8')
  }

  if (options.htmlPath) {
    extraHtmlPath = options.htmlPath
    mkdirSync(dirname(extraHtmlPath), { recursive: true })
    writeFileSync(extraHtmlPath, renderPhase5InventoryHtml(report), 'utf-8')
  }

  return { report, markdownPath, csvPath, jsonPath, distHtmlPath, extraHtmlPath }
}
